// Strand 18: triangles and four-sided shapes. What the planner needs from the
// start; the problems, their pictures and the lessons' words are in later/geo,
// a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S18: readonly MathGenerator[] = [
  lateAll('ma.s18.01', 1, [20, 35, 45], [['middle', 'level'], ['apart', 'halves'], ['end', 'exact']]),
  lateAll('ma.s18.02', 1, [25, 28, 50], [['longest'], ['shorter', 'under'], ['two']]),
  lateAll('ma.s18.03', 1, [25, 32, 35], [['right'], ['list'], ['type', 'limit']]),
  lateAll('ma.s18.04', 1, [12, 22, 30], [['close'], ['between'], ['how many', 'two equal']]),
  lateAll('ma.s18.05', 1, [20, 35, 35], [['rule'], ['finish'], ['shared', 'right angles']]),
  lateAll('ma.s18.07', 1, [18, 28, 38], [['one of two', 'between'], ['x', 'equal angles', 'all equal'], ['outside', 'chain']]),
  lateAll('ma.s18.09', 1, [25, 28, 40], [['angles'], ['factor', 'match'], ['which rule']]),
  lateAll('ma.s18.10', 1, [22, 35, 45], [['whole'], ['fraction', 'shadow'], ['one inside']]),
  lateAll('ma.s18.11', 1, [14, 26, 40], [['midpoints'], ['split'], ['whole side', 'x']]),
  lateAll('ma.s18.12', 1, [16, 30, 35], [['medians', 'names'], ['average', 'same distance'], ['half angles', 'square corner']]),
  lateAll('ma.s18.13', 1, [14, 28, 35], [['angles', 'diagonals'], ['x', 'rhombus', 'rectangle'], ['trapezoid', 'kite', 'name it']]),
  lateAll('ma.s18.15', 1, [40, 40, 50], [['slopes'], ['fourth corner', 'k'], ['name it', 'middle']]),
]
