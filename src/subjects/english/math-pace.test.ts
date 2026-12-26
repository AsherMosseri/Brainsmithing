// What English leaves of math's pace. One made-up learner at a time, so that no
// more than one's days are in memory.

import { describe, expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { MATH_ORDER } from '../math/catalog.ts'
import { LEARNERS, months } from './months.ts'

describe('months of sessions with English beside math', () => {
  // Many made-up learners taken together, to the middle of their months: one's luck moves this by a fifth either way, and ten learners' by a few hundredths. Most at ten minutes, where English takes the most: over 60 of them it's 0.76, and tens of them ran from 0.75 to 0.79. So 20 are taken here.
  for (const len of [10, 20, 30] as const) it(`leaves math at least three quarters of the pace it has alone, at ${len} minutes`, { timeout: 600_000 }, async () => {
    const sch = await createSchedulers(), learned = { with: 0, alone: 0 }
    const who = len === 10 ? Array.from({ length: 20 }, (_, i) => `y${i}`) : ['', 'b', 'c']
    for (const x of LEARNERS.filter((y) => y[0] === len)) for (const w of who) for (const english of [true, false]) {
      const days = await months(sch, x, english, w, Math.floor(x[4] / 2) + 1)
      learned[english ? 'with' : 'alone'] += MATH_ORDER.length - days.at(-1)!.freshMath
    }
    expect(learned.with, `${len} minutes`).toBeGreaterThan(0.75 * learned.alone)
  })
})
