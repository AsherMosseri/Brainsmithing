// Strand 21: trigonometry past the right triangle. What the planner needs from
// the start; the problems, their pictures and the lessons' words are in
// later/trig, a file that loads with a session.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S21: readonly MathGenerator[] = [
  lateAll('ma.s21.01', 1, [12, 25, 40], [['the first quarter', 'quarter turns', 'read the point'], ['all the way around', 'tangent'], ['which angle', 'the other coordinate', 'a bigger circle']]),
  lateAll('ma.s21.02', 1, [18, 30, 35], [['the same place', 'to the x-axis'], ['in radians', 'to the x-axis, in radians'], ['an exact value', 'back from the reference angle', 'the other one']]),
  lateAll('ma.s21.03', 1, [18, 40, 50], [['which quadrant', 'positive or not'], ['one from another', 'from a point'], ['with a root', 'signs instead of a quadrant', 'the only positive one']]),
  lateAll('ma.s21.04', 1, [18, 35, 50], [['how tall', 'how long'], ['its period, from the rule', 'highest and lowest', 'write its rule'], ['a moved one', 'where the first top is', 'pick the graph']]),
  lateAll('ma.s21.05', 1, [18, 30, 45], [['one over', 'where it breaks'], ['around the circle', 'its period'], ['the gap', 'pick the graph', 'pick the rule']]),
  lateAll('ma.s21.06', 1, [15, 30, 40], [['in degrees', 'in terms of π', 'is there one'], ['below zero', 'then another function'], ['there and back', 'with x inside']]),
  lateAll('ma.s21.07', 1, [30, 60, 90], [['two of them', 'squares that add to 1'], ['use the squares', 'one square from another'], ['a longer one', 'the sum and the product']]),
  lateAll('ma.s21.08', 1, [35, 60, 75], [['the next line', 'the fact behind it', 'always true'], ['the missing piece', 'where it breaks'], ['end the claim', 'where a longer one breaks', 'a harder missing piece']]),
  lateAll('ma.s21.09', 1, [30, 70, 80], [['one angle again', 'fold it up'], ['an angle made of two', 'from two triangles'], ['a quarter turn or more', 'two that meet', 'tangents added']]),
  lateAll('ma.s21.10', 1, [45, 70, 80], [['double it', 'spot the double'], ['double it, past the first quarter', 'half of it'], ['half of a bigger one', 'undo the doubling', 'a shorter way']]),
  lateAll('ma.s21.11', 1, [35, 75, 100], [['get it alone', 'how many'], ['a square', 'factor it'], ['use an identity first', 'twice the angle']]),
  lateAll('ma.s21.12', 1, [60, 80, 80], [['a side', 'set it up'], ['the third angle first', 'an angle'], ['how many triangles', 'the other triangle', 'how far away']]),
  lateAll('ma.s21.13', 1, [75, 90, 95], [['a special angle', 'a side'], ['an angle', 'a side past 90°'], ['its biggest angle', 'which law', 'a walk with a turn']]),
  storySkill({
    id: 'ma.s21.14', v: 1, softTime: [40, 70, 100], kinds: [['read the rule', 'at one time', 'from the high and the low'], ['write the rule'], ['when it gets there']],
    when: 'Writing a rule for something that goes up and down, or around, in a steady time.',
    idea: 'Three numbers make the rule. The middle is halfway between the highest and the lowest. The number in front is how far it goes from there. The number inside turns one full round into `2π`. Cosine starts at the top, and sine starts at the middle, going up. So look at where it is when the clock starts.',
  }),
  lateAll('ma.s21.15', 1, [25, 45, 65], [['read the arrow', 'from one point to another', 'how long'], ['combine two', 'its length, with a root', 'add from a picture'], ['from a length and a direction', 'which way it points', 'one long', 'two at once']]),
  lateAll('ma.s21.16', 1, [25, 60, 60], [['multiply and add', 'a right angle or not'], ['make it a right angle', 'the angle between them'], ['from the lengths', 'sharp or wide', 'open it up', 'work done']]),
  lateAll('ma.s21.17', 1, [25, 50, 60], [['read the point', 'to x and y'], ['to x and y, all around', 'to polar'], ['another name', 'an equation in x and y', 'how far apart']]),
  lateAll('ma.s21.18', 1, [25, 30, 40], [['how far out', 'how far at most'], ['how many petals', 'the circle’s radius', 'where it gets to the origin'], ['pick the graph', 'pick the rule', 'what shape']]),
  lateAll('ma.s21.19', 1, [30, 50, 65], [['where it is', 'when it gets there'], ['without t', 'crossing an axis'], ['around a circle or an oval', 'which way it goes', 'when they meet']]),
  lateAll('ma.s21.20', 1, [25, 60, 65], [['how wide', 'where its center is', 'how far apart its pieces are'], ['its equation from the graph', 'its foci'], ['the lines it closes in on', 'pick the graph', 'an oval from its foci', 'drawn with a string']]),
  lateAll('ma.s21.21', 1, [18, 60, 70], [['name it', 'make it a circle'], ['find the center', 'its radius'], ['in disguise', 'how wide it is']]),
]
