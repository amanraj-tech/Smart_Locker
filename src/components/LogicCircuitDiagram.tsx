import { Eye, EyeOff, KeyRound, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  FourBitVector,
  LockerOutcome,
  LogicEvaluation,
} from '../types/logic';
import { bitToDigit } from '../utils/digitalLogic';

interface LogicCircuitDiagramProps {
  inputBits: FourBitVector;
  evaluation: LogicEvaluation;
  isRunning: boolean;
  showStoredBits: boolean;
  lockerOutcome: LockerOutcome;
  attemptPulseKey?: number;
  onToggleBit: (index: 0 | 1 | 2 | 3) => void;
  onToggleShowStored: () => void;
  onSubmitPassword?: () => void;
  onReset?: () => void;
  compact?: boolean;
}

const LANE_Y = [82, 188, 294, 400] as const;

export function LogicCircuitDiagram({
  inputBits,
  evaluation,
  isRunning,
  showStoredBits,
  lockerOutcome,
  attemptPulseKey = 0,
  onToggleBit,
  onToggleShowStored,
  onSubmitPassword,
  onReset,
  compact = false,
}: LogicCircuitDiagramProps) {
  const [submittingPulse, setSubmittingPulse] = useState(false);

  useEffect(() => {
    if (attemptPulseKey === 0) return;
    setSubmittingPulse(true);
    const timer = window.setTimeout(() => setSubmittingPulse(false), 1400);
    return () => window.clearTimeout(timer);
  }, [attemptPulseKey]);

  const wireClass = (high: boolean) => {
    if (!isRunning) return 'wire-paused';
    if (submittingPulse) return 'wire-energized';
    return high ? 'wire-energized' : '';
  };

  const wireStroke = (high: boolean, isLowRed = false) => {
    if (!isRunning) return '#475569';
    if (high) return '#10B981'; // GREEN = TRUE (HIGH = 1)
    return isLowRed ? '#EF4444' : '#64748B'; // GREY/RED = FALSE (LOW = 0)
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Live Combinational Logic Schematic (4 XOR · 4 NOT · 3 2-Input AND)
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-[#101D3A] sm:text-xl">
            Digital Logic Simulator Circuit
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleShowStored}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#101D3A] transition-colors hover:bg-slate-100 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91]"
          >
            {showStoredBits ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-slate-600" />
                <span>Mask Stored Key</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-slate-600" />
                <span>Reveal Stored Key</span>
              </>
            )}
          </button>

          {!compact && onSubmitPassword && (
            <button
              type="button"
              onClick={onSubmitPassword}
              disabled={!isRunning}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91] ${
                isRunning
                  ? 'bg-[#174A91] text-white hover:bg-[#123B75]'
                  : 'cursor-not-allowed bg-slate-200 text-slate-500'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Enter Password</span>
            </button>
          )}

          {!compact && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#101D3A] transition-colors hover:bg-slate-50 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91]"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-600" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Explicit Signal Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#F4F7FC] px-4 py-2.5 text-xs text-slate-700">
        <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] font-semibold">
          <span className="text-[#101D3A]">HIGH = 1</span>
          <span className="text-slate-500">LOW = 0</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <span className="inline-block h-1.5 w-5 rounded-full bg-emerald-500" />
            GREEN = TRUE
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-600">
            <span className="inline-block h-1.5 w-5 rounded-full bg-gradient-to-r from-slate-500 to-red-500" />
            GREY / RED = FALSE
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {isRunning
            ? 'Click I0–I3 switches in diagram to toggle bits'
            : 'PROGRAM STOPPED — inputs locked'}
        </span>
      </div>

      {/* SVG Circuit Canvas */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-[#182A52] bg-[#0B152C] p-3 sm:p-4">
        <svg
          viewBox="0 0 1120 482"
          className="h-auto w-full min-w-[880px] select-none"
          role="img"
          aria-label="Digital logic circuit diagram with four XOR gates, four NOT gates, two intermediate 2-input AND gates, and one final 2-input AND gate"
        >
          <defs>
            <pattern
              id="circuitGrid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#162447"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="1120" height="482" fill="url(#circuitGrid)" rx="8" />

          {/* Stage Column Headers */}
          <text
            x="84"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            INPUTS &amp; STORED KEY
          </text>
          <text
            x="276"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            4 × XOR GATES
          </text>
          <text
            x="434"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            4 × NOT (MATCH 0–3)
          </text>
          <text
            x="670"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            2 × AND GATES
          </text>
          <text
            x="865"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            FINAL AND GATE
          </text>
          <text
            x="1032"
            y="24"
            fill="#94A3B8"
            fontSize="11"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            PASSWORD CORRECT
          </text>

          {/* Four Bit Comparison Lanes: Input + Stored -> XOR -> NOT -> Match[i] */}
          {evaluation.bits.map((b, idx) => {
            const cy = LANE_Y[idx];
            const inY = cy - 19;
            const keyY = cy + 19;

            // Route Match 0 & 1 into AND1 (y=135), Match 2 & 3 into AND2 (y=347)
            const andTargetY = idx === 0 ? 117 : idx === 1 ? 153 : idx === 2 ? 329 : 365;

            return (
              <g key={b.index}>
                {/* Wire: Input Bit -> XOR top pin */}
                <path
                  d={`M 142 ${inY} L 188 ${inY} L 188 ${cy - 11} L 236 ${cy - 11}`}
                  fill="none"
                  stroke={wireStroke(b.input)}
                  strokeWidth={b.input && isRunning ? 2.6 : 1.75}
                  className={wireClass(b.input)}
                />

                {/* Wire: Stored Key Bit -> XOR bottom pin */}
                <path
                  d={`M 142 ${keyY} L 188 ${keyY} L 188 ${cy + 11} L 236 ${cy + 11}`}
                  fill="none"
                  stroke={wireStroke(b.stored)}
                  strokeWidth={b.stored && isRunning ? 2.6 : 1.75}
                  className={wireClass(b.stored)}
                />

                {/* Interactive Input Bit Switch Node */}
                <g
                  onClick={() => isRunning && onToggleBit(b.index)}
                  style={{ cursor: isRunning ? 'pointer' : 'not-allowed' }}
                  role="button"
                  tabIndex={isRunning ? 0 : -1}
                  aria-label={`Toggle circuit input I${b.index}, currently ${bitToDigit(b.input)}`}
                  onKeyDown={(e) => {
                    if (isRunning && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onToggleBit(b.index);
                    }
                  }}
                >
                  <rect
                    x="24"
                    y={inY - 15}
                    width="118"
                    height="30"
                    rx="6"
                    fill={b.input && isRunning ? '#064E3B' : '#132142'}
                    stroke={b.input && isRunning ? '#10B981' : '#475569'}
                    strokeWidth="1.6"
                  />
                  <text
                    x="38"
                    y={inY + 4}
                    fill="#F8FAFC"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    INPUT I{b.index}
                  </text>
                  <text
                    x="130"
                    y={inY + 4}
                    fill={b.input && isRunning ? '#34D399' : '#94A3B8'}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="end"
                  >
                    {bitToDigit(b.input)}
                  </text>
                </g>

                {/* Stored Password Bit Node */}
                <g>
                  <rect
                    x="24"
                    y={keyY - 15}
                    width="118"
                    height="30"
                    rx="6"
                    fill="#132142"
                    stroke={
                      showStoredBits && b.stored && isRunning
                        ? '#10B981'
                        : '#475569'
                    }
                    strokeWidth="1.5"
                  />
                  <text
                    x="38"
                    y={keyY + 4}
                    fill="#CBD5E1"
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    KEY P{b.index}
                  </text>
                  <text
                    x="130"
                    y={keyY + 4}
                    fill={
                      showStoredBits
                        ? b.stored
                          ? '#34D399'
                          : '#94A3B8'
                        : '#64748B'
                    }
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="end"
                  >
                    {showStoredBits ? bitToDigit(b.stored) : '*'}
                  </text>
                </g>

                {/* XOR Gate Symbol */}
                <g transform={`translate(232, ${cy - 26})`}>
                  <path
                    d="M 0 2 Q 14 26 0 50"
                    fill="none"
                    stroke={b.xorOut && isRunning ? '#10B981' : '#64748B'}
                    strokeWidth="2"
                  />
                  <path
                    d="M 8 2 Q 22 26 8 50 L 36 50 Q 64 50 78 26 Q 64 2 36 2 Z"
                    fill={b.xorOut && isRunning ? '#064E3B' : '#132142'}
                    stroke={b.xorOut && isRunning ? '#10B981' : '#64748B'}
                    strokeWidth="2"
                  />
                  <text
                    x="41"
                    y="23"
                    fill="#F8FAFC"
                    fontSize="10.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    XOR
                  </text>
                  <text
                    x="41"
                    y="38"
                    fill={b.xorOut && isRunning ? '#34D399' : '#94A3B8'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    {bitToDigit(b.xorOut)}
                  </text>
                </g>

                {/* Wire: XOR Output -> NOT Gate */}
                <line
                  x1="310"
                  y1={cy}
                  x2="394"
                  y2={cy}
                  stroke={wireStroke(b.xorOut)}
                  strokeWidth={b.xorOut && isRunning ? 2.6 : 1.75}
                  className={wireClass(b.xorOut)}
                />
                <text
                  x="352"
                  y={cy - 8}
                  fill={b.xorOut && isRunning ? '#34D399' : '#94A3B8'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                >
                  XOR{b.index}:{bitToDigit(b.xorOut)}
                </text>

                {/* NOT Gate (Inverter Triangle + Bubble) */}
                <g transform={`translate(394, ${cy - 22})`}>
                  <polygon
                    points="0,2 0,42 46,22"
                    fill={b.match && isRunning ? '#064E3B' : '#132142'}
                    stroke={b.match && isRunning ? '#10B981' : '#EF4444'}
                    strokeWidth="2"
                  />
                  <circle
                    cx="52"
                    cy="22"
                    r="5.5"
                    fill="#0B152C"
                    stroke={b.match && isRunning ? '#10B981' : '#EF4444'}
                    strokeWidth="2"
                  />
                  <text
                    x="17"
                    y="26"
                    fill="#F8FAFC"
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    NOT
                  </text>
                </g>

                {/* Wire: NOT Output (MATCH i) -> Intermediate 2-Input AND Gate */}
                <path
                  d={`M 452 ${cy} L 560 ${cy} L 560 ${andTargetY} L 630 ${andTargetY}`}
                  fill="none"
                  stroke={wireStroke(b.match, true)}
                  strokeWidth={b.match && isRunning ? 2.8 : 1.85}
                  className={wireClass(b.match)}
                />

                {/* MATCH i Label Badge */}
                <g transform={`translate(468, ${cy - 22})`}>
                  <rect
                    x="0"
                    y="0"
                    width="78"
                    height="18"
                    rx="4"
                    fill={b.match && isRunning ? '#064E3B' : '#2D1418'}
                    stroke={b.match && isRunning ? '#10B981' : '#EF4444'}
                    strokeWidth="1"
                  />
                  <text
                    x="39"
                    y="12.5"
                    fill={b.match && isRunning ? '#34D399' : '#FCA5A5'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    textAnchor="middle"
                  >
                    MATCH {b.index}:{bitToDigit(b.match)}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Intermediate 2-Input AND Gate 1 (MATCH 0 + MATCH 1) */}
          <g transform="translate(630, 99)">
            <path
              d="M 0 0 L 34 0 A 36 36 0 0 1 34 72 L 0 72 Z"
              fill={evaluation.and01 && isRunning ? '#064E3B' : '#132142'}
              stroke={evaluation.and01 && isRunning ? '#10B981' : '#EF4444'}
              strokeWidth="2.2"
            />
            <text
              x="31"
              y="32"
              fill="#F8FAFC"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              AND 1
            </text>
            <text
              x="31"
              y="49"
              fill={evaluation.and01 && isRunning ? '#34D399' : '#FCA5A5'}
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              OUT:{bitToDigit(evaluation.and01)}
            </text>
          </g>

          {/* Intermediate 2-Input AND Gate 2 (MATCH 2 + MATCH 3) */}
          <g transform="translate(630, 311)">
            <path
              d="M 0 0 L 34 0 A 36 36 0 0 1 34 72 L 0 72 Z"
              fill={evaluation.and23 && isRunning ? '#064E3B' : '#132142'}
              stroke={evaluation.and23 && isRunning ? '#10B981' : '#EF4444'}
              strokeWidth="2.2"
            />
            <text
              x="31"
              y="32"
              fill="#F8FAFC"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              AND 2
            </text>
            <text
              x="31"
              y="49"
              fill={evaluation.and23 && isRunning ? '#34D399' : '#FCA5A5'}
              fontSize="10.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              OUT:{bitToDigit(evaluation.and23)}
            </text>
          </g>

          {/* Wire: AND 1 -> FINAL AND Gate top pin */}
          <path
            d="M 700 135 L 765 135 L 765 222 L 822 222"
            fill="none"
            stroke={wireStroke(evaluation.and01, true)}
            strokeWidth={evaluation.and01 && isRunning ? 2.8 : 1.85}
            className={wireClass(evaluation.and01)}
          />
          <text
            x="732"
            y="126"
            fill={evaluation.and01 && isRunning ? '#34D399' : '#FCA5A5'}
            fontSize="10"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            {bitToDigit(evaluation.and01)}
          </text>

          {/* Wire: AND 2 -> FINAL AND Gate bottom pin */}
          <path
            d="M 700 347 L 765 347 L 765 260 L 822 260"
            fill="none"
            stroke={wireStroke(evaluation.and23, true)}
            strokeWidth={evaluation.and23 && isRunning ? 2.8 : 1.85}
            className={wireClass(evaluation.and23)}
          />
          <text
            x="732"
            y="338"
            fill={evaluation.and23 && isRunning ? '#34D399' : '#FCA5A5'}
            fontSize="10"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
            textAnchor="middle"
          >
            {bitToDigit(evaluation.and23)}
          </text>

          {/* FINAL AND GATE (Highlighted) */}
          <g transform="translate(822, 198)">
            {/* Subtle outer highlight halo when TRUE */}
            {evaluation.finalAnd && isRunning && (
              <rect
                x="-6"
                y="-6"
                width="98"
                height="98"
                rx="14"
                fill="none"
                stroke="#10B981"
                strokeOpacity="0.35"
                strokeWidth="3"
              />
            )}
            <path
              d="M 0 0 L 42 0 A 43 43 0 0 1 42 86 L 0 86 Z"
              fill={evaluation.finalAnd && isRunning ? '#065F46' : '#132142'}
              stroke={evaluation.finalAnd && isRunning ? '#10B981' : '#EF4444'}
              strokeWidth="2.5"
            />
            <text
              x="38"
              y="36"
              fill="#F8FAFC"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              FINAL
            </text>
            <text
              x="38"
              y="51"
              fill="#F8FAFC"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              AND
            </text>
            <text
              x="38"
              y="68"
              fill={evaluation.finalAnd && isRunning ? '#34D399' : '#FCA5A5'}
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              OUT:{bitToDigit(evaluation.finalAnd)}
            </text>
          </g>

          {/* Wire: FINAL AND -> Output Driver */}
          <line
            x1="907"
            y1="241"
            x2="962"
            y2="241"
            stroke={wireStroke(evaluation.finalAnd, true)}
            strokeWidth={evaluation.finalAnd && isRunning ? 3.2 : 2.1}
            className={wireClass(evaluation.finalAnd)}
          />

          {/* Final Output Driver Block */}
          <g transform="translate(962, 174)">
            <rect
              x="0"
              y="0"
              width="136"
              height="134"
              rx="10"
              fill="#101D3A"
              stroke={
                !isRunning
                  ? '#F2B928'
                  : evaluation.finalAnd
                    ? '#10B981'
                    : '#EF4444'
              }
              strokeWidth="2.2"
            />
            <text
              x="68"
              y="26"
              fill="#94A3B8"
              fontSize="10"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              PASSWORD CORRECT
            </text>

            <rect
              x="12"
              y="38"
              width="112"
              height="36"
              rx="6"
              fill={evaluation.finalAnd && isRunning ? '#064E3B' : '#2D1418'}
              stroke={evaluation.finalAnd && isRunning ? '#10B981' : '#EF4444'}
            />
            <text
              x="68"
              y="60"
              fill={evaluation.finalAnd && isRunning ? '#34D399' : '#FCA5A5'}
              fontSize="12"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              {evaluation.finalAnd ? '1 · TRUE' : '0 · FALSE'}
            </text>

            <text
              x="68"
              y="96"
              fill="#94A3B8"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              LOCKER ACTUATOR
            </text>
            <text
              x="68"
              y="116"
              fill={
                !isRunning
                  ? '#F2B928'
                  : lockerOutcome === 'unlocked'
                    ? '#34D399'
                    : lockerOutcome === 'locked'
                      ? '#FCA5A5'
                      : '#CBD5E1'
              }
              fontSize="11.5"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              textAnchor="middle"
            >
              {!isRunning
                ? 'HALTED'
                : lockerOutcome === 'unlocked'
                  ? 'UNLOCKED LED'
                  : lockerOutcome === 'locked'
                    ? 'LOCKED LED'
                    : 'NEUTRAL'}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
