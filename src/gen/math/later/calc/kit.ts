// What the makers of calculus share: limits, derivatives and integrals as
// they're written, polynomials as lists of numbers with their derivatives and
// antiderivatives, graphs in straight pieces with holes and jumps, and lines of
// working with a mistake to find. Skills are lists of ways of asking, as in
// geometry (../geo/kit.ts).

import { picture, smallWidth, TALL } from '../../../../diagram/draw.ts'
import type { End, Run } from '../../../../diagram/types.ts'
import { and, at, frac, gcd, m, N, neg, poly, pt, seen, sum, until, type At, type Frac, type Grid, type P, type R, type Vals, type Wrong } from '../fun/kit.ts'

export * from '../fun/kit.ts'
export type { Option } from '../../build.ts'
export { surd } from '../geo/kit.ts'

// ---------- as written ----------

/** In parentheses when it's more than one term. */
export function held(s: string): string {
  let deep = 0
  for (let i = 0; i < s.length; i++) { if (s[i] === '(') deep++; else if (s[i] === ')') deep--; else if (!deep && (s[i] === '+' || s[i] === '−')) return `(${s})` }
  return s
}
export type Side = 'left' | 'right'
/** "limit as x goes to 3 of (x + 1)". */
export const lim = (to: string | number, body: string, side?: Side, v = 'x'): string => `limit ${side ? `from the ${side} ` : ''}as ${v} goes to ${typeof to === 'number' ? N(to) : to} of ${held(body)}`
/** "integral from 1 to 3 of (2x) dx". */
export const integral = (body: string, a: string | number, b: string | number, v = 'x'): string => `integral from ${typeof a === 'number' ? N(a) : a} to ${typeof b === 'number' ? N(b) : b} of (${body}) d${v}`
export const anti = (body: string, v = 'x'): string => `integral of (${body}) d${v}`
export const ddx = (body: string): string => `d/dx (${body})`
export const eq = (...xs: readonly (string | number)[]): string => m(xs.map((x) => (typeof x === 'number' ? N(x) : x)).join(' = '))
export const xIs = (x: number | Frac, v = 'x'): string => m(`${v} = ${N(x)}`)
export const Say = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

// ---------- answers ----------

/** A limit: a number, a fraction, one without end, or none. */
export const LIMIT = (v: number | Frac | 'infinity' | '−infinity' | 'does not exist' | string) => ({ text: typeof v === 'string' ? v : N(v), form: 'limit', letters: 'x' }) as const
export const RULE = (text: string, letters = 'x') => ({ text, form: 'rule', letters }) as const
export const ANTI = (text: string, letters = 'xC') => ({ text: `${text} + C`, form: 'antiderivative', letters }) as const
export const NONE = 'does not exist', UP = 'infinity', DOWN = '−infinity'

// ---------- polynomials ----------

/** The derivative of a polynomial, highest power first. */
export const slopeOf = (p: P): number[] => (p.length < 2 ? [0] : p.slice(0, -1).map((c, i) => c * (p.length - 1 - i)))
/** An antiderivative, its numbers as fractions, with nothing added on. */
export const areaOf = (p: P): Frac[] => [...p.map((c, i) => frac(c, p.length - i)), frac(0)]
export const fpoly = (p: readonly Frac[], v = 'x'): string => poly(p, v)
export const fat = (p: readonly Frac[], x: number): Frac => p.reduce((s, c) => frac(s.p * BigInt(x) * c.q + c.p * s.q, s.q * c.q), frac(0))
/** Whole roots multiplied out, times a number. */
export const fromRoots = (roots: readonly number[], a = 1): number[] => roots.reduce<number[]>((p, r) => { const out = [...p, 0]; p.forEach((c, i) => { out[i + 1] -= c * r }); return out }, [a])
/** "x − 3", or "x" for 0. */
export const less1 = (r: number, v = 'x'): string => `${v}${and(-r)}`
/** "(x − 3)", or "x" for 0. */
export const fac = (r: number): string => (r ? `(${less1(r)})` : 'x')
/** The factors that roots give, times a number, x alone first: "−4x(x + 2)", "3(x + 1)^2". */
export const factored = (k: number, roots: readonly number[]): string => { const u = [...new Set(roots)].sort((x, y) => Number(!!x) - Number(!!y)); return `${k === 1 ? '' : k === -1 ? '−' : N(k)}${u.map((x) => { const n = roots.filter((y) => y === x).length; return `${fac(x)}${n > 1 ? `^${n}` : ''}` }).join('')}` }
/** A polynomial with a number put in, everything multiplied shown: "2(3)^2 − 5(3) + 1", "3^2 + 1". */
export const put = (p: P, x: number): string => sum(p.map((c, i) => { const n = p.length - 1 - i, X = x > 0 && Math.abs(c) === 1 ? String(x) : `(${N(x)})`; return [c, n === 0 ? '' : n === 1 ? X : `${X}^${n}`] as const }))
/** The same with each term worked out: "18 − 15 + 1". */
export const worked = (p: P, x: number): string => sum(p.map((c, i) => [c * x ** (p.length - 1 - i), ''] as const))
export const value = (p: P, x: number): string => { const a = put(p, x), b = worked(p, x), v = N(at(p, x)); return [a, ...(b === a || b === v ? [] : [b]), ...(a === v ? [] : [v])].join(' = ') }
/** A number put in x − b: "3 + 5 = 8", or "3" when it's x alone. */
export const lessAt = (x: number, b: number): string => (b ? `${N(x)}${and(-b)} = ${N(x - b)}` : N(x))
/** What a rule with fractions in it comes to at a number, one term at a time: "At 1: −1/3 − 1 + 5 = 11/3." */
export const atEnd = (p: readonly Frac[], x: number): string => { const terms = sum(p.map((c, i) => [frac(c.p * BigInt(x) ** BigInt(p.length - 1 - i), c.q), ''] as const)), v = N(fat(p, x)); return terms === v ? `At ${N(x)} it’s ${m(v)}.` : `At ${N(x)}: ${m(`${terms} = ${v}`)}.` }
export const nz = (r: R, lo: number, hi: number, minus = 0.5): number => r.int(lo, hi) * (r.bool(minus) ? -1 : 1)
export const keep = (p: readonly (number | string)[]): string[] => p.map(String)
export const nums = (v: Vals, k: string): number[] => (v as unknown as Readonly<Record<string, readonly string[]>>)[k].map(Number)
export const txt = (v: Vals, k: string): string => String((v as unknown as Readonly<Record<string, unknown>>)[k])
/** Names and lists beside a problem's numbers. */
export const V = (o: Record<string, unknown>): Record<string, number> => o as Record<string, number>
export const fractionText = (a: number, b: number): string => N(frac(a, b))
/** "12/8 = 3/2", or "3/2" when nothing's left to do. */
export const over = (a: number, b: number): string => { const v = N(frac(a, b)); return v === `${N(a)}/${b}` || b === 1 ? v : `${N(a)}/${neg(b)} = ${v}` }
export const texts = (xs: readonly (readonly [string, string])[]) => xs.map(([text, why]) => ({ text, why }))
export const wrongs = (...xs: (Wrong | false | null | 0)[]): Wrong[] => xs.filter((x): x is Wrong => !!x)

// ---------- graphs in pieces ----------

const FLAT: readonly (readonly [number, number])[] = [[0, 2], [1, 1], [-1, 1], [2, 1], [-2, 1], [1, 2], [-1, 2]]
/** A straight piece that ends at a place on one side of it, coming from past the grid's edge. */
export function leg(r: R, [c, y]: At, side: Side, end: End, steep = FLAT): Run {
  return until(() => { const [p, q] = r.pick(steep), way = side === 'left' ? -1 : 1, far: At = [c + way * q, y + way * p]; return Math.max(...far.map(Math.abs)) < 5 ? (side === 'left' ? { at: [far, [c, y]], ends: ['on', end] } : { at: [[c, y], far], ends: [end, 'on'] }) : null })
}
/** Two pieces that come to the same place, or to two heights, at one x. */
export const twoLegs = (r: R, c: number, left: number, right: number, ends: [End, End]): Run[] => [leg(r, [c, left], 'left', ends[0]), leg(r, [c, right], 'right', ends[1])]
/** Whether every label on a small picture to pick from has room. */
export const roomy = (g: Grid): boolean => !picture(g, TALL, smallWidth(g)).crowded.length

// ---------- working with a mistake in it ----------

/** Lines of someone's working, numbered, for a question about the first one that's wrong. */
export const numbered = (lead: string, lines: readonly string[]): string => `${lead} ${lines.map((x, i) => `(${i + 1}) ${x}`).join(' ')} Which line has the first mistake?`

export { and, at, frac, gcd, m, N, neg, poly, pt, seen, sum }
export type { At, Frac, Grid, P, R, Run, Vals, Wrong }
