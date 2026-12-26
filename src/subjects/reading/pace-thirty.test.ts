// Reading leaves the other subjects their pace, at thirty minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with reading, thirty minutes a day', () => {
  // Eighteen learners together, since days of thirty minutes differ most: a day's time with reading and without it is some 70 seconds apart either way for one of them. Over these it's 47 seconds longer, and was 19 before strands 12 to 16 of math.
  it('leave the other subjects their pace', { timeout: 300_000 }, async () => {
    await keepsPace(await createSchedulers(), 30, ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g', ...Array.from({ length: 10 }, (_, i) => `s${i + 8}`)])
  })
})
