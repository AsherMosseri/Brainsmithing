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
]
