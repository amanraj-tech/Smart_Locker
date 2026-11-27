import { ArrowRight, CheckCircle2, Cpu, History, Lock, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ActivityHistoryView } from './components/ActivityHistoryView';
import { BitSwitchPanel } from './components/BitSwitchPanel';
import { DigitalLockerVisual } from './components/DigitalLockerVisual';
import { HowItWorksView } from './components/HowItWorksView';
import { LiveTruthTable } from './components/LiveTruthTable';
import { LogicCircuitDiagram } from './components/LogicCircuitDiagram';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import type {
  ActivityEntry,
  FourBitVector,
  LockerOutcome,
  NavSection,
} from './types/logic';
import {
  bitsToString,
  bitToDigit,
  DEFAULT_PASSWORD,
  evaluatePasswordLogic,
  stringToBits,
  ZERO_BITS,
} from './utils/digitalLogic';

const STORAGE_PASSWORD_KEY = 'smart_locker_password_v1';
const STORAGE_HISTORY_KEY = 'smart_locker_history_v1';

function loadStoredPassword(): FourBitVector {
  try {
    const raw = localStorage.getItem(STORAGE_PASSWORD_KEY);
    if (raw) {
      const parsed = stringToBits(raw);
      if (parsed) return parsed;
    }
  } catch {
    // Ignore storage access errors
  }
  return [...DEFAULT_PASSWORD];
}

function loadActivityHistory(): ActivityEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage parse errors
  }
  return [];
}

function formatTimestamp(date: Date): string {
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [storedPassword, setStoredPassword] =
    useState<FourBitVector>(loadStoredPassword);
  const [inputBits, setInputBits] = useState<FourBitVector>([...ZERO_BITS]);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [lockerOutcome, setLockerOutcome] = useState<LockerOutcome>('idle');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [attemptPulseKey, setAttemptPulseKey] = useState<number>(0);

  const [showInputBits, setShowInputBits] = useState<boolean>(true);
  const [showStoredBits, setShowStoredBits] = useState<boolean>(true);

  const [history, setHistory] = useState<ActivityEntry[]>(loadActivityHistory);

  // Persist stored password to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PASSWORD_KEY, bitsToString(storedPassword));
    } catch {
      // Ignore storage write errors
    }
  }, [storedPassword]);

  // Persist activity history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage write errors
    }
  }, [history]);

  // Real-time Boolean logic evaluation
  const evaluation = useMemo(
    () => evaluatePasswordLogic(inputBits, storedPassword),
    [inputBits, storedPassword],
  );

  const handleToggleBit = (index: 0 | 1 | 2 | 3) => {
    if (!isRunning) return;
    setInputBits((prev) => {
      const next: FourBitVector = [...prev] as FourBitVector;
      next[index] = !next[index];
      return next;
    });
  };

  const handleSubmitPassword = () => {
    if (!isRunning) return;

    const granted = evaluation.finalAnd;
    setHasSubmitted(true);
    setLockerOutcome(granted ? 'unlocked' : 'locked');
    setAttemptPulseKey((k) => k + 1);

    const nextAttemptNumber =
      history.length > 0
        ? Math.max(...history.map((h, i) => h.attemptNumber ?? history.length - i)) + 1
        : 1;

    const entry: ActivityEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      attemptNumber: nextAttemptNumber,
      timestamp: formatTimestamp(new Date()),
      enteredBits: bitsToString(inputBits),
      matches: [
        evaluation.bits[0].match,
        evaluation.bits[1].match,
        evaluation.bits[2].match,
        evaluation.bits[3].match,
      ],
      matchedCount: evaluation.matchedCount,
      granted,
    };

    setHistory((prev) => [entry, ...prev].slice(0, 100));
  };

  const handleReset = () => {
    setInputBits([...ZERO_BITS]);
    setLockerOutcome('idle');
    setHasSubmitted(false);
  };

  const handleToggleProgram = () => {
    setIsRunning((prev) => {
      const nextRunning = !prev;
      if (nextRunning) {
        // START PROGRAM: restart in a safe, closed, neutral state
        setLockerOutcome('idle');
        setHasSubmitted(false);
      }
      return nextRunning;
    });
  };

  const handleUpdatePassword = (nextPassword: FourBitVector) => {
    setStoredPassword([...nextPassword]);
    setLockerOutcome('idle');
    setHasSubmitted(false);
  };

  const handleResetDefaultPassword = () => {
    setStoredPassword([...DEFAULT_PASSWORD]);
    setLockerOutcome('idle');
    setHasSubmitted(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const recentAttempts = history.slice(0, 5);

  return (
    <div className="flex min-h-screen bg-[#F4F7FC] text-[#101D3A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isRunning={isRunning}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          isRunning={isRunning}
          lockerOutcome={lockerOutcome}
          onToggleProgram={handleToggleProgram}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeSection === 'dashboard' && (
            <div className="space-y-8">
              {/* Top Quick Summary Strip */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">
                    Simulation Program
                  </p>
                  <p
                    className={`mt-1.5 font-display text-lg font-bold ${
                      isRunning ? 'text-[#0E9485]' : 'text-amber-700'
                    }`}
                  >
                    {isRunning ? 'PROGRAM RUNNING' : 'PROGRAM STOPPED'}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">
                    Current Four-Bit Input
                  </p>
                  <p className="mt-1.5 font-mono text-lg font-bold tracking-widest text-[#101D3A]">
                    {showInputBits ? bitsToString(inputBits) : '••••'}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">
                    Matched Bits
                  </p>
                  <p
                    className={`mt-1.5 font-mono text-lg font-bold ${
                      !hasSubmitted
                        ? 'text-slate-500'
                        : evaluation.finalAnd
                          ? 'text-[#0E9485]'
                          : 'text-red-600'
                    }`}
                  >
                    {hasSubmitted
                      ? `${evaluation.matchedCount}/4 Matched`
                      : '— / 4 (Neutral)'}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-slate-500">
                    Locker Actuator Status
                  </p>
                  <p
                    className={`mt-1.5 font-display text-lg font-bold ${
                      lockerOutcome === 'unlocked'
                        ? 'text-[#0E9485]'
                        : lockerOutcome === 'locked'
                          ? 'text-red-600'
                          : 'text-slate-600'
                    }`}
                  >
                    {lockerOutcome === 'unlocked'
                      ? 'UNLOCKED'
                      : lockerOutcome === 'locked'
                        ? 'LOCKED'
                        : 'Neutral Standby'}
                  </p>
                </div>
              </div>

              {/* Primary 2-Column Interactive Stage */}
              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                <div className="flex flex-col lg:col-span-6 [&>*]:flex-1">
                  <BitSwitchPanel
                    inputBits={inputBits}
                    evaluation={evaluation}
                    isRunning={isRunning}
                    showBits={showInputBits}
                    hasSubmitted={hasSubmitted}
                    onToggleBit={handleToggleBit}
                    onToggleShowBits={() => setShowInputBits((v) => !v)}
                    onSubmitPassword={handleSubmitPassword}
                    onReset={handleReset}
                    onToggleProgram={handleToggleProgram}
                  />
                </div>

                <div className="flex flex-col lg:col-span-6 [&>*]:flex-1">
                  <DigitalLockerVisual
                    inputBits={inputBits}
                    lockerOutcome={lockerOutcome}
                    isRunning={isRunning}
                    showBits={showInputBits}
                    attemptPulseKey={attemptPulseKey}
                  />
                </div>
              </div>

              {/* Bottom 2-Column Summary: Gate Verification + Recent Activity */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Compact Gate Summary Card */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Combinational Pipeline
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold text-[#101D3A]">
                          XOR → NOT → AND Breakdown
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('simulator')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A91] hover:underline whitespace-nowrap"
                      >
                        <Cpu className="h-3.5 w-3.5" />
                        <span>Open Simulator</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      {evaluation.bits.map((b) => (
                        <div
                          key={b.index}
                          className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F4F7FC] px-3.5 py-2.5 font-mono text-xs"
                        >
                          <span className="font-semibold text-[#101D3A]">
                            I{b.index} ({showInputBits ? bitToDigit(b.input) : '•'}) ⊕ P{b.index}
                          </span>
                          {hasSubmitted ? (
                            <>
                              <span className="text-slate-500">
                                XOR={bitToDigit(b.xorOut)} → NOT=
                                <span
                                  className={`font-bold ${
                                    b.match ? 'text-[#0E9485]' : 'text-red-600'
                                  }`}
                                >
                                  {bitToDigit(b.match)}
                                </span>
                              </span>
                              <span
                                className={`font-sans text-xs font-semibold ${
                                  b.match ? 'text-[#0E9485]' : 'text-red-600'
                                }`}
                              >
                                {b.match ? 'Match' : 'Mismatch'}
                              </span>
                            </>
                          ) : (
                            <span className="font-sans text-xs text-slate-400">
                              Awaiting submit
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-[#101D3A] px-4 py-3 text-xs text-white">
                    <span className="font-mono">
                      FINAL AND (AND1 ∧ AND2)
                    </span>
                    <span
                      className={`font-mono font-bold ${
                        !hasSubmitted
                          ? 'text-slate-400'
                          : evaluation.finalAnd
                            ? 'text-[#13B8A6]'
                            : 'text-red-400'
                      }`}
                    >
                      {!hasSubmitted
                        ? 'NEUTRAL'
                        : evaluation.finalAnd
                          ? '1 (TRUE)'
                          : '0 (FALSE)'}
                    </span>
                  </div>
                </div>

                {/* Compact Recent Activity Log */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Audit Trail
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold text-[#101D3A]">
                          Recent Password Attempts
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('history')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A91] hover:underline whitespace-nowrap"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>Full History ({history.length})</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {recentAttempts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Lock className="h-7 w-7 text-slate-300" />
                        <p className="mt-2.5 text-xs font-medium text-slate-600">
                          No submissions recorded yet.
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Toggle switches I0–I3 and click Enter Password to log an attempt.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-2 pr-3">Timestamp</th>
                              <th className="px-3 py-2">Entered</th>
                              <th className="px-3 py-2 text-right">Matched</th>
                              <th className="py-2 pl-3 text-right">Result</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {recentAttempts.map((item) => (
                              <tr key={item.id}>
                                <td className="py-2.5 pr-3 font-mono text-slate-500 whitespace-nowrap">
                                  {item.timestamp}
                                </td>
                                <td className="px-3 py-2.5 font-mono font-bold tracking-widest text-[#101D3A]">
                                  {item.enteredBits}
                                </td>
                                <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                                  {item.matchedCount}/4
                                </td>
                                <td className="py-2.5 pl-3 text-right">
                                  {item.granted ? (
                                    <span className="inline-flex items-center gap-1 font-semibold text-[#0E9485]">
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      <span>Unlocked</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                                      <XCircle className="h-3.5 w-3.5" />
                                      <span>Denied</span>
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
              </div>
            </div>
          )}

          {activeSection === 'simulator' && (
            <div className="space-y-6">
              <LogicCircuitDiagram
                inputBits={inputBits}
                evaluation={evaluation}
                isRunning={isRunning}
                showStoredBits={showStoredBits}
                lockerOutcome={lockerOutcome}
                attemptPulseKey={attemptPulseKey}
                onToggleBit={handleToggleBit}
                onToggleShowStored={() => setShowStoredBits((v) => !v)}
                onSubmitPassword={handleSubmitPassword}
                onReset={handleReset}
              />
              <LiveTruthTable
                evaluation={evaluation}
                showStoredBits={showStoredBits}
              />
            </div>
          )}

          {activeSection === 'how-it-works' && <HowItWorksView />}

          {activeSection === 'history' && (
            <ActivityHistoryView
              history={history}
              onClearHistory={handleClearHistory}
              onGoToDashboard={() => setActiveSection('dashboard')}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              storedPassword={storedPassword}
              onUpdatePassword={handleUpdatePassword}
              onResetDefaultPassword={handleResetDefaultPassword}
            />
          )}
        </main>
      </div>
    </div>
  );
}
