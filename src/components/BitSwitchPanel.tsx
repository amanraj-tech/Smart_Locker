import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Play,
  RotateCcw,
  Square,
  XCircle,
} from 'lucide-react';
import type { FourBitVector, LogicEvaluation } from '../types/logic';
import { bitsToString, bitToDigit } from '../utils/digitalLogic';

interface BitSwitchPanelProps {
  inputBits: FourBitVector;
  evaluation: LogicEvaluation;
  isRunning: boolean;
  showBits: boolean;
  hasSubmitted: boolean;
  onToggleBit: (index: 0 | 1 | 2 | 3) => void;
  onToggleShowBits: () => void;
  onSubmitPassword: () => void;
  onReset: () => void;
  onToggleProgram: () => void;
}

export function BitSwitchPanel({
  inputBits,
  evaluation,
  isRunning,
  showBits,
  hasSubmitted,
  onToggleBit,
  onToggleShowBits,
  onSubmitPassword,
  onReset,
  onToggleProgram,
}: BitSwitchPanelProps) {
  const inputString = bitsToString(inputBits);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div>
        {/* Panel Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Boolean Input Matrix (LabVIEW Virtual Switches)
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#101D3A]">
              Four-Bit Password Entry
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold tracking-widest text-[#101D3A]">
              {showBits ? inputString : '••••'}
            </div>

            <button
              type="button"
              onClick={onToggleShowBits}
              aria-label={showBits ? 'Hide entered password bits' : 'Show entered password bits'}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#101D3A] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91]"
            >
              {showBits ? (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-slate-600" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-slate-600" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stopped Simulation Warning */}
        {!isRunning && (
          <div
            className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900"
            role="alert"
          >
            <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600" />
            <div className="text-xs leading-relaxed">
              <span className="font-semibold">PROGRAM STOPPED.</span> Password
              submission and input switches are disabled. Click{' '}
              <span className="font-semibold">Start Program</span> to resume in a
              safe neutral state.
            </div>
          </div>
        )}

        {/* 4 Interactive Boolean Switches */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {inputBits.map((bit, idx) => {
            const bitIndex = idx as 0 | 1 | 2 | 3;
            const evalBit = evaluation.bits[bitIndex];
            const displayVal = showBits ? bitToDigit(bit) : '•';

            return (
              <button
                key={bitIndex}
                type="button"
                role="switch"
                aria-checked={bit}
                aria-label={`Input switch I${bitIndex}, currently ${bit ? '1 (ON)' : '0 (OFF)'}`}
                disabled={!isRunning}
                onClick={() => onToggleBit(bitIndex)}
                className={`group relative flex flex-col items-center justify-between rounded-xl border p-4 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91] ${
                  !isRunning
                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                    : bit
                      ? 'border-[#13B8A6] bg-[#101D3A] text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 text-[#101D3A] hover:border-[#174A91]/40 hover:bg-white'
                }`}
              >
                {/* Switch Identifier */}
                <div className="flex w-full items-center justify-between text-xs font-medium">
                  <span
                    className={`font-mono font-semibold ${
                      bit && isRunning ? 'text-[#13B8A6]' : 'text-slate-500'
                    }`}
                  >
                    I{bitIndex}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      bit && isRunning ? 'text-teal-300' : 'text-slate-400'
                    }`}
                  >
                    {bit ? 'ON' : 'OFF'}
                  </span>
                </div>

                {/* Rocker Toggle Visual */}
                <div
                  className={`my-4 flex h-16 w-11 flex-col justify-between rounded-lg border p-1 transition-colors ${
                    bit && isRunning
                      ? 'border-white/15 bg-[#182A52]'
                      : 'border-slate-300 bg-slate-200/80'
                  }`}
                >
                  <div
                    className={`flex h-6.5 w-full items-center justify-center rounded-md font-mono text-xs font-bold transition-all ${
                      bit
                        ? 'bg-[#13B8A6] text-white shadow-xs'
                        : 'bg-transparent text-slate-400'
                    }`}
                  >
                    {showBits ? '1' : '•'}
                  </div>
                  <div
                    className={`flex h-6.5 w-full items-center justify-center rounded-md font-mono text-xs font-bold transition-all ${
                      !bit
                        ? 'bg-white text-[#101D3A] shadow-xs'
                        : 'bg-transparent text-slate-400'
                    }`}
                  >
                    {showBits ? '0' : '•'}
                  </div>
                </div>

                {/* Current State + Submitted Comparison Result */}
                <div className="flex w-full items-center justify-between border-t border-current/10 pt-2.5 text-[11px]">
                  <span className="font-mono font-bold">State: {displayVal}</span>
                  {hasSubmitted ? (
                    <span
                      className={`font-mono font-bold ${
                        evalBit.match
                          ? bit && isRunning
                            ? 'text-[#13B8A6]'
                            : 'text-[#0E9485]'
                          : bit && isRunning
                            ? 'text-red-300'
                            : 'text-red-600'
                      }`}
                    >
                      {evalBit.match ? 'MATCH' : 'DIFF'}
                    </span>
                  ) : (
                    <span
                      className={`font-mono ${
                        bit && isRunning ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      READY
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Password Verification Output Banner + Per-Bit Comparison */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-[#F4F7FC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hasSubmitted ? (
              <div className="flex items-center gap-2">
                {evaluation.finalAnd ? (
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#0E9485]" />
                ) : (
                  <XCircle className="h-4.5 w-4.5 text-red-600" />
                )}
                <span
                  className={`font-display text-xs font-bold tracking-wide ${
                    evaluation.finalAnd ? 'text-[#0E9485]' : 'text-red-600'
                  }`}
                >
                  {evaluation.finalAnd ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                </span>
              </div>
            ) : (
              <span className="text-xs font-semibold text-[#101D3A]">
                Comparison Output (Submit Password to Verify)
              </span>
            )}

            <span className="font-mono text-xs font-semibold text-slate-600">
              {hasSubmitted
                ? `${evaluation.matchedCount}/4 Bits Matched`
                : 'Neutral State'}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2">
            {evaluation.bits.map((b) => (
              <div
                key={b.index}
                className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center ${
                  !hasSubmitted
                    ? 'border-slate-200 bg-white text-slate-400'
                    : b.match
                      ? 'border-emerald-200 bg-emerald-50/70 text-[#0E9485]'
                      : 'border-red-200 bg-red-50/70 text-red-600'
                }`}
              >
                <span className="font-mono text-[11px] font-medium text-slate-500">
                  Match {b.index}
                </span>
                <span className="mt-0.5 font-mono text-xs font-bold">
                  {!hasSubmitted ? '—' : b.match ? '1 (MATCH)' : '0 (FAIL)'}
                </span>
              </div>
            ))}

            <div
              className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center ${
                !hasSubmitted
                  ? 'border-slate-300 bg-[#101D3A] text-slate-400'
                  : evaluation.finalAnd
                    ? 'border-[#13B8A6] bg-[#101D3A] text-[#13B8A6]'
                    : 'border-red-400 bg-[#101D3A] text-red-400'
              }`}
            >
              <span className="font-mono text-[11px] font-medium text-slate-300">
                Final AND
              </span>
              <span className="mt-0.5 font-mono text-xs font-bold">
                {!hasSubmitted
                  ? '—'
                  : evaluation.finalAnd
                    ? '1 (PASS)'
                    : '0 (FAIL)'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action Controls */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onSubmitPassword}
          disabled={!isRunning}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91] ${
            isRunning
              ? 'bg-[#174A91] text-white hover:bg-[#123B75]'
              : 'cursor-not-allowed bg-slate-200 text-slate-500'
          }`}
        >
          <KeyRound className="h-4 w-4" />
          <span>Enter Password</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#101D3A] transition-colors hover:bg-slate-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91]"
        >
          <RotateCcw className="h-4 w-4 text-slate-600" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={onToggleProgram}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isRunning
              ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:outline-red-600'
              : 'bg-[#13B8A6] text-white hover:bg-[#0E9485] focus-visible:outline-[#13B8A6]'
          }`}
        >
          {isRunning ? (
            <>
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop Program</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Start Program</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
