// The geometry behind the maps, small and with no library: read a TopoJSON
// file, lay the round Earth flat, cut out a window, and leave out what a phone
// couldn't show. scripts/maps.ts runs it once, and what it makes is committed
// in data/maps. The tests use it to look at those files again.

export type XY = readonly [x: number, y: number]
export type Ring = readonly XY[]

// ---------- TopoJSON ----------

interface Geometry { type: string; id?: string; arcs?: unknown; properties: { name: string } }
export interface Topology { arcs: number[][][]; transform: { scale: [number, number]; translate: [number, number] }; objects: Record<string, { geometries: Geometry[] }> }
/** A country or a state: its polygons, each a ring and then its holes, each ring a list of arcs. A negative arc is ~n, run backward. */
export interface Shape { id: string; name: string; polygons: number[][][] }

/** Each arc's points. In the file they're steps from the one before, in whole numbers. */
export function arcsOf(t: Topology): XY[][] {
  const { scale: [kx, ky], translate: [dx, dy] } = t.transform
  return t.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([a, b]): XY => { x += a; y += b; return [x * kx + dx, y * ky + dy] }) })
}
export const shapesOf = (t: Topology, object: string): Shape[] => t.objects[object].geometries.filter((g) => g.arcs).map((g) => ({ id: g.id ?? '', name: g.properties.name, polygons: (g.type === 'Polygon' ? [g.arcs] : g.arcs) as number[][][] }))
export const arcNumber = (a: number): number => (a < 0 ? ~a : a)
/** A ring's points, its arcs end to end. Where one ends the next begins, so that point is taken once. */
export function ringOf(arcs: readonly number[], points: readonly (readonly XY[])[]): XY[] {
  const out: XY[] = []
  for (const a of arcs) { const p = points[arcNumber(a)], run = a < 0 ? [...p].reverse() : p; out.push(...(out.length ? run.slice(1) : run)) }
  return out
}

// ---------- laying it flat ----------

/** How a map is laid flat: `at` is its middle, in degrees. Then so many units for a radius of the Earth, and where the corner of the window is. */
export interface Flat { kind: 'equal-area' | 'world' | 'states'; at: XY; k: number; x: number; y: number }
const RAD = Math.PI / 180
/** Lambert's equal-area map around a point: sizes are true, and shapes near the middle are too. */
function lambert([lon, lat]: XY, [lon0, lat0]: XY): XY {
  const a = (lon - lon0) * RAD, b = lat * RAD, c = lat0 * RAD
  const k = Math.sqrt(2 / Math.max(1e-9, 1 + Math.sin(c) * Math.sin(b) + Math.cos(c) * Math.cos(b) * Math.cos(a)))
  return [k * Math.cos(b) * Math.sin(a), -k * (Math.cos(c) * Math.sin(b) - Math.sin(c) * Math.cos(b) * Math.cos(a))]
}
/** Equal Earth, a map of the whole world that keeps sizes true (Šavrič, Patterson and Jenny, 2018). */
function equalEarth([lon, lat]: XY): XY {
  const t = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * RAD)), t2 = t * t, t6 = t2 ** 3
  return [lon * RAD * Math.cos(t) / (Math.sqrt(3) / 2 * (1.340264 + 3 * -0.081106 * t2 + t6 * (7 * 0.000893 + 9 * 0.003796 * t2))), -t * (1.340264 + -0.081106 * t2 + t6 * (0.000893 + 0.003796 * t2))]
}
/** Albers' equal-area cone as the US atlas has it, for the 48 states that touch each other: parallels at 29.5 and 45.5, its middle at 96° W and 38.7° N less 0.6° W. */
function albers([lon, lat]: XY): XY {
  const s = (d: number) => Math.sin(d * RAD), n = (s(29.5) + s(45.5)) / 2, c = 1 + s(29.5) * (2 * n - s(29.5)), r = (y: number) => Math.sqrt(c - 2 * n * s(y)) / n, turn = n * (lon + 96) * RAD
  const mid = -0.6 * n * RAD
  return [r(lat) * Math.sin(turn) - r(38.7) * Math.sin(mid), -(r(38.7) * Math.cos(mid) - r(lat) * Math.cos(turn))]
}
/** Alaska as the US atlas has it, in the corner: a cone of its own, parallels at 55 and 65, at 0.35 of the size. In the atlas's own units. */
export function alaska([lon, lat]: XY): XY {
  const s = (d: number) => Math.sin(d * RAD), n = (s(55) + s(65)) / 2, c = 1 + s(55) * (2 * n - s(55)), r = (y: number) => Math.sqrt(c - 2 * n * s(y)) / n, turn = n * ((lon < 0 ? lon : lon - 360) + 154) * RAD, k = 1300 * 0.35, mid = -2 * n * RAD
  return [(r(lat) * Math.sin(turn) - r(58.5) * Math.sin(mid)) * k + 487.5 - 0.307 * 1300, -(r(58.5) * Math.cos(mid) - r(lat) * Math.cos(turn)) * k + 305 + 0.201 * 1300]
}
export function lay(p: XY, f: Flat): XY {
  const [x, y] = f.kind === 'world' ? equalEarth(p) : f.kind === 'states' ? albers(p) : lambert(p, f.at)
  return [x * f.k - f.x, y * f.k - f.y]
}
/** How far two places are around the globe, in degrees. */
export function apart([a, b]: XY, [c, d]: XY): number { return Math.acos(Math.max(-1, Math.min(1, Math.sin(b * RAD) * Math.sin(d * RAD) + Math.cos(b * RAD) * Math.cos(d * RAD) * Math.cos((a - c) * RAD)))) / RAD }

// ---------- making it small ----------

/** Points put in along long stretches, so a line that's straight on the globe's grid bends as it should once it's laid flat. */
export const dense = (points: readonly XY[], step: number): XY[] => points.flatMap((p, i) => {
  if (!i) return [p]
  const [a, b] = points[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - a, p[1] - b) / step))
  return Array.from({ length: n }, (_, j): XY => (j === n - 1 ? p : [a + (p[0] - a) * (j + 1) / n, b + (p[1] - b) * (j + 1) / n]))
})

const offLine = ([x, y]: XY, [ax, ay]: XY, [bx, by]: XY): number => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
/** Points that are nearer than `by` to the line without them are left out (Douglas and Peucker). The ends stay, so neighbors still meet. */
export function thin(points: readonly XY[], by: number): XY[] {
  const n = points.length
  if (n < 3) return [...points]
  const keep = new Set([0, n - 1]), stack: [number, number][] = [[0, n - 1]]
  // An island's line ends where it starts. Its farthest point stays too, or it would shrink to nothing.
  if (points[0][0] === points[n - 1][0] && points[0][1] === points[n - 1][1]) { let far = 0, at = 0; points.forEach((p, i) => { const d = Math.hypot(p[0] - points[0][0], p[1] - points[0][1]); if (d > far) { far = d; at = i } }); if (at) { keep.add(at); stack.splice(0, 1, [0, at], [at, n - 1]) } }
  while (stack.length) {
    const [a, b] = stack.pop()!
    let far = 0, at = 0
    for (let i = a + 1; i < b; i++) { const d = offLine(points[i], points[a], points[b]); if (d > far) { far = d; at = i } }
    if (far > by) { keep.add(at); stack.push([a, at], [at, b]) }
  }
  return [...keep].sort((a, b) => a - b).map((i) => points[i])
}
/** The part of a ring inside a box (Sutherland and Hodgman). What's cut off leaves its edge along the box, so the box is a little bigger than the window. */
export function cutTo(ring: Ring, [x0, y0, x1, y1]: readonly [number, number, number, number]): XY[] {
  const sides: [(p: XY) => boolean, (a: XY, b: XY) => XY][] = [
    [(p) => p[0] >= x0, (a, b) => [x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0])]], [(p) => p[0] <= x1, (a, b) => [x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0])]],
    [(p) => p[1] >= y0, (a, b) => [a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0]], [(p) => p[1] <= y1, (a, b) => [a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1]],
  ]
  let out = [...ring]
  for (const [has, meet] of sides) {
    const from = out
    out = []
    from.forEach((b, i) => { const a = from[(i + from.length - 1) % from.length]; if (has(b)) { if (!has(a)) out.push(meet(a, b)); out.push(b) } else if (has(a)) out.push(meet(a, b)) })
  }
  return out
}

// ---------- looking at a shape ----------

/** Twice the area, signed. */
const twice = (r: Ring): number => r.reduce((n, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return n + x * b - a * y }, 0)
export const areaOf = (r: Ring): number => Math.abs(twice(r)) / 2
export function middleOf(r: Ring): XY {
  const t = twice(r)
  if (Math.abs(t) < 1e-9) return [r.reduce((n, p) => n + p[0], 0) / r.length, r.reduce((n, p) => n + p[1], 0) / r.length]
  let x = 0, y = 0
  r.forEach(([a, b], i) => { const [c, d] = r[(i + 1) % r.length], w = a * d - c * b; x += (a + c) * w; y += (b + d) * w })
  return [x / (3 * t), y / (3 * t)]
}
/** Inside by counting the lines crossed on the way out. A hole is a ring too, and counts itself out again. */
export const within = ([x, y]: XY, rings: readonly Ring[]): boolean => {
  let on = false
  for (const r of rings) r.forEach(([ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length]; if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) on = !on })
  return on
}
export const toEdge = (p: XY, rings: readonly Ring[]): number => Math.min(...rings.flatMap((r) => r.map((a, i) => offLine(p, a, r[(i + 1) % r.length]))))
/** A place well inside, for a number or a pin: the best of a grid, then of a finer one around it. Not in a lake, if there are any. */
export function deepIn(rings: readonly Ring[], lakes: readonly Ring[] = []): { at: XY; deep: number } {
  const dry = (p: XY) => within(p, rings) && !within(p, lakes), far = (p: XY) => toEdge(p, [...rings, ...lakes])
  const all = rings.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), at: XY = middleOf(rings[0]), deep = dry(at) ? far(at) : -1
  for (let round = 0; round < 4; round++) {
    const w = x1 - x0, h = y1 - y0
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) { const p: XY = [x0 + w * i / 14, y0 + h * j / 14]; if (dry(p)) { const d = far(p); if (d > deep) { deep = d; at = p } } }
    x0 = at[0] - w / 10; x1 = at[0] + w / 10; y0 = at[1] - h / 10; y1 = at[1] + h / 10
  }
  return { at, deep: Math.max(0, deep) }
}

// ---------- a path, and back ----------

/** Whole numbers, each a step from the one before: short, and the same for two neighbors. */
export function pathOf(rings: readonly Ring[]): string {
  return rings.map((r) => {
    const p = r.map(([x, y]): XY => [Math.round(x), Math.round(y)]).filter(([x, y], i, all) => i === 0 || x !== all[i - 1][0] || y !== all[i - 1][1])
    while (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop()
    if (p.length < 3) return ''
    return `M${p[0].join(' ')}l${p.slice(1).map(([x, y], i) => `${x - p[i][0]} ${y - p[i][1]}`).join(' ').replace(/ -/g, '-')}z`
  }).join('')
}
/** The same for lines that don't close. */
export const linesOf = (runs: readonly (readonly XY[])[]): string => runs.map((r) => {
  const p = r.map(([x, y]): XY => [Math.round(x), Math.round(y)]).filter(([x, y], i, all) => i === 0 || x !== all[i - 1][0] || y !== all[i - 1][1])
  return p.length < 2 ? '' : `M${p[0].join(' ')}l${p.slice(1).map(([x, y], i) => `${x - p[i][0]} ${y - p[i][1]}`).join(' ').replace(/ -/g, '-')}`
}).join('')
/** The stretches of a line that are where `keep` says. */
export function runsOf(points: readonly XY[], keep: (p: XY) => boolean): XY[][] {
  const out: XY[][] = []
  let run: XY[] = []
  for (const p of points) if (keep(p)) run.push(p); else { if (run.length > 1) out.push(run); run = [] }
  return run.length > 1 ? [...out, run] : out
}
export const ringsOf = (path: string): XY[][] => path.split('z').filter(Boolean).map((part) => {
  const n = part.match(/-?\d+/g)!.map(Number), out: XY[] = [[n[0], n[1]]]
  for (let i = 2; i < n.length; i += 2) { const [x, y] = out[out.length - 1]; out.push([x + n[i], y + n[i + 1]]) }
  return out
})
