// Independent answers for strand 21, last part. A path is followed point by
// point, a curve's points are tried in its equation, and foci are held to what
// they're for: from one to the curve and on to the other is always as far.

import { choices, theOne } from './plane.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
import { find } from './see.ts'
import { close, valueAt } from './value.ts'

type XY = [number, number]
const far = (p: XY, q: XY) => Math.hypot(p[0] - q[0], p[1] - q[1])
const pairOf = (a: string): XY => { const t = /^\((.+), (.+)\)$/.exec(a); if (!t) throw new Error(`"${a}" isn't a pair`); return [valueAt(t[1]), valueAt(t[2])] }
const isAt = ([x, y]: XY): Truth => (a) => { const [s, t] = pairOf(a); return close(s, x) && close(t, y) }
const round = (x: number) => whole(Math.round(x * 1e6) / 1e6)
const only = (given: readonly string[], ok: (c: string) => boolean): string => { const hits = given.filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return hits[0] }
/** How far an equation in x and y is from true at a point. */
const gap = (eq: string) => { const [l, r] = eq.split(' = '); return ([x, y]: XY) => valueAt(l, { x, y }) - valueAt(r, { x, y }) }
/** Whether an equation is true all along a path and false next to it. */
const follows = (at: (t: number) => XY): Truth => (eq) => { const g = gap(eq); return [-2.3, -1.1, 0.4, 0.9, 1.7, 2.8].every((t) => { const [x, y] = at(t); return Math.abs(g([x, y])) < 1e-8 && (Math.abs(g([x + 0.13, y + 0.29])) > 1e-4 || Math.abs(g([x - 0.21, y + 0.17])) > 1e-4) }) }
const mover = (x: string, y: string) => (t: number): XY => [valueAt(x, { t }), valueAt(y, { t })]
/** The only whole t, or tenth of one, at which something is true. */
const onlyTime = (ok: (t: number) => boolean) => { const hits = Array.from({ length: 1201 }, (_, i) => (i - 200) / 10).filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} times fit`); return hits[0] }
/** A, C, D, E and the plain number of Ax² + Cy² + Dx + Ey + F, read off from what the equation comes to at a few points. */
function numbersOf(eq: string): { A: number; C: number; D: number; E: number; F: number } {
  const g = gap(eq), F = g([0, 0]), A = (g([1, 0]) + g([-1, 0])) / 2 - F, C = (g([0, 1]) + g([0, -1])) / 2 - F
  if (Math.abs(g([1, 1]) - (A + C + (g([1, 0]) - F - A) + (g([0, 1]) - F - C) + F)) > 1e-9) throw new Error('something else in it')
  return { A, C, D: g([1, 0]) - F - A, E: g([0, 1]) - F - C, F }
}
/** The middle of a curve, and how far it goes across and up from there: null where it doesn't cross. */
function boxOf(eq: string): { mid: XY; a: number | null; b: number | null } {
  const { A, C, D, E, F } = numbersOf(eq), h = -D / (2 * A), k = -E / (2 * C), left = A * h * h + C * k * k - F, root = (x: number) => (x > 0 ? Math.sqrt(x) : null)
  if (left === 0) throw new Error('only a point')
  return { mid: [h, k], a: root(left / A), b: root(left / C) }
}
const kindOf = (eq: string): string => { const { A, C } = numbersOf(eq); if (A && C) { const { a, b } = boxOf(eq); if (A * C > 0 && !(a && b)) throw new Error('nothing there') } return !A || !C ? 'Parabola' : A * C < 0 ? 'Hyperbola' : close(A, C) ? 'Circle' : 'Ellipse' }
/** Places on a curve about the origin, off its axes. */
function placesOn(eq: string): XY[] {
  const { A, C, F } = numbersOf(eq), { a, b } = boxOf(eq), xs = [0.2, 0.45, 0.7, 0.9].map((k) => (a && b ? k * a : a ? a / k : (k * 10)))
  return xs.flatMap((x): XY[] => { const y = Math.sqrt((-F - A * x * x) / C); return [[x, y], [-x, y]] })
}
/** Whether two points are a curve's foci: the two ways added, or taken apart, come to the same everywhere. */
function areFoci(eq: string, p: XY, q: XY): boolean {
  const on = placesOn(eq), two = boxOf(eq), way = two.a && two.b ? (s: XY) => far(s, p) + far(s, q) : (s: XY) => Math.abs(far(s, p) - far(s, q))
  if (on.length < 4) throw new Error('too few places to try')
  return on.every((s) => close(way(s), way(on[0]), 1e-7))
}
const onGrid = (w: string): XY => { const x = /(\d+) squares? (right|left)/.exec(w), y = /(\d+) squares? (up|down)/.exec(w); if (!x && !y && !/the origin/.test(w)) throw new Error(`no place in "${w}"`); return [x ? +x[1] * (x[2] === 'right' ? 1 : -1) : 0, y ? +y[1] * (y[2] === 'up' ? 1 : -1) : 0] }
/** Whether an equation draws a curve told by its words. */
function drawsIt(eq: string, words: string): boolean {
  const g = gap(eq), on = (s: string) => s.split('; ').map(onGrid), true_ = (p: XY) => Math.abs(g(p)) < 1e-9
  const oval = /An oval\. Its ends to the left and right: (.+?)\. Its lowest and highest places: (.+?)\./.exec(words)
  const { A, C } = numbersOf(eq)
  if (oval) { const [p, q] = on(oval[1]), [s, t] = on(oval[2]), { mid } = boxOf(eq); return A * C > 0 && [p, q, s, t].every(true_) && close(mid[0], (p[0] + q[0]) / 2) && close(mid[1], (s[1] + t[1]) / 2) }
  const [turns] = find(words, /They turn (.+?)\. They close/), [up] = find(words, /The rising one goes through: (.+?)\./), [down] = find(words, /The falling one: (.+?)\./), ends = turns.split(' and ').reduce<string[]>((s, w) => (/(right|left)[^;]*$/.test(s.at(-1) ?? '') && !/(up|down)/.test(s.at(-1)!) && /^\d+ squares? (up|down)/.test(w) ? [...s.slice(0, -1), `${s.at(-1)} and ${w}`] : [...s, w]), []).map(onGrid)
  // Far out along the dashed lines the squares cancel, so there the left side is 0.
  return A * C < 0 && ends.length === 2 && ends.every(true_) && [...on(up), ...on(down)].every((p) => close(valueAt(eq.split(' = ')[0], { x: p[0], y: p[1] }), 0))
}

export const CHECK_S21_CURVES: Readonly<Record<string, Checker>> = {
  'ma.s21.19': (p, _d, given) => read(p, [
    [/^A dot moves so that x = (.+) and y = (.+)\. What point \(x, y\) is it at when t is (\d+)\?$/, (x, y, t) => isAt(mover(x, y)(+t))],
    [/^A dot moves so that x = (.+) and y = (.+)\. At what t is it at (\(.+\))\?$/, (x, y, at) => whole(onlyTime((t) => far(mover(x, y)(t), pairOf(at)) < 1e-9))],
    [/^A dot moves so that x = (.+) and y = (.+)\. What equation in x and y does its path have\?$/, (x, y) => follows(mover(x, y))],
    [/^A dot moves so that x = (.+) and y = (.+)\. At what point does it cross the ([xy])-axis\?$/, (x, y, axis) => { const go = mover(x, y); return isAt(go(onlyTime((t) => Math.abs(go(t)[axis === 'y' ? 0 : 1]) < 1e-9))) }],
    [/^A dot moves so that x = (.+) and y = (.+), from t = 0 on\. What does it do\?$/, (x, y) => { const go = mover(x, y), [a, b] = go(0), [c, d] = go(0.05), start = a > 1e-9 ? 'on the right' : a < -1e-9 ? 'on the left' : b > 0 ? 'at the top' : 'at the bottom'; return only(given!, (s) => s === `Starts ${start}, goes ${a * d - b * c > 0 ? 'counter' : ''}clockwise`) }],
    [/After t seconds, one is at x = (.+), y = (.+)\. The other is at x = (.+), y = (.+)\. After how many seconds (?:are they in the same place|do they meet|do they bump)\?$/, (a, b, c, d) => whole(onlyTime((t) => t >= 0 && far(mover(a, b)(t), mover(c, d)(t)) < 1e-9))],
  ]),
  'ma.s21.20': (p, d) => read(p, [
    [/^How (wide|tall) is the oval (.+), all the way (?:across|up)\?$/, (w, eq) => { const g = gap(eq), at = Array.from({ length: 300 }, (_, i) => i / 10).filter((s) => Math.abs(g(w === 'wide' ? [s, 0] : [0, s])) < 1e-9); if (at.length !== 1) throw new Error('not one end'); return round(2 * at[0]) }],
    [/^A curve has the equation (.+)\. What point is its center\?$/, (eq) => isAt(boxOf(eq).mid)],
    [/^The curve (.+) is in two pieces\. How far apart are the points where they turn\?$/, (eq) => { const { a, b } = boxOf(eq); if ((a === null) === (b === null)) throw new Error('not two pieces'); return round(2 * (a ?? b!)) }],
    [/^What equation has this graph\?$/, () => (a) => drawsIt(a, d)],
    [/^A curve has the equation (.+)\. How far is each focus from its center, in simplest radical form\?$/, (eq) => (a) => { const c = valueAt(a); return areFoci(eq, [c, 0], [-c, 0]) !== areFoci(eq, [0, c], [0, -c]) }],
    [/^Far from its center, the curve (.+) gets closer and closer to two lines\. What is the exact value of the rising one’s slope\?$/, (eq) => (s) => { const { A, C, F } = numbersOf(eq), x = 1e6; return Math.abs(valueAt(s) - Math.sqrt((-F - A * x * x) / C) / x) < 1e-8 }],
    [/^Which is the graph of (.+)\?$/, (eq) => theOne(choices(d), (w) => drawsIt(eq, w))],
    [/^An oval has its center at the origin\. It goes as far as (\(.+?\)), and its foci are at (\(.+?\)) and (\(.+?\))\. What equation does it have\?$/, (end, p1, p2) => (a) => Math.abs(gap(a)(pairOf(end))) < 1e-9 && far(pairOf(end), [0, 0]) >= Math.max(boxOf(a).a!, boxOf(a).b!) - 1e-9 && areFoci(a, pairOf(p1), pairOf(p2))],
    [/ (\d+) (?:inches|feet) apart\. A (?:string|rope) (\d+) (?:inches|feet) long .* How (long|wide) is the oval, at its (?:longest|narrowest)\?$/, (c, s, w) => tied(+c, +s, w)],
    [/heard at another, (\d+) meters away\. .* goes (\d+) meters from one to the other, wherever it bounces\. How (long|wide) is the oval, at its (?:longest|narrowest)\?$/, (c, s, w) => tied(+c, +s, w)],
  ]),
  'ma.s21.21': (p, _d, given) => read(p, [
    [/^What kind of curve is (.+)\?$/, (eq) => only(given!, (c) => c === kindOf(eq))],
    [/^The graph of (.+) is a circle\. What is k\?$/, (eq) => { const hits = Array.from({ length: 61 }, (_, i) => i - 30).filter((k) => { const e = eq.replace(/k(?=[xy])/, `(${k})`), { A, C } = numbersOf(e); return A && C && A * C > 0 && kindOf(e) === 'Circle' }); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return whole(hits[0]) }],
    [/^A curve has the equation (.+)\. What point is its center\?$/, (eq) => { const { mid, a, b } = boxOf(eq); if (!a || !b) throw new Error('nothing there'); return isAt(mid) }],
    [/^A circle has the equation (.+)\. How long is its radius\?$/, (eq) => { if (kindOf(eq) !== 'Circle') throw new Error('no circle'); return round(boxOf(eq).a!) }],
    [/^An ellipse has the equation (.+)\. How (wide|tall) is it, all the way (?:across|up)\?$/, (eq, w) => { if (kindOf(eq) !== 'Ellipse') throw new Error('no ellipse'); const { a, b } = boxOf(eq); return round(2 * (w === 'wide' ? a! : b!)) }],
  ]),
}
/** An oval from the length of its string: go out from the middle until the string is tight. */
function tied(c: number, s: number, w: string) {
  const p: XY = [-c / 2, 0], q: XY = [c / 2, 0], at = (u: number): XY => (w === 'long' ? [u, 0] : [0, u])
  let lo = 0, hi = s
  for (let i = 0; i < 200; i++) { const u = (lo + hi) / 2; if (far(at(u), p) + far(at(u), q) < s - 1e-12) lo = u; else hi = u }
  return round(2 * lo)
}
