// Spelling and the fact leave the other subjects their pace, even in ten
// minutes: twenty learners together, the ten of pace-one.test.ts among them.
// Ten could fail or pass by luck. One learner's luck moves the tricks started
// by eleven, so ten's moves their mean by more than the limit of two. Over 130
// learners it's 1.8 more tricks not started, give or take 0.9.

import { it } from 'vitest'
import { createSchedulers } from '../../engine/fsrs.ts'
import { keepsPace } from './pace.ts'

it('months with spelling and facts leave the other subjects their pace, for twenty', { timeout: 300_000 }, async () => {
  await keepsPace(await createSchedulers(), ['', 'a', 'b', 'c', 'd', 'e', 'f', 'g', ...Array.from({ length: 12 }, (_, i) => `s${i + 8}`)])
})
