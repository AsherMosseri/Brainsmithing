// What the game screens share: how hard the next round is, and what a round
// leaves in the log.

import type { Derived } from '../../engine/fold.ts'
import type { Rng } from '../../engine/rng.ts'
import { target } from '../../engine/targets.ts'
import type { NewEv } from '../../sync/events.ts'
import { bOf, stepFor, type GameId, type Track } from '../catalog.ts'

/** Rounds in one sitting: about one to three minutes. */
export const ROUNDS: Record<GameId, number> = { recall: 6, path: 6, back: 3, missing: 8, trios: 5, turned: 8, rule: 5, line: 8 }

/** The next round's difficulty: the plan's target for practice, and an easy one after three misses in a row. */
export const stepNow = (d: Derived, t: Track, recent: readonly boolean[]) => stepFor(d, t, target('practice', 0, recent))

export interface Round { track: Track; step: number; ok: boolean; prompt: string; ans: string; resp: string; ms: number; vis: boolean }

/** Bump a game's version when what it asks changes, so old rounds can be told apart. */
export const GAME_V = 1
export const roundEvent = (x: Round, seed: number): NewEv => ({
  k: 'at', skill: x.track.skill, gen: `${x.track.skill}@${GAME_V}`, seed, tier: x.step + 1, prompt: x.prompt, ans: x.ans, resp: x.resp, ok: x.ok,
  ms: Math.round(x.ms), b: Math.round(bOf(x.track, x.step) * 1000) / 1000, g: null, vis: x.vis, blk: 'game',
})
export const seedOf = (r: Rng) => r.int(0, 2 ** 31 - 1)

/** One quiet line on how a sitting went. No score to beat, and nothing about the learner. */
export function howItWent(rounds: readonly { ok: boolean }[]): string {
  const right = rounds.filter((x) => x.ok).length, of = rounds.length
  if (!of) return 'Nothing finished, and that’s fine.'
  if (right === of) return `All ${of} rounds went right. The next ones may be a bit harder.`
  if (right === 0) return 'Those were hard ones. The next ones will be easier.'
  return `${right} of ${of} rounds went right${right / of < 0.6 ? '. The next ones will be a bit easier.' : ', which is about where it’s meant to be.'}`
}
