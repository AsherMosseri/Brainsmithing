// What a story frame is, and the small tools frames share. A frame is one
// situation in words with its numbers left open: the code picks numbers in the
// range that fits the situation, and the frame works out the answer, the
// reasons and the usual mistakes from them. docs/math-generators.md has the
// rules for writing one.

import type { Rng } from '../../../engine/rng.ts'
import { norm, type Dec } from '../../dec.ts'
import { fmul, frac, mixedParts, showFrac, showMixed, type Frac } from '../../frac.ts'
import { gcd, S } from '../build.ts'
import { m as mark, N, sum, term } from '../alg/write.ts'
import type { Tier } from '../types.ts'

type Nums = Record<string, number>
/** A frame's numbers, two different names, and `x`: a number that isn't needed, 0 when there's none (a frame with an x of its own has it as `more`). */
export type Told = Nums & { who: string; pal: string }

export interface Solved {
  value: Dec | Frac | number
  /** Shown with cents when it isn't a whole number of dollars. */
  money?: boolean
  /** Answered as a fraction or a mixed number rather than a decimal; a ratio stays a fraction even when it's more than 1. */
  frac?: true | 'ratio'
  /** Why this operation, then the arithmetic. The last line gives the answer. */
  steps: string[]
  slips: [Dec | Frac | number, string][]
  /** Answered with algebra in place of `value`: an expression, or an equation that starts with y =. */
  algebra?: { text: string; form: 'any' | 'slope-int' | 'wave'; letters: string }
  /** For those, what a slip gives, written out. */
  mistakes?: [string, string][]
  /** What it comes to before it's rounded, when the question asks for that. */
  raw?: Dec
}

export interface Extra {
  lo: number; hi: number; step: number
  text: (x: number, v: Told) => string
  /** What to call it where the working says it isn't needed: "minutes", or "the price". */
  spare?: string
}

export interface Frame {
  key: string
  tiers: readonly Tier[]
  /** Numbers for a tier, or null to draw again. */
  pick: (r: Rng, tier: Tier) => Nums | null
  /** One to three short sentences. */
  story: (v: Told) => string
  /** One question that says the form and the unit. */
  ask: (v: Told) => string
  solve: (v: Told) => Solved
  /** Tier 3 only: a sentence with a number that isn't needed, lo to hi times step. */
  extra?: Extra
  /** What kind of problem it is, in a skill whose lesson shows an example of each. */
  kind?: string
}

/** A frame. `tiers` is "12", "23" and so on. */
export function fr(
  key: string, tiers: string, pick: Frame['pick'], story: Frame['story'], ask: Frame['ask'], solve: Frame['solve'],
  extra?: [lo: number, hi: number, text: Extra['text'], step?: number, spare?: string],
): Frame {
  const f: Frame = { key, tiers: tiers.split('').map(Number) as Tier[], pick, story, ask, solve }
  return extra ? { ...f, extra: { lo: extra[0], hi: extra[1], text: extra[2], step: extra[3] ?? 1, ...(extra[4] ? { spare: extra[4] } : {}) } } : f
}
/** Frames that are one kind of problem. */
export const as = (kind: string, frames: readonly Frame[]): Frame[] => frames.map((f) => ({ ...f, kind }))
export const sol = (value: Solved['value'], steps: string[], slips: Solved['slips'] = []): Solved => ({ value, steps, slips })
/** Marked for the math display, where a big number has no commas. */
export const m = (s: string): string => mark(s.replace(/(\d),(?=\d{3})/g, '$1'))
/** Big numbers get their commas in the words, not in the math. */
const commas = (s: string): string => s.split('`').map((x, i) => (i % 2 ? x : x.replace(/(?<![\d.])\d{4,}/g, (n) => S(Number(n))))).join('`')
/** A frame whose answers are whole: commas in its big numbers, and only the slips that are whole, more than 0 and different. */
export const neat = (f: Frame): Frame => ({
  ...f, story: (v) => commas(f.story(v)), ask: (v) => commas(f.ask(v)),
  solve: (v) => {
    const s = f.solve(v), met = new Set([s.value])
    return { ...s, steps: s.steps.map(commas), slips: s.slips.filter(([x]) => Number.isInteger(x) && Number(x) > 0 && !met.has(x) && met.add(x)).map(([x, note]) => [x, commas(note)]) }
  },
})
/** An answer that is an expression in the given letters. */
export const expr = (text: string, letters: string, steps: string[], mistakes: [string, string][]): Solved => ({ value: 0, algebra: { text, form: 'any', letters }, steps, slips: [], mistakes })
/** An answer that is an equation: y = 3x + 40. */
export const model = (rate: number, start: number, steps: string[], mistakes: [string, string][]): Solved => ({ value: 0, algebra: { text: `y = ${sum([[rate, 'x'], [start, '']])}`, form: 'slope-int', letters: 'xy' }, steps, slips: [], mistakes })
/** An answer in dollars, from cents. */
export const cash = (cents: number, steps: string[], slips: [number, string][] = []): Solved =>
  ({ value: hundredths(cents), money: true, steps, slips: slips.map(([c, note]) => [frac(Math.round(c), 100), note]) })
/** An answer that is a fraction or a mixed number (or, for some numbers, whole). */
export const parts = (value: Frac, steps: string[], slips: Solved['slips'] = []): Solved => ({ value, frac: true, steps, slips })

/** An answer that is a ratio, written as a fraction. */
export const asRatio = (value: Frac, steps: string[], slips: Solved['slips']): Solved => ({ value, frac: 'ratio', steps, slips })

// ---------- numbers as printed ----------

const places = (n: number, s: number): Dec => {
  if (!Number.isInteger(n)) throw new Error(`${n} isn't whole`)
  return norm({ n: BigInt(n), s })
}
export const hundredths = (n: number): Dec => places(n, 2)
export const tenths = (n: number): Dec => places(n, 1)
/** Cents as dollars: "$12", "$4.50". */
export const usd = (cents: number): string => `$${cents % 100 ? S(hundredths(cents), 2) : S(cents / 100)}`
/** Tenths as a decimal: 35 is "3.5". */
export const t1 = (n: number): string => S(tenths(n))
const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve']
/** A small number that starts a sentence: "Four". */
export const Say = (n: number): string => { if (!WORDS[n]) throw new Error(`${n} has no word`); return WORDS[n] }
/** "a" or "an", as the number is said: an 8, an 11, an 18, an 80, an 840. */
export const an = (n: number): string => (/^(8|11$|18$|1[18]\d{3}$)/.test(String(n)) ? 'an' : 'a')
/** "1 mile", "3 miles". */
export const pl = (n: number, one: string, many = `${one}s`): string => `${S(n)} ${n === 1 ? one : many}`
/** A fraction, a mixed number or a whole number, whichever the value is. */
export const mx = (f: Frac): string => (f.p < f.q ? showFrac(f) : showMixed(f))
export const Q = (a: number, b = 1): Frac => frac(a, b)
/** The form a fraction answer needs, for the end of a question: nothing for a whole number. */
export const lowest = (f: Frac): string =>
  (f.q === 1n ? '' : mixedParts(f).whole === 0n ? ', as a fraction in lowest terms' : ', as a mixed number in lowest terms')
export const times = (f: Frac, n: number): Frac => fmul(f, frac(n))
/** By tier. */
export const at = <T,>(t: Tier, a: T, b: T, c: T): T => (t === 1 ? a : t === 2 ? b : c)
export { gcd, N, S, sum, term }
export type { Frac, Rng, Tier }
