import { Lock, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FourBitVector, LockerOutcome } from '../types/logic';
import { bitToDigit } from '../utils/digitalLogic';

interface DigitalLockerVisualProps {
  inputBits: FourBitVector;
  lockerOutcome: LockerOutcome;
  isRunning: boolean;
  showBits: boolean;
  attemptPulseKey: number;
}

type UnlockPhase =
  | 'idle'
  | 'verifying-bits'
  | 'retracting-bolts'
  | 'opening-door'
  | 'open'
  | 'closing-door';

export function DigitalLockerVisual({
  inputBits,
  lockerOutcome,
  isRunning,
  showBits,
  attemptPulseKey,
}: DigitalLockerVisualProps) {
  const [phase, setPhase] = useState<UnlockPhase>('idle');
  const prevOutcomeRef = useRef<LockerOutcome>(lockerOutcome);

  useEffect(() => {
    const prevOutcome = prevOutcomeRef.current;
    prevOutcomeRef.current = lockerOutcome;

    if (lockerOutcome === 'unlocked') {
      // Stage 1: Light all 4 bit LEDs green (0ms -> 550ms)
      setPhase('verifying-bits');

      // Stage 2: Retract electronic locking bolts + wait briefly (550ms -> 1200ms)
      const tRetract = window.setTimeout(() => {
        setPhase('retracting-bolts');
      }, 550);

      // Stage 3: Smoothly rotate heavy door outward ~90 deg (1200ms -> 2550ms)
      const tOpen = window.setTimeout(() => {
        setPhase('opening-door');
      }, 1200);

      // Stage 4: Hold open & display ACCESS GRANTED - LOCKER OPEN (2550ms+)
      const tDone = window.setTimeout(() => {
        setPhase('open');
      }, 2550);

      return () => {
        window.clearTimeout(tRetract);
        window.clearTimeout(tOpen);
        window.clearTimeout(tDone);
      };
    }

    if (lockerOutcome === 'idle' && prevOutcome === 'unlocked') {
      // RESET from open state: smoothly close door first, then extend bolts
      setPhase('closing-door');
      const tExtend = window.setTimeout(() => {
        setPhase('idle');
      }, 750);
      return () => window.clearTimeout(tExtend);
    }

    setPhase('idle');
  }, [lockerOutcome, attemptPulseKey]);

  const isUnlocked = lockerOutcome === 'unlocked';
  const isLocked = lockerOutcome === 'locked';

  const bitsAllGreen =
    isUnlocked &&
    (phase === 'verifying-bits' ||
      phase === 'retracting-bolts' ||
      phase === 'opening-door' ||
      phase === 'open');

  const boltsRetracted =
    (isUnlocked &&
      (phase === 'retracting-bolts' ||
        phase === 'opening-door' ||
        phase === 'open')) ||
    phase === 'closing-door';

  const doorSwungOpen =
    isUnlocked && (phase === 'opening-door' || phase === 'open');

  const isFullyOpen = isUnlocked && phase === 'open';
  const isClosing = phase === 'closing-door';

  const statusHeading = !isRunning
    ? 'PROGRAM STOPPED'
    : isUnlocked
      ? isFullyOpen || phase === 'opening-door'
        ? 'ACCESS GRANTED – LOCKER OPEN'
        : phase === 'retracting-bolts'
          ? 'ACCESS GRANTED – RETRACTING BOLTS'
          : 'ALL 4 BITS MATCHED – VERIFIED'
      : isLocked
        ? 'ACCESS DENIED'
        : isClosing
          ? 'RESETTING – CLOSING LOCKER'
          : 'SYSTEM STANDBY';

  const statusDescription = !isRunning
    ? 'Simulation halted. Restart the program to re-energize the electronic lock.'
    : isUnlocked
      ? 'All four XNOR comparisons returned TRUE and Final AND is 1. Bolts retracted and door rotated open.'
      : isLocked
        ? 'Password mismatch detected. Locking bolts remain engaged and door stays closed.'
        : 'Door closed and locking bolts engaged. Submit the 4-bit password to actuate the lock.';

  const doorScreenText = !isRunning
    ? 'HALTED'
    : isUnlocked
      ? phase === 'verifying-bits'
        ? '4/4 BITS MATCH'
        : phase === 'retracting-bolts'
          ? 'UNLOCKING BOLTS'
          : 'ACCESS GRANTED'
      : isLocked
        ? 'ACCESS DENIED'
        : isClosing
          ? 'CLOSING DOOR'
          : 'READY · LOCKED';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      {/* Top Header + Realistic LOCKED / UNLOCKED LED Indicators */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            3D Electronic Vault &amp; Actuator
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#101D3A]">
            Smart Locker Enclosure
          </h2>
        </div>

        {/* Hardware LED Status Bar */}
        <div
          className="flex items-center gap-5 rounded-xl border border-slate-700/60 bg-[#0A1326] px-4 py-2.5 text-white shadow-inner"
          role="status"
          aria-live="polite"
        >
          {/* UNLOCKED Green LED */}
          <div className="flex items-center gap-2.5">
            <div
              className={`h-4 w-4 rounded-full border transition-all duration-300 ${
                isUnlocked
                  ? 'border-emerald-200 bg-emerald-400 led-unlocked-glow'
                  : 'border-slate-700 bg-slate-800 led-off-bezel'
              }`}
              aria-hidden="true"
            />
            <div className="leading-none">
              <div className="font-mono text-[11px] font-semibold tracking-wide text-slate-200">
                UNLOCKED
              </div>
              <div
                className={`mt-0.5 font-mono text-[10px] font-bold ${
                  isUnlocked ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                {isUnlocked ? 'ON' : 'OFF'}
              </div>
            </div>
          </div>

          <div className="h-6 w-px bg-white/15" aria-hidden="true" />

          {/* LOCKED Red LED (flashes briefly on incorrect attempt) */}
          <div className="flex items-center gap-2.5">
            <div
              key={isLocked ? `led-flash-${attemptPulseKey}` : 'led-steady'}
              className={`h-4 w-4 rounded-full border transition-all duration-200 ${
                isLocked
                  ? 'border-red-200 bg-red-500 led-locked-glow animate-denied-flash'
                  : 'border-slate-700 bg-slate-800 led-off-bezel'
              }`}
              aria-hidden="true"
            />
            <div className="leading-none">
              <div className="font-mono text-[11px] font-semibold tracking-wide text-slate-200">
                LOCKED
              </div>
              <div
                className={`mt-0.5 font-mono text-[10px] font-bold ${
                  isLocked ? 'text-red-400' : 'text-slate-500'
                }`}
              >
                {isLocked ? 'ON' : 'OFF'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Electronic Security Locker Stage */}
      <div className="my-5 flex flex-col items-center justify-center">
        <div
          key={isLocked ? `cabinet-shake-${attemptPulseKey}` : 'cabinet-steady'}
          className={`locker-perspective relative w-full max-w-[380px] pb-4 ${
            isLocked ? 'animate-locker-shake' : ''
          }`}
        >
          {/* Ground Contact Shadow for 3D Depth */}
          <div
            className="pointer-events-none absolute right-6 bottom-0 left-6 h-5 rounded-full blur-md"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(16, 29, 58, 0.35) 0%, transparent 72%)',
            }}
            aria-hidden="true"
          />

          {/* Outer Brushed Stainless-Steel Bezel Shell */}
          <div className="brushed-steel-frame relative rounded-2xl p-[3px] shadow-[0_22px_45px_-14px_rgba(16,29,58,0.45)]">
            {/* Dark Navy Metallic Outer Chassis */}
            <div className="navy-armor-body relative rounded-[14px] p-3.5 sm:p-4">
              {/* Corner Machined Security Fasteners */}
              <div
                className="pointer-events-none absolute inset-2.5 flex flex-col justify-between"
                aria-hidden="true"
              >
                <div className="flex justify-between">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400/60 shadow-inner" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400/60 shadow-inner" />
                </div>
                <div className="flex justify-between">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400/60 shadow-inner" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400/60 shadow-inner" />
                </div>
              </div>

              {/* Recessed Steel Frame Cavity */}
              <div className="relative h-[328px] w-full rounded-xl border border-slate-500/40 bg-[#060D1E] p-1.5 shadow-[inset_0_8px_24px_rgba(0,0,0,0.88)]">
                {/* ================= EMPTY INTERIOR COMPARTMENT (SOFT BLUE LED LIGHTING) ================= */}
                <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-lg border border-sky-400/15 bg-gradient-to-b from-[#0A1A3A] via-[#07132B] to-[#050C1D] p-4">
                  {/* Left & Right Interior Brushed Metal Wall Perspective Shading */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-black/65 via-slate-900/30 to-transparent"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-black/65 via-slate-900/30 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Top Soft Blue LED Light Strip + Overhead Volumetric Illumination */}
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className={`h-1.5 w-4/5 rounded-full transition-all duration-700 ${
                        doorSwungOpen
                          ? 'bg-sky-300 shadow-[0_0_20px_6px_rgba(56,189,248,0.8)]'
                          : 'bg-slate-700/60'
                      }`}
                    />
                    <div
                      className={`pointer-events-none h-44 w-full transition-opacity duration-700 ${
                        doorSwungOpen ? 'opacity-100' : 'opacity-0'
                      }`}
                      style={{
                        background:
                          'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.34) 0%, rgba(23, 74, 145, 0.2) 48%, transparent 82%)',
                      }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Clean Empty Recessed Rear Wall + Subtle Side Cove Blue Glow */}
                  <div
                    className={`pointer-events-none absolute inset-6 rounded-md border transition-colors duration-700 ${
                      doorSwungOpen
                        ? 'border-sky-400/25 shadow-[inset_0_0_32px_rgba(56,189,248,0.16)]'
                        : 'border-white/5'
                    }`}
                    aria-hidden="true"
                  />

                  {/* Interior Empty Floor Plate */}
                  <div className="relative z-10 mt-auto">
                    <div
                      className={`h-10 w-full rounded-md border transition-all duration-700 ${
                        doorSwungOpen
                          ? 'border-sky-400/25 bg-gradient-to-b from-[#0E244D]/80 to-[#061024] shadow-[0_-8px_24px_rgba(56,189,248,0.18)]'
                          : 'border-white/5 bg-[#060E20]'
                      }`}
                    />
                    <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
                      <span>INTERIOR COMPARTMENT</span>
                      <span
                        className={
                          doorSwungOpen ? 'font-semibold text-sky-300' : 'text-slate-500'
                        }
                      >
                        {doorSwungOpen ? 'BLUE LED ACTIVE' : 'SEALED'}
                      </span>
                    </div>
                  </div>

                  {/* Right Interior Wall: Stainless-Steel Deadbolt Strike Pockets */}
                  <div
                    className="absolute top-16 right-0 bottom-16 z-10 flex flex-col justify-between py-5"
                    aria-hidden="true"
                  >
                    {[0, 1].map((pocket) => (
                      <div
                        key={pocket}
                        className="flex h-9 w-3 items-center justify-end rounded-l border-y border-l border-slate-400/40 bg-black/80 pr-0.5 shadow-inner"
                      >
                        <div className="h-6 w-1 rounded-l bg-slate-800" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* ================= THICK REINFORCED 3D DOOR ================= */}
                <div
                  className={`absolute inset-1.5 z-20 ${
                    isClosing ? 'locker-door-closing' : 'locker-door-3d'
                  } ${doorSwungOpen ? 'locker-door-open' : 'locker-door-closed'}`}
                >
                  {/* 3D Right Thickness Side Edge of Reinforced Door (visible as door rotates ~90 deg) */}
                  <div
                    className="brushed-steel-vertical pointer-events-none absolute top-0 right-0 bottom-0 w-4 rounded-r-sm border-y border-slate-200/70 shadow-lg"
                    style={{
                      transform: 'rotateY(90deg)',
                      transformOrigin: 'right center',
                    }}
                    aria-hidden="true"
                  />

                  {/* Inner Back Face of Door (visible at ~90 deg outward rotation) */}
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg border border-slate-400/40 bg-[#0D1933]"
                    style={{
                      transform: 'rotateY(180deg) translateZ(1px)',
                      backfaceVisibility: 'hidden',
                    }}
                    aria-hidden="true"
                  >
                    <div className="h-4/5 w-4/5 rounded border border-slate-500/30 bg-[#091226] p-4 shadow-inner">
                      <div className="h-full w-full rounded border border-dashed border-slate-600/40" />
                    </div>
                  </div>

                  {/* Left Heavy-Duty Brushed Steel Knuckle Hinges */}
                  <div
                    className="pointer-events-none absolute top-9 -left-2 bottom-9 z-30 flex flex-col justify-between"
                    aria-hidden="true"
                  >
                    {[0, 1].map((hinge) => (
                      <div
                        key={hinge}
                        className="brushed-steel-vertical flex h-12 w-3.5 flex-col justify-between rounded-l-md border border-slate-200/60 py-1.5 shadow-md"
                      >
                        <div className="h-px w-full bg-slate-700/70" />
                        <div className="h-px w-full bg-slate-700/70" />
                        <div className="h-px w-full bg-slate-700/70" />
                      </div>
                    ))}
                  </div>

                  {/* Twin Motorized Steel Deadbolts (retract cleanly before door opens) */}
                  <div
                    className="pointer-events-none absolute top-16 -right-3 bottom-16 z-10 flex flex-col justify-between py-5"
                    aria-hidden="true"
                  >
                    {[0, 1].map((bolt) => (
                      <div
                        key={bolt}
                        className={`brushed-steel-horizontal h-5 w-6 rounded-r-sm border border-slate-200/80 shadow-md transition-transform duration-500 ease-out ${
                          boltsRetracted
                            ? '-translate-x-5 opacity-25'
                            : 'translate-x-0 opacity-100'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Door Front Face (Brushed Steel Perimeter + Dark Navy Reinforced Core) */}
                  <div
                    className="brushed-steel-frame relative flex h-full w-full rounded-lg p-[3px] shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <div className="navy-armor-body relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[6px] p-4">
                      {/* Specular Metallic Diagonal Reflection */}
                      <div
                        className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rotate-12 bg-gradient-to-br from-white/12 via-white/3 to-transparent"
                        aria-hidden="true"
                      />

                      {/* Door Top Trim + Bolt State */}
                      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-slate-300/80">
                        <span className="tracking-wider">SENTINEL-X4 VAULT</span>
                        <span
                          className={
                            boltsRetracted
                              ? 'font-semibold text-emerald-400'
                              : 'text-slate-400'
                          }
                        >
                          {boltsRetracted ? 'BOLT: RETRACTED' : 'BOLT: ENGAGED'}
                        </span>
                      </div>

                      {/* Middle Row: Integrated Electronic Control Panel + Brushed Handle */}
                      <div className="relative z-10 my-auto flex items-center justify-between gap-3 py-2">
                        {/* Integrated Digital Control Module */}
                        <div className="flex-1 rounded-xl border border-slate-400/35 bg-[#070E20] p-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
                          {/* Glowing Blue OLED Display */}
                          <div className="oled-blue-panel rounded-lg border border-sky-400/30 px-3 py-2.5">
                            <div className="flex items-center justify-between gap-2">
                              {/* Central Security Lock Symbol */}
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors duration-300 ${
                                  !isRunning
                                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                                    : isUnlocked
                                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                                      : isLocked
                                        ? 'border-red-400/60 bg-red-500/20 text-red-400'
                                        : 'border-sky-400/50 bg-sky-500/15 text-sky-300'
                                }`}
                              >
                                {isUnlocked ? (
                                  <ShieldCheck className="h-4 w-4" />
                                ) : isLocked ? (
                                  <ShieldAlert className="h-4 w-4" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1 text-right">
                                <div
                                  className={`truncate font-mono text-[10px] font-bold tracking-wider ${
                                    !isRunning
                                      ? 'text-amber-300'
                                      : isUnlocked
                                        ? 'text-emerald-300'
                                        : isLocked
                                          ? 'text-red-400'
                                          : 'text-sky-300'
                                  }`}
                                >
                                  {doorScreenText}
                                </div>
                                <div className="mt-0.5 font-mono text-xs font-bold tracking-[0.22em] text-white">
                                  {inputBits
                                    .map((b) => (showBits ? bitToDigit(b) : '•'))
                                    .join('')}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Four Small Indicator Lights for Password Bits I0–I3 */}
                          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-white/8 bg-[#0A142D] px-2.5 py-2">
                            <span className="font-mono text-[9px] font-semibold tracking-wider text-slate-400">
                              BITS
                            </span>
                            <div className="flex items-center gap-2.5">
                              {inputBits.map((bit, idx) => (
                                <div
                                  key={idx}
                                  className="flex flex-col items-center gap-1"
                                >
                                  <span
                                    className={`h-2.5 w-2.5 rounded-full border transition-all duration-200 ${
                                      !isRunning
                                        ? 'border-slate-700 bg-slate-800'
                                        : bitsAllGreen
                                          ? 'border-emerald-200 bg-emerald-400 led-unlocked-glow'
                                          : bit
                                            ? 'border-sky-200 bg-sky-400 led-blue-glow'
                                            : 'border-slate-700 bg-slate-800 led-off-bezel'
                                    }`}
                                  />
                                  <span
                                    className={`font-mono text-[8px] transition-colors ${
                                      bitsAllGreen
                                        ? 'font-bold text-emerald-300'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    I{idx}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Premium Brushed Stainless-Steel Handle & Clutch Assembly */}
                        <div className="brushed-steel-frame flex h-36 w-12 shrink-0 flex-col items-center justify-between rounded-xl p-2 shadow-lg">
                          {/* Top Status Micro-LED on Handle */}
                          <span
                            key={
                              isLocked
                                ? `door-flash-${attemptPulseKey}`
                                : 'door-steady'
                            }
                            className={`h-2.5 w-2.5 rounded-full border ${
                              isUnlocked
                                ? 'border-emerald-200 bg-emerald-400 led-unlocked-glow'
                                : isLocked
                                  ? 'border-red-200 bg-red-500 led-locked-glow animate-denied-flash'
                                  : 'border-sky-300/60 bg-sky-400/70'
                            }`}
                          />

                          {/* Recessed Handle Well + Rotating Lever */}
                          <div className="relative flex h-20 w-7 items-center justify-center rounded-md bg-[#0B152C] shadow-inner">
                            <div
                              className={`brushed-steel-vertical h-14 w-3.5 rounded-full border border-white/50 shadow-md transition-transform duration-500 ease-out ${
                                boltsRetracted ? '-rotate-[28deg]' : 'rotate-0'
                              }`}
                            />
                          </div>

                          {/* Mechanical Override Keyhole Detail */}
                          <div className="flex h-3 w-3 items-center justify-center rounded-full border border-slate-600 bg-slate-800">
                            <div className="h-1.5 w-0.5 bg-slate-400" />
                          </div>
                        </div>
                      </div>

                      {/* Door Bottom Bezel Bar */}
                      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1.5 text-slate-400">
                          {isUnlocked ? (
                            <Unlock className="h-3 w-3 text-emerald-400" />
                          ) : (
                            <Lock className="h-3 w-3 text-[#F2B928]" />
                          )}
                          <span>4-BIT XNOR ACTUATOR</span>
                        </span>
                        <span
                          className={
                            !isRunning
                              ? 'text-amber-400'
                              : isUnlocked
                                ? 'font-bold text-emerald-400'
                                : isLocked
                                  ? 'font-bold text-red-400'
                                  : 'text-sky-300'
                          }
                        >
                          {!isRunning
                            ? 'STOPPED'
                            : doorSwungOpen
                              ? 'OPEN'
                              : isLocked
                                ? 'SECURED'
                                : 'STANDBY'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Outcome Summary Strip */}
      <div
        className={`rounded-xl border px-4 py-3.5 transition-colors ${
          !isRunning
            ? 'border-amber-200 bg-amber-50/70 text-amber-900'
            : isUnlocked
              ? 'border-emerald-200 bg-emerald-50/70 text-[#0E695E]'
              : isLocked
                ? 'border-red-200 bg-red-50/70 text-red-900'
                : 'border-slate-200 bg-slate-50 text-[#101D3A]'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold">{statusHeading}</span>
          <span className="font-mono text-xs font-semibold uppercase">
            {!isRunning
              ? 'STOPPED'
              : isUnlocked
                ? 'LED: UNLOCKED'
                : isLocked
                  ? 'LED: LOCKED'
                  : 'LED: NEUTRAL'}
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed opacity-90">
          {statusDescription}
        </p>
      </div>
    </div>
  );
}
