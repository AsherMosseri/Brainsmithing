// Strand 25: a first taste of calculus. What the planner needs from the start;
// the problems and the lessons' words are in later/calc, a file that loads with
// a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S25: readonly MathGenerator[] = [
  lateAll('ma.s25.01', 1, [15, 20, 30], [['from a graph', 'from a table'], ['from one side', 'how far off', 'do the sides agree'], ['more than one break', 'without end', 'pick the graph']]),
  lateAll('ma.s25.02', 1, [25, 55, 60], [['put it in', 'cancel first'], ['factor both', 'with h in it', 'a root in it', 'which line breaks'], ['a fraction in it', 'what’s left on the bottom']]),
  lateAll('ma.s25.03', 1, [25, 45, 50], [['where it breaks', 'fill the hole'], ['make them meet', 'every break', 'it has to cross'], ['k on both sides', 'a hole or a wall', 'what goes wrong']]),
  lateAll('ma.s25.04', 1, [18, 25, 35], [['the same power', 'a part that fades'], ['which power wins', 'where it levels off'], ['going left', 'a root in it', 'powers of e']]),
  lateAll('ma.s25.05', 1, [30, 55, 70], [['closing in', 'one slope between two'], ['simplify it', 'let h go to 0'], ['from scratch', 'which line breaks', 'what it tells you']]),
  lateAll('ma.s25.06', 1, [15, 30, 45], [['one power', 'a sum'], ['a power on the bottom', 'a root', 'how steep at one place'], ['multiply out first', 'where it’s that steep', 'work back']]),
  lateAll('ma.s25.07', 1, [25, 50, 75], [['a line inside', 'a product'], ['a quotient', 'more inside', 'from a table'], ['one inside the other, from a table', 'two rules at once', 'which line breaks']]),
  lateAll('ma.s25.08', 1, [25, 40, 45], [['the four of them', 'how steep there'], ['more inside', 'a product with one', 'an exact slope'], ['another base', 'the other four', 'again and again']]),
  lateAll('ma.s25.09', 1, [30, 50, 70], [['from two numbers', 'read the slope'], ['the whole thing', 'estimate with it'], ['straight across it', 'side by side with a line', 'where it meets the axis']]),
  lateAll('ma.s25.10', 1, [35, 55, 65], [['where it’s flat', 'read the graph'], ['where it falls', 'a top or a bottom'], ['neither one', 'the most on a stretch', 'from the slope’s graph', 'pick the slope’s graph']]),
  lateAll('ma.s25.13', 1, [25, 45, 60], [['one power', 'a sum'], ['a root or a bottom', 'from a known place', 'which ones work'], ['the special ones', 'undo the chain rule']]),
  lateAll('ma.s25.14', 1, [35, 50, 55], [['add up the bars', 'how far it went'], ['from a rule', 'middles'], ['too much or too little', 'more and more bars', 'left and right together']]),
  lateAll('ma.s25.15', 1, [40, 50, 60], [['from a graph', 'one power'], ['a sum between two ends', 'some of it below', 'put pieces together'], ['how much in all', 'the slope of an area', 'with e, a log or a wave']]),
  lateAll('ma.s25.16', 1, [60, 90, 90], [['from a picture', 'between two ends'], ['find the ends first', 'two curves'], ['they trade places', 'set it up']]),
]
