// Riddles seen, and which come next. A riddle got is "placed"; one that wasn't
// is "started". All of them are met once, in order, before any comes back.

import type { Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import { allRiddles, riddleVersion, type Riddle } from '../../gen/riddles/riddles.ts'
import type { NewEv } from '../../sync/events.ts'
import type { SelfRating } from '../items.ts'

export const RIDDLE_SKILL = 'bg-riddle.r'
export const isRiddle = (id: string) => id.startsWith('rd.')
/** Riddles in one sitting. */
export const RIDDLES_A_SITTING = 5

const met = (d: Derived, id: string) => d.marks[id]?.started !== undefined || d.marks[id]?.placed !== undefined
/** The next `n`: new ones while there are any, then old ones, the ones not got before first. */
export function nextRiddles(d: Derived, r: Rng, n: number): Riddle[] {
  const all = allRiddles(), old = r.shuffle(all.filter((x) => met(d, x.id)))
  return [...all.filter((x) => !met(d, x.id)), ...old.filter((x) => d.marks[x.id].placed === undefined), ...old.filter((x) => d.marks[x.id].placed !== undefined)].slice(0, n)
}
/** What a riddle leaves in the log: a game's answer, rated by its learner, and whether it was got. */
export const riddleEvents = (x: Riddle, rating: SelfRating, hinted: boolean, ms: number, vis: boolean): NewEv[] => [
  { k: 'at', skill: RIDDLE_SKILL, gen: `${x.id}@${riddleVersion(x.id)}`, seed: 0, tier: 1, prompt: x.ask, ans: x.answer, resp: rating, ok: rating === 'got', ms: Math.round(ms), b: 0, g: null, vis, self: true, ...(hinted ? { hint: true } : {}), blk: 'game' },
  { k: 'mk', skill: x.id, mark: rating === 'got' ? 'placed' : 'started' },
]
/** For Stats: how many have been met, and how many were got. */
export function riddleStats(d: Derived): { met: number; got: number } {
  const ids = Object.keys(d.marks).filter((id) => isRiddle(id) && met(d, id))
  return { met: ids.length, got: ids.filter((id) => d.marks[id].placed !== undefined).length }
}
