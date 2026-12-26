// A figure from named places (triangles, four-sided shapes, circles with their
// chords and tangents), drawn to scale with the marks geometry uses: ticks and
// arcs for what's equal, a square corner for 90°, arrows for parallel lines.
// And shapes on a coordinate grid. Both also in words, made from the same data.
// This file loads with the geometry problems (late.ts).

import type { Kit } from './late.ts'
import { arcPoints, between, fit, heading, plus, toward, type Sketch, type XY } from './sketch.ts'
import type { At, Figure, Grid } from './types.ts'

/** Places with a small letter for a name only hold a line's end: they aren't named in the picture or its words. */
const named = (n: string) => /^[A-Z]$/.test(n)
const count = (s: string | undefined, c: string) => [...(s ?? '')].filter((x) => x === c).length
const turnTo = (from: number, to: number) => (((to - from) % 360) + 360) % 360
/** Whether p lies strictly between a and b. */
const onWay = (a: At, b: At, p: At): boolean => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(dx, dy), t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / long ** 2
  return t > 0.02 && t < 0.98 && Math.abs((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / long < long * 0.004
}

function figure(s: Sketch, d: Figure) {
  const names = Object.keys(d.at), [o, r] = d.circle ?? ['', 0], c = d.at[o]
  const box: At[] = c ? [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]] : []
  const swept = (d.swings ?? []).flatMap(([n, w, a, b]) => arcPoints(d.at[n], w, w, a, b, 20).map(([x, y]): At => [x, 2 * d.at[n][1] - y]))
  const f = fit([...Object.values(d.at), ...box, ...swept], s.w, s.h), to = (n: string) => f.at(...d.at[n])
  if (c) { s.arc(to(o), r * f.k, 0, 360); if (named(o)) s.dot(to(o), 2.5) }
  for (const [n, w, a, b] of d.swings ?? []) s.arc(to(n), w * f.k, a, b, { ink: 'mark' })
  // What lines inside the circle make keeps its label in there, so it can't be taken for an arc's.
  const within = (on: string) => (c && [...on].every((n) => Math.hypot(d.at[n][0] - c[0], d.at[n][1] - c[1]) < r * 1.01) ? { within: [to(o), r * f.k] as const } : {})
  // Which way every line leaves each place, for putting its name where there's room.
  const ways = new Map<string, number[]>(names.map((n) => [n, []]))
  const inside = new Map<string, string[]>()
  for (const [on] of d.sides) {
    const [a, b] = on, on2 = names.filter((n) => n !== a && n !== b && onWay(d.at[a], d.at[b], d.at[n]))
    inside.set(on, on2.filter(named))
    ways.get(a)!.push(heading(to(a), to(b)))
    ways.get(b)!.push(heading(to(b), to(a)))
    for (const n of on2) ways.get(n)!.push(heading(to(n), to(a)), heading(to(n), to(b)))
  }
  for (const [on, , marks] of d.sides) {
    const [a, b] = [...on].map(to)
    s.line(a, b, count(marks, '-') ? 'dash' : 'main')
  }
  for (const [a, b] of (d.tips ?? []).map((on) => [...on].map(to))) s.arrow(b, heading(a, b), 'main', 9)
  for (const n of d.dots ?? '') s.dot(to(n), 3.5)
  /** Whether a line runs from inside the circle to outside it: its radius is only part of it. */
  const through = (on: string) => { const [x, y] = [...on].map((n) => (c ? Math.hypot(d.at[n][0] - c[0], d.at[n][1] - c[1]) / r : 0)); return Math.min(x, y) < 0.98 && Math.max(x, y) > 1.02 }
  // The middle of whatever a line belongs to: one triangle of two, when they're apart.
  const middle = (on: string): XY => {
    const part = new Set(on)
    for (let had = 0; had < part.size;) { had = part.size; for (const [x] of d.sides) if ([...x, ...inside.get(x)!].some((n) => part.has(n))) for (const n of x) part.add(n) }
    return [0, 1].map((i) => [...part].reduce((sum, n) => sum + to(n)[i], 0) / part.size) as unknown as XY
  }
  for (const [on, text, marks] of d.sides) {
    const [a, b] = [...on].map(to), ticks = count(marks, '|'), arrows = count(marks, '>'), way = heading(a, b), at = between(a, b)
    for (let i = 0; i < ticks; i++) {
      const m = plus(at, toward(way, (i - (ticks - 1) / 2) * 5)), u = toward(way + 90, 6)
      s.line(plus(m, u), plus(m, [-u[0], -u[1]]))
    }
    // Every arrow points right, or up on an upright line, so parallel ones match.
    const right = way > 89 || way <= -91 ? (way > 91 || way <= -91 ? way + 180 : way) : way
    // Clear of a named point halfway along: a quarter of the way instead.
    const clear = (inside.get(on) ?? []).some((n) => { const m = to(n); return Math.hypot(m[0] - at[0], m[1] - at[1]) < 14 }) ? between(at, b) : at
    for (let i = 0; i < arrows; i++) s.arrow(plus(clear, toward(right, 4 + (i - (arrows - 1) / 2) * 7)), right)
    if (!text) continue
    // Away from the rest of the figure first.
    const out = Math.cos(((heading(middle(on), at) - (way + 90)) * Math.PI) / 180) >= 0 ? way + 90 : way - 90
    if (inside.get(on)!.length || through(on)) {
      // A length that spans a place on the way, or the circle's edge, is measured off to the side, so it can't be taken for a part's.
      const far = [30, 34].map((k) => toward(out, k)), [p, q] = [plus(a, far[1]), plus(b, far[1])]
      s.path([plus(a, far[0]), p, q, plus(b, far[0])], { ink: 'thin', close: false })
      s.label(text, [between(p, q), between(p, q, 0.4), between(p, q, 0.6)], [out], { gap: 4, reach: 12 })
    } else s.label(text, [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].map((t) => between(a, b, t)), [out, out + 180, out - 15, out + 15], { gap: 5, reach: 9, seen: true, owner: { line: [a, b] }, ...within(on) })
  }
  const used = new Map<string, string[]>(), corners = names.filter(named)
  for (const [on, text, marks] of d.angles ?? []) {
    const [p, v, q] = [...on].map(to), a = heading(v, p), b = heading(v, q), [from, size] = turnTo(a, b) <= 180 ? [a, turnTo(a, b)] : [b, turnTo(b, a)]
    if (count(marks, '#')) { s.angle(v, from, from + size, null, { square: true }); continue }
    // Angles side by side get arcs of different sizes, unless they're marked equal.
    const look = `${marks ?? ''} ${text ?? ''}`, looks = used.get(on[1]) ?? [], n = looks.includes(look) ? looks.indexOf(look) : looks.length
    const arcs = count(marks, 'n') ? 0 : Math.max(1, count(marks, '(')), r0 = (size < 30 ? 34 : size < 50 ? 26 : size < 70 ? 18 : 14) + n * 6
    used.set(on[1], [...looks, look])
    // Two equal angles side by side: each arc stops short of the line between them and has a tick across it, so the two don't run on as one.
    const twin = (d.angles ?? []).find(([o, t, k]) => o !== on && o[1] === on[1] && count(k, '(') === arcs && k === marks && t === text && [o[0], o[2]].some((n) => n === on[0] || n === on[2]))?.[0], shared = twin === undefined ? undefined : heading(v, to([on[0], on[2]].find((n) => twin.includes(n))!))
    const [a0, a1] = shared === undefined ? [from, from + size] : turnTo(from, shared) < 1 || turnTo(from, shared) > 359 ? [from + 6, from + size] : [from, from + size - 6]
    for (let i = 0; i < arcs; i++) s.arc(v, r0 + i * 4, a0, a1, { ink: 'thin' })
    const r1 = r0 + Math.max(0, arcs - 1) * 4
    if (shared !== undefined) s.line(plus(v, toward((a0 + a1) / 2, r0 - 5)), plus(v, toward((a0 + a1) / 2, r1 + 5)), 'thin')
    if (text) s.label(text, plus(v, toward(from + size / 2, r1)), [0, 6, -6, 12, -12].map((k) => from + size / 2 + k * (size > 40 ? 1 : 0.4)), { gap: 3, reach: 36, seen: v, owner: { place: [v, corners.filter((n) => n !== on[1]).map(to), 0.6, 0] }, ...within(on) })
  }
  for (const [a, b, text] of d.arcs ?? []) {
    const from = heading(to(o), to(a)), size = turnTo(from, heading(to(o), to(b)))
    // Outside its arc, or just inside where a line or an angle's label is in the way.
    s.label(text, [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78].map((t) => plus(to(o), toward(from + size * t, r * f.k))), [from + size / 2, from + size * 0.4, from + size * 0.6, from + size / 2 + 180], { gap: 5, reach: 18, seen: true, clear: 14 })
  }
  for (const n of names.filter(named)) {
    const at = to(n), on = ways.get(n)!, all = on.map((w) => toward(w)), sum = all.reduce<XY>((t, u) => plus(t, u), [0, 0])
    const ring = c && n !== o && Math.abs(Math.hypot(d.at[n][0] - c[0], d.at[n][1] - c[1]) - r) < r * 0.01
    if (ring) s.dot(at, 3)
    // The middle of the widest gap between its lines; outside the circle, for a place on it.
    const sorted = [...on].map((w) => turnTo(0, w)).sort((x, y) => x - y), gaps = sorted.map((w, i) => [turnTo(w, sorted[(i + 1) % sorted.length]) || 360, w] as const)
    const wide = gaps.length ? gaps.reduce((x, y) => (y[0] > x[0] + 1 ? y : x)) : [360, 0] as const
    const best = ring ? heading(to(o), at) : Math.hypot(...sum) > 0.3 && on.length < 3 ? heading([0, 0], [-sum[0], -sum[1]]) : wide[1] + wide[0] / 2
    s.label(n, at, [0, 20, -20, 40, -40, 60, -60, 85, -85, 110, -110, 140, -140, 180].map((k) => best + k), { gap: ring ? 7 : 5, reach: 10, italic: true, owner: { place: [at, names.filter((x) => named(x) && x !== n).map(to), 1, 1] } })
  }
}

const list = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
/**
 * A figure in words: what it is, then each length and angle by its letters,
 * then what's marked equal or parallel. An angle goes by one letter when only
 * one angle is there to mean, unless the figure asks for all three.
 */
function figureWords(d: Figure): string {
  const out = [d.of], angles = d.angles ?? [], ends = (v: string) => new Set([...angles.map(([on]) => on), ...d.sides.map(([on]) => on)].flatMap((on) => (on.length === 3 ? (on[1] === v ? [on[0], on[2]] : []) : on.includes(v) ? [on.replace(v, '')] : []))).size
  const lies = (v: string) => d.sides.some(([[a, b]]) => a !== v && b !== v && onWay(d.at[a], d.at[b], d.at[v]))
  const angle = (on: string) => (d.letters || ends(on[1]) > 2 || lies(on[1]) ? on : on[1])
  const told = (what: string, text: string, marks = '') => (count(marks, 'n') ? `${what} is numbered ${text}` : /\d/.test(text) ? `${what} is ${text}` : `${what} is marked ${text}`)
  for (const [on, text, marks] of d.sides) if (text) out.push(`${told(on, text, marks)}.`)
  for (const [on, text, marks] of angles) if (count(marks, '#')) out.push(`Angle ${angle(on)} is a right angle.`); else if (text) out.push(`${told(`Angle ${angle(on)}`, text, marks)}.`)
  for (const [a, b, text] of d.arcs ?? []) {
    // Two arcs join any two places, so say which: by the ones on it, or by one that isn't.
    const [o, r] = d.circle!, way = (n: string) => heading([d.at[o][0], -d.at[o][1]], [d.at[n][0], -d.at[n][1]]), size = turnTo(way(a), way(b))
    const others = Object.keys(d.at).filter((n) => named(n) && n !== a && n !== b && Math.abs(Math.hypot(d.at[n][0] - d.at[o][0], d.at[n][1] - d.at[o][1]) - r) < r * 0.01), on = others.filter((n) => turnTo(way(a), way(n)) < size)
    out.push(`${told(`The arc from ${a} to ${b}${on.length ? `, through ${list(on)},` : others.length ? `, not through ${list(others)},` : ''}`, text)}.`)
  }
  const alike = (xs: readonly (readonly [string, string])[]) => [...new Set(xs.map(([, k]) => k))].filter(Boolean).map((k) => xs.filter((x) => x[1] === k).map(([n]) => n)).filter((g) => g.length > 1)
  for (const g of alike(d.sides.map(([on, , m]) => [on, '|'.repeat(count(m, '|'))]))) out.push(`${list(g)} are marked equal.`)
  for (const g of alike(angles.map(([on, , m]) => [angle(on), '('.repeat(count(m, '('))]))) out.push(`Angles ${list(g)} are marked equal.`)
  for (const g of alike(d.sides.map(([on, , m]) => [on, '>'.repeat(count(m, '>'))]))) out.push(`${list(g)} are marked parallel.`)
  return out.join(' ')
}

/** Shapes on a grid: a dashed one is where something was, a shaded one where it is now. */
function shapes(s: Sketch, d: Grid, to: (p: At) => XY, small: boolean) {
  // Shaded ones first, so none hides a dashed line.
  for (const { at, dash } of [...(d.shapes ?? [])].sort((a, b) => Number(!!a.dash) - Number(!!b.dash))) s.path(at.map(to), dash ? { ink: small ? 'dash' : 'markdash' } : { ink: 'mark', fill: 'shade' })
  const corners = (d.shapes ?? []).flatMap((x) => (x.names ? x.at : []))
  for (const { at, names } of d.shapes ?? []) {
    if (!names) continue
    const mid = [0, 1].map((i) => at.reduce((sum, p) => sum + p[i], 0) / at.length) as unknown as At
    at.forEach((p, i) => { const out = heading(to(mid), to(p)); s.label(names[i], to(p), [0, 25, -25, 50, -50, 75, -75, 100, -100].map((k) => out + k), { gap: 5, reach: 9, italic: true, owner: { place: [to(p), corners.filter((q) => q !== p).map(to), 1, 1] } }) })
  }
}

/** "2 left and 3 up", for a list that has said it counts squares from the origin. */
const spot = ([x, y]: At): string => (!x && !y ? 'the origin itself' : [x ? `${Math.abs(x)} ${x > 0 ? 'right' : 'left'}` : '', y ? `${Math.abs(y)} ${y > 0 ? 'up' : 'down'}` : ''].filter(Boolean).join(' and '))
/** Corners in order around the shape, each counted in squares from the origin. */
function shapeWords(d: Grid): string[] {
  return (d.shapes ?? []).map((x) => {
    const n = x.at.length, what = n === 3 ? 'triangle' : `shape with ${n} corners`
    if (!x.names) return `A ${x.dash ? 'dashed' : 'shaded'} ${what} has these corners, in order, counted in squares from the origin: ${x.at.map(spot).join('; ')}.`
    return `${x.names.length === 3 ? `Triangle ${x.names}` : `Shape ${x.names}`}${x.dash ? ', dashed,' : ''} has these corners, counted in squares from the origin: ${x.at.map((p, i) => `${x.names![i]}, ${spot(p)}`).join('; ')}.`
  })
}

export const FIGURES: Kit = { figure, figureWords, shapes, shapeWords }
