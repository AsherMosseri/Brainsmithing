// Strand 11's last four: graphs of parabolas and inequalities, whose makers
// are in later/poly, and two skills of stories, with their frames in stories/.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S11_LATER: readonly MathGenerator[] = [
  lateAll('ma.s11.07', 1, [15, 35, 45], [['mark the vertex', 'the axis'], ['its vertex', 'its equation', 'where it crosses'], ['which graph', 'from where it crosses', 'the same height']]),
  storySkill({
    id: 'ma.s11.09', v: 1, softTime: [45, 60, 80],
    when: 'Throws, jumps and areas: anything a squared letter describes.',
    idea: 'Say what the letter is, then write the equation. On the ground, the height is 0, so set it to 0 and solve. The highest point is halfway between two times at the same height. You often get two answers. Check each one against the story: a time before the start or a width below 0 can’t be right.',
    kinds: [['in the air', 'when it’s highest', 'a side from an area'], ['how high', 'as big as it can be'], ['above a height', 'a border']],
  }),
  lateAll('ma.s11.10', 1, [25, 35, 45], [['from the graph', 'already factored'], ['factor it first', 'get 0 on one side'], ['a minus in front', 'a number in front', 'always or never', 'which number line']]),
  storySkill({
    id: 'ma.s11.12', v: 1, softTime: [40, 60, 80],
    when: 'Finding a quadratic that fits some readings, then using it.',
    idea: 'With readings 1 apart, look at how much they grow, then at how that growth changes. If the second change stays the same, a quadratic fits, and its first number is half of it. If you know where it turns, (h, k), start from `y = a(x − h)^2 + k`. One more reading gives you a.',
    kinds: [['the next one', 'how the change grows', 'where it turns'], ['from where it turns', 'the number in front'], ['three readings', 'from where it’s 0']],
  }),
]
