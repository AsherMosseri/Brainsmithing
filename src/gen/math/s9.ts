// Strand 9: systems. What each skill is for and how long it takes; the
// problems are in later/, a file that loads with a session.

import { late } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S9: readonly MathGenerator[] = [
  late({
    id: 'ma.s9.01', v: 1, kinds: [['see'], ['side'], ['draw', 'pick']], softTime: [14, 20, 35],
    when: 'Seeing where two lines agree.',
    idea: 'A system is two equations that have to be true at once. Every point on a line makes its equation true, so the solution is the point on both lines, where they cross. Parallel lines never cross, so they have no solution. To draw a line, start at its y-intercept and use its slope to find a second point.',
  }),
  late({
    id: 'ma.s9.02', v: 1, kinds: [['alone'], ['multiplied'], ['neither alone']], softTime: [35, 50, 65],
    when: 'Solving a system when one letter is already alone, or nearly.',
    idea: 'If `y = 2x + 1`, then y and `2x + 1` are the same number. So in the other equation, put `2x + 1` in parentheses wherever y was. That leaves one equation with only `x` in it. Solve it, then put `x` back in to find y.',
  }),
  late({
    id: 'ma.s9.03', v: 1, kinds: [['add', 'subtract'], ['one multiplied'], ['both multiplied']], softTime: [30, 50, 70],
    when: 'Solving a system by making one letter cancel.',
    idea: 'Line the equations up and look for a letter with matching numbers. If they’re opposites, like `3y` and `−3y`, add the equations. If they’re the same, subtract. When nothing matches, multiply one equation or both until something does. Every term gets multiplied, the right side too.',
  }),
  late({
    id: 'ma.s9.04', v: 1, kinds: [['none', 'all', 'one'], ['k'], ['cancel']], softTime: [18, 30, 45],
    when: 'Telling when two lines never meet, or are the same line.',
    idea: 'Sometimes both letters cancel. If that leaves something false, like 0 equal to 5, the lines are parallel and there’s no solution. If it’s always true, like 0 equal to 0, both equations are the same line, so every point on it is a solution. If a letter is left, there’s one solution, as usual.',
  }),
  storySkill({
    id: 'ma.s9.05', v: 1, kinds: [['worth', 'apart', 'orders'], ['speeds'], ['mixing']], softTime: [60, 75, 95],
    when: 'Finding two unknown amounts from two facts about them.',
    idea: 'Give each unknown its own letter, and write one equation for each fact. Often one counts things and the other adds up their cost or value. Solve the pair by substitution or elimination, then check which amount the question asks for.',
  }),
  late({
    // 2 was never used: a made-up learner's luck goes by an item's name, and under that one a day in months-more.test.ts came to five seconds over its half hour.
    id: 'ma.s9.06', v: 3, kinds: [['yes'], ['other', 'corner'], ['pick']], softTime: [22, 32, 40],
    when: 'Finding the places where two inequalities are both true.',
    idea: 'Each inequality shades one side of its line. A solution of the system has to be in both shadings, so only the part where they overlap counts. A dashed edge isn’t included, and a solid one is. To check a point, put it in both. The edges meet where the two lines have the same y.',
  }),
  late({
    id: 'ma.s9.07', v: 1, kinds: [['stairs'], ['combine'], []], softTime: [50, 95, 130],
    when: 'Solving for three letters from three equations.',
    idea: 'Get rid of one letter first. Combine two of the equations so it cancels, then combine another two so the same letter cancels again. That leaves two equations with two letters, which you can solve. Put both answers back into an equation with all three to find the last one.',
  }),
  late({
    id: 'ma.s9.08', v: 1, kinds: [['see', 'see once'], ['twice', 'once'], ['none']], softTime: [18, 70, 90],
    when: 'Finding where a line meets a parabola.',
    idea: 'Where they meet, both have the same y, so set the two expressions equal. Get 0 on one side and solve the quadratic for `x`. Put each `x` in the line’s equation to find its y. A line can meet a parabola twice, touch it once, or miss it.',
  }),
]
