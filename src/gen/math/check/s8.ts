// Independent answers for strand 8: from the prompt's words, and what a screen
// reader says of its picture.

import { fadd, fdiv, feq, fmul, frac, fsub, type Frac } from '../../frac.ts'
import { exactly, listed, near, solveLinear, valueAt } from './algebra.ts'
import { agreeOnField, allowed, bowl, choices, dots, edges, fieldOf, heights, inShade, isPair, lineThrough, pairIn, placesOn, sameField, sameLineAs, sameNumbers, theOne, toNumber, trails, trueAt, type P } from './plane.ts'
import { calc, read, type Checker, type Truth } from './read.ts'
import { find } from './see.ts'
import { STORIES } from './story.ts'

const SEEN = new Map<string, Frac>()
/** A number's text as a fraction. There aren't many different ones, so each is worked out once. */
const F = (s: string): Frac => { const had = SEEN.get(s) ?? exactly(valueAt(s)); SEEN.set(s, had); return had }
/** "(1, 4), (2, k)" as pairs of text. */
const pairs = (s: string): [string, string][] => [...s.matchAll(/\(([^(),]+), ([^(),]+)\)/g)].map((m) => [m[1], m[2]])
const rows = (picture: string): [string[], string[]] => { const [x, y] = find(picture, /The x row: (.+?)\. The y row: (.+?)\.$/); return [x.split(', '), y.split(', ')] }
/** Whether no input has two outputs. */
const single = (ps: readonly (readonly [string, string])[]): boolean => ps.every(([x, y]) => ps.every(([u, v]) => !feq(F(x), F(u)) || feq(F(y), F(v))))
const sameSet = (want: readonly string[]) => (answer: string): boolean => {
  const got = listed(answer).map(F), all = want.map(F)
  return got.every((v, i) => all.some((w) => feq(v, w)) && !got.slice(0, i).some((w) => feq(v, w))) && all.every((w) => got.some((v) => feq(v, w)))
}
/** Whether a graph, from its words, is ever in two places at one x. */
function function_(w: string): boolean {
  if (edges(w).some((e) => e.a.x === e.b.x)) return false
  const ts = trails(w), ps = dots(w)
  for (let x = -5; x <= 5; x += 0.25) if (heights(ts, x).length > 1 || new Set(ps.filter((p) => p.x === x).map((p) => p.y)).size > 1) return false
  return true
}
const slopeBetween = (x1: Frac, y1: Frac, x2: Frac, y2: Frac): Frac | null => (feq(x1, x2) ? null : fdiv(fsub(y2, y1), fsub(x2, x1)))
const isSlope = (want: Frac | null): Truth => (answer) => (answer === 'undefined' ? want === null : want !== null && near(valueAt(answer), valueAt(`${want.p < 0n ? '−' : ''}${want.p < 0n ? -want.p : want.p}/${want.q}`)))
/** The slope of an equation's line, from two places on it. */
const slopeIn = (equation: string): Frac => slopeBetween(...placesOn(equation))!
const place = (v: number): Frac => frac(Math.round(v * 12), 12)
/** The one whole number that makes something true, by trying them. */
export function tryAll(ok: (k: number) => boolean, reach = 200): Frac {
  const hits: number[] = []
  for (let k = -reach; k <= reach; k++) if (ok(k)) hits.push(k)
  if (hits.length !== 1) throw new Error(`${hits.length} numbers fit`)
  return frac(hits[0])
}
/** A line from its words, tested against a rule for y. */
const graphIs = (rule: string) => (w: string): boolean => { const [e] = edges(w); return [e.a, e.b].every((p) => trueAt(rule, { x: frac(p.x), y: frac(p.y) })) }
/** Whether a graph in pieces, or a curve, is where a rule says all along. */
const follows = (w: string, f: (x: number) => number | null, step = 0.25): boolean => {
  const ts = trails(w)
  for (let x = -5; x <= 5; x += step) { const v = heights(ts, x), y = f(x); if (y === null ? v.length : v.length !== 1 || Math.abs(v[0] - y) > 1e-9) return false }
  return true
}
/** The rule for a sequence's nth term is right when it gives the terms shown. */
const gives = (terms: readonly (readonly [number, string])[]) => (answer: string): boolean => terms.every(([k, t]) => near(valueAt(answer, { n: frac(k) }), valueAt(t)))
/** The kth term, by stepping along from the first two. */
function step(terms: readonly string[], k: number): Frac { const [a, b] = terms.map(F), d = fsub(b, a); let v = a; for (let i = 1; i < k; i++) v = fadd(v, d); return v }
const termsIn = (s: string) => s.split(', ')
/** What a rule in pieces gives. */
function pieces(rules: readonly [string, string][], x: Frac): Frac {
  const hits = rules.filter(([, when]) => allowed(when, 'x', x))
  if (hits.length !== 1) throw new Error(`${hits.length} pieces hold`)
  return exactly(valueAt(hits[0][0], { x }))
}
const PIECES = /f\(x\) = (.+?) when (.+?), and f\(x\) = (.+?) when (.+?)[.?]/

export const CHECK_S8: Record<string, Checker> = {
  'ma.s8.01': (p, d) => read(p, [
    [/^Is this a function\? (.+)$/, (s) => single(pairs(s))],
    [/^Is y a function of x in this table\?$/, () => { const [x, y] = rows(d); return single(x.map((v, i) => [v, y[i]])) }],
    [/^Which graph (shows|does not show) y as a function of x\?$/, (w) => theOne(choices(d), (g) => function_(g) === (w === 'shows'))],
    [/^These points do not make a function: (.+)\. What number is k\?$/, (s) => { const all = pairs(s), out = all.find(([x]) => x === 'k')![1]; return tryAll((k) => !single(all.map(([x, y]) => [x === 'k' ? String(k).replace('-', '−') : x, y])) && all.some(([x, y]) => x !== 'k' && feq(F(x), frac(k)) && !feq(F(y), F(out))), 20) }],
    [/^What is the (domain|range) of (the four points on this graph|these points: .+)\? List the numbers\.$/, (what, s) => {
      const i = what === 'domain' ? 0 : 1, of = s.startsWith('the four') ? dots(d).map((q) => [q.x, q.y].map((v) => String(v).replace('-', '−'))) : pairs(s)
      return sameSet(of.map((q) => q[i]))
    }],
  ]),
  'ma.s8.02': (p) => read(p, [
    [/^If ([a-z])\(x\) = (.+), what is [a-z]\((−?\d+)\)\?$/, (_, rule, x) => exactly(valueAt(rule, { x: F(x) }))],
    [/^If f\(x\) = (.+), for what x is f\(x\) = (.+)\?$/, (rule, v) => solveLinear(`${rule} = ${v}`) as Frac],
    [/^Simplify g\((.+)\), where g\(x\) = (.+)\.$/, (arg, rule): Truth => (answer) => [2, 5, -7].every((x) => near(valueAt(answer, { x: frac(x) }), valueAt(rule, { x: valueAt(arg, { x: frac(x) }) })))],
    [/^If f\(x\) = (.+) and g\(x\) = (.+), what is f\((.+)\) \+ g\((.+)\)\?$/, (f, g, a, b) => exactly(valueAt(f, { x: F(a) }) + valueAt(g, { x: F(b) }))],
    [/^If f\(x\) = (.+), what is f\((.+)\) − f\((.+)\)\?$/, (f, a, b) => exactly(valueAt(f, { x: F(a) }) - valueAt(f, { x: F(b) }))],
  ]),
  'ma.s8.03': (p, d) => read(p, [[/^What is the (domain|range) of this graph\? Write it as an inequality in ([xy])\.$/, (what, letter) => {
    const ts = trails(d), c = bowl(d), across = what === 'domain'
    // Whether the graph is anywhere at this x, or at this height.
    const there = (v: Frac): boolean => {
      const n = toNumber(v)
      if (c) return across || (c.up ? n >= c.turn.y : n <= c.turn.y)
      return ts.some((t) => t.at.slice(1).some((b, i) => {
        const a = t.at[i], k = across ? 'x' : 'y', first = i === 0, last = i === t.at.length - 2, lo = Math.min(a[k], b[k]), hi = Math.max(a[k], b[k]), on = (q: P, how: string, out: P) => (how === 'edge' && (q[k] - out[k]) * (n - q[k]) > 0)
        if ((first && on(a, t.from, b)) || (last && on(b, t.to, a))) return true
        return n >= lo && n <= hi && !(first && t.from === 'open' && n === a[k]) && !(last && t.to === 'open' && n === b[k])
      }))
    }
    return sameNumbers(letter, there)
  }]]),
  'ma.s8.04': (p, d) => read(p, [
    [/^What is the slope of this line\? If it has none, say undefined\.$/, () => { const [e] = edges(d); return isSlope(e.a.x === e.b.x ? null : frac(e.b.y - e.a.y, e.b.x - e.a.x)) }],
    [/^What is the slope of the line through \((.+?), (.+?)\) and \((.+?), (.+?)\)\? If it has none, say undefined\.$/, (...v) => { const [a, b, c, e] = v.map(F); return isSlope(slopeBetween(a, b, c, e)) }],
    // Step by step: the height that keeps the three-place rule true.
    [/^The line through \((.+?), (.+?)\) and \((.+?), k\) has a slope of (.+?)\. What is k\?$/, (x, y, u, s) => tryAll((k) => feq(fsub(frac(k), F(y)), fmul(F(s), fsub(F(u), F(x)))))],
  ]),
  'ma.s8.05': (p, d) => read(p, [
    [/^What is the slope of the line (.+)\?$/, (e) => isSlope(slopeIn(e))],
    [/^At what point does the line (.+) cross the y-axis\?$/, (e) => isPair(...placesOn(e).slice(0, 2))],
    [/^What line has a slope of (.+) and a y-intercept of (.+)\? Write/, (s, b) => lineThrough(frac(0), F(b), frac(1), fadd(F(b), F(s)))],
    [/^Mark the point on the line (.+) where x = (.+)\.$/, (e, x) => ({ value: F(x), up: exactly(valueAt(e.replace('y = ', ''), { x: F(x) })) })],
    [/^What is the equation of this line, in slope-intercept form\?$/, () => { const [e] = edges(d); return lineThrough(frac(e.a.x), frac(e.a.y), frac(e.b.x), frac(e.b.y)) }],
    [/^Write (.+) in slope-intercept form\.$/, sameLineAs],
    [/^Which is the graph of (.+)\?$/, (e) => theOne(choices(d), graphIs(e))],
  ]),
  'ma.s8.06': (p) => read(p, [
    // h and k are what make each side 0.
    [/^The form is y − k = m\(x − h\)\. In (.+), what is the point \(h, k\)\?$/, (e): Truth => { const [l, r] = e.split(' = '); return isPair(solveLinear(`${r} = 0`) as Frac, solveLinear(`${l} = 0`, 'y') as Frac) }],
    [/^(?:Write the line with|What line has) slope (.+?) (?:and goes )?through \((.+?), (.+?)\)/, (s, h, k) => lineThrough(F(h), F(k), fadd(F(h), frac(3)), fadd(F(k), fmul(F(s), frac(3))))],
    [/^Write (.+) in slope-intercept form\.$/, sameLineAs],
    [/^A line with slope (.+?) goes through \((.+?), (.+?)\)\. What is y when x = (.+)\?$/, (s, h, k, x) => fadd(F(k), fmul(F(s), fsub(F(x), F(h))))],
  ]),
  'ma.s8.07': (p, d) => read(p, [
    [/^At what point does the line (.+) cross the ([xy])-axis\?$/, (e, on): Truth => (answer) => { const [x, y] = pairIn(answer); return (on === 'x' ? y : x).p === 0n && trueAt(e, { x, y }) }],
    [/^What is the slope of the line (.+)\?$/, (e) => isSlope(slopeIn(e))],
    [/^Write (.+) in standard form, Ax \+ By = C, with no fractions\.$/, sameLineAs],
    [/^A line crosses the axes at \((.+?), 0\) and \(0, (.+?)\)\. Write/, (u, v) => lineThrough(F(u), frac(0), frac(0), F(v))],
    [/^Which is the graph of (.+)\?$/, (e) => theOne(choices(d), graphIs(e))],
  ]),
  'ma.s8.08': (p) => read(p, [
    [/^What line goes through \((.+?), (.+?)\) and \((.+?), (.+?)\)\? Write it in slope-intercept form\.$/, (a, b, c, e) => lineThrough(F(a), F(b), F(c), F(e))],
    [/^What is the equation of the line through \((.+?), (.+?)\) and \((.+?), (.+?)\)\?$/, (a, b, c, e) => lineThrough(F(a), F(b), F(c), F(e))],
  ]),
  'ma.s8.09': (p) => read(p, [
    [/^Are the lines (.+) and (.+) (parallel|perpendicular)\?$/, (e, g, way) => { const [a, b] = [slopeIn(e), slopeIn(g)]; return way === 'parallel' ? feq(a, b) : feq(fmul(a, b), frac(-1)) }],
    [/^What is the slope of a line (parallel|perpendicular) to (.+)\?$/, (way, e) => { const a = slopeIn(e); return isSlope(way === 'parallel' ? a : fdiv(frac(-1), a)) }],
    [/^Write the line through \((.+?), (.+?)\) (parallel|perpendicular) to (.+), in slope-intercept form\.$/, (h, k, way, e) => { const a = slopeIn(e), s = way === 'parallel' ? a : fdiv(frac(-1), a); return lineThrough(F(h), F(k), fadd(F(h), frac(1)), fadd(F(k), s)) }],
  ]),
  'ma.s8.10': (p, d) => read(p, [
    // Every three columns in a row make a triangle with no area.
    [/^Do the points in this table lie on one straight line\?$/, () => { const [x, y] = rows(d).map((r) => r.map((v) => toNumber(F(v)))); return x.slice(2).every((_, i) => (x[i + 1] - x[i]) * (y[i + 2] - y[i]) === (x[i + 2] - x[i]) * (y[i + 1] - y[i])) }],
    [/^This table is linear\. What number goes/, () => { const [xs, ys] = rows(d), i = ys.indexOf('?'), [a, b] = xs.map((_, j) => j).filter((j) => j !== i).slice(-2), s = slopeBetween(F(xs[a]), F(ys[a]), F(xs[b]), F(ys[b]))!; return fadd(F(ys[a]), fmul(s, fsub(F(xs[i]), F(xs[a])))) }],
    [/^This table is linear\. What is its equation/, (): Truth => { const [xs, ys] = rows(d); return (answer) => xs.every((x, i) => trueAt(answer, { x: F(x), y: F(ys[i]) })) && !trueAt(answer, { x: frac(1, 3), y: frac(100) }) }],
  ]),
  'ma.s8.11': STORIES['ma.s8.11'].check,
  'ma.s8.12': (p, d) => read(p, [
    [/^Is \((.+?), (.+?)\) a solution of (.+)\?$/, (x, y, s) => fieldOf(s.replace(/x/g, `(${x})`).replace(/y/g, `(${y})`))({ x: 0, y: 0 })],
    [/^What inequality does this graph show\? Write it with y alone on the left\.$/, () => sameField(inShade(d))],
    [/^Solve (.+) for y\.$/, (s) => sameField(fieldOf(s))],
    [/^Which is the graph of (.+)\?$/, (s) => theOne(choices(d), (w) => agreeOnField(inShade(w), fieldOf(s)))],
  ]),
  'ma.s8.13': (p, d) => read(p, [
    [/^This is the graph of f\. What is f\((.+)\)\?$/, (x) => { const v = heights(trails(d), toNumber(F(x))); if (v.length !== 1) throw new Error(`${v.length} heights`); return place(v[0]) }],
    [/^(f\(x\) = .+)\. What is f\((.+)\)\?$/, (s, x) => { const m = PIECES.exec(`${s}.`)!; return pieces([[m[1], m[2]], [m[3], m[4]]], F(x)) }],
    [/^A garage charges \$(\d+) for each hour, .+ What do (.+) hours cost/, (c, t) => { let paid = 0; for (let left = toNumber(calc(t)); left > 0; left--) paid += Number(c); return frac(paid) }],
    [/^A climbing wall charges \$(\d+) for each half hour, .+ What do (\d+) minutes/, (c, t) => { let paid = 0; for (let left = Number(t); left > 0; left -= 30) paid += Number(c); return frac(paid) }],
    [/^A (?:copy shop charges|bike rental costs) \$(\d+) for every (\d+) .+ What do (\d+) (?:pages|minutes) cost/, (c, per, t) => { let paid = 0; for (let left = Number(t); left > 0; left -= Number(per)) paid += Number(c); return frac(paid) }],
    [/^Which graph shows (.+)$/, (s) => { const m = PIECES.exec(s)!, rule = (x: number) => toNumber(pieces([[m[1], m[2]], [m[3], m[4]]], frac(x * 4, 4))); return theOne(choices(d), (w) => follows(w, rule)) }],
  ]),
  'ma.s8.14': (p, d) => read(p, [
    [/^Mark the vertex of the graph of (.+)\.$/, (e) => { const [x, y] = corner(e); return { value: x, up: y } }],
    [/^(?:The vertex .+ corner\. )?What point is the vertex of (?:the graph of )?(.+)\?$/, (e) => isPair(...corner(e))],
    [/^This is the graph of y = a(.+)\. What is a\?$/, (rest) => { const [t] = trails(d); return tryAll((a) => a !== 0 && t.at.every((q) => near(valueAt(`${a}${rest}`.replace('-', '−'), { x: frac(q.x) }), valueAt(String(q.y).replace('-', '−')))), 20) }],
    [/^What is y when x = (.+) in y = (.+)\?$/, (x, e) => exactly(valueAt(e, { x: F(x) }))],
    [/^What is the range of (.+)\? Write it as an inequality in y\.$/, (e) => { const [, y] = corner(e), side = valueAt(e.replace('y = ', ''), { x: frac(1000) }) > 0n; return sameNumbers('y', (v) => feq(v, y) || (toNumber(v) > toNumber(y)) === side) }],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(choices(d), (w) => follows(w, (x) => toNumber(exactly(valueAt(e, { x: frac(x * 4, 4) })))))],
  ]),
  'ma.s8.15': (p) => read(p, [
    [/^If a\(n\) = (.+), what is the \d+\w\w term, a\((\d+)\)\?$/, (rule, k) => exactly(valueAt(rule, { n: frac(Number(k)) }))],
    [/^What number would come just before .+ in the arithmetic sequence (.+?), …\?$/, (s) => { const [a, b] = termsIn(s).map(F); return fsub(a, fsub(b, a)) }],
    [/^Write a rule in simplest form for the nth term, a\(n\), of (.+?), …$/, (s) => gives(termsIn(s).map((t, i) => [i + 1, t] as const))],
    [/^What is the (\d+)\w\w term of (.+?), …\?$/, (k, s) => step(termsIn(s), Number(k))],
    [/^Which term of (.+?), … is (.+)\? Give its place/, (s, v) => { for (let k = 1; k < 500; k++) if (feq(step(termsIn(s), k), F(v))) return frac(k); throw new Error('no such term') }],
    [/^In an arithmetic sequence, a\((\d+)\) = (.+?) and a\((\d+)\) = (.+?)\. Write a rule/, (u, a, v, b): Truth => { const [i, j] = [Number(u), Number(v)], d = fdiv(fsub(F(b), F(a)), frac(j - i)), mid = fadd(F(a), d); return (answer) => gives([[i, a], [j, b]])(answer) && near(valueAt(answer, { n: frac(i + 1) }), valueAt(`${mid.p < 0n ? '−' : ''}${mid.p < 0n ? -mid.p : mid.p}/${mid.q}`)) }],
  ]),
}
/** The corner of a V, found by walking along: where going either way moves y the same way. */
function corner(e: string): [Frac, Frac] {
  const rule = e.replace('y = ', ''), y = (x: number) => valueAt(rule, { x: frac(x) })
  for (let x = -40; x <= 40; x++) if ((y(x - 1) - y(x)) * (y(x + 1) - y(x)) > 0n) return [frac(x), exactly(y(x))]
  throw new Error(`no corner in "${e}"`)
}
