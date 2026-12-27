// Writing leaves the other subjects their pace, at ten minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with writing, ten minutes a day', () => {
  // Sixteen learners together, since at ten minutes a grammar lesson more or less counts most: writing leaves 0.71 of them over 16 learners, and left 0.73 before strands 12 to 16 of math.
  it('leave the other subjects their pace', { timeout: 300_000 }, async () => {
    // Eight could fail by luck: over 80, writing leaves 242 cards for later days in four months, against 240 without it.
    await keepsPace(await createSchedulers(), 10, ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g', ...Array.from({ length: 8 }, (_, i) => `s${i + 8}`)])
  })
})
