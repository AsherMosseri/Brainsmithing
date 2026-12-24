// Independent answers for strand 11, from the prompt's words alone.

import { fadd, feq, fmul, type Frac } from '../../frac.ts'
import { frac, read, type Checker, type Truth } from './read.ts'
import { calculation, exactly, near, solvesQuadratic, times, valueAt, worth } from './algebra.ts'

/** a, b and c of an equation, from the values of (left − right) at 0, 1 and −1. */
function abc(equation: string): [Frac, Frac, Frac] {
  const [l, r] = equation.split(' = '), at = (x: Frac) => exactly(valueAt(l, { x }) - valueAt(r, { x }))
  const y0 = at(frac(0)), y1 = at(frac(1)), y2 = at(frac(-1)), half = frac(1, 2), minus = (f: Frac) => fmul(f, frac(-1))
  return [fadd(fmul(fadd(y1, y2), half), minus(y0)), fmul(fadd(y1, minus(y2)), half), y0]
}
const discriminant = (e: string): Frac => { const [a, b, c] = abc(e); return fadd(fmul(b, b), fmul(frac(-4), fmul(a, c))) }
/** The one whole number that makes the discriminant 0, by trying them. */
function oneSolution(e: string, positive: boolean): Frac {
  const hits: number[] = []
  // b² − 4ac at each k, from three values of (left − right).
  const [l, r] = e.split(' = ').map((x) => calculation(x))
  for (let k = positive ? 1 : -200; k <= 200; k++) {
    const [y0, y1, y2] = [0, 1, -1].map((x) => { const env = { x: frac(x), k: frac(k) }; return l(env) - r(env) })
    if (near(times(y1 - y2, y1 - y2) / 4n, 4n * times((y1 + y2) / 2n - y0, y0))) hits.push(k)
  }
  if (hits.length !== 1) throw new Error(`${hits.length} numbers work in "${e}"`)
  return frac(hits[0])
}
const quadratic = (e: string): Truth => solvesQuadratic(e)
/** Whether a monic quadratic is 0 at both numbers given. */
const builtFrom = (u: string, v: string): Truth => (answer) => [u, v].every((x) => near(valueAt(answer, { x: valueAt(x) }), 0n)) && feq(abc(`${answer} = 0`)[0], frac(1))

export const CHECK_S11: Record<string, Checker> = {
  'ma.s11.01': (p) => read(p, [[/^Solve (.+)\. Give every solution\.$/, quadratic]]),
  'ma.s11.02': (p) => read(p, [[/^Solve (.+)\. Give every solution\.$/, quadratic]]),
  'ma.s11.03': (p) => read(p, [
    // The number that makes the discriminant 0, so the two solutions are the same.
    [/^What number in place of \? makes (.+) \+ \? a perfect square\?/, (e) => { const [, b] = abc(`${e} = 0`); return fmul(fmul(b, b), frac(1, 4)) }],
    [/^Solve (.+) by completing the square\. Give every solution\.$/, quadratic],
  ]),
  'ma.s11.04': (p) => read(p, [[/^Solve (.+) with the quadratic formula\. Give every solution\.$/, quadratic]]),
  'ma.s11.05': (p) => read(p, [
    [/^For what number k does (.+) have exactly one real solution\?$/, (e): Truth => oneSolution(e, false)],
    [/^For what positive number k does (.+) have exactly one real solution\?$/, (e): Truth => oneSolution(e, true)],
    [/^(?:With 0 on the right, what|What) is the discriminant of (.+)\?$/, (e): Truth => discriminant(e)],
  ]),
  'ma.s11.06': (p) => read(p, [[/^Write (.+) in the form a\(x − h\)² \+ k\.$/, worth]]),
  'ma.s11.08': (p) => read(p, [[/^Write (.+) in (?:standard|factored) form\.$/, worth]]),
  'ma.s11.11': (p) => read(p, [
    [/^What is the (sum|product) of the solutions of (.+)\?(?: Answer as a fraction in lowest terms\.)?$/, (w, e): Truth => { const [a, b, c] = abc(e); return w === 'sum' ? fmul(frac(-b.p, b.q), frac(a.q, a.p)) : fmul(c, frac(a.q, a.p)) }],
    [/ = 0 are (.+) and (.+)\. Write/, builtFrom],
  ]),
}
