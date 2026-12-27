// Solids unfolded, cut and spun: flat patterns to fold up, a solid with a flat
// cut through it, and a flat shape beside the line it turns around. Each is
// also put into words that say what's there and never what it makes. This file
// loads with the hand-written geometry (late.ts).

import type { SolidKit } from './late.ts'
import { arcPoints, between, fit, FONT, heading, SMALL, WIDTH, type Sketch, type XY } from './sketch.ts'
import type { At, Cut, SolidDiagram, Spin, Unfold } from './types.ts'

const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
const ALONG = [0.5, 0.4, 0.6, 0.3, 0.7]

// ---------- flat patterns ----------

const SIDE = { top: [[0, 0], [1, 0], -90], right: [[1, 0], [1, 1], 180], bottom: [[0, 1], [1, 1], 90], left: [[0, 0], [0, 1], 0] } as const
const cornersOf = ([x, y]: At): At[] => [[x, -y], [x + 1, -y], [x + 1, -y - 1], [x, -y - 1]]

function unfold(s: Sketch, d: Unfold) {
  const [tall, ...widths] = d.row ?? [], pieces = [...widths.map((w, i): At[] => { const x = widths.slice(0, i).reduce((a, b) => a + b, 0); return [[x, 0], [x + w, 0], [x + w, tall], [x, tall]] }), ...(d.pieces ?? [])]
  const small = s.full < WIDTH, all = [...(d.squares ?? []), ...(d.spare ?? [])]
  const arc = d.fan ? [[d.fan[0], d.fan[1]] as At, ...arcPoints([d.fan[0], -d.fan[1]], d.fan[2], d.fan[2], d.fan[3], d.fan[4], 5).map(([x, y]): At => [x, -y])] : []
  const f = fit([...all.flatMap(cornersOf), ...pieces.flat(), ...arc, ...(d.rounds ?? []).flatMap(([x, y, r]): At[] => [[x - r, y - r], [x + r, y + r]])], s.w, s.h), to = (p: At): XY => f.at(p[0], p[1])
  const middle = (q: At): XY => { const c = f.at(q[0] + 0.5, -q[1] - 0.5); return [c[0], c[1] - (FONT * 0.86) / 2] }
  // Solid ones last, so a dashed edge never covers one.
  for (const [i, q] of (d.spare ?? []).entries()) { s.path(cornersOf(q).map(to), { ink: 'dash' }); s.label(String(i + 1), middle(q), -90, { gap: 0, fixed: true }) }
  for (const [i, q] of (d.squares ?? []).entries()) { s.path(cornersOf(q).map(to), small || d.names?.[i] || d.edges ? { fill: 'paper' } : { fill: 'shade' }); if (d.names?.[i]) s.label(d.names[i], middle(q), -90, { gap: 0, fixed: true }) }
  for (const [i, side, text] of d.edges ?? []) {
    const [x, y] = d.squares![i], [p, q, way] = SIDE[side], a = f.at(x + p[0], -y - p[1]), b = f.at(x + q[0], -y - q[1])
    s.line(a, b, 'span')
    s.label(text, between(a, b), way, { gap: 5, size: SMALL, fixed: true, italic: /[a-z]/.test(text) })
  }
  for (const p of pieces) s.path(p.map(to))
  for (const [x, y, r] of d.rounds ?? []) s.arc(f.at(x, y), r * f.k, 0, 360)
  if (d.fan) { const [x, y, r, a, b] = d.fan; s.arc(f.at(x, y), r * f.k, a, b, { pie: true }) }
  sizes(s, d.sizes, to)
}
/** Lengths beside their lines, on the left going from one end to the other. */
function sizes(s: Sketch, all: Unfold['sizes'], to: (p: At) => XY) {
  for (const [p, q, text] of all ?? []) { const a = to(p), b = to(q), out = heading(a, b) + 90; s.label(text, ALONG.map((t) => between(a, b, t)), [out, out - 12, out + 12], { gap: 5, reach: 12 }) }
}
function unfoldWords(d: Unfold): string {
  const place = ([x, y]: At) => `row ${y + 1}, column ${x + 1}`, out: string[] = d.of ? [d.of] : []
  if (d.squares) {
    const some = d.names?.some(Boolean)
    out.push(`${COUNT[d.squares.length]} equal squares joined edge to edge. Rows are counted from the top, and columns from the left. ${some ? d.squares.map((q, i) => `${d.names![i] || 'One with nothing on it'} is in ${place(q)}`).join('; ') : `They’re in ${d.squares.map(place).join('; ')}`}.`)
  }
  if (d.spare) out.push(`Dashed places, by number: ${d.spare.map((q, i) => `${i + 1} is ${place(q)}`).join('; ')}.`)
  if (d.edges) out.push(`Marked edges, each by its square: ${d.edges.map(([i, side, text]) => `${text} is the ${side} edge at ${place(d.squares![i])}`).join('; ')}.`)
  if (d.sizes) out.push(`Lengths shown: ${list(d.sizes.map(([, , t]) => t))}.`)
  return out.join(' ')
}

// ---------- cuts ----------

type P3 = readonly [number, number, number]
const RAD = Math.PI / 180, YAW = 28 * RAD, PITCH = 20 * RAD
const dot = (a: P3, b: P3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const minus = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
/** Seen from in front, a little to one side and from above. The z axis goes away from the eye. */
const seenAt = ([x, y, z]: P3, turn = YAW): XY => [x * Math.cos(turn) + z * Math.sin(turn), y * Math.cos(PITCH) + (z * Math.cos(turn) - x * Math.sin(turn)) * Math.sin(PITCH)]
const INTO: P3 = [-Math.cos(PITCH) * Math.sin(YAW), -Math.sin(PITCH), Math.cos(PITCH) * Math.cos(YAW)]

const block = (w: number, h: number, d: number): { v: P3[]; f: number[][] } => ({ v: [[-w, 0, -d], [w, 0, -d], [w, 0, d], [-w, 0, d], [-w, h, -d], [w, h, -d], [w, h, d], [-w, h, d]], f: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] })
const FLAT_SIDED: Partial<Record<Cut['solid'], { v: P3[]; f: number[][] }>> = {
  cube: block(1, 2, 1), box: block(1.6, 1.5, 0.9),
  prism: { v: [[-1.1, 0, -0.8], [1.1, 0, -0.8], [0.3, 0, 1], [-1.1, 2, -0.8], [1.1, 2, -0.8], [0.3, 2, 1]], f: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]] },
  pyramid: { v: [[-1.1, 0, -1.1], [1.1, 0, -1.1], [1.1, 0, 1.1], [-1.1, 0, 1.1], [0, 2.2, 0]], f: [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] },
}
/** Round ones: how tall, how wide at each height, and where they start. */
const ROUND: Partial<Record<Cut['solid'], { h: number; r: (y: number) => number }>> = { cylinder: { h: 2, r: () => 1 }, cone: { h: 2.2, r: (y) => 1.15 * (1 - y / 2.2) }, sphere: { h: 2.4, r: (y) => Math.sqrt(Math.max(0, 1.44 - (y - 1.2) ** 2)) } }
/** The flat cut: a direction square to it, and a place on it that's inside the solid. */
function planeOf({ solid, way }: Cut): readonly [P3, P3] {
  const tall = solid === 'pyramid' || solid === 'cone' ? 2.2 : solid === 'sphere' ? 2.4 : solid === 'box' ? 1.5 : 2, up = solid === 'sphere' ? 0.72 : solid === 'cone' || solid === 'pyramid' ? 0.4 : 0.5
  switch (way) {
    case 'level': return [[0, 1, 0], [0, tall * up, 0]]
    case 'middle': return [[0, 0, 1], [0, tall / 2, 0]]
    case 'side': return [[0, 0, 1], [0, tall * (solid === 'pyramid' ? 0.2 : 0.5), solid === 'pyramid' ? -0.5 : solid === 'prism' ? -0.25 : -0.55]]
    case 'slant': return solid === 'cube' ? [[0, 1, -1], [0, 1, 0]] : solid === 'sphere' ? [[0.4, 1, 0.3], [0.1, 1.55, 0.1]] : [[-0.45, 1, 0], [0, tall * 0.42, 0]]
    case 'corners': { const v = FLAT_SIDED[solid]!.v; return [cross(minus(v[2], v[0]), [0, 1, 0]), [0, tall / 2, 0]] }
    case 'tip': return [[1, 1, -1], [0.7, 1.7, -0.7]]
    default: return [[1, 1, -1], [0, 1, 0]]
  }
}
/** The outline of the cut, in order around it. */
function sliced(d: Cut): P3[] {
  const [n, at] = planeOf(d), body = FLAT_SIDED[d.solid]
  const u0 = Math.abs(n[1]) > 0.9 * Math.hypot(...n) ? cross(n, [0, 0, 1]) : cross(n, [0, 1, 0]), unit = (a: P3): P3 => { const k = Math.hypot(...a); return [a[0] / k, a[1] / k, a[2] / k] }, u = unit(u0), w = unit(cross(n, u))
  if (body) {
    const off = body.v.map((p) => dot(n, minus(p, at))), pts: P3[] = []
    for (const face of body.f) for (const [i, a] of face.entries()) {
      const b = face[(i + 1) % face.length], [x, y] = [off[a], off[b]]
      const hit: P3 | null = Math.abs(x) < 1e-9 ? body.v[a] : x * y < -1e-12 ? [0, 1, 2].map((k) => body.v[a][k] + ((body.v[b][k] - body.v[a][k]) * x) / (x - y)) as unknown as P3 : null
      if (hit && !pts.some((p) => Math.hypot(...minus(p, hit)) < 1e-6)) pts.push(hit)
    }
    const mid = [0, 1, 2].map((k) => pts.reduce((t, p) => t + p[k], 0) / pts.length) as unknown as P3
    return pts.sort((p, q) => Math.atan2(dot(minus(p, mid), w), dot(minus(p, mid), u)) - Math.atan2(dot(minus(q, mid), w), dot(minus(q, mid), u)))
  }
  const { h, r } = ROUND[d.solid]!, inside = (p: P3) => p[1] >= 0 && p[1] <= h && Math.hypot(p[0], p[2]) <= r(p[1])
  // From a place inside, as far as the solid goes each way. A cut with corners needs more places, or they come out blunt.
  const fine = d.solid !== 'sphere' && (d.way === 'middle' || d.way === 'side') ? 720 : 90
  return Array.from({ length: fine }, (_, i) => {
    const a = (i * 360 * RAD) / fine, go = (t: number): P3 => [0, 1, 2].map((k) => at[k] + t * (Math.cos(a) * u[k] + Math.sin(a) * w[k])) as unknown as P3
    let lo = 0, hi = 6
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (inside(go(m))) lo = m; else hi = m }
    return go(lo)
  })
}

function cut(s: Sketch, d: Cut) {
  const body = FLAT_SIDED[d.solid], part = sliced(d)
  if (body) {
    const f = fit(body.v.map((p) => seenAt(p)), s.w, s.h), to = (p: P3) => f.at(...seenAt(p)), mid = [0, 1, 2].map((k) => body.v.reduce((t, p) => t + p[k], 0) / body.v.length) as unknown as P3
    s.path(part.map(to), { ink: 'mark', fill: 'shade' })
    const shown = new Map<string, boolean>()
    for (const face of body.f) {
      const [a, b, c] = face.map((i) => body.v[i]), n = cross(minus(b, a), minus(c, a)), out = dot(n, minus(a, mid)) > 0 ? 1 : -1, near = dot(n, INTO) * out < 0
      face.forEach((p, i) => { const k = [p, face[(i + 1) % face.length]].sort().join(); shown.set(k, (shown.get(k) ?? false) || near) })
    }
    for (const [k, near] of shown) { const [a, b] = k.split(',').map((i) => to(body.v[Number(i)])); s.line(a, b, near ? 'main' : 'dash') }
    return
  }
  const { h, r } = ROUND[d.solid]!, see = (p: P3) => seenAt(p), flat = Math.sin(PITCH), tall = (y: number) => y * Math.cos(PITCH), wide = Math.max(r(0), r(h / 2))
  if (d.solid === 'sphere') {
    const c = tall(1.2), f = fit([[-1.2, c - 1.2], [1.2, c + 1.2]], s.w, s.h)
    s.path(part.map((p) => f.at(...see(p))), { ink: 'mark', fill: 'shade' })
    s.arc(f.at(0, c), 1.2 * f.k, 0, 360)
    return
  }
  const top = r(h), f = fit([[-wide, -wide * flat], [wide, tall(h) + top * flat]], s.w, s.h), low = f.at(0, 0), k = f.k
  s.path(part.map((p) => f.at(...see(p))), { ink: 'mark', fill: 'shade' })
  if (d.solid === 'cylinder') {
    s.arc(low, [k, k * flat], 0, 180, { ink: 'dash' }); s.arc(low, [k, k * flat], 180, 360); s.arc(f.at(0, tall(h)), [k, k * flat], 0, 360)
    s.line(f.at(-1, 0), f.at(-1, tall(h))); s.line(f.at(1, 0), f.at(1, tall(h)))
    return
  }
  // A cone's sides touch the curve of its base a little behind the middle.
  const R = r(0), a = Math.asin((R * flat) / tall(h)), at = (sign: number): XY => [low[0] + sign * R * k * Math.cos(a), low[1] - R * flat * k * Math.sin(a)], tip = f.at(0, tall(h))
  s.arc(low, [R * k, R * flat * k], a / RAD, 180 - a / RAD, { ink: 'dash' })
  s.arc(low, [R * k, R * flat * k], 180 - a / RAD, 360 + a / RAD)
  s.line(at(-1), tip); s.line(at(1), tip)
}
const BODY: Readonly<Record<Cut['solid'], string>> = { cube: 'A cube', box: 'A box, longer than it is wide', prism: 'A prism standing on one of its two triangles', pyramid: 'A pyramid standing on its square base', cylinder: 'A cylinder standing on one of its circles', cone: 'A cone standing on its circle', sphere: 'A ball' }
const WAY: Readonly<Record<Cut['way'], string>> = { level: 'level, partway up', middle: 'straight down through its middle', side: 'straight down, to one side of its middle', slant: 'at a slant, without touching its top or its bottom', corners: 'straight down, from one corner to the opposite corner', tip: 'across one of its corners, the same distance along each of the three edges there', six: 'square to the line between the two corners farthest apart, halfway along it' }
const cutWords = (d: Cut): string => `${BODY[d.solid]}. A flat cut goes through it ${d.way === 'slant' && d.solid === 'cube' ? 'at a slant, from one bottom edge to the opposite top edge' : d.way === 'slant' && d.solid === 'sphere' ? 'at a slant' : (d.way === 'middle' || d.way === 'side') && d.solid !== 'cylinder' && d.solid !== 'cone' && d.solid !== 'sphere' ? `${WAY[d.way]}, in line with one of its sides` : WAY[d.way]}.`

// ---------- spins ----------

function spin(s: Sketch, d: Spin) {
  const half = d.half ?? 0, [cx, cy, r, from, turn] = d.curve ?? [0, 0, 0, 0, 0]
  const bend = d.curve ? Array.from({ length: 49 }, (_, i): At => { const a = (from + ((turn - from) * i) / 48) * RAD; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] }) : []
  const pts: At[] = d.at ? [...d.at, ...bend] : [[0, 0], [0, 2 * half], [half, half]], high = Math.max(...pts.map((p) => p[1])), low = Math.min(...pts.map((p) => p[1])), wide = Math.max(...pts.map((p) => p[0])), room = (high - low) * 0.16
  const f = fit([...pts, [-wide * 0.45, low], [0, high + room * 2], [0, low - room]], s.w, s.h), to = (p: At): XY => f.at(p[0], p[1])
  if (half) s.arc(to([0, half]), half * f.k, -90, 90, { ink: 'mark', fill: 'shade' })
  else s.path(pts.map(to), { ink: 'mark', fill: 'shade' })
  s.line(to([0, low - room]), to([0, high + room * 2]), 'dash')
  // The way it turns, near the top of the line.
  const c = to([0, high + room * 1.1]), rx = 17, ry = 6
  s.arc(c, [rx, ry], 125, 415, { ink: 'thin' })
  s.arrow([c[0] + rx * Math.cos(55 * RAD), c[1] - ry * Math.sin(55 * RAD)], 155, 'thin', 6)
  sizes(s, d.sizes, to)
}

const draw = (s: Sketch, d: SolidDiagram): void => (d.kind === 'unfold' ? unfold(s, d) : d.kind === 'cut' ? cut(s, d) : spin(s, d))
const words = (d: SolidDiagram): string => (d.kind === 'unfold' ? unfoldWords(d) : d.kind === 'cut' ? cutWords(d) : d.of)
export const SOLIDS: SolidKit = { draw, words }
