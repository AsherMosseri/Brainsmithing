// Log scales, and the statistics that's about judging: what a link, a poll, a
// study or a graph can and can't show. What the planner needs from the start;
// the problems and the lessons' words are in later/disc, a file that loads
// with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const JUDGING: readonly MathGenerator[] = [
  lateAll('ma.s13.12', 1, [25, 35, 45], [['how many times as strong', 'read the axis'], ['from times to steps', 'halfway on the axis', 'the energy in it'], ['many at once', 'twice the number', 'true of log scales']]),
]
