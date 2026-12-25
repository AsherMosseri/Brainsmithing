import type { Rng } from '../../engine/rng.ts'
import type { Slot } from '../../engine/session.ts'
import type { Tier } from '../../gen/mental/types.ts'
import { findPassage, makeReading, passageVersion } from '../../gen/reading/reading.ts'
import type { Served } from '../items.ts'
import { kindSkill, readingItem } from './catalog.ts'

/** One question about a passage, logged under its kind. Why the right choice is right shows after any answer. */
export function serveReading(slot: Slot, pt: number, r: Rng): Served {
  const id = slot.tech, q = slot.q ?? 0, seed = r.int(0, 2 ** 31 - 1), x = findPassage(id)!.questions[q], problem = makeReading(id, q, seed)
  return { slot, pt, skill: kindSkill(x.kind), tier: problem.tier as Tier, seed, problem, card: id, item: readingItem(id, q), cv: passageVersion(id), lines: [x.why] }
}
