// An answer marked on a picture: a place on a number line's ticks or a grid's
// crossings, and the number or pair it stands for. Everything is counted in
// whole ticks and squares, so nothing is ever measured off the screen.

import { feq, frac, parseFraction, plainFrac, fromDec, type Frac } from '../gen/frac.ts'
import { parseTyped } from '../gen/dec.ts'
import type { Picture, XY } from './sketch.ts'
import { tickText } from './say.ts'
import type { Diagram, Markable } from './types.ts'

/** Ticks along a line (y is 0), or squares from a grid's origin. */
export interface Spot { x: number; y: number }

export const markable = (d: Diagram | undefined): d is Markable => d?.kind === 'line' || d?.kind === 'grid'

const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v)) + 0
const range = (d: Markable): { x: [number, number]; y: [number, number] } => (d.kind === 'line' ? { x: [d.from, d.to], y: [0, 0] } : { x: d.x, y: d.y })

/** The tick or crossing closest to a point on the picture. */
export function nearest(p: NonNullable<Picture['place']>, at: XY): Spot {
  return { x: clamp(Math.round((at[0] - p.origin[0]) / p.step[0]), p.x), y: p.step[1] === 0 ? 0 : clamp(Math.round((at[1] - p.origin[1]) / p.step[1]), p.y) }
}

/** One step over from a mark; the first step starts from 0 (or the end nearest it), or the origin. */
export function moved(d: Markable, from: Spot | null, dx: number, dy: number): Spot {
  const { x, y } = range(d), start = from ?? { x: clamp(0, x), y: clamp(0, y) }
  return { x: clamp(start.x + dx, x), y: clamp(start.y + dy, y) }
}

/** What a spot stands for, as the log keeps it: "-3", "7/4" or "(3, -2)". */
export function spotText(d: Markable, s: Spot): string {
  if (d.kind === 'line') return plainFrac(frac(s.x * d.tick[0], d.tick[1]))
  const [wx, wy] = d.worth ?? [1, 1]
  return `(${s.x * wx}, ${s.y * wy})`
}

/** The spot an answer in the log stands for, or null when it isn't one on this picture. */
export function spotAt(d: Markable, text: string): Spot | null {
  const v = parseSpot(text)
  if (!v || (v.up === undefined) !== (d.kind === 'line')) return null
  const [wx, wy] = d.kind === 'line' ? [frac(d.tick[0], d.tick[1]), frac(1)] : (d.worth ?? [1, 1]).map((w) => frac(w)), { x, y } = range(d)
  const each = (n: Frac, w: Frac) => { const q = frac(n.p * w.q, n.q * w.p); return q.q === 1n ? Number(q.p) : NaN }
  const s = { x: each(v.value, wx), y: v.up === undefined ? 0 : each(v.up, wy) }
  return s.x >= x[0] && s.x <= x[1] && s.y >= y[0] && s.y <= y[1] ? s : null
}

const number = (s: string): Frac | null => { const x = parseTyped(s); return parseFraction(s)?.value ?? (x && fromDec(x)) }
interface Place { value: Frac; up?: Frac }
/** A marked answer as its value, or as its two coordinates. */
export function parseSpot(text: string): Place | null {
  const m = /^\(([^,()]+), ([^,()]+)\)$/.exec(text)
  if (m) { const x = number(m[1]), y = number(m[2]); return x && y && { value: x, up: y } }
  const x = number(text)
  return x && { value: x }
}
export const sameSpot = (a: Place, b: Place): boolean => feq(a.value, b.value) && (a.up === undefined || b.up === undefined ? a.up === b.up : feq(a.up, b.up))

/** Where a mark is, read out as it moves: counted from what's labeled, never as the number it stands for. */
export function spotWords(d: Markable, s: Spot): string {
  if (d.kind === 'grid') {
    const x = Math.abs(s.x), y = Math.abs(s.y), side = `${x} ${s.x > 0 ? 'right' : 'left'}`, up = `${y} ${s.y > 0 ? 'up' : 'down'}`
    return !x && !y ? 'At the origin.' : `${[x ? side : '', y ? up : ''].filter(Boolean).join(', ')} from the origin.`
  }
  const at = [...d.show].sort((a, b) => a - b), near = at.findLast((t) => t <= s.x) ?? at[0], off = s.x - near
  return off === 0 ? `On ${tickText(d, near)}.` : `${Math.abs(off)} ${Math.abs(off) === 1 ? 'space' : 'spaces'} ${off > 0 ? 'right' : 'left'} of ${tickText(d, near)}.`
}
