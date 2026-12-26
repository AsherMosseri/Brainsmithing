// What English leaves of math's pace at twenty and thirty minutes a day.

import { it } from 'vitest'
import { leavesMath } from './months.ts'

for (const len of [20, 30] as const) it(`English leaves math at least three quarters of the pace it has alone, at ${len} minutes`, { timeout: 600_000 }, () => leavesMath(len, ['', 'b', 'c']))
