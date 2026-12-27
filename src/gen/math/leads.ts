// Which of a skill's plainest problems can be the example beside its words.
// One that anyone does in their head shows the words doing nothing: 3 × 5 for
// the times tables, 10% of 100 for percents. Those are still asked, and the
// first example is never one of them. A generator with a `leads` of its own
// keeps it, and a skill in neither place can start with any (docs/decisions.md,
// 495).

import type { Problem, Tier } from './types.ts'

interface Vals {
  ask: string; kind: string; op: string; way: string; rep: string; frame: string
  a: number; b: number; c: number; d: number; k: number; p: number; q: number; t: number; x: number
  w: number; step: number; at: number; i: number; none: number; known: number; whole: number; gone: number
}
const list = (p: Problem, k = 'xs') => p.params[k] as unknown as string[]
const nums = (p: Problem) => list(p).map(Number)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const prime = (n: number) => n > 1 && Array.from({ length: n - 2 }, (_, i) => i + 2).every((k) => n % k !== 0)
/** Its tops and bottoms, from a fraction kept as [text, top, bottom]. */
const tops = (p: Problem) => [Number(list(p, 'x')[1]), Number(list(p, 'y')[1])]
/** Halfway between two lines of the scale, so the scale has to be read. */
const between = (v: Vals, p: Problem, i: number) => nums(p)[i] % v.step !== 0

const LEADS: Readonly<Record<string, (v: Vals, p: Problem) => boolean>> = {
  // Whole numbers.
  'ma.s1.04': (v) => Math.min(v.a, v.b) >= 6,
  'ma.s1.09': (v) => (v.ask === 'count' ? v.x >= 12 && !prime(v.x) : !prime(v.x + 1) && !prime(v.x + 2)),
  'ma.s1.11': (v) => v.x >= 60,
  'ma.s1.12': (v, p) => { const [a, b] = nums(p), g = gcd(a, b); return g < Math.min(a, b) && g >= (v.ask === 'lcm' ? 2 : 4) },
  'ma.s1.14': (v) => v.k >= 6 && v.k !== 10 && v.a % v.k !== 0,
  // Fractions, decimals and percents.
  'ma.s2.03': (v) => { const g = gcd(v.a, v.b); return g >= 4 && g < v.a },
  'ma.s2.04': (v) => v.a === v.c && v.a > 1,
  'ma.s2.06': (v, p) => { const [a, b] = nums(p); return gcd(v.op === '+' ? a + b : a - b, v.b) > 1 },
  'ma.s2.07': (v) => Math.max(v.b, v.d) >= 8,
  'ma.s2.09': (_, p) => tops(p).every((n) => n > 1),
  'ma.s2.11': (_, p) => tops(p).every((n) => n > 1),
  'ma.s2.14': (v, p) => { const [a, b] = ['x', 'y'].map((k) => Math.round(Number(p.params[k]) * 10) % 10); return v.op === '+' ? a + b >= 10 : a < b },
  'ma.s2.17': (v) => v.b >= 20,
  'ma.s2.19': (v) => ![10, 50, 100].includes(v.q) && v.whole % 100 !== 0,
  // Puzzles by the pack have a total to work out before the percent.
  'ma.s2.20': (v) => ![10, 50, 100].includes(v.p) && v.frame !== 'sixgames',
  'ma.s2.22': (v) => v.w === 0 && v.rep !== '3' && v.rep !== '6',
  'ma.s3.04': (v) => v.known / v.b >= 4,
  // Below zero, powers and letters.
  'ma.s4.08': (v) => v.kind === 'root' && v.k >= 6,
  'ma.s5.07': (v) => (v.kind === 'sub' ? v.x < v.a : v.kind === 'mul' && v.a >= 6 && v.x >= 6) && v.a !== 10 && v.x !== 10,
  'ma.s5.08': (v) => v.a >= 4 && v.x >= 6,
  // Small enough to multiply out, and not the idea's own 2^5.
  'ma.s6.01': (v) => v.k >= 4 && v.b ** v.k <= 130 && !(v.b === 2 && v.k === 5),
  'ma.s6.08': (v) => v.t > 1 || (v.kind === 'value' && v.q > 2),
  'ma.s7.08': (v) => v.b !== 0,
  // Functions, lines, roots and matrices.
  'ma.s8.09': (v) => v.way === 'perpendicular',
  'ma.s14.08': (v) => !v.none,
  'ma.s16.08': (_, p) => !/(^|[ /])0([ /]|$)/.test(String(p.params.a)),
  // Data.
  'ma.s22.01': (v, p) => between(v, p, v.i),
  // The easiest ones never ask for the mean, and the middle one as written is never the median.
  'ma.s22.02': (v) => v.ask === 'median',
  'ma.s22.03': (v, p) => between(v, p, v.at),
  'ma.s22.04': (v) => v.i === 1 || v.i === 3,
}

/** Skills whose easiest problems never need the idea: the tier the example comes from instead, and which of those. Adding or taking away mixed numbers at tier 1 never carries or borrows. One bottom that goes into the other keeps the working short. */
const HARDER: Readonly<Record<string, readonly [tier: Tier, fits: (v: Vals) => boolean]>> = {
  'ma.s2.08': [2, (v) => {
    const m = Math.max(v.b, v.d), [a, c] = [v.a * m / v.b, v.c * m / v.d]
    return v.op === '+' && m <= 12 && m % Math.min(v.b, v.d) === 0 && a + c > m && gcd(a + c - m, m) === 1
  }],
}

/** The tier a skill's first example is drawn from, where it isn't the one that was asked for. */
export const leadTier = (id: string): Tier | undefined => HARDER[id]?.[0]
/** The ids it speaks for. */
export const LED: readonly string[] = Object.keys(LEADS)
/** Whether a problem can be the first example, by its skill's generator or by the list here. */
export function canLead(g: { id: string; leads?(p: Problem): boolean }, p: Problem): boolean {
  const v = p.params as unknown as Vals, hard = HARDER[g.id]
  return (g.leads?.(p) ?? true) && (LEADS[g.id]?.(v, p) ?? true) && (!hard || (p.tier === hard[0] && hard[1](v)))
}
