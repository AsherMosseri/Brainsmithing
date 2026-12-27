// Judging a proof from its printed page, for the checkers of 18.06 to 18.16.
// Two ways, sharing nothing with the makers. Models: places are moved about
// until they fit everything a question says, from many random starts, and a
// claim has to be so if it's so in all of them. Rules: a line holds up if its
// reason, read as a rule, gets it from the lines above. Test code only.

import { tidy } from './read.ts'

type P = readonly [number, number]
export type Model = ReadonlyMap<string, P>
/** A sum of lengths, angles and numbers that comes to 0. A length is "s AB", an angle "a rep rep corner", a plain number "". */
type Lin = ReadonlyMap<string, number>
export type Fact =
  | { t: 'lin'; l: Lin; same?: string }
  | { t: 'cong'; one: string; two: string } | { t: 'par' | 'perp'; a: string; b: string } | { t: 'mid'; m: string; ab: string } | { t: 'bis'; ray: string; on: string } | { t: 'quad'; of: string; is: string }

const ABC = /^[A-Z]$/
const seg = (on: string): string => `s ${[...on].sort().join('')}`
const pairs = <T,>(xs: readonly T[]): [T, T][] => xs.flatMap((x, i) => xs.slice(i + 1).map((y): [T, T] => [x, y]))

// ---------- what a figure shows ----------

export interface World { rows: string[]; loose: string[][]; tris: string[]; quads: string[]; apart: [string, string, string, boolean][]; names: string[]; edges: string[] }
/** What's on what, and on which side, from the figure's words and the question's. */
export function worldOf(text: string): World {
  const s = tidy(text), rows: string[] = [], tris: string[] = [], quads: string[] = [], apart: World['apart'] = [], edges: string[] = [], names = new Set<string>()
  const all = (re: RegExp) => [...s.matchAll(re)].map((m) => m.slice(1))
  for (const [a, b, c, d] of all(/\b([A-Z]), ([A-Z]), ([A-Z]) and ([A-Z]) are on one line, in that order/g)) rows.push(a + b + c + d)
  for (const [a, b, c] of all(/(?<!, )\b([A-Z]), ([A-Z]) and ([A-Z]) are on one line, in that order/g)) rows.push(a + b + c)
  for (const [a, ab] of all(/\b([A-Z]) (?:is )?on ([A-Z]{2})\b/g)) rows.push(ab[0] + a + ab[1])
  for (const [a, b, ab] of all(/\b([A-Z]) and ([A-Z]) are on ([A-Z]{2})\b/g)) rows.push(ab[0] + a + ab[1], ab[0] + b + ab[1])
  for (const [ab, cd, e] of all(/\b([A-Z]{2}) and ([A-Z]{2}) cross at ([A-Z])\b/g)) { rows.push(ab[0] + e + ab[1], cd[0] + e + cd[1]); if (!/Shape /.test(s)) quads.push(ab[0] + cd[0] + ab[1] + cd[1]) }
  for (const [t] of all(/\bTriangle ([A-Z]{3})\b/g)) tris.push(t)
  for (const [t] of all(/\b([A-Z]{3}) is a triangle/g)) tris.push(t)
  for (const [t, u] of all(/\bTriangles ([A-Z]{3}) and ([A-Z]{3})\b(?! are)/g)) tris.push(t, u)
  for (const [t, u] of all(/\b([A-Z]{3}) and ([A-Z]{3}) are triangles/g)) tris.push(t, u)
  for (const [q] of all(/\bShape ([A-Z]{4})\b/g)) quads.push(q)
  for (const [a, b, l] of all(/\b([A-Z]) and ([A-Z]) are on opposite sides of ([A-Z]{2})/g)) apart.push([a, b, l, true])
  for (const [a, b, l] of all(/\b([A-Z]) and ([A-Z]) on the same side of (?:it|([A-Z]{2}))/g)) apart.push([a, b, l ?? rows[0][0] + rows[0].at(-1)!, false])
  for (const c of [...rows, ...tris, ...quads].join('')) names.add(c)
  for (const q of quads) edges.push(q[0] + q[1], q[1] + q[2], q[2] + q[3], q[3] + q[0])
  for (const t of tris) edges.push(t[0] + t[1], t[1] + t[2], t[2] + t[0])
  // A row inside another says nothing new.
  const whole = [...new Set(rows)].filter((r) => !rows.some((o) => o !== r && o.length > r.length && [...r].every((c) => o.includes(c))))
  return { rows: whole, loose: [], tris, quads, apart, names: [...names].sort(), edges }
}
/** Places on the same ray from v as p, p among them. */
const onRay = (w: World, v: string, p: string): string[] => [...new Set([p, ...w.rows.filter((r) => r.includes(v) && r.includes(p)).flatMap((r) => { const i = r.indexOf(v), up = r.indexOf(p) > i; return [...r].filter((_, j) => (up ? j > i : j < i)) })])].sort()
const opposite = (w: World, v: string, p: string, q: string): boolean => w.rows.some((r) => { const [i, a, b] = [v, p, q].map((c) => r.indexOf(c)); return i >= 0 && a >= 0 && b >= 0 && (a - i) * (b - i) < 0 })
const lined = (w: World, a: string): string[] => [...new Set([...a, ...w.rows.filter((r) => [...a].every((c) => r.includes(c))).flatMap((r) => [...r])])]
const sameLine = (w: World, a: string, b: string): boolean => { const l = lined(w, a); return [...b].every((c) => l.includes(c)) }
/** An angle by the first letter on each of its rays: the same angle, however it's named. */
function ang(w: World, on: string): string {
  const [p, v, q] = on
  if (opposite(w, v, p, q)) return 'straight'
  return `a ${[onRay(w, v, p)[0], onRay(w, v, q)[0]].sort().join('')}${v}`
}

// ---------- reading a line ----------

const plus = (xs: readonly (readonly [string, number])[]): Lin => { const m = new Map<string, number>(); for (const [k, c] of xs) { const n = (m.get(k) ?? 0) + c; if (Math.abs(n) < 1e-12) m.delete(k); else m.set(k, n) } return m }
/** A corner alone, "angle B": its two neighbors in the only shape it's in. */
function corner(w: World, v: string): string {
  const next = [...new Set(w.edges.filter((e) => e.includes(v)).map((e) => e.replace(v, '')))]
  if (next.length !== 2) throw new Error(`angle ${v} could be several`)
  return next[0] + v + next[1]
}
function term(w: World, s: string): [string, number] {
  const a = /^angle ([A-Z]{3}|[A-Z])$/i.exec(s)
  if (a) { const k = ang(w, a[1].length === 1 ? corner(w, a[1]) : a[1]); return k === 'straight' ? ['', 180] : [k, 1] }
  if (/^[A-Z]{2}$/.test(s)) return [seg(s), 1]
  const n = /^(\d+(?:\.\d+)?)°?$/.exec(s)
  if (n) return ['', Number(n[1])]
  throw new Error(`can't read "${s}"`)
}
/** A statement as facts, or null when it isn't one. Several joined by "and" give several. */
export function read(w: World, raw: string): Fact[] | null {
  const s = tidy(raw).replace(/\.$/, '').replace(/^(Angles?|Triangles?) /, (x) => x.toLowerCase()).trim()
  let m = /^triangles ([A-Z]{3}) and ([A-Z]{3}) are congruent(?:, with their letters in matching order)?$/.exec(s)
  if (m) return [{ t: 'cong', one: m[1], two: m[2] }]
  if ((m = /^([A-Z]{2}) is (parallel|perpendicular) to ([A-Z]{2})$/.exec(s))) return [{ t: m[2] === 'parallel' ? 'par' : 'perp', a: m[1], b: m[3] }]
  if ((m = /^([A-Z]{2}) and ([A-Z]{2}) are perpendicular to ([A-Z]{2})$/.exec(s))) return [{ t: 'perp', a: m[1], b: m[3] }, { t: 'perp', a: m[2], b: m[3] }]
  if ((m = /^([A-Z]) is the midpoint of ([A-Z]{2})(?: and of ([A-Z]{2}))?$/.exec(s))) return [{ t: 'mid', m: m[1], ab: m[2] }, ...(m[3] ? [{ t: 'mid' as const, m: m[1], ab: m[3] }] : [])]
  if ((m = /^([A-Z]{2}) bisects angle ([A-Z]{3})$/.exec(s))) return [{ t: 'bis', ray: m[1], on: m[2] }]
  if ((m = /^angles ([A-Z]{3}) and ([A-Z]{3}) are right angles$/.exec(s))) return [m[1], m[2]].map((a) => ({ t: 'lin', l: plus([[ang(w, a), 1], ['', -90]]) }))
  if ((m = /^angle ([A-Z]{1,3}) is a right angle$/.exec(s))) return [{ t: 'lin', l: plus([[ang(w, m[1].length === 1 ? corner(w, m[1]) : m[1]), 1], ['', -90]]) }]
  if ((m = /^the angles at ([A-Z]) and ([A-Z]) are right angles$/.exec(s))) return [m[1], m[2]].map((a) => ({ t: 'lin', l: plus([[ang(w, corner(w, a)), 1], ['', -90]]) }))
  if ((m = /^([A-Z]{4}) is a (parallelogram|rectangle|rhombus|square)$/.exec(s))) return [{ t: 'quad', of: m[1], is: m[2] }]
  if ((m = /^([A-Z]{2}) is half of ([A-Z]{2})$/.exec(s))) return [{ t: 'lin', l: plus([[seg(m[1]), 2], [seg(m[2]), -1]]) }]
  if (/^([A-Z]{2} and [A-Z]{2} cross at [A-Z]|[A-Z]{3} is a triangle|[A-Z] is on [A-Z]{2}|nothing else is known(?: about it)?)$/.test(s)) return []
  if (/^[^=]+ = [^=]+$/.test(s) && !/ and |, /.test(s)) {
    try {
      const [l, r] = s.split(' = ').map((x) => x.split(' + ').map((y) => term(w, y))), one = l.length === 1 && r.length === 1 && l[0][0] === r[0][0] ? { same: l[0][0] } : {}
      return [{ t: 'lin', l: plus([...l, ...r.map(([k, c]): [string, number] => [k, -c])]), ...one }]
    } catch { return null }
  }
  for (const j of [', and ', ' and ', ', ']) for (let i = s.indexOf(j); i >= 0; i = s.indexOf(j, i + 1)) { const a = read(w, s.slice(0, i)), b = a && read(w, s.slice(i + j.length)); if (a && b) return [...a, ...b] }
  return null
}
export const must = (w: World, s: string): Fact[] => { const f = read(w, s); if (!f) throw new Error(`can't read "${s}"`); return f }
/** What a figure's marks and labels say, as facts. A label with an x in it is kept apart. */
export function marks(w: World, words: string): { facts: Fact[]; x: [string, string][] } {
  const facts: Fact[] = [], x: [string, string][] = []
  for (const line of tidy(words).split(/(?<=\.) /)) {
    const s = line.replace(/\.$/, '')
    let m = /^(Angles )?(.+) are marked equal$/.exec(s)
    if (m) { const xs = m[2].split(/, | and /).map((k) => (m![1] ? `angle ${k}` : k)); for (const y of xs.slice(1)) facts.push(...must(w, `${xs[0]} = ${y}`)); continue }
    if ((m = /^(.+) are marked parallel$/.exec(s))) { const xs = m[1].split(/, | and /); for (const y of xs.slice(1)) facts.push({ t: 'par', a: xs[0], b: y }); continue }
    if (/^Angle [A-Z]{1,3} is a right angle$/.test(s)) { facts.push(...must(w, s)); continue }
    if ((m = /^(Angle )?([A-Z]{1,3}) is (?:marked )?(.+)$/.exec(s)) && (m[1] || m[2].length === 2) && /^[\dx]/.test(m[3])) { const what = m[1] ? `angle ${m[2]}` : m[2]; if (m[3].includes('x')) x.push([what, m[3]]); else facts.push(...must(w, `${what} = ${m[3]}`)) }
  }
  return { facts, x }
}

// ---------- models ----------

const dist = (a: P, b: P): number => Math.hypot(a[0] - b[0], a[1] - b[1])
const turn = (a: P, b: P, c: P): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
const size = (m: Model, on: string): number => { const [p, v, q] = [...on].map((c) => m.get(c)!), a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]), d = Math.abs(a - b) % (2 * Math.PI); return ((d > Math.PI ? 2 * Math.PI - d : d) * 180) / Math.PI }
const worth = (m: Model, k: string): number => (k === '' ? 1 : k[0] === 's' ? dist(m.get(k[2])!, m.get(k[3])!) : size(m, k[2] + k[4] + k[3]))
/** How far each part of a fact is from being so. */
function misses(m: Model, f: Fact): number[] {
  const at = (c: string) => m.get(c)!, way = (ab: string): P => { const [a, b] = [at(ab[0]), at(ab[1])], d = dist(a, b); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d] }, len = (a: string) => dist(at(a[0]), at(a[1]))
  switch (f.t) {
    // Angles weigh a sixtieth, so a degree counts about as much as a bit of length.
    case 'lin': return [[...f.l].reduce((s, [k, c]) => s + c * worth(m, k), 0) * ([...f.l.keys()].some((k) => k[0] === 'a') ? 1 / 60 : 1)]
    case 'cong': return [[0, 1], [1, 2], [2, 0]].map(([i, j]) => len(f.one[i] + f.one[j]) - len(f.two[i] + f.two[j]))
    case 'par': { const [u, v] = [way(f.a), way(f.b)]; return [u[0] * v[1] - u[1] * v[0]] }
    case 'perp': { const [u, v] = [way(f.a), way(f.b)]; return [u[0] * v[0] + u[1] * v[1]] }
    case 'mid': { const [a, b, c] = [at(f.ab[0]), at(f.ab[1]), at(f.m)]; return [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]] }
    case 'bis': { const v = f.on[1], to = f.ray.replace(v, ''); return [(size(m, f.on[0] + v + to) - size(m, to + v + f.on[2])) / 60, (size(m, f.on[0] + v + to) + size(m, to + v + f.on[2]) - size(m, f.on)) / 60] }
    case 'quad': {
      const [a, b, c, d] = f.of, sides = [a + b, b + c, c + d, d + a].map(len), p = [at(a), at(b), at(c), at(d)], para = [p[0][0] + p[2][0] - p[1][0] - p[3][0], p[0][1] + p[2][1] - p[1][1] - p[3][1]]
      return [...para, ...(f.is === 'rhombus' || f.is === 'square' ? [sides[0] - sides[1]] : []), ...(f.is === 'rectangle' || f.is === 'square' ? [len(a + c) - len(b + d)] : [])]
    }
  }
}
export const holds = (m: Model, fs: readonly Fact[], slack = 1e-5): boolean => fs.every((f) => misses(m, f).every((x) => Math.abs(x) < slack))

/** A stream of numbers between 0 and 1, the same each time. */
const stream = (seed: number) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
/** Whether the places sit the way the figure shows them, with nothing squashed flat. */
function fits(m: Model, w: World): boolean {
  const at = (c: string) => m.get(c)!, far = Math.max(...w.names.flatMap((a) => w.names.map((b) => dist(at(a), at(b)))))
  if (!(far > 0) || pairs(w.names).some(([a, b]) => dist(at(a), at(b)) < far * 0.04)) return false
  const sharp = (t: string) => [...t].every((_, i) => { const x = size(m, t[(i + 1) % 3] + t[i] + t[(i + 2) % 3]); return x > 9 && x < 171 })
  if (!w.rows.every((r) => [...r].slice(1, -1).every((_, i) => { const [a, b, c] = [r[i], r[i + 1], r[i + 2]].map(at); return (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > 0 }))) return false
  if (!w.tris.every(sharp)) return false
  if (!w.quads.every((q) => { const p = [...q].map(at), t = p.map((_, i) => turn(p[i], p[(i + 1) % 4], p[(i + 2) % 4])); return (t.every((x) => x > 0) || t.every((x) => x < 0)) && [0, 1, 2, 3].every((i) => sharp(q[i] + q[(i + 1) % 4] + q[(i + 2) % 4])) })) return false
  return w.apart.every(([a, b, l, across]) => (turn(at(l[0]), at(l[1]), at(a)) * turn(at(l[0]), at(l[1]), at(b)) < 0) === across)
}
function start(w: World, r: () => number, more: number): number[] {
  const m = new Map<string, P>(), free = (): P => [r() * 6 - 3, r() * 6 - 3]
  for (const q of w.quads) if (![...q].some((c) => m.has(c))) { const at = r() * 6, way = r() < 0.5 ? 1 : -1; [...q].forEach((c, i) => { const a = at + way * (i + r() * 0.6 - 0.3) * 1.57, k = 1.5 + r() * 2.5; m.set(c, [Math.cos(a) * k, Math.sin(a) * k]) }) }
  for (const c of w.names) if (!m.has(c) && !w.rows.some((x) => x.slice(1, -1).includes(c))) m.set(c, free())
  for (const row of w.rows) { const ends = [row[0], row.at(-1)!].map((c) => { if (!m.has(c)) m.set(c, free()); return m.get(c)! }), ts = [...row.slice(1, -1)].map(() => 0.12 + r() * 0.76).sort(); [...row.slice(1, -1)].forEach((c, i) => { if (!m.has(c)) m.set(c, [0, 1].map((k) => ends[0][k] + (ends[1][k] - ends[0][k]) * ts[i]) as unknown as P) }) }
  return [...w.names.flatMap((c) => [...m.get(c)!]), ...Array.from({ length: more }, () => 2 + r() * 12)]
}
const FOUND = new Map<string, Model[]>()
/** Places that fit everything said, from different starts. x's value, if there is one, is the place "x". */
export function models(w: World, facts: readonly Fact[], x: readonly [string, string][] = [], want = 7): Model[] {
  const key = JSON.stringify([w, facts.map((f) => (f.t === 'lin' ? [...f.l] : f)), x, want]), had = FOUND.get(key)
  if (had) return had
  const r = stream(12345), out: Model[] = [], n = w.names.length, more = x.length ? 1 : 0
  const open = (v: readonly number[]): Model => new Map([...w.names.map((c, i): [string, P] => [c, [v[2 * i], v[2 * i + 1]]]), ...(more ? [['x', [v[2 * n], 0]] as [string, P]] : [])])
  const ex = x.map(([on, label]) => { const m = /^(\d*)x(?: ([+−]) (\d+))?°?$/.exec(label)!; return [term(w, on)[0], Number(m[1] || 1), m[3] ? Number(m[3]) * (m[2] === '+' ? 1 : -1) : 0] as const })
  const off = (v: readonly number[]): number[] => { const m = open(v); return [...facts.flatMap((f) => misses(m, f)), ...w.rows.flatMap((row) => [...row].slice(2).map((c) => { const [a, b, p] = [row[0], row[1], c].map((k) => m.get(k)!); return turn(a, b, p) / (dist(a, b) * dist(a, p)) })), ...ex.map(([k, a, b]) => worth(m, k) - a * v[2 * n] - b)] }
  for (let tries = 0; tries < 900 && out.length < want; tries++) {
    const v = descend(off, start(w, r, more))
    if (v && fits(open(v), w)) out.push(open(v))
  }
  if (out.length < 3) throw new Error(`${out.length} figures fit ${key.slice(0, 300)}`)
  if (FOUND.size > 400) FOUND.clear()
  FOUND.set(key, out)
  return out
}
/** Steps toward every miss being 0, in smaller steps whenever one doesn't help (Levenberg and Marquardt's way). */
function descend(off: (v: readonly number[]) => number[], v0: number[]): number[] | null {
  let v = v0, e = off(v), cost = e.reduce((s, x) => s + x * x, 0), damp = 1e-2
  for (let k = 0; k < 80 && cost > 1e-22; k++) {
    const n = v.length, rows = v.map((_, i) => { const u = [...v]; u[i] += 1e-6; return off(u).map((y, j) => (y - e[j]) / 1e-6) })
    let moved = false
    for (let t = 0; t < 8 && !moved; t++) {
      const a = rows.map((p, i) => [...rows.map((q, j) => p.reduce((s, y, l) => s + y * q[l], 0) + (i === j ? damp : 0)), -p.reduce((s, y, l) => s + y * e[l], 0)])
      for (let i = 0; i < n; i++) { let b = i; for (let j = i; j < n; j++) if (Math.abs(a[j][i]) > Math.abs(a[b][i])) b = j; [a[i], a[b]] = [a[b], a[i]]; for (let j = i + 1; j < n; j++) { const q = a[j][i] / a[i][i]; if (q) for (let l = i; l <= n; l++) a[j][l] -= q * a[i][l] } }
      const d = Array<number>(n).fill(0)
      for (let i = n - 1; i >= 0; i--) d[i] = (a[i][n] - a[i].slice(i + 1, n).reduce((s, y, l) => s + y * d[i + 1 + l], 0)) / a[i][i]
      const u = v.map((y, i) => y + d[i]), f = off(u), c = f.reduce((s, y) => s + y * y, 0)
      if (c < cost) { v = u; e = f; cost = c; damp = Math.max(damp / 8, 1e-12); moved = true } else damp *= 6
    }
    if (!moved) break
  }
  return cost < 1e-16 ? v : null
}
/** Whether something is so in every figure that fits. */
export const forced = (w: World, facts: readonly Fact[], claim: readonly Fact[]): boolean => models(w, facts).every((m) => holds(m, claim))

// ---------- rules ----------

/** Whether a sum follows from others by adding and multiplying. */
function spanned(goal: Lin, from: readonly Lin[]): boolean {
  const keys = [...new Set([goal, ...from].flatMap((l) => [...l.keys()]))], rows = from.map((l) => keys.map((k) => l.get(k) ?? 0)), g = keys.map((k) => goal.get(k) ?? 0)
  let r = 0
  for (let c = 0; c < keys.length && r < rows.length; c++) {
    const p = rows.findIndex((x, i) => i >= r && Math.abs(x[c]) > 1e-9)
    if (p < 0) continue
    [rows[r], rows[p]] = [rows[p], rows[r]]
    for (const x of [...rows.filter((_, i) => i !== r), g]) { const q = x[c] / rows[r][c]; if (Math.abs(q) > 1e-12) for (let k = 0; k < keys.length; k++) x[k] -= q * rows[r][k] }
    r++
  }
  return g.every((x) => Math.abs(x) < 1e-9)
}

/** Everything a rule may look at: the lines above, and the figure. `free` lets shared parts and straight lines count without a line of their own. */
export interface Known { w: World; facts: readonly Fact[]; free?: boolean; at: readonly Model[] }
const TRI = [[0, 1, 2], [1, 2, 0], [2, 0, 1]] as const
function tools({ w, facts, free, at }: Known) {
  const perps = facts.flatMap((f): Lin[] => { if (f.t !== 'perp') return []; const [a, b] = [lined(w, f.a), lined(w, f.b)], x = a.find((c) => b.includes(c)); return x ? a.filter((c) => c !== x).flatMap((p) => b.filter((c) => c !== x).map((q) => plus([[ang(w, p + x + q), 1], ['', -90]]))) : [] })
  const said = facts.flatMap((f) => (f.t === 'lin' ? [f.l] : [])), refl = new Set(facts.flatMap((f) => (f.t === 'lin' && f.same ? [f.same] : [])))
  // Parts of a row add up. Angles side by side do where every model shows the middle ray inside.
  const parts = w.rows.flatMap((r) => [...r].flatMap((a, i) => [...r].slice(i + 1).flatMap((b, j) => [...r].slice(i + j + 2).map((c) => plus([[seg(a + b), 1], [seg(b + c), 1], [seg(a + c), -1]])))))
  const sums = (): Lin[] => w.names.flatMap((v) => pairs(w.names.filter((c) => c !== v)).flatMap(([p, q]) => w.names.filter((c) => ![v, p, q].includes(c)).flatMap((i): Lin[] => {
    if (!at.every((m) => Math.abs(size(m, p + v + i) + size(m, i + v + q) - size(m, p + v + q)) < 1e-4)) return []
    const k = ang(w, p + v + q), [a, b] = [ang(w, p + v + i), ang(w, i + v + q)]
    return a === 'straight' || b === 'straight' || a === k || b === k ? [] : [plus([[a, 1], [b, 1], k === 'straight' ? ['', -180] : [k, -1]])]
  })))
  const base = free ? [...said, ...perps, ...parts, ...sums()] : said
  const eq = (a: string, b: string): boolean => (a === b ? free === true || refl.has(a) : spanned(plus([[a, 1], [b, -1]]), base)), is90 = (a: string): boolean => spanned(plus([[a, 1], ['', -90]]), [...base, ...perps])
  const side = (l: string, a: string, b: string, across: boolean): boolean => at.every((m) => { const [p, q, x, y] = [l[0], l[1], a, b].map((c) => m.get(c)!); return turn(p, q, x) * turn(p, q, y) < 0 === across })
  const par = (a: string, b: string): boolean => facts.some((f) => (f.t === 'par' && ((sameLine(w, f.a, a) && sameLine(w, f.b, b)) || (sameLine(w, f.a, b) && sameLine(w, f.b, a)))))
  return { perps, said, parts, sums, base, eq, is90, side, par }
}
type Rule = (k: Known, goal: Fact) => boolean
const two = (g: Fact): [string, string] | null => { if (g.t !== 'lin') return null; if (g.same) return [g.same, g.same]; const e = [...g.l]; return e.length === 2 && e[0][0] && e[1][0] && e[0][1] === -e[1][1] ? [e[0][0], e[1][0]] : null }
const isAng = (k: string): boolean => k[0] === 'a'
/** A congruence rule: which pairs of parts are known, by corner and by the side across from it. */
const tri = (ok: (s: (i: number) => boolean, a: (i: number) => boolean, sq: (i: number) => boolean) => boolean): Rule => (k, g) => {
  if (g.t !== 'cong') return false
  const { eq, is90 } = tools(k), of = (t: string, i: number) => [t[(i + 1) % 3] + t[(i + 2) % 3], t[(i + 1) % 3] + t[i] + t[(i + 2) % 3]]
  return ok((i) => eq(seg(of(g.one, i)[0]), seg(of(g.two, i)[0])), (i) => eq(ang(k.w, of(g.one, i)[1]), ang(k.w, of(g.two, i)[1])), (i) => is90(ang(k.w, of(g.one, i)[1])) && is90(ang(k.w, of(g.two, i)[1])))
}
/** Angles made where one line crosses two others: at p with a, and at q with b, all their names tried. */
function crossed(k: Known, test: (p: string, a: string, q: string, b: string) => boolean): boolean {
  const n = k.w.names
  return n.some((p) => n.some((q) => q !== p && n.some((a) => a !== p && a !== q && !sameLine(k.w, p + q, a + p) && n.some((b) => b !== p && b !== q && !sameLine(k.w, p + q, b + q) && test(p, a, q, b)))))
}
const quadOf = (k: Known, kinds: readonly string[]): string[] => k.facts.flatMap((f) => (f.t === 'quad' && kinds.includes(f.is) ? [f.of] : []))
const SQUARISH = ['rectangle', 'square'], EVEN = ['rhombus', 'square'], LEANING = ['parallelogram', ...SQUARISH, ...EVEN]
const facing = (q: string): [string, string][] => [[q[0] + q[1], q[2] + q[3]], [q[1] + q[2], q[3] + q[0]]]
const linear = (more: (t: ReturnType<typeof tools>) => readonly Lin[]): Rule => (k, g) => { if (g.t !== 'lin' || g.same) return false; const t = tools(k); return spanned(g.l, more(t)) }
const pairSides: Rule = (k, g) => { const t = two(g); return !!t && quadOf(k, LEANING).some((q) => facing(q).some(([a, b]) => t.includes(seg(a)) && t.includes(seg(b)))) }

export const RULES: Readonly<Record<string, Rule>> = {
  'shared side': (_, g) => g.t === 'lin' && !!g.same && g.same[0] === 's',
  'shared angle': (_, g) => g.t === 'lin' && !!g.same && isAng(g.same),
  SSS: tri((s) => [0, 1, 2].every(s)), SAS: tri((s, a) => TRI.some(([i, j, l]) => a(i) && s(j) && s(l))), ASA: tri((s, a) => TRI.some(([i, j, l]) => s(i) && a(j) && a(l))),
  AAS: tri((s, a) => TRI.some(([i, j, l]) => (a(i) && s(i) && (a(j) || a(l))))), HL: tri((s, _, sq) => TRI.some(([i, j, l]) => sq(i) && s(i) && (s(j) || s(l)))), AAA: () => false,
  CPCTC: (k, g) => { const t = two(g); return !!t && k.facts.some((f) => f.t === 'cong' && TRI.some(([i, j, l]) => { const p = (x: string) => [seg(x[j] + x[l]), ang(k.w, x[j] + x[i] + x[l])], [a, b] = [p(f.one), p(f.two)]; return [0, 1].some((n) => (a[n] === t[0] && b[n] === t[1]) || (a[n] === t[1] && b[n] === t[0])) })) },
  'vertical angles': (k, g) => { const t = two(g), n = k.w.names; return !!t && t[0] !== t[1] && n.some((v) => n.some((a) => n.some((b) => a !== v && b !== v && a !== b && ang(k.w, a + v + b) === t[0] && n.some((c) => c !== v && opposite(k.w, v, a, c) && n.some((d) => d !== v && opposite(k.w, v, b, d) && ang(k.w, c + v + d) === t[1]))))) },
  'angles across from equal sides': (k, g) => { const t = two(g), n = k.w.names; return !!t && t[0] !== t[1] && n.some((a) => pairs(n.filter((x) => x !== a)).some(([b, c]) => !sameLine(k.w, a + b, a + c) && [ang(k.w, a + b + c), ang(k.w, a + c + b)].sort().join() === [...t].sort().join() && tools(k).eq(seg(a + b), seg(a + c)))) },
  'sides across from equal angles': (k, g) => { const t = two(g), n = k.w.names; return !!t && t[0] !== t[1] && n.some((a) => pairs(n.filter((x) => x !== a)).some(([b, c]) => !sameLine(k.w, a + b, a + c) && [seg(a + b), seg(a + c)].sort().join() === [...t].sort().join() && tools(k).eq(ang(k.w, a + b + c), ang(k.w, a + c + b)))) },
  'definition of a midpoint': (k, g) => k.facts.some((f) => { if (f.t !== 'mid' || g.t !== 'lin') return false; const [a, b] = [seg(f.m + f.ab[0]), seg(f.m + f.ab[1])], w = seg(f.ab); return [[[a, 1], [b, -1]], [[a, 2], [w, -1]], [[b, 2], [w, -1]]].some((l) => spanned(g.l, [plus(l as [string, number][])]) && g.l.size > 0) }) || (g.t === 'mid' && k.w.rows.some((r) => r.includes(g.m) && [...g.ab].every((c) => r.includes(c))) && tools(k).eq(seg(g.m + g.ab[0]), seg(g.m + g.ab[1]))),
  'definition of a bisector': (k, g) => { const halves = (ray: string, on: string) => [on[0] + on[1] + ray.replace(on[1], ''), ray.replace(on[1], '') + on[1] + on[2]].map((x) => ang(k.w, x)), t = two(g); return g.t === 'bis' ? tools(k).eq(...(halves(g.ray, g.on) as [string, string])) : !!t && k.facts.some((f) => f.t === 'bis' && halves(f.ray, f.on).sort().join() === [...t].sort().join()) },
  'definition of perpendicular': (k, g) => { const t = tools(k); if (g.t === 'perp') { const [a, b] = [lined(k.w, g.a), lined(k.w, g.b)], x = a.find((c) => b.includes(c)); return !!x && a.some((p) => p !== x && b.some((q) => q !== x && spanned(plus([[ang(k.w, p + x + q), 1], ['', -90]]), t.said))) } return g.t === 'lin' && g.l.size === 2 && t.perps.some((l) => spanned(g.l, [l])) },
  'both are right angles': (k, g) => { const t = two(g); return !!t && t[0] !== t[1] && t.every((a) => isAng(a) && tools(k).is90(a)) },
  'they make a straight line': (k, g) => { if (g.t !== 'lin' || Math.abs(g.l.get('') ?? 0) !== 180) return false; const v = new Set([...g.l.keys()].filter(Boolean).map((x) => x[4])); return v.size === 1 && spanned(g.l, tools(k).sums()) },
  'angles of a triangle': (k, g) => g.t === 'lin' && pairs(k.w.names).some(([a, b]) => k.w.names.some((c) => c > b && !sameLine(k.w, a + b, a + c) && spanned(g.l, [plus([[ang(k.w, a + b + c), 1], [ang(k.w, b + c + a), 1], [ang(k.w, c + a + b), 1], ['', -180]])]) && g.l.size === 4)),
  'alternate angles between parallels': (k, g) => { const t = two(g); if (!t || !isAng(t[0])) return false; const u = tools(k); return crossed(k, (p, a, q, b) => ang(k.w, a + p + q) === t[0] && ang(k.w, b + q + p) === t[1] && u.par(p + a, q + b) && u.side(p + q, a, b, true)) },
  'equal alternate angles': (k, g) => { if (g.t !== 'par') return false; const u = tools(k); return crossed(k, (p, a, q, b) => sameLine(k.w, g.a, p + a) && sameLine(k.w, g.b, q + b) && u.side(p + q, a, b, true) && u.eq(ang(k.w, a + p + q), ang(k.w, b + q + p))) },
  'corresponding angles between parallels': (k, g) => { const t = two(g); if (!t || !isAng(t[0])) return false; const u = tools(k); return crossed(k, (p, a, q, b) => u.par(p + a, q + b) && u.side(p + q, a, b, false) && beyond(k.w, p, q).some((z) => [ang(k.w, a + p + q), ang(k.w, b + q + z)].sort().join() === [...t].sort().join())) },
  'equal corresponding angles': (k, g) => { if (g.t !== 'par') return false; const u = tools(k); return crossed(k, (p, a, q, b) => [[g.a, g.b], [g.b, g.a]].some(([x, y]) => sameLine(k.w, x, p + a) && sameLine(k.w, y, q + b)) && u.side(p + q, a, b, false) && beyond(k.w, p, q).some((z) => u.eq(ang(k.w, a + p + q), ang(k.w, b + q + z)))) },
  'same-side angles between parallels': (k, g) => { if (g.t !== 'lin') return false; const u = tools(k), ps = quadOf(k, LEANING).flatMap(facing), par = (a: string, b: string) => u.par(a, b) || ps.some(([x, y]) => (sameLine(k.w, x, a) && sameLine(k.w, y, b)) || (sameLine(k.w, x, b) && sameLine(k.w, y, a))); return crossed(k, (p, a, q, b) => par(p + a, q + b) && u.side(p + q, a, b, false) && g.l.size === 3 && spanned(g.l, [plus([[ang(k.w, a + p + q), 1], [ang(k.w, b + q + p), 1], ['', -180]])])) },
  'definition of a parallelogram': (k, g) => (g.t === 'par' ? quadOf(k, LEANING).some((q) => facing(q).some(([a, b]) => (sameLine(k.w, g.a, a) && sameLine(k.w, g.b, b)) || (sameLine(k.w, g.a, b) && sameLine(k.w, g.b, a)))) : g.t === 'quad' && g.is === 'parallelogram' && facing(g.of).every(([a, b]) => tools(k).par(a, b))),
  'opposite sides of a parallelogram': pairSides,
  'opposite sides of a rectangle': (k, g) => quadOf(k, SQUARISH).length > 0 && pairSides(k, g),
  'definition of a rectangle': (k, g) => g.t === 'lin' && g.l.size === 2 && quadOf(k, SQUARISH).some((q) => [0, 1, 2, 3].some((i) => spanned(g.l, [plus([[ang(k.w, q[i] + q[(i + 1) % 4] + q[(i + 2) % 4]), 1], ['', -90]])]))),
  'definition of a rhombus': (k, g) => { const t = two(g); return !!t && t[0] !== t[1] && quadOf(k, EVEN).some((q) => { const s = facing(q).flat().map(seg); return t.every((x) => s.includes(x)) }) },
  'a parallelogram’s diagonals halve each other': (k, g) => { const t = two(g); return !!t && quadOf(k, LEANING).some((q) => k.w.names.some((e) => [[q[0], q[2]], [q[1], q[3]]].every(([a, b]) => opposite(k.w, e, a, b)) && [[q[0], q[2]], [q[1], q[3]]].some(([a, b]) => [seg(a + e), seg(b + e)].sort().join() === [...t].sort().join()))) },
  'one pair of sides is equal and parallel': (k, g) => g.t === 'quad' && g.is === 'parallelogram' && facing(g.of).some(([a, b]) => tools(k).par(a, b) && tools(k).eq(seg(a), seg(b))),
  'a parallelogram with a right angle': (k, g) => g.t === 'quad' && g.is === 'rectangle' && quadOf(k, LEANING).includes(g.of) && [0, 1, 2, 3].some((i) => tools(k).is90(ang(k.w, g.of[i] + g.of[(i + 1) % 4] + g.of[(i + 2) % 4]))),
  'they lie along parallel lines': (k, g) => g.t === 'par' && tools(k).par(g.a, g.b),
  // The goal's own angle, another equal to it, and the two of them at 180°, each in a line of its own.
  'two equal angles that make 180°': (k, g) => { if (g.t !== 'lin' || g.l.size !== 2 || !spanned(g.l, [plus([[[...g.l.keys()].find(Boolean) ?? '', 1], ['', -90]])])) return false; const t = tools(k), a = [...g.l.keys()].find(Boolean)!; return isAng(a) && t.said.some((l) => { const b = [...l.keys()].find((x) => x && x !== a); return !!b && isAng(b) && t.said.some((x) => equalLin(x, plus([[a, 1], [b, -1]]))) && t.said.some((x) => equalLin(x, plus([[a, 1], [b, 1], ['', -180]]))) }) },
  substitution: linear((t) => t.base), subtraction: linear((t) => t.base), addition: linear((t) => t.base), 'the parts make the whole': linear((t) => [...t.base, ...t.parts]),
}
/** Places past q on the line from p. */
const beyond = (w: World, p: string, q: string): string[] => w.rows.filter((r) => r.includes(p) && r.includes(q)).flatMap((r) => { const [i, j] = [r.indexOf(p), r.indexOf(q)]; return [...r].filter((_, k) => (j > i ? k > j : k < j)) })
const equalLin = (a: Lin, b: Lin): boolean => a.size === b.size && a.size > 0 && spanned(a, [b])
export const already = (w: World, fs: readonly Fact[], g: Fact): boolean => fs.some((f) => (f.t === 'lin' && g.t === 'lin' ? (f.same !== undefined && f.same === g.same) || equalLin(f.l, g.l) : f.t === g.t && (f.t === 'par' || f.t === 'perp') && (g.t === 'par' || g.t === 'perp') ? (sameLine(w, f.a, g.a) && sameLine(w, f.b, g.b)) || (sameLine(w, f.a, g.b) && sameLine(w, f.b, g.a)) : f.t === g.t && f.t !== 'lin' && JSON.stringify(f) === JSON.stringify(g)))
/** Whether a reason, read as a rule, gives a line. "given" has to be in what was given. */
export function follows(k: Known, reason: string, goals: readonly Fact[], given: readonly Fact[]): boolean {
  if (reason === 'given') return goals.length > 0 && goals.every((g) => already(k.w, given, g))
  const rule = RULES[reason]
  if (!rule) throw new Error(`no rule called "${reason}"`)
  return goals.length > 0 && goals.every((g) => rule(k, g))
}
/** Every reason that gives a line in one step. */
export const reasonsFor = (k: Known, goals: readonly Fact[], given: readonly Fact[]): string[] => ['given', ...Object.keys(RULES)].filter((r) => follows(k, r, goals, given))
export { ABC, ang, seg, size, dist, worth, pairs }
