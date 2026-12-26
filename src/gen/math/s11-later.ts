// Strand 11's last four: graphs of parabolas and inequalities, whose makers
// are in later/poly, and two skills of stories, with their frames in stories/.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S11_LATER: readonly MathGenerator[] = [
  lateAll('ma.s11.07', 1, [15, 35, 45], [['mark the vertex', 'the axis'], ['its vertex', 'its equation', 'where it crosses'], ['which graph', 'from where it crosses', 'the same height']]),
  lateAll('ma.s11.10', 1, [25, 35, 45], [['from the graph', 'already factored'], ['factor it first', 'get 0 on one side'], ['a minus in front', 'a number in front', 'always or never', 'which number line']]),
]
