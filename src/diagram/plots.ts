// Curves on a coordinate plane that aren't parabolas: polynomials, one
// polynomial over another, roots, exponentials and logarithms, and the rows of
// a synthetic division. Drawn and put into words here, in a file that loads
// with the problems that use them. A curve is worked out in pieces first: where
// each comes onto the grid, the grid points it goes through and where it
// leaves. The drawing and the words are both made from those pieces.

import type { PlotKit } from './late.ts'
import { heading, type Sketch, type XY } from './sketch.ts'
import type { At, Grid, Plot, Synthetic } from './types.ts'

const at = (cs: readonly number[], x: number): number => cs.reduce((s, c) => s * x + c, 0)
/** The curve's height, in squares; NaN where there's none. */
export function heightAt(p: Plot, x: number): number {
  switch (p.f) {
    case 'poly': return at(p.top, x) / (p.over ?? 1)
    case 'ratio': { const d = at(p.bottom, x); return Math.abs(d) < 1e-9 ? NaN : at(p.top, x) / d }
    case 'root': { const u = (x - p.h) * (p.left ? -1 : 1); return u < 0 && p.n === 2 ? NaN : p.a * (p.n === 2 ? Math.sqrt(u) : Math.cbrt(u)) + p.k }
    case 'exp': return p.a * p.b ** (x - p.h) + p.k
    case 'log': return x - p.h <= 1e-9 ? NaN : (p.a * Math.log(x - p.h)) / Math.log(p.b) + p.k
  }
}

/** Where a piece ends: past one of the grid's edges, or at a filled circle. */
type Stop = 'left' | 'right' | 'top' | 'bottom' | 'dot'
export interface Piece { path: At[]; from: Stop; to: Stop }
const FINE = 24
/** The parts of a curve that are on the grid, left to right. */
export function piecesOf(g: Pick<Grid, 'x' | 'y'>, p: Plot): Piece[] {
  const [x0, x1] = g.x, [y0, y1] = g.y, f = (x: number) => heightAt(p, x), on = (y: number) => y >= y0 - 1e-9 && y <= y1 + 1e-9, out: Piece[] = []
  /** The last place still on the grid, between one that is and one that isn't. */
  const edge = (a: number, b: number): [At, Stop] | null => {
    let lo = a, hi = b
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, y = f(m); if (on(y)) lo = m; else hi = m }
    const y = f(lo), side = Math.abs(y - y1) < 1e-3 ? 'top' : Math.abs(y - y0) < 1e-3 ? 'bottom' : null
    return side ? [[lo, side === 'top' ? y1 : y0], side] : null
  }
  let now: Piece | null = null
  const n = (x1 - x0) * FINE
  for (let i = 0; i <= n; i++) {
    const x = x0 + i / FINE, y = f(x), last = x - 1 / FINE
    if (!on(y)) {
      if (now) { const e = edge(last, x); if (e) { if (e[0][0] > last + 1e-6) now.path.push(e[0]); now.to = e[1] } else now.to = 'dot'; out.push(now); now = null }
      continue
    }
    if (!now) { const e = i ? edge(x, last) : null; now = { path: e && e[0][0] < x - 1e-6 ? [e[0]] : [], from: e ? e[1] : i ? 'dot' : 'left', to: 'right' } }
    now.path.push([x, y])
  }
  if (now) { if (p.f === 'root' && p.n === 2 && p.left && p.h === x1) now.to = 'dot'; out.push(now) }
  if (out[0] && p.f === 'root' && p.n === 2 && !p.left && p.h === x0) out[0].from = 'dot'
  return out.filter((x) => x.path.length > 2)
}

const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-6
/** The grid points on a curve between two places across. */
export function crossingsOf(g: Pick<Grid, 'x' | 'y'>, p: Plot, from = g.x[0], to = g.x[1]): At[] {
  const out: At[] = []
  for (let x = Math.ceil(from - 1e-6); x <= to + 1e-6; x++) { const y = heightAt(p, x); if (whole(y) && y >= g.y[0] && y <= g.y[1]) out.push([x + 0, Math.round(y) + 0]) }
  return out
}
/** Where a polynomial's graph meets the horizontal axis, and whether it goes through. */
export const meetsAxis = (g: Pick<Grid, 'x' | 'y'>, p: Plot): { x: number; through: boolean }[] =>
  crossingsOf(g, p).filter(([, y]) => y === 0).map(([x]) => ({ x, through: heightAt(p, x - 1e-3) * heightAt(p, x + 1e-3) < 0 }))

/** The bars, or the part between two curves, under the grid's lines. */
function under(s: Sketch, d: Grid, to: (p: At) => XY) {
  if (d.bars) { const { from, wide, tall } = d.bars; tall.forEach((h, i) => { const [a, b] = [from + i * wide, from + (i + 1) * wide]; if (h) s.path([[a, 0], [a, h], [b, h], [b, 0]].map((p) => to(p as At)), { ink: 'thin', fill: 'shade' }) }) }
  if (!d.fill) return
  const [p, r] = d.plots ?? [], [l] = d.lines ?? [], q: Plot | undefined = r ?? (l && { f: 'poly', top: [l.b[1] - l.a[1], l.a[1] * (l.b[0] - l.a[0]) - l.a[0] * (l.b[1] - l.a[1])], over: l.b[0] - l.a[0] }), [a, b] = d.fill, n = Math.round((b - a) * 12), xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
  s.path([...xs.map((x): At => [x, heightAt(p, x)]), ...xs.toReversed().map((x): At => [x, q ? heightAt(q, x) : 0])].map(to), { ink: null, fill: 'shade' })
}

function draw(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean) {
  for (const p of d.plots ?? []) {
    for (const piece of piecesOf(d, p)) {
      const path = piece.path.map(to), tips = [[piece.from, path[0], path[1]], [piece.to, path.at(-1)!, path.at(-2)!]] as const
      s.path(path, { ink: 'mark', close: false })
      for (const [stop, tip, back] of tips) if (stop === 'dot') s.dot(tip, small ? 3.5 : 4.5); else s.arrow(tip, heading(back, tip), 'mark', small ? 6 : 7)
    }
    for (const h of p.f === 'ratio' ? p.holes ?? [] : []) s.dot(to(h), small ? 4 : 5, true)
  }
}

/** At most so many of the points, spread out, with the ones on an axis kept. */
function some(ps: readonly At[], most: number): At[] {
  if (ps.length <= most) return [...ps]
  const kept = new Set(ps.filter(([x, y]) => !x || !y).slice(0, most)), rest = ps.filter((p) => !kept.has(p))
  for (const i of [0, rest.length - 1, Math.floor(rest.length / 2), 1, rest.length - 2]) if (kept.size < most && rest[i]) kept.add(rest[i])
  return ps.filter((p) => kept.has(p))
}
function words(d: Grid, place: (p: At) => string): string[] {
  // “Goes through the origin”, where a point is “at the origin”.
  const through = (p: At) => place(p).replace(/^at /, '')
  const side = (x: number) => (x ? `${Math.abs(x)} square${Math.abs(x) === 1 ? '' : 's'} ${x > 0 ? 'right' : 'left'} of the origin` : 'the origin'), b = d.bars
  const shaded = [
    ...(b ? [`${b.tall.length} shaded bars stand on the horizontal axis, side by side from ${side(b.from)}. Each is ${b.wide} wide. How tall they are, in squares: ${b.tall.map((h) => (h < 0 ? `${-h} down` : `${h}`)).join(', ')}.`] : []),
    ...(d.fill ? [`The part between ${(d.plots ?? []).length + (d.lines ?? []).length > 1 ? 'the two graphs' : 'the graph and the horizontal axis'} is shaded, from ${side(d.fill[0])} to ${side(d.fill[1])}.`] : []),
  ]
  return [...(d.plots ?? []).flatMap((p, i, all) => {
    const pieces = piecesOf(d, p), many = pieces.length > 1, name = all.length > 1 ? `${p.f === 'poly' && p.top.length < 3 ? 'Line' : 'Curve'} ${i + 1}` : p.f === 'poly' && p.top.length < 3 ? 'A straight line' : 'A curve', most = many ? 2 : 4
    const holes = p.f === 'ratio' ? p.holes ?? [] : [], hole = holes.map((h) => ` It has an open circle, a hole, ${place(h)}.`).join('')
    const said = pieces.map((x, j) => {
      const on = some(crossingsOf(d, p, x.path[0][0], x.path.at(-1)![0]).filter((q) => !holes.some((h) => h[0] === q[0])), j && d.lines ? 1 : most), ends = [x.path[0], x.path.at(-1)!].map(([a, b]): At => [Math.round(a) + 0, Math.round(b) + 0])
      const start = x.from === 'dot' ? `starts at a filled circle ${place(ends[0])}` : `comes in past the ${x.from} edge`, stop = x.to === 'dot' ? `ends at a filled circle ${place(ends[1])}` : `leaves past the ${x.to} edge`
      const inner = on.filter((q) => !(x.from === 'dot' && q[0] === ends[0][0]) && !(x.to === 'dot' && q[0] === ends[1][0]))
      return `${start}${inner.length ? `, goes through ${inner.map(through).join('; ')}` : ''}, and ${stop}`
    })
    const line = many ? `${name} in ${pieces.length} pieces, left to right.${said.map((t, j) => ` Piece ${j + 1} ${t}.`).join('')}` : `${name} ${said[0]}.`
    const meets = p.f === 'poly' ? meetsAxis(d, p).filter((m) => !m.through) : []
    const bend = p.f === 'root' && p.n === 3 ? ` It is steepest as it goes through ${through([p.h, p.k])}.` : ''
    return [`${line}${hole}${bend}${meets.length ? ` It touches the horizontal axis without crossing it ${meets.map((m) => place([m.x, 0]).replace(', level with it', '')).join(' and ')}.` : ''}`]
  }), ...shaded]
}

// ---------- synthetic division ----------

function layout(s: Sketch, d: Synthetic) {
  const head = 40, tall = 30, wide = Math.min(48, (s.w - head) / d.top.length), full = head + wide * d.top.length, rows = [d.top, d.mid, d.low]
  s.label(d.by, [head / 2, tall / 2 - 6], -90, { gap: 0, fixed: true })
  s.line([head - 6, 0], [head - 6, tall * 2], 'main')
  s.line([head - 6, tall * 2], [full, tall * 2], 'main')
  rows.forEach((r, i) => r.forEach((c, j) => { if (c) s.label(c, [head + (j + 0.5) * wide, (i + 0.5) * tall - 6 + (i === 2 ? 4 : 0)], -90, { gap: 0, fixed: true }) }))
}
const cells = (xs: readonly string[]) => xs.filter((x) => x).join(', ')
const layoutWords = (d: Synthetic): string => `A synthetic division. The number outside, on the left, is ${d.by}. The top row: ${cells(d.top)}. The row under it, starting below the second number: ${cells(d.mid)}. The bottom row, under the line: ${cells(d.low)}.`

export const PLOTS: PlotKit = { under, draw, words, layout, layoutWords }
