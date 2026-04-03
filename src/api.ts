import type { EspnCredentials, Group, Entry, EntryPick } from './types';
import { BRACKET_GAMES } from './bracketData';

const PROXY_BASE = '/api/fantasy';
const GAMBIT_BASE = '/api/gambit';
const TC_CHALLENGE_ID = 277;
const SEASON = 2026;
const SEGMENT = 0;
const GAME = 'tcmen';

function makeFetcher(base: string) {
  return function fetchFn(path: string, params: Record<string, string>, creds: EspnCredentials) {
    const url = new URL(`${base}/${path}`, window.location.origin);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
    return fetch(url.toString(), {
      headers: {
        'x-espn-s2': creds.espnS2,
        'x-espn-swid': creds.swid,
      },
    }).then(r => r.json());
  };
}

const espnFetch = makeFetcher(PROXY_BASE);
const gambitFetch = makeFetcher(GAMBIT_BASE);

interface PropositionMappings {
  propositionToSlot: Map<string, number>;
  outcomeToTeam: Map<string, string>;
}

async function fetchPropositionMappings(creds: EspnCredentials): Promise<PropositionMappings> {
  // Build eventId -> slotId from our bracketData
  const eventIdToSlot = new Map<string, number>();
  for (const game of BRACKET_GAMES) {
    if (game.eventId) eventIdToSlot.set(game.eventId, game.slotId);
  }

  const propositionToSlot = new Map<string, number>();
  const outcomeToTeam = new Map<string, string>();

  // Fetch all 6 scoring periods in parallel
  const periodData = await Promise.all(
    [1, 2, 3, 4, 5, 6].map(period =>
      gambitFetch(`apis/v1/challenges/${TC_CHALLENGE_ID}`, { scoringPeriodId: String(period) }, creds)
        .catch(() => null)
    )
  );

  for (let i = 0; i < periodData.length; i++) {
    const data = periodData[i] as Record<string, unknown> | null;
    if (!data || !Array.isArray(data.propositions)) continue;
    const period = i + 1;

    for (const rawProp of data.propositions as Record<string, unknown>[]) {
      const propId = String(rawProp.id || '');
      if (!propId) continue;

      // Build outcomeId -> teamId map using COMPETITOR_ID
      if (Array.isArray(rawProp.possibleOutcomes)) {
        for (const outcome of rawProp.possibleOutcomes as Record<string, unknown>[]) {
          const outcomeId = String(outcome.id || '');
          const mappings = (outcome.mappings || []) as Array<{ type: string; value: string }>;
          const competitorId = mappings.find(m => m.type === 'COMPETITOR_ID')?.value;
          if (outcomeId && competitorId) {
            outcomeToTeam.set(outcomeId, competitorId);
          }
        }
      }

      // Map proposition -> slot using COMPETITION_ID matching eventId
      const propMappings = (rawProp.mappings || []) as Array<{ type: string; value: string }>;
      const competitionId = propMappings.find(m => m.type === 'COMPETITION_ID')?.value;
      if (competitionId && eventIdToSlot.has(competitionId)) {
        propositionToSlot.set(propId, eventIdToSlot.get(competitionId)!);
      } else if (period === 6) {
        // Championship has no COMPETITION_ID yet — it's always slot 63
        propositionToSlot.set(propId, 63);
      }
    }
  }

  return { propositionToSlot, outcomeToTeam };
}

function parseGambitGroup(
  data: Record<string, unknown>,
  mappings: PropositionMappings,
  groupId: string
): Group | null {
  if (!Array.isArray(data.entries)) return null;
  const { propositionToSlot, outcomeToTeam } = mappings;

  const entries: Entry[] = (data.entries as Record<string, unknown>[]).map((raw, i) => {
    const score = (raw.score || {}) as Record<string, unknown>;
    const member = (raw.member || {}) as Record<string, unknown>;

    const currentScore = Number(score.overallScore ?? 0);
    const maxPossibleScore = Number(score.possiblePointsMax ?? 0);
    const currentRank = Number(score.rank ?? score.sortRank ?? i + 1);

    // Convert gambit picks -> EntryPick[]
    const picks: EntryPick[] = [];
    if (Array.isArray(raw.picks)) {
      for (const p of raw.picks as Record<string, unknown>[]) {
        const propId = String(p.propositionId || '');
        const slotId = propositionToSlot.get(propId);
        if (!slotId) continue;

        const outcomePicked = Array.isArray(p.outcomesPicked) && p.outcomesPicked.length > 0
          ? (p.outcomesPicked[0] as Record<string, unknown>)
          : null;
        if (!outcomePicked) continue;

        const outcomeId = String(outcomePicked.outcomeId || '');
        const teamId = outcomeToTeam.get(outcomeId);
        if (!teamId) continue;

        picks.push({ slotId, teamId });
      }
    }

    return {
      id: String(raw.id || i),
      name: String(raw.name || `Entry ${i + 1}`),
      ownerName: String(member.displayName || ''),
      currentRank,
      currentScore,
      maxPossibleScore,
      picks,
      picksLoaded: picks.length > 0,
    } as Entry;
  });

  return {
    id: String(data.groupId || groupId),
    name: String((data.groupSettings as Record<string, unknown>)?.name || 'Group'),
    entries,
  };
}

export async function fetchGroup(groupId: string, creds: EspnCredentials): Promise<Group> {
  // Try gambit API first — it returns full data including all picks in one call
  try {
    const [mappings, groupData] = await Promise.all([
      fetchPropositionMappings(creds),
      gambitFetch(`apis/v1/challenges/${TC_CHALLENGE_ID}/groups/${groupId}`, {}, creds),
    ]);

    if (groupData && !groupData.error && Array.isArray(groupData.entries)) {
      const group = parseGambitGroup(groupData as Record<string, unknown>, mappings, groupId);
      if (group && group.entries.length > 0) return group;
    }
  } catch {
    // Fall through to legacy methods
  }

  // Legacy ESPN Fantasy API fallback
  type Endpoint = { fetcher: typeof espnFetch; path: string; params: Record<string, string> };
  const endpoints: Endpoint[] = [
    { fetcher: espnFetch, path: `tournament-challenge-bracket/${SEASON}/en/api/v3/group`, params: { groupID: groupId } },
    { fetcher: espnFetch, path: `apis/v3/games/${GAME}/seasons/${SEASON}/segments/${SEGMENT}/leagues/${groupId}`, params: { view: 'groups' } },
    { fetcher: espnFetch, path: `apis/v3/games/${GAME}/seasons/${SEASON}/segments/${SEGMENT}/leagues/${groupId}`, params: {} },
  ];

  let lastError: Error | null = null;
  let lastRaw: unknown = null;

  for (const { fetcher, path, params } of endpoints) {
    try {
      const data = await fetcher(path, params, creds);
      lastRaw = data;
      if (data?.error) { lastError = new Error(String(data.error)); continue; }
      const parsed = parseLegacyGroupResponse(data, groupId);
      if (parsed) return parsed;
    } catch (e) {
      lastError = e as Error;
    }
  }

  throw Object.assign(
    new Error(lastError?.message || 'Could not fetch group data. Check your Group ID and credentials.'),
    { rawData: lastRaw }
  );
}

function parseLegacyGroupResponse(data: unknown, groupId: string): Group | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;

  // ESPN TC legacy format: { g: { id/i, n, e: [...] } }
  if (d.g && typeof d.g === 'object') {
    const g = d.g as Record<string, unknown>;
    const entries = parseTcLegacyEntries(g.e || g.entries);
    if (entries.length > 0) {
      return { id: String(g.id || g.i || groupId), name: String(g.n || g.name || 'Group'), entries };
    }
  }
  if (Array.isArray(d.groups) && d.groups.length > 0) {
    const g = d.groups[0] as Record<string, unknown>;
    return { id: String(g.id || groupId), name: String(g.name || 'Group'), entries: parseLegacyEntries(g.entries) };
  }
  if (d.group && typeof d.group === 'object') {
    const g = d.group as Record<string, unknown>;
    return { id: String(g.id || groupId), name: String(g.name || 'Group'), entries: parseLegacyEntries(g.entries) };
  }
  if (d.entries) {
    return { id: String(d.id || groupId), name: String(d.name || 'Group'), entries: parseLegacyEntries(d.entries) };
  }
  return null;
}

function parseTcLegacyEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((e: unknown, i: number) => {
    if (!e || typeof e !== 'object') return null;
    const entry = e as Record<string, unknown>;
    const firstName = String(entry.firstName || '');
    const lastName = String(entry.lastName || '');
    return {
      id: String(entry.entID || entry.id || i),
      name: String(entry.eN || entry.n || entry.name || `Entry ${i + 1}`),
      ownerName: firstName || lastName ? `${firstName} ${lastName}`.trim() : '',
      currentRank: Number(entry.r || entry.rank || i + 1),
      currentScore: Number(entry.pt || entry.points || 0),
      maxPossibleScore: Number(entry.mp || entry.maxPoints || 0),
      picks: [],
      picksLoaded: false,
    } as Entry;
  }).filter(Boolean) as Entry[];
}

function parseLegacyEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((e: unknown, i: number) => {
    if (!e || typeof e !== 'object') return null;
    const entry = e as Record<string, unknown>;
    const standings = (entry.standings || {}) as Record<string, unknown>;
    return {
      id: String(entry.id || entry.entryId || i),
      name: String(entry.name || entry.entryName || `Entry ${i + 1}`),
      ownerName: String(entry.ownerDisplayName || entry.entrantDisplayName || ''),
      currentRank: Number(standings.rank || entry.rank || i + 1),
      currentScore: Number(standings.points || entry.points || entry.score || 0),
      maxPossibleScore: Number(standings.maxPoints || entry.maxPoints || 0),
      picks: [],
      picksLoaded: false,
    } as Entry;
  }).filter(Boolean) as Entry[];
}

export async function fetchEntryPicks(entryId: string, creds: EspnCredentials): Promise<EntryPick[]> {
  const endpoints: Array<{ path: string; params: Record<string, string> }> = [
    { path: `apis/v3/games/${GAME}/seasons/${SEASON}/segments/${SEGMENT}/entries/${entryId}`, params: { view: 'picks' } },
    { path: `apis/v3/games/${GAME}/seasons/${SEASON}/segments/${SEGMENT}/entries/${entryId}`, params: {} },
  ];

  for (const { path, params } of endpoints) {
    try {
      const data = await espnFetch(path, params, creds);
      if (data?.error) continue;
      const picks = parsePicksResponse(data);
      if (picks.length > 0) return picks;
    } catch { /* try next */ }
  }

  return [];
}

function parsePicksResponse(data: unknown): EntryPick[] {
  if (!data || typeof data !== 'object') return [];
  const d = data as Record<string, unknown>;
  const entry = (d.entry || d) as Record<string, unknown>;
  const rawPicks = entry.picks;

  if (!Array.isArray(rawPicks)) return [];

  return rawPicks
    .map((p: unknown) => {
      if (!p || typeof p !== 'object') return null;
      const pick = p as Record<string, unknown>;
      const slotId = Number(pick.slotId || pick.bracketGameId || pick.gameId);
      const teamId = String(pick.teamId || pick.pickedTeamId || (pick.team as Record<string, unknown>)?.id || '');
      if (!slotId || !teamId) return null;
      return { slotId, teamId };
    })
    .filter(Boolean) as EntryPick[];
}

// Fetch raw data for debugging
export async function fetchRaw(path: string, params: Record<string, string>, creds: EspnCredentials): Promise<unknown> {
  return espnFetch(path, params, creds);
}
