// Strand 19: moving shapes, and figures by their coordinates. What the planner
// needs from the start; the rest is in later/geo, a file that loads with a
// session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S19: readonly MathGenerator[] = [
  lateAll('ma.s19.01', 1, [15, 20, 30], [['move', 'mark'], ['rule', 'back', 'seen'], ['graphs']]),
  lateAll('ma.s19.02', 1, [15, 22, 35], [['axis', 'mark'], ['other lines', 'slanted'], ['find the mirror', 'find a slanted mirror', 'graphs']]),
  lateAll('ma.s19.03', 1, [18, 26, 40], [['half', 'quarter'], ['other way', 'three quarters', 'seen'], ['other centers', 'graphs']]),
  lateAll('ma.s19.04', 1, [14, 24, 38], [['grow'], ['shrink', 'factor'], ['other centers', 'graphs']]),
  lateAll('ma.s19.05', 1, [26, 35, 38], [['two slides', 'flip and slide'], ['with a turn', 'flip and turn'], ['moved mirror', 'one move', 'two parallel mirrors']]),
  lateAll('ma.s19.06', 1, [18, 20, 30], [['folds', 'partner'], ['turns', 'harder folds'], ['half turn', 'how many ways', 'smallest turns']]),
  lateAll('ma.s19.07', 1, [32, 42, 45], [['part', 'mark'], ['ratio'], ['far end', 'which part']]),
  lateAll('ma.s19.08', 1, [15, 35, 60], [['center', 'radius'], ['write', 'through'], ['rearrange', 'rearrange for the radius', 'from a diameter']]),
  lateAll('ma.s19.09', 1, [22, 45, 60], [['same distance', 'vertex', 'directrix'], ['read', 'read below', 'write'], ['read any', 'read any below', 'write any']]),
  lateAll('ma.s19.10', 1, [24, 45, 60], [['box', 'right triangle'], ['flat side', 'slanted side', 'two slanted sides'], ['box around it', 'roots', 'roots to simplify']]),
]
