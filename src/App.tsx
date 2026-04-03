import { useState, useCallback } from 'react';
import type { Group, EspnCredentials } from './types';
import { fetchGroup, fetchEntryPicks, fetchRaw } from './api';
import { calculateProjectedScores, getDescendantSlots } from './scoring';
import { GAMES_BY_SLOT } from './bracketData';
import GroupInput from './components/GroupInput';
import Standings from './components/Standings';
import BracketView from './components/BracketView';
import CredentialsPanel from './components/CredentialsPanel';

type Tab = 'standings' | 'bracket';

export default function App() {
  const [creds, setCreds] = useState<EspnCredentials>(() => {
    try {
      return JSON.parse(localStorage.getItem('espn_creds') || '{}');
    } catch { return { espnS2: '', swid: '' }; }
  });
  const [groupId, setGroupId] = useState<string>(() =>
    localStorage.getItem('espn_group_id') || ''
  );
  const [group, setGroup] = useState<Group | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingPicks, setLoadingPicks] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugRaw, setDebugRaw] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('standings');

  // slotId -> teamId (hypothetical winner overrides)
  const [hypotheticals, setHypotheticals] = useState<Map<number, string>>(new Map());

  const saveCreds = useCallback((c: EspnCredentials) => {
    setCreds(c);
    localStorage.setItem('espn_creds', JSON.stringify(c));
  }, []);

  const loadGroup = useCallback(async (id: string) => {
    const cleanId = id.trim();
    if (!cleanId) return;

    // Extract UUID from full URL if pasted
    const uuidMatch = cleanId.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
    const resolvedId = uuidMatch ? uuidMatch[0] : cleanId;

    setGroupId(resolvedId);
    localStorage.setItem('espn_group_id', resolvedId);
    setLoading(true);
    setError(null);
    setDebugRaw(null);

    try {
      const g = await fetchGroup(resolvedId, creds);
      setGroup(g);
    } catch (e) {
      const err = e as Error & { rawData?: unknown };
      setError(err.message);
      if (err.rawData) {
        setDebugRaw(JSON.stringify(err.rawData, null, 2));
      } else {
        // Fetch raw to help debug
        try {
          const raw = await fetchRaw(
            `apis/v3/games/tcmen/seasons/2026/segments/0/leagues/${resolvedId}`,
            {},
            creds
          );
          setDebugRaw(JSON.stringify(raw, null, 2));
        } catch {
          // ignore
        }
      }
    } finally {
      setLoading(false);
    }
  }, [creds]);

  // Load all picks for all entries (for full score calculation)
  const loadAllPicks = useCallback(async () => {
    if (!group) return;
    setLoadingPicks(true);

    const updated = { ...group };
    updated.entries = await Promise.all(
      group.entries.map(async (entry) => {
        if (entry.picksLoaded) return entry;
        try {
          const picks = await fetchEntryPicks(entry.id, creds);
          return { ...entry, picks, picksLoaded: picks.length > 0 };
        } catch {
          return entry;
        }
      })
    );
    setGroup(updated);
    setLoadingPicks(false);
  }, [group, creds]);

  const setHypothetical = useCallback((slotId: number, winnerId: string | null) => {
    setHypotheticals(prev => {
      const next = new Map(prev);
      if (winnerId === null) {
        next.delete(slotId);
        // Clear descendants too
        for (const descSlot of getDescendantSlots(slotId)) {
          next.delete(descSlot);
        }
      } else {
        next.set(slotId, winnerId);
        // Clear downstream hypotheticals that might conflict
        for (const descSlot of getDescendantSlots(slotId)) {
          const descGame = GAMES_BY_SLOT[descSlot];
          if (descGame && next.has(descSlot)) {
            // Remove downstream hypotheticals - they depend on this game's winner
            next.delete(descSlot);
          }
        }
      }
      return next;
    });
  }, []);

  const clearHypotheticals = useCallback(() => {
    setHypotheticals(new Map());
  }, []);

  const projectedEntries = group
    ? calculateProjectedScores(group.entries, hypotheticals)
    : [];

  const hasHypotheticals = hypotheticals.size > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">March Madness Simulator</h1>
            <p className="text-xs text-slate-400">ESPN Tournament Challenge — 2026</p>
          </div>
          <div className="flex items-center gap-2">
            {hasHypotheticals && (
              <button
                onClick={clearHypotheticals}
                className="text-xs bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded-lg transition-colors"
              >
                Clear {hypotheticals.size} what-if{hypotheticals.size !== 1 ? 's' : ''}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Credentials + Group Input */}
        <div className="grid md:grid-cols-2 gap-4">
          <CredentialsPanel creds={creds} onChange={saveCreds} />
          <GroupInput
            defaultValue={groupId}
            onLoad={loadGroup}
            loading={loading}
          />
        </div>

        {error && (
          <div className="bg-red-950 border border-red-800 rounded-xl p-4 text-red-300 text-sm space-y-2">
            <p><strong>Error:</strong> {error}</p>
            <p className="text-red-400 text-xs">
              Make sure your ESPN credentials are correct and the group ID is valid.
            </p>
            {debugRaw && (
              <details className="mt-2">
                <summary className="cursor-pointer text-xs text-red-400 hover:text-red-300">
                  Raw ESPN API response (share this to debug)
                </summary>
                <pre className="mt-2 text-xs text-slate-400 bg-slate-900 rounded p-3 overflow-auto max-h-64 whitespace-pre-wrap">
                  {debugRaw}
                </pre>
              </details>
            )}
          </div>
        )}

        {group && (
          <>
            {/* Tab navigation */}
            <div className="flex items-center gap-1 bg-slate-900 rounded-xl p-1 w-fit">
              {(['standings', 'bracket'] as Tab[]).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                    tab === t
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
              {!group.entries.some(e => e.picksLoaded) && (
                <button
                  onClick={loadAllPicks}
                  disabled={loadingPicks}
                  className="ml-2 px-3 py-2 rounded-lg text-xs text-amber-400 hover:text-amber-300 border border-amber-800 hover:border-amber-600 transition-colors disabled:opacity-50"
                >
                  {loadingPicks ? 'Loading picks...' : 'Load picks (for full simulation)'}
                </button>
              )}
            </div>

            {hasHypotheticals && (
              <div className="bg-amber-950 border border-amber-700 rounded-xl px-4 py-3 text-sm text-amber-200">
                <span className="font-semibold">What-if mode active</span>
                {' — '}
                Showing projected standings with {hypotheticals.size} hypothetical outcome{hypotheticals.size !== 1 ? 's' : ''} applied.
                {!group.entries.some(e => e.picksLoaded) && (
                  <span className="text-amber-400 ml-1">
                    Load picks above for accurate projections.
                  </span>
                )}
              </div>
            )}

            {tab === 'standings' && (
              <Standings
                entries={projectedEntries}
                hasHypotheticals={hasHypotheticals}
                groupName={group.name}
              />
            )}

            {tab === 'bracket' && (
              <BracketView
                hypotheticals={hypotheticals}
                onSetHypothetical={setHypothetical}
                entries={group.entries}
              />
            )}
          </>
        )}

        {!group && !loading && !error && (
          <div className="text-center py-20 text-slate-500">
            <div className="text-5xl mb-4">🏀</div>
            <p className="text-lg text-slate-400">Enter your ESPN group ID to get started</p>
            <p className="text-sm mt-2">
              You can paste the full group URL or just the UUID
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
