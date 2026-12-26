// Strand 14: rational and radical expressions. What the planner needs from the
// start; the problems and the lessons' words are in later/poly, a file that
// loads with a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S14: readonly MathGenerator[] = [
  lateAll('ma.s14.01', 1, [25, 35, 45], [['one factor in both', 'what x can’t be', 'does it cancel'], ['factor both', 'the other way round'], ['a number in front', 'three factors']]),
  lateAll('ma.s14.02', 2, [35, 60, 65], [['multiply', 'divide'], ['factor all four'], ['three of them', 'what x can’t be']]),
  lateAll('ma.s14.03', 2, [40, 45, 75], [['two bottoms', 'the same bottom', 'the shared bottom'], ['a whole part'], ['factor the bottoms', 'what went wrong']]),
  lateAll('ma.s14.04', 2, [35, 50, 60], [['one over one', 'adding on top'], ['adding on both', 'there and back'], ['two letters', 'one inside another']]),
  lateAll('ma.s14.05', 2, [35, 50, 80], [['one over another', 'which one can’t be'], ['x and one over x', 'check them both'], ['factor the bottom', 'two over x']]),
  lateAll('ma.s14.06', 2, [25, 45, 50], [['the upright ones', 'the flat one'], ['one of each', 'where the hole is'], ['its slant', 'its equation', 'which graph']]),
  lateAll('ma.s14.07', 2, [25, 35, 45], [['directly', 'inversely', 'which kind'], ['with a square', 'with two things', 'out in the world'], ['both ways at once', 'what it does']]),
  lateAll('ma.s14.08', 2, [20, 50, 55], [['square both sides', 'get it alone first'], ['check them both', 'a cube root'], ['two roots', 'the power 3/2', 'the power 2/3']]),
  lateAll('ma.s14.09', 2, [20, 20, 25], [['where it starts', 'what x can be'], ['read it back', 'what y can be'], ['which graph', 'how it’s stretched', 'find x for a height']]),
  storySkill({
    id: 'ma.s14.10', v: 2, softTime: [45, 60, 80],
    when: 'Two people, pipes or machines on the same job.',
    idea: 'Turn each time into a rate: a job that takes 6 hours is 1/6 done after one hour. Rates add, and times don’t. With 6 hours and 3 hours, `1/6 + 1/3 = 1/2`, so half is done each hour and it takes 2 hours. The parts that are done have to add up to 1 whole job.',
    kinds: [['together', 'how much is done', 'one of them alone'], ['one against the other', 'one is so much faster'], ['not the whole time', 'a difference between them']],
  }),
]
