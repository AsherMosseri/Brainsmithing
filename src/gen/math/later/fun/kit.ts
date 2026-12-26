// What the makers of functions, exponentials and logs share: functions as
// they're written and worked out, smooth graphs through grid points, and logs
// and powers of e to thirty places, so that no rounded answer rests on
// floating-point arithmetic.

import type { At, Grid, Plot, Run } from '../../../../diagram/types.ts'
import { frac, fromDec, scaled, type Dec, type Frac } from '../../build.ts'
import { poly } from '../../alg/write.ts'
import { rounded, settled, solveLine as lineSolved, type R } from '../geo/kit.ts'
import { m, N, neg } from '../parts.ts'

export type P = readonly number[]
/** A polynomial's value; highest power first. */
export const at = (p: P, x: number): number => p.reduce((s, c) => s * x + c, 0)
/** "2(3)^2 − 5(3) + 1": a rule with a number put in for its letter. */
export function putIn(p: P, x: number): string {
  const n = p.length - 1, bit = (c: number, k: number) => (k === 0 ? `${Math.abs(c)}` : `${Math.abs(c) === 1 ? neg(x) : `${Math.abs(c)}(${N(x)})`}${k > 1 ? `^${k}` : ''}`)
  return p.flatMap((c, i) => (c ? [[c, n - i] as const] : [])).map(([c, k], i) => `${i ? (c < 0 ? ' − ' : ' + ') : c < 0 ? '−' : ''}${bit(c, k)}`).join('') || '0'
}
export const fn = (name: string, p: P, letter = 'x'): string => m(`${name}(${letter}) = ${poly(p, letter)}`)
/** "5 − (−2)". */
export const less = (a: number | string, b: number): string => `${typeof a === 'number' ? N(a) : a} − ${neg(b)}`
/** "+ 3", "− 3", or nothing for 0: what comes after a term. */
export const and = (c: number): string => (c ? ` ${c < 0 ? '−' : '+'} ${Math.abs(c)}` : '')
/** "x − 3", "x + 2", "x". */
export const shift = (h: number, v = 'x'): string => `${v}${and(-h)}`
/** Solving ax + b = cx + d, one move a line, with an x that can be a fraction. */
export const solveLine = (a: number, b: number, c: number, d: number, x: number | Frac): string[] => lineSolved(a, b, c, d, x as number)
/** "7 − 5": a number with adding c undone. */
export const undone = (x: number, c: number): string => `${N(x)} ${c < 0 ? '+' : '−'} ${Math.abs(c)}`
export const some = <T,>(r: R, k: number, xs: readonly T[]): T[] => r.shuffle(xs).slice(0, k)
export const range = (lo: number, hi: number): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
/** A whole number to a whole power. */
export const pw = (b: number, n: number): number => b ** n
export const PLANE: Grid = { kind: 'grid', x: [-5, 5], y: [-5, 5] }
export const plane = (more: Partial<Grid>, box: Pick<Grid, 'x' | 'y'> = PLANE): Grid => ({ kind: 'grid', x: [...box.x], y: [...box.y], ...more })
export const plotted = (p: Plot, more: Partial<Grid> = {}): Grid => plane({ plots: [p], ...more })
export const smooth = (at: readonly At[], ends: Run['ends'] = ['dot', 'dot']): Run => ({ at: at.map(([x, y]): At => [x, y]), ends, smooth: true })
/** Whether a place is on the grid. */
export const seen = ([x, y]: At, g: Pick<Grid, 'x' | 'y'> = PLANE): boolean => x >= g.x[0] && x <= g.x[1] && y >= g.y[0] && y <= g.y[1]

// ---------- logs and powers of e ----------

const DEEP = 34, ONE = 10n ** BigInt(DEEP)
const big = (f: Frac): bigint => (f.p * ONE) / f.q
const asFrac = (x: bigint): Frac => frac(x, ONE)
/** 2·(t + t³/3 + t⁵/5 + …) is the natural log of (1 + t)/(1 − t). */
function near1(p: bigint, q: bigint): bigint {
  const t = ((p - q) * ONE) / (p + q), sq = (t * t) / ONE
  let term = t, out = 0n
  for (let k = 1n; term !== 0n; k += 2n) { out += term / k; term = (term * sq) / ONE }
  return 2n * out
}
const LN2 = near1(2n, 1n)
/** The natural log of a number more than 0, to thirty places. */
export function ln(f: Frac): Frac {
  if (f.p <= 0n) throw new RangeError('no log of that')
  let { p, q } = f, twos = 0n
  while (p > 2n * q) { q *= 2n; twos++ }
  while (q > p) { p *= 2n; twos-- }
  return asFrac(near1(p, q) + twos * LN2)
}
/** e to a power, to thirty places. */
export function exp(f: Frac): Frac {
  let x = big(f), halves = 0
  while (x > ONE / 4n || x < -ONE / 4n) { x /= 2n; halves++ }
  let term = ONE, out = ONE
  for (let k = 1n; term !== 0n; k++) { term = (term * x) / (ONE * k); out += term }
  for (; halves; halves--) out = (out * out) / ONE
  return asFrac(out)
}
const over = (a: Frac, b: Frac): Frac => frac(big(a), big(b))
/** log base b of x. */
export const logOf = (b: number | Frac, x: number | Frac): Frac => over(ln(typeof x === 'number' ? frac(x) : x), ln(typeof b === 'number' ? frac(b) : b))
export { over as div }

/** A value to round: what it is to eight places, how many are asked for, and it rounded, written out. Null when it's close to where rounding turns. */
export function toRound(f: Frac, places: number): { raw: Dec; places: number; shown: string } | null {
  return settled(f, f, places) ? { raw: rounded(f, 8), places, shown: fixed(rounded(f, places), places) } : null
}
/** A decimal with its zeros kept: "2.50". */
export function fixed(d: Dec, places: number): string {
  const n = d.n * 10n ** BigInt(places - d.s), t = `${n < 0n ? -n : n}`.padStart(places + 1, '0'), whole = t.slice(0, t.length - places).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${n < 0n ? '−' : ''}${whole}${places ? `.${t.slice(-places)}` : ''}`
}
/** A value to so many places, for a line of working. */
export const about = (f: Frac, places = 4): string => fixed(rounded(f, places), places)
export { frac, fromDec, rounded, scaled }
export type { At, Dec, Frac, Grid, Plot, Run }

export { grid, skill, type Ask, type R, type Vals, type Way, type Wrong } from '../geo/kit.ts'
export { choice, pt, signed, three } from '../kit.ts'
export { fadd, fdiv, fmul, fneg, fsub, feq, gcd, m, N, neg, poly, S, str, sum, term, until, words, type Problem, type Tier } from '../parts.ts'
export { plus, times } from '../../alg/write.ts'
export type { FullMaker } from '../../late.ts'
