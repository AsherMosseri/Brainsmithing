// Writing leaves the other subjects their pace, at twenty minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with writing, twenty minutes a day', () => {
  // Eight learners together, since a grammar lesson more or less counts for much: writing leaves 0.64 of them over 24 learners, and left 0.63 before the last strands of math came in.
  it('leave the other subjects their pace', { timeout: 300_000 }, async () => {
    await keepsPace(await createSchedulers(), 20, ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g'])
  })
})
