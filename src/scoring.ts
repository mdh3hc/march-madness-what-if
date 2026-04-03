import { BRACKET_GAMES, GAMES_BY_SLOT, ROUND_POINTS, TEAMS } from './bracketData';
import type { Entry, ProjectedEntry, BracketGame } from './types';

// Compute the effective bracket state given hypothetical overrides.
// Returns a map of slotId -> { topTeamId, bottomTeamId, winnerId }
export function computeEffectiveBracket(
  hypotheticals: Map<number, string>  // slotId -> winning teamId
): Map<number, { topTeamId: string | null; bottomTeamId: string | null; winnerId: string | null }> {
  const result = new Map<number, { topTeamId: string | null; bottomTeamId: string | null; winnerId: string | null }>();

  // Process rounds 1-6 in order so feeders are resolved before dependents
  for (let round = 1; round <= 6; round++) {
    const roundGames = BRACKET_GAMES.filter(g => g.round === round);

    for (const game of roundGames) {
      let topTeamId: string | null = null;
      let bottomTeamId: string | null = null;

      if (round === 1) {
        topTeamId = game.topTeamId;
        bottomTeamId = game.bottomTeamId;
      } else {
        const feederTop = game.feederTopSlot ? result.get(game.feederTopSlot) : null;
        const feederBottom = game.feederBottomSlot ? result.get(game.feederBottomSlot) : null;
        topTeamId = feederTop?.winnerId ?? null;
        bottomTeamId = feederBottom?.winnerId ?? null;
      }

      // Determine effective winner
      let winnerId: string | null = null;

      if (hypotheticals.has(game.slotId)) {
        const hypotheticalWinner = hypotheticals.get(game.slotId)!;
        // Only apply if the hypothetical winner is actually in this game
        if (hypotheticalWinner === topTeamId || hypotheticalWinner === bottomTeamId) {
          winnerId = hypotheticalWinner;
        } else if (topTeamId === null || bottomTeamId === null) {
          // One or both teams unknown (cascaded from another hypothetical)
          // Accept the hypothetical
          winnerId = hypotheticalWinner;
        }
      } else {
        // Check if the actual winner applies (requires actual teams match)
        if (game.actualWinnerId) {
          if (game.actualWinnerId === topTeamId || game.actualWinnerId === bottomTeamId) {
            winnerId = game.actualWinnerId;
          } else if (round > 1 && (topTeamId === null || bottomTeamId === null)) {
            // The feeder was modified by a hypothetical, so the actual result doesn't apply
            winnerId = null;
          } else if (round === 1) {
            winnerId = game.actualWinnerId;
          }
        }
      }

      result.set(game.slotId, { topTeamId, bottomTeamId, winnerId });
    }
  }

  return result;
}

// Get all descendant slot IDs (games whose outcome depends on the given slot's winner)
export function getDescendantSlots(slotId: number): number[] {
  const descendants: number[] = [];
  const queue = [slotId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    // Find games that have current as a feeder
    for (const game of BRACKET_GAMES) {
      if (game.feederTopSlot === current || game.feederBottomSlot === current) {
        descendants.push(game.slotId);
        queue.push(game.slotId);
      }
    }
  }

  return descendants;
}

// Calculate projected scores for all entries given current hypotheticals
export function calculateProjectedScores(
  entries: Entry[],
  hypotheticals: Map<number, string>
): ProjectedEntry[] {
  const effectiveBracket = computeEffectiveBracket(hypotheticals);
  const hasHypotheticals = hypotheticals.size > 0;

  const projected: ProjectedEntry[] = entries.map(entry => {
    let score = 0;
    let maxPossible = 0;

    if (entry.picksLoaded) {
      // Full recalculation from picks
      for (const game of BRACKET_GAMES) {
        const effective = effectiveBracket.get(game.slotId);
        if (!effective) continue;

        const pick = entry.picks.find(p => p.slotId === game.slotId);
        if (!pick) continue;

        const pts = ROUND_POINTS[game.round] || 0;

        if (effective.winnerId !== null) {
          if (pick.teamId === effective.winnerId) {
            score += pts;
          }
          // Game decided, max doesn't change
        } else {
          // Game not yet decided - is the pick still alive?
          const pickTeam = pick.teamId;
          const isAlive = isTeamAliveInSlot(pickTeam, game.slotId, effectiveBracket);
          if (isAlive) {
            maxPossible += pts;
          }
        }
      }
      maxPossible += score;
    } else {
      // No picks loaded - use ESPN-reported scores
      score = entry.currentScore;
      maxPossible = entry.maxPossibleScore;
    }

    return {
      ...entry,
      projectedScore: score,
      projectedMaxPossible: maxPossible,
      projectedRank: 0,
      rankChange: 0,
      additionalPoints: score - entry.currentScore,
    };
  });

  // Assign projected ranks
  const sorted = [...projected].sort((a, b) => b.projectedScore - a.projectedScore);
  sorted.forEach((entry, i) => {
    entry.projectedRank = i + 1;
    entry.rankChange = entry.currentRank - entry.projectedRank;
  });

  return sorted;
}

// Check if a team can still appear in a given game slot (not yet eliminated)
function isTeamAliveInSlot(
  teamId: string,
  slotId: number,
  effectiveBracket: Map<number, { topTeamId: string | null; bottomTeamId: string | null; winnerId: string | null }>
): boolean {
  const game = GAMES_BY_SLOT[slotId];
  if (!game) return false;

  if (game.round === 1) {
    return game.topTeamId === teamId || game.bottomTeamId === teamId;
  }

  // For later rounds, the team must have won all prior games to get here
  const effective = effectiveBracket.get(slotId);
  if (!effective) return false;

  // If the game has a determined winner, the team is not "alive" for max purposes
  // (but this branch should not be called if winnerId is set)
  if (effective.winnerId !== null) return false;

  // Check if team is one of the two teams that could potentially play
  return effective.topTeamId === teamId || effective.bottomTeamId === teamId;
}

// Compute the "what if" score delta for a single scenario
export interface WhatIfResult {
  entry: Entry;
  baseScore: number;
  hypotheticalScore: number;
  delta: number;
  baseRank: number;
  newRank: number;
}

// Get the set of remaining/upcoming games (no actual winner yet)
export function getRemainingGames(): BracketGame[] {
  return BRACKET_GAMES.filter(g => g.actualWinnerId === null);
}

// Get teams currently alive (in Final Four or later)
export function getAliveTeams(): string[] {
  const effectiveBracket = computeEffectiveBracket(new Map());
  const alive = new Set<string>();

  for (const game of BRACKET_GAMES) {
    if (game.actualWinnerId === null) {
      const eff = effectiveBracket.get(game.slotId);
      if (eff?.topTeamId) alive.add(eff.topTeamId);
      if (eff?.bottomTeamId) alive.add(eff.bottomTeamId);
    }
  }

  return Array.from(alive);
}

// Get the teams for a given slot based on the effective bracket
export function getTeamsForSlot(
  slotId: number,
  hypotheticals: Map<number, string>
): { topTeamId: string | null; bottomTeamId: string | null } {
  const effectiveBracket = computeEffectiveBracket(hypotheticals);
  const eff = effectiveBracket.get(slotId);
  return {
    topTeamId: eff?.topTeamId ?? null,
    bottomTeamId: eff?.bottomTeamId ?? null,
  };
}

// How many entries picked a given team to win a given slot
export function countPicksForTeam(
  entries: Entry[],
  slotId: number,
  teamId: string
): number {
  return entries.filter(e =>
    e.picksLoaded && e.picks.some(p => p.slotId === slotId && p.teamId === teamId)
  ).length;
}

// Which entries would benefit from team X winning slot S
export function getEntriesBenefiting(
  entries: Entry[],
  slotId: number,
  teamId: string
): Entry[] {
  return entries.filter(e =>
    e.picksLoaded && e.picks.some(p => p.slotId === slotId && p.teamId === teamId)
  );
}
