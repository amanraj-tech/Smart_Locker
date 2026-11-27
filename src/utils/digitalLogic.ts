import type {
  BitEvaluation,
  FourBitVector,
  LogicEvaluation,
} from '../types/logic';

export const DEFAULT_PASSWORD: FourBitVector = [true, false, true, true];
export const ZERO_BITS: FourBitVector = [false, false, false, false];

/**
 * Boolean XOR gate: TRUE when inputs differ.
 */
export function gateXOR(a: boolean, b: boolean): boolean {
  return (a && !b) || (!a && b);
}

/**
 * Boolean NOT gate (Inverter): inverts Boolean signal.
 */
export function gateNOT(a: boolean): boolean {
  return !a;
}

/**
 * Composite XNOR equality check implemented via XOR followed by NOT.
 */
export function gateXNOR(a: boolean, b: boolean): boolean {
  return gateNOT(gateXOR(a, b));
}

/**
 * 2-input Boolean AND gate.
 */
export function gateAND2(a: boolean, b: boolean): boolean {
  return a && b;
}

/**
 * 4-input Boolean AND gate combining all four bit-match signals.
 */
export function gateAND4(
  m0: boolean,
  m1: boolean,
  m2: boolean,
  m3: boolean,
): boolean {
  return gateAND2(gateAND2(m0, m1), gateAND2(m2, m3));
}

/**
 * Evaluates the complete 4-bit Smart Locker digital logic circuit.
 * For each bit i:
 *   xorOut[i] = Input[i] XOR StoredPassword[i]
 *   match[i]  = NOT(xorOut[i])
 * FinalResult = Match[0] AND Match[1] AND Match[2] AND Match[3]
 */
export function evaluatePasswordLogic(
  input: FourBitVector,
  stored: FourBitVector,
): LogicEvaluation {
  const evalBit = (index: 0 | 1 | 2 | 3): BitEvaluation => {
    const inBit = input[index];
    const storedBit = stored[index];
    const xorOut = gateXOR(inBit, storedBit);
    const match = gateNOT(xorOut);
    return {
      index,
      input: inBit,
      stored: storedBit,
      xorOut,
      match,
    };
  };

  const b0 = evalBit(0);
  const b1 = evalBit(1);
  const b2 = evalBit(2);
  const b3 = evalBit(3);

  const and01 = gateAND2(b0.match, b1.match);
  const and23 = gateAND2(b2.match, b3.match);
  const finalAnd = gateAND2(and01, and23);
  const matchedCount = [b0, b1, b2, b3].filter((b) => b.match).length;

  return {
    bits: [b0, b1, b2, b3],
    and01,
    and23,
    finalAnd,
    matchedCount,
  };
}

export function bitToDigit(bit: boolean): '1' | '0' {
  return bit ? '1' : '0';
}

export function bitsToString(bits: FourBitVector): string {
  return bits.map(bitToDigit).join('');
}

export function stringToBits(str: string): FourBitVector | null {
  if (!/^[01]{4}$/.test(str)) {
    return null;
  }
  return [str[0] === '1', str[1] === '1', str[2] === '1', str[3] === '1'];
}

export function vectorsEqual(a: FourBitVector, b: FourBitVector): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
}
