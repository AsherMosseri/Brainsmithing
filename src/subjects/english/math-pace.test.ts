// What English leaves of math's pace at ten minutes a day, where it takes the most.

import { it } from 'vitest'
import { leavesMath } from './months.ts'

// Many made-up learners taken together, to the middle of their months: one's luck moves this by a fifth either way, and ten learners' by a few hundredths. Over 60 of them it was 0.76 with 56 English skills, and tens of them ran from 0.75 to 0.79. With 150 and a longer check it's 0.77 over 24, so 20 are taken here.
it('English leaves math at least three quarters of the pace it has alone, at 10 minutes', { timeout: 600_000 }, () => leavesMath(10, Array.from({ length: 20 }, (_, i) => `y${i}`)))
