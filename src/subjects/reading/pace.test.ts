// Reading leaves the other subjects their pace, at ten and twenty minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with reading', () => {
  it('leave the other subjects their pace, at ten and twenty minutes a day', { timeout: 240_000 }, async () => {
    const sch = await createSchedulers()
    for (const len of [10, 20] as const) await keepsPace(sch, len, ['year', 'a', 'b'])
  })
})
