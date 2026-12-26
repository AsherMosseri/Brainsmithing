// Strand 17: angles, lengths, areas and volumes. What the planner needs from the
// start; the problems and the lessons' words are in later/geo, a file that loads
// with a session, and 17.17's stories in stories/.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S17: readonly MathGenerator[] = [
  lateAll('ma.s17.02', 1, [6, 14, 18]),
  lateAll('ma.s17.03', 1, [8, 11, 28]),
  lateAll('ma.s17.04', 1, [8, 12, 28]),
  lateAll('ma.s17.05', 1, [9, 13, 30]),
  lateAll('ma.s17.06', 1, [12, 18, 28]),
  lateAll('ma.s17.07', 1, [10, 15, 24]),
  lateAll('ma.s17.08', 1, [18, 24, 32]),
  lateAll('ma.s17.09', 1, [10, 14, 26]),
  lateAll('ma.s17.10', 1, [16, 20, 28]),
  lateAll('ma.s17.12', 1, [12, 18, 24]),
  lateAll('ma.s17.13', 1, [16, 22, 32]),
  lateAll('ma.s17.14', 1, [22, 32, 38]),
  lateAll('ma.s17.16', 1, [9, 14, 22]),
  storySkill({
    id: 'ma.s17.17', v: 1, kinds: [['how many in all', 'density'], ['mass of a box', 'size from the total'], ['something round']], softTime: [35, 60, 85],
    when: 'Working with how much there is in each unit of area or volume.',
    idea: 'Density is how much there is in each unit of space: people for each square mile, or grams for each cubic centimeter. Density × size gives the total, the total ÷ the size gives the density, and the total ÷ the density gives the size. When the size isn’t given, find the area or the volume first, from a shape close to the real thing.',
  }),
]
