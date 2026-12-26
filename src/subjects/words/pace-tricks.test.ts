// How many mental math tricks a year of ten minutes a day leaves unstarted, with
// words in it and without. The limit was in pace.test.ts, over eleven learners,
// and stays what it was.

import { expect, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { yearWith } from './pace.ts'

it('a year with words in it leaves one more trick unstarted at most', { timeout: 900_000 }, async () => {
  // Eleven learners say little about it: with 334 math skills, sets of eleven or twelve go from 1.5 fewer with words to 1.7 more.
  // Over 71 learners it's 0.25 more, and over the twenty-four taken here 0.4.
  const sch = await createSchedulers(), more: number[] = []
  const left = async (words: boolean, seed: string) => (await yearWith(sch, 10, words, seed)).days.at(-1)!.freshMental
  for (let i = 0; i < 24; i++) more.push((await left(true, `w${i}`)) - (await left(false, `w${i}`)))
  expect(more.reduce((a, b) => a + b) / more.length, more.join()).toBeLessThanOrEqual(1)
})
