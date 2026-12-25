// What the makers about data and chance share: ways to write a probability and
// the working that leads to it, and counting. A skill is a few ways of asking,
// as in geometry (../geo/kit.ts).

import { cmp } from '../../../dec.ts'
import { frac, rounded, S, scaled, settledAt, type Dec, type Frac, type R } from './parts.ts'

export * from './parts.ts'

/** What a probability is asked for in. */
export const LOWEST = ', as a fraction in lowest terms?'
/** "6/56 = 3/28", or "3/7" when that's lowest already. */
export const cut = (a: number, b: number): string => { const f = frac(a, b), low = `${S(Number(f.p))}/${S(Number(f.q))}`; return f.q === 1n ? `${S(a)}/${S(b)} = ${S(Number(f.p))}` : f.q === BigInt(b) ? low : `${S(a)}/${S(b)} = ${low}` }
/** The same with nothing said twice, for the middle of a line: "3/28". */
export const low = (a: number, b: number): string => { const f = frac(a, b); return f.q === 1n ? S(Number(f.p)) : `${S(Number(f.p))}/${S(Number(f.q))}` }
/** A chance that isn't 0 or 1. */
export const some = (a: number, b: number): boolean => a > 0 && a < b
/** A whole number of hundredths as a decimal: 35 is "0.35". */
export const h = (n: number, places = 2): string => S(scaled(n, places))
/** "3 red marbles", "1 red marble". */
export const pl = (n: number, one: string, many = `${one}s`): string => `${S(n)} ${n === 1 ? one : many}`
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
/** A small number in words. */
export const wd = (n: number): string => WORDS[n] ?? S(n)
export const Cap = (s: string): string => s[0].toUpperCase() + s.slice(1)
/** "3 red, 4 blue and 5 green". */
export const mix = (xs: readonly (readonly [number, string])[]): string => { const t = xs.map(([n, c]) => `${n} ${c}`); return t.length < 2 ? t.join('') : `${t.slice(0, -1).join(', ')} and ${t.at(-1)}` }

/** "one head", "two heads", "no tails": a side of a coin is one head, however many flips land on heads. */
export const faces = (n: number, side: string): string => (n === 0 ? `no ${side}` : n === 1 ? `one ${side.slice(0, -1)}` : `${wd(n)} ${side}`)
/** "at least one of the three rolls is" and so on need a plural now and then: "a 6" is "6s", "a 5 or a 6" is "5s or 6s". */
export const plural = (what: string): string => what.replace(/\ban? (\d+)/g, '$1s').replace(/^a number /, 'numbers ')

export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))
/** Ways to put k of n in order. */
export const orders = (n: number, k: number): number => Array.from({ length: k }, (_, i) => n - i).reduce((a, b) => a * b, 1)
/** Ways to choose k of n. */
export const choose = (n: number, k: number): number => (k < 0 || k > n ? 0 : orders(n, k) / factorial(k))
/** "8 × 7 × 6": k numbers down from n. */
export const down = (n: number, k: number): string => Array.from({ length: k }, (_, i) => n - i).join(' × ')
/** Choosing written out: "(8 × 7 × 6) ÷ (3 × 2 × 1) = 336 ÷ 6 = 56". */
export const chooseLine = (n: number, k: number): string => (k === 1 ? `${n}` : `(${down(n, k)}) ÷ (${down(k, k)}) = ${S(orders(n, k))} ÷ ${factorial(k)} = ${S(choose(n, k))}`)
/** "1/2 × 1/2 × 1/2": something times itself. */
export const again = (x: string, n: number): string => Array.from({ length: n }, () => x).join(' × ')
export const range = (n: number, from = 0): number[] => Array.from({ length: n }, (_, i) => from + i)
export const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
/** Different numbers from lo to hi, smallest first. */
export const someOf = (r: R, k: number, lo: number, hi: number): number[] => r.shuffle(range(hi - lo + 1, lo)).slice(0, k).sort((a, b) => a - b)
/** A chance as a percent, rounded to a whole one, with what it is before that; null when it's close to where rounding turns, or so small or large that it says little. */
export function wholePercent(f: Frac): { raw: Dec; places: 0; shown: string } | null {
  const p = frac(f.p * 100n, f.q), raw = rounded(p, 4)
  return !settledAt(p) || cmp(raw, scaled(2, 0)) < 0 || cmp(raw, scaled(98, 0)) > 0 ? null : { raw, places: 0, shown: S(rounded(p, 0)) }
}
