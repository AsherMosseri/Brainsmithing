// Every other subject's pace beside reading. Test code only: the pace*.test.ts
// files and plan.test.ts run it.

import { expect } from 'vitest'
import type { Schedulers } from '../../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath } from '../math/sim-learner.ts'
import { keptPace, meansOf } from '../math/sim-pace.ts'
import type { Length } from '../mental/plan.ts'

const DAYS = 120
/** One made-up learner's days with every subject on but writing, with reading or without it. */
export const withReading = (sch: Schedulers, len: Length, on: boolean, seed: string) =>
  simulateMath({ sch, days: DAYS, seed, len, words: true, spelling: true, trivia: true, reading: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) })

export async function keepsPace(sch: Schedulers, len: Length, seeds: readonly string[]): Promise<void> {
  const off = await meansOf((seed) => withReading(sch, len, false, seed), seeds), on = await meansOf((seed) => withReading(sch, len, true, seed), seeds), at = `${len} minutes`
  keptPace(on, off, at)
  expect(on.ms, `${at}, a day's time`).toBeLessThan(off.ms + 60_000)
  // Grammar gives up the turns reading takes; it goes on all the same.
  expect(on.gram, `${at}, grammar lessons`).toBeGreaterThan(off.gram * 0.4)
}
