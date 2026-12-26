// Makes data/maps: the shapes the maps are drawn from, who touches whom, and
// the flags. Run once; what it makes is committed, and the app fetches nothing
// from anywhere else.
//
//   node scripts/maps.ts <world-atlas folder> <us-atlas folder> <flag-icons folder> <ne_50m_lakes.geojson>
//
// world-atlas 2.0.2 holds Natural Earth's borders (public domain), us-atlas
// 3.0.1 the US Census Bureau's, and flag-icons 7.10.0 the flags. The lakes are
// Natural Earth's own file, version 5.1.2 (public domain).

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { alaska, apart, arcNumber, arcsOf, areaOf, cutTo, deepIn, dense, lay, linesOf, middleOf, pathOf, ringOf, ringsOf, runsOf, shapesOf, thin, toEdge, within, type Flat, type Ring, type Shape, type Topology, type XY } from './map-geometry.ts'
import { CONTINENT, FLAGS, INSETS, ISO, LAKES, OCEANS, PINS, REGIONS, STATE, STATE_REGIONS } from './map-lists.ts'

const [world, states, flags, lakes] = process.argv.slice(2)
if (!world || !states || !flags || !lakes) { console.error('Say where world-atlas, us-atlas, flag-icons and the lakes are.'); process.exit(1) }
const out = (name: string, x: unknown) => { const s = `${JSON.stringify(x)}\n`; writeFileSync(new URL(`../data/maps/${name}.json`, import.meta.url), s); return s.length }
const read = (dir: string, file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8')) as Topology

/** Every map is 640 across: whole numbers are then half a pixel on a narrow phone. */
const WIDE = 640, EDGE = 6
interface Drawn { d: string; at?: XY; tag?: XY; deep?: number; ring?: readonly [number, number, number]; pin?: true }
/** What's drawn under the places or over them: land next door that isn't asked about, a lake with its shore or without, a line, a box around what's drawn away from its place. */
type Layer = readonly ['around' | 'lake' | 'open' | 'line' | 'box', string]
interface Lake { properties: { name: string | null }; geometry: { type: string; coordinates: unknown } }
const LAKE_RINGS: readonly Ring[][] = (JSON.parse(readFileSync(lakes, 'utf8')) as { features: Lake[] }).features.filter((f) => LAKES.includes(f.properties.name ?? '')).map((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates as Ring[] : (f.geometry.coordinates as Ring[][]).flat()))
if (LAKE_RINGS.length < LAKES.length) throw new Error('a lake is missing')

/** Two bare reefs carry Australia's number. They're left off. */
const named = (t: Topology): Shape[] => shapesOf(t, 'countries').filter((s) => !/^Ashmore/.test(s.name)).map((s) => ({ ...s, id: ISO[s.id] ?? `x${s.name.toLowerCase().replace(/[^a-z]/g, '')}` }))
/** Countries by their two letters. Ground that's run apart from the state that claims it, and that has no code, starts with x. */
function countries(t: Topology, points: readonly (readonly XY[])[]): Shape[] {
  const list = named(t)
  // Crimea comes as a piece of Russia. It's drawn as ground of its own, in nobody's color.
  const ru = list.find((s) => s.id === 'ru')!, crimea = ru.polygons.filter((p) => { const r = ringOf(p[0], points), [x, y] = middleOf(r); return x > 32 && x < 37 && y > 44 && y < 46.3 && r.length > 20 })
  if (crimea.length !== 1) throw new Error('Crimea')
  ru.polygons = ru.polygons.filter((p) => p !== crimea[0])
  sahara(list, points as (readonly XY[])[])
  return [...list, { id: 'xcrimea', name: 'Crimea', polygons: crimea }]
}

/**
 * Western Sahara comes as the strip east of the sand wall, with the rest in one
 * piece with Morocco. It's drawn whole, as most maps have it: Morocco's coast is
 * cut where the 27°40' line meets it, and the ground south of there goes over.
 */
function sahara(list: readonly Shape[], points: (readonly XY[])[]) {
  const ma = list.find((s) => s.id === 'ma')!, eh = list.find((s) => s.id === 'eh')!, ring = ma.polygons[0][0], wall = ring.find((a) => eh.polygons[0][0].includes(~a))!, i = ring.indexOf(wall), coast = ring[(i + 1) % ring.length], [north] = points[arcNumber(wall)]
  const shore = points[coast], at = shore.reduce((best, p, n) => (Math.abs(p[1] - 27.6666) < Math.abs(shore[best][1] - 27.6666) ? n : best), 0)
  if (wall < 0 || coast < 0 || ma.polygons.length !== 1 || !(north[1] > 27.6 && north[1] < 27.7) || Math.abs(shore[at][1] - 27.6666) > 0.02) throw new Error('Western Sahara')
  const south = points.push(shore.slice(0, at + 1)) - 1, line = points.push(dense([north, shore[at]], 0.5)) - 1
  points[coast] = shore.slice(at)
  ring[i] = line
  eh.polygons[0][0] = eh.polygons[0][0].flatMap((a) => (a === ~wall ? [south, ~line] : [a]))
}

/** What's drawn away from its place, and the box its number stays in. */
type Boxes = Readonly<Record<string, readonly [number, number, number, number]>>
/** The lakes in a window, laid flat, cut and thinned: the ones big enough to see. */
function lakesIn(flat: Flat, high: number): Ring[] {
  return LAKE_RINGS.filter((l) => flat.kind !== 'equal-area' || apart(l[0][0], flat.at) < 80).flatMap((l) => l.map((r) => thin(cutTo(r.map((p) => lay(p, flat)), [-EDGE, -EDGE, WIDE + EDGE, high + EDGE]), 0.8)).filter((r, i) => r.length > 2 && areaOf(r) > (i ? 20 : 60)))
}
/** One region, laid flat (the states already are), cut to its window and thinned. `tags` are the ones that get a place for a number. `around` is other land, that isn't named. */
function draw(shapes: readonly Shape[], points: readonly (readonly XY[])[], flat: Flat | null, high: number, tags: readonly string[], by: number, near: (r: Ring) => boolean, lakes: readonly Ring[], around: readonly Ring[] = [], boxes: Boxes = {}): { shapes: Record<string, Drawn>; over: Layer[] } {
  const on = points.map((a) => (flat ? a.map((p) => lay(p, flat)) : a)), laid = on.map((a) => thin(a, by)), fine = on.map((a) => thin(a, by / 4)), box = [-EDGE, -EDGE, WIDE + EDGE, high + EDGE] as const, all: Record<string, Drawn> = {}, uses = new Map<number, number>()
  for (const s of shapes) {
    const polygons = s.polygons.filter((p) => near(ringOf(p[0], points))).map((p) => ({ p, rings: p.map((r) => cutTo(ringOf(r, laid), box)).filter((r) => r.length > 2) })).filter((x) => x.rings.length)
    if (!polygons.length) continue
    for (const a of new Set(polygons.flatMap((x) => x.p.flat().map(arcNumber)))) uses.set(a, (uses.get(a) ?? 0) + 1)
    polygons.sort((a, b) => areaOf(b.rings[0]) - areaOf(a.rings[0]))
    const asked = tags.includes(s.id), big = polygons[0]
    // The smallest countries keep every bend, or they'd be a triangle.
    if (asked && areaOf(big.rings[0]) < 60 && s.polygons.length === 1 && s.polygons[0].flat().every((a) => points[arcNumber(a)].length < 99)) big.rings = big.p.map((r) => cutTo(ringOf(r, fine), box)).filter((r) => r.length > 2)
    const kept = polygons.filter((x, i) => areaOf(x.rings[0]) > (asked ? 2 : 14) || (i === 0 && asked)), d = pathOf(kept.flatMap((x) => x.rings.filter((r, i) => i === 0 || areaOf(r) > 8)))
    if (!d) { if (asked) { const at = middleOf(big.rings[0]); all[s.id] = { d: dot(at), at: round(at), deep: 1, ring: ringFor(ringsOf(dot(at)), high)! } } continue }
    const inWindow = kept.map((x) => x.rings.map((r) => cutTo(r, [0, 0, WIDE, high])).filter((r) => r.length > 2)).filter((x) => x.length), main = inWindow[0]
    if (!main && !asked) continue
    if (!main) throw new Error(`${s.id} is outside`)
    all[s.id] = { d, ...(asked ? (() => { const { at, deep } = deepIn(main, lakes), pin = flat && PINS[s.id], ring = pin ? null : ringFor(inWindow.flat(), high); return { at: round(pin ? lay(pin, flat!) : at), deep: Math.round(deep), ...(ring ? { ring } : {}), ...(pin ? { pin: true } : {}) } })() : {}) }
  }
  for (const t of tags) if (!all[t]) throw new Error(`no ${t}`)
  place(all, tags, high, lakes, around, boxes)
  // A border that runs through a lake is drawn over it again.
  const through = lakes.length ? [...uses].filter(([, n]) => n > 1).flatMap(([a]) => runsOf(dense(laid[a], 1.5), (p) => within(p, lakes))).map((r) => thin(r, 0.6)) : []
  return { shapes: all, over: lakes.length ? [['lake', pathOf(lakes)], ...(through.length ? [['line', linesOf(through)] as const] : [])] : [] }
}
const round = ([x, y]: XY): XY => [Math.round(x), Math.round(y)]
const dot = ([x, y]: XY): string => pathOf([[[x - 2, y - 2], [x + 2, y - 2], [x + 2, y + 2], [x - 2, y + 2]]])
/** A circle around a place that's small from end to end, so it can be found. One that's only narrow is told by its stripes and its edge. */
const SMALL = 60
function ringFor(rings: readonly Ring[], high: number): readonly [number, number, number] | null {
  const xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  if (Math.max(x1 - x0, y1 - y0) >= SMALL) return null
  const x = (x0 + x1) / 2, y = (y0 + y1) / 2, r = Math.max(26, Math.max(...rings.flat().map((p) => Math.hypot(p[0] - x, p[1] - y))) + 9), keep = (v: number, most: number) => Math.max(r + 4, Math.min(most - r - 4, v))
  return [Math.round(keep(x, WIDE)), Math.round(keep(y, high)), Math.round(r)]
}

/**
 * Where each number goes: on its country where it fits, or else beside it with
 * a line. Beside means the sea before land nobody asks about, and that before
 * another country with a number. No two numbers touch, no line crosses another
 * or runs over another's end, and what's left is the shortest way. It tries
 * many orders and keeps the best, the same one every time.
 */
const DISC = 23, APART = DISC * 2 + 4
const between = (p: XY, a: XY, b: XY): number => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) }
const crosses = (a: XY, b: XY, c: XY, d: XY): boolean => { const side = (p: XY, q: XY, r: XY) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b) }
interface Spot { tag: XY; line: boolean; cost: number }
function place(all: Record<string, Drawn>, tags: readonly string[], high: number, lakes: readonly Ring[], around: readonly Ring[], boxes: Boxes) {
  const lands = Object.entries(all).filter(([, s]) => s.d).map(([id, s]) => { const rings = ringsOf(s.d), xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]); return { id, rings, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] } })
  const under = (p: XY): string => (within(p, lakes) ? 'lake' : lands.find(({ box: [x0, y0, x1, y1], rings }) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1 && within(p, rings))?.id ?? (around.length && within(p, around) ? 'around' : 'sea'))
  const disc = ([x, y]: XY): XY[] => [[x, y], ...Array.from({ length: 12 }, (_, i): XY => [x + 21 * Math.cos(i * Math.PI / 6), y + 21 * Math.sin(i * Math.PI / 6)])]
  const spots = tags.map((t): Spot[] => {
    const { at, deep } = all[t], home = at!, mine = lands.find((l) => l.id === t)!, [left, top, right, foot] = boxes[t] ?? [0, 0, WIDE, high], size = mine.rings.reduce((n, r) => n + areaOf(r), 0), out: Spot[] = []
    const ground = (p: XY, own: number) => disc(p).reduce((n, q) => { const g = boxes[t] && !within(q, mine.rings) ? 'sea' : under(q); return n + (g === t ? own : g === 'sea' ? 0 : tags.includes(g) ? 9 : g === 'lake' ? 1 : 1.5) }, 0)
    const fits = home[0] > DISC + 2 && home[1] > DISC + 2 && home[0] < WIDE - DISC - 2 && home[1] < high - DISC - 2
    // How much of the line runs over other countries with a number.
    const over = (p: XY) => dense([home, p], 6).filter((q) => { const g = under(q); return g !== t && tags.includes(g) }).length * 1.2
    // On a very small one it would hide what it's there to name.
    if (fits) out.push({ tag: home, line: false, cost: Math.max(0, DISC - deep!) * 2.2 + (size < 2600 ? 40 : 0) + ground(home, 0) * 0.3 })
    for (let r = DISC + 16; r <= 132; r += 6) for (let i = 0; i < 48; i++) {
      const p: XY = [Math.round(home[0] + r * Math.cos(i * Math.PI / 24)), Math.round(home[1] + r * Math.sin(i * Math.PI / 24))]
      if (p[0] < left + DISC + 3 || p[1] < top + DISC + 3 || p[0] > right - DISC - 3 || p[1] > foot - DISC - 3) continue
      out.push({ tag: p, line: true, cost: 14 + r * 0.32 + ground(p, 1.5) + over(p) })
    }
    return out.sort((a, b) => a.cost - b.cost)
  })
  const homes = tags.map((t) => all[t].at!)
  const clash = (i: number, a: Spot, j: number, b: Spot): boolean => Math.hypot(a.tag[0] - b.tag[0], a.tag[1] - b.tag[1]) < APART || (b.line && between(homes[j], homes[i], a.tag) < (a.line ? 11 : DISC + 8)) || (a.line && between(homes[i], homes[j], b.tag) < (b.line ? 11 : DISC + 8))
    || (b.line && Math.hypot(a.tag[0] - homes[j][0], a.tag[1] - homes[j][1]) < DISC + 8) || (a.line && Math.hypot(b.tag[0] - homes[i][0], b.tag[1] - homes[i][1]) < DISC + 8)
    || (a.line && between(b.tag, homes[i], a.tag) < DISC + 4) || (b.line && between(a.tag, homes[j], b.tag) < DISC + 4) || (a.line && b.line && crosses(homes[i], a.tag, homes[j], b.tag))
  let seed = 7, best: Spot[] = [], least = Infinity
  const next = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
  for (let go = 0; go < 60; go++) {
    const order = tags.map((_, i) => i).sort((a, b) => spots[b][0].cost - spots[a][0].cost), got: (Spot | undefined)[] = tags.map(() => undefined)
    if (go) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
    const free = (i: number) => spots[i].find((s) => got.every((o, j) => !o || j === i || !clash(i, s, j, o)))
    for (const i of order) got[i] = free(i)
    for (let turn = 0; turn < 4; turn++) for (const i of order) got[i] = free(i) ?? got[i]
    if (got.some((g) => !g)) continue
    const cost = got.reduce((n, g) => n + g!.cost, 0)
    if (cost < least) { least = cost; best = got as Spot[] }
  }
  if (!best.length) throw new Error(`no room for the numbers: ${tags.join()}`)
  tags.forEach((t, i) => { all[t].tag = best[i].tag })
}

// ---------- the world, a region at a time ----------

const w50 = read(world, 'countries-50m.json'), p50 = arcsOf(w50), all50 = countries(w50, p50), bytes: Record<string, number> = {}, r3 = (n: number) => Math.round(n * 1000) / 1000
/** The window that holds a stretch of longitude and latitude, measured through the middle of each side, so a wide map's corners don't add empty sea. */
function windowOf([lon0, lat0, lon1, lat1]: readonly [number, number, number, number]): { flat: Flat; high: number } {
  const at: XY = [(lon0 + lon1) / 2, (lat0 + lat1) / 2], unit: Flat = { kind: 'equal-area', at, k: 1, x: 0, y: 0 }
  const left = lay([lon0, at[1]], unit)[0], right = lay([lon1, at[1]], unit)[0], top = lay([at[0], lat1], unit)[1], foot = lay([at[0], lat0], unit)[1], k = r3(WIDE / (right - left))
  return { flat: { ...unit, k, x: r3(left * k), y: r3(top * k) }, high: Math.round((foot - top) * k) }
}
for (const [id, r] of Object.entries(REGIONS)) {
  const { flat, high } = windowOf(r.box)
  // What starts on the far side of the globe would be smeared around the edge.
  const { shapes, over } = draw(all50, p50, flat, high, r.asked, 0.8, (ring) => apart(ring[0], flat.at) < 105 && ring[0][1] > -62, lakesIn(flat, high))
  bytes[id] = out(id, { wide: WIDE, tall: high, flat, shapes, ...(over.length ? { over } : {}) })
}

// ---------- the continents ----------

/** A border between two of a continent's own countries is walked once each way, and goes. What's left is its outline. */
function joined(polygons: readonly number[][][], points: readonly (readonly XY[])[]): XY[][] {
  const arcs = polygons.flat(2), has = new Set(arcs), left = arcs.filter((a) => !has.has(~a)), key = (p: XY) => p.join(), from = new Map<string, number[]>(), rings: XY[][] = []
  const ends = (a: number): [XY, XY] => { const p = points[arcNumber(a)]; return a < 0 ? [p[p.length - 1], p[0]] : [p[0], p[p.length - 1]] }
  for (const a of left) { const k = key(ends(a)[0]); from.set(k, [...from.get(k) ?? [], a]) }
  for (const first of left) {
    if (!from.get(key(ends(first)[0]))?.includes(first)) continue
    const run: number[] = []
    let k = key(ends(first)[0])
    while (from.get(k)?.length) { const a = from.get(k)!.pop()!; run.push(a); k = key(ends(a)[1]) }
    rings.push(ringOf(run, points))
  }
  return rings
}
/** A ring that crosses the line where 180° east is 180° west, in two pieces, one for each edge of the map. Antarctica goes right around, so it's closed along the bottom. */
function halves(ring: Ring): XY[][] {
  let turn = 0
  const on = ring.map(([x, y], i): XY => { if (i) { const d = x - ring[i - 1][0]; if (d > 180) turn -= 360; else if (d < -180) turn += 360 } return [x + turn, y] }), wide = on[on.length - 1][0] - on[0][0]
  if (Math.abs(wide) > 300) {
    const i = ring.findIndex((p, n) => n > 0 && Math.abs(p[0] - ring[n - 1][0]) > 180), run = [...ring.slice(i), ...ring.slice(1, i)], east = run[0][0] < 0
    return [[...run, [east ? 180 : -180, -90], [east ? -180 : 180, -90]]]
  }
  const shift = on.some((p) => p[0] < -180.001) ? 360 : 0, all = on.map(([x, y]): XY => [x + shift, y])
  return [cutTo(all, [-180, -90, 180, 90]), cutTo(all, [180, -90, 540, 90]).map(([x, y]): XY => [x - 360, y])].filter((r) => r.length > 2 && areaOf(r) > 0.01)
}
const w110 = read(world, 'countries-110m.json'), p110 = arcsOf(w110), all110 = countries110()
/** Without Crimea as a piece of its own, which at this size is part of Russia's or Ukraine's line, and with Russia cut along the Urals. */
function countries110(): Shape[] {
  const list = named(w110), ru = list.find((s) => s.id === 'ru')!
  /** Cut an arc at the point nearest a place, everywhere it's used. */
  const cutAt = (place: XY, of: readonly number[]): XY => {
    let arc = -1, at = -1, best = Infinity
    for (const a of of) p110[arcNumber(a)].forEach((q, i, all) => { const d = Math.hypot((q[0] - place[0]) / 2, q[1] - place[1]); if (i > 0 && i < all.length - 1 && d < best) { best = d; arc = arcNumber(a); at = i } })
    const more = p110.push(p110[arc].slice(at)) - 1
    p110[arc] = p110[arc].slice(0, at + 1)
    for (const s of list) for (const p of s.polygons) for (const [i, r] of p.entries()) p[i] = r.flatMap((a) => (a === arc ? [arc, more] : a === ~arc ? [~more, ~arc] : [a]))
    return p110[more][0]
  }
  const main = ru.polygons.reduce((a, b) => (areaOf(ringOf(b[0], p110)) > areaOf(ringOf(a[0], p110)) ? b : a)), kz = new Set(list.find((s) => s.id === 'kz')!.polygons.flat(2).map(arcNumber)), others = new Set(list.filter((s) => s !== ru).flatMap((s) => s.polygons.flat(2)).map(arcNumber))
  const north = cutAt([66, 69], main[0].filter((a) => !others.has(arcNumber(a)))), south = cutAt([60, 51], main[0].filter((a) => kz.has(arcNumber(a))))
  const urals = p110.push([north, [66, 67.5], [60.5, 65], [59, 60], [60, 55], south]) - 1
  // Around the ring from the north cut to the south one, then from there on.
  const ring = main[0], starts = (p: XY) => ring.findIndex((a) => { const q = p110[arcNumber(a)]; return (a < 0 ? q[q.length - 1] : q[0]).join() === p.join() }), i = starts(north), turned = [...ring.slice(i), ...ring.slice(0, i)], j = turned.findIndex((a) => { const q = p110[arcNumber(a)]; return (a < 0 ? q[q.length - 1] : q[0]).join() === south.join() })
  const halves = [[[...turned.slice(0, j), ~urals]], [[...turned.slice(j), urals]]], [east, west] = middleOf(ringOf(halves[0][0], p110))[0] > middleOf(ringOf(halves[1][0], p110))[0] ? halves : [halves[1], halves[0]]
  const rest = ru.polygons.filter((p) => p !== main), far = (p: number[][]) => { const [x] = ringOf(p[0], p110)[0]; return x > 62 || x < -100 }
  return [...list.filter((s) => s !== ru), { id: 'ru-west', name: '', polygons: [west, ...rest.filter((p) => !far(p))] }, { id: 'ru-east', name: '', polygons: [east, ...rest.filter(far)] }]
}
{
  const flat: Flat = { kind: 'world', at: [0, 0], k: 1, x: 0, y: 0 }, right = lay([180, 0], flat)[0], top = lay([0, 90], flat)[1], foot = lay([0, -90], flat)[1], k = WIDE / 2 / right, room = 24
  // Some room above the pole, so that the Arctic's number is whole.
  const world: Flat = { ...flat, k: r3(k), x: r3(-WIDE / 2), y: r3(top * k - room) }, high = Math.round((foot - top) * k + room), shapes: Record<string, Drawn> = {}, split = (r: Ring) => halves(r).map((x) => x.map((p) => lay(p, world)))
  const used = new Set<string>()
  for (const [id, codes] of Object.entries(CONTINENT)) {
    const own = [...codes, ...(id === 'europe' ? ['ru-west'] : id === 'asia' ? ['ru-east'] : [])], polygons = all110.filter((s) => own.includes(s.id)).flatMap((s) => { used.add(s.id); return s.polygons })
    // French Guiana is part of France, and of South America.
    const guiana = all110.find((s) => s.id === 'fr')!.polygons.filter((p) => ringOf(p[0], p110)[0][0] < -40)
    const rings = joined(id === 'europe' ? polygons.filter((p) => !guiana.includes(p)) : id === 'south-america' ? [...polygons, ...guiana] : polygons, p110).flatMap(split).map((r) => thin(r, 0.7)).filter((r) => areaOf(r) > 4).sort((a, b) => areaOf(b) - areaOf(a)), { at, deep } = deepIn([rings[0]])
    shapes[id] = { d: pathOf(rings), at: round(at), deep: Math.round(deep) }
  }
  // The oceans have a place for a number and no line around them, since they have none.
  for (const [id, p] of Object.entries(OCEANS)) { const at = round(lay(p, world)); shapes[id] = { d: '', at, tag: at, deep: 0, pin: true } }
  const lost = all110.filter((s) => !used.has(s.id))
  if (lost.length) throw new Error(`on no continent: ${lost.map((s) => `${s.id} ${s.name}`).join()}`)
  bytes.world = out('world', { wide: WIDE, tall: high, flat: world, shapes })
}

// ---------- the states ----------

const us = read(states, 'states-albers-10m.json'), pUs = arcsOf(us), allUs = shapesOf(us, 'states').map((s) => ({ ...s, id: STATE[s.id] }))
/** Canada and Mexico, finer than on the other maps, since here they're close up. */
const w10 = read(world, 'countries-10m.json'), p10 = arcsOf(w10), nextDoor = shapesOf(w10, 'countries').filter((s) => ISO[s.id] === 'ca' || ISO[s.id] === 'mx').flatMap((s) => s.polygons.map((p) => dense(ringOf(p[0], p10), 0.5)))
for (const [id, { box: [x0, y0, x1, y1], asked }] of Object.entries(STATE_REGIONS)) {
  const z = WIDE / (x1 - x0), high = Math.round((y1 - y0) * z), into = ([x, y]: XY): XY => [(x - x0) * z, (y - y0) * z], zoomed = pUs.map((a) => a.map(into))
  // The atlas lays the states flat with 1,300 units to the Earth's radius, and its middle at 487.5, 305.
  const flat: Flat = { kind: 'states', at: [-96, 38.7], k: r3(1300 * z), x: r3((x0 - 487.5) * z), y: r3((y0 - 305) * z) }, frame = [-EDGE, -EDGE, WIDE + EDGE, high + EDGE] as const, seen = (r: Ring) => r.length > 2 && areaOf(r) > 14
  const land = nextDoor.filter((r) => r[0][1] < 72).map((r) => cutTo(r.map((p) => lay(p, flat)), frame)).filter(seen), lakes = lakesIn(flat, high)
  // The states stop at their shores already. Canada's outline runs down the middle of the lakes, so there its own shore is drawn.
  const shores = lakes.flatMap((r) => runsOf(dense([...r, r[0]], 1.5), (p) => within(p, land))).map((r) => thin(r, 0.6)), boxes = Object.entries(INSETS).filter(([s]) => (asked as readonly string[]).includes(s)).map(([s, [a, b, c, d]]) => ({ s, box: [...into([a, b]), ...into([c, d])] as unknown as readonly [number, number, number, number] }))
  const under: Layer[] = [['around', pathOf(land.map((r) => thin(r, 0.8)))], ...(lakes.length ? [['open', pathOf(lakes)] as const] : []), ...(shores.length ? [['line', linesOf(shores)] as const] : [])]
  if (boxes.length) {
    const beside = nextDoor.filter((r) => r[0][1] > 40).map((r) => thin(cutTo(r.map((p) => into(alaska(p))), boxes.find((x) => x.s === 'ak')!.box), 0.8)).filter(seen)
    under.push(['box', pathOf(boxes.map(({ box: [a, b, c, d] }) => [[a, b], [c, b], [c, d], [a, d]]))], ['around', pathOf(beside)])
  }
  // Alaska and Hawaii are in the corner of the atlas, and on no other map.
  const { shapes } = draw(allUs.filter((s) => !(s.id in INSETS) || (asked as readonly string[]).includes(s.id)), zoomed, null, high, asked, 0.8, () => true, [], land, Object.fromEntries(boxes.map((x) => [x.s, x.box])))
  bytes[id] = out(id, { wide: WIDE, tall: high, flat, shapes, under })
}

// ---------- who touches whom ----------

const STEP = 0.04, WAYS = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] } as const
/** What's entered first going straight north, east, south or west from the middle: only where every start that could be called the middle says the same, so it doesn't hang on a hair. */
function nexts(s: Shape, rings: ReadonlyMap<string, Ring[]>, near: readonly string[]) {
  const own = rings.get(s.id)!, { at, deep } = deepIn(own.slice(0, 1)), xs = own[0].map((p) => p[0]), ys = own[0].map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, center = middleOf(own[0]), starts: XY[] = [at, ...(within(center, own.slice(0, 1)) ? [center] : [])], out: Partial<Record<keyof typeof WAYS, string>> = {}
  for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const p: XY = [x0 + w * i / 16, y0 + h * j / 16]; if (within(p, own.slice(0, 1)) && toEdge(p, own.slice(0, 1)) > deep * 0.7) starts.push(p) }
  for (const [way, [dx, dy]] of Object.entries(WAYS) as [keyof typeof WAYS, readonly [number, number]][]) {
    const got = new Set<string>()
    for (const from of starts) for (const a of [-0.25, 0, 0.25]) {
      let x = from[0] + (dy ? a * deep : 0), y = from[1] + (dx ? a * deep : 0), found = ''
      // Out of the middle one, and into something that touches it, or into water.
      while (!found) { x += dx * STEP; y += dy * STEP; if (Math.abs(y) > 89 || Math.abs(x) > 200) break; if (!within([x, y], own)) found = near.find((n) => within([x, y], rings.get(n)!)) ?? 'water' }
      got.add(found)
    }
    if (got.size === 1 && !got.has('water') && !got.has('')) out[way] = [...got][0]
  }
  return out
}
/** One that crosses the line where 180° east is 180° west, in one piece. */
const whole = (r: Ring): Ring => (Math.max(...r.map((p) => p[0])) - Math.min(...r.map((p) => p[0])) > 180 ? r.map(([x, y]): XY => [x < 0 ? x + 360 : x, y]) : r)
/** Two shapes touch where they share a stretch of line, not where only their corners meet. Where a stretch is nobody else's, there's water: the sea, or for a few a lake as big as one. */
function links(shapes: readonly Shape[], points: readonly (readonly XY[])[], walk: readonly string[]) {
  const by = new Map<number, Set<string>>()
  for (const s of shapes) for (const a of s.polygons.flat(2)) by.set(arcNumber(a), (by.get(arcNumber(a)) ?? new Set()).add(s.id))
  const rings = new Map(shapes.map((s) => [s.id, [...s.polygons].map((p) => p.map((r) => ringOf(r, points))).sort((a, b) => areaOf(b[0]) - areaOf(a[0])).flat()]))
  return Object.fromEntries(shapes.map((s) => {
    const arcs = s.polygons.flat(2).map(arcNumber), touch = new Set(arcs.flatMap((a) => [...by.get(a)!])), [x, y] = middleOf(whole(rings.get(s.id)![0]))
    touch.delete(s.id)
    const next = walk.includes(s.id) && touch.size ? nexts(s, rings, [...touch]) : {}
    return [s.id, { touch: [...touch].sort(), water: arcs.some((a) => by.get(a)!.size === 1), at: [Math.round(x * 10) / 10, Math.round(y * 10) / 10], ...(Object.keys(next).length ? { next } : {}) }]
  }))
}
const flatUs = read(states, 'states-10m.json'), pFlat = arcsOf(flatUs)
bytes.links = out('links', { countries: links(all50, p50, Object.values(REGIONS).flatMap((r) => r.asked).filter((c) => !PINS[c] && c !== 'id' && c !== 'my')), states: links(shapesOf(flatUs, 'states').map((s) => ({ ...s, id: STATE[s.id] ?? `x${s.id}` })), pFlat, Object.values(STATE_REGIONS).flatMap((r) => r.asked)) })

const ASKED: Readonly<Record<string, readonly string[]>> = Object.fromEntries([...Object.entries(REGIONS), ...Object.entries(STATE_REGIONS)].map(([id, r]) => [id, r.asked]))

// ---------- the flags ----------

// As they come, on one line, with the name of the package's own id left off.
bytes.flags = out('flags', Object.fromEntries(FLAGS.map((f) => [f, readFileSync(join(flags, `flags/4x3/${f}.svg`), 'utf8').replace(/\s*\n\s*/g, ' ').replace(/ id="flag-icons-[a-z]+"/, '').replace(/> </g, '><').trim()])))
// How tall each is for its width, so a page can keep room for it before it comes, where the middle of each place's biggest piece is on it, and how far the place reaches: left, top, right, foot.
out('sizes', Object.fromEntries([...Object.keys(REGIONS), 'world', ...Object.keys(STATE_REGIONS)].map((id) => { const m = JSON.parse(readFileSync(new URL(`../data/maps/${id}.json`, import.meta.url), 'utf8')) as { wide: number; tall: number; shapes: Record<string, Drawn> }, asked = id === 'world' ? [] : ASKED[id]; return [id, { tall: r3(m.tall / m.wide), span: Object.fromEntries(asked.map((c) => { const all = ringsOf(m.shapes[c].d).flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); return [c, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]] })), middle: Object.fromEntries(asked.map((c) => [c, round(middleOf(ringsOf(m.shapes[c].d).reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a))))])) }] })))
console.log(Object.entries(bytes).map(([k, n]) => `${k} ${(n / 1000).toFixed(1)}`).join(', '), 'KB')
