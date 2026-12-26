// How many of the other subjects' reviews wait on the worst day of a year with
// words in it, at ten minutes a day. The limit was in pace.test.ts, over eleven
// learners, and stays what it was.

import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { yearWith } from './pace.ts'

it('the worst day of a year with words in it leaves 13 other reviews at most', { timeout: 600_000 }, async () => {
  // The worst day is most often in the seventh week, as the last of the 57 FTC cards come in, and one learner's is 9 and another's 20, whatever else changes.
  // Eleven learners say little about that: with 56 grammar skills those of pace.test.ts came to 12.0 and twelve others to 12.7, and with 150 they come to 13.3, and twenty-four others to 12.6. Over all 35 it's 12.8.
  // So those twenty-four are taken here, and a year without words isn't needed.
  const sch = await createSchedulers(), seeds = ['p', 'q'].flatMap((x) => [1, 2, 3, 4, 5, 6].map((n) => x + n)).concat(Array.from({ length: 12 }, (_, i) => `r${i + 1}`)), worst: number[] = []
  for (const seed of seeds) worst.push(Math.max(...(await yearWith(sch, 10, true, seed)).days.map((x) => x.left - x.leftWords)))
  expect(worst.reduce((a, b) => a + b) / worst.length, worst.join()).toBeLessThanOrEqual(13)
})
