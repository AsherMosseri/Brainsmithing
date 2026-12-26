// The skills of strands 1 to 4 that need a picture. What the planner needs from
// the start; the problems and the lessons' words are in later/pictures.ts, a
// file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const PICTURES: readonly MathGenerator[] = [
  lateAll('ma.s2.01', 1, [10, 14, 24]),
  lateAll('ma.s2.10', 1, [10, 15, 22]),
  lateAll('ma.s3.02', 1, [12, 18, 24]),
  lateAll('ma.s3.05', 1, [12, 18, 28]),
  lateAll('ma.s4.01', 1, [8, 12, 20]),
  lateAll('ma.s4.06', 1, [8, 9, 14]),
  lateAll('ma.s4.09', 1, [12, 25, 35]),
]
