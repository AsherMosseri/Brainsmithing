// Reading leaves the other subjects their pace, at ten and twenty minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with reading', () => {
  it('leave the other subjects their pace, at ten and twenty minutes a day', { timeout: 240_000 }, async () => {
    const sch = await createSchedulers()
    // At ten minutes there are some 14 grammar lessons in these months without reading, and one more or fewer is luck, so there it's eight learners together, as for writing. Reading leaves 0.44 of them, and its share of the turns says 0.42.
    await keepsPace(sch, 10, ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g'])
    // With 334 math skills, three learners at twenty minutes went over math's limit by two thirds of a skill, which is one learner's luck. So it's eight there too.
    await keepsPace(sch, 20, ['year', 'a', 'b', 'c', 'd', 'e', 'f', 'g'])
  })
})
