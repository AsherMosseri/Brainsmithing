// How a math lesson climbs. After the explanation and two worked examples
// with their last lines left out, problems start at tier 1 and move up with
// each clean answer (right, without "Show steps"). A miss stays put, and a
// second in a row drops a tier. Three clean answers in a row, two of them at
// the top, pass it: four problems for someone who has it, ten at most. Where
// that wouldn't fit in the longest lesson, one at the top is enough (topNeeded in
// plan.ts).
//
// Where a skill names its kinds of problem (gen/math/types.ts), no kind is
// asked before a worked example of it. The explanation shows the first kind.
// When the climb draws a kind the lesson hasn't shown, that problem is the
// example, its last line left out, and the next one is a problem like it.

import type { Slot } from '../../engine/session.ts'
import { WORD_ANSWERS } from '../../gen/math/alg/expr.ts'
import { mathById } from '../../gen/math/index.ts'
import type { Problem } from '../../gen/math/types.ts'
import type { Tier } from '../../gen/mental/types.ts'

export const CLIMB = { streak: 3, atTop: 2, most: 10, top: 3 } as const

export interface Rung { ok: boolean; hint: boolean; tier: Tier }
export type Climb = 'passed' | 'out' | { tier: Tier }

/** What comes after these answers: passed, out of tries for today, or a problem at a tier. English asks for a longer streak, since a choice can be a lucky one. */
export function climb(done: readonly Rung[], needed: number = CLIMB.streak, top: number = CLIMB.atTop): Climb {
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
  if (streak >= needed && atTop >= top) return 'passed'
  if (done.length >= CLIMB.most) return 'out'
  return { tier: tier as Tier }
}

/** The kinds of problem a lesson has shown, and what the next one may be. */
export interface Shown { seen?: string[]; then?: string[] }

/**
 * The slot a lesson's problem is served in, once it's drawn: a problem to
 * answer, or, if its kind is new here, that kind's example. Keeps `shown` up to
 * date. After an example the next problem is one like it, except after an
 * answer in words ("no solution") or a kind with only one answer, which that
 * would give away: then it's any kind shown so far.
 */
export function exampleFirst(slot: Slot, p: Problem, shown: Shown): Slot {
  const kind = mathById.get(p.tech)?.kindOf?.(p)
  if (kind === undefined || !['explain', 'example', 'gate'].includes(slot.role)) return slot
  const seen = shown.seen ?? [], known = seen.includes(kind)
  if (!known) shown.seen = [...seen, kind]
  if (known || slot.role !== 'gate') return slot
  shown.then = (p.answer.kind === 'math' && WORD_ANSWERS.has(p.answer.text)) || mathById.get(p.tech)?.tells?.(p) ? shown.seen : [kind]
  return { tech: slot.tech, role: 'example', tier: slot.tier, fade: 1, fresh: true, kinds: [kind] }
}
