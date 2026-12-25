import type { Slot } from '../../engine/session.ts'
import { findFamily, findSpelling, makeSpelling, spellingVersion } from '../../gen/spelling/spelling.ts'
import type { Served } from '../items.ts'
import { isFamily, SPELLING_SKILL } from './catalog.ts'

/** A spelling word, with its family's idea to show after a miss. A family's own slot is its explanation, which the screen draws from the bank. */
export function serveSpelling(slot: Slot, pt: number): Served {
  const id = isFamily(slot.tech) ? findFamily(slot.tech)!.words[0].id : slot.tech
  return { slot, pt, skill: SPELLING_SKILL, tier: 2, seed: 0, problem: makeSpelling(id), card: id, item: id, cv: spellingVersion(id), lines: [ideaFor(id)] }
}
export const ideaFor = (id: string): string => findFamily(findSpelling(id)!.family)!.idea
