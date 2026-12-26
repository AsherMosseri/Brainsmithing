// Spelling and the fact leave the other subjects their pace, even in ten
// minutes: ten made-up learners. Twenty in one file took over two minutes.

import { it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

it('months with spelling and facts leave the other subjects their pace, for ten made-up learners', { timeout: 300_000 }, async () => {
  await keepsPace(await createSchedulers(), ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 's8', 's9'])
})
