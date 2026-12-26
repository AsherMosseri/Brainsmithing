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
  /** Any way of writing the same value: an expression for something in words. */
  | 'any'
  /** A list of numbers in any order. */
  | 'set'
  /** A point, or a number for each letter: (3, −2). */
  | 'pair'
  /** The same, or "no solution" or "every point on the line". */
  | 'system'
  /** Every point that works, in any order, or "no solution". */
  | 'points'
  /** A number, or "undefined". */
  | 'slope'
  /** An equation of a line, however it's written. */
  | 'line'
  /** y = mx + b. */
  | 'slope-int'
  /** y − k = m(x − h), from any point on the line. */
  | 'point-slope'
  /** Ax + By = C, in whole numbers. */
  | 'standard-line'
  /** An inequality in x and y, however it's written. */
  | 'region'
  /** The same, with y alone on one side. */
  | 'region-y'
  /** Numbers between two ends, or outside them: −2 < x ≤ 5, x < 1 or x > 4. */
  | 'interval'
  /** The same, or "no solution" or "all real numbers". */
  | 'interval-any'
  /** (x − h)^2 + (y − k)^2 = r^2. */
  | 'circle'
  /** An equation of a parabola, however it's written. */
  | 'curve'
  /** One polynomial over another, in lowest terms, factored or not. */
  | 'rational'
  /** A polynomial, plus any remainder over the divisor. */
  | 'quotient'
  /** a + bi. */
  | 'complex'
  /** Numbers in rows and columns: [1, 2; 3, 4]. */
  | 'matrix'
  /** One logarithm, with nothing in front of it. */
  | 'one-log'
  /** Logs of single letters and numbers, added and subtracted. */
  | 'logs'
  /** An expression with logs of one base, the one the question names. */
  | 'log-base'
  /** Every solution, exactly, with a log or a power of e left in it. */
  | 'log-solutions'
  /** log_2(8) = 3. */
  | 'log-eq'
  /** 2^3 = 8. */
  | 'power-eq'
  /** An interval, or a few: [2, 5) or (7, ∞). */
  | 'span'
  /** From one x to another, whether the ends count or not. */
  | 'between'
  /** A sine, cosine or tangent's exact value, a root on the bottom or not, or "undefined". */
  | 'exact-value'
  /** An expression in trig functions, as short as the answer kept with it: sec x, not 1/(cos x). */
  | 'trig'
  /** An equation of a wave, y = 3 sin(2x) + 1, however it's written. */
  | 'wave'
  /** A vector by its parts: ⟨3, −4⟩. */
  | 'vector'
  /** A place by its distance and angle in radians: (2, π/3). Any pair for the same place is right. */
  | 'polar'
  /** What a limit is: a number, ∞, −∞, or "does not exist". */
  | 'limit'
  /** A function of x however it's put together, its arithmetic done: a derivative. */
  | 'rule'
  /** The same, plus C: any function with the right derivative. */
  | 'antiderivative'

export interface MathAnswer {
  kind: 'math'
  /** The answer in its asked-for form, in the notation: "3x^2 − 5", "−2, 5", "no solution". */
  text: string
  form: MathForm
  /** The letters the answer can use, main one first: the pad's letter keys. */
  letters: string
  /** The question wants a root or π left in it: a decimal close to the answer isn't scored, and is asked for again exactly. */
  exact?: true
}

/** A right value that isn't in the form asked for yet, and what to do about it. */
export type MathFix =
  | 'expand' | 'combine' | 'reduce-math' | 'evaluate' | 'improper' | 'order' | 'factor' | 'factor-more' | 'whole-factors'
  | 'positive' | 'as-exponent' | 'as-power' | 'one-power' | 'radical' | 'rationalize' | 'as-root' | 'scientific' | 'vertex' | 'isolate' | 'inequality'
  | 'point' | 'triple' | 'one-line' | 'one-way' | 'equation' | 'slope-int' | 'point-slope' | 'standard-line' | 'region' | 'isolate-y' | 'circle' | 'curve' | 'one-fraction' | 'quotient' | 'exact' | 'complex'
  | 'trig' | 'vector' | 'polar' | 'one-log' | 'logs' | 'log-value' | 'log-base' | 'log-eq' | 'power-eq' | 'exact-log' | 'span' | 'open-end'
  | 'which-way' | 'plus-c'
