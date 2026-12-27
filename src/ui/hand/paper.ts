// The paper's own measures. A unit is a hundredth of the space between the base
// line and the middle line, so a letter's points fit any size of paper. Down the
// page, each row stands under the one before.

import type { Dab, InkStroke } from '../../app/ink.ts'
import { length, trail, type Cubic, type Pt } from '../../gen/hand/curve.ts'
import type { Stroke } from '../../gen/hand/write.ts'

/** From one row's base line to the next one's, and above the first. */
export const ROW = 330, ABOVE = 218
/** Where writing starts, from the left edge. */
export const LEFT = 34

/** The space from the base line to the middle line, in px. On an iPad there are about 5.2 px to a millimeter, so the middle one is 5.5 mm there. */
export const SIZES = { big: 46, real: 29, small: 21 } as const
export type Size = keyof typeof SIZES
export interface Prefs {
  hand: 'print' | 'cursive'
  size: Size
  /** A pen has written here, and whether a finger may too. */
  pen: boolean
  finger: boolean
  /** It has said once that a tablet is nicer. */
  told: boolean
}
const KEY = 'brainsmithing.hand'
type Kept = Pick<Storage, 'getItem' | 'setItem'>
export function loadPrefs(s: Kept | null, tablet: boolean): Prefs {
  const start: Prefs = { hand: 'print', size: tablet ? 'real' : 'big', pen: false, finger: false, told: false }
  try {
    const had = JSON.parse(s?.getItem(KEY) ?? '{}') as Partial<Prefs>
    return {
      hand: had.hand === 'cursive' ? 'cursive' : 'print',
      size: had.size !== undefined && had.size in SIZES ? had.size : start.size,
      pen: had.pen === true, finger: had.finger === true, told: had.told === true,
    }
  } catch { return start }
}
export function savePrefs(s: Kept | null, p: Prefs): void { try { s?.setItem(KEY, JSON.stringify(p)) } catch { /* It isn't remembered, and that's all. */ } }

/** A tall letter at its biggest is this many px. */
const TALLEST = 300
/**
 * How big a unit is, in px: the size that was picked, or smaller, so that what
 * was written on wider paper still fits. Everyday and Small are real sizes. Big
 * isn't, so with `room` for a few letters by themselves it grows to fill it, up
 * to a tall letter of 300 px and a row that's half the window.
 */
export function unitFor(size: Size, width: number, written: number | null, room?: { across: number; tall: number }): number {
  const set = SIZES[size] / 100, most = size === 'big' && room ? Math.max(set, Math.min(TALLEST / 200, width / room.across, room.tall / ROW)) : set
  return Math.min(most, written ? width / written : Infinity)
}
/** Where on the paper a press is, `x` and `y` being px from its top left. The base line of the first row is 0, and up is up. */
export const placeOn = (x: number, y: number, unit: number): Pt => ({ x: x / unit, y: ABOVE - y / unit })
export const heightOf = (rows: number): number => rows * ROW
export const baseOf = (row: number): number => -row * ROW

const ends = (s: InkStroke) => { let l = Infinity, r = -Infinity, b = Infinity, t = -Infinity; for (const [x, y] of s) { if (x < l) l = x; if (x > r) r = x; if (y < b) b = y; if (y > t) t = y } return { l, r, b, t } }
/** Which row a stroke is on: a line sits between a tail below and a tall one above. */
export const rowOf = (s: InkStroke): number => { const { b, t } = ends(s); return Math.max(0, Math.round((50 - (b + t) / 2) / ROW)) }
const toRow = (s: InkStroke, row: number): Dab[] => s.map(([x, y, p]) => [x, y - baseOf(row), p])
/** What's on each row, with that row's base line at 0. */
export function byRow(strokes: readonly InkStroke[]): Map<number, Dab[][]> {
  const rows = new Map<number, Dab[][]>()
  for (const s of strokes) { const r = rowOf(s); rows.set(r, [...(rows.get(r) ?? []), toRow(s, r)]) }
  return rows
}

export interface Group { row: number; strokes: Dab[][]; l: number; r: number }
/** Letters written apart, in the order they were begun: strokes that stand over one another, or nearly, are one letter's. */
export function groups(strokes: readonly InkStroke[], apart = 20): Group[] {
  const out: (Group & { n: number })[] = []
  strokes.forEach((s, n) => {
    const row = rowOf(s), { l, r } = ends(s), mine = toRow(s, row)
    const near = out.filter((g) => g.row === row && l < g.r + apart && r > g.l - apart)
    const one = { row, n, l, r, strokes: [mine] }
    for (const g of near) { out.splice(out.indexOf(g), 1); one.n = Math.min(one.n, g.n); one.l = Math.min(one.l, g.l); one.r = Math.max(one.r, g.r); one.strokes = [...g.strokes, ...one.strokes] }
    out.push(one)
  })
  return out.sort((a, b) => a.n - b.n).map(({ row, l, r, strokes }) => ({ row, l, r, strokes }))
}
export const points = (s: InkStroke): Pt[] => s.map(([x, y]) => ({ x, y }))

/** The words of a text in rows no wider than `room`. */
export function wrap(text: string, widthOf: (s: string) => number, room: number): string[] {
  const rows: string[] = []
  for (const w of text.split(' ')) { const last = rows.at(-1); if (last !== undefined && widthOf(`${last} ${w}`) <= room) rows[rows.length - 1] = `${last} ${w}`; else rows.push(w) }
  return rows
}

/** A number for an SVG. */
export const n = (x: number) => String(Math.round(x * 10) / 10)
/** A stroke as an SVG path, turned over, since a screen counts down. */
export const pathOf = (of: readonly Cubic[]): string => of.map(([a, b, c, d], i) => `${i ? '' : `M${n(a.x)} ${n(-a.y)}`}C${n(b.x)} ${n(-b.y)} ${n(c.x)} ${n(-c.y)} ${n(d.x)} ${n(-d.y)}`).join('')
/** A pen moves about this far in a second, in units. */
const SPEED = 330
/** When each stroke starts and how long it takes, in seconds, one after another. */
export function times(strokes: readonly Stroke[]): { at: number; long: number }[] {
  const out: { at: number; long: number }[] = []
  for (const s of strokes) { const last = out.at(-1); out.push({ at: last ? last.at + last.long + 0.3 : 0.2, long: Math.max(0.15, length(trail(s.of, 12)) / SPEED) }) }
  return out
}

/** The second half of a double tap lands on whatever has come up in the button's place, and isn't meant for it. */
export const once = (e: { detail: number; stopPropagation(): void }): void => { if (e.detail > 1) e.stopPropagation() }
