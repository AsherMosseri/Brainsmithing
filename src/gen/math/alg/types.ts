// An answer typed as algebra: an expression in a form the prompt asks for, an
// inequality, or a set of solutions. It's kept as text in the notation expr.ts
// reads, so it's logged, stored and compared like every other answer.

export type MathForm =
  /** Multiplied out, like terms together. */
  | 'simplest'
  /** The same, with the highest power first. */
  | 'standard'
  /** A product of factors that don't factor any further. */
  | 'factored'
  /** A product with everything the terms share taken out; what's left may still factor. */
  | 'gcf'
  /** One term, each letter once, no power below 1. */
  | 'power'
  /** One term with exponents in place of roots; a negative exponent is fine. */
  | 'exponent'
  /** A number kept as a power: 2^7. */
  | 'base'
  /** Square roots as small as they go, none on the bottom. */
  | 'radical'
  /** a × 10^n, a from 1 up to 10. */
  | 'scientific'
  /** a(x − h)^2 + k. */
  | 'vertex'
  /** What a letter equals, in other letters. */
  | 'formula'
  /** x > 3. */
  | 'inequality'
  /** Every solution, in any order, or "no solution". */
  | 'solutions'
  /** One solution, "no solution" or "all real numbers". */
  | 'solution'

export interface MathAnswer {
  kind: 'math'
  /** The answer in its asked-for form, in the notation: "3x^2 − 5", "−2, 5", "no solution". */
  text: string
  form: MathForm
  /** The letters the answer can use, main one first: the pad's letter keys. */
  letters: string
}

/** A right value that isn't in the form asked for yet, and what to do about it. */
export type MathFix =
  | 'expand' | 'combine' | 'reduce-math' | 'evaluate' | 'improper' | 'order' | 'factor' | 'factor-more' | 'whole-factors'
  | 'positive' | 'as-exponent' | 'as-power' | 'one-power' | 'radical' | 'rationalize' | 'as-root' | 'scientific' | 'vertex' | 'isolate' | 'inequality'
