// What the makers about sequences, complex numbers and matrices share. A skill
// is a few ways of asking, as in geometry (../geo/kit.ts).

import { skill as plain } from '../geo/kit.ts'
import { frac, gcd, m, N, sum, type Frac, type FullMaker, type Vals, type Way } from './parts.ts'

export * from './parts.ts'

/** Commas in the long numbers of a line, outside its algebra: that gets them when it's drawn. */
const commas = (s: string): string => s.split('`').map((t, i) => (i % 2 ? t : t.replace(/(?<![\d.])\d{4,}(?![\d.]*…)/g, (x) => x.replace(/\B(?=(\d{3})+$)/g, ',')))).join('`')
/** A skill, with commas in the long numbers of its questions, working and notes. */
export const skill = (id: string, when: string, idea: string, ways: readonly Way[]): FullMaker => plain(id, when, idea, ways.map((w): Way => ({
  ...w,
  make: (r, tier) => { const a = w.make(r, tier); return { ...a, q: commas(a.q) } },
  steps: (v, p) => w.steps(v, p).map(commas),
  ...(w.slips ? { slips: (v, p) => w.slips!(v, p).map(([x, note]) => [x, commas(note)]) } : {}),
})))

/** A number kept with a problem as text. */
export const word = (v: Vals, k: string): string => String((v as Readonly<Record<string, unknown>>)[k])
export const list = (v: Vals, k: string): number[] => word(v, k).split(' ').map(Number)
/** Numbers and text kept with a problem. A list of numbers is one piece of text. */
export const keep = (nums: Record<string, number>, more: Record<string, string | readonly number[]> = {}): Vals =>
  ({ ...nums, ...Object.fromEntries(Object.entries(more).map(([k, x]) => [k, typeof x === 'string' ? x : x.join(' ')])) }) as unknown as Vals
export const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => from + i)
export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
/** "3, 7, 11, …": the first terms of a sequence that goes on. */
export const goes = (xs: readonly (number | Frac)[]): string => `${xs.map(N).join(', ')}, …`
/** "3 + 7 + 11", with a minus for a negative term. */
export const plus = (xs: readonly (number | Frac)[]): string => xs.map((x, i) => { const t = N(x); return i ? (t.startsWith('−') ? ` − ${t.slice(1)}` : ` + ${t}`) : t }).join('')
/** Σ, from one number to another, in the notation. */
export const sigma = (v: string, from: number | string, to: number | string, of: string): string => `sum from ${v} = ${from} to ${to} of ${of}`
/** The terms that start at a and go up by d each time. */
export const steps = (a: number, d: number, n: number): number[] => range(n).map((i) => a + d * i)
/** The terms that start at a and are multiplied by p/q each time. */
export const grows = (a: number, p: number, q: number, n: number): Frac[] => range(n).map((i) => frac(BigInt(a) * BigInt(p) ** BigInt(i), BigInt(q) ** BigInt(i)))
export const whole = (f: Frac): boolean => f.q === 1n
/** A ratio p/q in lowest terms, not 1. */
export const lowest = (p: number, q: number): boolean => gcd(p, q) === 1 && p !== q
/** "6(2)^6", or "3^6" when it starts at 1: a start multiplied so many times. */
export const times = (a: number, b: number, e: number | string): string => (a === 1 ? `${b < 0 ? `(${N(b)})` : b}^${e}` : `${N(a)}(${N(b)})^${e}`)
export const power = (b: number, e: number): string => (b < 0 ? `(${N(b)})^${e}` : `${b}^${e}`)
/** "Take 5" or "Add 5": what undoes adding c. */
export const undo = (c: number): string => (c > 0 ? `Take ${c} from` : `Add ${-c} to`)
/** "4n − 3", marked. */
export const line = (a: number, b: number, v = 'n'): string => m(sum([[a, v], [b, '']]))
const NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth']
export const nth = (n: number): string => NTH[n] ?? `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`
