export type FourBitVector = [boolean, boolean, boolean, boolean];

export type NavSection =
  | 'dashboard'
  | 'simulator'
  | 'how-it-works'
  | 'history'
  | 'settings';

export type LockerOutcome = 'idle' | 'unlocked' | 'locked';

export interface BitEvaluation {
  index: 0 | 1 | 2 | 3;
  input: boolean;
  stored: boolean;
  xorOut: boolean;
  match: boolean;
}

export interface LogicEvaluation {
  bits: [BitEvaluation, BitEvaluation, BitEvaluation, BitEvaluation];
  and01: boolean;
  and23: boolean;
  finalAnd: boolean;
  matchedCount: number;
}

export interface ActivityEntry {
  id: string;
  attemptNumber?: number;
  timestamp: string;
  enteredBits: string;
  matches: [boolean, boolean, boolean, boolean];
  matchedCount: number;
  granted: boolean;
}
