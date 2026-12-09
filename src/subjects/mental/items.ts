// Turning a slot ("a review item for A6") into a concrete item, and checking answers.

import { targetB } from '../../engine/elo.ts'
import { betaOf, type Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { eq, parseTyped, plain } from '../../gen/dec.ts'
import { byId, makeItem } from '../../gen/mental/index.ts'
import type { Problem, Tier } from '../../gen/mental/types.ts'
import { DECOY_SKILL, GRAPH, SUBJECT } from './catalog.ts'

export interface Served {
  slot: Slot
  /** The success target the item was chosen for. */
  pt?: number
  /** Skill the attempt is logged under. */
  skill: string
  tier: Tier
  seed: number
  problem: Problem
}

/** Candidates drawn per item when matching a target difficulty. */
export const DRAWS = 24
const SEED_MAX = 2 ** 31 - 1

export function serve(slot: Slot, d: Derived, pt: number, r: Rng): Served {
  const t = byId.get(slot.tech)
  if (!t) throw new Error(`unknown technique ${slot.tech}`)
  const decoy = slot.decoy === true
  const skill = decoy ? DECOY_SKILL : t.id
  if (slot.tier) {
    const seed = r.int(0, SEED_MAX)
    return { slot, skill, tier: slot.tier, seed, problem: makeItem(t, seed, slot.tier, decoy) }
  }
  // Match the trick's own items to its estimate. A decoy is then drawn at the
  // winner's tier, so it looks like the trick's other items now (decoy b
  // mostly doesn't vary by tier, so matching decoys left them all at tier 1).
  const tb = targetB(d.subjects[SUBJECT]?.v ?? 0, betaOf(d, t.id, GRAPH), pt)
  let best: { tier: Tier; seed: number; problem: Problem } | null = null
  for (let i = 0; i < DRAWS; i++) {
    const tier = ((i % 3) + 1) as Tier
    const seed = r.int(0, SEED_MAX)
    const problem = makeItem(t, seed, tier)
    if (!best || Math.abs(problem.b - tb) < Math.abs(best.problem.b - tb)) best = { tier, seed, problem }
  }
  const { tier, seed, problem } = best!
  return { slot, skill, tier, seed, problem: decoy ? makeItem(t, seed, tier, true) : problem }
}

export const answerText = (p: Problem) =>
  p.answer.kind === 'num' ? plain(p.answer.value, p.answer.places) : p.answer.value ? 'yes' : 'no'

export function check(p: Problem, resp: string): boolean {
  if (p.answer.kind === 'yesno') {
    const r = resp.trim().toLowerCase()
    return r === 'yes' ? p.answer.value : r === 'no' ? !p.answer.value : false
  }
  const x = parseTyped(resp)
  return x !== null && eq(x, p.answer.value)
}
