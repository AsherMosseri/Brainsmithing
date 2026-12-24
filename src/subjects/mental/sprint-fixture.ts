// A made-up log for the Sprint tests (unit and end-to-end): each trick's lesson
// is passed, then two reviews on later days come back Good, which is what
// catalog.ts calls mastered. Not used by the app.

import { byId } from '../../gen/mental/index.ts'
import type { Stored } from '../../sync/events.ts'
import { eventId } from '../../sync/ids.ts'

const DAY = 86_400_000
/** Practice answers before the reviews, so predicted accuracy is over the mastery bar. */
const PRACTICE = 12

/** Events that end about a week before `now`. `more` is added after them (any order). */
export function masteredLog(techs: readonly string[], now: number, more: Record<string, unknown>[] = []): Stored[] {
  const evs: Record<string, unknown>[] = []
  const at = (skill: string, t: number, g: 3 | null, blk: string) => evs.push({
    k: 'at', t, skill, gen: `${skill}@${byId.get(skill)!.v}`, seed: 1, tier: 2, prompt: '7 × 8', ans: '56', resp: '56', ok: true,
    ms: 3000, b: -0.5, g, vis: true, blk, inp: 'kbd',
  })
  techs.forEach((id, i) => {
    const t = now - 40 * DAY + i * 600_000
    evs.push({ k: 'mk', t, skill: id, mark: 'started' })
    for (let n = 0; n < PRACTICE; n++) at(id, t + 1000 + n * 10_000, null, 'practice')
    at(id, t + 300_000, 3, 'lesson')
    evs.push({ k: 'mk', t: t + 300_001, skill: id, mark: 'passed' })
    at(id, t + 10 * DAY, 3, 'review')
    at(id, t + 33 * DAY, 3, 'review')
  })
  const all = [...evs, ...more].sort((a, b) => (a.t as number) - (b.t as number))
  return all.map((e, i) => ({ ...e, id: eventId('waaaaa', i) }) as unknown as Stored)
}
