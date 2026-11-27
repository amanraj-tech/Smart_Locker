import { ArrowDown, Cpu, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { gateAND2, gateNOT, gateXNOR, gateXOR } from '../utils/digitalLogic';

export function HowItWorksView() {
  const [testA, setTestA] = useState<boolean>(true);
  const [testB, setTestB] = useState<boolean>(true);

  const xorVal = gateXOR(testA, testB);
  const xnorVal = gateXNOR(testA, testB);
  const notVal = gateNOT(testA);
  const andVal = gateAND2(testA, testB);

  return (
    <div className="space-y-8">
      {/* Signal Pipeline Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            B.Tech CSE (AI &amp; ML) Capstone · LabVIEW 7.1 Logic Architecture
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#101D3A]">
            How Digital Logic Secures the Smart Locker
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Instead of comparing text strings in software, the Smart Locker
            compares each 1-bit switch (<span className="font-mono font-semibold text-[#101D3A]">I0–I3</span>)
            against its corresponding stored password bit (<span className="font-mono font-semibold text-[#101D3A]">P0–P3</span>)
            using hardware Boolean gates.
          </p>
        </div>

        {/* Vertical Two-Stage Logic Flow */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-[#F4F7FC] p-6 text-center">
            <span className="text-xs font-semibold text-[#174A91]">
              Stage 1 · Per-Bit Equality Comparison (i = 0, 1, 2, 3)
            </span>
            <div className="mt-5 flex w-full max-w-xs flex-col items-center gap-2 font-mono text-xs font-bold">
              <div className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[#101D3A]">
                Input Bit + Stored Bit
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[#174A91]">
                XOR Gate
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[#0E9485]">
                NOT Gate
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg bg-[#101D3A] px-4 py-2.5 text-[#13B8A6]">
                Bit Match[i]
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              <code className="font-mono font-semibold text-[#101D3A]">
                Match[i] = NOT(Input[i] XOR Stored[i])
              </code>
              . Matching bits yield XOR = 0, which the NOT gate inverts to 1.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-[#F4F7FC] p-6 text-center">
            <span className="text-xs font-semibold text-[#0E9485]">
              Stage 2 · Multi-Bit AND Verification
            </span>
            <div className="mt-5 flex w-full max-w-xs flex-col items-center gap-2 font-mono text-xs font-bold">
              <div className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[#101D3A]">
                All Four Match Outputs (M0–M3)
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[#174A91]">
                AND Logic (AND 1, AND 2 → Final AND)
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[#0E9485]">
                Password Correct
              </div>
              <ArrowDown className="h-4 w-4 text-slate-400" />
              <div className="w-full rounded-lg bg-[#13B8A6] px-4 py-2.5 text-white">
                Locker Unlocks
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              <code className="font-mono font-semibold text-[#101D3A]">
                FinalResult = (M0 ∧ M1) ∧ (M2 ∧ M3)
              </code>
              . Every bit must match simultaneously for the locker to unlock.
            </p>
          </div>
        </div>
      </section>

      {/* Four Gate Explanations + Interactive Tester */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Digital Gate Fundamentals (Viva Reference)
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-[#101D3A]">
              Gate Roles &amp; Live Single-Bit Tester
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTestA((v) => !v)}
              className={`min-h-[40px] rounded-xl border px-4 py-2 font-mono text-xs font-bold transition-colors ${
                testA
                  ? 'border-[#174A91] bg-[#174A91] text-white'
                  : 'border-slate-200 bg-slate-50 text-[#101D3A]'
              }`}
            >
              Input Bit (I): {testA ? '1' : '0'}
            </button>
            <button
              type="button"
              onClick={() => setTestB((v) => !v)}
              className={`min-h-[40px] rounded-xl border px-4 py-2 font-mono text-xs font-bold transition-colors ${
                testB
                  ? 'border-[#13B8A6] bg-[#101D3A] text-[#13B8A6]'
                  : 'border-slate-200 bg-slate-50 text-[#101D3A]'
              }`}
            >
              Stored Bit (P): {testB ? '1' : '0'}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-[#101D3A]">
                  1. XOR Gate
                </h4>
                <span
                  className={`font-mono text-xs font-bold ${
                    xorVal ? 'text-[#174A91]' : 'text-slate-400'
                  }`}
                >
                  OUT: {xorVal ? '1' : '0'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Produces <span className="font-mono font-semibold">1</span> when
                the two input bits are different. Detects a mismatch between
                entered and stored bits.
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
              {testA ? '1' : '0'} ⊕ {testB ? '1' : '0'} ={' '}
              <span className="font-bold text-[#101D3A]">{xorVal ? '1' : '0'}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-[#101D3A]">
                  2. NOT Gate
                </h4>
                <span
                  className={`font-mono text-xs font-bold ${
                    notVal ? 'text-[#0E9485]' : 'text-slate-400'
                  }`}
                >
                  OUT: {notVal ? '1' : '0'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Inverts the XOR output (<span className="font-mono">0 → 1</span>,{' '}
                <span className="font-mono">1 → 0</span>) so identical bits produce
                a HIGH match signal.
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
              NOT({testA ? '1' : '0'}) ={' '}
              <span className="font-bold text-[#101D3A]">{notVal ? '1' : '0'}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-[#101D3A]">
                  3. XNOR Behaviour
                </h4>
                <span
                  className={`font-mono text-xs font-bold ${
                    xnorVal ? 'text-[#0E9485]' : 'text-red-600'
                  }`}
                >
                  OUT: {xnorVal ? '1' : '0'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Formed by XOR followed by NOT. Produces{' '}
                <span className="font-mono font-semibold">1</span> when the input
                bit matches the stored password bit.
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
              NOT({testA ? '1' : '0'} ⊕ {testB ? '1' : '0'}) ={' '}
              <span className="font-bold text-[#0E9485]">{xnorVal ? '1' : '0'}</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-5">
            <div>
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-[#101D3A]">
                  4. AND Gate
                </h4>
                <span
                  className={`font-mono text-xs font-bold ${
                    andVal ? 'text-[#0E9485]' : 'text-slate-400'
                  }`}
                >
                  OUT: {andVal ? '1' : '0'}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Produces <span className="font-mono font-semibold">1</span> only
                when all four match signals are{' '}
                <span className="font-mono font-semibold">1</span>. Guarantees zero
                partial-match unlocks.
              </p>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-xs text-slate-500">
              {testA ? '1' : '0'} ∧ {testB ? '1' : '0'} ={' '}
              <span className="font-bold text-[#101D3A]">{andVal ? '1' : '0'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Reference Truth Tables */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* XOR Truth Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#101D3A]">
            XOR Gate Truth Table
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Output is 1 when inputs differ
          </p>
          <table className="mt-4 w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Input (I)</th>
                <th className="py-2">Stored (P)</th>
                <th className="py-2">I ⊕ P</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ['0', '0', '0'],
                ['0', '1', '1'],
                ['1', '0', '1'],
                ['1', '1', '0'],
              ].map(([a, b, out], idx) => (
                <tr key={idx}>
                  <td className="py-2.5">{a}</td>
                  <td className="py-2.5">{b}</td>
                  <td className="py-2.5 font-bold text-[#174A91]">{out}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* NOT / XNOR Truth Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#101D3A]">
            NOT / XNOR Truth Table
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Match = NOT(I ⊕ P) = 1 when equal
          </p>
          <table className="mt-4 w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">I</th>
                <th className="py-2">P</th>
                <th className="py-2">XOR</th>
                <th className="py-2">NOT(XOR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ['0', '0', '0', '1'],
                ['0', '1', '1', '0'],
                ['1', '0', '1', '0'],
                ['1', '1', '0', '1'],
              ].map(([a, b, xor, match], idx) => (
                <tr key={idx}>
                  <td className="py-2.5">{a}</td>
                  <td className="py-2.5">{b}</td>
                  <td className="py-2.5 text-slate-500">{xor}</td>
                  <td
                    className={`py-2.5 font-bold ${
                      match === '1' ? 'text-[#0E9485]' : 'text-red-600'
                    }`}
                  >
                    {match}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 2-Input AND Truth Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-[#101D3A]">
            AND Gate Truth Table
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Output is 1 only when both inputs are 1
          </p>
          <table className="mt-4 w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Input A</th>
                <th className="py-2">Input B</th>
                <th className="py-2">A ∧ B</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                ['0', '0', '0'],
                ['0', '1', '0'],
                ['1', '0', '0'],
                ['1', '1', '1'],
              ].map(([a, b, out], idx) => (
                <tr key={idx}>
                  <td className="py-2.5">{a}</td>
                  <td className="py-2.5">{b}</td>
                  <td
                    className={`py-2.5 font-bold ${
                      out === '1' ? 'text-[#0E9485]' : 'text-slate-500'
                    }`}
                  >
                    {out}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* LabVIEW 7.1 Virtual Instrument Mapping */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#174A91]">
            <Cpu className="h-5 w-5" />
            <h3 className="font-display text-base font-bold text-[#101D3A]">
              LabVIEW 7.1 Block Diagram Mapping
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li>
              <span className="font-semibold text-[#101D3A]">Boolean Switches (I0–I3):</span>{' '}
              Represent front-panel toggle switches inside a While Loop.
            </li>
            <li>
              <span className="font-semibold text-[#101D3A]">Exclusive Or + Not Primitives:</span>{' '}
              Four parallel Boolean XOR nodes wired into Boolean NOT inverters.
            </li>
            <li>
              <span className="font-semibold text-[#101D3A]">Cascaded AND Gates:</span>{' '}
              Combines Match 0–1 and Match 2–3 through two 2-input AND gates into the Final AND gate.
            </li>
            <li>
              <span className="font-semibold text-[#101D3A]">UNLOCKED / LOCKED LEDs:</span>{' '}
              Driven by the final AND signal and its complement upon password entry.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 text-[#0E9485]">
            <LockKeyhole className="h-5 w-5" />
            <h3 className="font-display text-base font-bold text-[#101D3A]">
              Security Guarantees of 4-Bit XNOR Lock
            </h3>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li>
              <span className="font-semibold text-[#101D3A]">Zero Partial Bypass:</span>{' '}
              Even if 3 out of 4 bits match (<span className="font-mono">Match = 1,1,1,0</span>), the cascaded AND tree evaluates to <span className="font-mono">0</span>.
            </li>
            <li>
              <span className="font-semibold text-[#101D3A]">Exact Positional Order:</span>{' '}
              Each switch <span className="font-mono">I[i]</span> is strictly paired with <span className="font-mono">P[i]</span>, preventing permutation collisions.
            </li>
            <li>
              <span className="font-semibold text-[#101D3A]">Deterministic Output:</span>{' '}
              Every 4-bit combination has exactly 1 matching state out of <span className="font-mono">2⁴ = 16</span> possible combinations.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
