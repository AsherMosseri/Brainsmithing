// Independent answers for strand 9. A system's solution is tested in every one
// of its equations, and how many solutions there are is worked out apart, from
// where each line is at x = 0 and x = 1.

import { frac, type Frac } from '../../frac.ts'
import { crossing, near, valueAt, type Env } from './algebra.ts'
import { agreeOnField, bowl, bowlAt, choices, edges, fieldOf, heldAt, inShade, isPair, over, pairIn, sameField, theOne, trueAt, type Edge } from './plane.ts'
import { read, type Checker, type Truth } from './read.ts'
import { tryAll } from './s8.ts'
import { find } from './see.ts'
import { STORIES } from './story.ts'

/** A line's heights at x = 0 and x = 1: all there is to know about it. */
const line = (equation: string, env: Env = {}): [bigint, bigint] => [0, 1].map((x) => { const v = crossing(equation, 'y', { ...env, x: frac(x) }); if (typeof v === 'string') throw new RangeError('upright'); return v }) as [bigint, bigint]
type Kind = 'one' | 'no solution' | 'every point on the line'
const kindOf = (one: string, two: string, env: Env = {}): Kind => {
  const [a, b] = [line(one, env), line(two, env)]
  return !near(a[1] - a[0], b[1] - b[0]) ? 'one' : near(a[0], b[0]) ? 'every point on the line' : 'no solution'
}
const system = (one: string, two: string): Truth => {
  const kind = kindOf(one, two)
  return (answer) => { if (kind !== 'one' || !answer.startsWith('(')) return answer === kind; const [x, y] = pairIn(answer); return trueAt(one, { x, y }) && trueAt(two, { x, y }) }
}
const SCAN = Array.from({ length: 121 }, (_, i) => ({ x: (i % 11) - 5, y: Math.floor(i / 11) - 5 }))
/** The one crossing on two drawn lines, found by trying them all; null when the lines are parallel. */
function shared([a, b]: Edge[]): { x: number; y: number } | null {
  if ((a.b.y - a.a.y) * (b.b.x - b.a.x) === (b.b.y - b.a.y) * (a.b.x - a.a.x)) return null
  const hits = SCAN.filter((p) => over(a, p) === 0 && over(b, p) === 0)
  if (hits.length !== 1) throw new Error(`${hits.length} crossings are on both lines`)
  return hits[0]
}
const onEdge = (e: Edge, equation: string): boolean => [e.a, e.b].every((p) => trueAt(equation, { x: frac(p.x), y: frac(p.y) }))
const asLine = (inequality: string) => inequality.replace(/[<>≤≥]/, '=')
/** The points in an answer: all different, each where both are, and as many as there are. */
const allMeet = (gap: (x: number) => number, count: number, at: (x: Frac, y: Frac) => boolean) => (answer: string): boolean => {
  if (answer === 'no solution') return count === 0
  const ps = answer.slice(1, -1).split('), (').map((s) => pairIn(`(${s})`))
  return ps.length === count && new Set(ps.map(([x]) => `${x.p}/${x.q}`)).size === count && ps.every(([x, y]) => Math.abs(gap(Number(x.p) / Number(x.q))) < 1e-9 && at(x, y))
}
/** How many times a quadratic is 0, from its values at 0, 1 and 2. */
const roots = (g: (x: number) => number): number => { const c = g(0), a = (g(2) - 2 * g(1) + c) / 2, b = g(1) - a - c, d = b * b - 4 * a * c; return Math.abs(d) < 1e-9 ? 1 : d > 0 ? 2 : 0 }
const num = (v: bigint): number => Number(v / 10n ** 25n) / 1e15

export const CHECK_S9: Record<string, Checker> = {
  'ma.s9.01': (p, d) => read(p, [
    [/^(What is|Mark) the solution of the system these two lines show/, (how) => {
      const at = shared(edges(d))
      if (how === 'Mark') return { value: frac(at!.x), up: frac(at!.y) }
      return at ? isPair(frac(at.x), frac(at.y)) : (answer) => answer === 'no solution'
    }],
    [/^Mark the point where (.+) and (.+) cross\.$/, (a, b) => {
      const hits = SCAN.filter((q) => [a, b].every((e) => trueAt(e, { x: frac(q.x), y: frac(q.y) })))
      if (hits.length !== 1) throw new Error(`${hits.length} crossings fit`)
      return { value: frac(hits[0].x), up: frac(hits[0].y) }
    }],
    [/^Which graph shows the system (.+) and (.+)\?$/, (a, b) => theOne(choices(d), (w) => { const [e, f] = edges(w); return (onEdge(e, a) && onEdge(f, b)) || (onEdge(e, b) && onEdge(f, a)) })],
  ]),
  'ma.s9.02': (p) => read(p, [[/^Solve (.+) and (.+)\. Answer as \(x, y\)\.$/, system]]),
  'ma.s9.03': (p) => read(p, [[/^Solve (.+) and (.+)\. Answer as \(x, y\)\.$/, system]]),
  'ma.s9.04': (p) => read(p, [
    [/^Solve (.+) and (.+)\. Answer as \(x, y\), no solution, or every point on the line\.$/, system],
    [/^For what number k (?:do|are) (.+) and (.+) (have no solution|the same line)\?$/, (a, b, how) => tryAll((k) => { try { return kindOf(a, b, { k: frac(k) }) === (how === 'the same line' ? 'every point on the line' : 'no solution') } catch (e) { if (e instanceof RangeError) return false; throw e } }, 40)],
  ]),
  'ma.s9.05': STORIES['ma.s9.05'].check,
  'ma.s9.06': (p, d) => read(p, [
    [/^Is \((.+), (.+)\) a solution of the system (.+) and (.+)\?$/, (x, y, a, b) => [a, b].every((s) => heldAt(s, { x: valueAt(x), y: valueAt(y) }))],
    [/^At what point do the edges of (.+) and (.+) meet\? Answer as \(x, y\)\.$/, (a, b) => system(asLine(a), asLine(b))],
    [/^One inequality this graph shows is (.+)\. What’s the other\? Write it with y alone on the left\.$/, (given) => {
      const es = edges(d), [one, two] = find(d, /The part (.+? line A) and (.+? line B) is shaded\./)
      const mine = es.findIndex((e) => onEdge(e, asLine(given)))
      return sameField(inShade(d.replace(/The part .+? is shaded\./, `The part ${mine === 0 ? two : one} is shaded.`)))
    }],
    [/^Which graph shows the system (.+) and (.+)\?$/, (a, b) => theOne(choices(d), (w) => agreeOnField(inShade(w), (q) => fieldOf(a)(q) && fieldOf(b)(q)) && [a, b].every((s) => edges(w).some((e) => onEdge(e, asLine(s)) && e.dashed === /[<>]/.test(s))))],
  ]),
  'ma.s9.07': (p) => read(p, [[/^Solve (.+), (.+) and (.+)\. Answer as \(x, y, z\)\.$/, (...all): Truth => {
    const at = (e: string, x: number, y: number, z: number) => num(valueAt(e.split(' = ')[0], { x: frac(x), y: frac(y), z: frac(z) })), [u, v, w] = all.map((e) => [at(e, 1, 0, 0), at(e, 0, 1, 0), at(e, 0, 0, 1)])
    // One solution: the three rows of numbers don't lie flat.
    const flat = u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])
    if (Math.abs(flat) < 1e-9) throw new Error('more or fewer than one solution')
    return (answer) => { const [x, y, z] = pairIn(answer); return all.every((e) => trueAt(e, { x, y, z })) }
  }]]),
  'ma.s9.08': (p, d) => read(p, [
    [/^Where do this line and curve meet\?/, () => {
      const c = bowl(d)!, [e] = edges(d), up = (x: number) => e.a.y + ((e.b.y - e.a.y) / (e.b.x - e.a.x)) * (x - e.a.x), gap = (x: number) => bowlAt(c, x) - up(x)
      return allMeet(gap, roots(gap), (x, y) => Math.abs(up(Number(x.p) / Number(x.q)) - Number(y.p) / Number(y.q)) < 1e-9)
    }],
    [/^Solve y = (.+) and (.+)\. Give every solution as \(x, y\), or say no solution\.$/, (curve, l) => {
      const [y0, y1] = line(l).map(num), gap = (x: number) => { const at = frac(Math.round(x * 1000), 1000); return num(valueAt(curve, { x: at })) - (y0 + (y1 - y0) * x) }
      return allMeet(gap, roots(gap), (x, y) => trueAt(l, { x, y }) && trueAt(`y = ${curve}`, { x, y }))
    }],
  ]),
}
