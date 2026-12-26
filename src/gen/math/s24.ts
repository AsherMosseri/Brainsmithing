// Strand 24: logic, sets, whole numbers and networks. What the planner needs
// from the start; the problems, their pictures and the lessons' words are in
// later/disc, a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S24: readonly MathGenerator[] = [
  lateAll('ma.s24.01', 1, [15, 25, 40], [['in both, or in either', 'read the circles'], ['from two rules'], ['the same set', 'mark the parts', 'how many subsets']]),
  lateAll('ma.s24.02', 1, [20, 40, 60], [['at least one', 'only one of them'], ['how many in both', 'multiples of either'], ['three groups', 'multiples of neither', 'the least they can share']]),
  lateAll('ma.s24.03', 1, [20, 40, 60], [['one case', 'every row'], ['how many rows'], ['says the same', 'true whatever happens']]),
  lateAll('ma.s24.04', 1, [25, 45, 45], [['name the turned one', 'is the converse true'], ['break the converse', 'which say the same'], ['what follows', 'needed or enough', 'true both ways']]),
  lateAll('ma.s24.05', 1, [25, 45, 60], [['the opposite', 'true of a list'], ['the first exception', 'how many have a partner'], ['which one comes first', 'the opposite of two']]),
  lateAll('ma.s24.06', 1, [30, 50, 70], [['how it starts', 'how far it reaches'], ['the next term', 'where it starts to be true'], ['where it goes wrong', 'the reason']]),
  lateAll('ma.s24.07', 1, [15, 25, 45], [['what’s left', 'the same mod n'], ['add, then what’s left', 'multiply, then what’s left', 'below zero'], ['a power', 'find x', 'a check digit']]),
  lateAll('ma.s24.08', 1, [25, 50, 60], [['always even?', 'which are always even'], ['what always divides it'], ['can it be done', 'why it can’t be done', 'jumps left and right']]),
  lateAll('ma.s24.09', 1, [15, 35, 40], [['from base 2', 'what a place is worth'], ['to base 2', 'from another base', 'to another base'], ['base 16', 'add in base 2', 'which base']]),
  lateAll('ma.s24.10', 1, [20, 45, 60], [['one step down', 'a short one'], ['a longer one', 'the biggest square tile'], ['the least common multiple', 'a fraction that hides it', 'two sizes of step']]),
  lateAll('ma.s24.11', 1, [20, 35, 50], [['sure of two', 'must some share'], ['sure of more', 'how many must share'], ['different numbers of each', 'numbers that must pair']]),
  lateAll('ma.s24.12', 1, [25, 50, 60], [['follow the rule', 'find the rule'], ['ways up the stairs', 'the two before'], ['each new one', 'where it settles', 'jump to any term']]),
  lateAll('ma.s24.13', 1, [18, 25, 40], [['lines at a place', 'can it be traced'], ['how many are odd', 'count lines from both ends'], ['where to start', 'how many strokes', 'could it be drawn']]),
  lateAll('ma.s24.14', 1, [15, 45, 60], [['how long is this way', 'how many lines a tree has'], ['the shortest route', 'join it all for the least'], ['with a road closed', 'which line is next', 'lines to take out']]),
  lateAll('ma.s24.15', 1, [25, 40, 55], [['does it clash', 'how many choices are left'], ['the fewest colors', 'sort out a schedule'], ['how many ways to color it', 'does it have to be']]),
  lateAll('ma.s24.16', 1, [18, 35, 50], [['one by one', 'twice the list'], ['halve what’s left', 'every pair', 'count the loops'], ['slowest in the end', 'when one overtakes', 'try every order', 'one more thing']]),
]
