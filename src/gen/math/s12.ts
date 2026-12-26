// Strand 12: functions as things to read, move, combine and undo. What the
// planner needs from the start; the rest is in later/fun and stories/, files
// that load with a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S12: readonly MathGenerator[] = [
  lateAll('ma.s12.01', 2, [20, 40, 45], [['values', 'graph'], ['rule', 'power'], ['means', 'steepest']]),
  lateAll('ma.s12.02', 2, [14, 20, 28], [['most', 'start', 'zeros'], ['rising', 'level'], ['sign', 'match']]),
  lateAll('ma.s12.03', 2, [18, 28, 35], [['one move', 'which way'], ['moves', 'rule'], ['squeeze', 'order', 'graph']]),
  lateAll('ma.s12.04', 2, [20, 24, 30], [['minus x', 'which', 'other side'], ['two of them'], ['make it so', 'graph']]),
  lateAll('ma.s12.05', 3, [22, 32, 40], [['one x', 'table'], ['take away', 'multiply', 'graph'], ['divide', 'make one']]),
  lateAll('ma.s12.06', 2, [24, 35, 45], [['inside first', 'table'], ['one rule'], ['take apart', 'work back', 'which order']]),
  lateAll('ma.s12.07', 2, [12, 28, 35], [['swap', 'graph'], ['its rule', 'fraction'], ['squares', 'no rule needed', 'do they undo']]),
  lateAll('ma.s12.08', 2, [14, 28, 35], [['bottom', 'root'], ['two numbers', 'notation'], ['both', 'whose domain']]),
  lateAll('ma.s12.09', 3, [12, 25, 28], [['name', 'clue'], ['moved'], ['pick']]),
  storySkill({
    id: 'ma.s12.10', v: 3, softTime: [30, 45, 60],
    when: 'Using a rule that someone gives you for something real.',
    idea: 'Ask what goes in and what comes out, and in which units. In `C(x) = 4x + 12`, x could be rides and `C(x)` dollars. Then `C(5)` is the cost of 5 rides. And `C(x) = 40` asks how many rides cost 40 dollars. When one rule follows another, what the first gives goes into the second.',
    kinds: [['put a number in', 'work back'], ['one after another', 'write a rule', 'a rule from a shape'], ['how fast on average', 'two rules at once']],
  }),
]
