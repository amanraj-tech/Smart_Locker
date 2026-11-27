import {
  CheckCircle2,
  Download,
  History,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ActivityEntry } from '../types/logic';

interface ActivityHistoryViewProps {
  history: ActivityEntry[];
  onClearHistory: () => void;
  onGoToDashboard: () => void;
}

type FilterMode = 'all' | 'granted' | 'denied';

export function ActivityHistoryView({
  history,
  onClearHistory,
  onGoToDashboard,
}: ActivityHistoryViewProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const indexedHistory = useMemo(
    () =>
      history.map((entry, idx) => ({
        ...entry,
        resolvedAttemptNumber: entry.attemptNumber ?? history.length - idx,
      })),
    [history],
  );

  const filteredEntries = useMemo(() => {
    return indexedHistory.filter((entry) => {
      if (filter === 'granted' && !entry.granted) return false;
      if (filter === 'denied' && entry.granted) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.trim().toLowerCase();
        const matchesBits = entry.enteredBits.toLowerCase().includes(q);
        const matchesAttempt = `#${entry.resolvedAttemptNumber}`.includes(q);
        const matchesStatus = (
          entry.granted ? 'unlocked correct granted' : 'locked incorrect denied'
        ).includes(q);
        if (!matchesBits && !matchesStatus && !matchesAttempt) return false;
      }
      return true;
    });
  }, [indexedHistory, filter, searchQuery]);

  const grantedCount = history.filter((h) => h.granted).length;
  const deniedCount = history.length - grantedCount;

  const handleExportCsv = () => {
    const header =
      'Attempt #,Timestamp,Entered Bits,Result,Matched Bits,Locker Status\n';
    const rows = indexedHistory
      .map(
        (h) =>
          `${h.resolvedAttemptNumber},"${h.timestamp}","${h.enteredBits}",${
            h.granted ? 'Correct' : 'Incorrect'
          },${h.matchedCount}/4,${h.granted ? 'UNLOCKED' : 'LOCKED'}`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smart-locker-activity-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Attempts</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#101D3A]">
            {history.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">
            Successful Attempts
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0E9485]">
            {grantedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Failed Attempts</p>
          <p className="mt-2 font-mono text-2xl font-bold text-red-600">
            {deniedCount}
          </p>
        </div>
      </div>

      {/* Log Table Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Filter */}
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'granted', label: 'Unlocked' },
                  { id: 'denied', label: 'Locked' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    filter === item.id
                      ? 'bg-white text-[#101D3A] shadow-xs'
                      : 'text-slate-600 hover:text-[#101D3A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bits or #attempt..."
                aria-label="Search activity log"
                className="min-h-[36px] w-48 rounded-lg border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs text-[#101D3A] placeholder:text-slate-400 focus:border-[#174A91] focus:bg-white focus:outline-none sm:w-56"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {history.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#101D3A] transition-colors hover:bg-slate-50 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5 text-slate-600" />
                  <span>Export CSV</span>
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear History</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClear(false);
                      }}
                      className="min-h-[36px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="min-h-[36px] rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Empty State or Data Table */}
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <History className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-[#101D3A]">
              No password attempts logged yet
            </h3>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
              Submit a 4-bit combination using Enter Password on the Dashboard
              or Logic Simulator to record verification events.
            </p>
            <button
              type="button"
              onClick={onGoToDashboard}
              className="mt-5 min-h-[40px] rounded-xl bg-[#174A91] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123B75]"
            >
              Go to Dashboard
            </button>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No matching attempts found for the current filter.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-3">Attempt #</th>
                  <th className="px-3 py-2.5">Date &amp; Timestamp</th>
                  <th className="px-3 py-2.5">Entered 4-Bit</th>
                  <th className="px-3 py-2.5">Match 0–3</th>
                  <th className="px-3 py-2.5 text-right">Matched Bits</th>
                  <th className="px-3 py-2.5 text-right">Result</th>
                  <th className="py-2.5 pl-3 text-right">Locker Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="py-3 pr-3 font-mono font-bold text-[#101D3A]">
                      #{entry.resolvedAttemptNumber}
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-600 whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="px-3 py-3 font-mono text-sm font-bold tracking-widest text-[#101D3A]">
                      {entry.enteredBits}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5 font-mono text-[11px]">
                        {entry.matches.map((m, i) => (
                          <span
                            key={i}
                            className={`inline-flex h-5 w-6 items-center justify-center rounded border font-semibold ${
                              m
                                ? 'border-emerald-200 bg-emerald-50 text-[#0E9485]'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                          >
                            {m ? '1' : '0'}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-slate-700">
                      {entry.matchedCount}/4
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span
                        className={`font-semibold ${
                          entry.granted ? 'text-[#0E9485]' : 'text-red-600'
                        }`}
                      >
                        {entry.granted ? 'Correct' : 'Incorrect'}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {entry.granted ? (
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#0E9485]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>UNLOCKED</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono font-bold text-red-600">
                          <XCircle className="h-4 w-4" />
                          <span>LOCKED</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
