// What a math skill's generator provides. The contract is written up in
// docs/math-generators.md; it reuses mental math's problems, answers and steps.
// A skill's title, strand, course and prerequisites come from the skill map
// (data/math/skills.json), never from here.

import type { Rng } from '../../engine/rng.ts'
import type { Frac } from '../frac.ts'
import type { Problem, Step, Tier } from '../mental/types.ts'

export type { Problem, Step, Tier }

/** A common mistake, worked out for one item: the answer it gives, and what to say about it. */
export interface Slip {
  value: Frac
  /** For a point marked on a grid: `value` is how far across, and this is how far up. */
  up?: Frac
  note: string
}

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
  gen(r: Rng, tier: Tier): Problem
  /** The worked solution, with the problem's own numbers. The last line gives the answer. */
  steps(p: Problem): Step[]
  /** Mistakes the code can recognize from the answer alone, likeliest first. */
  slips?(p: Problem): Slip[]
}
