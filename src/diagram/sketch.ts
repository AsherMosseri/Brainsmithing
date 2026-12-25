// A drawing surface for diagrams, in CSS pixels. Everything is laid out for the
// narrowest phone (320px wide, so 288 for the picture) and the finished
// picture only ever scales up from there, so text is never smaller than it is
// here. Lines go in first; labels say what they belong to and which side
// they'd like, and finish() finds each one a place clear of the lines and of
// the other labels.

export type XY = readonly [number, number]

/** The picture's full width: a 320px phone less its margins. */
export const WIDTH = 288
export const FONT = 15
/** The smallest text in any diagram. */
export const SMALL = 14
const EDGE = 4

export type Ink = 'main' | 'thin' | 'dash' | 'soft' | 'mark' | 'markdash' | 'span'
export type Fill = 'shade' | 'paper'
export type Mark =
  | { t: 'path'; pts: XY[]; close?: true; ink: Ink | null; fill?: Fill }
  /** Part of an ellipse, in degrees counterclockwise from the right; `pie` closes it at the center. */
  | { t: 'arc'; c: XY; rx: number; ry: number; from: number; to: number; ink: Ink | null; fill?: Fill; pie?: true }
  | { t: 'dot'; at: XY; r: number; open?: true }
  /** `at` is its middle; `start` lines it up on its left edge instead, whatever font it's in. */
  | { t: 'text'; at: XY; text: string; size: number; italic?: true; start?: true }

export interface Picture {
  w: number
  h: number
  marks: Mark[]
  /** Labels left touching a line or another label, or outside the picture. Tests hold this at none. */
  crowded: string[]
  /** For a picture an answer can be marked on: pixels for a position, in ticks or squares. */
  place?: { origin: XY; step: XY; x: [number, number]; y: [number, number] }
}

const RAD = Math.PI / 180
/** A step of `r` pixels in a direction (degrees counterclockwise from the right; the screen's y goes down). */
export const toward = (deg: number, r = 1): XY => [Math.cos(deg * RAD) * r, -Math.sin(deg * RAD) * r]
export const plus = (a: XY, b: XY): XY => [a[0] + b[0], a[1] + b[1]]
export const between = (a: XY, b: XY, t = 0.5): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
/** The direction from a to b, in degrees. */
export const heading = (a: XY, b: XY): number => Math.atan2(a[1] - b[1], b[0] - a[0]) / RAD

// Widths in ems, a little over the widest of the app's fonts (and near Georgia's, which stands in while they load).
const NARROW = /[.,:;'|ijl ]/, WIDE = /[mwMWOQDGHN%]/
export const textWidth = (s: string, size = FONT): number =>
  [...s].reduce((sum, ch) => sum + (NARROW.test(ch) ? 0.31 : WIDE.test(ch) ? 0.86 : /[°()]/.test(ch) ? 0.36 : /[A-Z]/.test(ch) ? 0.68 : 0.56), 0) * size

export interface Box { x0: number; y0: number; x1: number; y1: number }
const boxAt = (c: XY, w: number, h: number): Box => ({ x0: c[0] - w / 2, y0: c[1] - h / 2, x1: c[0] + w / 2, y1: c[1] + h / 2 })
export const textBox = (m: { at: XY; text: string; size: number }): Box => boxAt(m.at, textWidth(m.text, m.size), m.size * 0.86)
export const overlap = (a: Box, b: Box, gap = 0): boolean => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap

/** Whether a line passes through a box (clipping it to the box leaves something). */
export function crosses(a: XY, b: XY, box: Box): boolean {
  // Both ends off the same side: no need to look closer.
  if ((a[0] < box.x0 && b[0] < box.x0) || (a[0] > box.x1 && b[0] > box.x1) || (a[1] < box.y0 && b[1] < box.y0) || (a[1] > box.y1 && b[1] > box.y1)) return false
  let lo = 0, hi = 1
  for (const [p, d, min, max] of [[a[0], b[0] - a[0], box.x0, box.x1], [a[1], b[1] - a[1], box.y0, box.y1]]) {
    if (Math.abs(d) < 1e-9) { if (p < min || p > max) return false; continue }
    const t0 = (min - p) / d, t1 = (max - p) / d
    lo = Math.max(lo, Math.min(t0, t1))
    hi = Math.min(hi, Math.max(t0, t1))
    if (lo > hi) return false
  }
  return true
}

/** Whether the line from a to b comes between p and q. One that starts at p, or runs through it, doesn't. */
function parts(a: XY, b: XY, p: XY, q: XY): boolean {
  const side = (u: XY, v: XY, w: XY) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]), long = Math.hypot(b[0] - a[0], b[1] - a[1])
  return Math.abs(side(a, b, p)) > long * 0.5 && side(a, b, p) * side(a, b, q) < 0 && side(p, q, a) * side(p, q, b) < 0
}

/** How far a place is from the line between a and b. */
function apart(p: XY, a: XY, b: XY): number {
  const u = [b[0] - a[0], b[1] - a[1]], t = Math.min(1, Math.max(0, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1)))
  return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t)
}

/** How far a place is from a box: 0 inside it. */
const offBox = (b: Box, [x, y]: XY): number => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1))
/** How far a box is from the line between two places, tried at points all over it. */
function boxOff(b: Box, p: XY, q: XY): number {
  let least = Infinity
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) least = Math.min(least, apart([b.x0 + ((b.x1 - b.x0) * i) / 4, b.y0 + ((b.y1 - b.y0) * j) / 2], p, q))
  return least
}

/** Points along part of an ellipse, one every so many degrees. The drawing uses close ones, so no corner shows; keeping labels off it needs fewer. */
export const arcPoints = (c: XY, rx: number, ry: number, from: number, to: number, every = 8): XY[] => {
  const n = Math.max(2, Math.ceil(Math.abs(to - from) / every))
  return Array.from({ length: n + 1 }, (_, i) => { const a = (from + ((to - from) * i) / n) * RAD; return [c[0] + Math.cos(a) * rx, c[1] - Math.sin(a) * ry] })
}
/** A mark's outline as straight pieces, for keeping labels off it. */
export function outline(m: Mark): [XY, XY][] {
  if (m.t === 'text') return []
  const pts = m.t === 'path' ? (m.close ? [...m.pts, m.pts[0]] : m.pts)
    : m.t === 'arc' ? [...(m.pie ? [m.c] : []), ...arcPoints(m.c, m.rx, m.ry, m.from, m.to), ...(m.pie ? [m.c] : [])] : arcPoints(m.at, m.r, m.r, 0, 360)
  return pts.slice(1).map((p, i) => [pts[i], p])
}

/** Where along an edge its label may sit: the middle, or a bit to either side. */
const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]

/** What a label belongs to, and what it mustn't be taken for: another place that's closer, by a share of the distance or some pixels, or another line. */
export interface Owner { place?: readonly [own: XY, others: readonly XY[], share: number, more: number]; line?: readonly [XY, XY] }
interface Label { text: string; ats: readonly XY[]; dirs: readonly number[]; gap: number; reach: number; size: number; italic?: true; start?: true; fixed?: boolean; seen?: XY | true; within?: readonly [XY, number]; owner?: Owner; clear?: number }

export class Sketch {
  readonly marks: Mark[] = []
  private readonly labels: Label[] = []
  place: Picture['place']
  /** The room this drawing has, before labels. */
  readonly w: number
  readonly h: number
  /** How wide the finished picture is, whatever's in it. */
  readonly full: number
  constructor(w: number, h: number, full = WIDTH) { this.w = w; this.h = h; this.full = full }

  line(a: XY, b: XY, ink: Ink = 'main') { this.marks.push({ t: 'path', pts: [a, b], ink }) }
  path(pts: XY[], o: { ink?: Ink | null; fill?: Fill; close?: boolean } = {}) {
    this.marks.push({ t: 'path', pts, ink: o.ink === undefined ? 'main' : o.ink, ...(o.close === false ? {} : { close: true as const }), ...(o.fill ? { fill: o.fill } : {}) })
  }
  arc(c: XY, r: number | [number, number], from: number, to: number, o: { ink?: Ink | null; fill?: Fill; pie?: true } = {}) {
    const [rx, ry] = typeof r === 'number' ? [r, r] : r
    this.marks.push({ t: 'arc', c, rx, ry, from, to, ink: o.ink === undefined ? 'main' : o.ink, ...(o.fill ? { fill: o.fill } : {}), ...(o.pie ? { pie: true as const } : {}) })
  }
  dot(at: XY, r = 5, open = false) { this.marks.push({ t: 'dot', at, r, ...(open ? { open: true as const } : {}) }) }

  /**
   * A label for whatever is at `at` (or at any of several places, best first):
   * beside it in the first direction, or as near that as is clear. `reach` is
   * how much further out it may go; `fixed` ones go in first and don't move out.
   * One with `seen` keeps every line from coming between it and that place, or
   * with `true`, between it and what it's a label for.
   * One with `owner` has to be clearly nearer to its own place or line than to
   * another. If it can't be, it counts as crowded, as one that touches a line does.
   * One with `within` stays in that circle, and one with `clear` keeps that far
   * from the labels already there.
   */
  label(text: string, at: XY | readonly XY[], dir: number | readonly number[], o: { gap?: number; reach?: number; size?: number; italic?: boolean; fixed?: boolean; start?: boolean; seen?: XY | true; within?: readonly [XY, number]; owner?: Owner; clear?: number } = {}) {
    this.labels.push({ text, ats: typeof at[0] === 'number' ? [at as XY] : at as readonly XY[], dirs: typeof dir === 'number' ? [dir] : dir, gap: o.gap ?? 5, reach: o.reach ?? 24, size: o.size ?? FONT, ...(o.italic ? { italic: true as const } : {}), ...(o.fixed ? { fixed: true } : {}), ...(o.start ? { start: true as const } : {}), ...(o.seen ? { seen: o.seen } : {}), ...(o.within ? { within: o.within } : {}), ...(o.owner ? { owner: o.owner } : {}), ...(o.clear ? { clear: o.clear } : {}) })
  }
  /** A label on the outside of the edge from a to b, for a shape drawn counterclockwise (or on its inside). */
  edge(text: string, a: XY, b: XY, inside = false) {
    const out = heading(a, b) + (inside ? 90 : -90)
    this.label(text, ALONG.map((t) => between(a, b, t)), [out, out - 12, out + 12, out - 30, out + 30], { reach: 30 })
  }
  /** A label close beside a line inside the shape, on whichever side has room; `dirs` is best first. */
  beside(text: string, a: XY, b: XY, dirs: readonly number[]) { this.label(text, ALONG.map((t) => between(a, b, t)), dirs, { gap: 5, reach: 9 }) }

  /** The curve that marks an angle at `v`, and its label inside it. A right angle gets its square corner. */
  angle(v: XY, from: number, to: number, text: string | null, o: { r?: number; square?: boolean } = {}) {
    const size = to - from, r = o.r ?? (size < 40 ? 30 : size < 70 ? 24 : 18)
    if (o.square) {
      const k = 11, a = plus(v, toward(from, k)), b = plus(v, toward(to, k))
      this.path([a, plus(a, toward(to, k)), b], { ink: 'thin', close: false })
    } else if (text !== null) this.arc(v, r, from, to, { ink: 'thin' })
    if (text !== null) this.label(text, plus(v, toward((from + to) / 2, o.square ? 14 : r)), [(from + to) / 2], { gap: 3, reach: 70 })
  }

  /** A square bracket along the edge from a to b, `off` pixels to its outside, with its label. */
  bracket(text: string, a: XY, b: XY, dir: number, off = 6) {
    const u = toward(dir, off), t = toward(dir, off + 5), p = plus(a, t), q = plus(b, t)
    this.path([plus(a, u), p, q, plus(b, u)], { ink: 'thin', close: false })
    this.label(text, between(p, q), dir, { gap: 4, fixed: true })
  }

  /** Small arrowheads halfway along, for lines that are parallel. */
  arrow(at: XY, deg: number, ink: Ink = 'main', k = 7) {
    this.path([plus(at, toward(deg + 150, k)), at, plus(at, toward(deg - 150, k))], { ink, close: false })
  }

  finish(): Picture {
    const crowded: string[] = [], placed: Box[] = [], fixedOnes: boolean[] = [], texts: Mark[] = []
    const lines = this.marks.flatMap((m) => ((m.t === 'path' || m.t === 'arc') && (m.ink === 'soft' || m.ink === null) ? [] : outline(m)))
    // An angle's own curve and a tick are no wall.
    const walls = this.marks.flatMap((m) => (m.t === 'path' && m.ink !== 'thin' && m.ink !== 'soft' ? outline(m) : [])).filter(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 14)
    // Every line but the one a label is for, and any that carries straight on from it.
    const rivals = (p: XY, q: XY) => walls.filter(([a, b]) => { const turn = Math.abs(heading(p, q) - heading(a, b)) % 180; return Math.min(turn, 180 - turn) >= 1 || apart(a, p, q) >= 1 })
    for (const l of [...this.labels].sort((a, b) => Number(b.fixed ?? false) - Number(a.fixed ?? false))) {
      const w = textWidth(l.text, l.size), h = l.size * 0.86, others = placed.map((b, i) => [b, fixedOnes[i]] as const)
      let best: { at: XY; box: Box; cost: number } | null = null
      search: for (let out = 0; out <= (l.fixed ? 0 : l.reach); out += 3) {
        for (const [j, from] of l.ats.entries()) for (const [i, deg] of l.dirs.entries()) {
          const u = toward(deg), far = l.gap + out + (Math.abs(u[0]) * w + Math.abs(u[1]) * h) / 2
          const at = plus(from, [u[0] * far, u[1] * far]), box = boxAt(at, w, h)
          const near = { x0: box.x0 - 2, y0: box.y0 - 1.5, x1: box.x1 + 2, y1: box.y1 + 1.5 }
          // What's in the way, worst first; a place that's already no better than the best so far isn't looked at further.
          const most = best ? best.cost : Infinity
          let cost = (out / 3 + i + j) * 0.01
          for (const b of placed) if (overlap(b, box, 3)) cost += 100
          if (l.clear) for (const [b, fixed] of others) if (!fixed && overlap(b, box, l.clear)) cost += 10
          if (cost >= most) continue
          if (l.within && Math.hypot(at[0] - l.within[0][0], at[1] - l.within[0][1]) > l.within[1]) cost += 20
          if (l.seen && walls.some(([a, b]) => parts(a, b, l.seen === true ? from : l.seen!, at))) cost += 20
          for (const [a, b] of lines) if (cost < most && crosses(a, b, near)) cost += 10
          if (cost >= most) continue
          if (l.owner?.place) { const [own, all, share, more] = l.owner.place, reach = offBox(box, own) * share + more; if (all.some((p) => offBox(box, p) < reach)) cost += 10 }
          if (l.owner?.line) { const [p, q] = l.owner.line, own = boxOff(box, p, q) * 1.15; if (rivals(p, q).some(([a, b]) => boxOff(box, a, b) < own)) cost += 10 }
          if (!best || cost < best.cost) best = { at, box, cost }
          if (cost < 1) break search
        }
      }
      if (best!.cost >= 10) crowded.push(l.text)
      placed.push(best!.box)
      fixedOnes.push(l.fixed === true)
      texts.push({ t: 'text', at: best!.at, text: l.text, size: l.size, ...(l.italic ? { italic: true as const } : {}), ...(l.start ? { start: true as const } : {}) })
    }
    const xs: number[] = [], ys: number[] = []
    for (const m of this.marks) for (const [a, b] of outline(m)) { xs.push(a[0], b[0]); ys.push(a[1], b[1]) }
    for (const b of placed) { xs.push(b.x0, b.x1); ys.push(b.y0, b.y1) }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const wide = x1 - x0 + 2 * EDGE
    const by: XY = [(Math.max(this.full, wide) - (x1 - x0)) / 2 - x0, EDGE - y0]
    const moved = (m: Mark): Mark => (m.t === 'path' ? { ...m, pts: m.pts.map((p) => plus(p, by)) } : m.t === 'arc' ? { ...m, c: plus(m.c, by) } : { ...m, at: plus(m.at, by) })
    return {
      w: Math.max(this.full, wide), h: Math.ceil(y1 - y0 + 2 * EDGE), marks: [...this.marks, ...texts].map(moved), crowded,
      ...(this.place ? { place: { ...this.place, origin: plus(this.place.origin, by) } } : {}),
    }
  }
}

/** Fits points in any units into a box of pixels, keeping their proportions. The y axis points up. */
export function fit(pts: readonly XY[], w: number, h: number): { at: (x: number, y: number) => XY; k: number } {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  const k = Math.min(x1 > x0 ? w / (x1 - x0) : Infinity, y1 > y0 ? h / (y1 - y0) : Infinity)
  return { at: (x, y) => [(x - x0) * k, (y1 - y) * k], k }
}
