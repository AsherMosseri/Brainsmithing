// Strand 13: exponentials and logarithms. What the planner needs from the
// start; the rest is in later/fun and stories/, files that load with a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S13: readonly MathGenerator[] = [
  lateAll('ma.s13.01', 1, [18, 24, 40], [['multiplier', 'percent', 'work it out'], ['write it'], ['two points', 'what it says']]),
  storySkill({
    id: 'ma.s13.02', v: 1, softTime: [40, 60, 80],
    when: 'Money that earns interest, or owes it, on interest from before.',
    idea: 'At 6% a year, money is multiplied by 1.06 every year. So each year’s interest is a bit bigger. Monthly, the 6% is split into 12 parts of 0.5%, and there are 12 times a year. Splitting it more and more finely ends at e. After t years at rate r, the start is multiplied by `e^(rt)`.',
    kinds: [['once a year', 'interest on interest'], ['more than once a year', 'without a stop'], ['how long', 'back to the start']],
  }),
  lateAll('ma.s13.03', 1, [12, 25, 30], [['asymptote', 'crosses', 'climbs'], ['from its graph', 'range'], ['its graph', 'does it get there']]),
  lateAll('ma.s13.04', 1, [20, 25, 45], [['next number', 'which kind', 'from words'], ['its rule'], ['wider steps', 'who wins']]),
  lateAll('ma.s13.05', 1, [14, 18, 20], [['to a log', 'to a power'], ['with letters'], ['find the missing part', 'between']]),
  lateAll('ma.s13.06', 1, [8, 14, 20], [['whole power', 'of 1 or the base'], ['negative power', 'base 10 or e', 'fraction'], ['undoing', 'is there one']]),
  lateAll('ma.s13.07', 1, [16, 30, 32], [['join to a number', 'join two'], ['split', 'join with numbers in front', 'from two you know'], ['which is equal']]),
  lateAll('ma.s13.08', 1, [22, 30, 32], [['write it', 'from given logs'], ['by calculator', 'a smaller base'], ['a chain', 'turned around']]),
  lateAll('ma.s13.09', 1, [25, 35, 55], [['same base', 'power alone'], ['two bases', 'with a log', 'with e'], ['rounded', 'hidden quadratic']]),
  lateAll('ma.s13.10', 1, [28, 45, 65], [['one log', 'log equals log'], ['undo first', 'an exact answer', 'two logs'], ['any left?']]),
]
