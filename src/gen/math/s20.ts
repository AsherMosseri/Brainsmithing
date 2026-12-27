// Strand 20: trigonometry in triangles, and circles. What the planner needs
// from the start; the rest is in later/geo and stories/, files that load with
// a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

const S2005 = storySkill({
  id: 'ma.s20.05', v: 1, kinds: [['looking up', 'looking down'], ['how far away', 'along the slant'], ['from eye level', 'finding the angle']], softTime: [65, 75, 90],
  when: 'Finding heights and distances from the angle of a look up or down.',
  idea: 'An angle of elevation is how far up you look from a level line. An angle of depression is how far down. Either one makes a right triangle with the height and the level distance. The angle down from the top is the same as the angle back up from the bottom. So draw it there, and choose sine, cosine or tangent.',
})

export const S20: readonly MathGenerator[] = [
  lateAll('ma.s20.01', 1, [18, 22, 38], [['half a square', 'double'], ['third side', 'half'], ['back to a leg', 'back from √2', 'back from √3']]),
  lateAll('ma.s20.02', 1, [20, 30, 45], [['read it off'], ['side missing', 'other angle'], ['from one to another']]),
  lateAll('ma.s20.03', 1, [45, 50, 65], [['x on top'], ['x on the bottom'], ['base', 'equal sides']]),
  lateAll('ma.s20.04', 1, [22, 40, 55], [['table', 'closest'], ['calculator', 'triangle'], ['equal sides', 'between equal sides']]),
  S2005,
  lateAll('ma.s20.06', 1, [24, 45, 50], [['with 30°'], ['any angle'], ['over 90°', 'exact', 'back to a side']]),
  lateAll('ma.s20.07', 1, [14, 20, 38], [['from the center', 'from the arc'], ['half circle', 'same arc'], ['x', 'two radii']]),
  lateAll('ma.s20.08', 1, [22, 38, 45], [['crossing chords', 'two tangents'], ['tangent and radius', 'two secants', 'tangent and secant'], ['angle inside', 'angle outside', 'x']]),
  lateAll('ma.s20.09', 1, [22, 22, 40], [['to radians'], ['to degrees', 'whole radians'], ['arc length', 'slice']]),
  lateAll('ma.s20.10', 1, [16, 28, 32], [['across', 'does it fit'], ['x', 'beside a diagonal'], ['outside angle', 'from its arcs', 'from the other arcs']]),
]
