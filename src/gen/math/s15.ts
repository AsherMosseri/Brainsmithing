// Strand 15: sequences and series. What the planner needs from the start; the
// problems and the lessons' words are in later/seq, a file that loads with a
// session. One skill is stories, with its frames in stories/.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S15: readonly MathGenerator[] = [
  lateAll('ma.s15.01', 1, [18, 32, 45], [['fill the gap', 'read the graph'], ['from two terms', 'which term'], ['is it a term', 'count the multiples', 'when they meet']]),
  lateAll('ma.s15.02', 1, [16, 30, 45], [['next term', 'the ratio'], ['write the rule', 'a term far along'], ['from two terms', 'every value it could have', 'when it passes']]),
  lateAll('ma.s15.03', 1, [22, 35, 45], [['write it out', 'how many numbers'], ['what goes after the sign', 'where it stops', 'signs that switch'], ['start from 1 instead', 'take a sum apart', 'part of a sum']]),
  lateAll('ma.s15.04', 1, [22, 40, 55], [['pair the ends', 'first, last and how many'], ['count the terms first', 'from the sign'], ['find the last term', 'how many terms', 'the one in the middle']]),
  lateAll('ma.s15.05', 1, [25, 45, 60], [['what cancels', 'to a last term'], ['so many terms', 'from the sign'], ['ratio under 1', 'signs that switch', 'how many terms']]),
  lateAll('ma.s15.06', 1, [22, 35, 50], [['all of them', 'does it settle'], ['as a fraction', 'a repeating decimal', 'from the sign'], ['find the ratio', 'how much is missing', 'a bouncing ball']]),
  lateAll('ma.s15.07', 1, [20, 35, 45], [['follow the rule', 'which rule'], ['straight there, adding', 'straight there, multiplying', 'from the last two'], ['the number that stays', 'back to the start', 'find the rule']]),
]
