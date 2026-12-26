// Strand 21: trigonometry past the right triangle. What the planner needs from
// the start; the problems, their pictures and the lessons' words are in
// later/trig, a file that loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S21: readonly MathGenerator[] = [
  lateAll('ma.s21.01', 1, [12, 25, 40], [['the first quarter', 'quarter turns', 'read the point'], ['all the way around', 'tangent'], ['which angle', 'the other coordinate', 'a bigger circle']]),
  lateAll('ma.s21.02', 1, [18, 30, 35], [['the same place', 'to the x-axis'], ['in radians', 'to the x-axis, in radians'], ['an exact value', 'back from the reference angle', 'the other one']]),
  lateAll('ma.s21.03', 1, [18, 40, 50], [['which quadrant', 'positive or not'], ['one from another', 'from a point'], ['with a root', 'signs instead of a quadrant', 'the only positive one']]),
  lateAll('ma.s21.06', 1, [15, 30, 40], [['in degrees', 'in terms of π', 'is there one'], ['below zero', 'then another function'], ['there and back', 'with x inside']]),
]
