// The geometry that's written by hand: names and planes, patterns that fold,
// cuts and spins, matching parts, proofs, compass marks, and "if … then".
// What the planner needs from the start; the problems, their pictures and the
// lessons' words are in later/proof, a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const HAND: readonly MathGenerator[] = [
  lateAll('ma.s17.01', 1, [20, 40, 45], [['what a name takes in', 'what it takes to fix it'], ['on one line', 'in a box', 'how many there are', 'lengths on a line'], ['what a definition lets in', 'what shows it’s false']]),
  lateAll('ma.s17.11', 1, [20, 40, 45], [['does it close up', 'what it folds into'], ['across from it', 'lengths that match', 'faces, edges and corners'], ['edges that meet', 'where the sixth goes', 'which one closes up']]),
  lateAll('ma.s17.15', 1, [20, 45, 50], [['the shape of a cut', 'the solid a spin makes'], ['how big the cut is', 'how much a spin makes', 'what a cut can be'], ['a solid from its slices', 'what was spun', 'cuts and spins compared']]),
  lateAll('ma.s18.06', 1, [20, 40, 45], [['which part goes with which', 'write it in the right order'], ['work out a part', 'what has to match'], ['which two triangles', 'where the matching goes wrong']]),
  lateAll('ma.s18.08', 1, [35, 50, 50], [['the reason for a line', 'the next line'], ['what a line rests on', 'the line that doesn’t hold up', 'what the marks let you say'], ['the missing line', 'when a line is taken away', 'the fact that’s missing']]),
  lateAll('ma.s18.14', 1, [35, 50, 50], [['the reason for a line', 'the next line'], ['what a line rests on', 'the line that doesn’t hold up', 'what’s enough'], ['the missing line', 'when a line is taken away']]),
  lateAll('ma.s18.16', 1, [20, 40, 40], [['what it makes'], ['which step comes when', 'what has to be so', 'work it out'], ['why it works', 'when it goes wrong']]),
  lateAll('ma.s18.17', 1, [20, 45, 45], [['as if and then', 'turn it round'], ['which are true', 'what breaks it'], ['the claim or its converse', 'what it takes to prove it']]),
]
