// Independent answers for strand 25. Everything is worked out the slow way
// (calculus.ts): limits by going closer and closer, slopes from two places
// close together, areas by adding thin strips. Graphs are read from their words.
// Test code only.

import { area, hasSlope, limit, limitIs, number, sameRule, slope, zeros } from './calculus.ts'
import { bowl, choices, dots, edges, heights, placeIn, theOne, type Ending, type Trail } from './plane.ts'
import { placesOf, wave } from './curves.ts'
import { all, find, has } from './see.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
import { STORIES } from './story.ts'
import { close, rule, valueAt, type Fn } from './value.ts'

/** A graph's straight pieces, from the short way they're put: "ends at an open circle at 2 right and 1 down". */
const trails = (s: string): Trail[] => all(s, /(?:The graph|Piece \d) ((?:starts|comes in) [^.]+)\./).map(([w]) => {
  const parts = w.split('; '), how = (t: string): Ending => (/past the edge/.test(t) ? 'edge' : /open circle/.test(t) ? 'open' : 'filled')
  return { at: parts.map((t) => { const [, x, side, y, up] = /(\d+) (right|left|across) and (\d+) (up|down)$/.exec(t)!; return { x: Number(x) * (side === 'left' ? -1 : 1) + 0, y: Number(y) * (up === 'down' ? -1 : 1) + 0 } }), from: how(parts[0]), to: how(parts.at(-1)!) }
})
const num = (s: string): number => valueAt(s)
const CLOSER = 1e-7
/** How high a graph is heading for at an x from one side, from its words. */
function toward(d: string, x: number, side: 'left' | 'right'): number {
  const way = side === 'left' ? -1 : 1
  if (has(d, /A curve in 2 pieces/)) {
    const [one, two] = all(d, /Piece \d ((?:comes in|starts)[^.]+)\./).map(([w]) => w), [edge] = side === 'left' ? find(one, /leaves past the (\w+) edge/) : find(two, /comes in past the (\w+) edge/)
    const [wall] = all(d, /A dashed straight line goes through these grid points: ([^.;]+);/)[0]
    if (placeIn(wall).x !== x || !/^(top|bottom)$/.test(edge)) throw new Error(`no wall at ${x}`)
    return edge === 'top' ? Infinity : -Infinity
  }
  const hole = all(d, /a hole, ([^.]+)\./)[0]
  if (hole) { const p = placeIn(hole[0]); if (p.x !== x) throw new Error('the hole is somewhere else'); return p.y }
  const ys = heights(trails(d), x + way * CLOSER)
  if (ys.length !== 1) throw new Error(`${ys.length} heights beside ${x}`)
  return Math.round(ys[0] * 1e4) / 1e4 + 0
}
const meet = (d: string, x: number): number | null => { const [l, u] = [toward(d, x, 'left'), toward(d, x, 'right')]; return l === u ? l : null }
/** Its value there: a filled dot, or the graph itself. */
function here(d: string, x: number): number | null {
  const ys = [...dots(d).filter((p) => p.x === x).map((p) => p.y), ...(has(d, /a hole/) ? [] : heights(trails(d), x))]
  if (ys.length > 1) throw new Error('two values at one x')
  return ys.length ? ys[0] : null
}
/** What a table's values close in on, on one side: the last two carried on, straight, to the x. */
function closing(d: string, c: number, side: 'left' | 'right'): number {
  const [xs, ys] = ['x', 'f'].map((k) => find(d, new RegExp(`The ${k} row: ([^A-Z]+?)\\.(?: |$)`))[0].split(', ').map(num)), i = side === 'left' ? [0, 1] : [3, 2], [a, b] = i
  const y = ys[b] + ((ys[b] - ys[a]) / (xs[b] - xs[a])) * (c - xs[b])
  if (Math.abs(y - Math.round(y)) > 1e-6) throw new Error('not closing in on a whole number')
  return Math.round(y)
}
const row = (d: string, k: string): number[] => find(d, new RegExp(`The ${k} row: ([^A-Z]+?)\\.(?: |$)`))[0].split(', ').map(num)
const LIM = String.raw`the limit (?:from the (left|right) )?as (\w) goes to (\S+) of (.+?)`
/** The limit that's written, worked out. */
const taken = (side: string, v: string, to: string, body: string): number | null => limit(rule(body, v), to === 'infinity' ? Infinity : to === '−infinity' ? -Infinity : num(to), (side || undefined) as 'left' | 'right' | undefined)
const mustBe = (v: number | null): number => { if (v === null || Math.abs(v) === Infinity) throw new Error('no number'); return v }
/** The numbers in a list. */
const listIs = (want: readonly number[]): Truth => (a) => { const got = a.split(', ').map(num); return got.length === want.length && want.every((w) => got.some((g) => close(g, w, 1e-6))) }
/** A rule in two pieces, with k put in, on each side of the place where they meet. */
const gap = (f: string, g: string, c: string) => (k: number): number => { const [l, r] = [f, g].map((s) => limit((x) => valueAt(s, { x, k }), num(c))!); return l - r }
/** The k that closes a gap, where it changes evenly with k. */
const closes = (h: (k: number) => number) => { const [a, b, c] = [h(0), h(1), h(5)]; if (!close(c - a, 5 * (b - a), 1e-6)) throw new Error('not even'); return number(-a / (b - a)) }

const LINE = (s: string, n: number): string => { const m = new RegExp(`\\(${n}\\) (.+?)(?= \\(${n + 1}\\) | Which line)`).exec(s); if (!m) throw new Error(`no line ${n}`); return m[1] }
/** The first line of someone's working that isn't so. */
export const firstWrong = (ok: readonly boolean[]) => { const i = ok.indexOf(false); if (i < 0) throw new Error('nothing is wrong'); return whole(i + 1) }
/** Whether two rules agree wherever both have a value. */
export const alike = (a: Fn, b: string): boolean => sameRule(a)(b)

/** A rule that may have a cube root in it, printed in words. */
const cubed = (f: string): Fn => rule(f.replace(/cube root of \((.+?)\)/g, '($1)^(1/3)'))
const D = (f: Fn): Fn => (x) => slope(f, x)
const near = (a: number, b: number) => close(a, b, 1e-6)
/** The equation of a line through a place, this steep: tried at three places on it, and one beside it. */
const lineIs = (x: number, y: number, k: number): Truth => (a) => { const m = /^(.+) = (.+)$/.exec(a); if (!m) return false; const gap = (u: number, v: number) => valueAt(m[1], { x: u, y: v }) - valueAt(m[2], { x: u, y: v }); return [0, 1, -3].every((d) => near(gap(x + d, y + k * d), 0)) && !near(gap(x, y + 1), 0) }
/** An inequality in x that's true at just the places a test says, tried all along the axis. */
const whereIs = (test: (x: number) => boolean): Truth => (a) => { const m = /^(\S+) < x < (\S+)$/.exec(a); if (!m) return false; const [l, h] = [num(m[1]), num(m[2])]; return Array.from({ length: 481 }, (_, i) => (i - 240) / 12 + 0.01).every((x) => (x > l && x < h) === test(x)) }
/** Where a function turns, from its slope on each side: tops or bottoms. */
const turns = (d: Fn, top: boolean, lo = -20, hi = 20): number[] => zeros(d, lo, hi).filter((x) => (top ? d(x - 1e-3) > 0 && d(x + 1e-3) < 0 : d(x - 1e-3) < 0 && d(x + 1e-3) > 0))
const single = (xs: readonly number[]): number => { if (xs.length !== 1) throw new Error(`${xs.length} places fit`); return Math.round(xs[0] * 1e6) / 1e6 }
/** A cubic or parabola through grid points, as a function, from a picture's words: the only one of its kind that goes through them. */
function curveThrough(d: string): Fn {
  const cup = bowl(d)
  if (cup) { const [p] = cup.on, a = (p.y - cup.turn.y) / (p.x - cup.turn.x) ** 2; return (x) => a * (x - cup.turn.x) ** 2 + cup.turn.y }
  const ps = placesOf(d)
  if (ps.length < 3) throw new Error('too few places')
  const [a, b, c] = ps, f: Fn = (x) => (a.y * (x - b.x) * (x - c.x)) / ((a.x - b.x) * (a.x - c.x)) + (b.y * (x - a.x) * (x - c.x)) / ((b.x - a.x) * (b.x - c.x)) + (c.y * (x - a.x) * (x - b.x)) / ((c.x - a.x) * (c.x - b.x))
  if (!ps.every((p) => near(f(p.x), p.y))) throw new Error('not a parabola')
  return f
}
const CHECK_S25_LIMITS: Readonly<Record<string, Checker>> = {
  'ma.s25.01': (p, d) => read(p, [
    [new RegExp(`^This is the graph of f\\. What is ${LIM}\\?(?: If .+)?$`), (side, _v, to) => { const x = num(to), y = side ? toward(d, x, side as 'left') : meet(d, x); return /If /.test(p) || has(d, /A dashed/) ? limitIs(y) : number(mustBe(y)) }],
    [new RegExp(`^The table shows values of f close to x = (\\S+)\\. What whole number does ${LIM} look like\\?$`), (c) => { const [l, r] = [closing(d, num(c), 'left'), closing(d, num(c), 'right')]; if (l !== r) throw new Error('the sides differ'); return whole(l) }],
    [/^This is the graph of f\. How far apart are f\((\S+)\) and the limit as x goes to (\S+) of f\(x\)\?$/, (a, b) => { if (a !== b) throw new Error('two places'); return number(Math.abs(here(d, num(a))! - mustBe(meet(d, num(b))))) }],
    [new RegExp(`^From the table, what does ${LIM} look like\\? If there’s none, say it does not exist\\.$`), (_s, _v, c) => { const [l, r] = [closing(d, num(c), 'left'), closing(d, num(c), 'right')]; return limitIs(l === r ? l : null) }],
    [/^Which graph has f\((\S+)\) = (\S+) and the limit as x goes to (\S+) of f\(x\) = (\S+)\?$/, (c, k, _, L) => theOne(choices(d), (w) => here(w, num(c)) === num(k) && meet(w, num(c)) === num(L))],
  ]),
  'ma.s25.02': (p) => read(p, [
    [new RegExp(`^What is ${LIM}\\?$`), (side, v, to, body): Truth => { const L = taken(side, v, to, body); return limitIs(L) }],
    [new RegExp(`^Someone finds ${LIM}\\. (.+)$`), (side, v, to, body, work) => {
      const f = rule(body, v), top = /^\((.+)\)\/\((.+)\)$/.exec(body)!, c = num(to), L = mustBe(taken(side, v, to, body)), [, t, fs] = /: (.+) = (.+)\.$/.exec(LINE(work, 2))!, [, left] = /, and (.+) is left\.$/.exec(LINE(work, 3))!, [, sum, end] = /: (.+) = (.+)\.$/.exec(LINE(work, 4))!
      // Line 3 only has to follow from line 2 when line 2 is right.
      return firstWrong([close(valueAt(top[1], { x: c }), 0) && close(valueAt(top[2], { x: c }), 0), alike(rule(t), fs), alike(f, left), close(num(sum), num(end)) && close(num(end), L, 1e-6)])
    }],
  ]),
  'ma.s25.03': (p, d, given) => read(p, [
    [/^At which x is this graph not continuous\?$/, () => { const at = [-4, -3, -2, -1, 0, 1, 2, 3, 4].filter((x) => { const [y, L] = [here(d, x), meet(d, x)]; return y === null || L === null || Math.abs(y - L) > 1e-3 }); if (at.length !== 1) throw new Error(`${at.length} breaks`); return whole(at[0]) }],
    [/^f\(x\) = (.+) has a hole at x = (\S+)\. What should f\(\S+\) be to fill it\?$/, (f, c) => number(mustBe(limit(rule(f), num(c))))],
    [/^f\(x\) = (.+) when x [<≤] (\S+), and f\(x\) = (.+) when x [>≥] (\S+)\. For what k is f continuous\?$/, (f, c, g, c2) => { if (c !== c2) throw new Error('two edges'); return closes(gap(f, g, c)) }],
    [/^At which x is f\(x\) = \((.+)\)\/\((.+)\) not continuous\? List every one\.$/, (_, b) => listIs(zeros(rule(b), -20, 20))],
    [/^f is continuous, and the table has some of its values\. At least how many times is f\(x\) equal to 0\?$/, () => { let n = 0; const ys = row(d, 'f'); for (let i = 1; i < ys.length; i++) if (Math.sign(ys[i]) !== Math.sign(ys[i - 1])) n++; return whole(n) }],
    [/^f\(x\) = \((.+)\)\/\((.+)\) breaks at two x\. At which one is there only a hole\?$/, (t, b) => { const at = zeros(rule(b), -20, 20), f: Fn = (x) => valueAt(`(${t})/(${b})`, { x }), holes = at.filter((x) => { const L = limit(f, x); return L !== null && Math.abs(L) < Infinity }); if (at.length !== 2 || holes.length !== 1) throw new Error('not one hole'); return whole(Math.round(holes[0])) }],
    [/^This is the graph of f\. What is true at x = (\S+)\?$/, (c) => { const x = num(c), y = here(d, x), L = meet(d, x), says = y === null ? /no value there, but it has a limit/ : L === null ? /a value there, but it has no limit/ : y === L ? /continuous/ : /they’re different/, hit = given!.filter((o) => says.test(o)); if (hit.length !== 1 || (y === null && L === null)) throw new Error('not one of the four'); return hit[0] }],
  ]),
  'ma.s25.04': (p) => read(p, [
    [new RegExp(`^What is ${LIM}\\?$`), (side, v, to, body): Truth => limitIs(taken(side, v, to, body))],
    [/^.*\b\w\(t\) = (\(.+\)\/\(.+?\)).*\. What .+ does that get closer and closer to\?$/, (f) => number(mustBe(limit(rule(f, 't'), Infinity)))],
  ]),
}

const CHECK_S25_SLOPES: Readonly<Record<string, Checker>> = {
  'ma.s25.05': (p, d, given) => read(p, [
    [/^s is the slope from x = (\S+) to x = \1 \+ h\. What whole number does f’\(\1\) look like\?$/, () => { const [h, s] = [row(d, 'h'), row(d, 's')], y = s[2] - ((s[1] - s[2]) / (h[1] - h[2])) * h[2]; return whole(Math.round(y * 1e6) / 1e6) }],
    [/^Work out \(f\(x \+ h\) − f\(x\)\)\/h for f\(x\) = (.+), when x = (\S+) and h = (\S+)\. What do you get\?$/, (f, x, h) => number((rule(f)(num(x) + num(h)) - rule(f)(num(x))) / num(h))],
    [/^Simplify \(f\(x \+ h\) − f\(x\)\)\/h, where f\(x\) = (.+)\.$/, (f) => (a) => [[1.3, 0.7], [2.9, -1.1], [-0.6, 2.3], [4.1, 0.2]].every(([x, h]) => near(valueAt(a, { x, h }), (rule(f)(x + h) - rule(f)(x)) / h))],
    [/^f\(x\) = (.+)\. What is the limit as h goes to 0 of \(f\((\S+) \+ h\) − f\(\2\)\)\/h\?$/, (f, c) => number(limit((h) => (rule(f)(num(c) + h) - rule(f)(num(c))) / h, 0)!)],
    [/^f\(x\) = (.+)\. What is f’\(x\), the limit of \(f\(x \+ h\) − f\(x\)\)\/h as h goes to 0\?$/, (f) => sameRule(D(cubed(f)))],
    [/^Someone finds f’\(x\) from .+, for f\(x\) = (.+?)\. (\(1\).+)$/, (r, work) => {
      const f = rule(r), at = [[1.3, 0.7], [2.9, 1.1], [0.6, 2.3], [4.1, 0.2]], says = (n: number) => /(?:comes to|, and|: )\s?(.+?)(?: is left)?\.$/.exec(LINE(work, n))![1], ok = (n: number, want: (x: number, h: number) => number) => at.every(([x, h]) => near(valueAt(says(n), { x, h }), want(x, h)))
      return firstWrong([ok(1, (x, h) => f(x + h)), ok(2, (x, h) => f(x + h) - f(x)), ok(3, (x, h) => (f(x + h) - f(x)) / h), ok(4, (x) => slope(f, x))])
    }],
    [/^.+ In numbers, (\w)’\((\d+)\) = (\S+)\. What does that tell you\?$/, (_, t, k) => { const down = /losing|dropping|cooling/, fit = given!.filter((o) => new RegExp(`^Right at \\w+ ${t}, .+ ${k.replace('−', '')} .+ an? \\w+\\.$`).test(o) && down.test(o) === k.startsWith('−')); if (fit.length !== 1) throw new Error('not one'); return fit[0] }],
  ]),
  'ma.s25.06': (p) => read(p, [
    [/^What is the derivative of (.+)\?$/, (f) => sameRule(D(cubed(f)))],
    [/^f\(x\) = (.+)\. What is f’\(x\)\?$/, (f) => sameRule(D(rule(f)))],
    [/^f\(x\) = (.+)\. What is f’\((\S+)\)\?$/, (f, c) => number(slope(rule(f), num(c)))],
    [/^For what x is the slope of y = (.+) equal to (\S+)\?$/, (f, s) => { const y = rule(f), k = num(s); return number(single(zeros((x) => slope(y, x) - k))) }],
    [/^f\(x\) = (.+), and f’\((\S+)\) = (\S+)\. What is a\?$/, (f, x, s) => closes((a) => slope((t) => valueAt(f, { x: t, a }), num(x)) - num(s))],
  ]),
  'ma.s25.09': (p, d) => read(p, [
    [/^f\((\S+)\) = (\S+) and f’\(\1\) = (\S+)\. What is the equation of the tangent line at x = \1\?$/, (c, y, k) => lineIs(num(c), num(y), num(k))],
    [/^The straight line touches the graph of f at x = (\S+)\. What is f’\(\1\)\?$/, (c) => { const [e] = edges(d), k = (e.b.y - e.a.y) / (e.b.x - e.a.x), f = curveThrough(d.replace(/A straight line goes[^.]+\./, '')), x = num(c); if (!near(f(x), e.a.y + k * (x - e.a.x)) || !near(slope(f, x), k)) throw new Error('it doesn’t touch there'); return number(k) }],
    [/^What is the equation of the line tangent to y = (.+) at x = (\S+)\?$/, (f, c) => lineIs(num(c), rule(f)(num(c)), slope(rule(f), num(c)))],
    [/^f\((\S+)\) = (\S+) and f’\(\1\) = (\S+)\. Use the tangent line to estimate f\((\S+)\), as a decimal\.$/, (c, y, k, x) => number(num(y) + num(k) * (num(x) - num(c)), 1000)],
    [/^What is the equation of the line at a right angle to y = (.+) at x = (\S+)\?$/, (f, c) => lineIs(num(c), rule(f)(num(c)), -1 / slope(rule(f), num(c)))],
    [/^For what x is the line tangent to y = (.+) parallel to y = (.+)\?$/, (f, l) => { const y = rule(f), k = slope(rule(l), 0); return number(single(zeros((x) => slope(y, x) - k))) }],
    [/^The line tangent to y = (.+) at x = (\S+) crosses the x-axis\. For what x\?$/, (f, c) => { const x = num(c), y = rule(f)(x), k = slope(rule(f), x); return number(single(zeros((t) => y + k * (t - x), -60, 60))) }],
  ]),
  'ma.s25.10': (p, d) => read(p, [
    [/^At which x is the graph of f\(x\) = (.+) flat\? List every one\.$/, (f) => listIs(zeros(D(rule(f)), -20, 20))],
    [/^This is the graph of f\. Between which x is f’\(x\) (positive|negative), as an inequality\?$/, (s) => { const w = wave(d), at = w.slice(1).map((q, i) => [w[i], q] as const).filter(([a, b]) => b.y > a.y === (s === 'positive')); if (w.length !== 4 || at.length !== 1) throw new Error('not one stretch'); return whereIs((x) => x > at[0][0].x && x < at[0][1].x) }],
    [/^f\(x\) = (.+)\. Between which x is it (falling|rising), as an inequality in x\?$/, (f, w) => whereIs((x) => slope(rule(f), x) > 0 === (w === 'rising'))],
    [/^At what x does f\(x\) = (.+) have a local (maximum|minimum)\?$/, (f, w) => number(single(turns(D(rule(f)), w === 'maximum')))],
    [/^f’\(x\) = (.+)\. At what x is f flat, with no top or bottom there\?$/, (f) => { const s = rule(f), all_ = zeros(s, -20, 20); return number(single(all_.filter((x) => s(x - 1e-2) * s(x + 1e-2) > 0))) }],
    [/^What is the (greatest|least) value of f\(x\) = (.+) from x = (\S+) to x = (\S+)\?$/, (w, f, a, b) => { const lo = num(a), hi = num(b), n = 240 * (hi - lo), ys = Array.from({ length: n + 1 }, (_, i) => rule(f)(lo + ((hi - lo) * i) / n)); return number(w === 'greatest' ? Math.max(...ys) : Math.min(...ys)) }],
    [/^This is the graph of f’, not of f\. At what x does f have a local (maximum|minimum)\?$/, (w) => number(single(turns(curveThrough(d), w === 'maximum', -5, 5)))],
    [/^This is the graph of f\. Which is the graph of f’\?$/, () => { const [mine] = d.split(' Graph A: '), f = curveThrough(mine); return theOne(choices(d), (w) => { if (bowl(w)) return [-2, 0.5, 3].every((x) => near(curveThrough(w)(x), slope(f, x))); const [e] = edges(w); return [e.a, e.b].every((q) => near(slope(f, q.x), q.y)) }) }],
  ]),
}

/** Two functions as smooth as can be through one place each, as high and as steep there as a table says. */
const bend = (x: number, y: number, k: number, more: number): Fn => (t) => y + k * (t - x) + more * (t - x) ** 2
const BASE: Readonly<Record<string, Fn>> = { 'sin x': Math.sin, 'cos x': Math.cos }
const CHECK_S25_RULES: Readonly<Record<string, Checker>> = {
  'ma.s25.07': (p, d) => read(p, [
    [/^What is the derivative of (.+)\?$/, (f) => sameRule(D(rule(f)))],
    [/^h\(x\) = (.+)\. From the table, what is h’\((\S+)\)\?$/, (h, at) => {
      const x = num(at), [f, F, g, G] = ['f', 'f’', 'g', 'g’'].map((k) => row(d, k)), i = (n: number) => row(d, 'x').indexOf(n), inner = bend(x, g[i(x)], G[i(x)], 0.7), to = h === 'f(g(x))' ? g[i(x)] : x, outer = bend(to, f[i(to)], F[i(to)], -0.4)
      return number(slope(h === 'f(g(x))' ? (t) => outer(inner(t)) : h === 'f(x)g(x)' ? (t) => outer(t) * inner(t) : (t) => outer(t) / inner(t), x))
    }],
    [/^Someone takes the derivative of (.+?)\. (\(1\).+)$/, (f, work) => { const [a, b] = [1, 2].map((n) => /part, (.+), gives (.+)\.$/.exec(LINE(work, n))!.slice(1)), [, end] = /that’s (.+)\.$/.exec(LINE(work, 3))!; return firstWrong([alike(D(rule(a[0])), a[1]), alike(D(rule(b[0])), b[1]), alike(D(rule(f)), end)]) }],
  ]),
  'ma.s25.08': (p) => read(p, [
    [/^What is the derivative of (.+)\?$/, (f) => { const far = /tan|sec|cot|csc/.test(f), a = Number(/\((\d)x\)/.exec(f)?.[1] ?? 1); return sameRule(D(rule(f)), far ? [0.4, 0.55, 0.7, 0.85, 1].map((x) => x / a) : undefined) }],
    [/^f\(x\) = (.+)\. What is f’\((\S+)\)\?$/, (f, c) => number(slope(rule(f), c === '0' && /ln/.test(f) ? NaN : num(c)))],
    [/^f\(x\) = (.+)\. What is the exact value of f’\((.+)\)\?$/, (f, c) => (a) => close(num(a), slope(rule(f), num(c)), 1e-8)],
    [/^Take the derivative of (.+), then the derivative of that, (\d+) times in all\. What is the \2(?:st|nd|rd|th) derivative\?$/, (f, n) => { let s = rule(f), steps = Number(n) % 40; const all_: Fn[] = [Math.sin, Math.cos, (x) => -Math.sin(x), (x) => -Math.cos(x)]; if (!BASE[f]) throw new Error('another start'); while (steps--) { const k = D(s), hit = all_.filter((g) => [0.4, 1.3, 2.9].every((x) => near(g(x), k(x)))); if (hit.length !== 1) throw new Error('lost'); s = hit[0] } return sameRule(s) }],
  ]),
}

const INT = String.raw`the integral from (\S+) to (\S+) of \((.+)\) d(\w)`
/** The area under a graph that's drawn in straight pieces, one piece at a time. */
const under = (d: string, a: number, b: number): number => { const [t] = trails(d), xs = [...new Set([a, b, ...t.at.map((q) => q.x).filter((x) => x > a && x < b)])].sort((p, q) => p - q), y = (x: number) => heights([t], x)[0]; return xs.slice(1).reduce((s, x, i) => s + ((y(xs[i]) + y(x)) / 2) * (x - xs[i]), 0) }
/** Bars as they're told: how wide, and how tall each one is. */
const barsIn = (d: string): { wide: number; tall: number[] } => { const [w, list] = find(d, /Each is (\d+) wide\. How tall they are, in squares: ([^.]+)\./); return { wide: Number(w), tall: list.split(', ').map((t) => Number(t.split(' ')[0]) * (/down/.test(t) ? -1 : 1)) } }
const total = (xs: readonly number[]): number => xs.reduce((s, x) => s + x, 0)
/** The space between two functions, split wherever they cross. */
function apart(f: Fn, g: Fn, a: number, b: number): number { const gap_: Fn = (x) => f(x) - g(x), at = [a, ...zeros(gap_, a - 0.013, b + 0.013).filter((x) => x > a + 1e-6 && x < b - 1e-6), b]; return total(at.slice(1).map((x, i) => Math.abs(area(gap_, at[i], x)))) }
/** Between the first place and the last where they cross. */
const enclosed = (f: string, g: string): number => { const y = rule(f), z = rule(g), at = zeros((x) => y(x) - z(x), -12.013, 12.013); if (at.length < 2) throw new Error('they don’t close off a space'); return apart(y, z, at[0], at.at(-1)!) }
const shadedFrom = (d: string): [number, number] => { const [a, b] = find(d, /between the two graphs is shaded, from (.+?) to ([^.]+)\./).map((w) => (w === 'the origin' ? 0 : placeIn(w).x)); return [a, b] }
const CHECK_S25_AREAS: Readonly<Record<string, Checker>> = {
  'ma.s25.13': (p) => read(p, [
    [/^What is the integral of \((.+)\) dx(?:, for x above 0)?\? End with \+ C\.$/, (f) => hasSlope(rule(f))],
    [/^f’\(x\) = (.+), and f\((\S+)\) = (\S+)\. What is f\(x\)\?$/, (s, c, y) => (a) => near(valueAt(a, { x: num(c) }), num(y)) && [0.4, 1.3, 2.2, 3.1].every((x) => near(slope((t) => valueAt(a, { x: t }), x), rule(s)(x)))],
    [/^Here are four functions\. (\(1\).+) Which have the derivative (.+)\? List every one\.$/, (cs, s) => listIs(cs.split(/ ?\(\d\) /).slice(1).flatMap((f, i) => ([0.4, 1.3, 2.2, 3.1].every((x) => near(slope(rule(f.replace(/\.$/, '')), x), rule(s)(x))) ? [i + 1] : [])))],
  ]),
  'ma.s25.14': (p, d, given) => read(p, [
    [/^What is the total area of the shaded bars\?$/, () => { const { wide, tall } = barsIn(d); return number(wide * total(tall)) }],
    [/^.+ speed is v meters a second after t seconds, as in the table\. Use the (left|right) end of each step\. How many meters does that give\?$/, (e) => { const [t, v] = [row(d, 't'), row(d, 'v')]; return number(total(t.slice(1).map((x, i) => (x - t[i]) * v[e === 'left' ? i : i + 1]))) }],
    [/^Estimate the area under y = (.+) from x = (\S+) to x = (\S+), with (\d+) bars and their (left ends|right ends|middles)\.$/, (f, a, b, n, e) => { const w = (num(b) - num(a)) / Number(n), at = e === 'left ends' ? 0 : e === 'middles' ? 0.5 : 1; let s = 0; for (let i = 0; i < Number(n); i++) s += rule(f)(num(a) + (i + at) * w) * w; return number(s) }],
    [/^The bars use (left|right) ends\. How does their total compare with the area under the curve\?$/, () => { const { wide, tall } = barsIn(d), f = curveThrough(d), diff = wide * total(tall) - area(f, 0, wide * tall.length), fit = given!.filter((o) => (diff > 0.05 ? /more/ : diff < -0.05 ? /less/ : /same/).test(o)); if (fit.length !== 1) throw new Error('not one'); return fit[0] }],
    [/^With n bars, the right ends under y = (.+) from 0 to (\d+) give (.+)\. What is the exact area\?$/, (f, b, s) => { const by = (n: number) => valueAt(s, { n }), sum = (n: number) => { let t = 0; for (let i = 1; i <= n; i++) t += (rule(f)((i * Number(b)) / n) * Number(b)) / n; return t }; if (![1, 3, 10].every((n) => near(by(n), sum(n)))) throw new Error('not what the bars give'); return number(limit(by, Infinity)!) }],
    [/^y = (.+) from x = (\S+) to x = (\S+) is cut into (\d+) bars\. How much more do right ends give than left ends\?$/, (f, a, b, n) => { const w = (num(b) - num(a)) / Number(n); let s = 0; for (let i = 0; i < Number(n); i++) s += (rule(f)(num(a) + (i + 1) * w) - rule(f)(num(a) + i * w)) * w; return number(s) }],
  ]),
  'ma.s25.15': (p, d) => read(p, [
    [new RegExp(`^This is the graph of f\\. What is ${INT}\\?$`), (a, b) => number(under(d, num(a), num(b)))],
    [/^Say that the integral from (\S+) to (\S+) of \(f\(x\)\) dx is (\S+), and the integral from (\S+) to (\S+) of \(f\(x\)\) dx is (\S+)\. What is the integral from (\S+) to (\S+) of \(f\(x\)\) dx\?$/, (a, b, s, c, e, t, g, h) => {
      // A function that's flat on each stretch: the numbers say how high.
      const [A, B, C, E, G, H] = [a, b, c, e, g, h].map(num), ends = [...new Set([A, B, C, E])].sort((x, y) => x - y), one = (x: number, y: number) => (x === A && y === B ? num(s) : x === C && y === E ? num(t) : null), all_ = one(ends[0], ends[2]), l = one(ends[0], ends[1]) ?? all_! - one(ends[1], ends[2])!, r = one(ends[1], ends[2]) ?? all_! - l
      const f: Fn = (x) => (x < ends[1] ? l / (ends[1] - ends[0]) : r / (ends[2] - ends[1]))
      return number(area(f, G, Math.min(Math.max(ends[1], G), H)) + area(f, Math.min(Math.max(ends[1], G), H), H))
    }],
    [/^Say that the integral from (\S+) to (\S+) of \(f\(x\)\) dx is (\S+)\. What is the integral from \1 to \2 of \(f\(x\) \+ (\d+)\) dx\?$/, (a, b, s, k) => { const h = num(s) / (num(b) - num(a)); return number(area(() => h + Number(k), num(a), num(b))) }],
    [new RegExp(`^What is ${INT}\\?$`), (a, b, f, v) => number(area(rule(f, v), num(a), num(b)))],
    [/^.+ \w\(t\) = (.+?) (?:liters|meters|grams|thousand|millimeters) .+?, from (?:hour |day |week )?(\d+) to (?:hour |day |week )?(\d+)(?: minutes| seconds)?\. How many .+\?$/, (f, a, b) => number(area(rule(f, 't'), Number(a), Number(b)))],
    [new RegExp(`^What is the derivative, d/dx \\(${INT}\\)\\?$`), (a, b, f, v) => sameRule((x) => slope((t) => area(rule(f, v), num(a), valueAt(b, { x: t })), x))],
    [new RegExp(`^What is the exact value of ${INT}\\?$`), (a, b, f, v) => (x) => close(num(x), area(rule(f, v), num(a), num(b)), 1e-9)],
  ]),
  'ma.s25.16': (p, d, given) => read(p, [
    [/^The curve is y = (.+) and the line is y = (.+)\. What is the shaded area\?(?: Answer as a fraction\.)?$/, (f, g) => { const [a, b] = shadedFrom(d); return number(apart(rule(f), rule(g), a, b)) }],
    [/^From x = (\S+) to x = (\S+), y = (.+) is above y = (.+)\. What is the area between them\?$/, (a, b, f, g) => { if (![0, 0.3, 0.7, 1].every((t) => { const x = num(a) + t * (num(b) - num(a)); return rule(f)(x) > rule(g)(x) })) throw new Error('it isn’t above'); return number(apart(rule(f), rule(g), num(a), num(b))) }],
    [/^What is the area between y = (.+) and y = (.+)\?(?: Answer as a fraction\.)?$/, (f, g) => number(enclosed(f, g))],
    [/^What is the total area between y = (.+) and y = (.+), from x = (\S+) to x = (\S+)\?$/, (f, g, a, b) => number(apart(rule(f), rule(g), num(a), num(b)))],
    [/^What is the total area between y = (.+) and y = (.+)\?$/, (f, g) => number(enclosed(f, g))],
    [/^Which integral gives the shaded area\?$/, () => {
      const [e] = edges(d), [a, b] = shadedFrom(d), g: Fn = (x) => e.a.y + ((e.b.y - e.a.y) / (e.b.x - e.a.x)) * (x - e.a.x), want = apart(curveThrough(d.replace(/A straight line goes[^.]+\./, '')), g, a, b)
      const fit = given!.filter((o) => { const m = /^`integral from (\S+) to (\S+) of \((.+)\) dx`$/.exec(o)!; return near(area(rule(m[3]), num(m[1]), num(m[2])), want) })
      if (fit.length !== 1) throw new Error(`${fit.length} fit`)
      return fit[0]
    }],
  ]),
}
export const CHECK_S25: Readonly<Record<string, Checker>> = { ...CHECK_S25_LIMITS, ...CHECK_S25_SLOPES, ...CHECK_S25_RULES, ...CHECK_S25_AREAS, 'ma.s25.11': STORIES['ma.s25.11'].check, 'ma.s25.12': STORIES['ma.s25.12'].check }
