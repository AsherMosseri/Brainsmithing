// How a math lesson climbs. After the explanation and two worked examples
// with their last lines left out, problems start at tier 1 and move up with
// each clean answer (right, without "Show steps"). A miss stays put, and a
// second in a row drops a tier. Three clean answers in a row, two of them at
// the top, pass it: four problems for someone who has it, ten at most.

import type { Tier } from '../../gen/mental/types.ts'

export const CLIMB = { streak: 3, atTop: 2, most: 10, top: 3 } as const

export interface Rung { ok: boolean; hint: boolean; tier: Tier }
export type Climb = 'passed' | 'out' | { tier: Tier }

/** What comes after these answers: passed, out of tries for today, or a problem at a tier. English asks for a longer streak, since a choice can be a lucky one. */
export function climb(done: readonly Rung[], needed: number = CLIMB.streak): Climb {
  let streak = 0, atTop = 0, tier = 1, misses = 0
  for (const x of done) {
    if (x.ok && !x.hint) {
      streak++
      if (x.tier === CLIMB.top) atTop++
      misses = 0
      tier = Math.min(CLIMB.top, tier + 1)
    } else {
      streak = 0
      atTop = 0
      misses = x.ok ? 0 : misses + 1
      if (misses === 2) { tier = Math.max(1, tier - 1); misses = 0 }
    }
  }
  if (streak >= needed && atTop >= CLIMB.atTop) return 'passed'
  if (done.length >= CLIMB.most) return 'out'
  return { tier: tier as Tier }
}
