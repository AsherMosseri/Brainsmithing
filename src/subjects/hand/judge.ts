// What geometry can tell about a letter someone wrote, and nothing more: which
// way it went, whether an oval closed, a cross or a dot that isn't there, where
// it sits on the line, how tall it is and how it leans. It says one thing that's
// right and at most one to try. There's no number for how good it is, and when
// what's on the paper can't be matched with the letter, it says nothing.
//
// The writing is laid over each usual way to make the letter, letting it be
// wider, taller, leaned or moved. What that takes says how it sits, how tall it
// is and how it leans, and what's left over says whether it's this letter at all.

import { ways, type Letter, type Way } from '../../gen/hand/bank.ts'
import { length, trail, type Pt } from '../../gen/hand/curve.ts'

/** One stroke as it was drawn, in a letter's own units: 0 is the base line and 100 the middle line, and up is up. */
export type Ink = readonly Pt[]
export type Try = 'cross' | 'dot' | 'flipped' | 'way' | 'stem' | 'order' | 'open' | 'eye' | 'floats' | 'sinks' | 'small' | 'tall' | /** It leans back, */ 'lean' | /** or further than the hand does. */ 'over'
export type Good = 'closed' | 'way' | 'line' | 'height' | 'lean' | 'dot'
export interface Verdict {
  good: Good | null
  /** One thing to try, and where on what they wrote. `from` is how high the letter's own stroke starts, where one was made upward that comes down. */
  look: { what: Try; at: Pt; from?: number } | null
}

const STEP = 5
interface Bit extends Pt { /** Which way it's going, as a unit step. */ dx: number; dy: number; of: number }
function bits(ps: readonly Pt[], of: number): Bit[] {
  return ps.map((p, i) => {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)], n = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return { x: p.x, y: p.y, dx: (b.x - a.x) / n, dy: (b.y - a.y) / n, of }
  })
}
/** Even steps along what was drawn, whatever speed it was drawn at. */
export function even(ps: readonly Pt[], step = STEP): Pt[] {
  if (ps.length < 2) return [...ps]
  const out: Pt[] = [ps[0]]
  let left = step
  for (let i = 1; i < ps.length; i++) {
    let a = ps[i - 1]
    const b = ps[i]
    let d = Math.hypot(b.x - a.x, b.y - a.y)
    while (d >= left) { const f = left / d; a = { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }; out.push(a); d -= left; left = step }
    left -= d
  }
  return out
}

interface Model { parts: { kind: 'stroke' | 'dot' | 'cross'; bits: Bit[]; /** Without the leads. */ body: Bit[] }[]; all: Bit[]; body: Bit[]; /** Where the body's points are, to tell them from the leads'. */ hard: ReadonlySet<number>; close: Hole | null }
const keys = (ps: readonly Pt[]) => new Set(ps.map((p) => p.x * 1e4 + p.y))
const mirror = (w: Model): Model => { const f = (b: Bit): Bit => ({ ...b, x: -b.x, dx: -b.dx }); return { parts: w.parts.map((p) => ({ ...p, bits: p.bits.map(f), body: p.body.map(f) })), all: w.all.map(f), body: w.body.map(f), hard: keys(w.body.map(f)), close: w.close } }
const made = new Map<string, Model[]>()
function models(l: Letter): Model[] {
  const had = made.get(l.id)
  if (had) return had
  const all = ways(l).map((w: Way): Model => {
    const parts = w.strokes.map((s, i) => {
      if (s.kind === 'dot') { const p = s.of[0][0], b = [{ x: p.x, y: p.y, dx: 0, dy: 0, of: i }]; return { kind: s.kind, bits: b, body: b } }
      return { kind: s.kind, bits: bits(trail(s.of, STEP), i), body: bits(trail(s.of.slice(s.soft[0], s.of.length - s.soft[1]), STEP), i) }
    })
    const body = parts.flatMap((p) => p.body)
    return { parts, all: parts.flatMap((p) => p.bits), body, hard: keys(body), close: holes(parts.filter((p) => p.kind === 'stroke').map((p) => p.body), PEN)[0] ?? null }
  })
  made.set(l.id, all)
  return all
}

/** From the letter to what was written: x' = wide·x + lean·y + right, y' = tall·y + up. */
interface Fit { wide: number; lean: number; right: number; tall: number; up: number; left: number }
const move = (f: Fit, p: Pt): Pt => ({ x: f.wide * p.x + f.lean * p.y + f.right, y: f.tall * p.y + f.up })
const nearest = (ps: readonly Bit[], p: Pt, d?: { dx: number; dy: number }) => {
  let best = 0, cost = Infinity
  for (let i = 0; i < ps.length; i++) {
    const q = ps[i]
    let c = (q.x - p.x) ** 2 + (q.y - p.y) ** 2
    // Lines that cross aren't each other's, however near. Which way along doesn't matter yet.
    if (d) c += 500 * (1 - Math.abs(q.dx * d.dx + q.dy * d.dy))
    if (c < cost) { cost = c; best = i }
  }
  return best
}
const FAR = 40
function leftOver(m: Model, ink: readonly Bit[], f: Fit): number {
  const all = m.all.map((b) => ({ ...b, ...move(f, b) })), body = m.body.map((b) => ({ ...b, ...move(f, b) }))
  let a = 0, b = 0
  for (const p of body) { const q = ink[nearest(ink, p)]; a += Math.min(FAR, Math.hypot(p.x - q.x, p.y - q.y)) }
  for (const p of ink) { const q = all[nearest(all, p)]; b += Math.min(FAR, Math.hypot(p.x - q.x, p.y - q.y)) }
  return (a / body.length + b / ink.length) / 2 / Math.max(0.6, Math.min(1.3, f.tall))
}
/** Least squares for y' = a·x + b·y + c, given (x, y, y') and held a little to where it began. */
function solve(rows: readonly (readonly [number, number, number, number])[], start: readonly [number, number, number], hold: number): [number, number, number] {
  // The unknowns are changes from the start; `hold` keeps what the writing says nothing of (a straight line has no width) where it was.
  const A = [[hold, 0, 0], [0, hold, 0], [0, 0, 0.01]], v = [0, 0, 0]
  for (const [x, y, z, w] of rows) {
    const r = [x / 100, y / 100, 1], e = z - (start[0] * x + start[1] * y + start[2])
    for (let i = 0; i < 3; i++) { v[i] += w * r[i] * e; for (let j = 0; j < 3; j++) A[i][j] += w * r[i] * r[j] }
  }
  for (let i = 0; i < 3; i++) {
    const p = A[i][i]
    for (let j = i + 1; j < 3; j++) { const k = A[j][i] / p; for (let q = i; q < 3; q++) A[j][q] -= k * A[i][q]; v[j] -= k * v[i] }
  }
  const s = [0, 0, 0]
  for (let i = 2; i >= 0; i--) { let t = v[i]; for (let j = i + 1; j < 3; j++) t -= A[i][j] * s[j]; s[i] = t / A[i][i] }
  return [start[0] + s[0] / 100, start[1] + s[1] / 100, start[2] + s[2]]
}
const box = (ps: readonly Pt[]) => { const x = ps.map((p) => p.x), y = ps.map((p) => p.y); return { l: Math.min(...x), r: Math.max(...x), b: Math.min(...y), t: Math.max(...y) } }

function fitFrom(m: Model, ink: readonly Bit[], start: Fit): Fit {
  let f = start
  for (let round = 0; round < 9; round++) {
    const moved = m.all.map((b) => { const p = move(f, b), dx = f.wide * b.dx + f.lean * b.dy, dy = f.tall * b.dy, n = Math.hypot(dx, dy) || 1; return { ...p, dx: dx / n, dy: dy / n, of: b.of } })
    const xs: [number, number, number, number][] = [], ys: [number, number, number, number][] = []
    const pair = (b: Bit, q: Pt, d: number) => { const w = 1 / (1 + (d / 18) ** 2); xs.push([b.x, b.y, q.x, w]); ys.push([0, b.y, q.y, w]) }
    m.all.forEach((b, i) => { if (!m.hard.has(b.x * 1e4 + b.y)) return; const p = moved[i], q = ink[nearest(ink, p, p)]; pair(b, q, Math.hypot(p.x - q.x, p.y - q.y)) })
    for (const q of ink) { const i = nearest(moved, q, q); pair(m.all[i], q, Math.hypot(moved[i].x - q.x, moved[i].y - q.y)) }
    const [wide, slant, right] = solve(xs, [f.wide, f.lean, f.right], 2), [, tall, up] = solve(ys, [0, f.tall, f.up], 1)
    const was = f
    f = { wide: Math.min(2, Math.max(0.4, wide)), lean: Math.min(0.9, Math.max(-0.9, slant)), right, tall: Math.min(2, Math.max(0.4, tall)), up, left: 0 }
    if (Math.abs(f.wide - was.wide) + Math.abs(f.lean - was.lean) + Math.abs(f.tall - was.tall) < 0.004 && Math.abs(f.right - was.right) + Math.abs(f.up - was.up) < 0.4) break
  }
  return { ...f, left: leftOver(m, ink, f) }
}
function fit(m: Model, ink: readonly Bit[]): Fit {
  const b = box(ink), held = (x: number) => Math.min(2, Math.max(0.4, x))
  /** Stretched to the same size as what was written. */
  const stretched = (ps: readonly Pt[], by: number): Fit => {
    const a = box(ps), tall = held((b.t - b.b) / Math.max(40, a.t - a.b)), wide = a.r - a.l < 40 ? tall : held((b.r - b.l) / (a.r - a.l))
    return { wide, lean: by, right: b.l - wide * a.l - by * 60, tall, up: b.b - tall * a.b, left: 0 }
  }
  const a = box(m.all), starts = [{ wide: 1, lean: 0, right: (b.l + b.r - a.l - a.r) / 2, tall: 1, up: 0, left: 0 }, stretched(m.all, 0), stretched(m.all, -0.3)]
  // Without its leads, if it has some.
  if (m.body.length < m.all.length) starts.push(stretched(m.body, 0))
  const best = (all: readonly Fit[]) => all.map((f) => fitFrom(m, ink, f)).sort((x, y) => x.left - y.left)[0], first = best(starts)
  // A long lean can lay a W's one valley over the next. Where it doesn't lie well yet, begin from leans like that too.
  if (first.left < 2.5) return first
  const leaned = (by: number): Fit => { const a = box(m.all), c = box(ink.map((p) => ({ x: p.x - by * p.y, y: p.y }))), tall = held((c.t - c.b) / Math.max(40, a.t - a.b)), wide = a.r - a.l < 40 ? tall : held((c.r - c.l) / (a.r - a.l)); return { wide, lean: by, right: c.l - wide * a.l, tall, up: c.b - tall * a.b, left: 0 } }
  const more = best([leaned(-0.5), leaned(0.4)])
  return more.left < first.left ? more : first
}

// ---- white space inside a letter

interface Hole { size: number; at: Pt }
/** A pen's width, for saying whether two lines touch. */
const PEN = 9
/** An opening a hand leaves without meaning to is no opening. */
const LOOSE = 25
const CELL = 4
interface Field { w: number; h: number; x0: number; y0: number; far: Float32Array }
/** How far every spot of the paper is from the nearest line. */
function field(lines: readonly (readonly Pt[])[]): Field {
  const all = lines.flat(), b = box(all), x0 = b.l - 24, y0 = b.b - 24, w = Math.ceil((b.r - b.l + 48) / CELL), h = Math.ceil((b.t - b.b + 48) / CELL), far = new Float32Array(w * h).fill(1e9)
  for (const p of all) {
    const cx = Math.round((p.x - x0) / CELL), cy = Math.round((p.y - y0) / CELL)
    for (let j = Math.max(0, cy - 8); j <= Math.min(h - 1, cy + 8); j++) for (let i = Math.max(0, cx - 8); i <= Math.min(w - 1, cx + 8); i++) {
      const d = Math.hypot(x0 + i * CELL - p.x, y0 + j * CELL - p.y)
      if (d < far[j * w + i]) far[j * w + i] = d
    }
  }
  return { w, h, x0, y0, far }
}
/** The parts of the paper, numbered: 0 is under the pen, 1 the outside, and the rest are closed in. */
function rooms({ w, h, far }: Field, pen: number): { of: Int32Array; n: number } {
  const of = new Int32Array(w * h)
  let n = 0
  const flood = (from: number) => {
    n++
    const stack = [from]
    of[from] = n
    while (stack.length) {
      const c = stack.pop()!, x = c % w
      for (const d of [x > 0 ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (d >= 0 && d < w * h && !of[d] && far[d] > pen / 2) { of[d] = n; stack.push(d) }
    }
  }
  flood(0)
  for (let c = 0; c < w * h; c++) if (!of[c] && far[c] > pen / 2) flood(c)
  return { of, n }
}
function sizes(f: Field, pen: number): Hole[] {
  const r = rooms(f, pen), all = Array.from({ length: r.n + 1 }, () => ({ n: 0, x: 0, y: 0 }))
  for (let c = 0; c < r.of.length; c++) if (r.of[c] > 1) { const a = all[r.of[c]]; a.n++; a.x += c % f.w; a.y += Math.floor(c / f.w) }
  return all.filter((a) => a.n > 0).map((a) => ({ size: a.n * CELL * CELL, at: { x: f.x0 + (a.x / a.n) * CELL, y: f.y0 + (a.y / a.n) * CELL } })).sort((a, b) => b.size - a.size)
}
export const holes = (lines: readonly (readonly Pt[])[], pen: number): Hole[] => sizes(field(lines.map((l) => even(l, 3))), pen)

/** Where a gap is: the first wider pen that closes a space near `at` shows it. Null when none does. */
function gap(lines: readonly (readonly Pt[])[], at: Pt, size: number): Pt | null {
  const f = field(lines.map((l) => even(l, 3)))
  for (let pen = LOOSE + 4; pen <= 64; pen += 4) {
    const hole = sizes(f, pen).find((x) => x.size > size && Math.hypot(x.at.x - at.x, x.at.y - at.y) < 45)
    if (!hole) continue
    // What the wider pen filled, that the inside and the outside both touched.
    const now = rooms(f, pen), was = rooms(f, pen - 4), inside = now.of[Math.round((hole.at.y - f.y0) / CELL) * f.w + Math.round((hole.at.x - f.x0) / CELL)]
    let n = 0, x = 0, y = 0
    for (let c = 0; c < now.of.length; c++) {
      if (now.of[c] !== 0 || was.of[c] === 0) continue
      const near = (room: (r: number) => boolean) => { for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = c + j * f.w + i; if (d >= 0 && d < now.of.length && room(now.of[d])) return true } return false }
      if (near((r) => r === 1) && near((r) => (inside > 1 ? r === inside : r > 1))) { n++; x += c % f.w; y += Math.floor(c / f.w) }
    }
    return n ? { x: f.x0 + (x / n) * CELL, y: f.y0 + (y / n) * CELL } : hole.at
  }
  return null
}

// ---- the judge

/** Letters whose white space is what makes them that letter, and that's closed by going around. */
const OVALS = /[abdgopqABDOPQ0689]/
/** Worse than this, and it can't tell what it's looking at. */
const SURE = 6.5, STRAY = 0.075, FLIP = 0.72

export function judge(drawn: readonly Ink[], letter: Letter): Verdict | null {
  const strokes = drawn.map((s) => even(s)).filter((s) => s.length > 0), long = strokes.filter((s) => length(s) >= 14), small = strokes.filter((s) => length(s) < 14)
  if (!long.length) return null
  const lines = long.map((s, i) => bits(s, i)), ink = lines.flat()
  if (ink.length > 1500) return null
  const tried = models(letter).map((m) => {
    // A dot is small: it's looked for by itself, and isn't part of the shape.
    const shape: Model = { ...m, all: m.all.filter((b) => m.parts[b.of].kind !== 'dot'), body: m.body.filter((b) => m.parts[b.of].kind !== 'dot') }
    // A cross that isn't there shouldn't spoil the rest.
    const bare: Model = { ...shape, all: shape.all.filter((b) => m.parts[b.of].kind !== 'cross'), body: shape.body.filter((b) => m.parts[b.of].kind !== 'cross') }
    const whole: Tried = { m, shape, f: fit(shape, ink), lacks: null }
    if (bare.all.length === shape.all.length || !bare.all.length) return whole
    const gone = (f: Fit) => m.parts.findIndex((p) => p.kind === 'cross' && !along(p.bits, ink, f))
    const lacks = gone(whole.f)
    if (lacks < 0 && likely(whole, ink)) return whole
    // It's the letter without its cross, or without one of them. Laid over with none, a cross that isn't there can't pull the rest out of place.
    const f = fit(bare, ink), without = gone(f)
    if (without >= 0 && (f.left < whole.f.left || lacks < 0)) return { m, shape: bare, f, lacks: without }
    if (lacks < 0) return whole
    return { ...whole, shape: { ...shape, all: shape.all.filter((b) => b.of !== lacks), body: shape.body.filter((b) => b.of !== lacks) }, lacks }
  }).sort((a, b) => a.f.left + (a.lacks === null ? 0 : 4) - b.f.left - (b.lacks === null ? 0 : 4))
  const { shape, f } = tried[0]
  // The other way around it lies closer, or far closer where even this way isn't far off: an n and an n turned over are nearly the same.
  const back = f.left > 2 ? fit(mirror(shape), ink) : null
  if (back && back.left < SURE && back.left < f.left * (f.left > 4.5 ? FLIP : 0.45) && Math.abs(back.lean) < 0.6) return { good: Math.abs(back.up) < 10 ? 'line' : null, look: { what: 'flipped', at: middle(ink) } }
  const can = tried.filter((x) => likely(x, ink) || (letter.ch === 'e' && !roomy(long) && x.f.left < SURE + 2 && stray(x.shape, ink, x.f) < 0.3))
  // Where it could be more than one of the usual ways, it's the one that has nothing to say of it.
  const all = can.filter((x) => x.f.left <= can[0].f.left + 1.5).map((x) => look(x, letter, lines, long, small))
  // After that, one that it went the way of.
  return all.find((v) => !v.look) ?? all.find((v) => !['way', 'stem', 'order', 'cross'].includes(v.look!.what)) ?? all[0] ?? null
}
/** The letter laid over what was written, and which cross isn't there, if one isn't. */
interface Tried { m: Model; shape: Model; f: Fit; lacks: number | null }
/** Stretched past what a letter can be, or with something left over, it's more likely something else. */
const likely = ({ shape, f }: Tried, ink: readonly Bit[]) => f.left < SURE && f.wide > 0.6 * f.tall && f.wide < 1.75 * f.tall && f.tall < 1.95 && Math.abs(f.lean) < 0.75 && stray(shape, ink, f) < STRAY
function look({ m, shape, f, lacks }: Tried, letter: Letter, lines: readonly Bit[][], long: readonly Pt[][], small: readonly Pt[][]): Verdict {
  const here = (p: Pt) => move(f, p)
  const way = wayOf(shape, lines, f)
  const oval = m.close !== null && m.close.size > 900 && OVALS.test(letter.ch) ? closed(m, long, f) : null
  const eyeless = letter.ch === 'e' && !roomy(long)
  const dot = m.parts.findIndex((p) => p.kind === 'dot'), dotAt = dot < 0 ? null : here(m.parts[dot].bits[0])
  const dotted = dotAt === null ? null : [...small.map(middle), ...long.filter((s) => length(s) < 60 && Math.min(...s.map((p) => p.y)) > 105 * f.tall + f.up).map(middle)].some((p) => p.y > 104 * f.tall + f.up && Math.abs(p.x - dotAt.x) < 60)
  const leans = f.lean / f.tall, low = shape.body.reduce((a, b) => (b.y < a.y ? b : a)), base = shape.body.reduce((a, b) => (Math.abs(b.y) < Math.abs(a.y) ? b : a)), high = shape.body.reduce((a, b) => (b.y > a.y ? b : a))

  let found: Verdict['look'] = null
  if (lacks !== null) found = { what: 'cross', at: here(middle(m.parts[lacks].bits)) }
  else if (dotted === false) found = { what: 'dot', at: dotAt! }
  else if (way.back) found = way.from === null ? { what: 'way', at: way.back } : { what: 'stem', at: way.back, from: way.from }
  else if (way.first) found = { what: 'order', at: way.first }
  else if (oval && !oval.shut && oval.at) found = { what: 'open', at: oval.at }
  else if (eyeless) found = { what: 'eye', at: here(m.close!.at) }
  else if (f.up > FLOAT) found = { what: 'floats', at: here(low.y < -40 ? base : low) }
  else if (f.up < -FLOAT) found = { what: 'sinks', at: here(low.y < -40 ? base : low) }
  else if (f.tall < 0.7) found = { what: 'small', at: here(high) }
  else if (f.tall > 1.38) found = { what: 'tall', at: here(high) }
  else if (leans < -0.32 || leans > (letter.hand === 'cursive' ? 0.42 : 0.6)) found = { what: leans < 0 ? 'lean' : 'over', at: here(high) }

  const good: Good | null = oval?.shut ? 'closed'
    : !way.back && !way.first && way.sure ? 'way'
    : Math.abs(f.up) < 10 && found?.what !== 'small' && found?.what !== 'tall' ? 'line'
    : f.tall > 0.85 && f.tall < 1.18 ? 'height'
    : Math.abs(leans) < 0.15 ? 'lean'
    : dotted ? 'dot' : null
  return { good, look: found }
}
const FLOAT = 20
/** An e with some white inside its eye. One without looks so much like something else that it's allowed to be further from its model. */
const roomy = (lines: readonly (readonly Pt[])[]) => holes(lines, PEN).some((h) => h.size > 150)
const middle = (ps: readonly Pt[]): Pt => ({ x: ps.reduce((a, p) => a + p.x, 0) / ps.length, y: ps.reduce((a, p) => a + p.y, 0) / ps.length })
/** Is there a line along here? One that only crosses it isn't one. */
const along = (ps: readonly Bit[], ink: readonly Bit[], f: Fit) => ps.filter((b) => {
  const p = move(f, b), dx = f.wide * b.dx + f.lean * b.dy, dy = f.tall * b.dy, n = Math.hypot(dx, dy) || 1
  return ink.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 20 && Math.abs((q.dx * dx + q.dy * dy) / n) > 0.75)
}).length > ps.length * 0.6
/** The share of the letter with nothing near it, or of the writing with none of the letter near it, whichever is more. */
function stray(m: Model, ink: readonly Bit[], f: Fit): number {
  const all = m.all.map((b) => ({ ...b, ...move(f, b) })), out = (ps: readonly Pt[], of: readonly Bit[]) => ps.filter((p) => { const q = of[nearest(of, p)]; return Math.hypot(p.x - q.x, p.y - q.y) > 22 * Math.max(0.7, Math.min(1.3, f.tall)) }).length / ps.length
  return Math.max(out(m.body.map((b) => move(f, b)), ink), out(ink, all))
}

/** How far apart two lines stay, on the whole, gone along together from their beginnings to their ends. */
function together(a: readonly Pt[], b: readonly Pt[]): number {
  if (!a.length || !b.length) return Infinity
  let cost = new Float64Array(b.length).fill(Infinity), steps = new Float64Array(b.length)
  for (let i = 0; i < a.length; i++) {
    const c = new Float64Array(b.length), n = new Float64Array(b.length)
    for (let j = 0; j < b.length; j++) {
      const d = Math.hypot(a[i].x - b[j].x, a[i].y - b[j].y)
      let best = i || j ? Infinity : 0, k = 0
      if (i && cost[j] < best) { best = cost[j]; k = steps[j] }
      if (j && c[j - 1] < best) { best = c[j - 1]; k = n[j - 1] }
      if (i && j && cost[j - 1] <= best) { best = cost[j - 1]; k = steps[j - 1] }
      c[j] = best + d; n[j] = k + 1
    }
    cost = c; steps = n
  }
  return cost[b.length - 1] / steps[b.length - 1]
}
interface WayOf { /** Where one begins that goes against the letter. */ back: Pt | null; /** How high the letter's own one starts, if it's one that mostly comes down. */ from: number | null; /** Where the stem begins, if it was made too late. */ first: Pt | null; /** They go the letter's way, all of them. */ sure: boolean }
/** Which way the pen went, against the letter's own way. Where the letter goes over a line twice, either way is right. A cross may go either way. */
function wayOf(m: Model, lines: readonly Bit[][], f: Fit): WayOf {
  const moved = m.all.map((b) => { const dx = f.wide * b.dx + f.lean * b.dy, dy = f.tall * b.dy, n = Math.hypot(dx, dy) || 1; return { ...b, ...move(f, b), dx: dx / n, dy: dy / n } })
  const wrong: Bit[] = []
  let matched = 0
  /** For each stroke drawn, which of the letter's it follows. */
  const follows = lines.map((line) => {
    const votes = new Map<number, number>(), own: Bit[] = []
    let n = 0
    for (const b of line) {
      let on = -2, part = -1, near = Infinity
      for (const q of moved) {
        const d = Math.hypot(q.x - b.x, q.y - b.y)
        if (d > 22) continue
        const free = m.parts[q.of].kind === 'cross', along = q.dx * b.dx + q.dy * b.dy, as = free ? Math.abs(along) : along
        // A bar that only crosses this line says nothing of which way it goes.
        if (free && as < 0.6) continue
        if (as > on) on = as
        if (Math.abs(along) > 0.7 && d < near) { near = d; part = q.of }
      }
      if (part >= 0) votes.set(part, (votes.get(part) ?? 0) + 1)
      if (on > -2) n++
      if (on > -2 && on < -0.6) own.push(b)
    }
    matched += n
    if (own.length > 0.35 * line.length && own.length > 7) wrong.push(...own)
    return { part: [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1, start: line[0], line }
  })
  const total = lines.reduce((a, l) => a + l.length, 0), near = matched > 0.8 * total
  if (!near) return { back: null, from: null, first: null, sure: false }
  /** Its turns come to about half a circle or more: it goes around, and isn't only a stem. */
  const round = (ps: readonly Bit[]) => ps.reduce((a, b, i) => (i && ps[i - 1].of === b.of ? a + Math.abs(Math.atan2(ps[i - 1].dx * b.dy - ps[i - 1].dy * b.dx, ps[i - 1].dx * b.dx + ps[i - 1].dy * b.dy)) : a), 0) > 2.4
  const against = (ps: readonly Bit[], part: number): WayOf => {
    const own = m.parts[part]?.bits, up = ps.reduce((n, b) => n + b.dy, 0) > 0.5 * ps.length, down = up && own !== undefined && own[0].y - own.at(-1)!.y > 60 && !round(ps)
    return { back: ps[0], from: down ? own[0].y : null, first: null, sure: false }
  }
  if (wrong.length > 0.26 * total) return against(wrong, follows.find((x) => x.line.includes(wrong[0]))?.part ?? -1)
  // Where one line is one of the letter's strokes, the two can be gone along together. That tells an n that was begun at its end, though most of an n goes over itself.
  let sure = true
  for (const { part, line } of follows) {
    if (part < 0 || m.parts[part].kind !== 'stroke' || follows.filter((x) => x.part === part).length > 1) continue
    const { bits: all, body } = m.parts[part], size = line.length / all.length
    if (size < 0.6 || size > 1.5) continue
    const own = [all, body].map((ps) => ps.map((p) => move(f, p))), on = Math.min(...own.map((ps) => together(line, ps))), back = Math.min(...own.map((ps) => together(line, [...ps].reverse())))
    if (back < 12 && on > 3 * back && on > back + 8) return against(line, part)
    if (on > 20) sure = false
  }
  // Out of order: only a straight stem that should come first and came after what hangs on it.
  const stem = m.parts[0].body, isStem = m.parts.filter((p) => p.kind === 'stroke').length > 1 && Math.abs(stem.at(-1)!.y - stem[0].y) > 80 && Math.abs(stem.at(-1)!.x - stem[0].x) < Math.abs(stem.at(-1)!.y - stem[0].y) * 0.42
  const order = follows.map((x) => x.part).filter((p) => p >= 0 && m.parts[p].kind === 'stroke'), late = follows.findIndex((x) => x.part === 0)
  const other = m.parts.find((p, i) => i > 0 && p.kind === 'stroke')?.body
  const twins = other !== undefined && length(other) < 1.05 * Math.hypot(other.at(-1)!.x - other[0].x, other.at(-1)!.y - other[0].y)
  if (isStem && !twins && order.length > 1 && order[0] !== 0 && late > 0) return { back: null, from: null, first: follows[late].start, sure: false }
  return { back: null, from: null, first: null, sure }
}

/** Is the space inside there? If it isn't, is there an opening, and where. */
function closed(m: Model, lines: readonly (readonly Pt[])[], f: Fit): { shut: boolean; at: Pt | null } {
  const at = move(f, m.close!.at), size = m.close!.size * f.wide * f.tall
  const mine = holes(lines, LOOSE).find((h) => h.size > size * 0.18 && Math.hypot(h.at.x - at.x, h.at.y - at.y) < 45)
  if (mine) return { shut: true, at: null }
  return { shut: false, at: gap(lines, at, size * 0.25) }
}
