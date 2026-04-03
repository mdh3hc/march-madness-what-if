import { useState } from 'react';
import type { BracketGame, Team } from '../types';
import { TEAMS, ROUND_NAMES, ROUND_POINTS } from '../bracketData';

interface Props {
  game: BracketGame;
  topTeamId: string | null;
  bottomTeamId: string | null;
  actualWinnerId: string | null;
  hypotheticalWinnerId: string | null;
  effectiveWinnerId: string | null;
  onSetHypothetical: (slotId: number, winnerId: string | null) => void;
  getPickCount: (slotId: number, teamId: string) => number;
  totalEntries: number;
  isHistorical: boolean;
  compact?: boolean;
}

export default function GameCard({
  game,
  topTeamId,
  bottomTeamId,
  actualWinnerId,
  hypotheticalWinnerId,
  effectiveWinnerId,
  onSetHypothetical,
  getPickCount,
  totalEntries,
  isHistorical,
  compact = false,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const hasHypothetical = hypotheticalWinnerId !== null;
  const isPending = effectiveWinnerId === null;

  const topTeam = topTeamId ? TEAMS[topTeamId] : null;
  const bottomTeam = bottomTeamId ? TEAMS[bottomTeamId] : null;

  const topPickCount = topTeamId ? getPickCount(game.slotId, topTeamId) : 0;
  const bottomPickCount = bottomTeamId ? getPickCount(game.slotId, bottomTeamId) : 0;
  const totalPicks = topPickCount + bottomPickCount;

  const handlePick = (teamId: string) => {
    if (effectiveWinnerId === teamId && !hasHypothetical) return; // already the actual winner, no-op
    if (hypotheticalWinnerId === teamId) {
      // Toggle off
      onSetHypothetical(game.slotId, null);
    } else {
      onSetHypothetical(game.slotId, teamId);
    }
    setExpanded(false);
  };

  const handleClearHypothetical = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSetHypothetical(game.slotId, null);
  };

  const borderColor = hasHypothetical
    ? 'border-amber-600'
    : isPending
    ? 'border-blue-800'
    : 'border-slate-700';

  if (compact) {
    return (
      <div
        className={`bg-slate-800 rounded-lg border ${borderColor} overflow-hidden cursor-pointer hover:border-slate-600 transition-colors`}
        onClick={() => setExpanded(e => !e)}
      >
        <div className="px-2 py-1">
          <TeamRow
            team={topTeam}
            teamId={topTeamId}
            isWinner={effectiveWinnerId === topTeamId}
            isHypotheticalWinner={hypotheticalWinnerId === topTeamId}
            isActualWinner={actualWinnerId === topTeamId}
            pickCount={topPickCount}
            totalPicks={totalPicks}
            totalEntries={totalEntries}
            compact
          />
          <TeamRow
            team={bottomTeam}
            teamId={bottomTeamId}
            isWinner={effectiveWinnerId === bottomTeamId}
            isHypotheticalWinner={hypotheticalWinnerId === bottomTeamId}
            isActualWinner={actualWinnerId === bottomTeamId}
            pickCount={bottomPickCount}
            totalPicks={totalPicks}
            totalEntries={totalEntries}
            compact
          />
        </div>
        {expanded && (
          <WinnerPicker
            topTeamId={topTeamId}
            bottomTeamId={bottomTeamId}
            hypotheticalWinnerId={hypotheticalWinnerId}
            isHistorical={isHistorical}
            onPick={handlePick}
            onClear={hypotheticalWinnerId ? handleClearHypothetical : undefined}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`bg-slate-800/80 rounded-xl border ${borderColor} overflow-hidden transition-colors`}
    >
      {/* Header */}
      <div className="px-3 py-2 border-b border-slate-700/50 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {ROUND_NAMES[game.round]}
          {game.region !== 'final4' && game.region !== 'championship' && ` · ${capitalize(game.region)}`}
        </span>
        <div className="flex items-center gap-1">
          <span className="text-xs text-blue-400">{ROUND_POINTS[game.round]} pts</span>
          {hasHypothetical && (
            <span
              className="text-xs bg-amber-600 text-white px-1.5 py-0.5 rounded cursor-pointer hover:bg-amber-500 transition-colors"
              onClick={handleClearHypothetical}
              title="Click to clear what-if"
            >
              what-if ×
            </span>
          )}
        </div>
      </div>

      {/* Teams */}
      <div className="p-3 space-y-1.5">
        <TeamRow
          team={topTeam}
          teamId={topTeamId}
          isWinner={effectiveWinnerId === topTeamId}
          isHypotheticalWinner={hypotheticalWinnerId === topTeamId}
          isActualWinner={actualWinnerId === topTeamId}
          pickCount={topPickCount}
          totalPicks={totalPicks}
          totalEntries={totalEntries}
        />
        <div className="text-center text-xs text-slate-600 font-medium">vs</div>
        <TeamRow
          team={bottomTeam}
          teamId={bottomTeamId}
          isWinner={effectiveWinnerId === bottomTeamId}
          isHypotheticalWinner={hypotheticalWinnerId === bottomTeamId}
          isActualWinner={actualWinnerId === bottomTeamId}
          pickCount={bottomPickCount}
          totalPicks={totalPicks}
          totalEntries={totalEntries}
        />
      </div>

      {/* Pick buttons - show if game is pending or historical (for what-if) */}
      {(isPending || isHistorical) && (topTeamId || bottomTeamId) && (
        <div className="px-3 pb-3">
          {isPending ? (
            <div className="flex gap-2">
              {topTeamId && (
                <button
                  onClick={() => handlePick(topTeamId)}
                  className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors ${
                    hypotheticalWinnerId === topTeamId
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                  }`}
                >
                  {topTeam?.abbreviation || 'Pick top'}
                </button>
              )}
              {bottomTeamId && (
                <button
                  onClick={() => handlePick(bottomTeamId)}
                  className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors ${
                    hypotheticalWinnerId === bottomTeamId
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                  }`}
                >
                  {bottomTeam?.abbreviation || 'Pick bottom'}
                </button>
              )}
            </div>
          ) : (
            // Historical game - show "what if?" button
            <button
              onClick={() => setExpanded(e => !e)}
              className="w-full text-xs py-1.5 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-slate-700 transition-colors border border-slate-700"
            >
              {expanded ? 'Cancel' : (hasHypothetical ? '✓ what-if set' : 'Set what-if scenario')}
            </button>
          )}
          {isHistorical && expanded && (
            <WinnerPicker
              topTeamId={topTeamId}
              bottomTeamId={bottomTeamId}
              hypotheticalWinnerId={hypotheticalWinnerId}
              isHistorical={isHistorical}
              onPick={handlePick}
              onClear={hypotheticalWinnerId ? handleClearHypothetical : undefined}
            />
          )}
        </div>
      )}
    </div>
  );
}

interface TeamRowProps {
  team: Team | null;
  teamId: string | null;
  isWinner: boolean;
  isHypotheticalWinner: boolean;
  isActualWinner: boolean;
  pickCount: number;
  totalPicks: number;
  totalEntries: number;
  compact?: boolean;
}

function TeamRow({ team, teamId, isWinner, isHypotheticalWinner, isActualWinner, pickCount, totalPicks, totalEntries, compact = false }: TeamRowProps) {
  const pickPct = totalEntries > 0 ? Math.round((pickCount / totalEntries) * 100) : 0;

  if (!teamId) {
    return (
      <div className={`flex items-center gap-2 px-2 py-1 rounded-lg bg-slate-700/30 ${compact ? 'text-xs' : 'text-sm'}`}>
        <span className="text-slate-600 text-xs">TBD</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
      isHypotheticalWinner
        ? 'bg-amber-900/40 border border-amber-700'
        : isActualWinner
        ? 'bg-green-900/30 border border-green-800'
        : isWinner && !isActualWinner
        ? 'bg-slate-700/50'
        : 'bg-slate-700/20'
    } ${compact ? 'text-xs' : 'text-sm'}`}>
      {team?.seed && (
        <span className="text-slate-500 font-mono text-xs w-4 text-center flex-shrink-0">{team.seed}</span>
      )}
      <span className={`flex-1 font-medium truncate ${
        isHypotheticalWinner ? 'text-amber-300' :
        isActualWinner ? 'text-green-400' :
        isWinner ? 'text-slate-200' : 'text-slate-400'
      }`}>
        {team?.abbreviation || teamId}
        {isActualWinner && !isHypotheticalWinner && <span className="ml-1 text-green-500 text-xs">✓</span>}
        {isHypotheticalWinner && <span className="ml-1 text-amber-400 text-xs">★</span>}
      </span>
      {totalEntries > 0 && pickCount > 0 && !compact && (
        <div className="flex items-center gap-1 flex-shrink-0">
          <div className="w-16 bg-slate-700 rounded-full h-1">
            <div
              className="bg-blue-500 h-1 rounded-full"
              style={{ width: `${pickPct}%` }}
            />
          </div>
          <span className="text-slate-500 text-xs">{pickCount}</span>
        </div>
      )}
    </div>
  );
}

interface WinnerPickerProps {
  topTeamId: string | null;
  bottomTeamId: string | null;
  hypotheticalWinnerId: string | null;
  isHistorical: boolean;
  onPick: (teamId: string) => void;
  onClear?: (e: React.MouseEvent) => void;
}

function WinnerPicker({ topTeamId, bottomTeamId, hypotheticalWinnerId, isHistorical, onPick, onClear }: WinnerPickerProps) {
  const topTeam = topTeamId ? TEAMS[topTeamId] : null;
  const bottomTeam = bottomTeamId ? TEAMS[bottomTeamId] : null;

  return (
    <div className="mt-2 p-2 bg-slate-900 rounded-lg border border-amber-800 space-y-1">
      <p className="text-xs text-amber-400 font-medium">
        {isHistorical ? 'What if…' : 'Pick winner:'}
      </p>
      <div className="flex gap-1">
        {topTeamId && (
          <button
            onClick={() => onPick(topTeamId)}
            className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors ${
              hypotheticalWinnerId === topTeamId
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 hover:bg-amber-900 text-slate-300 border border-slate-700'
            }`}
          >
            {topTeam?.abbreviation || topTeamId} wins
          </button>
        )}
        {bottomTeamId && (
          <button
            onClick={() => onPick(bottomTeamId)}
            className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors ${
              hypotheticalWinnerId === bottomTeamId
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 hover:bg-amber-900 text-slate-300 border border-slate-700'
            }`}
          >
            {bottomTeam?.abbreviation || bottomTeamId} wins
          </button>
        )}
        {onClear && (
          <button
            onClick={onClear}
            className="px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:text-red-400 hover:bg-slate-700 transition-colors"
            title="Remove what-if"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
