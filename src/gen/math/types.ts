// What a math skill's generator provides. The contract is written up in
// docs/math-generators.md; it reuses mental math's problems, answers and steps.
// A skill's title, strand, course and prerequisites come from the skill map
// (data/math/skills.json), never from here.

import type { Rng } from '../../engine/rng.ts'
import type { Frac } from '../frac.ts'
import type { Answer, ChoiceAnswer, NearAnswer, Problem as Item, Step, Tier } from '../mental/types.ts'
import type { MathAnswer } from './alg/types.ts'

export type { Step, Tier }
/** A math problem: mental math's shape, with algebra and a choice of four as two more kinds of answer, and a number close enough for an estimate. */
export interface Problem extends Omit<Item, 'answer'> { answer: Answer | MathAnswer | ChoiceAnswer | NearAnswer }

/** A common mistake, worked out for one item: the answer it gives, and what to say about it. */
export interface Slip {
  value: Frac
  /** For a point marked on a grid: `value` is how far across, and this is how far up. */
  up?: Frac
  note: string
}
/** The same for an algebra answer: what the mistake gives, in the notation answers are typed in. */
export interface Mistake {
  text: string
  note: string
}

export type Kinds = readonly [readonly string[], readonly string[], readonly string[]]

export interface MathGenerator {
  /** The skill it makes problems for: "ma.s2.07". */
  id: string
  /** Bump whenever the output for a fixed seed changes. */
  v: number
  /** One sentence: what the skill is for. */
  when: string
  /** How it works, in at most 65 words, shown above the worked example. */
  idea: string
  /** Seconds a problem takes someone who knows the skill, per tier. */
  softTime: readonly [number, number, number]
  /** Its problems come from a file that loads with a session (late.ts, story.ts): until then there's nothing to make one with. */
  late?: true
  /** Its kinds of problem, by name, each at the tier it first turns up. The first one is what the explanation shows, and every other gets a worked example of its own before it's asked (subjects/math/lesson.ts). Without this, a lesson has two examples from tier 1. */
  kinds?: Kinds
  /** Which kind a problem is. */
  kindOf?(p: Problem): string
  /** The same for two problems that differ only in letters or in how they're drawn, so one isn't asked right after the other. */
  alike?(p: Problem): string | null
  /** Whether every problem of its kind has the same answer. */
  tells?(p: Problem): boolean
  /** Whether it can be the worked example beside the lesson's words: false for one that doesn't need the idea. Left out, any can. */
  leads?(p: Problem): boolean
  gen(r: Rng, tier: Tier): Problem
  /** The worked solution, with the problem's own numbers. The last line gives the answer. */
  steps(p: Problem): Step[]
  /** Mistakes the code can recognize from the answer alone, likeliest first. */
  slips?(p: Problem): Slip[]
  /** The same, for the problems answered with algebra. */
  mistakes?(p: Problem): Mistake[]
}
