// Word parts over two years of twenty minutes a day: all 150 are taught, a few
// at a time, and the days stay as long as they were with a hundred.

import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { allParts } from '../../gen/words/words.ts'
import '../../gen/words/load-now.ts'
import { yearWith } from './pace.ts'
import { PARTS_A_TURN, PARTS_EVERY } from './plan.ts'

it('two years at twenty minutes teach every word part, at the pace they always had', { timeout: 300_000 }, async () => {
  const { days } = await yearWith(await createSchedulers(), 20, true, '', 730), all = allParts().length
  // The first hundred were done in day 404, and the other fifty took half a year more.
  expect(days.findIndex((x) => x.parts >= 100)).toBeLessThan(440)
  expect(days.findIndex((x) => x.parts >= all)).toBeGreaterThan(440)
  expect(days.at(-1)!.parts).toBe(all)
  const turns = days.filter((x) => x.partsTurn).map((x) => x.day)
  for (const [i, x] of turns.slice(1).entries()) expect(x - turns[i]).toBeGreaterThanOrEqual(PARTS_EVERY.long)
  for (const [i, x] of days.slice(1).entries()) expect(x.parts - days[i].parts).toBeLessThanOrEqual(PARTS_A_TURN)
  // While the last fifty are taught, and after them, a day is no longer than twenty minutes allows.
  for (const part of [days.slice(400, 585), days.slice(585)]) {
    const m = part.map((x) => x.ms / 60_000).sort((a, b) => a - b)
    expect(m[Math.floor(m.length / 2)]).toBeLessThan(20)
    expect(m[Math.floor(m.length * 0.95)]).toBeLessThan(25)
  }
})
