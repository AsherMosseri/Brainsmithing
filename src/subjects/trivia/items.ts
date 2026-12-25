import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import { factVersion, makeFact, whyFact } from '../../gen/trivia/trivia.ts'
import type { Served } from '../items.ts'
import { FACTS_SKILL } from './catalog.ts'

/** A fact at a session's close. Its why shows after any answer. */
export function serveFact(slot: Slot, pt: number, r: Rng): Served {
  const id = slot.tech, seed = r.int(0, 2 ** 31 - 1)
  return { slot, pt, skill: FACTS_SKILL, tier: 1, seed, problem: makeFact(id, seed), card: id, item: id, cv: factVersion(id), lines: [whyFact(id)] }
}
