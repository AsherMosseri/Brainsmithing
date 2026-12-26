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
  lateAll('ma.s26.07', 1, [50, 75, 90], [['take some away', 'lengths that move', 'a hidden right triangle'], ['compare areas', 'lines to draw'], ['something cancels', 'fold it over', 'one area, two ways']]),
  lateAll('ma.s26.08', 1, [40, 75, 90], [['two of them'], ['three of them'], ['four of them', 'how many, not who']]),
  lateAll('ma.s26.09', 1, [50, 80, 100], [['two things at once', 'line them up', 'say it with a letter'], ['how fast together', 'inside a number', 'count it another way'], ['find what stays', 'count from the other side', 'pair them up']]),
  lateAll('ma.s26.10', 1, [60, 90, 110], [['don’t solve for x', 'chances', 'a made-up rule'], ['add something first', 'the most and the least', 'average over every roll', 'make things cancel', 'count in parts'], ['count without listing', 'chances, drawn or counted', 'multiply first', 'as little as possible', 'how often each one counts']]),
  lateAll('ma.s26.11', 1, [45, 60, 60], [['round, then multiply', 'round, then divide'], ['a chain of steps', 'how many fit'], ['few numbers given', 'which guess is off', 'could it be so']]),
]
