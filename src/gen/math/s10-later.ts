// Strand 10's last eight: dividing polynomials, their roots and graphs,
// identities and the binomial theorem. Only what the planner needs from the
// start; the rest is in later/poly, a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S10_LATER: readonly MathGenerator[] = [
  lateAll('ma.s10.13', 2, [50, 75, 90], [['a quadratic', 'put it back'], ['a cubic', 'a missing power'], ['by a quadratic', 'a number in front', 'what went wrong']]),
  lateAll('ma.s10.14', 2, [35, 45, 60], [['divide', 'what comes next'], ['read the bottom row', 'a missing power'], ['a number in front', 'what went wrong']]),
  lateAll('ma.s10.15', 2, [25, 45, 45], [['the remainder', 'a big power', 'is it a factor'], ['find k', 'finish factoring', 'from the division'], ['k from a remainder', 'from its zeros']]),
  lateAll('ma.s10.16', 3, [30, 80, 110], [['which could be', 'how many to try', 'some come out equal'], ['a cubic', 'a fraction'], ['roots left over', 'a fourth power']]),
  lateAll('ma.s10.17', 3, [15, 60, 100], [['how many', 'its partner'], ['solve it', 'read the graph'], ['one with i is given', 'build it']]),
  lateAll('ma.s10.18', 3, [15, 30, 40], [['the ends', 'through or not'], ['the lowest degree', 'its equation', 'how many turns'], ['a number in front', 'which graph']]),
  lateAll('ma.s10.19', 2, [25, 30, 40], [['is it always true', 'the missing number'], ['with numbers', 'whole-number triangles', 'match the two sides'], ['from a sum and a product', 'only sometimes true']]),
  lateAll('ma.s10.20', 1, [35, 45, 50], [['expand', 'one coefficient'], ['a number with x', 'one term'], ['a number on each', 'where x cancels', 'all of them added']]),
]
