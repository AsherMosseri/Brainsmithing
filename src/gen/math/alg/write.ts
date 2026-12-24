// Writing algebra the way a person would, from its numbers: never 1x, 0x or
// "+ −3". Everything here gives text in the notation expr.ts reads.

import { frac, plainFrac, type Frac } from '../../frac.ts'
import { equal } from './norm.ts'
import { parse } from './expr.ts'

type Num = number | Frac
const F = (c: Num): Frac => (typeof c === 'number' ? frac(c) : c)
const size = (c: Frac): Frac => (c.p < 0n ? { p: -c.p, q: c.q } : c)

/** "−3/4", "12": a number in the notation, with a real minus sign. */
export const N = (c: Num): string => plainFrac(F(c)).replace('-', '−')
/** A number times letters: "3x", "−x", "(1/2)x", or the number alone. `m` is "" for a constant. */
export function term(c: Num, m = ''): string {
  const f = F(c), s = size(f), sign = f.p < 0n ? '−' : ''
  if (!m) return N(f)
  const one = s.p === 1n && s.q === 1n
  return `${sign}${one ? '' : s.q === 1n ? s.p : `(${plainFrac(s)})`}${m}`
}
/** Terms joined with their signs, zeros left out: [[3, "x^2"], [−5, "x"], [1, ""]] is "3x^2 − 5x + 1". */
export function sum(ts: readonly (readonly [Num, string])[]): string {
  const on = ts.filter(([c]) => F(c).p !== 0n)
  if (!on.length) return '0'
  return on.map(([c, m], i) => { const f = F(c); return i === 0 ? term(f, m) : ` ${f.p < 0n ? '−' : '+'} ${term(size(f), m)}` }).join('')
}
export const pow = (v: string, n: number): string => (n === 0 ? '' : n === 1 ? v : `${v}^${n}`)
/** A polynomial from its coefficients, highest power first. */
export const poly = (cs: readonly Num[], v = 'x'): string => sum(cs.map((c, i) => [c, pow(v, cs.length - 1 - i)] as const))
/** In brackets: "(x + 3)". */
export const br = (s: string): string => `(${s})`
/** In brackets only when it's negative: what goes after ×, or in place of a letter. */
export const neg = (c: Num): string => (F(c).p < 0n ? br(N(c)) : N(c))
/** Marked for the math display. */
export const m = (s: string): string => `\`${s}\``
/** Several pieces of working as one line: a = b = c. */
export const eq = (...xs: readonly string[]): string => m(xs.join(' = '))

/** Coefficients multiplied out: polynomials as lists, highest power first. */
export function times(a: readonly number[], b: readonly number[]): number[] {
  const out = Array.from({ length: a.length + b.length - 1 }, () => 0)
  a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y }))
  return out
}
/** Added, lined up from the constants. */
export function plus(a: readonly number[], b: readonly number[], k = 1): number[] {
  const n = Math.max(a.length, b.length), at = (xs: readonly number[], i: number) => xs[xs.length - n + i] ?? 0
  return Array.from({ length: n }, (_, i) => at(a, i) + k * at(b, i))
}
/** Distinct ways of writing two expressions. */
export const differ = (a: string, b: string): boolean => equal(parse(a), parse(b)) === false
export const signOf = (c: number): string => (c < 0 ? '−' : '+')
/** How to undo adding c on one side: "Take 5 from both sides", "Add 5 to both sides". */
export const undoAdd = (c: number | string, negative: boolean): string => (negative ? `Add ${typeof c === 'number' ? Math.abs(c) : m(c)} to both sides` : `Take ${typeof c === 'number' ? Math.abs(c) : m(c)} from both sides`)
