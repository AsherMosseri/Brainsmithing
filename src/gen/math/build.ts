// Helpers every strand's generators share: problems, worked lines, slips, and
// the numbers written the way the learner sees them.

import { add, dec, div, mul, norm, plain, show, sub, type Dec } from '../dec.ts'
import { feq, frac, fromDec, mixedParts, showFrac, showMixed, toDec, type Frac } from '../frac.ts'
import { until } from '../mental/build.ts'
import type { Diagram } from '../../diagram/types.ts'
import type { Rng } from '../../engine/rng.ts'
import { hasMath, parse, plainText, WORD_ANSWERS, write, type Markup } from './alg/expr.ts'
import type { MathForm } from './alg/types.ts'
import type { Mistake, Problem, Slip, Step, Tier } from './types.ts'

export { until }

/** Item difficulty per tier. Tier 2 is the standard problem Stats predicts (its b is the ability model's anchor). */
export const TIER_B = [-1.5, -0.5, 0.5] as const

type Value = Dec | Frac | number
const isFrac = (v: Dec | Frac): v is Frac => 'q' in v
/** Any value as an exact fraction. */
export const F = (v: Value): Frac => (typeof v === 'number' ? frac(v) : isFrac(v) ? v : fromDec(v))
export const D = (v: Value): Dec => (typeof v === 'number' ? dec(v) : isFrac(v) ? toDec(v) : v)

type Params = Problem['params']
/** A prompt with algebra in backticks is kept both ways: marked up for the display, and as plain text. */
const problem = (tech: string, tier: Tier, params: Params, prompt: Markup, answer: Problem['answer']): Problem =>
  ({ tech, tier, decoy: false, params, prompt: plainText(prompt), ...(hasMath(prompt) ? { math: prompt } : {}), expr: '', answer, b: TIER_B[tier - 1] })

/** Answered with a whole number or a decimal. */
export const num = (id: string, tier: Tier, params: Params, prompt: string, value: Value): Problem => {
  const v = norm(D(value))
  return problem(id, tier, params, prompt, { kind: 'num', value: v, places: v.s })
}
/** Answered with a decimal that goes on, cut off (not rounded) after `places` places; the prompt says so. */
export const cutNum = (id: string, tier: Tier, params: Params, prompt: string, value: Dec, places: number): Problem =>
  problem(id, tier, params, prompt, { kind: 'num', value: norm(value), places, cut: true })
/** Answered with a fraction in lowest terms; never a whole number. */
export const fraction = (id: string, tier: Tier, params: Params, prompt: string, value: Frac): Problem => problem(id, tier, params, prompt, { kind: 'frac', value })
/** Answered with a mixed number in lowest terms. */
export const mixed = (id: string, tier: Tier, params: Params, prompt: string, value: Frac): Problem => problem(id, tier, params, prompt, { kind: 'mixed', value })
/** Marked on the picture: a number on its line, or a point on its grid. */
export const spot = (id: string, tier: Tier, params: Params, prompt: string, x: Value, y?: Value): Problem =>
  problem(id, tier, params, prompt, { kind: 'spot', value: F(x), ...(y === undefined ? {} : { up: F(y) }) })
/** The same problem, with its picture. */
export const drawn = (p: Problem, diagram: Diagram): Problem => ({ ...p, diagram })
export const yesNo = (id: string, tier: Tier, params: Params, prompt: string, value: boolean): Problem => problem(id, tier, params, prompt, { kind: 'yesno', value })

/** Answered with algebra, in the form given: `text` is the answer in the notation. */
export const algebra = (id: string, tier: Tier, params: Params, prompt: Markup, text: string, form: MathForm, letters = 'x'): Problem =>
  problem(id, tier, params, prompt, { kind: 'math', text: WORD_ANSWERS.has(text) ? text : write(parse(text)), form, letters })

/** A choice before it has its place: a graph or a phrase, and what to say about it. */
export interface Option { graph?: Diagram; text?: string; why: string }
/**
 * Picked from four: the right one first, then the wrong ones, each with what's
 * wrong with it. They're shuffled here, and graphs are named A to D in the
 * order shown, or Picture A to D where `called` says so: a pattern to fold isn't a graph. Only for the first and last tiers: a check needs answers a guess won't get.
 */
export function pick(r: Rng, id: string, tier: Tier, params: Params, prompt: Markup, right: Option, wrong: readonly Option[], called = 'Graph'): Problem {
  const options = r.shuffle([right, ...wrong]).map((o, i) => ({ ...o, text: o.text ?? `${called} ${'ABCD'[i]}`, right: o === right }))
  return problem(id, tier, params, prompt, { kind: 'choice', text: options.find((o) => o.right)!.text, options: options.map(({ text, why, graph }) => ({ text, why, ...(graph ? { graph } : {}) })) })
}
/** Two figures of a number, down or up: 10,512,000 is from 10,000,000 to 11,000,000. */
const two = (x: number, up: boolean): number => { const k = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return (up ? Math.ceil(x / k) : Math.floor(x / k)) * k }
/** An estimate: anything within 3 times the figure either way is right, as on the Games page's rough guesses. Whole numbers of 3 or more. */
export const nearly = (id: string, tier: Tier, params: Params, prompt: string, value: number): Problem =>
  problem(id, tier, params, prompt, { kind: 'near', value: dec(value), places: 0, lo: dec(two(value / 3, false)), hi: dec(two(value * 3, true)), close: 'Anything within 3 times either way counts.', ...(params.exact ? { exact: true as const } : {}) })
/** The answer's exact value. A yes/no, an algebra answer, a choice, an estimate and a point on a grid have none. */
export const valueOf = (p: Problem): Frac | null =>
  p.answer.kind === 'yesno' || p.answer.kind === 'near' || p.answer.kind === 'math' || p.answer.kind === 'choice' || (p.answer.kind === 'spot' && p.answer.up) ? null : p.answer.kind === 'num' ? fromDec(p.answer.value) : p.answer.value

// ---------- params ----------

export const n = (p: Problem, k: string): number => {
  const v = p.params[k]
  if (typeof v !== 'number') throw new Error(`${p.tech}: param ${k} is not a number`)
  return v
}
export const str = (p: Problem, k: string): string => {
  const v = p.params[k]
  if (typeof v !== 'string') throw new Error(`${p.tech}: param ${k} is not text`)
  return v
}
/** A decimal kept in params as text. */
export const d = (p: Problem, k: string): Dec => dec(str(p, k))
export const list = (p: Problem, k: string): string[] => {
  const v = p.params[k]
  if (!Array.isArray(v)) throw new Error(`${p.tech}: param ${k} is not a list`)
  return v
}

// ---------- lines and slips ----------

/** A worked line on the way. */
export const say = (text: string): Step => ({ text })
/** The last line: the one that gives the answer. */
export const end = (text: string, p: Problem): Step =>
  p.answer.kind === 'num' ? { text, value: p.answer.value } : p.answer.kind === 'yesno' || p.answer.kind === 'math' || p.answer.kind === 'choice' || p.answer.kind === 'spot' || p.answer.kind === 'near' ? { text } : { text, frac: p.answer.value }
export const slip = (value: Value, note: string): Slip => ({ value: F(value), note })
/** A mistake whose answer is algebra. */
export const mistake = (text: string, note: string): Mistake => ({ text, note })

// ---------- numbers as shown ----------

/** "1,234", "−5", "0.75". */
export const S = (v: Dec | number, places?: number): string => show(typeof v === 'number' ? dec(v) : v, places)
/** As a param. */
export const P = (v: Dec): string => plain(v)
/** A fraction exactly as given, not simplified: "6/8". */
export const fr = (a: number, b: number): string => `${S(a)}/${S(b)}`
export { showFrac, showMixed }
/** A number inside an expression: negatives go in brackets, except at the start. */
export const inside = (text: string): string => (text.startsWith('−') ? `(${text})` : text)

// ---------- whole numbers ----------

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b
export const digits = (x: number): number[] => String(x).split('').map(Number)
export const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'] as const
/** The primes that multiply to n, smallest first. */
export function primes(x: number): number[] {
  const out: number[] = []
  for (let k = 2; k * k <= x; k++) while (x % k === 0) { out.push(k); x /= k }
  if (x > 1) out.push(x)
  return out
}
export const isPrime = (x: number): boolean => x > 1 && primes(x).length === 1

/** "a, b and c". */
export const words = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

// ---------- decimals ----------

export const dadd = add, dsub = sub, dmul = mul, ddiv = div
/** A whole number of tenths, hundredths and so on: scaled(275, 2) is 2.75. */
export const scaled = (x: number, places: number): Dec => norm({ n: BigInt(x), s: places })
/** Times ten to a power (which may be negative). */
export const shift = (v: Dec, by: number): Dec => norm(by >= 0 ? { n: v.n * 10n ** BigInt(by), s: v.s } : { n: v.n, s: v.s - by })

// ---------- fractions ----------

/** A fraction in lowest terms, less than 1, with a bottom from lo to hi. */
export const proper = (r: { int(lo: number, hi: number): number }, lo: number, hi: number): [number, number] =>
  until(() => { const b = r.int(lo, hi), a = r.int(1, b - 1); return gcd(a, b) === 1 ? [a, b] : null })

/** " = 3/4", when a/b isn't in lowest terms yet; else nothing. */
export const reduced = (a: number, b: number): string => { const f = frac(a, b); return f.q === BigInt(b) ? '' : ` = ${showFrac(f)}` }
/** The line that simplifies a/b, or null when it's in lowest terms already. */
export function simplifyLine(a: number, b: number): string | null {
  const g = gcd(a, b)
  return g === 1 ? null : `Both divide by ${g}: ${fr(a, b)} = ${showFrac(frac(a, b))}`
}
/** Lines that end at an answer worked out as a/b, simplifying it when needed. */
export function endFraction(text: string, a: number, b: number, p: Problem): Step[] {
  const more = simplifyLine(a, b)
  return more === null ? [end(text, p)] : [say(text), end(more, p)]
}
export const isWhole = (f: Frac): boolean => mixedParts(f).part.p === 0n
export { feq, frac, fromDec, toDec }
export type { Dec, Frac }
