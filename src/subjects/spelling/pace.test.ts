// Spelling and the fact leave the other subjects their pace, even in ten minutes.

import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import type { MathDay } from '../math/sim-learner.ts'
import { DAYS, withSpelling } from './pace.ts'

const others = (y: MathDay) => y.left - y.leftSpelling
/** Cards of the other subjects left over on a usual day, from one day to another. */
const leftOver = (days: MathDay[], a: number, b: number) => days.slice(a, b).reduce((n, x) => n + others(x), 0) / (b - a)
const counts = (days: MathDay[]) => {
  const { freshMath, freshEnglish, freshMental, met } = days.at(-1)!
  return { math: freshMath, english: freshEnglish, mental: freshMental, met, left: leftOver(days, 0, DAYS), early: leftOver(days, 30, 90), late: leftOver(days, DAYS - 60, DAYS), ms: days.map((x) => x.ms).sort((a, b) => a - b)[Math.floor(days.length / 2)] }
}
type Counts = ReturnType<typeof counts>

// Twenty made-up learners taken together, one at a time, so that no more than one's days are in memory. One's luck moves these by more than spelling does: the English skills not started are four more or fewer for one of them, and 1.4 more over all twenty (0.2 fewer before strands 12 to 16 of math).
it('months with spelling and facts leave the other subjects their pace, even in ten minutes', { timeout: 300_000 }, async () => {
  const sch = await createSchedulers(), seeds = ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', ...Array.from({ length: 12 }, (_, i) => `s${i + 8}`)]
  const mean = async (on: boolean) => {
    const all: Counts[] = []
    for (const seed of seeds) all.push(counts((await withSpelling(sch, 10, on, seed)).days))
    return Object.fromEntries(Object.keys(all[0]).map((k) => [k, all.reduce((n, x) => n + x[k as keyof Counts], 0) / all.length])) as Counts
  }
  const off = await mean(false), on = await mean(true)
  expect(on.math).toBeLessThanOrEqual(off.math + 6)
  expect(on.english).toBeLessThanOrEqual(off.english + 2)
  expect(on.mental).toBeLessThanOrEqual(off.mental + 2)
  // With every subject on, ten minutes leaves the others a few more reviews for the next day, and a few words of a year's fewer met. Over 24 learners that's 1.7 a day and 9 words in 197.
  expect(on.met).toBeGreaterThanOrEqual(off.met * 0.85)
  expect(on.left).toBeLessThanOrEqual(off.left + 4)
  // But they don't pile up: the last two months leave about as many as the second and third did.
  expect(on.late).toBeLessThanOrEqual(on.early + 3)
  expect(on.ms).toBeLessThan(off.ms + 60_000)
})
