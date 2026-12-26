// Independent answers for strand 25. Everything is worked out the slow way
// (calculus.ts): limits by going closer and closer, slopes from two places
// close together, areas by adding thin strips. Graphs are read from their words.
// Test code only.

import { limit, limitIs, number, sameRule, zeros } from './calculus.ts'
import { choices, dots, heights, placeIn, theOne, type Ending, type Trail } from './plane.ts'
import { all, find, has } from './see.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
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
export const CHECK_S25: Readonly<Record<string, Checker>> = { ...CHECK_S25_LIMITS }
