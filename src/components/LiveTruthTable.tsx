import { useState } from 'react';
import type { LogicEvaluation } from '../types/logic';
import { bitToDigit } from '../utils/digitalLogic';

interface LiveTruthTableProps {
  evaluation: LogicEvaluation;
  showStoredBits: boolean;
}

type GateTab = 'xnor' | 'xor' | 'not' | 'and';

export function LiveTruthTable({
  evaluation,
  showStoredBits,
}: LiveTruthTableProps) {
  const [activeTab, setActiveTab] = useState<GateTab>('xnor');

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left: Live 4-Bit Per-Channel Evaluation Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-7">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-medium text-slate-500">
            Real-Time Circuit Telemetry
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-[#101D3A]">
            Per-Bit Gate Evaluation Matrix
          </h3>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-2.5 pr-3">Channel</th>
                <th className="px-3 py-2.5 text-center">Input (I)</th>
                <th className="px-3 py-2.5 text-center">Stored (P)</th>
                <th className="px-3 py-2.5 text-center">XOR (I ⊕ P)</th>
                <th className="px-3 py-2.5 text-center">NOT (Match)</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-xs">
              {evaluation.bits.map((b) => (
                <tr
                  key={b.index}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="py-3 pr-3 font-semibold text-[#101D3A]">
                    Bit {b.index}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 font-bold ${
                        b.input
                          ? 'bg-[#174A91]/10 text-[#174A91]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {bitToDigit(b.input)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className="inline-block rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                      {showStoredBits ? bitToDigit(b.stored) : '*'}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center font-semibold text-slate-700">
                    {bitToDigit(b.xorOut)}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span
                      className={`inline-block rounded px-2 py-0.5 font-bold ${
                        b.match
                          ? 'bg-teal-50 text-[#0E9485]'
                          : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {bitToDigit(b.match)}
                    </span>
                  </td>
                  <td className="py-3 pl-3 text-right font-sans text-xs font-semibold">
                    <span
                      className={
                        b.match ? 'text-[#0E9485]' : 'text-red-600'
                      }
                    >
                      {b.match ? 'Equal' : 'Mismatch'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50 font-mono text-xs text-slate-700">
                <td className="py-2.5 pr-3 pl-2" colSpan={2}>
                  AND 1 (M0 ∧ M1) ={' '}
                  <span className={evaluation.and01 ? 'font-bold text-[#0E9485]' : 'font-bold text-red-600'}>
                    {bitToDigit(evaluation.and01)}
                  </span>
                </td>
                <td className="py-2.5 px-3" colSpan={2}>
                  AND 2 (M2 ∧ M3) ={' '}
                  <span className={evaluation.and23 ? 'font-bold text-[#0E9485]' : 'font-bold text-red-600'}>
                    {bitToDigit(evaluation.and23)}
                  </span>
                </td>
                <td className="py-2.5 pr-2 pl-3 text-right font-sans text-xs text-slate-500" colSpan={2}>
                  2-Input AND Stage
                </td>
              </tr>
              <tr className="border-t-2 border-slate-200 bg-[#F4F7FC] font-mono text-xs font-bold text-[#101D3A]">
                <td className="rounded-bl-lg py-3 pr-3 pl-2" colSpan={4}>
                  FINAL AND = AND 1 ∧ AND 2 (Password Correct)
                </td>
                <td className="px-3 py-3 text-center">
                  <span
                    className={`inline-block rounded px-2.5 py-1 ${
                      evaluation.finalAnd
                        ? 'bg-[#10B981] text-white'
                        : 'bg-red-600 text-white'
                    }`}
                  >
                    {bitToDigit(evaluation.finalAnd)}
                  </span>
                </td>
                <td className="rounded-br-lg py-3 pr-2 pl-3 text-right font-sans">
                  <span
                    className={
                      evaluation.finalAnd ? 'text-[#0E9485]' : 'text-red-600'
                    }
                  >
                    {evaluation.finalAnd ? 'TRUE (All Match)' : 'FALSE'}
                  </span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Right: Interactive Gate Truth Table Reference */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Boolean Logic Reference
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#101D3A]">
              Live Truth Table
            </h3>
          </div>

          <div
            className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            role="tablist"
            aria-label="Logic gate truth tables"
          >
            {(
              [
                { id: 'xnor', label: 'XNOR' },
                { id: 'xor', label: 'XOR' },
                { id: 'not', label: 'NOT' },
                { id: 'and', label: 'AND4' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#101D3A] shadow-xs'
                    : 'text-slate-600 hover:text-[#101D3A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          {activeTab === 'xnor' && (
            <table className="w-full border-collapse text-center font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">Input (I)</th>
                  <th className="py-2">Stored (P)</th>
                  <th className="py-2">I ⊕ P</th>
                  <th className="py-2">NOT(XOR)</th>
                  <th className="py-2 text-right font-sans">Active Bits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { i: false, p: false, xor: false, match: true },
                  { i: false, p: true, xor: true, match: false },
                  { i: true, p: false, xor: true, match: false },
                  { i: true, p: true, xor: false, match: true },
                ].map((row, idx) => {
                  const activeLanes = evaluation.bits.filter(
                    (b) => b.input === row.i && b.stored === row.p,
                  );
                  const isActive = activeLanes.length > 0;
                  return (
                    <tr
                      key={idx}
                      className={
                        isActive ? 'bg-teal-50/70 font-semibold' : 'text-slate-600'
                      }
                    >
                      <td className="py-2.5">{bitToDigit(row.i)}</td>
                      <td className="py-2.5">
                        {showStoredBits ? bitToDigit(row.p) : '•'}
                      </td>
                      <td className="py-2.5">{bitToDigit(row.xor)}</td>
                      <td
                        className={`py-2.5 font-bold ${
                          row.match ? 'text-[#0E9485]' : 'text-red-600'
                        }`}
                      >
                        {bitToDigit(row.match)}
                      </td>
                      <td className="py-2.5 text-right font-sans text-[11px]">
                        {isActive && showStoredBits
                          ? activeLanes.map((l) => `Bit ${l.index}`).join(', ')
                          : isActive
                            ? `${activeLanes.length} bit(s)`
                            : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {activeTab === 'xor' && (
            <table className="w-full border-collapse text-center font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">A (Input)</th>
                  <th className="py-2">B (Stored)</th>
                  <th className="py-2">Output (A ⊕ B)</th>
                  <th className="py-2 text-right font-sans">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { a: '0', b: '0', out: '0', note: 'Same' },
                  { a: '0', b: '1', out: '1', note: 'Different' },
                  { a: '1', b: '0', out: '1', note: 'Different' },
                  { a: '1', b: '1', out: '0', note: 'Same' },
                ].map((r, i) => (
                  <tr key={i} className="text-slate-700">
                    <td className="py-2.5">{r.a}</td>
                    <td className="py-2.5">{r.b}</td>
                    <td className="py-2.5 font-bold text-[#174A91]">{r.out}</td>
                    <td className="py-2.5 text-right font-sans text-slate-500">
                      {r.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'not' && (
            <table className="w-full border-collapse text-center font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">XOR Output</th>
                  <th className="py-2">NOT Output (Match)</th>
                  <th className="py-2 text-right font-sans">Bit Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr className="text-slate-700">
                  <td className="py-3">0 (Bits Equal)</td>
                  <td className="py-3 font-bold text-[#0E9485]">1</td>
                  <td className="py-3 text-right font-sans font-medium text-[#0E9485]">
                    Bit Matched
                  </td>
                </tr>
                <tr className="text-slate-700">
                  <td className="py-3">1 (Bits Differ)</td>
                  <td className="py-3 font-bold text-red-600">0</td>
                  <td className="py-3 text-right font-sans font-medium text-red-600">
                    Bit Mismatched
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {activeTab === 'and' && (
            <table className="w-full border-collapse text-center font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2">M0</th>
                  <th className="py-2">M1</th>
                  <th className="py-2">M2</th>
                  <th className="py-2">M3</th>
                  <th className="py-2">Final AND</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr
                  className={
                    evaluation.finalAnd
                      ? 'bg-teal-50/80 font-bold text-[#0E9485]'
                      : 'text-slate-600'
                  }
                >
                  <td className="py-2.5">1</td>
                  <td className="py-2.5">1</td>
                  <td className="py-2.5">1</td>
                  <td className="py-2.5">1</td>
                  <td className="py-2.5 text-[#0E9485]">1 (UNLOCKED)</td>
                </tr>
                <tr
                  className={
                    !evaluation.finalAnd
                      ? 'bg-slate-50 font-semibold text-[#101D3A]'
                      : 'text-slate-500'
                  }
                >
                  <td className="py-2.5" colSpan={4}>
                    Any Match[i] = 0 (Current: {evaluation.matchedCount}/4)
                  </td>
                  <td className="py-2.5 text-red-600">0 (LOCKED)</td>
                </tr>
              </tbody>
            </table>
          )}

          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            An XNOR equality comparator outputs <span className="font-mono font-semibold text-[#101D3A]">1</span> only when both inputs are identical (<span className="font-mono">0,0</span> or <span className="font-mono">1,1</span>). All four XNOR outputs must be <span className="font-mono font-semibold text-[#101D3A]">1</span> for the 4-input AND gate to grant access.
          </p>
        </div>
      </div>
    </div>
  );
}
