// The coordinate plane's sums: where a line leaves the grid, what part of it a
// shaded side covers, and where two graphs cross. Everything is in squares
// from the origin. The drawing and the words both use these.

import type { At, Grid, PlaneLine, Run } from './types.ts'

type Box = Pick<Grid, 'x' | 'y'>
const EPS = 1e-9

/** The part of the straight line through two places that's on the grid, left to right (or bottom to top). */
export function across({ x: [x0, x1], y: [y0, y1] }: Box, a: At, b: At): [At, At] {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  let lo = -Infinity, hi = Infinity
  for (const [p, d, min, max] of [[a[0], dx, x0, x1], [a[1], dy, y0, y1]]) {
    if (Math.abs(d) < EPS) continue
    const s = (min - p) / d, t = (max - p) / d
    lo = Math.max(lo, Math.min(s, t))
    hi = Math.min(hi, Math.max(s, t))
  }
  const at = (t: number): At => [a[0] + dx * t, a[1] + dy * t]
  const ends: [At, At] = [at(lo), at(hi)]
  return ends[0][0] < ends[1][0] - EPS || (Math.abs(ends[0][0] - ends[1][0]) < EPS && ends[0][1] < ends[1][1]) ? ends : [ends[1], ends[0]]
}
/** From a place, on in the direction away from another, to the grid's edge. */
export function onward(box: Box, from: At, away: At): At {
  const [p, q] = across(box, from, away)
  return (q[0] - from[0]) * (from[0] - away[0]) + (q[1] - from[1]) * (from[1] - away[1]) > 0 ? q : p
}

/** The corners of the part of the grid on the given sides of its lines. */
export function shaded(g: Grid): At[] {
  const { x: [x0, x1], y: [y0, y1] } = g
  let out: At[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  for (const [i, side] of g.shade ?? []) {
    const { a, b } = g.lines![i], up = a[0] === b[0] ? null : (b[1] - a[1]) / (b[0] - a[0])
    // How far a place is onto the shaded side; negative is off it.
    const on = ([x, y]: At) => (up === null ? (x - a[0]) * (side === 'right' ? 1 : -1) : (y - a[1] - up * (x - a[0])) * (side === 'above' ? 1 : -1))
    out = out.flatMap((p, k) => {
      const q = out[(k + 1) % out.length], u = on(p), v = on(q), cut: At[] = u * v < -EPS ? [[p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]] : []
      return u >= -EPS ? [p, ...cut] : cut
    })
  }
  return out
}

/** A curve's points on the grid, close together. */
export function curved(g: Grid): At[] {
  const { a, h, k } = g.curve!, { x: [x0, x1], y: [y0, y1] } = g, end = a > 0 ? y1 : y0, half = Math.sqrt(Math.max(0, (end - k) / a))
  const from = Math.max(x0, h - half), to = Math.min(x1, h + half), n = 48
  return Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n; return [x, a * (x - h) ** 2 + k] })
}

const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-6
const inside = (g: Box, [x, y]: At) => x >= g.x[0] && x <= g.x[1] && y >= g.y[0] && y <= g.y[1]
/** The grid points a line goes through, left to right (or bottom to top). */
export function pointsOn(g: Box, l: PlaneLine): At[] {
  const out: At[] = [], dx = l.b[0] - l.a[0], dy = l.b[1] - l.a[1]
  for (let x = g.x[0]; x <= g.x[1]; x++) for (let y = g.y[0]; y <= g.y[1]; y++) if ((x - l.a[0]) * dy === (y - l.a[1]) * dx) out.push([x, y])
  return out
}
/** Where two lines cross, or null when they never do, or are the same line. */
export function meeting(p: PlaneLine, q: PlaneLine): At | null {
  const [a, b] = [p.b[0] - p.a[0], p.b[1] - p.a[1]], [c, d] = [q.b[0] - q.a[0], q.b[1] - q.a[1]], det = a * d - b * c
  if (!det) return null
  const t = ((q.a[0] - p.a[0]) * d - (q.a[1] - p.a[1]) * c) / det
  return [p.a[0] + a * t, p.a[1] + b * t]
}
/** The grid points where a grid's graphs meet each other: two lines, or a line and a curve. */
export function meetings(g: Grid): At[] {
  const [p, q] = g.lines ?? [], out: At[] = []
  if (p && q) { const m = meeting(p, q); if (m) out.push(m) }
  if (p && g.curve) {
    const { a, h, k } = g.curve
    for (let x = g.x[0]; x <= g.x[1]; x++) { const y = p.a[1] + ((p.b[1] - p.a[1]) * (x - p.a[0])) / (p.b[0] - p.a[0]); if (Math.abs(y - (a * (x - h) ** 2 + k)) < 1e-6) out.push([x, y]) }
  }
  return out.filter((m) => inside(g, m) && m.every(whole)).map(([x, y]) => [Math.round(x) + 0, Math.round(y) + 0])
}
/** Grid points a curve goes through, nearest its turn first: `most` on each side. */
export function curveCrossings(g: Grid, most: number): At[] {
  const { a, h, k } = g.curve!, out: At[] = []
  for (let d = 1; out.length < 2 * most && d <= g.x[1] - g.x[0]; d++) for (const x of [h - d, h + d]) { const at: At = [x, a * d * d + k]; if (whole(at[1]) && inside(g, at)) out.push(at) }
  return out.sort((p, q) => p[0] - q[0])
}
/** A smooth curve through places from left to right that never goes past one: flat where they turn, and rising or falling all the way between two (Fritsch and Carlson's slopes). */
function bent(at: readonly At[]): At[] {
  const rise = at.slice(1).map((q, i) => (q[1] - at[i][1]) / (q[0] - at[i][0])), wide = at.slice(1).map((q, i) => q[0] - at[i][0])
  const slope = at.map((_, i) => {
    const a = rise[i - 1], b = rise[i]
    if (a === undefined || b === undefined) return a ?? b
    const [u, v] = [2 * wide[i] + wide[i - 1], wide[i] + 2 * wide[i - 1]]
    return a * b <= 0 ? 0 : (u + v) / (u / a + v / b)
  })
  return at.flatMap((p, i): At[] => (i === at.length - 1 ? [p] : Array.from({ length: 12 }, (_, k): At => {
    const t = k / 12, h = wide[i], q = at[i + 1]
    return [p[0] + t * h, (1 + 2 * t) * (1 - t) ** 2 * p[1] + t * (1 - t) ** 2 * h * slope[i] + t * t * (3 - 2 * t) * q[1] + t * t * (t - 1) * h * slope[i + 1]]
  })))
}
/** Every corner of a run's drawn path: carried on to the edge where it has an arrow. */
export function runPath(g: Grid, r: Run): At[] {
  if (r.smooth) return bent(r.at)
  const at = r.at, first = r.ends[0] === 'on' ? [onward(g, at[0], at[1])] : [], last = r.ends[1] === 'on' ? [onward(g, at.at(-1)!, at.at(-2)!)] : []
  return [...first, ...at, ...last]
}

const near = (n: number) => Math.round(n * 1000) / 1000 + 0
/** What a plane's graphs come to on the page, whatever order they're listed in and whichever two points give a line: two planes that draw the same picture have the same key. */
export function lookOf(g: Grid): string {
  const at = (p: At) => p.map(near).join(), sorted = (xs: readonly string[]) => [...xs].sort()
  return JSON.stringify([
    sorted((g.lines ?? []).map((l) => `${across(g, l.a, l.b).map(at).join(' ')}${l.dash ? ' dashed' : ''}`)), g.shade ? sorted(shaded(g).map(at)) : [],
    sorted((g.runs ?? []).map((r) => { const path = runPath(g, r).map(at), ends = [...r.ends]; return [`${path.join(' ')} ${ends.join()}`, `${path.reverse().join(' ')} ${ends.reverse().join()}`].sort()[0] })),
    g.curve ?? null, ...(g.plots ? [g.plots] : []), ...(g.waves ? [g.waves] : []), ...(g.conics ? [g.conics] : []), ...(g.arrows ? [sorted(g.arrows.map(([a, b]) => `${at(a)} ${at(b)}`))] : []), ...(g.shapes ? [sorted(g.shapes.map((x) => `${sorted(x.at.map(at)).join(' ')}${x.dash ? ' dashed' : ''}`))] : []), sorted((g.points ?? []).map((p) => at([p.x, p.y]))), g.x, g.y,
  ])
}
