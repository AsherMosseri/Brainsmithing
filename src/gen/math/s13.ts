// Strand 13: exponentials and logarithms. What the planner needs from the
// start; the rest is in later/fun and stories/, files that load with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S13: readonly MathGenerator[] = [
  lateAll('ma.s13.01', 1, [18, 24, 40], [['multiplier', 'percent', 'work it out'], ['write it'], ['two points', 'what it says']]),
  lateAll('ma.s13.03', 1, [12, 25, 30], [['asymptote', 'crosses', 'climbs'], ['from its graph', 'range'], ['its graph', 'does it get there']]),
  lateAll('ma.s13.04', 1, [20, 25, 45], [['next number', 'which kind', 'from words'], ['its rule'], ['wider steps', 'who wins']]),
  lateAll('ma.s13.05', 1, [14, 18, 20], [['to a log', 'to a power'], ['with letters'], ['find the missing part', 'between']]),
  lateAll('ma.s13.06', 1, [8, 14, 20], [['whole power', 'of 1 or the base'], ['negative power', 'base 10 or e', 'fraction'], ['undoing', 'is there one']]),
  lateAll('ma.s13.07', 1, [16, 30, 32], [['join to a number', 'join two'], ['split', 'join with numbers in front', 'from two you know'], ['which is equal']]),
  lateAll('ma.s13.08', 1, [22, 30, 32], [['write it', 'from given logs'], ['by calculator', 'a smaller base'], ['a chain', 'turned around']]),
  lateAll('ma.s13.09', 1, [25, 35, 55], [['same base', 'power alone'], ['two bases', 'with a log', 'with e'], ['rounded', 'hidden quadratic']]),
  lateAll('ma.s13.10', 1, [28, 45, 65], [['one log', 'log equals log'], ['undo first', 'an exact answer', 'two logs'], ['any left?']]),
]
