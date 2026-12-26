// What the makers of polynomials, parabolas and rational expressions share:
// polynomials as lists of whole numbers, highest power first, with dividing,
// putting a number in, and the working for both; and planes with curves on them.

import { crossingsOf, piecesOf } from '../../../../diagram/plots.ts'
import type { Grid, Plot } from '../../../../diagram/types.ts'
import { br, plus, poly, sum, times } from '../../alg/write.ts'
import { frac, gcd, type Frac } from '../../build.ts'
import { feq } from '../../../frac.ts'
import type { R, Vals, Wrong } from '../geo/kit.ts'
import { m, N, neg, until, words } from '../parts.ts'

export type P = readonly number[]
/** "(x − 3)", "(2x + 1)". */
export const bin = (a: number, b: number): string => br(poly([a, b]))
/** The factor a root r gives: "(x − 3)", or "x" for 0. */
export const fac = (r: number): string => (r ? bin(1, -r) : 'x')
/** Factors from whole roots, the same one as a power: "(x + 1)(x − 2)^2". */
export function facs(roots: readonly number[]): string {
  const each = [...new Set(roots)].sort((a, b) => a - b).map((r) => [r, roots.filter((x) => x === r).length] as const)
  // x goes first, as it's usually written.
  return [...each.filter(([r]) => !r), ...each.filter(([r]) => r)].map(([r, n]) => `${fac(r)}${n > 1 ? `^${n}` : ''}`).join('')
}
/** The polynomial with these whole roots, times a number. */
export const fromRoots = (roots: readonly number[], a = 1): number[] => roots.reduce<number[]>((p, r) => times(p, [1, -r]), [a])
export const valueOf = (p: P, x: number): number => p.reduce((s, c) => s * x + c, 0)
/** Without the zeros in front. */
export const trim = (p: P): number[] => { const i = p.findIndex((c) => c); return i < 0 ? [0] : p.slice(i) }
export const most = (p: P): number => Math.max(...p.map(Math.abs))
export const deg = (p: P): number => p.length - 1

/** One round of long division: the term it finds, that times the divisor, and what's left. */
interface Round { term: number[]; back: number[]; left: number[] }
/** Long division, for a divisor whose first number goes into everything it has to. */
export function divide(a: P, d: P): { q: number[]; r: number[]; rounds: Round[] } {
  const rounds: Round[] = [], q = Array.from({ length: a.length - d.length + 1 }, () => 0)
  let left = trim(a)
  while (left.length >= d.length && left[0]) {
    const c = left[0] / d[0], up = left.length - d.length, term = [c, ...Array.from({ length: up }, () => 0)], back = times(term, d)
    if (!Number.isInteger(c)) throw new Error('doesn’t divide evenly')
    left = trim(plus(left, back, -1))
    q[q.length - 1 - up] = c
    rounds.push({ term, back, left })
  }
  return { q, r: left, rounds }
}
export const isZero = (p: P): boolean => p.every((c) => !c)
/** "x^2 + 3x − 1 + 5/(x − 2)": the remainder goes over the divisor, its sign in front. */
export function quotient(q: P, r: P, d: P): string {
  if (isZero(r)) return poly(q)
  const lead = trim(r), minus = lead[0] < 0, top = lead.map((c) => (minus ? -c : c)), over = `${top.length > 1 ? br(poly(top)) : top[0]}/${br(poly(d))}`
  return isZero(q) ? `${minus ? '−' : ''}${over}` : `${poly(q)} ${minus ? '−' : '+'} ${over}`
}
/** The working of a long division, three lines a round. */
export function divideSteps(a: P, d: P): string[] {
  const { q, r, rounds } = divide(a, d), D = br(poly(d))
  return [
    ...rounds.flatMap(({ term, back, left }, i) => {
      const from = i ? rounds[i - 1].left : trim(a)
      return [
        `${i ? 'Again, divide' : 'Divide'} the first terms: ${m(`${poly([from[0], ...from.slice(1).map(() => 0)])} ÷ ${d[0] === 1 ? poly([1, ...d.slice(1).map(() => 0)]) : br(poly([d[0], ...d.slice(1).map(() => 0)]))} = ${poly(term)}`)}.`,
        `Multiply back: ${m(`${poly(term)}${D} = ${poly(back)}`)}.`,
        `Take that away, and ${isZero(left) ? 'nothing' : m(poly(left))} is left.`,
      ]
    }),
    ...(isZero(r) ? [] : [`${m(poly(r))} has a lower power than ${m(poly(d))}, so stop. It’s the remainder, and it goes over ${m(poly(d))}.`]),
    `Put the parts together: ${m(quotient(q, r, d))}`,
  ]
}

/** The two rows under a polynomial's numbers in synthetic division by x − c. */
export function synthetic(a: P, c: number): { mid: number[]; low: number[] } {
  const low = [a[0]], mid: number[] = []
  for (const x of a.slice(1)) { mid.push(low.at(-1)! * c); low.push(x + mid.at(-1)!) }
  return { mid, low }
}
export const syntheticSteps = (a: P, c: number): string[] => {
  const { mid, low } = synthetic(a, c)
  return [`Bring down the first number, ${N(a[0])}.`, ...mid.map((x, i) => `${N(low[i])} × ${neg(c)} = ${N(x)}, and ${N(a[i + 1])} + ${neg(x)} = ${N(low[i + 1])}.`)]
}

/** A polynomial with a number put in: "2(3)^2 − 5(3) + 1". Everything multiplied is shown, zeros left out. */
export const putIn = (p: P, x: number): string => sum(p.map((c, i) => { const n = p.length - 1 - i, X = x > 0 && Math.abs(c) === 1 ? String(x) : `(${N(x)})`; return [c, n === 0 ? '' : n === 1 ? X : `${X}^${n}`] as const }))
/** A sum of numbers as it's worked out: "54 − 15 + 1". */
export const terms = (p: P, x: number): string => sum(p.map((c, i) => [c * x ** (p.length - 1 - i), ''] as const))

/** Solutions as the answer lists them: smallest first, each once. */
export function listed(xs: readonly (number | Frac)[]): string {
  const all = xs.map((x) => (typeof x === 'number' ? frac(x) : x)).filter((x, i, ys) => ys.findIndex((y) => feq(x, y)) === i)
  return all.sort((a, b) => Number(a.p) / Number(a.q) - Number(b.p) / Number(b.q)).map(N).join(', ')
}
/** "x = −2 or x = 3". */
export const either = (list: string, letter = 'x'): string => m(list.split(', ').map((x) => `${letter} = ${x}`).join(' or '))
export const divisors = (n: number): number[] => Array.from({ length: Math.abs(n) }, (_, i) => i + 1).filter((k) => n % k === 0)
/** From lo to hi, either sign. */
export const nz = (r: R, lo: number, hi: number): number => r.int(lo, hi) * (r.bool() ? 1 : -1)
export const distinct = (_: R, n: number, one: () => number): number[] => until(() => { const xs = Array.from({ length: n }, one); return new Set(xs).size === n ? xs : null })
export const numbersOf = (v: Vals, k: string): number[] => (v as unknown as Readonly<Record<string, readonly string[]>>)[k].map(Number)
export const textOf = (v: Vals, k: string): string => String((v as unknown as Readonly<Record<string, unknown>>)[k])
/** Ways to choose k of n, from the row of Pascal’s triangle. */
export const choose = (n: number, k: number): number => { let c = 1; if (k < 0 || k > n) return 0; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c }
/** Coefficients as a param. */
export const keep = (p: P): string[] => p.map(String)

// ---------- something went wrong ----------

/** A mistake someone made, as one of four things it could be. Exactly one is right. */
export interface Fault { text: string; /** Why it isn't that one here. */ why: string }
export const oneOf = (all: readonly Fault[], right: number, how: string): { right: { text: string; why: string }; wrong: { text: string; why: string }[] } =>
  ({ right: { text: all[right].text, why: how }, wrong: all.filter((_, i) => i !== right).map(({ text, why }) => ({ text, why })) })

// ---------- planes with curves ----------

/** A plane for curves, 5 squares each way, its squares worth `up` upward. */
export const plane = (plots: readonly Plot[], more: Partial<Grid> = {}, up = 1): Grid => ({ kind: 'grid', x: [-5, 5], y: [-5, 5], ...(up === 1 ? {} : { worth: [1, up] as [number, number] }), plots: [...plots], ...more })
/** A polynomial's graph, every turn of it on the grid, its squares worth as little as that takes. Null when it's too tall, or shows fewer than two grid points. */
export function fitted(p: P): Grid | null {
  for (const up of [1, 2, 5, 10, 20, 50]) {
    const plot: Plot = { f: 'poly', top: [...p], ...(up > 1 ? { over: up } : {}) }, g = plane([plot], {}, up)
    // All in one piece, leaving by the top and the bottom.
    const [one, ...more] = piecesOf(g, plot)
    if (one && !more.length && one.from !== 'left' && one.to !== 'right') return crossingsOf(g, plot).length > 1 ? g : null
  }
  return null
}
export const upright = (x: number): { a: [number, number]; b: [number, number]; dash: true } => ({ a: [x, 0], b: [x, 1], dash: true })
export const flat = (y: number): { a: [number, number]; b: [number, number]; dash: true } => ({ a: [0, y], b: [1, y], dash: true })
/** For a parabola: a square root's worth of width is never asked for, so a is one of these. */
export const WIDTHS = [[1, 1], [2, 1], [1, 2], [-1, 1], [-2, 1], [-1, 2]] as const

export { br, frac, gcd, m, N, neg, plus, poly, sum, times, until, words }
export type { Frac, Grid, Plot, R, Vals, Wrong }
