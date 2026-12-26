// Spelling and the fact leave the other subjects their pace, even in ten
// minutes: ten more. Twenty in one file took over two minutes.

import { it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

it('months with spelling and facts leave the other subjects their pace, for ten more', { timeout: 300_000 }, async () => {
  await keepsPace(await createSchedulers(), Array.from({ length: 10 }, (_, i) => `s${i + 10}`))
})
