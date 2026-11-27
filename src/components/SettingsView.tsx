import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { useState } from 'react';
import type { FourBitVector } from '../types/logic';
import {
  bitsToString,
  bitToDigit,
  DEFAULT_PASSWORD,
  stringToBits,
  vectorsEqual,
} from '../utils/digitalLogic';

interface SettingsViewProps {
  storedPassword: FourBitVector;
  onUpdatePassword: (nextPassword: FourBitVector) => void;
  onResetDefaultPassword: () => void;
}

function BitSelectorGrid({
  bits,
  showDigits,
  onToggle,
}: {
  bits: FourBitVector;
  showDigits: boolean;
  onToggle: (idx: 0 | 1 | 2 | 3) => void;
}) {
  return (
    <div className="mt-2 grid grid-cols-4 gap-2.5">
      {bits.map((b, idx) => {
        const i = idx as 0 | 1 | 2 | 3;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onToggle(i)}
            className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A91] ${
              b
                ? 'border-[#174A91] bg-[#101D3A] text-white'
                : 'border-slate-200 bg-slate-50 text-[#101D3A] hover:bg-slate-100'
            }`}
          >
            <span className="font-mono text-[11px] opacity-75">P{i}</span>
            <span className="mt-0.5 font-mono text-base font-bold">
              {showDigits ? bitToDigit(b) : '•'}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function SettingsView({
  storedPassword,
  onUpdatePassword,
  onResetDefaultPassword,
}: SettingsViewProps) {
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Current password verification state (strictly masked until verified)
  const [currentAttemptText, setCurrentAttemptText] = useState('');
  const [currentAttemptBits, setCurrentAttemptBits] = useState<FourBitVector>([
    false,
    false,
    false,
    false,
  ]);

  // New password + Confirm new password
  const [newPasswordText, setNewPasswordText] = useState('');
  const [confirmPasswordText, setConfirmPasswordText] = useState('');

  const [showDigits, setShowDigits] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [confirmResetDefault, setConfirmResetDefault] = useState(false);

  const toggleCurrentBit = (idx: 0 | 1 | 2 | 3) => {
    setCurrentAttemptBits((prev) => {
      const next: FourBitVector = [...prev] as FourBitVector;
      next[idx] = !next[idx];
      setCurrentAttemptText(bitsToString(next));
      return next;
    });
    setAuthError(null);
    setSaveMessage(null);
  };

  const handleCurrentTextChange = (val: string) => {
    const cleaned = val.replace(/[^01]/g, '').slice(0, 4);
    setCurrentAttemptText(cleaned);
    const parsed = stringToBits(cleaned);
    if (parsed) {
      setCurrentAttemptBits(parsed);
    } else {
      setCurrentAttemptBits([
        cleaned[0] === '1',
        cleaned[1] === '1',
        cleaned[2] === '1',
        cleaned[3] === '1',
      ]);
    }
    setAuthError(null);
    setSaveMessage(null);
  };

  const handleVerifyCurrent = (e: React.FormEvent) => {
    e.preventDefault();
    const candidate =
      currentAttemptText.length > 0
        ? stringToBits(currentAttemptText)
        : currentAttemptBits;

    if (!candidate) {
      setAuthError('Enter exactly 4 binary digits (0 or 1) to verify.');
      return;
    }

    if (vectorsEqual(candidate, storedPassword)) {
      setIsAuthorized(true);
      setNewPasswordText('');
      setConfirmPasswordText('');
      setAuthError(null);
      setFormError(null);
      setSaveMessage(null);
    } else {
      setAuthError(
        'Current password is incorrect. Access to password settings denied.',
      );
    }
  };

  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!/^[01]{4}$/.test(newPasswordText)) {
      setFormError('New password must contain exactly four binary digits (0 or 1).');
      return;
    }

    if (newPasswordText !== confirmPasswordText) {
      setFormError('New password and confirmation do not match.');
      return;
    }

    const parsed = stringToBits(newPasswordText);
    if (!parsed) {
      setFormError('Invalid 4-bit binary sequence.');
      return;
    }

    onUpdatePassword(parsed);
    setSaveMessage(
      'Stored 4-bit password updated and persisted. The circuit simulator and locker now use the new password.',
    );
    setCurrentAttemptText('');
    setCurrentAttemptBits([false, false, false, false]);
    setNewPasswordText('');
    setConfirmPasswordText('');
    setIsAuthorized(false);
    setConfirmResetDefault(false);
  };

  const handleResetDefault = () => {
    onResetDefaultPassword();
    setCurrentAttemptText('');
    setCurrentAttemptBits([false, false, false, false]);
    setNewPasswordText('');
    setConfirmPasswordText('');
    setIsAuthorized(false);
    setConfirmResetDefault(false);
    setFormError(null);
    setAuthError(null);
    setSaveMessage(
      `Stored password reset to factory default (${bitsToString(DEFAULT_PASSWORD)}).`,
    );
  };

  const parsedNewBits = stringToBits(newPasswordText);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Protected Access Control
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#101D3A]">
              Stored Four-Bit Password Settings
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowDigits((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-[#101D3A] transition-colors hover:bg-slate-100 whitespace-nowrap"
          >
            {showDigits ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-slate-600" />
                <span>Hide Bits</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-slate-600" />
                <span>Show Bits</span>
              </>
            )}
          </button>
        </div>

        {/* Success Message */}
        {saveMessage && (
          <div
            className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-[#0E695E]"
            role="status"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E9485]" />
            <span>{saveMessage}</span>
          </div>
        )}

        {!isAuthorized ? (
          /* Step 1: Verify Current Password (current stored password is hidden) */
          <form onSubmit={handleVerifyCurrent} className="mt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F4F7FC] p-4 text-xs text-slate-600">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#174A91]" />
              <div>
                <p className="font-semibold text-[#101D3A]">
                  Current Password Verification Required
                </p>
                <p className="mt-1 leading-relaxed">
                  For security, the current stored password is hidden until
                  verified. Enter your current 4-bit binary password using the
                  switches or input field below.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="current-password-input"
                className="block text-xs font-semibold text-[#101D3A]"
              >
                Current 4-Bit Password
              </label>
              <input
                id="current-password-input"
                type={showDigits ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={currentAttemptText}
                onChange={(e) => handleCurrentTextChange(e.target.value)}
                placeholder="Enter 4 binary digits (0 or 1)"
                className="mt-2 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm font-bold tracking-widest text-[#101D3A] placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#174A91] focus:bg-white focus:outline-none"
              />
              <BitSelectorGrid
                bits={currentAttemptBits}
                showDigits={showDigits}
                onToggle={toggleCurrentBit}
              />
            </div>

            {authError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {authError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#174A91] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#123B75]"
              >
                <Unlock className="h-4 w-4" />
                <span>Verify Current Password</span>
              </button>

              {!confirmResetDefault ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetDefault(true)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset to Default (1011)</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="min-h-[40px] rounded-xl bg-[#101D3A] px-3.5 py-2 text-xs font-semibold text-[#F2B928] hover:bg-[#182A52]"
                  >
                    Confirm Reset to 1011
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetDefault(false)}
                    className="min-h-[40px] rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </form>
        ) : (
          /* Step 2: Verified — Reveal Current Password & Change with Confirmation */
          <form onSubmit={handleSaveNewPassword} className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-[#0E695E]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#0E9485]" />
                <span className="font-semibold">
                  Verified · Current Stored Password:{' '}
                  <span className="font-mono text-sm font-bold tracking-widest">
                    {showDigits ? bitsToString(storedPassword) : '••••'}
                  </span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAuthorized(false);
                  setCurrentAttemptText('');
                  setCurrentAttemptBits([false, false, false, false]);
                  setConfirmResetDefault(false);
                }}
                className="font-semibold underline hover:no-underline"
              >
                Lock Settings
              </button>
            </div>

            <div>
              <label
                htmlFor="new-password-input"
                className="block text-xs font-semibold text-[#101D3A]"
              >
                New 4-Bit Password (4 binary digits: 0 or 1)
              </label>
              <input
                id="new-password-input"
                type={showDigits ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={newPasswordText}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^01]/g, '').slice(0, 4);
                  setNewPasswordText(cleaned);
                  setFormError(null);
                }}
                placeholder="e.g. 1101"
                className="mt-2 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm font-bold tracking-widest text-[#101D3A] placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#174A91] focus:bg-white focus:outline-none"
              />
              {parsedNewBits && (
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <span>Bit preview:</span>
                  <span className="font-mono font-semibold text-[#101D3A]">
                    P0={showDigits ? bitToDigit(parsedNewBits[0]) : '•'}{' '}
                    P1={showDigits ? bitToDigit(parsedNewBits[1]) : '•'}{' '}
                    P2={showDigits ? bitToDigit(parsedNewBits[2]) : '•'}{' '}
                    P3={showDigits ? bitToDigit(parsedNewBits[3]) : '•'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password-input"
                className="block text-xs font-semibold text-[#101D3A]"
              >
                Confirm New 4-Bit Password
              </label>
              <input
                id="confirm-password-input"
                type={showDigits ? 'text' : 'password'}
                inputMode="numeric"
                maxLength={4}
                value={confirmPasswordText}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/[^01]/g, '').slice(0, 4);
                  setConfirmPasswordText(cleaned);
                  setFormError(null);
                }}
                placeholder="Re-enter 4 binary digits"
                className="mt-2 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-4 font-mono text-sm font-bold tracking-widest text-[#101D3A] placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#174A91] focus:bg-white focus:outline-none"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#13B8A6] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0E9485]"
              >
                <KeyRound className="h-4 w-4" />
                <span>Save New Password</span>
              </button>

              {!confirmResetDefault ? (
                <button
                  type="button"
                  onClick={() => setConfirmResetDefault(true)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#101D3A] transition-colors hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-slate-600" />
                  <span>Reset to Default (1011)</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetDefault}
                    className="min-h-[42px] rounded-xl bg-[#101D3A] px-4 py-2.5 text-xs font-semibold text-[#F2B928] hover:bg-[#182A52]"
                  >
                    Confirm Default (1011)
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetDefault(false)}
                    className="min-h-[42px] rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
