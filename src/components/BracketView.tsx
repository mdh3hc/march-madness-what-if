import { useState } from 'react';
import type { Entry } from '../types';
import { BRACKET_GAMES, TEAMS, ROUND_NAMES, REGION_NAMES, ROUND_POINTS, GAMES_BY_SLOT } from '../bracketData';
import { computeEffectiveBracket } from '../scoring';
import GameCard from './GameCard';

interface Props {
  hypotheticals: Map<number, string>;
  onSetHypothetical: (slotId: number, winnerId: string | null) => void;
  entries: Entry[];
}

type ViewMode = 'remaining' | 'full';

export default function BracketView({ hypotheticals, onSetHypothetical, entries }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('remaining');
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const effectiveBracket = computeEffectiveBracket(hypotheticals);

  const remainingGames = BRACKET_GAMES.filter(g =>
    effectiveBracket.get(g.slotId)?.winnerId === null
  );

  const regions = [
    { key: 'east',    label: 'East',         range: [1, 15] },
    { key: 'west',    label: 'West',          range: [16, 30] },
    { key: 'south',   label: 'South',         range: [31, 45] },
    { key: 'midwest', label: 'Midwest',       range: [46, 60] },
    { key: 'final4',  label: 'Final Four',    range: [61, 62] },
    { key: 'championship', label: 'Championship', range: [63, 63] },
  ];

  const getPickCount = (slotId: number, teamId: string) =>
    entries.filter(e => e.picksLoaded && e.picks.some(p => p.slotId === slotId && p.teamId === teamId)).length;

  return (
    <div className="space-y-4">
      {/* View mode toggle */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-slate-900 rounded-xl p-1">
          <button
            onClick={() => setViewMode('remaining')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              viewMode === 'remaining' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Remaining games
          </button>
          <button
            onClick={() => setViewMode('full')}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              viewMode === 'full' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Full bracket
          </button>
        </div>

        {viewMode === 'full' && (
          <div className="flex items-center gap-1 bg-slate-900 rounded-xl p-1 flex-wrap">
            <button
              onClick={() => setSelectedRegion(null)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                selectedRegion === null ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            {regions.map(r => (
              <button
                key={r.key}
                onClick={() => setSelectedRegion(r.key)}
                className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  selectedRegion === r.key ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {viewMode === 'remaining' && (
        <RemainingGamesView
          games={remainingGames}
          effectiveBracket={effectiveBracket}
          hypotheticals={hypotheticals}
          onSetHypothetical={onSetHypothetical}
          getPickCount={getPickCount}
          totalEntries={entries.length}
        />
      )}

      {viewMode === 'full' && (
        <FullBracketView
          effectiveBracket={effectiveBracket}
          hypotheticals={hypotheticals}
          onSetHypothetical={onSetHypothetical}
          getPickCount={getPickCount}
          totalEntries={entries.length}
          selectedRegion={selectedRegion}
          regions={regions}
        />
      )}
    </div>
  );
}

interface EffectiveGame {
  topTeamId: string | null;
  bottomTeamId: string | null;
  winnerId: string | null;
}

interface RemainingProps {
  games: typeof BRACKET_GAMES;
  effectiveBracket: Map<number, EffectiveGame>;
  hypotheticals: Map<number, string>;
  onSetHypothetical: (slotId: number, winnerId: string | null) => void;
  getPickCount: (slotId: number, teamId: string) => number;
  totalEntries: number;
}

function RemainingGamesView({ games, effectiveBracket, hypotheticals, onSetHypothetical, getPickCount, totalEntries }: RemainingProps) {
  if (games.length === 0) {
    return (
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-8 text-center text-slate-500">
        All games have been decided!
      </div>
    );
  }

  // Group by round
  const byRound = new Map<number, typeof BRACKET_GAMES>();
  for (const game of games) {
    if (!byRound.has(game.round)) byRound.set(game.round, []);
    byRound.get(game.round)!.push(game);
  }

  const roundEntries = Array.from(byRound.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <div className="space-y-6">
      {roundEntries.map(([round, roundGames]) => (
        <div key={round}>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
            {ROUND_NAMES[round]}
            <span className="ml-2 text-xs font-normal text-blue-400">
              {ROUND_POINTS[round]} pts each
            </span>
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {roundGames.map(game => {
              const eff = effectiveBracket.get(game.slotId);
              const hyp = hypotheticals.get(game.slotId);
              return (
                <GameCard
                  key={game.slotId}
                  game={game}
                  topTeamId={eff?.topTeamId ?? null}
                  bottomTeamId={eff?.bottomTeamId ?? null}
                  actualWinnerId={game.actualWinnerId}
                  hypotheticalWinnerId={hyp ?? null}
                  effectiveWinnerId={eff?.winnerId ?? null}
                  onSetHypothetical={onSetHypothetical}
                  getPickCount={getPickCount}
                  totalEntries={totalEntries}
                  isHistorical={false}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

interface FullBracketProps {
  effectiveBracket: Map<number, EffectiveGame>;
  hypotheticals: Map<number, string>;
  onSetHypothetical: (slotId: number, winnerId: string | null) => void;
  getPickCount: (slotId: number, teamId: string) => number;
  totalEntries: number;
  selectedRegion: string | null;
  regions: { key: string; label: string; range: number[] }[];
}

function FullBracketView({ effectiveBracket, hypotheticals, onSetHypothetical, getPickCount, totalEntries, selectedRegion, regions }: FullBracketProps) {
  const filteredRegions = selectedRegion
    ? regions.filter(r => r.key === selectedRegion)
    : regions;

  return (
    <div className="space-y-8">
      {filteredRegions.map(region => {
        const [start, end] = region.range;
        const games = BRACKET_GAMES.filter(g => g.slotId >= start && g.slotId <= end);

        // Group by round
        const byRound = new Map<number, typeof BRACKET_GAMES>();
        for (const game of games) {
          if (!byRound.has(game.round)) byRound.set(game.round, []);
          byRound.get(game.round)!.push(game);
        }

        return (
          <div key={region.key} className="bg-slate-900 rounded-xl border border-slate-800 p-4">
            <h3 className="text-base font-bold text-slate-200 mb-4">{region.label}</h3>
            <div className="space-y-4">
              {Array.from(byRound.entries()).sort((a, b) => a[0] - b[0]).map(([round, roundGames]) => (
                <div key={round}>
                  <div className="text-xs text-slate-500 mb-2 font-medium">
                    {ROUND_NAMES[round]}
                  </div>
                  <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {roundGames.map(game => {
                      const eff = effectiveBracket.get(game.slotId);
                      const hyp = hypotheticals.get(game.slotId);
                      const isHistorical = game.actualWinnerId !== null;
                      return (
                        <GameCard
                          key={game.slotId}
                          game={game}
                          topTeamId={eff?.topTeamId ?? null}
                          bottomTeamId={eff?.bottomTeamId ?? null}
                          actualWinnerId={game.actualWinnerId}
                          hypotheticalWinnerId={hyp ?? null}
                          effectiveWinnerId={eff?.winnerId ?? null}
                          onSetHypothetical={onSetHypothetical}
                          getPickCount={getPickCount}
                          totalEntries={totalEntries}
                          isHistorical={isHistorical}
                          compact={round <= 2}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
