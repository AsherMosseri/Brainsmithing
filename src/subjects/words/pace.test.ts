// Words leave the other subjects their pace, over a year of ten minutes a day.

import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import type { MathDay } from '../math/sim-learner.ts'
import { yearWith } from './pace.ts'

it('a year with words in it leaves the other subjects their pace', { timeout: 600_000 }, async () => {
  const sch = await createSchedulers()
  // Eleven made-up learners taken together: the most left over on any day of a year is one's luck more than the words' doing.
  // Five weren't enough: with either three strands of mental math or five, one set of five in three goes over the 1.5 below by luck.
  // Over 29 learners the words leave 1.4 more, and the two more strands change that by less than a tenth.
  // These eleven come close to one of the limits, 13.0 of 13, so a small change elsewhere may tip it.
  const measure = ({ days }: { days: MathDay[] }) => ({
    math: days.reduce((s, x) => s + x.startedMath.length, 0), english: days.reduce((s, x) => s + x.startedEnglish.length, 0),
    dives: days.filter((x) => x.ran.some((k) => k.kind === 'dive' && !k.subject)).length, others: Math.max(...days.map((x) => x.left - x.leftWords)), usual: days.reduce((s, x) => s + x.left - x.leftWords, 0) / days.length, words: Math.max(...days.map((x) => x.leftWords)), mental: days.at(-1)!.freshMental,
  })
  const together = async (words: boolean) => {
    // One learner at a time, keeping only what's counted: eleven whole years at once don't fit in memory.
    const each: ReturnType<typeof measure>[] = []
    for (const seed of ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']) each.push(measure(await yearWith(sch, 10, words, seed)))
    const mean = (k: keyof (typeof each)[number]) => each.reduce((s, x) => s + x[k], 0) / each.length
    return { math: mean('math'), english: mean('english'), dives: mean('dives'), others: mean('others'), usual: mean('usual'), words: mean('words'), mental: mean('mental') }
  }
  const a = await together(false), b = await together(true)
  expect(b.math).toBeGreaterThan(a.math * 0.9)
  expect(b.english).toBeGreaterThan(a.english * 0.8)
  expect(b.dives).toBeGreaterThan(a.dives * 0.95)
  expect(b.mental).toBeLessThanOrEqual(a.mental + 1)
  // Other reviews left for another day: one or two more on a usual day, and 13 on the worst day of a year.
  expect(b.usual).toBeLessThanOrEqual(a.usual + 1.5)
  expect(b.others).toBeLessThanOrEqual(13)
  // Ten minutes is where words pile up on a missed week, and even there no further than two weeks' worth.
  expect(b.words).toBeLessThanOrEqual(14)
})
