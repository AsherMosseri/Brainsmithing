// Strand 12: functions as things to read, move, combine and undo. What the
// planner needs from the start; the rest is in later/fun and stories/, files
// that load with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S12: readonly MathGenerator[] = [
  lateAll('ma.s12.01', 1, [20, 40, 45], [['values', 'graph'], ['rule', 'power'], ['means', 'steepest']]),
  lateAll('ma.s12.02', 1, [14, 20, 28], [['most', 'start', 'zeros'], ['rising', 'level'], ['sign', 'match']]),
  lateAll('ma.s12.03', 1, [18, 28, 35], [['one move', 'which way'], ['moves', 'rule'], ['squeeze', 'order', 'graph']]),
  lateAll('ma.s12.04', 1, [20, 24, 30], [['minus x', 'which', 'other side'], ['two of them'], ['make it so', 'graph']]),
  lateAll('ma.s12.05', 1, [22, 32, 40], [['one x', 'table'], ['take away', 'multiply', 'graph'], ['divide', 'make one']]),
  lateAll('ma.s12.06', 1, [24, 35, 45], [['inside first', 'table'], ['one rule'], ['take apart', 'work back', 'which order']]),
  lateAll('ma.s12.07', 1, [12, 28, 35], [['swap', 'graph'], ['its rule', 'fraction'], ['squares', 'no rule needed', 'do they undo']]),
  lateAll('ma.s12.08', 1, [14, 28, 35], [['bottom', 'root'], ['two numbers', 'notation'], ['both', 'whose domain']]),
  lateAll('ma.s12.09', 1, [12, 25, 28], [['name', 'clue'], ['moved'], ['pick']]),
]
