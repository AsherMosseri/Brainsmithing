// Strand 26: contest problems, all of them the app's own. What the planner
// needs from the start; the problems and the lessons' words are in later/disc,
// a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S26: readonly MathGenerator[] = [
  lateAll('ma.s26.01', 1, [30, 60, 75], [['undo the steps', 'how many at first'], ['half, and one more', 'parts of what’s left'], ['pass and double', 'the last one wins']]),
  lateAll('ma.s26.02', 1, [35, 60, 75], [['the same step each time', 'a pattern that repeats'], ['steps that grow', 'list them in a table'], ['which column', 'count every size']]),
  lateAll('ma.s26.03', 1, [40, 60, 75], [['codes with at least one', 'coins and cubes'], ['a group with at least one', 'something twice'], ['not side by side', 'ways that miss a corner']]),
  lateAll('ma.s26.04', 1, [40, 75, 90], [['turned around', 'the missing digit'], ['letters for digits', 'digits and their sum'], ['a harder one with letters', 'how often a digit comes']]),
  lateAll('ma.s26.05', 1, [25, 50, 60], [['what the clock says later', 'what day it is'], ['the date of a day', 'the angle between the hands', 'when they meet again'], ['a clock that’s off', 'a day in another year', 'how often the hands do it']]),
  lateAll('ma.s26.06', 1, [25, 45, 60], [['how a product ends', 'how a power ends'], ['what’s left of a power', 'zeros at the end'], ['two powers together', 'two remainders at once']]),
  lateAll('ma.s26.08', 1, [40, 75, 90], [['two of them'], ['three of them'], ['four of them', 'how many, not who']]),
]
