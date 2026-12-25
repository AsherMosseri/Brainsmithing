// Strand 8: functions and lines. What each skill is for and how long it takes;
// the problems themselves are in later/, a file that loads with a session.

import { late } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

export const S8: readonly MathGenerator[] = [
  late({
    id: 'ma.s8.01', v: 1, kinds: [['yes'], ['list', 'k'], ['graphs']], softTime: [14, 18, 20],
    when: 'Telling whether each input has just one output.',
    idea: 'It’s a function when no input has two different outputs. Two inputs may share an output. On a graph, a function is never in two places with one straight above the other. The domain is all the inputs, the first numbers. The range is all the outputs.',
  }),
  late({
    id: 'ma.s8.02', v: 1, kinds: [['put'], ['solve', 'square'], ['shift', 'two']], softTime: [12, 22, 32],
    when: 'Reading and using f(x), the usual way to name a rule.',
    idea: '`f(x)` is read “f of x”. It isn’t f times x: f is the name of a rule, and what’s in the parentheses goes in. If `f(x) = 3x + 1`, then `f(4)` is 3 × 4 + 1 = 13. `f(x) = 13` says the output is 13.',
  }),
  late({
    id: 'ma.s8.03', v: 1, kinds: [['domain', 'range', 'turn'], ['open', 'arrow', 'arrow, range'], ['curve', 'curve, across']], softTime: [18, 25, 30],
    when: 'Saying how far a graph reaches, across and up.',
    idea: 'The domain is how far a graph goes from left to right, and the range is how far it goes from bottom to top. Its lowest or highest place can be a turn, not an end. A filled circle counts its number, so use ≤ or ≥. An open one leaves it out, so use < or >. An arrow keeps going for good.',
  }),
  late({
    id: 'ma.s8.04', v: 1, kinds: [['graph', 'level'], ['points'], ['k', 'flat']], softTime: [14, 22, 30],
    when: 'Measuring how steep a line is, and which way it goes.',
    idea: 'Slope is rise over run: how far a line goes up for each step to the right. Between two points, it’s the change in y over the change in x, in the same order. On a graph, use places where the line goes through grid points. A falling line’s slope is negative, and a flat line’s is 0. An upright line has none: it’s undefined.',
  }),
  late({
    id: 'ma.s8.05', v: 1, kinds: [['read', 'make', 'mark'], ['graph', 'rearrange'], ['pick']], softTime: [14, 28, 35],
    when: 'Reading a line’s slope and starting height from its equation.',
    idea: 'In `y = mx + b`, `m` is the slope and `b` is the y-intercept, the height where the line crosses the y-axis. To draw `y = 2x − 3`, start at −3 on the y-axis, then go 2 up for each 1 to the right.',
  }),
  late({
    id: 'ma.s8.06', v: 1, kinds: [['make', 'read'], ['open'], ['through', 'at']], softTime: [18, 28, 40],
    when: 'Writing a line from its slope and any one point.',
    idea: 'The line with slope `m` through the point `(h, k)` is `y − k = m(x − h)`. The coordinates are taken away, so a negative one turns into adding. Through `(−2, 5)` with slope 3, it’s `y − 5 = 3(x + 2)`. Multiply out: `y − 5 = 3x + 6`. Then add 5: `y = 3x + 11`.',
  }),
  late({
    id: 'ma.s8.07', v: 1, kinds: [['cross'], ['slope'], ['write', 'both', 'pick']], softTime: [16, 24, 40],
    when: 'Finding where a line crosses the axes, and writing it without fractions.',
    idea: 'In standard form, `Ax + By = C`, both letters are on one side and there are no fractions. On the x-axis y is 0, and on the y-axis x is 0. In `2x + 3y = 12`, putting 0 for y leaves `2x = 12`, so x is 6. Putting 0 for x leaves `3y = 12`, so y is 4.',
  }),
  late({
    id: 'ma.s8.08', v: 1, kinds: [['start known'], ['line'], ['fraction', 'flat']], softTime: [28, 40, 50],
    when: 'Finding the one line that goes through two points.',
    idea: 'Two points give the slope: the change in y over the change in x. Then put either point in `y = mx + b` and solve for `b`. Check with the other point. If both x values are the same, the line goes straight up, and it’s written `x = 3`, or whatever that number is.',
  }),
  late({
    id: 'ma.s8.09', v: 1, kinds: [['slope', 'yes'], ['line'], ['standard']], softTime: [14, 38, 55],
    when: 'Writing lines that never meet, or that cross at a right angle.',
    idea: 'Parallel lines have the same slope. For a perpendicular line, turn the slope upside down and change its sign, so `−3/4` becomes `4/3`. A whole number is over 1: 2 is `2/1`, so it becomes `−1/2`. Then use the new slope and the given point to find the y-intercept.',
  }),
  late({
    id: 'ma.s8.10', v: 1, kinds: [['yes'], ['gap'], ['rule']], softTime: [16, 28, 45],
    when: 'Telling from a table whether points lie on one line.',
    idea: 'On a line, the slope between any two points is the same. So for each pair of neighbors in a table, divide the change in y by the change in x. Look at both rows: y going up evenly isn’t enough if x doesn’t.',
  }),
  storySkill({
    id: 'ma.s8.11', v: 1, kinds: [['meaning', 'rate'], ['start', 'equation'], ['ahead']], softTime: [25, 35, 45],
    when: 'Saying what a line’s two numbers mean in a real situation.',
    idea: 'In a story, the slope is how much y changes each time x goes up by 1: a price for each ticket, or a speed. The y-intercept is what y is when x is 0: a starting amount or a fixed fee. The units show which is which.',
  }),
  late({
    id: 'ma.s8.12', v: 1, kinds: [['yes'], ['graph', 'solve', 'turned'], ['pick']], softTime: [16, 32, 38],
    when: 'Showing every point where y is more, or less, than a line.',
    idea: '`y > 2x + 1` is true at every point above the line, so shade above. For less than, shade below. The edge is dashed for < and >, since its own points don’t count, and solid for ≤ and ≥. Get y alone first, and turn the sign around if you divide by a negative: < becomes >, and > becomes <.',
  }),
  late({
    id: 'ma.s8.13', v: 1, kinds: [['join', 'read'], ['rule'], ['charge', 'charge, none over', 'pick']], softTime: [12, 22, 28],
    when: 'Following a rule that changes from one part to the next.',
    idea: 'A piecewise function has different rules for different inputs. Find which part the input belongs to, then use only that rule. Where two parts meet, the one with ≤ or ≥ includes the number: on a graph, it has the filled circle. A step function jumps. If a price is for every 15 minutes, 16 minutes counts as two of them.',
  }),
  late({
    id: 'ma.s8.14', v: 1, kinds: [['vertex'], ['a', 'value'], ['range', 'pick']], softTime: [16, 24, 30],
    when: 'Reading and picking out the V-shaped graphs that bars make.',
    idea: 'The graph of `y = |x|` is a V with its corner at the origin. In `y = 2|x − 3| + 1`, the corner is where the bars are 0, at `x = 3`, and the 1 lifts it: `(3, 1)`. The 2 makes the sides steeper: 2 up for each 1 across. A negative number in front turns the V upside down.',
  }),
  late({
    id: 'ma.s8.15', v: 1, kinds: [['zero', 'use'], ['rule'], ['which', 'two']], softTime: [15, 28, 40],
    when: 'Finding any term of a sequence that goes up or down evenly.',
    idea: 'When each term adds the same number, that number multiplies n, just like a slope. In 5, 8, 11, … each step adds 3, so the rule has `3n`. The first term is 5 and 3 × 1 is 3, so add 2: `a(n) = 3n + 2`.',
  }),
]
