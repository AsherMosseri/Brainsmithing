// Find the rule: three piles, and cards that go to one of them by a rule
// nobody states: the shape, the count, the filling or the frame. A right or
// wrong after each card is the only clue. Once it's clearly found, the rule
// changes without a word.

import type { Rng } from '../../engine/rng.ts'
import { FEATURES, THIRDS, type Feature, type Figure, type Third } from './figure.ts'

/** Features that can be the rule, and whether two of them may point at the same pile. The catalog's steps, in the same order. */
export const RULE_LEVELS: readonly { features: 2 | 3 | 4; doubles: boolean }[] = [
  { features: 2, doubles: false }, { features: 3, doubles: false }, { features: 3, doubles: true }, { features: 4, doubles: false }, { features: 4, doubles: true },
]
/** What isn't in play looks the same on every card. */
const PLAIN: Figure = { shape: 0, count: 0, fill: 2, frame: 0 }
export const featuresAt = (step: number) => FEATURES.slice(0, RULE_LEVELS[step].features)

/** Pile k has every feature in play at its k-th value. */
export const piles = (step: number): Figure[] => THIRDS.map((k) => ({ ...PLAIN, ...Object.fromEntries(featuresAt(step).map((f) => [f, k])) }))

export function card(r: Rng, step: number, before?: Figure): Figure {
  const fs = featuresAt(step), { doubles } = RULE_LEVELS[step]
  for (;;) {
    const f: Figure = { ...PLAIN, ...Object.fromEntries(fs.map((k) => [k, r.int(0, 2)])) }
    // Four features and three piles: one double can't be helped. Otherwise each points somewhere else.
    const apart = new Set(fs.map((k) => f[k])).size
    if (apart < (doubles ? 2 : Math.min(3, fs.length))) continue
    if (before && fs.every((k) => f[k] === before[k])) continue
    return f
  }
}

export interface Stretch { rule: Feature; /** Right in a row that show it's found. */ keep: number; run: number; misses: number; cards: number }
export const nextRule = (r: Rng, step: number, last?: Feature): Stretch =>
  ({ rule: r.pick(featuresAt(step).filter((f) => f !== last)), keep: r.int(3, 4), run: 0, misses: 0, cards: 0 })

/** A stretch that's gone this long is let go: the rule is told at the end like the others. */
const LONGEST = 12
export function place(s: Stretch, c: Figure, pile: Third): { s: Stretch; ok: boolean; over: boolean } {
  const ok = c[s.rule] === pile
  const next = { ...s, run: ok ? s.run + 1 : 0, misses: s.misses + (ok ? 0 : 1), cards: s.cards + 1 }
  return { s: next, ok, over: next.run >= s.keep || next.cards >= LONGEST }
}
/** Found as fast as reasoning allows: each miss rules out one rule at least, so one fewer than there are is enough. */
export const wentWell = (s: Stretch, step: number) => s.run >= s.keep && s.misses <= RULE_LEVELS[step].features - 1
