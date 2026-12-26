// The pictures trigonometry needs: waves and their relatives on a grid counted
// in parts of π, an angle turning in a circle of radius 1, a polar grid,
// arrows for vectors, ovals and hyperbolas. Drawn and put into words here, in a
// file that loads with the problems that use them.

import type { TurnKit } from './late.ts'
import { heading, toward, SMALL, type Sketch, type XY } from './sketch.ts'
import type { At, Conic, Grid, Polar, Turn, Wave } from './types.ts'

const UP = 90, DOWN = -90, LEFT = 180, RIGHT = 0, RAD = Math.PI / 180
const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`
const whole = (n: number) => Math.abs(n - Math.round(n)) < 1e-6
const spread = (xs: readonly number[]): number[] => [...xs].sort((a, b) => Math.abs(a) - Math.abs(b)).slice(0, 2).sort((a, b) => a - b)

// ---------- waves ----------

/** Where in its turn a wave is at a place across, in degrees. */
const phase = (w: Wave, x: number): number => ((x - w.h) / w.turn) * 360
/** A wave's height, in squares; NaN where it has none. */
export function waveAt(w: Wave, x: number): number {
  const t = phase(w, x) * RAD, s = Math.sin(t), c = Math.cos(t), over = (a: number, b: number) => (Math.abs(b) < 1e-9 ? NaN : a / b)
  const v = { sin: s, cos: c, tan: over(s, c), cot: over(c, s), sec: over(1, c), csc: over(1, s) }[w.f]
  return w.a * v + w.k
}
const PLAIN = new Set(['sin', 'cos'])
/** The places across, from one end of the grid to the other, where a wave is so many degrees into a turn. */
function every(d: Pick<Grid, 'x'>, w: Wave, from: number, step: number): number[] {
  const out: number[] = []
  for (let n = Math.ceil((phase(w, d.x[0]) - from) / step - 1e-6); n <= (phase(w, d.x[1]) - from) / step + 1e-6; n++) out.push(w.h + ((from + n * step) / 360) * w.turn + 0)
  return out
}
/** Where a tangent, cotangent, secant or cosecant has no value: an upright dashed line there. */
export const breaks = (d: Pick<Grid, 'x'>, w: Wave): number[] => (PLAIN.has(w.f) ? [] : every(d, w, w.f === 'tan' || w.f === 'sec' ? 90 : 0, 180))

const FINE = 24
function wave(s: Sketch, d: Grid, w: Wave, to: (p: At) => XY, small: boolean) {
  const [x0, x1] = d.x, [y0, y1] = d.y, on = (y: number) => y >= y0 - 1e-9 && y <= y1 + 1e-9, walls = breaks(d, w)
  for (const x of walls) s.line(to([x, y0]), to([x, y1]), 'markdash')
  const edge = (a: number, b: number): At => { let lo = a, hi = b; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (on(waveAt(w, m))) lo = m; else hi = m } const y = waveAt(w, lo); return [lo, Math.abs(y - y1) < Math.abs(y - y0) ? y1 : y0] }
  let path: At[] = []
  const add = (p: At) => { const q = path.at(-1); if (!q || Math.abs(q[0] - p[0]) > 1e-6) path.push(p) }
  const stop = () => {
    if (path.length > 2) {
      const pts = path.map(to)
      s.path(pts, { ink: 'mark', close: false })
      for (const [tip, back] of [[pts[0], pts[1]], [pts.at(-1)!, pts.at(-2)!]]) s.arrow(tip, heading(back, tip), 'mark', small ? 5 : 6)
    }
    path = []
  }
  // It stops just short of the sides, so that its arrows stay on the grid.
  for (let i = 3; i <= (x1 - x0) * FINE - 3; i++) {
    const x = x0 + i / FINE, y = waveAt(w, x), last = x - 1 / FINE
    if (walls.some((b) => b > last + 1e-9 && b <= x + 1e-9)) stop()
    if (!on(y)) { if (path.length) { add(edge(last, x)); stop() } continue }
    if (!path.length && i > 3 && !walls.some((b) => Math.abs(b - last) < 1e-6)) path.push(edge(x, last))
    add([x, y])
  }
  stop()
}
function waveWords(d: Grid, w: Wave, name: string, place: (p: At) => string): string {
  const at = (xs: readonly number[]) => spread(xs.filter((x) => whole(x) && whole(waveAt(w, x)) && waveAt(w, x) >= d.y[0] && waveAt(w, x) <= d.y[1])).map((x) => place([Math.round(x) + 0, Math.round(waveAt(w, x)) + 0])).join('; ')
  const has = (label: string, xs: readonly number[]) => { const t = at(xs); return t ? ` ${label}: ${t}.` : '' }, top = w.a > 0 ? 0 : 180
  if (PLAIN.has(w.f)) {
    const start = w.f === 'sin' ? 90 : 0
    return `${name} is a wave that goes on past both sides.${has('Highest', every(d, w, start + top, 360))}${has('Lowest', every(d, w, start + 180 - top, 360))}${has('Halfway between', every(d, w, start + 90, 180))}`
  }
  const near = spread(breaks(d, w)), walls = near.map((x) => (x ? `${whole(x) ? count(Math.abs(Math.round(x)), 'square') : `${Math.abs(x)} squares`} ${x > 0 ? 'right' : 'left'} of the origin` : 'through the origin')).join(' and ')
  const head = `${name} is in pieces, with an upright dashed line between each two. Two of those are ${walls}.`
  if (w.f === 'tan' || w.f === 'cot') {
    const zero = w.f === 'tan' ? 0 : 90
    return `${head} Each piece ${(w.f === 'tan') === w.a > 0 ? 'rises' : 'falls'} to the right.${has('Halfway, it goes through', every(d, w, zero, 180))}${has('It also goes through', every(d, w, zero + 45, 180))}`
  }
  const start = w.f === 'csc' ? 90 : 0
  return `${head} The pieces are cups.${has('Ones that open up are lowest', every(d, w, start + top, 360))}${has('Ones that open down are highest', every(d, w, start + 180 - top, 360))}`
}

// ---------- ovals and hyperbolas ----------

function conic(s: Sketch, d: Grid, c: Conic, to: (p: At) => XY, small: boolean) {
  if (!c.open) { const at = to([c.h, c.k]), [x] = to([c.h + c.a, c.k]), [, y] = to([c.h, c.k + c.b]); s.arc(at, [x - at[0], at[1] - y], 0, 360, { ink: 'mark' }); return }
  const [x0, x1] = d.x, [y0, y1] = d.y, across = c.open === 'across', u0 = across ? x0 - c.h : y0 - c.k, u1 = across ? x1 - c.h : y1 - c.k, [a, b] = across ? [c.a, c.b] : [c.b, c.a]
  for (const side of [1, -1]) {
    // The dashed line, cut off where it leaves the grid.
    const m = (side * c.b) / c.a, f = (x: number) => c.k + m * (x - c.h), g = (y: number) => c.h + (y - c.k) / m, ends: At[] = [[x0, f(x0)], [x1, f(x1)], [g(y0), y0], [g(y1), y1]], on = ends.filter(([x, y]) => x >= x0 - 1e-6 && x <= x1 + 1e-6 && y >= y0 - 1e-6 && y <= y1 + 1e-6).sort((p, q) => p[0] - q[0])
    s.line(to(on[0]), to(on.at(-1)!), 'markdash')
    const far = side > 0 ? u1 : -u0, wide = across ? [y0 - c.k, y1 - c.k] : [x0 - c.h, x1 - c.h], path: At[] = []
    if (far <= a) continue
    for (let v = wide[0]; v <= wide[1] + 1e-9; v += 1 / FINE) { const u = a * Math.sqrt(1 + (v / b) ** 2); if (u <= far + 1e-9) path.push(across ? [c.h + side * u, c.k + v] : [c.h + v, c.k + side * u]) }
    const pts = path.map(to)
    s.path(pts, { ink: 'mark', close: false })
    for (const [tip, back] of [[pts[0], pts[1]], [pts.at(-1)!, pts.at(-2)!]]) s.arrow(tip, heading(back, tip), 'mark', small ? 5 : 6)
  }
}
function conicWords(d: Grid, c: Conic, place: (p: At) => string): string {
  const { h, k, a, b } = c
  if (!c.open) return `An oval. Its ends to the left and right: ${place([h - a, k])}; ${place([h + a, k])}. Its lowest and highest places: ${place([h, k - b])}; ${place([h, k + b])}.`
  const across = c.open === 'across', turns: At[] = across ? [[h - a, k], [h + a, k]] : [[h, k - b], [h, k + b]], corners = ([[h - a, k - b], [h + a, k + b], [h - a, k + b], [h + a, k - b]] as At[]).map((p) => (p[0] >= d.x[0] && p[0] <= d.x[1] && p[1] >= d.y[0] && p[1] <= d.y[1] ? place(p) : null))
  const line = (i: number) => corners.slice(i, i + 2).filter((x) => x !== null).join('; ')
  return `A curve in two pieces, opening ${across ? 'left and right' : 'up and down'}. They turn ${turns.map(place).join(' and ')}. They close in on two dashed lines. The rising one goes through: ${line(0)}. The falling one: ${line(2)}.`
}

// ---------- on a grid ----------

function draw(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean) {
  for (const w of d.waves ?? []) wave(s, d, w, to, small)
  for (const c of d.conics ?? []) conic(s, d, c, to, small)
  for (const [from, on, name] of d.arrows ?? []) {
    const a = to(from), b = to(on), turn = heading(a, b), mid: XY[] = [0.5, 0.6, 0.4, 0.7, 0.3].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    s.line(a, b, 'mark')
    s.arrow(b, turn, 'mark', small ? 8 : 10)
    if (name && !small) s.label(name, mid, [turn + 90, turn - 90], { gap: 6, italic: true, reach: 14 })
  }
}
function words(d: Grid, place: (p: At) => string): string[] {
  const many = (d.waves ?? []).length > 1
  return [
    ...(d.waves ?? []).map((w, i) => waveWords(d, w, many ? `Curve ${i + 1}` : 'The graph', place)),
    ...(d.conics ?? []).map((c) => conicWords(d, c, place)),
    ...(d.arrows ?? []).map(([a, b, name]) => `${name ? `Arrow ${name}` : 'An arrow'} starts ${place(a)}, and its tip is ${place(b)}.`),
  ]
}

// ---------- an angle in a circle ----------

const PARTS = ['upper right', 'upper left', 'lower left', 'lower right'] as const, ENDS = ['the right end of the circle', 'the top of the circle', 'the left end of the circle', 'the bottom of the circle'] as const
const lap = (deg: number): number => ((deg % 360) + 360) % 360
function turn(s: Sketch, d: Turn) {
  const r = Math.min(s.w, s.h) / 2 - 12, over = 12, c: XY = [0, 0], tip = toward(d.deg, r)
  s.line([-r - over, 0], [r + over, 0], 'thin')
  s.line([0, -r - over], [0, r + over], 'thin')
  s.arc(c, r, 0, 360)
  s.line(c, tip, 'mark')
  s.line(c, [r, 0], 'mark')
  if (d.drop && d.deg % 90) s.line(tip, [tip[0], 0], 'markdash')
  s.dot(tip, 4.5)
  // The arc, a little further out for each time around, with an arrow at its end.
  const way = d.deg < 0 ? -1 : 1, size = Math.abs(d.deg), inner = r * (d.near ? 0.34 : 0.3), out = (t: number) => inner + (size > 360 ? (t / 360) * 9 : 0)
  if (size) {
    const n = Math.ceil(size / 6), path = Array.from({ length: n + 1 }, (_, i): XY => { const t = (size * i) / n; return toward(way * t, out(t)) })
    s.path(path, { ink: 'thin', close: false })
    s.arrow(path.at(-1)!, d.deg + way * 76, 'thin', 6)
  }
  if (d.text) { const mid = size > 360 ? lap(d.deg) / 2 : d.deg / 2, far = out(size > 360 ? 360 + mid : size / 2); s.label(d.text, [toward(mid, far), ...[0.35, 0.65, 0.25, 0.75].map((t) => toward(size > 360 ? lap(d.deg) * t : d.deg * t, far))], [mid, mid + 20, mid - 20, mid + 45, mid - 45], { gap: 4, reach: 40 }) }
  if (d.near && d.deg % 90) { const t = lap(d.deg), axis = t < 90 || t > 270 ? 0 : 180, end = t > 270 ? t - 360 : t, mid = (axis + end) / 2; s.arc(c, inner * 1.5, Math.min(axis, end), Math.max(axis, end), { ink: 'thin' }); s.label(d.near, toward(mid, inner * 1.5), [mid, mid + 15, mid - 15, mid + 60, mid - 60], { gap: 3, reach: 40 }) }
  if (d.point) { const t = lap(d.deg); s.label(d.point, tip, [t, t < 90 || t > 270 ? 20 : 160, t < 180 ? 60 : -60, t < 180 ? 120 : -120, 90, -90], { gap: 7, reach: 30 }) }
}
function turnWords(d: Turn): string {
  const size = Math.abs(d.deg), laps = Math.floor(size / 360), t = lap(d.deg), end = t % 90 ? `in the ${PARTS[Math.floor(t / 90)]} part` : `at ${ENDS[t / 90]}`
  return [
    'A circle with radius 1, its center at the origin.',
    `An angle starts from the right side of the x-axis and turns ${d.deg < 0 ? 'clockwise' : 'counterclockwise'}${laps ? `, ${laps === 1 ? 'once' : `${laps} times`} all the way around and then on` : ''}.${d.text ? ` It is marked ${d.text}.` : ''} It ends ${end}.`,
    ...(d.point ? [`The point where it meets the circle is marked ${d.point}.`] : []), ...(d.drop && d.deg % 90 ? ['A dashed line goes from that point straight to the x-axis.'] : []), ...(d.near ? [`Between its last side and the nearest part of the x-axis is an angle marked ${d.near}.`] : []),
  ].join(' ')
}

// ---------- a polar grid ----------

/** How far out a polar curve is at an angle in degrees: r = a + b·f(nθ). */
export const farOut = (c: NonNullable<Polar['curve']>, deg: number): number => c.a + c.b * (c.f === 'sin' ? Math.sin : Math.cos)(c.n * deg * RAD)
function polar(s: Sketch, d: Polar) {
  const small = s.full < 200, r = Math.min(s.w - (small ? 0 : 50), s.h - (small ? 0 : 36)) / 2, k = r / d.rings, c: XY = [0, 0]
  for (let i = 1; i <= d.rings; i++) s.arc(c, k * i, 0, 360, { ink: 'soft' })
  for (let t = 0; t < 24; t++) if (t % 6 && !(small && t % 3)) s.line(toward(t * 15, small ? 0 : k * 0.5), toward(t * 15, r), 'soft')
  s.line([-r, 0], [r, 0], 'thin')
  s.line([0, -r], [0, r], 'thin')
  if (!small) {
    for (const [t, text] of [[0, '0'], [90, 'π/2'], [180, 'π'], [270, '3π/2']] as const) s.label(text, toward(t, r), t, { gap: 5, size: SMALL, fixed: true })
    if (!d.curve) for (let i = 1; i <= d.rings; i++) s.label(`${i}`, [k * i, 0], -110, { gap: 3, size: SMALL, reach: 0 })
  }
  if (d.curve) { const path = Array.from({ length: 361 }, (_, i): XY => toward(i, k * farOut(d.curve!, i))); s.path(path, { ink: 'mark', close: false }) }
  for (const [far, t, name] of d.points ?? []) { const at = toward(t * 15, k * far); s.dot(at); if (name) s.label(name, at, [t * 15, 45, 135, -45, -135, UP, RIGHT, LEFT, DOWN], { gap: 6, italic: true, reach: 18 }) }
}
function polarWords(d: Polar): string {
  const spot = (r: number, t: number) => (r ? `${count(r, 'ring')} out on spoke ${t}` : 'at the middle'), out = [`A polar grid with ${count(d.rings, 'ring')} and 24 spokes, each 15° on from the last. Counted counterclockwise, spoke 0 goes to the right, 6 straight up, 12 to the left and 18 straight down.`]
  for (const [r, t, name] of d.points ?? []) out.push(`${name ? `Point ${name}` : 'The point'} is ${spot(r, t)}.`)
  if (d.curve) {
    const at = new Map<string, true>()
    for (let t = 0; t < 24; t++) { const r = farOut(d.curve, t * 15); if (whole(r)) at.set(spot(Math.abs(Math.round(r)), Math.round(r) < 0 ? (t + 12) % 24 : t), true) }
    const all = [...at.keys()], few = all.length > 9 ? all.filter((_, i) => i % Math.ceil(all.length / 9) === 0) : all
    out.push(`A closed curve. Some of its places: ${few.join('; ')}.`)
  }
  return out.join(' ')
}

export const TURNS: TurnKit = { draw, words, turn: (s, d) => (d.kind === 'turn' ? turn(s, d) : polar(s, d)), turnWords: (d) => (d.kind === 'turn' ? turnWords(d) : polarWords(d)) }
