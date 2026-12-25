// Independent answers for strand 19. Moves are done with their own formulas
// (the nearest point on a mirror, a turn by sine and cosine), drawn ones are
// found by trying every move, and circles and parabolas are tested by
// measuring from their centers and focuses.

import { frac } from '../../frac.ts'
import { near, valueAt } from './algebra.ts'
import { around, areaOf, close, dist, halfOf, mirrorIn, moved, real, samePlace, seek, shapesIn, sliding, spin, stretch, takes, turnIn, wholeRoot, type Move, type P } from './figure.ts'
import { choices, pairIn, theOne, toNumber, edges, sameLineAs, trueAt } from './plane.ts'
import { read, type Checker, type Truth } from './read.ts'
import { all, gridPoint } from './see.ts'

const n = (s: string): number => Number(s.replace('−', '-'))
const F = (x: number) => frac(Math.round(x * 5040), 5040)
const pts = (s: string): P[] => all(s, /\((−?\d+), (−?\d+)\)/).map(([x, y]) => ({ x: n(x), y: n(y) }))
const placeOf = (answer: string): P => { const [x, y] = pairIn(answer).map(toNumber); return { x, y } }
/** An answer that has to be this point. */
const lands = (p: P): Truth => (answer) => samePlace(placeOf(answer), p)
const marks = (p: P): Truth => ({ value: F(p.x), up: F(p.y) })
const point = (d: string, name = 'P'): P => { const { x, y } = gridPoint(d, name); return { x: toNumber(x), y: toNumber(y) } }
/** The graph where a move takes the dashed shape onto the shaded one. */
const drawnBy = (d: string, f: Move): string => theOne(choices(d), (w) => takes(f, ...moved(w)))
/** The one move of a few that takes a picture's first shape onto its second, corner by corner. */
const found = (d: string, moves: readonly Move[]): Move => { const [from, to] = moved(d), hits = moves.filter((f) => from.every((p, i) => samePlace(f(p), to[i]))); if (hits.length !== 1) throw new Error(`${hits.length} moves fit`); return hits[0] }
const NEAR = Array.from({ length: 25 }, (_, i) => i - 12)
const by = (w: string): number => { const [a, b = '1'] = w.split('/'); return n(a) / n(b) }
/** The moves in a sentence, in order. */
const inOrder = (s: string): Move[] => [...s.matchAll(/is reflected over (?:the line )?(the [xy]-axis|[xy] = −?[\dx]+)|over (the [xy]-axis|[xy] = −?[\dx]+)|turns (\d+°(?: \w+)?) about the origin|slides ([^,.]+)/g)].map(([, a, b, t, w]) => (a || b ? mirrorIn(a ?? b) : t ? spin(turnIn(t)) : sliding(w)))
const after = (fs: readonly Move[], p: P): P => fs.reduce((q, f) => f(q), p)

/** How many mirrors a shape has: every grid slope is tried through its balance point. */
function folds(ps: readonly P[]): number {
  const c = { x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length }, seen = new Set<string>()
  for (let dx = 0; dx <= 24; dx++) for (let dy = -24; dy <= 24; dy++) {
    if ((!dx && dy !== 1) || (dx && gcd(dx, Math.abs(dy)) !== 1)) continue
    const f: Move = (p) => { const t = (-dy * (p.x - c.x) + dx * (p.y - c.y)) / (dx * dx + dy * dy); return { x: p.x + 2 * t * dy, y: p.y - 2 * t * dx } }
    if (takes(f, ps, ps)) seen.add(`${dx} ${dy}`)
  }
  return seen.size
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
const SIDES: Record<string, number> = { triangle: 3, square: 4, pentagon: 5, hexagon: 6, octagon: 8, nonagon: 9, decagon: 10 }
const sidesIn = (w: string): number => { const m = /with (\d+) sides/.exec(w); return m ? Number(m[1]) : SIDES[w.replace('regular ', '')] }
/** The whole degrees less than a full turn that put a regular shape's corners back on its corners. */
const turnsOf = (k: number): number[] => { const ps = Array.from({ length: k }, (_, i) => spin((360 * i) / k)({ x: 1, y: 0 })); return Array.from({ length: 359 }, (_, i) => i + 1).filter((t) => takes(spin(t), ps, ps)) }

/** Left side less right side of an equation in x and y. */
const gap = (equation: string) => (x: number, y: number): number => { const [l, r] = equation.split(' = '), env = { x: F(x), y: F(y) }; return real(l, env) - real(r, env) }
/** A circle's center and its radius squared, from an equation in any form: the one place it's the same on both sides of. */
function ringOf(equation: string): { c: P; sq: number } {
  const g = gap(equation), even = (at: (t: number) => number) => (k: number) => [1, 2.5].every((t) => close(at(k + t), at(k - t)))
  const x = Number(seek(even((t) => g(t, 0)), -20, 20).p), y = Number(seek(even((t) => g(0, t)), -20, 20).p)
  return { c: { x, y }, sq: -g(x, y) }
}
const RING = String.raw`Write its equation as \(x − h\)² \+ \(y − k\)² = r²\.`
const isRing = (c: P, sq: number): Truth => (answer) => { const g = gap(answer); return [[0, 0], [1, 0], [0, 1], [3, -2], [-4, 5]].every(([x, y]) => close(g(x, y), dist(c, { x, y }) ** 2 - sq)) }
/** A parabola's height at an x. */
const height = (equation: string) => (x: number): number => real(equation.replace(/^y = /, ''), { x: F(x) })
/** Whether a place and a flat line are equally far from every point tried on a curve. */
const evenly = (h: (x: number) => number, focus: P, line: number): boolean => [-7, -2, 0, 1, 3, 8].every((x) => close(dist({ x, y: h(x) }, focus), Math.abs(h(x) - line)))
const turning = (h: (x: number) => number): number => Number(seek((k) => close(h(k + 1), h(k - 1)), -20, 20).p)

export const CHECK_S19: Record<string, Checker> = {
  'ma.s19.01': (p, d) => read(p, [
    [/^The point (\(.+\)) slides (.+)\. What point does it land on\?$/, (a, w) => lands(sliding(w)(pts(a)[0]))],
    [/^Mark where point P lands when it slides (.+)\.$/, (w) => marks(sliding(w)(point(d)))],
    [/^A slide sends every \(x, y\) to \((.+), (.+)\)\. What point does \((.+), (.+)\) go to\?$/, (u, v, x, y) => lands({ x: real(u, { x: F(n(x)) }), y: real(v, { y: F(n(y)) }) })],
    [/^After sliding (.+), a point is at (.+)\. What point did it start from\?$/, (w, a) => (answer) => samePlace(sliding(w)(placeOf(answer)), pts(a)[0])],
    [/^One slide takes ABC to DEF, A to D\. What point does it take (.+) to\?$/, (a) => lands(found(d, NEAR.flatMap((x) => NEAR.map((y): Move => (q) => ({ x: q.x + x, y: q.y + y }))))(pts(a)[0]))],
    [/^The dashed triangle slides (.+)\. Which graph shows where it lands\?$/, (w) => drawnBy(d, sliding(w))],
  ]),
  'ma.s19.02': (p, d) => read(p, [
    [/^What point does (\(.+\)) land on when it’s reflected over (.+)\?$/, (a, w) => lands(mirrorIn(w)(pts(a)[0]))],
    [/^Mark where point P lands when it’s reflected over (.+)\.$/, (w) => { if (w !== 'the dashed line') return marks(mirrorIn(w)(point(d))); const [e] = edges(d); return marks(mirrorIn(e.a.x === e.b.x ? `x = ${String(e.a.x).replace('-', '−')}` : `y = ${String(e.a.y).replace('-', '−')}`)(point(d))) }],
    [/^ABC is reflected onto DEF, A onto D\. What is the equation of the mirror line\?$/, () => { const [from, to] = moved(d), mid = from.map((q, i) => ({ x: F((q.x + to[i].x) / 2), y: F((q.y + to[i].y) / 2) })); return (answer) => mid.every((q) => trueAt(answer, q)) && from.some((q) => !trueAt(answer, { x: F(q.x), y: F(q.y) })) }],
    [/^Which graph shows the dashed triangle reflected over (.+)\?$/, (w) => drawnBy(d, mirrorIn(w))],
  ]),
  'ma.s19.03': (p, d) => read(p, [
    [/^What point does (\(.+?\)) land on after a turn of (.+) about (the origin|\(.+\))\?$/, (a, w, o) => lands(spin(turnIn(w), o === 'the origin' ? undefined : pts(o)[0])(pts(a)[0]))],
    [/^A turn about the origin takes ABC to DEF, A to D\. What point does it take (.+) to\?$/, (a) => lands(found(d, [90, 180, 270].map((t) => spin(t)))(pts(a)[0]))],
    [/^Which graph shows the dashed triangle after a turn of (.+) about the origin\?$/, (w) => drawnBy(d, spin(turnIn(w)))],
  ]),
  'ma.s19.04': (p, d) => read(p, [
    [/^What point does (\(.+?\)) go to in a dilation from (the origin|\(.+\)) with scale factor (.+)\?$/, (a, o, k) => lands(stretch(by(k), o === 'the origin' ? undefined : pts(o)[0])(pts(a)[0]))],
    [/^Dilated from the origin, (\(.+\)) goes to (\(.+\))\. What’s the scale factor(?:, as a fraction in lowest terms)?\?$/, (a, b) => { const [q, r] = pts(a + b); for (let u = 1; u <= 12; u++) for (let v = 1; v <= 12; v++) if (samePlace(stretch(u / v)(q), r)) return frac(u, v); throw new Error('no factor fits') }],
    [/^Which graph shows the dashed triangle after a dilation from the origin with scale factor (.+)\?$/, (k) => drawnBy(d, stretch(by(k)))],
  ]),
  'ma.s19.05': (p) => read(p, [
    [/^(\(.+?\)) (.+)\. What point is it at\?$/, (a, what) => { const fs = inOrder(what); if (fs.length !== 2) throw new Error('not two moves'); return lands(after(fs, pts(a)[0])) }],
    [/^A shape (is reflected .+)\. What one move does the same\?$/, (what) => {
      const fs = inOrder(what), [o, e, u] = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }].map((q) => after(fs, q)), way = { x: e.x - o.x, y: e.y - o.y }
      if (fs.length !== 2 || !close(way.x * (u.y - o.y) - way.y * (u.x - o.x), 1)) throw new Error('it comes out flipped')
      if (samePlace(way, { x: 1, y: 0 })) { const [k, dir] = o.x ? [o.x, o.x > 0 ? 'right' : 'left'] : [o.y, o.y > 0 ? 'up' : 'down']; return `A slide ${Math.abs(k)} ${dir}` }
      if (!samePlace(o, { x: 0, y: 0 })) throw new Error('not about the origin')
      return samePlace(way, { x: -1, y: 0 }) ? 'A 180° turn about the origin' : `A 90° ${way.y > 0 ? 'counterclockwise' : 'clockwise'} turn about the origin`
    }],
  ]),
  'ma.s19.06': (p, d) => read(p, [
    [/^How many lines of symmetry does this shape have\? If it has none, answer 0\.$/, () => frac(folds(shapesIn(d)[0].at))],
    [/^A shape is symmetric over (.+)\. One corner is (.+)\. What point is its matching corner\?$/, (w, a) => lands(mirrorIn(w)(pts(a)[0]))],
    [/^What is the smallest turn, in degrees, that fits a (.+) onto itself\?$/, (w) => frac(turnsOf(sidesIn(w))[0])],
    [/^A regular polygon fits onto itself after a turn of (\d+)°, and nothing less\. How many sides does it have\?$/, (t) => seek((k) => 360 % k === 0 && turnsOf(k)[0] === +t, 3, 120)],
    [/^How many turns, each more than 0° and less than 360°, fit a (.+) onto itself\?$/, (w) => frac(turnsOf(sidesIn(w)).length)],
    [/^Turned (\d+)°, a regular polygon with (\d+) sides fits onto itself\. How many of its smallest turns is that\?$/, (t, k) => { const all = turnsOf(+k); return frac(all.indexOf(+t) + 1) }],
    [/^A shape fits onto itself after a half turn about (.+)\. (.+) is a corner\. What other point must be one\?$/, (o, a) => lands(spin(180, pts(o)[0])(pts(a)[0]))],
  ]),
  'ma.s19.07': (p, d) => {
    const share = (a: P, b: P, u: number, v: number) => (q: P) => close((q.x - a.x) * v, (b.x - a.x) * u) && close((q.y - a.y) * v, (b.y - a.y) * u)
    return read(p, [
      [/^A is (\(.+\)) and B is (\(.+\))\. What point is (\d)\/(\d) of the way from A to B\?$/, (a, b, u, v) => { const [q, r] = pts(a + b); return (answer) => share(q, r, +u, +v)(placeOf(answer)) }],
      [/^Mark the point (\d)\/(\d) of the way from A to B\.$/, (u, v) => { const [a, b] = [point(d, 'A'), point(d, 'B')], hits = NEAR.flatMap((x) => NEAR.map((y) => ({ x, y }))).filter(share(a, b, +u, +v)); if (hits.length !== 1) throw new Error(`${hits.length} points fit`); return marks(hits[0]) }],
      [/^A is (\(.+\)) and B is (\(.+\))\. P is on AB, and AP to PB is (\d) to (\d)\. What point is P\?$/, (a, b, u, v) => { const [q, r] = pts(a + b); return (answer) => { const m = placeOf(answer); return close(dist(q, m) * +v, dist(m, r) * +u) && close(dist(q, m) + dist(m, r), dist(q, r)) } }],
      [/^P is on AB, and AP to PB is (\d) to (\d)\. A is (\(.+\)) and P is (\(.+\))\. What point is B\?$/, (u, v, a, b) => { const [q, m] = pts(a + b); return (answer) => { const r = placeOf(answer); return close(dist(q, m) * +v, dist(m, r) * +u) && close(dist(q, m) + dist(m, r), dist(q, r)) } }],
      [/^A (\(.+\)), P (\(.+\)) and B (\(.+\)) lie on a line\. What fraction of AB is AP, in lowest terms\?$/, (a, b, c) => { const [q, m, r] = pts(a + b + c); for (let v = 2; v <= 12; v++) for (let u = 1; u < v; u++) if (share(q, r, u, v)(m)) return frac(u, v); throw new Error('no fraction fits') }],
    ])
  },
  'ma.s19.08': (p) => read(p, [
    [/^What point is the center of the circle (.+)\?$/, (e) => lands(ringOf(e).c)],
    [/^What is the radius of the circle (.+)\?$/, (e) => wholeRoot(Math.round(ringOf(e).sq))],
    [new RegExp(String.raw`^A circle has center (\(.+?\)) and radius (\d+)\. ${RING}$`), (a, r) => isRing(pts(a)[0], +r * +r)],
    [/^A circle has center (\(.+?\)) and goes through (\(.+\))\. What is its radius\?$/, (a, b) => { const [c, q] = pts(a + b); return wholeRoot(Math.round(dist(c, q) ** 2)) }],
    [new RegExp(String.raw`^A circle’s diameter goes from (\(.+?\)) to (\(.+?\))\. ${RING}$`), (a, b) => { const [q, r] = pts(a + b); return isRing({ x: (q.x + r.x) / 2, y: (q.y + r.y) / 2 }, dist(q, r) ** 2 / 4) }],
  ]),
  'ma.s19.09': (p) => read(p, [
    [/^A parabola with directrix y = (.+) goes through (\(.+\))\. How far is that point from the focus\?$/, (y, a) => frac(Math.abs(pts(a)[0].y - n(y)))],
    [/^A parabola has focus (\(.+\)) and directrix y = (.+)\. What point is its vertex\?$/, (a, y) => { const [f] = pts(a); return (answer) => { const v = placeOf(answer); return close(v.x, f.x) && close(dist(v, f), Math.abs(v.y - n(y))) } }],
    [/^A parabola has vertex (\(.+\)) and focus (\(.+\))\. What is the equation of its directrix\?$/, (a, b) => { const [v, f] = pts(a + b); return sameLineAs(`y = ${String(2 * v.y - f.y).replace('-', '−')}`) }],
    [/^What point is the focus of the parabola (y = .+)\?$/, (e) => { const h = height(e), top = h(turning(h)); return (answer) => { const f = placeOf(answer); return evenly(h, f, 2 * top - f.y) } }],
    [/^What is the equation of the directrix of the parabola (y = .+)\?$/, (e) => { const h = height(e), x = turning(h); return (answer) => { const [s, v] = answer.split(' = '); return s === 'y' && evenly(h, { x, y: 2 * h(x) - real(v) }, real(v)) } }],
    [/^A parabola has focus (\(.+\)) and directrix y = (.+)\. What is its equation\?$/, (a, y) => (answer) => evenly(height(answer), pts(a)[0], n(y))],
  ]),
  'ma.s19.10': (p, d) => read(p, [
    [/^A rectangle’s corners are (.+)\. What is its (area|perimeter)\?$/, (s, what) => halfOf(what === 'area' ? areaOf(pts(s)) : around(pts(s)))],
    [/^Each square is 1 unit wide\. What is the triangle’s area, in square units\?$/, () => halfOf(areaOf(shapesIn(d)[0].at))],
    [/^What is the area of the triangle with corners (.+)\?$/, (s) => halfOf(areaOf(pts(s)))],
    [/^What is the perimeter of the triangle with corners (.+)\?$/, (s) => halfOf(around(pts(s)))],
    [/^A (square|rhombus) has corners (.+)\. What is its perimeter, in simplest radical form\?$/, (_, s) => { const ps = pts(s), sq = Math.round(dist(ps[0], ps[1]) ** 2); if (!ps.every((q, i) => close(dist(q, ps[(i + 1) % 4]) ** 2, sq))) throw new Error('sides differ'); return (answer) => near(valueAt(answer), 4n * valueAt(`√${sq}`)) }],
  ]),
}
