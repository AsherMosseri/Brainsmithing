// Every other subject's pace beside writing: the same made-up learners' days with
// writing and without it. Test code only: the pace-*.test.ts files and
// plan.test.ts run it. A learner's days are counted as soon as they're made, so
// no more than one learner's are in memory.

import { expect } from 'vitest'
import type { Schedulers } from '../../engine/fsrs.ts'
import { knowing, knowingEnglish, simulateMath, type MathDay } from '../math/sim-learner.ts'
import type { Length } from '../mental/plan.ts'

const DAYS = 120
/** One made-up learner's days with every subject on, with writing or without it. */
export const withWriting = (sch: Schedulers, len: Length, on: boolean, seed: string) =>
  simulateMath({ sch, days: DAYS, seed, len, words: true, spelling: true, trivia: true, reading: true, writing: on, ftc: true, english: true, knows: knowing(`k${seed}`, 0.35), knowsEnglish: knowingEnglish(`e${seed}`, 0.35) })

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const sum = (days: MathDay[], f: (x: MathDay) => number) => days.reduce((a, x) => a + f(x), 0)
const COUNTS = {
  math: (x: MathDay[]) => x.at(-1)!.freshMath,
  mental: (x: MathDay[]) => sum(x, (y) => y.startedMental.length),
  met: (x: MathDay[]) => x.at(-1)!.met,
  parts: (x: MathDay[]) => x.at(-1)!.parts,
  ftc: (x: MathDay[]) => sum(x, (y) => Number(y.ran.some((b) => b.kind === 'dive' && !b.subject))),
  left: (x: MathDay[]) => sum(x, (y) => y.left),
  gram: (x: MathDay[]) => sum(x, (y) => y.startedEnglish.length),
  read: (x: MathDay[]) => sum(x, (y) => Number(y.read.length > 0)),
  ms: (x: MathDay[]) => median(x.map((y) => y.ms)),
}
type Counts = Record<keyof typeof COUNTS, number>

/** What writing may cost the other subjects, over several learners together: one made-up learner's luck moves these by more than writing does. */
export async function keepsPace(sch: Schedulers, len: Length, seeds: readonly string[]) {
  const mean = async (on: boolean) => {
    const total = Object.fromEntries(Object.keys(COUNTS).map((k) => [k, 0])) as Counts
    for (const seed of seeds) {
      const { days } = await withWriting(sch, len, on, seed)
      for (const k of Object.keys(COUNTS) as (keyof Counts)[]) total[k] += COUNTS[k](days) / seeds.length
    }
    return total
  }
  const off = await mean(false), on = await mean(true), at = `${len} minutes`
  expect(on.math, `${at}, math not started`).toBeLessThanOrEqual(off.math + 6)
  expect(on.mental, `${at}, tricks started`).toBeGreaterThan(off.mental * 0.85)
  expect(on.met, `${at}, words met`).toBeGreaterThanOrEqual(off.met - 10)
  expect(on.parts, `${at}, word parts`).toBeGreaterThanOrEqual(off.parts - 4)
  expect(on.ftc, `${at}, FTC turns`).toBeGreaterThanOrEqual(off.ftc - 3)
  expect(on.left, `${at}, cards left over`).toBeLessThanOrEqual(off.left * 1.25 + 30)
  expect(on.ms, `${at}, a day's time`).toBeLessThan(off.ms + 90_000)
  // Grammar and reading give up the turns writing takes, about a quarter of theirs, and go on all the same.
  expect(on.gram, `${at}, grammar lessons`).toBeGreaterThan(off.gram * 0.6)
  expect(on.read, `${at}, days with reading`).toBeGreaterThan(off.read * 0.6)
}
