// Reading a geometry figure from its words, for the checkers: its lengths and
// angles by their letters, and what's marked equal or parallel. And shapes on
// a grid, moves of the plane, and measuring with coordinates. Nothing here
// looks at the figure's data. Test code only.

import { fdiv, feq, frac, type Frac } from '../../frac.ts'
import { valueAt, type Env } from './algebra.ts'
import type { P } from './plane.ts'
import { all, find } from './see.ts'
import { tidy } from './read.ts'

/** A value as an ordinary number: plenty for measuring. */
export const real = (s: string, env: Env = {}): number => Number(valueAt(s, env) / 10n ** 25n) / 1e15
export const close = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9 * (1 + Math.abs(a))
/** Rounded to so many places, as a fraction. */
export const toPlaces = (x: number, places: number): Frac => frac(Math.round(x * 10 ** places), 10 ** places)

// ---------- lengths and angles by their letters ----------

const key = (on: string) => [...on].sort().join('')
export interface Seen {
  /** The label on a side, "AB" or "BA". Throws when it has none. */
  side(on: string): string
  has(on: string): boolean
  /** The label on an angle, by its corner or by three letters, without a degree sign. */
  angle(on: string): string
  hasAngle(on: string): boolean
  /** Sides marked equal to each other, in groups; the same for angles; and lines marked parallel. */
  sides: string[][]
  angles: string[][]
  parallel: string[][]
  square: string[]
}
const split = (s: string) => s.replace(' and ', ', ').split(', ')
export function seen(words: string): Seen {
  const s = tidy(words), sides = new Map<string, string>(), angles = new Map<string, string>()
  for (const line of s.split(/\. |\.$/)) {
    const side = /^([A-Z]{2}) is (?:marked |numbered )?(\S.*)$/.exec(line), angle = /^Angle ([A-Z]{1,3}) is (?:marked |numbered )?(.+)$/.exec(line)
    if (side) sides.set(key(side[1]), side[2])
    if (angle) angles.set(angle[1], angle[2].replace(/°$/, '').replace(/^\((.+)\)$/, '$1'))
  }
  const at = (on: string) => [on, [...on].reverse().join(''), ...(on.length === 3 ? [on[1]] : [])].find((x) => angles.has(x)) ?? (on.length === 1 ? [...angles.keys()].find((x) => x[1] === on) : undefined)
  const need = <T,>(v: T | undefined, on: string): T => { if (v === undefined) throw new Error(`${on} has no label in "${words}"`); return v }
  const groups = (re: RegExp) => all(s, re).map(([x]) => split(x))
  return {
    side: (on) => need(sides.get(key(on)), on), has: (on) => sides.has(key(on)),
    angle: (on) => need(angles.get(at(on) ?? ''), on), hasAngle: (on) => at(on) !== undefined,
    sides: groups(/((?:[A-Z]{2}, )*[A-Z]{2} and [A-Z]{2}) are marked equal/), angles: groups(/Angles ((?:[A-Z]{1,3}, )*[A-Z]{1,3} and [A-Z]{1,3}) are marked equal/), parallel: groups(/((?:[A-Z]{2}, )*[A-Z]{2} and [A-Z]{2}) are marked parallel/),
    square: all(s, /Angle ([A-Z]{1,3}) is a right angle/).map(([x]) => x),
  }
}
export const isEqual = (f: Seen, a: string, b: string): boolean => f.sides.some((g) => [a, b].every((x) => g.some((y) => key(y) === key(x))))
export const count = (label: string): number => { const x = Number(label); if (!Number.isFinite(x)) throw new Error(`"${label}" isn't a number`); return x }

// ---------- trying numbers ----------

/** The one whole number in a range that makes something true. */
export function seek(ok: (k: number) => boolean, lo = 1, hi = 400): Frac {
  const hits: number[] = []
  for (let k = lo; k <= hi; k++) if (ok(k)) hits.push(k)
  if (hits.length !== 1) throw new Error(`${hits.length} numbers fit`)
  return frac(hits[0])
}
export const wholeRoot = (n: number): Frac => seek((k) => k * k === n, 0, 2000)

// ---------- on the plane ----------

/** "3 left and 1 down", counted in squares from the origin. */
const spot = (w: string): P => {
  if (/the origin itself/.test(w)) return { x: 0, y: 0 }
  const x = /(\d+) (right|left)/.exec(w), y = /(\d+) (up|down)/.exec(w)
  if (!x && !y) throw new Error(`no place in "${w}"`)
  return { x: x ? Number(x[1]) * (x[2] === 'right' ? 1 : -1) : 0, y: y ? Number(y[1]) * (y[2] === 'up' ? 1 : -1) : 0 }
}
export interface Shape { names: string; dashed: boolean; at: P[] }
export const shapesIn = (words: string): Shape[] => [
  ...all(words, /(?:Triangle|Shape) ([A-Z]+)(, dashed,)? has these corners, counted in squares from the origin: ([^.]+)\./).map(([names, dashed, at]) => ({ names, dashed: !!dashed, at: at.split('; ').map((w) => spot(w)) })),
  ...all(words, /A (dashed|shaded) (?:triangle|shape with \d+ corners) has these corners, in order, counted in squares from the origin: ([^.]+)\./).map(([how, at]) => ({ names: '', dashed: how === 'dashed', at: at.split('; ').map((w) => spot(w)) })),
]
/** Where something was and where it is now. */
export function moved(words: string): [P[], P[]] {
  const all = shapesIn(words), from = all.find((x) => x.dashed), to = all.find((x) => !x.dashed)
  if (all.length !== 2 || !from || !to) throw new Error('not a shape and its image')
  return [from.at, to.at]
}
export type Move = (p: P) => P
export const samePlace = (p: P, q: P): boolean => Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9
/** Whether a move takes the first shape onto the second, whatever order the corners come in. */
export const takes = (f: Move, from: readonly P[], to: readonly P[]): boolean => from.length === to.length && from.every((p) => to.some((q) => samePlace(f(p), q)))
/** Straight across a line ax + by = c, by its nearest point. */
export const mirror = (a: number, b: number, c: number): Move => ({ x, y }) => { const t = (a * x + b * y - c) / (a * a + b * b); return { x: x - 2 * t * a, y: y - 2 * t * b } }
/** Around a center by any angle, counterclockwise. */
export const spin = (deg: number, o: P = { x: 0, y: 0 }): Move => ({ x, y }) => { const t = (deg * Math.PI) / 180, [u, v] = [x - o.x, y - o.y]; return { x: o.x + u * Math.cos(t) - v * Math.sin(t), y: o.y + u * Math.sin(t) + v * Math.cos(t) } }
export const stretch = (k: number, o: P = { x: 0, y: 0 }): Move => ({ x, y }) => ({ x: o.x + k * (x - o.x), y: o.y + k * (y - o.y) })
/** "3 left and 5 up" as a move. */
export const sliding = (w: string): Move => { const by = spot(w); return ({ x, y }) => ({ x: x + by.x, y: y + by.y }) }
/** The mirror a phrase names: "the x-axis", "the line y = −x", "x = 3". */
export function mirrorIn(w: string): Move {
  const s = w.replace('the line ', ''), at = /^([xy]) = (−?\d+)$/.exec(s)
  if (at) { const k = Number(at[2].replace('−', '-')); return at[1] === 'x' ? mirror(1, 0, k) : mirror(0, 1, k) }
  const named: Record<string, Move> = { 'the x-axis': mirror(0, 1, 0), 'the y-axis': mirror(1, 0, 0), 'y = x': mirror(1, -1, 0), 'y = −x': mirror(1, 1, 0) }
  if (!named[s]) throw new Error(`no mirror in "${w}"`)
  return named[s]
}
/** "90° clockwise", "180°", "270° counterclockwise" in degrees counterclockwise. */
export const turnIn = (w: string): number => { const [d, way] = find(w, /^(\d+)°(?: (counterclockwise|clockwise))?$/); return Number(d) * (way === 'clockwise' ? -1 : 1) }

export const dist = (p: P, q: P): number => Math.hypot(p.x - q.x, p.y - q.y)
/** The angle at the middle one of three places, in degrees. */
export const angleAt = (a: P, v: P, b: P): number => { const d = Math.abs(Math.atan2(a.y - v.y, a.x - v.x) - Math.atan2(b.y - v.y, b.x - v.x)) * (180 / Math.PI); return Math.min(d, 360 - d) }
/** A place on a circle around the origin, by its direction. */
export const onRing = (deg: number, r = 1): P => ({ x: r * Math.cos((deg * Math.PI) / 180), y: r * Math.sin((deg * Math.PI) / 180) })
/** Where two lines cross, each by two of its places. */
export function cross(a: P, b: P, c: P, d: P): P {
  const u = { x: b.x - a.x, y: b.y - a.y }, v = { x: d.x - c.x, y: d.y - c.y }, t = ((c.x - a.x) * v.y - (c.y - a.y) * v.x) / (u.x * v.y - u.y * v.x)
  return { x: a.x + t * u.x, y: a.y + t * u.y }
}
/** Area by adding up trapezoids under each side. */
export const areaOf = (ps: readonly P[]): number => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + ((p.y + q.y) * (q.x - p.x)) / 2 }, 0))
export const around = (ps: readonly P[]): number => ps.reduce((s, p, i) => s + dist(p, ps[(i + 1) % ps.length]), 0)
/** A length or area that's a whole number or a half. */
export const halfOf = (x: number): Frac => { const f = frac(Math.round(x * 2), 2); if (!close(Number(f.p) / Number(f.q), x)) throw new Error(`${x} isn't a whole number or a half`); return f }
export { fdiv, feq, frac }
export type { Frac, P }
