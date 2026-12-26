// Strand 14: rational and radical expressions. What the planner needs from the
// start; the problems and the lessons' words are in later/poly, a file that
// loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S14: readonly MathGenerator[] = [
  lateAll('ma.s14.01', 1, [25, 35, 45], [['one factor in both', 'what x can’t be', 'does it cancel'], ['factor both', 'the other way round'], ['a number in front', 'three factors']]),
  lateAll('ma.s14.02', 1, [35, 60, 65], [['multiply', 'divide'], ['factor all four'], ['three of them', 'what x can’t be']]),
  lateAll('ma.s14.03', 1, [30, 45, 75], [['the same bottom', 'the shared bottom'], ['two bottoms', 'a whole part'], ['factor the bottoms', 'what went wrong']]),
  lateAll('ma.s14.04', 1, [35, 50, 60], [['one over one', 'adding on top'], ['adding on both', 'there and back'], ['two letters', 'one inside another']]),
  lateAll('ma.s14.05', 1, [35, 50, 80], [['one over another', 'which one can’t be'], ['x and one over x', 'check them both'], ['factor the bottom', 'two over x']]),
  lateAll('ma.s14.06', 1, [25, 45, 50], [['the upright ones', 'the flat one'], ['one of each', 'where the hole is'], ['its slant', 'its equation', 'which graph']]),
  lateAll('ma.s14.07', 1, [25, 35, 45], [['directly', 'inversely', 'which kind'], ['with a square', 'with two things', 'out in the world'], ['both ways at once', 'what it does']]),
  lateAll('ma.s14.08', 1, [20, 50, 55], [['square both sides', 'get it alone first'], ['check them both', 'a cube root'], ['two roots', 'a fraction for a power']]),
  lateAll('ma.s14.09', 1, [20, 20, 25], [['where it starts', 'what x can be'], ['read it back', 'what y can be'], ['which graph', 'how it’s stretched', 'find x for a height']]),
]
