// Writing leaves the other subjects their pace, at thirty minutes a day.

import { describe, it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

describe('months with writing, thirty minutes a day', () => {
  it('leave the other subjects their pace', { timeout: 300_000 }, async () => {
    await keepsPace(await createSchedulers(), 30, ['year', 'a', 'b', 'c', 'd'])
  })
})
