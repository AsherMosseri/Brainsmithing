// Reading a coordinate plane from its words, for the checkers: where its lines
// go, what's shaded, the pieces of a graph and how they end. And testing typed
// points, lines and inequalities by putting numbers in. Nothing here looks at
// the diagram's data or uses the app's own judging. Test code only.

import { fadd, fcmp, feq, fmul, frac, fsub, type Frac } from '../../frac.ts'
import { calculation, crossing, exactly, near, valueAt, type Env } from './algebra.ts'
import { all, find, scale } from './see.ts'
import { calc, tidy } from './read.ts'

export interface P { x: number; y: number }
/** "3 squares left of the origin and 2 squares up" as a place. */
export function placeIn(words: string): P {
  if (/(?<!of |from )the origin/.test(words)) return { x: 0, y: 0 }
  const x = /(\d+) squares? (right|left)/.exec(words), y = /(\d+) squares? (up|down)/.exec(words)
  if (!x && !y) throw new Error(`no place in "${words}"`)
  return { x: x ? Number(x[1]) * (x[2] === 'right' ? 1 : -1) : 0, y: y ? Number(y[1]) * (y[2] === 'up' ? 1 : -1) : 0 }
}
export interface Edge { a: P; b: P; dashed: boolean; name: string }
export const edges = (s: string): Edge[] => all(s, /(?:Line (\w)|A)(?:,? (dashed|solid),?)?(?: straight line)? goes through these grid points: ([^.]+)\./)
  .map(([name, kind, at]) => {
    const ps = at.split('; ').map(placeIn), e = { a: ps[0], b: ps.at(-1)!, dashed: kind === 'dashed', name: name ?? '' }
    if (ps.length < 2 || (e.a.x === e.b.x && e.a.y === e.b.y) || ps.some((p) => over(e, p) !== 0)) throw new Error(`not one line: ${at}`)
    return e
  })
/** How far a place is above a line: 0 on it. For an upright line, how far right of it. */
export const over = (e: Edge, p: P): number => (e.a.x === e.b.x ? p.x - e.a.x : (p.y - e.a.y) * Math.abs(e.b.x - e.a.x) - (p.x - e.a.x) * (e.b.y - e.a.y) * Math.sign(e.b.x - e.a.x))
/** Whether a place is in the shaded part, its edges counted only where they're solid. */
export function inShade(s: string): (p: P) => boolean {
  const ls = edges(s), [what] = find(s, /The part ([^.]+) is shaded\./)
  const tests = what.split(' and ').map((w) => {
    const [side, name] = find(w, /^(above|below|to the left of|to the right of) (?:the line|line (\w))$/), e = name ? ls.find((l) => l.name === name)! : ls[0], up = side === 'above' || side === 'to the right of'
    return (p: P) => { const d = over(e, p); return d === 0 ? !e.dashed : d > 0 === up }
  })
  return (p) => tests.every((t) => t(p))
}

export type Ending = 'filled' | 'open' | 'edge'
export interface Trail { at: P[]; from: Ending; to: Ending }
export const trails = (s: string): Trail[] => all(s, /(?:The graph|Piece \d) ((?:starts|comes in) [^.]+)\./).map(([w]) => {
  const parts = w.split('; '), how = (t: string): Ending => (/edge/.test(t) ? 'edge' : /open circle/.test(t) ? 'open' : 'filled')
  return { at: parts.map(placeIn), from: how(parts[0]), to: how(parts.at(-1)!) }
})
/** A curve's turning point, which way it opens, and one more place on it. */
export function bowl(s: string): { turn: P; up: boolean; on: P[] } | null {
  const m = all(s, /A curve shaped like a U( turned upside down)? has its (?:lowest|highest) point ([^.]+)\. It also goes through these grid points: ([^.]+)\./)[0]
  return m ? { turn: placeIn(m[1]), up: !m[0], on: m[2].split('; ').map(placeIn) } : null
}
/** A curve's height at an x, from three of its places. */
export const bowlAt = (c: { turn: P; on: P[] }, x: number): number => c.turn.y + ((c.on[0].y - c.turn.y) / (c.on[0].x - c.turn.x) ** 2) * (x - c.turn.x) ** 2
export const dots = (s: string): P[] => all(s, /(?:The point|Point \w) is ([^.]+)\./).map(([w]) => placeIn(w))
/** The height of a graph in pieces at an x, or null where it isn't there; more than one when it isn't a function. */
export function heights(ts: readonly Trail[], x: number): number[] {
  const out: number[] = []
  for (const t of ts) for (let i = 1; i < t.at.length; i++) {
    let [a, b] = [t.at[i - 1], t.at[i]]
    const far = 1000, dx = b.x - a.x, dy = b.y - a.y
    const open = [i === 1 && t.from === 'open' ? a : null, i === t.at.length - 1 && t.to === 'open' ? b : null]
    if (i === 1 && t.from === 'edge') a = { x: a.x - dx * far, y: a.y - dy * far }
    if (i === t.at.length - 1 && t.to === 'edge') b = { x: b.x + dx * far, y: b.y + dy * far }
    if (dx === 0 || (x - a.x) * (x - b.x) > 0) continue
    const y = a.y + (dy / dx) * (x - a.x)
    if (!open.some((o) => o && o.x === x) && !out.some((v) => Math.abs(v - y) < 1e-9)) out.push(y)
  }
  return out
}
/** The graphs to choose from, by name. */
export const choices = (s: string): [string, string][] => all(s, /(Graph [A-D]): (.+?)(?= Graph [A-D]: |$)/) as [string, string][]
/** The one choice that passes. */
export function theOne(options: readonly [string, string][], ok: (words: string) => boolean): string {
  const hits = options.filter(([, w]) => ok(w)).map(([k]) => k)
  if (options.length !== 4 || hits.length !== 1) throw new Error(`${hits.length} of ${options.length} choices fit`)
  return hits[0]
}

// ---------- typed answers, by putting numbers in ----------

/** "(3, −2)" as values. */
export function pairIn(answer: string): Frac[] {
  const m = /^\((.+)\)$/.exec(answer)
  if (!m) throw new Error(`"${answer}" isn't a point`)
  return m[1].split(', ').map((x) => exactly(valueAt(x)))
}
export const isPair = (...want: Frac[]) => (answer: string): boolean => { const got = pairIn(answer); return got.length === want.length && got.every((v, i) => fcmp(v, want[i]) === 0) }
export const trueAt = (equation: string, env: Env): boolean => { const [l, r] = equation.split(' = '); return near(valueAt(l, env), valueAt(r, env)) }
/** Whether an equation is the line through two places: true at both, and beside them not. */
export const lineThrough = (x1: Frac, y1: Frac, x2: Frac, y2: Frac) => (answer: string): boolean => {
  const at = (x: Frac, y: Frac) => trueAt(answer, { x, y }), bit = frac(1, 7)
  return at(x1, y1) && at(x2, y2) && at(fadd(x2, fsub(x2, x1)), fadd(y2, fsub(y2, y1))) && !(at(x1, fadd(y1, bit)) && at(fadd(x1, bit), y1))
}
/** Two places on a line, found by solving its equation for y (or, for an upright one, for x). */
export function placesOn(equation: string): [Frac, Frac, Frac, Frac] {
  const y = (x: number) => { const v = crossing(equation, 'y', { x: frac(x) }); if (typeof v === 'string') throw new Error('upright'); return exactly(v) }
  return [frac(0), y(0), frac(1), y(1)]
}
export const sameLineAs = (equation: string) => lineThrough(...placesOn(equation))

const SIGN = /^(.+?) ([<>≤≥]) (.+)$/
/** The last few inequalities read, so trying many numbers in one reads it once. */
const READ = new Map<string, (env: Env) => boolean>()
function test(s: string): (env: Env) => boolean {
  const had = READ.get(s)
  if (had) return had
  const m = SIGN.exec(tidy(s))
  if (!m) throw new Error(`"${s}" isn't an inequality`)
  const left = calculation(m[1]), right = calculation(m[3]), counted = m[2] === '≤' || m[2] === '≥', less = m[2] === '<' || m[2] === '≤'
  const out = (env: Env) => { const l = left(env), r = right(env); return near(l, r) ? counted : l < r === less }
  if (READ.size > 2000) READ.clear()
  READ.set(s, out)
  return out
}
/** Whether an inequality holds with these numbers in it. */
export const heldAt = (s: string, env: Env): boolean => test(s)(env)
/** Places all over the plane: every square across, and every half square up. */
const FIELD: readonly P[] = Array.from({ length: 11 * 21 }, (_, i) => ({ x: (i % 11) - 5, y: (Math.floor(i / 11) - 10) / 2 }))
const HALVES = new Map(Array.from({ length: 21 }, (_, i) => [(i - 10) / 2, frac(i - 10, 2)]))
const envAt = ({ x, y }: P): Env => ({ x: HALVES.get(x)!, y: HALVES.get(y)! })
/** Whether an inequality in x and y is true at just the places a test says, each on, above and below its edge. */
export const sameField = (test: (p: P) => boolean) => (answer: string): boolean => FIELD.every((p) => heldAt(answer, envAt(p)) === test(p))
export const fieldOf = (s: string) => (p: P): boolean => heldAt(s, envAt(p))
export const agreeOnField = (a: (p: P) => boolean, b: (p: P) => boolean): boolean => FIELD.every((p) => a(p) === b(p))

/** Whether a number is allowed by an answer like "−3 < x ≤ 5", "x < 1 or x > 4", or one of the words. */
export const allowed = (answer: string, letter: string, v: Frac): boolean => allows(answer)({ [letter]: v })
const allows = (answer: string): ((env: Env) => boolean) => {
  if (answer === 'no solution') return () => false
  if (answer === 'all real numbers') return () => true
  const had = READ.get(answer)
  if (had) return had
  const parts = answer.split(' or ').map((part) => {
    const bits = part.split(/ ([<>≤≥]) /)
    return Array.from({ length: (bits.length - 1) / 2 }, (_, i) => test(`${bits[2 * i]} ${bits[2 * i + 1]} ${bits[2 * i + 2]}`))
  })
  const out = (env: Env) => parts.some((p) => p.every((t) => t(env)))
  READ.set(answer, out)
  return out
}
const beside = (all: readonly Frac[]) => all.flatMap((v) => [-1n, 0n, 1n].map((d) => frac(v.p * 60n + d * v.q, v.q * 60n)))
const FAR = [frac(-5000), frac(5000)], WHOLES = [...FAR, ...Array.from({ length: 81 }, (_, i) => frac(i - 40))], CLOSELY = [...FAR, ...beside(WHOLES.slice(2))]
/** Whether an answer allows just the numbers a test does: tried far out, at every whole number, and at and beside the ends given (or every whole number, with none given). */
export const sameNumbers = (letter: string, test: (v: Frac) => boolean, ends?: readonly Frac[]) => (answer: string): boolean => {
  return (ends ? [...WHOLES, ...beside(ends)] : CLOSELY).every((v) => allowed(answer, letter, v) === test(v))
}
export const toNumber = (f: Frac): number => Number(f.p) / Number(f.q)

// ---------- the number line, shaded ----------

/** Whether a number is in the shaded part of a number line, from its words. */
export function onLine(s: string): (v: Frac) => boolean {
  const { each } = scale(s)
  const at = (w: string) => { const m = /^(an open|a filled) circle (?:on (\S+)|(\d+) spaces? to the (right|left) of (\S+))$/.exec(w)!; return { counted: m[1] === 'a filled', v: m[2] ? calc(m[2]) : fadd(calc(m[5]), fmul(each, frac(Number(m[3]) * (m[4] === 'right' ? 1 : -1)))) } }
  const parts = all(s, /(?:The line is|It is also) shaded from (.+?circle.+?)\.(?= |$)/).map(([w]) => {
    const [first, rest] = w.split(/ (?=to an? |all the way)/), a = at(first), right = (v: Frac) => fcmp(v, a.v) > 0 || (a.counted && feq(v, a.v)), left = (v: Frac) => fcmp(v, a.v) < 0 || (a.counted && feq(v, a.v))
    if (rest === 'all the way to the right') return right
    if (rest === 'all the way to the left') return left
    const b = at(rest.replace(/^to /, ''))
    return (v: Frac) => right(v) && (fcmp(v, b.v) < 0 || (b.counted && feq(v, b.v)))
  })
  if (!parts.length) throw new Error(`nothing is shaded in "${s}"`)
  return (v) => parts.some((p) => p(v))
}
/** Every number an answer names, as a place to test closely. */
const endsIn = (answer: string): Frac[] => (answer.match(/−?\d+(?:\/\d+)?/g) ?? []).map(calc)
/** Whether an answer allows the same numbers as a test does, looked at closely around the answer's own ends. */
export const sameStretch = (test: (v: Frac) => boolean) => (answer: string): boolean => sameNumbers('x', test, endsIn(answer))(answer)
export const solvesInequality = (given: string) => sameStretch((v) => allowed(given, 'x', v))
/** The number line that shows a given inequality's solution. */
export const lineShowing = (given: string, picture: string): string => theOne(choices(picture), (w) => { const on = onLine(w); return Array.from({ length: 97 }, (_, i) => frac(i - 48, 6)).every((v) => on(v) === allowed(given, 'x', v)) })
