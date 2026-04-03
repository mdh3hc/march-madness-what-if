import type { ProjectedEntry } from '../types';

interface Props {
  entries: ProjectedEntry[];
  hasHypotheticals: boolean;
  groupName: string;
}

export default function Standings({ entries, hasHypotheticals, groupName }: Props) {
  const showProjected = hasHypotheticals;

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <h2 className="font-semibold text-slate-200">{groupName}</h2>
        <span className="text-xs text-slate-500">{entries.length} entries</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs text-slate-500">
              <th className="text-left px-4 py-2 w-10">
                {showProjected ? 'Proj.' : 'Rank'}
              </th>
              <th className="text-left px-4 py-2">Entry</th>
              <th className="text-right px-4 py-2">
                {showProjected ? 'Proj. Score' : 'Score'}
              </th>
              <th className="text-right px-4 py-2">Max</th>
              {showProjected && (
                <>
                  <th className="text-right px-4 py-2">Current</th>
                  <th className="text-right px-4 py-2">Change</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, i) => {
              const rankChange = entry.rankChange;
              return (
                <tr
                  key={entry.id}
                  className={`border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors ${
                    i === 0 ? 'bg-amber-950/20' : ''
                  }`}
                >
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                    <div className="flex items-center gap-1">
                      <span>{showProjected ? entry.projectedRank : entry.currentRank}</span>
                      {showProjected && rankChange !== 0 && (
                        <span className={`text-xs ${rankChange > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {rankChange > 0 ? `↑${rankChange}` : `↓${Math.abs(rankChange)}`}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-200">{entry.name}</div>
                    {entry.ownerName && entry.ownerName !== entry.name && (
                      <div className="text-xs text-slate-500">{entry.ownerName}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-semibold font-mono ${
                      showProjected && entry.additionalPoints > 0
                        ? 'text-green-400'
                        : 'text-slate-200'
                    }`}>
                      {showProjected
                        ? entry.picksLoaded
                          ? entry.projectedScore
                          : `~${entry.currentScore}`
                        : entry.currentScore}
                    </span>
                    {showProjected && entry.picksLoaded && entry.additionalPoints > 0 && (
                      <span className="text-green-500 text-xs ml-1">+{entry.additionalPoints}</span>
                    )}
                    {showProjected && !entry.picksLoaded && (
                      <span className="text-slate-600 text-xs ml-1">(est)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500 font-mono text-xs">
                    {showProjected
                      ? entry.picksLoaded
                        ? entry.projectedMaxPossible
                        : '—'
                      : entry.maxPossibleScore || '—'}
                  </td>
                  {showProjected && (
                    <>
                      <td className="px-4 py-3 text-right text-slate-500 font-mono text-xs">
                        {entry.currentScore}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {entry.picksLoaded ? (
                          <span className={`font-mono text-xs font-medium ${
                            entry.additionalPoints > 0
                              ? 'text-green-400'
                              : entry.additionalPoints < 0
                              ? 'text-red-400'
                              : 'text-slate-600'
                          }`}>
                            {entry.additionalPoints > 0 ? '+' : ''}{entry.additionalPoints}
                          </span>
                        ) : (
                          <span className="text-slate-700 text-xs">?</span>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {entries.length === 0 && (
        <div className="text-center py-12 text-slate-500">No entries found in this group.</div>
      )}
    </div>
  );
}
