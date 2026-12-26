// Independent answers for the last of strand 11: points tried in an answer's
// own equation, and inequalities tried at a great many numbers.

import { frac } from '../../frac.ts'
import { exactly, valueAt } from './algebra.ts'
import { bowl, bowlAt, choices, isPair, lineShowing, solvesInequality, theOne, trueAt, pairIn } from './plane.ts'
import { numbersIn } from './poly.ts'
import { read, type Checker } from './read.ts'
import { STORIES } from './story.ts'

const num = (s: string) => Number(s.replace('−', '-'))
/** Whether an equation is true at some points, and not a bit above them. */
const through = (ps: readonly (readonly [number, number])[]) => (answer: string): boolean => ps.every(([x, y]) => trueAt(answer, { x: frac(x), y: frac(2 * y, 2) }) && !trueAt(answer, { x: frac(x), y: frac(14 * y + 2, 14) }))
const PT = String.raw`\((−?\d+), (−?\d+)\)`
/** The lowest or highest whole-number place, by trying them. */
const turnOf = (e: string): [number, number] => { const [a, b, c] = numbersIn(e), at = (x: number) => a * x * x + b * x + c; for (let x = -40; x <= 40; x++) if (at(x - 1) === at(x + 1)) return [x, at(x)]; throw new Error('no turn') }
const solve: [RegExp, (...m: string[]) => ReturnType<Checker>] = [/^Solve ([^.]+)\.(?: The graph shows .+\.)?$/, (e) => solvesInequality(e)]

export const CHECK_S11_LATER: Readonly<Record<string, Checker>> = {
  'ma.s11.07': (p, picture) => read(p, [
    [/^Mark the vertex of y = (.+)\.$/, (e) => { const [x, y] = turnOf(e); return { value: frac(x), up: frac(y) } }],
    [new RegExp(`^A parabola opens \\w+ and goes through ${PT} and ${PT}\\. What is the equation of its axis of symmetry\\?$`), (a, _, b) => (answer) => { const x = frac((num(a) + num(b)) / 2); return [0, 5].every((y) => trueAt(answer, { x, y: frac(y) })) && !trueAt(answer, { x: frac(x.p * 2n + 1n, 2n), y: frac(0) }) }],
    [/^What is the vertex of y = (.+)\? Answer as a point, \(x, y\)\.$/, (e) => isPair(...turnOf(e).map((x) => frac(x)))],
    [/^What is the equation of this parabola\?$/, () => { const c = bowl(picture)!; return through([-1, 0, 1, 2, 3].map((x) => [x * 2, bowlAt(c, x * 2)] as const)) }],
    [/^At what x does the graph of y = (.+) cross the x-axis\? List every one\.$/, (e) => (answer) => { const xs = answer.split(', ').map((x) => valueAt(x)); return xs.length === 2 && xs[0] !== xs[1] && xs.every((x) => valueAt(e, { x }) === 0n) }],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(choices(picture), (w) => { const c = bowl(w)!; return [c.turn, ...c.on].every((q) => Number(exactly(valueAt(e, { x: frac(q.x) })).p) === q.y) })],
    // Its height at the turn, wherever the answer puts it, and 0 at the crossings.
    [/^A parabola crosses the x-axis at (.+) and (.+)\. Its (?:lowest|highest) point is at a height of (.+)\. What is its equation\?$/, (a, b, k) => through([[num(a), 0], [num(b), 0], [(num(a) + num(b)) / 2, num(k)]])],
    [new RegExp(`^A parabola has its vertex at ${PT} and goes through ${PT}\\. What other point on it is at the same height\\? Answer as \\(x, y\\)\\.$`), (h, _, x, y) => (answer) => { const [u, v] = pairIn(answer).map((f) => Number(f.p) / Number(f.q)); return v === num(y) && u !== num(x) && Math.abs(u - num(h)) === Math.abs(num(x) - num(h)) }],
  ]),
  'ma.s11.09': STORIES['ma.s11.09'].check,
  'ma.s11.10': (p, picture) => read(p, [
    solve,
    [/^Which number line shows the solution of (.+)\?$/, (e) => lineShowing(e, picture)],
  ]),
  'ma.s11.12': STORIES['ma.s11.12'].check,
}
