// Any slot, whichever subject it's from, as a concrete item; and checking
// answers. The runner and the session screen go through here, so neither
// special-cases a subject beyond what an item carries.

import type { Derived } from '../engine/fold.ts'
import type { Rng } from '../engine/rng.ts'
import type { Slot } from '../engine/session.ts'
import { subjectOf } from '../engine/subjects.ts'
import { eq, parseTyped, plain } from '../gen/dec.ts'
import { byId } from '../gen/mental/index.ts'
import type { ItemAnswer, Problem, Step, Tier } from '../gen/mental/types.ts'
import { cardById, FTC, genById, titleFtc } from './ftc/catalog.ts'
import { serveFtc } from './ftc/items.ts'
import { serveMental } from './mental/items.ts'

export interface ServedProblem extends Omit<Problem, 'answer'> {
  answer: ItemAnswer
}

export interface Served {
  slot: Slot
  /** The success target the item was chosen for. */
  pt?: number
  /** Skill the attempt is logged under. */
  skill: string
  tier: Tier
  seed: number
  problem: ServedProblem
  /** A bank card: answered as a review event (rv) on this card, not a generated attempt. */
  card?: string
  /** Generator and version logged with an attempt ("ftc.r3@1"); mental items build theirs from the technique. */
  gen?: string
  /** Worked lines, for items whose steps are plain text (FTC generators; a card's why). */
  lines?: string[]
  /** Where the item comes from, as a sentence ("In the competition manual: G410, Table 10-2."). */
  source?: string
}

export function serve(slot: Slot, d: Derived, pt: number, r: Rng): Served {
  return subjectOf(slot.tech) === FTC ? serveFtc(slot, d, pt, r) : serveMental(slot, d, pt, r)
}

/** The worked steps shown after a miss (and in examples). */
export function stepsOf(s: Served): Step[] {
  if (s.lines) return s.lines.map((text) => ({ text }))
  const t = byId.get(s.slot.tech)
  return t ? t.steps(s.problem as Problem) : []
}

/** A skill or card's name for the screen. */
export const titleOf = (id: string): string => byId.get(id)?.title ?? titleFtc(id) ?? id

/** Whether the app serves this card id (for counting what a session leaves due). */
export const servable = (id: string): boolean => byId.has(id) || cardById.has(id) || genById.has(id)

export const answerText = (p: ServedProblem): string =>
  p.answer.kind === 'num' ? plain(p.answer.value, p.answer.places) : p.answer.kind === 'yesno' ? (p.answer.value ? 'yes' : 'no') : p.answer.text

/** Self-ratings: what a self-rated card's answer is, and which count as right. */
export type SelfRating = 'got' | 'close' | 'missed'
export const SELF_RATINGS: readonly SelfRating[] = ['got', 'close', 'missed']

export function check(p: ServedProblem, resp: string): boolean {
  if (p.answer.kind === 'self') return resp === 'got' || resp === 'close'
  if (p.answer.kind === 'yesno') {
    const r = resp.trim().toLowerCase()
    return r === 'yes' ? p.answer.value : r === 'no' ? !p.answer.value : false
  }
  const x = parseTyped(resp)
  return x !== null && eq(x, p.answer.value)
}
