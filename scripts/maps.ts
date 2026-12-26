// Makes data/maps: the shapes the maps are drawn from, who touches whom, and
// the flags. Run once; what it makes is committed, and the app fetches nothing
// from anywhere else.
//
//   node scripts/maps.ts <world-atlas folder> <us-atlas folder> <flag-icons folder>
//
// world-atlas 2.0.2 holds Natural Earth's borders (public domain), us-atlas
// 3.0.1 the US Census Bureau's, and flag-icons 7.10.0 the flags.

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { apart, arcNumber, arcsOf, areaOf, cutTo, deepIn, lay, middleOf, pathOf, ringOf, ringsOf, shapesOf, thin, toEdge, within, type Flat, type Ring, type Shape, type Topology, type XY } from './map-geometry.ts'
import { CONTINENT, FLAGS, ISO, OCEANS, PINS, REGIONS, STATE, STATE_REGIONS } from './map-lists.ts'

const [world, states, flags] = process.argv.slice(2)
if (!world || !states || !flags) { console.error('Say where world-atlas, us-atlas and flag-icons are.'); process.exit(1) }
const out = (name: string, x: unknown) => { const s = `${JSON.stringify(x)}\n`; writeFileSync(new URL(`../data/maps/${name}.json`, import.meta.url), s); return s.length }
const read = (dir: string, file: string) => JSON.parse(readFileSync(join(dir, file), 'utf8')) as Topology

/** Every map is 640 across: whole numbers are then half a pixel on a narrow phone. */
const WIDE = 640, EDGE = 6
interface Drawn { d: string; at?: XY; tag?: XY; deep?: number; pin?: true }

/** Two bare reefs carry Australia's number. They're left off. */
const named = (t: Topology): Shape[] => shapesOf(t, 'countries').filter((s) => !/^Ashmore/.test(s.name)).map((s) => ({ ...s, id: ISO[s.id] ?? `x${s.name.toLowerCase().replace(/[^a-z]/g, '')}` }))
/** Countries by their two letters. Ground that's run apart from the state that claims it, and that has no code, starts with x. */
function countries(t: Topology, points: readonly (readonly XY[])[]): Shape[] {
  const list = named(t)
  // Crimea comes as a piece of Russia. It's drawn as ground of its own, in nobody's color.
  const ru = list.find((s) => s.id === 'ru')!, crimea = ru.polygons.filter((p) => { const r = ringOf(p[0], points), [x, y] = middleOf(r); return x > 32 && x < 37 && y > 44 && y < 46.3 && r.length > 20 })
  if (crimea.length !== 1) throw new Error('Crimea')
  ru.polygons = ru.polygons.filter((p) => p !== crimea[0])
  return [...list, { id: 'xcrimea', name: 'Crimea', polygons: crimea }]
}

/** One region, laid flat (the states already are), cut to its window and thinned. `tags` are the ones that get a place for a number. */
function draw(shapes: readonly Shape[], points: readonly (readonly XY[])[], flat: Flat | null, high: number, tags: readonly string[], by: number, near: (r: Ring) => boolean): Record<string, Drawn> {
  const on = points.map((a) => (flat ? a.map((p) => lay(p, flat)) : a)), laid = on.map((a) => thin(a, by)), fine = on.map((a) => thin(a, by / 4)), box = [-EDGE, -EDGE, WIDE + EDGE, high + EDGE] as const, all: Record<string, Drawn> = {}
  for (const s of shapes) {
    const polygons = s.polygons.filter((p) => near(ringOf(p[0], points))).map((p) => ({ p, rings: p.map((r) => cutTo(ringOf(r, laid), box)).filter((r) => r.length > 2) })).filter((x) => x.rings.length)
    if (!polygons.length) continue
    polygons.sort((a, b) => areaOf(b.rings[0]) - areaOf(a.rings[0]))
    const asked = tags.includes(s.id), big = polygons[0]
    // The smallest countries keep every bend, or they'd be a triangle.
    if (asked && areaOf(big.rings[0]) < 60 && s.polygons.length === 1 && s.polygons[0].flat().every((a) => points[arcNumber(a)].length < 99)) big.rings = big.p.map((r) => cutTo(ringOf(r, fine), box)).filter((r) => r.length > 2)
    const kept = polygons.filter((x, i) => areaOf(x.rings[0]) > (asked ? 2 : 14) || (i === 0 && asked)), d = pathOf(kept.flatMap((x) => x.rings.filter((r, i) => i === 0 || areaOf(r) > 8)))
    if (!d) { if (asked) { const at = middleOf(big.rings[0]); all[s.id] = { d: dot(at), at: round(at), deep: 1 } } continue }
    const inWindow = kept.map((x) => x.rings.map((r) => cutTo(r, [0, 0, WIDE, high])).filter((r) => r.length > 2)).filter((x) => x.length), main = inWindow[0]
    if (!main && !asked) continue
    if (!main) throw new Error(`${s.id} is outside`)
    all[s.id] = { d, ...(asked ? (() => { const { at, deep } = deepIn(main), pin = flat && PINS[s.id]; return { at: round(pin ? lay(pin, flat!) : at), deep: Math.round(deep), ...(pin ? { pin: true } : {}) } })() : {}) }
  }
  for (const t of tags) if (!all[t]) throw new Error(`no ${t}`)
  place(all, tags, high)
  return all
}
const round = ([x, y]: XY): XY => [Math.round(x), Math.round(y)]
const dot = ([x, y]: XY): string => pathOf([[[x - 2, y - 2], [x + 2, y - 2], [x + 2, y + 2], [x - 2, y + 2]]])
/** Where each number goes: on its country, or beside it with a line where countries are small and close. Numbers push each other apart until none touch. */
const DISC = 23
function place(all: Record<string, Drawn>, tags: readonly string[], high: number) {
  const list = tags.map((t) => ({ t, home: all[t].at!, small: all[t].deep! < DISC * 0.75, x: all[t].at![0], y: all[t].at![1] })), gap = DISC * 2 + 4
  // A small one starts beside its place, away from the middle of its neighbors.
  for (const a of list) if (a.small) { const near = list.filter((b) => b !== a && Math.hypot(b.x - a.x, b.y - a.y) < 150), mx = near.length ? near.reduce((n, b) => n + b.home[0], 0) / near.length : a.x, my = near.length ? near.reduce((n, b) => n + b.home[1], 0) / near.length : a.y + 1, l = Math.hypot(a.home[0] - mx, a.home[1] - my) || 1; a.x += (a.home[0] - mx) / l * 40; a.y += (a.home[1] - my) / l * 40 }
  for (let round = 0; round < 4000; round++) {
    let moved = false
    for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01
      if (d < gap) { const push = (gap - d) / 2 + 0.2; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; moved = true }
    }
    // Nor on the very spot another one's line points at.
    for (const a of list) for (const b of list) if (a !== b && b.small) { const dx = a.x - b.home[0], dy = a.y - b.home[1], d = Math.hypot(dx, dy) || 0.01; if (d < DISC + 7) { a.x += dx / d * (DISC + 8 - d); a.y += dy / d * (DISC + 8 - d); moved = true } }
    for (const a of list) { a.x = Math.max(DISC + 2, Math.min(WIDE - DISC - 2, a.x)); a.y = Math.max(DISC + 2, Math.min(high - DISC - 2, a.y)) }
    if (!moved) break
    if (round === 3999) throw new Error(`numbers still touch: ${tags.join()}`)
  }
  for (const a of list) all[a.t].tag = round([a.x, a.y])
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
  const shapes = draw(all50, p50, flat, high, r.asked, 0.8, (ring) => apart(ring[0], flat.at) < 105 && ring[0][1] > -62)
  bytes[id] = out(id, { wide: WIDE, tall: high, flat, shapes })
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
  const flat: Flat = { kind: 'world', at: [0, 0], k: 1, x: 0, y: 0 }, right = lay([180, 0], flat)[0], top = lay([0, 84], flat)[1], foot = lay([0, -84], flat)[1], k = WIDE / 2 / right
  const world: Flat = { ...flat, k: r3(k), x: r3(-WIDE / 2), y: r3(top * k) }, high = Math.round((foot - top) * k), shapes: Record<string, Drawn> = {}, split = (r: Ring) => halves(r).map((x) => x.map((p) => lay(p, world)))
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
for (const [id, { box: [x0, y0, x1, y1], asked }] of Object.entries(STATE_REGIONS)) {
  const z = WIDE / (x1 - x0), high = Math.round((y1 - y0) * z), zoomed = pUs.map((a) => a.map(([x, y]): XY => [(x - x0) * z, (y - y0) * z]))
  // The atlas lays the states flat with 1,300 units to the Earth's radius, and its middle at 487.5, 305.
  bytes[id] = out(id, { wide: WIDE, tall: high, flat: { kind: 'states', at: [-96, 38.7], k: r3(1300 * z), x: r3((x0 - 487.5) * z), y: r3((y0 - 305) * z) }, shapes: draw(allUs, zoomed, null, high, asked, 0.8, () => true) })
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
// How tall each is for its width, so a page can keep room for it before it comes, and where the middle of each place's biggest piece is on it.
out('sizes', Object.fromEntries([...Object.keys(REGIONS), 'world', ...Object.keys(STATE_REGIONS)].map((id) => { const m = JSON.parse(readFileSync(new URL(`../data/maps/${id}.json`, import.meta.url), 'utf8')) as { wide: number; tall: number; shapes: Record<string, Drawn> }; return [id, { tall: r3(m.tall / m.wide), middle: Object.fromEntries((id === 'world' ? [] : ASKED[id]).map((c) => [c, round(middleOf(ringsOf(m.shapes[c].d).reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a))))])) }] })))
console.log(Object.entries(bytes).map(([k, n]) => `${k} ${(n / 1000).toFixed(1)}`).join(', '), 'KB')
