import type { Diagram } from '../../diagram/types.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Dec } from '../dec.ts'
import type { Frac } from '../frac.ts'
import type { MathAnswer } from '../math/alg/types.ts'

export type Tier = 1 | 2 | 3
export type Strand = 'A' | 'B' | 'C' | 'D' | 'E'

export type Answer =
  /** `cut`: the first `places` decimals of one that goes on, not rounded (4/11 as 0.3636). */
  /** `raw`: what it comes to before the rounding the prompt asks for, so that a digit too many, or rounding too soon, can be told from a wrong idea. */
  | { kind: 'num'; value: Dec; places: number; cut?: true; raw?: Dec }
  /** Typed as a fraction in lowest terms. */
  | { kind: 'frac'; value: Frac }
  /** Typed as a mixed number in lowest terms: a whole number, then a fraction less than 1. */
  | { kind: 'mixed'; value: Frac }
  | { kind: 'yesno'; value: boolean }
  /** Marked on the problem's picture: a number on a line, or a point on a grid, `value` across and `up`. */
  | { kind: 'spot'; value: Frac; up?: Frac }

/**
 * A number close enough: anything from `lo` to `hi` is right. `close` says so
 * before they answer, and why that much. `value` is what it really comes to,
 * exactly, or rounded to its places. The steps end at the trick's own estimate,
 * which is always inside.
 */
export interface NearAnswer { kind: 'near'; value: Dec; places: number; lo: Dec; hi: Dec; close: string; exact?: true }
/** A day of the week, from seven buttons: Sunday is 0. */
export interface DayAnswer { kind: 'day'; value: number }
/** A length of time in minutes, typed as hours and minutes: "4:35". */
export interface SpanAnswer { kind: 'span'; value: number }
/** What a mental-math trick can ask for. Math has only the first of these, and its own. */
export type MentalAnswer = Answer | NearAnswer | DayAnswer | SpanAnswer

/** Say or recall it, reveal the answer, then rate yourself (routines and lists on cards; no generator makes these). */
export interface SelfAnswer { kind: 'self'; text: string }

/** One of a question's choices: what's wrong with it, or for the right one, why it works. */
export interface Choice {
  text: string
  why: string
  /** The skill the mistake belongs to, when that isn't the one being asked about. */
  skill?: string
  /** A choice that's a picture: `text` is then only its name, "Graph A" or "Picture A". */
  graph?: Diagram
  /** The mistake's name in English's list (english/frames/kit.ts), for the check. None on the right choice. */
  fault?: string
}
/** Picked from several choices, already in the order shown. `text` is the right one, and the log keeps choices by their words. */
export interface ChoiceAnswer { kind: 'choice'; text: string; options: Choice[] }

/**
 * A vocabulary word, typed. `text` is the form the sentence takes. Its other
 * `forms`, and a small misspelling, count as the word; one `near` it in meaning
 * isn't scored; and `not` holds real words a letter away, which are wrong.
 */
export interface WordAnswer { kind: 'word'; text: string; forms: string[]; near: string[]; not: string[] }

/** A spelling word, heard and typed: every letter counts. `also` holds other standard spellings, and `say` the sentence it's said in. */
export interface SpellAnswer { kind: 'spell'; text: string; also: string[]; say: string }

/** What a served item can ask for: a generator's answer (math's can be algebra), a choice, a typed word, a spelling, or a card's self-rated one. */
export type ItemAnswer = MentalAnswer | MathAnswer | ChoiceAnswer | WordAnswer | SpellAnswer | SelfAnswer

/** One worked line, shown after a miss with the learner's own numbers. Algebra in it sits between backticks (math/alg/expr.ts). */
export interface Step {
  text: string
  /**
   * The running value after this line, when there is one. A line that works
   * out a separate part (a pair's sum, one place doubled) carries none.
   */
  value?: Dec
  /** The line only gives the answer its sign: it can be left out, but not done the wrong way. */
  sign?: true
  /**
   * The line multiplies the running value or takes a fraction of it (double
   * it, half of it). It can be left out, but not done the wrong way, and it
   * carries any earlier slip along with it.
   */
  scale?: true
  /** For a fraction answer: the value this line arrives at. The last one is the answer. */
  frac?: Frac
  /**
   * What working on without this line gives: dividing without the flip, a carry
   * lost, or an end written with a digit too few. For a number answer it's looked
   * at only when the running values say nothing (diagnose.ts).
   */
  slip?: Frac
}

export interface Problem {
  tech: string
  tier: Tier
  /** A decoy: the trick doesn't apply here, or another trick is clearly better. */
  decoy: boolean
  /** JSON-safe numbers the item was built from (decimals as strings). */
  params: Record<string, string | number | boolean | string[]>
  prompt: string
  /** The prompt with its algebra marked for the math display; without it, `prompt` is shown as it is. `prompt` is always plain text: it's what's logged and checked. */
  math?: string
  /** The picture that goes with the prompt (src/diagram). Its words are part of the question. */
  diagram?: Diagram
  /** Canonical arithmetic for the independent check, e.g. "50 − 43.27". */
  expr: string
  answer: MentalAnswer
  /** Item difficulty for the ability model (hand-set, re-fitted offline). */
  b: number
}

export interface Technique {
  id: string
  /** Generator version: bump whenever output for a fixed seed changes. */
  v: number
  strand: Strand
  title: string
  when: string
  prereqs: readonly string[]
  /** Soft time targets in seconds per tier (starting guesses). */
  softTime: readonly [number, number, number]
  /** What each tier asks, in plain words, for Stats ("3-digit additions with two carries"). */
  ranges: readonly [string, string, string]
  gen(r: Rng, tier: Tier): Problem
  decoy?(r: Rng, tier: Tier): Problem
  /** Whether the trick is the right tool for these numbers. */
  applies(p: Problem): boolean
  steps(p: Problem): Step[]
}
