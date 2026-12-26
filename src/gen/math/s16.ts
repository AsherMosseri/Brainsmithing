// Strand 16: complex numbers and matrices. What the planner needs from the
// start; the problems and the lessons' words are in later/seq, a file that
// loads with a session.

import { lateAll } from './late.ts'
import type { MathGenerator } from './types.ts'

export const S16: readonly MathGenerator[] = [
  lateAll('ma.s16.01', 2, [14, 25, 35], [['a high power', 'root of a negative'], ['a square comes out', 'two roots multiplied', 'solve a square'], ['powers multiplied', 'a long run', 'a negative power']]),
  lateAll('ma.s16.02', 2, [18, 35, 50], [['take one from another', 'times i'], ['multiply', 'square'], ['put it in', 'match the parts', 'three in a row']]),
  lateAll('ma.s16.03', 2, [22, 50, 60], [['times its conjugate', 'over i'], ['comes out whole', 'with fractions'], ['solve for z', 'from its conjugate']]),
  lateAll('ma.s16.04', 2, [12, 25, 35], [['read the point', 'mark a number'], ['how far from 0', 'add two points'], ['a turn', 'how far apart', 'size of a product']]),
  lateAll('ma.s16.06', 2, [22, 45, 60], [['add or take away', 'times a number'], ['both at once', 'a missing number'], ['solve for a matrix', 'what a place means']]),
  lateAll('ma.s16.07', 2, [22, 50, 70], [['one place', 'a row times a column'], ['the whole product', 'what shape'], ['other shapes', 'does the order matter', 'find the number']]),
  lateAll('ma.s16.08', 2, [18, 45, 45], [['two rows', 'an area'], ['three rows', 'find the missing number'], ['when it’s zero', 'every number multiplied', 'one row multiplied', 'two rows swapped', 'of a product']]),
  lateAll('ma.s16.09', 2, [35, 55, 80], [['determinant of 1', 'is it the inverse'], ['divide by the determinant', 'solve a system'], ['solve for a matrix', 'no inverse']]),
  lateAll('ma.s16.10', 2, [25, 45, 55], [['where a point goes', 'read the columns'], ['from a picture', 'one move, then another'], ['name the move', 'what happens to an area', 'where it came from']]),
]

/** Polar form. Off until the unit circle (strand 21) is taught: every angle past 90° in it, like cos 150°, is read off that. */
export const S16_WAITING: readonly MathGenerator[] = [
  lateAll('ma.s16.05', 1, [22, 40, 55], [['the angle', 'back to a + bi'], ['multiply or divide', 'a power'], ['a power of a + bi', 'every root', 'when it lands']]),
]
