// Independent answers for strand 14: expressions tried with numbers in,
// bottoms searched for the places they're 0, and equations by trying every
// number the answer could be.

import { frac, plainFrac, type Frac } from '../../frac.ts'
import { agree, exactly, valueAt, worth } from './algebra.ts'
import { choices as graphs, isPair, sameLineAs, sameStretch, theOne } from './plane.ts'
import { at, curvePoints } from './poly.ts'
import { edges, placeIn } from './plane.ts'
import { read, whole, type Checker } from './read.ts'
import { STORIES } from './story.ts'

const num = (s: string) => Number(s.replace('−', '-'))
const say = (n: number) => String(n).replace('-', '−')
/** Every whole number, half and third from −30 to 30. */
const TRIES: readonly Frac[] = [...new Map([1, 2, 3, 4].flatMap((q) => Array.from({ length: 60 * q + 1 }, (_, i) => frac(i - 30 * q, q))).map((f) => [plainFrac(f), f])).values()]
/** What an expression comes to, or null where something's divided by 0. */
const got = (e: string, x: Frac): bigint | null => { try { return valueAt(e, { x }) } catch (err) { if (err instanceof RangeError) return null; throw err } }
const breaks = (e: string): Frac[] => TRIES.filter((x) => got(e, x) === null)
const near = (a: bigint, b: bigint) => { const d = a - b; return (d < 0n ? -d : d) < 10n ** 15n }
/** Whether an answer lists just these numbers. */
const isList = (want: readonly Frac[]) => (answer: string): boolean => { const mine = answer.split(', ').map((x) => plainFrac(exactly(valueAt(x)))); return new Set(mine).size === mine.length && mine.length === want.length && want.every((w) => mine.includes(plainFrac(w))) }
const solves = (equation: string) => (answer: string): boolean => {
  const [l, r] = equation.split(' = '), hits = TRIES.filter((x) => { const a = got(l, x), b = got(r, x); return a !== null && b !== null && near(a, b) })
  return answer === 'no solution' ? !hits.length : isList(hits)(answer)
}
/** A place beside one where the graph breaks: huge there for an asymptote, ordinary for a hole. */
const beside = (e: string, x: Frac): number => at(e, Number(x.p) / Number(x.q) + 0.001)
const upright = (e: string): Frac[] => breaks(e).filter((x) => Math.abs(beside(e, x)) > 50)
const pick = (choices: readonly string[] | undefined, re: RegExp): string => { const hit = choices!.filter((c) => re.test(c)); if (hit.length !== 1) throw new Error(`${hit.length} choices match ${re}`); return hit[0] }
const simplify: [RegExp, (...m: string[]) => ReturnType<Checker>] = [/^Simplify (.+)\.$/, (e) => worth(e)]
const cant: [RegExp, (...m: string[]) => ReturnType<Checker>] = [/^What numbers can x not be in (.+)\? List every one\.$/, (e) => isList(breaks(e))]
/** a, h and k of a graph like a/(x − h) + k, from its dashed lines and one of its points. */
function hyperbola(picture: string): { a: number; h: number; k: number } {
  const ls = edges(picture), up = ls.find((l) => l.a.x === l.b.x)!, flat = ls.find((l) => l.a.y === l.b.y)!, h = up.a.x, k = flat.a.y, as = new Set(curvePoints(picture).map((q) => (q.x - h) * (q.y - k)))
  if (ls.length !== 2 || as.size !== 1) throw new Error('not one hyperbola')
  return { a: [...as][0], h, k }
}
const asText = ({ a, h, k }: { a: number; h: number; k: number }) => `(${say(a)})/(x − (${say(h)})) + (${say(k)})`

export const CHECK_S14: Readonly<Record<string, Checker>> = {
  'ma.s14.01': (p) => read(p, [simplify, cant, [/^Does (.+) simplify to (.+)\?$/, (a, b) => agree(a, b)]]),
  'ma.s14.02': (p) => read(p, [simplify, cant]),
  'ma.s14.03': (p, _, choices) => read(p, [
    [/^Write (.+) as one fraction, and simplify\.$/, (e) => worth(e)],
    [/^What is the smallest bottom 1\/(\S+|\(.+?\)) and 1\/(.+) can share\? Answer in factored form\.$/, (a, b) => {
      const zeros = [a, b].map((e) => TRIES.filter((x) => got(e, x) === 0n)), all = [...new Set(zeros.flat().map(plainFrac))]
      return worth(all.map((x) => `(x − (${x.replace('-', '−')}))`).join(''))
    }],
    [/^Someone works out ((?:\d+|\(.+?\))\/\(.+?\)) − (\(.+?\)\/\(.+?\))\. They get (.+)\. What went wrong, if anything\?$/, (a, b, theirs) => {
      const right = `${a} − ${b}`, second = /^\((.+) ([+−]) (\d+)\)\/(.+)$/.exec(b)!, half = `${a} − (${second[1]} ${second[2] === '+' ? '−' : '+'} ${second[3]})/${second[4]}`
      return pick(choices, agree(theirs, right) ? /^Nothing/ : agree(theirs, half) ? /minus/ : agree(`(${theirs})/${second[4]}`, right) ? /left off/ : /canceled/)
    }],
  ]),
  'ma.s14.04': (p) => read(p, [simplify, [/^A trip out goes (\d+) miles per hour, and the same way back goes (\d+)\. The average speed for both is .+\. What is that, in miles per hour\?$/, (a, b) => {
    // So many miles each way, over the hours they take.
    const d = num(a) * num(b); return whole((2 * d) / (d / num(a) + d / num(b)))
  }]]),
  'ma.s14.05': (p) => read(p, [
    [/^Solve (.+)\. Give every solution\.$/, (e) => solves(e)],
    [/^To solve (.+), someone multiplies by the bottom and gets two numbers, (.+) and (.+)\. Which one isn’t a solution\?$/, (e, a, b) => { const bad = [a, b].filter((x) => got(e.split(' = ')[0], frac(num(x))) === null); if (bad.length !== 1) throw new Error('not one'); return frac(num(bad[0])) }],
  ]),
  'ma.s14.06': (p, picture) => read(p, [
    [/^At what x does the graph of y = (.+) have a vertical asymptote\? List every one\.$/, (e) => isList(upright(e))],
    [/^What is the equation of the horizontal asymptote of y = (.+)\?$/, (e) => { const y = far(e); return sameLineAs(`y = ${plainFrac(y).replace('-', '−')}`) }],
    [/^The graph of y = (.+) has one point missing\. What point is it, as \(x, y\)\?$/, (e) => { const holes = breaks(e).filter((x) => Math.abs(beside(e, x)) < 50); if (holes.length !== 1) throw new Error(`${holes.length} holes`); return isPair(holes[0], simple((at(e, Number(holes[0].p) + 0.001) + at(e, Number(holes[0].p) - 0.001)) / 2)) }],
    [/^Far out, the graph of y = (.+) gets close to a slanted line\. What is the line’s equation\?$/, (e) => { const [a, b] = [1e7, 2e7].map((x) => at(e, x)), slope = Math.round((b - a) / 1e7); return sameLineAs(`y = ${say(slope)}x + (${say(Math.round(a - slope * 1e7))})`) }],
    [/^This is the graph of y = a\/\(x − h\) \+ k\. What expression is y, as one fraction\?$/, () => worth(asText(hyperbola(picture)))],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(graphs(picture), (w) => agree(e, asText(hyperbola(w))))],
  ]),
  'ma.s14.07': (p, picture, choices) => read(p, [
    [/^Here y varies (.+)\. When x is (\d+), y is (\d+)\. What is y when x is (\d+)\?$/, (w, x, y, X) => scaled(w, [num(x)], [num(X)], y)],
    [/^Here z varies (.+)\. When x is (\d+) and y is (\d+), z is (\d+)\. What is z when x is (\d+) and y is (\d+)\?$/, (w, x, y, z, X, Y) => scaled(w, [num(x), num(y)], [num(X), num(Y)], z)],
    [/^Here y varies (.+)\. Then x is (.+)\. What is y multiplied by, as a fraction in lowest terms\?$/, (w, a) => simple(goes(w, MORE[a], 1))],
    [/^Here z varies (.+)\. Then x is (.+) and y is (.+)\. What is z multiplied by, as a fraction in lowest terms\?$/, (w, a, b) => simple(goes(w, MORE[a], MORE[b]))],
    [/^How does y go with x in this table\?$/, () => {
      const [xs, ys] = ['x', 'y'].map((k) => new RegExp(`The ${k} row: ([^.]+)\\.`).exec(picture)![1].split(', ').map(num)), all = (f: (x: number, y: number) => number) => new Set(xs.map((x, i) => Math.round(f(x, ys[i]) * 1e9))).size === 1
      return pick(choices, all((x, y) => y / x) ? /directly as x$/ : all((x, y) => x * y) ? /inversely/ : all((x, y) => y / x / x) ? /square/ : /^None/)
    }],
    // The first number is x, the second y and the third the new x.
    [/^How .+ varies (directly|inversely) as (the square of )?[^.]+\. .+$/, (how, sq) => { const [x, y, X] = (p.replace(/^[^.]+\./, '').match(/\d+/g) ?? []).map(num); return scaled(`${how} as ${sq ?? ''}x`, [x], [X], String(y)) }],
  ]),
  'ma.s14.08': (p) => read(p, [[/^Solve (.+)\. Give every solution\.$/, (e) => (answer) => {
    // Every whole number from −300 to 300 is tried: all of these come out whole.
    const [l, r] = e.split(' = '), hits = Array.from({ length: 601 }, (_, i) => frac(i - 300)).filter((x) => { const a = got(l, x), b = got(r, x); return a !== null && b !== null && near(a, b) })
    return answer === 'no solution' ? !hits.length : isList(hits)(answer)
  }]]),
  'ma.s14.09': (p, picture) => read(p, [
    [/^At what point does the graph of y = (.+) start\? Answer as \(x, y\)\.$/, (e) => { const x = TRIES.filter((t) => t.q === 1n && got(e, t) !== null).sort((a, b) => Number(a.p - b.p))[0]; return isPair(x, exactly(valueAt(e, { x }))) }],
    [/^What numbers can x be in y = (.+)\? Answer as an inequality\.$/, (e) => sameStretch((x) => got(e, x) !== null)],
    [/^What numbers can y be in y = (.+)\? Answer as an inequality\.$/, (e) => (answer) => {
      // Its heights where it starts, a little on, and far out.
      const x = TRIES.filter((t) => t.q === 1n && got(e, t) !== null).sort((a, b) => Number(a.p - b.p))[0], [y0, y1] = [0, 100].map((d) => at(e, Number(x.p) + d)), m = /^y ([≤≥]) (.+)$/.exec(answer)
      return !!m && m[1] === (y1 > y0 ? '≥' : '≤') && num(m[2]) === y0
    }],
    [/^This is the graph of y = (√|cube root of ).+ \+ k\. What are h and k\? Answer as \(h, k\)\.$/, (s) => { const { h, k } = rootIn(picture, s !== '√'); return isPair(frac(h), frac(k)) }],
    [/^This is the graph of y = a(√| · cube root of ).+ \+ k\. What is a\?$/, (s) => whole(rootIn(picture, s !== '√').a)],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(graphs(picture), (w) => curvePoints(w).every((q) => { const y = got(e, frac(q.x)); return y !== null && near(y, valueAt(say(q.y))) }) && (e.includes('cube') || /starts at a filled circle/.test(w)))],
    [/^The graph of y = (.+) goes through a point with a height of (.+)\. What is x there\?$/, (e, y) => { const hits = Array.from({ length: 121 }, (_, i) => frac(i - 40)).filter((x) => { const v = got(e, x); return v !== null && near(v, valueAt(y)) }); if (hits.length !== 1) throw new Error(`${hits.length} places`); return hits[0] }],
  ]),
  'ma.s14.10': STORIES['ma.s14.10'].check,
}
/** What z is a number times, from the words of how it varies. */
function goes(words: string, x: number, y: number): number {
  let v = 1
  for (const [, how, sq, what] of words.replace('jointly as x and y', 'directly as x and directly as y').matchAll(/(directly|inversely) as (the square of )?(\w+)/g)) { const n = what === 'x' ? x : y; v *= (sq ? n * n : n) ** (how === 'directly' ? 1 : -1) }
  return v
}
const scaled = (words: string, a: number[], b: number[], z: string) => simple((num(z) * goes(words, b[0], b[1] ?? 1)) / goes(words, a[0], a[1] ?? 1))
const MORE: Record<string, number> = { doubled: 2, tripled: 3, 'made 4 times as big': 4, 'made 5 times as big': 5 }
/** Where a root's graph starts or bends, and a point 1 across from there, from its words. */
function rootIn(picture: string, cube: boolean): { a: number; h: number; k: number } {
  const ps = [...new Map(curvePoints(picture).map((q) => [q.x, q])).values()].sort((u, v) => u.x - v.x), f = (d: number) => (cube ? Math.cbrt(d) : Math.sqrt(d))
  if (cube) { const m = /It is steepest as it goes through ([^.]+)\./.exec(picture)!, c = placeIn(m[1]), a = new Set(ps.filter((q) => q.x !== c.x).map((q) => Math.round(((q.y - c.y) / f(q.x - c.x)) * 1e6) / 1e6)); if (a.size !== 1) throw new Error('not one cube root'); return { a: [...a][0], h: c.x, k: c.y } }
  const hits = Array.from({ length: 11 }, (_, i) => i - 5).flatMap((h) => Array.from({ length: 11 }, (_, i) => i - 5).flatMap((k) => [-4, -3, -2, -1, 1, 2, 3, 4].filter((a) => (cube || (ps[0].x === h && ps[0].y === k)) && ps.every((q) => Math.abs(a * f(q.x - h) + k - q.y) < 1e-6)).map((a) => ({ a, h, k }))))
  if (hits.length !== 1) throw new Error(`${hits.length} graphs go through those points`)
  return hits[0]
}
/** What it gets close to far out, as a simple fraction. */
const far = (e: string): Frac => simple(at(e, 1e9))
/** The simple fraction next to a decimal. */
function simple(v: number): Frac { for (let q = 1; q < 60; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-4) return frac(Math.round(v * q) + 0, q); throw new Error(`${v} isn’t simple`) }
