// The math and the notes made for mixed sets, worked out again from what's
// printed: by counting, by trying numbers, or by following the story a step at
// a time. Test code: it shares nothing with the makers.

import { wordsOf } from '../../../diagram/say.ts'
import { value } from '../check.ts'
import { TOP_CHECKS } from './check-top.ts'
import type { Body } from './kit.ts'

/** What a checker gets: the words on the screen, the table, what's said of the picture, and the choices. */
export interface Seen { all: string; rows: readonly (readonly string[])[]; picture: string; options: readonly string[] }
export const seen = (q: Pick<Body, 'text' | 'rows' | 'code' | 'chart' | 'ask' | 'options'>): Seen => ({
  all: [...(q.text ?? []), ...(q.code ?? []), q.ask].join('\n').replace(/`/g, ''), rows: q.rows ?? [], picture: q.chart ? wordsOf({ diagram: q.chart }) : '', options: (q.options ?? []).map((o) => o.text),
})
/** The number, or the text of the one choice that will do. */
export type Check = (q: Seen) => number | string

const N = (s: string): number => Number(s.replace(/[$,%]/g, '').replace('−', '-'))
const says = (s: string, re: RegExp): string[] => { const m = re.exec(s); if (!m) throw new Error(`no ${re} in ${s}`); return m.slice(1) }
const one = (q: Seen, ok: (o: string) => boolean): string => { const all = q.options.filter((o) => ok(o.replace(/`/g, ''))); if (all.length !== 1) throw new Error(`${all.length} choices fit: ${all.join(' / ')}`); return all[0] }
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
/** "x^2" as value() reads it, at these letters. */
const at = (s: string, letters: Readonly<Record<string, number>>): number => value(s.replace(/\^2/g, '²').replace(/([a-z])\^3/g, '$1²$1'), letters)
const holds = (s: string, letters: Readonly<Record<string, number>>): boolean => { const [, l, sign, r] = /^(.+) ([<>≤≥]) (.+)$/.exec(s)!, a = at(l, letters), b = at(r, letters); return sign === '<' ? a < b - 1e-9 : sign === '>' ? a > b + 1e-9 : sign === '≤' ? a <= b + 1e-9 : a >= b - 1e-9 }
const point = (s: string): { x: number; y: number } => { const [x, y] = says(s, /^\((.+), (.+)\)$/).map(N); return { x, y } }
/** Where a straight thing is 0: it's enough to look at two places. */
const zeroOf = (f: (x: number) => number): number => { const a = f(0), b = f(1); if (!near(f(5), a + 5 * (b - a))) throw new Error('not straight'); return a / (a - b) }

const atMost: Check = ({ all }) => {
  const nums = [...all.matchAll(/\d[\d,]*/g)].map((m) => N(m[0])), [most, once, each] = nums
  let n = 0, sum = once
  if (/the most/.test(all)) { while (sum + each <= most) { sum += each; n++ } return n }
  while (sum < most) { sum += each; n++ } return n
}
const inWords: Check = (q) => {
  const [once, each, aim] = [...q.all.matchAll(/\$(\d+)/g)].map((m) => N(m[1])), least = /at least|or more/.test(q.all.split('\n')[0])
  const edge = (aim - once) / each, places = [...Array(40).keys(), edge, edge + 0.01, edge - 0.01]
  return one(q, (o) => places.every((x) => holds(o, { x }) === (near(once + each * x, aim) || (once + each * x > aim) === least)))
}
const inBoth: Check = (q) => { const [f, g] = q.all.split('\n'); return one(q, (o) => holds(f, { ...point(o) }) && holds(g, { ...point(o) })) }
const crossing: Check = ({ all }) => { const [a, b, c, d] = says(all, /\((\S+), (\S+)\) and \((\S+), (\S+)\)/).map(N); return a + (0 - b) * (c - a) / (d - b) }
const square: Check = ({ all }) => {
  const [l, r] = says(all, /Line p is (.+?) = (\d+)\./), y = (x: number) => zeroOf((y) => at(l, { x, y }) - N(r)), run = 1, rise = y(1) - y(0)
  // A quarter turn takes (run, rise) to (−rise, run).
  return run / -rise
}
const sameLine: Check = ({ all }) => {
  const [f, g] = all.split('\n').map((l) => l.split(' = ')), y = (x: number) => zeroOf((v) => at(f[0], { x, y: v }) - N(f[1])), ks = [3, 7, -11].map((x) => zeroOf((k) => at(g[0], { x, y: y(x), k }) - N(g[1])))
  if (!ks.every((k) => near(k, ks[0]))) throw new Error(`no one k: ${ks}`); return ks[0]
}
/** They touch where the gap between them is smallest, and the line is lifted till that gap is 0. */
const touches: Check = ({ all }) => {
  const [c, l] = all.split('\n').map((x) => x.replace('y = ', '')), gap = (x: number) => at(c, { x }) - at(l, { x, k: 0 })
  let lo = -50, hi = 50; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (gap(a) < gap(b)) hi = b; else lo = a }
  return gap(lo)
}
/** "80(1.2)^(t/5)", or with a plus. */
const grown = (s: string, t: number): number => { const m = /^(\d+)\((.+?)\)\^(.+)$/.exec(s); return m ? N(m[1]) * Number(m[2]) ** at(m[3], { t }) : at(s, { t }) }
const everyFew: Check = (q) => {
  const [start] = says(q.all, /starts with ([\d,]+)/).map(N), [k] = says(q.all, /Every (\d+)/).map(N), m = /triples/.test(q.all) ? 3 : N(says(q.all, /is multiplied by ([\d.]+?)\.\s/)[0])
  let now = start; const after = [now]; for (let i = 0; i < 4; i++) after.push(now *= m)
  return one(q, (o) => after.every((v, i) => near(grown(o, i * k), v)))
}
const moved: Check = (q) => { const [low, inside, plus] = says(q.all, /lowest point at (\(.+?\))\.[^]*y = f\((.+?)\) (.+?)\?/), p = point(low); return one(q, (o) => near(at(inside, { x: point(o).x }), p.x) && near(point(o).y - p.y, N(plus.replace(' ', '').replace('+', '')))) }
const highest: Check = ({ all }) => { const f = all.split('\n')[0].replace('y = ', ''); let best = -Infinity; for (let x = -40; x <= 40; x++) best = Math.max(best, at(f, { x: x / 2 })); return best }
const twoRows: Check = ({ rows, all }) => { const [[x0, y0], [x1, y1]] = rows.slice(1).map((r) => r.map(N)), [to] = says(all, /What’s f\((\d+)\)/).map(N); return Math.exp(Math.log(y0) + (to - x0) * (Math.log(y1) - Math.log(y0)) / (x1 - x0)) }

const squares = (picture: string): { across: number; up: number; dots: [number, number][] } => {
  const [across, up] = says(picture, /Each square is ([\d,.]+) across and ([\d,.]+) up/).map(N), dots = says(picture, /counted in squares: (.+?)\./)[0].split('; ').map((d) => says(d, /(\d+) across and (\d+) up/).map(N) as [number, number])
  return { across, up, dots }
}
const perOne: Check = ({ picture }) => { const { across, up } = squares(picture), [a, b, c, d] = says(picture, /goes through (\d+) across and (\d+) up, and (\d+) across and (\d+) up/).map(N); return ((d - b) * up) / ((c - a) * across) }
/** The one whose squared misses come to the least, and by a long way. */
const bestLine: Check = (q) => {
  const { across, up, dots } = squares(q.picture), off = (o: string) => dots.reduce((t, [x, y]) => t + ((y * up - at(o.replace(/`|y = /g, ''), { x: x * across })) / up) ** 2, 0)
  const by = [...q.options].sort((a, b) => off(a) - off(b)); if (off(by[1]) < 2.5 * off(by[0])) throw new Error(`too close: ${by.map((o) => `${o} ${off(o).toFixed(1)}`).join(', ')}`); return by[0]
}
const chain: Check = (q) => {
  let stand = 100
  for (const line of [...q.all.matchAll(/has (\d+)% (more|fewer) seats/g)].reverse()) { const part = stand * Number(line[1]) / 100; stand = line[2] === 'more' ? stand + part : stand - part }
  return q.options.length ? one(q, (o) => near(N(o), stand)) : stand
}

/** Up to the right, the corners above on the right and below on the left are the narrow ones. It's drawn to look so. */
const NARROW: Readonly<Record<string, boolean>> = { 'above right': true, 'below left': true, 'above left': false, 'below right': false }
const theAngle: Check = ({ picture, all }) => {
  const rises = /rises to the right/.test(picture), marks = [...picture.matchAll(/the angle ((?:above|below) (?:left|right)) is ([^.]+)\./g)].map((m) => ({ narrow: NARROW[m[1]] === rises, says: m[2] })), [asked] = says(all, /marked (.+)\?/)
  const fits: number[] = []
  for (let x = 1; x < 180; x++) for (let narrow = 1; narrow < 90; narrow++) if (marks.every((m) => at(m.says, { x }) === (m.narrow ? narrow : 180 - narrow))) fits.push(at(asked, { x }))
  if (fits.length !== 1) throw new Error(`${fits.length} angles fit`); return fits[0]
}
const TIMES: Readonly<Record<string, number>> = { half: 1 / 2, 'a third': 1 / 3, twice: 2, '3 times': 3, '5 times': 5, '1.5 times': 1.5 }
const stretched: Check = ({ all }) => { const [r, h] = says(all, /has (.+?) the radius, and (.+?) the height/).map((s) => TIMES[s]), can = (r: number, h: number) => Math.PI * r * r * h; return can(4 * r, 7 * h) / can(4, 7) }

// ---------- the hardest ----------

/** Where something that only goes one way crosses 0. */
const bisect = (f: (x: number) => number, lo: number, hi: number): number => { const up = f(hi) > f(lo); if (f(lo) * f(hi) > 0) throw new Error(`no 0 from ${lo} to ${hi}`); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) > 0 === up) hi = m; else lo = m } return (lo + hi) / 2 }
/** The least of something with one low place. */
const least = (f: (x: number) => number, lo = -200, hi = 200): number => { for (let i = 0; i < 90; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a } return f((lo + hi) / 2) }
/** The same for a curve of the second degree, from three places on it, with a fourth to make sure. */
const dip = (f: (x: number) => number): number => { const [l, m, r] = [f(-1), f(0), f(1)], a = (l + r) / 2 - m, b = (r - l) / 2; if (a <= 0 || !near(f(5), 25 * a + 5 * b + m)) throw new Error('not such a curve'); return m - b * b / 4 / a }
const sides = (eq: string): [string, string] => { const [l, r] = eq.split(' = '); return [l, r] }

/** Both letters found, by putting one in terms of the other. */
const swapped: Check = ({ all }) => {
  const [f, g] = all.split('\n').map(sides), [x, y] = says(all, /system is \((\S+), (\S+)\)/).map(N)
  const aAt = (b: number) => zeroOf((a) => at(f[0], { a, b, x, y }) - N(f[1])), b = zeroOf((b) => at(g[0], { a: aAt(b), b, x, y }) - N(g[1])); return aAt(b) + b
}
/** The line through two places that are given: f(x0), and one step on. */
const stride: Check = ({ all }) => { const [k, d] = says(all, /f\(x \+ (\d+)\) − f\(x\) = (\S+) for/).map(N), [x0, y0] = says(all, /\nf\((\d+)\) = (\S+)/).map(N), [to] = says(all, /What’s f\((\d+)\)/).map(N); let [a, fa] = [x0, y0]; while (a + k <= to) { a += k; fa += d } return fa * (1 - (to - a) / k) + (fa + d) * ((to - a) / k) }
const closedIn: Check = ({ all }) => {
  const [rule, area] = says(all, /line y = (.+?) meets the x-axis to the right of 0, .+ two axes form a triangle with an area of (\d+)/), size = (m: number) => { const down = zeroOf((x) => at(rule, { m, x })), up = at(rule, { m, x: 0 }); return down * up / 2 }
  return -1 / bisect((flat) => size(-1 / flat) - N(area), 1e-4, 1e4)
}
const peak: Check = ({ all }) => { const [f, g] = all.split('\n').map((l) => l.replace('y ≤ ', '')); return -least((x) => -Math.min(at(f, { x }), at(g, { x }))) }
/** The k above 0 that lifts the lowest place of the curve to 0. */
const twiceK: Check = ({ all }) => { const [l] = sides(all.split('\n')[0]), low = (k: number) => dip((x) => at(l, { x, k })), found: number[] = []; for (let k = 1; k <= 80; k++) if (Math.abs(low(k)) < 1e-6) found.push(k); if (found.length !== 1) throw new Error(`${found.length} k`); return found[0] }
const misses: Check = ({ all }) => { const [c, l] = all.split('\n').map((x) => x.replace('y = ', '')), low = (k: number) => dip((x) => at(c, { x }) - at(l, { x, k })); for (let k = 200; k > -400; k--) if (low(k) > 1e-6) return k; throw new Error('none') }
/** Every number that does it, tried one at a time, roots and all. */
const solves = (all: string): number[] => { const [under, r] = says(all, /√\((.+)\) = (.+)\n/), found: number[] = []; for (let x = -200; x <= 200; x++) { const v = at(under, { x }); if (v >= 0 && near(Math.sqrt(v), at(r, { x }))) found.push(x) } return found }
const falseRoot: Check = ({ all }) => { const x = solves(all); if (x.length !== 1) throw new Error(`${x.length} solutions`); return x[0] }
const falseRootPick: Check = (q) => { const x = solves(q.all); return one(q, (o) => { const named = [...o.matchAll(/−?\d+/g)].map((m) => N(m[0])); return /^Neither/.test(o) ? !x.length : named.length === x.length && named.every((v) => x.includes(v)) }) }
const aFactor: Check = ({ all }) => { const [factor, p] = says(all, /^(.+) is a factor of (.+), and k is a constant\.\n/), x = zeroOf((x) => at(factor, { x })); return zeroOf((k) => at(p, { x, k })) }
const SMALL: Readonly<Record<string, number>> = { months: 12, days: 7, hours: 24, minutes: 60 }
const oneStep: Check = ({ all }) => { const rule = says(all, /(\d+\([\d.]+\)\^\(.+?\)) /)[0], [small, p] = says(all, /How many (\w+) does it take for .+ to grow by (\d+)%/); return SMALL[small] * bisect((t) => grown(rule, t) / grown(rule, 0) - 1 - N(p) / 100, 0, 100) }
/** The curve through its two ends and its middle. */
const arch: Check = ({ all }) => { const [w, h, t] = [...all.matchAll(/\d+/g)].map((m) => N(m[0])), P = [[0, 0], [w / 2, h], [w, 0]]; return P.reduce((s, [x, y], i) => s + P.reduce((v, [z], j) => (i === j ? v : v * (t - z) / (x - z)), y), 0) }
const undo: Check = (q) => {
  let now = 100; for (const m of q.all.matchAll(/goes (up|down) by (\d+)%/g)) now += (m[1] === 'up' ? 1 : -1) * now * N(m[2]) / 100
  const [way] = says(q.all, /have to go (up|down) now/), p = bisect((p) => now + (way === 'up' ? 1 : -1) * now * p / 100 - 100, 0, 2000); return q.options.length ? one(q, (o) => near(N(o), p)) : p
}
const balance: Check = ({ all }) => { const [n1, a, b, m] = [...all.matchAll(/\d+/g)].map((x) => N(x[0])), found: number[] = []; for (let k = 1; k < 200; k++) if (near((n1 * a + k * b) / (n1 + k), m)) found.push(k); if (found.length !== 1) throw new Error(`${found.length} sizes`); return found[0] }
/** Ten thousand of them, counted. */
const turned: Check = (q) => { const [p, a, b] = [...q.all.matchAll(/(\d+)%/g)].map((m) => N(m[1])); let both = 0, any = 0; for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) if (j < (i < p ? a : b)) { any++; if (i < p) both++ } const v = both / any * 100; return q.options.length ? one(q, (o) => near(N(o), v)) : v }
const reach: Check = ({ all }) => {
  const [eq, most, letter] = says(all, /equation (.+)\.\nWhat’s the (greatest|least) value of ([xy])/), [l, r] = sides(eq), other = letter === 'x' ? 'y' : 'x', inside = (v: number) => dip((u) => at(l, { [letter]: v, [other]: u } as Record<string, number>)) - N(r)
  let mid = 0; for (let v = -40; v <= 40; v++) if (inside(v) < inside(mid)) mid = v
  return most === 'greatest' ? bisect(inside, mid, 300) : bisect(inside, -300, mid)
}
/** Set down on squared paper: A at the corner, B along the bottom, and C as high as the small area says. */
const partOf: Check = ({ all }) => {
  const [ad, db, small] = says(all, /AD is (\d+) and DB is (\d+)\. The area of triangle ADE is (\d+)/).map(N), E = [3, 2 * small / ad], B = [ad + db, 0], C = E.map((v) => v * (ad + db) / ad), lace = (P: number[][]) => Math.abs(P.reduce((t, [x, y], i) => { const [z, w] = P[(i + 1) % P.length]; return t + x * w - z * y }, 0)) / 2
  return /DBCE/.test(all) ? lace([[ad, 0], B, C, E]) : lace([[0, 0], B, C])
}
const tanArea: Check = ({ all }) => { const [area] = says(all, /area of ([\d,]+)/).map(N), [p, q] = says(all, /is (\d+)\/(\d+)\./).map(N), leg = bisect((x) => x * x * p / q / 2 - area, 0, 5000), up = leg * p / q, long = Math.hypot(leg, up); return /three sides together/.test(all) ? leg + up + long : long }
/** Added up in thin slivers, each a triangle as tall as the radius. */
const wedge: Check = ({ all }) => { const [r] = says(all, /radius of (\d+)/).map(N), [edge] = says(all, /edge is (\d*)π/).map((s) => (s ? N(s) : 1)); let k = 0; for (let i = 0; i < 1000; i++) k += edge / 1000 * r / 2; return k }

/** The choice that's this number, where there are choices. */
const picked = (f: Check): Check => (q) => { const v = f(q) as number; return one(q, (o) => near(at(o.replace(/°$/, '').replace(/,/g, ''), {}), v)) }

// ---------- notes ----------

/** Which row each goal is about, typed again. */
const ABOUT: readonly (readonly [RegExp, string])[] = [[/watered/, 'Watered'], [/beds/, 'Beds'], [/sound/, 'Sound'], [/film is longer/, 'Minutes'], [/get around/, 'Moves on'], [/heavier/, 'Pounds'], [/learn a song/, 'Learns songs'], [/bigger/, 'Singers'], [/surface/, 'Surface'], [/trail is longer/, 'Miles'], [/known for/, 'Known for'], [/serve/, 'Buyers a day']]
const rowFor = (q: Seen): readonly string[] => { const names = ABOUT.filter(([re]) => re.test(q.all)).map(([, n]) => n), row = q.rows.find((r) => names.includes(r[0])); if (!row) throw new Error(`no row for ${q.all}`); return row }
const has = (o: string, cell: string): boolean => new RegExp(`(?<![\\w])${cell}(?![\\w])`).test(o)
const NOTES: Readonly<Record<string, Check>> = {
  'notes-differ': (q) => { const [, a, b] = rowFor(q); return one(q, (o) => has(o, a) && has(o, b)) },
  'notes-share': (q) => one(q, (o) => /^Both /.test(o)),
  // Both numbers, and how many times one goes into the other: two of the choices have the numbers.
  'notes-how-much': (q) => { const [, a, b] = rowFor(q), [small, big] = [N(a), N(b)].sort((x, y) => x - y); if (q.options.filter((o) => has(o, a) && has(o, b)).length < 2) throw new Error('only one choice has both numbers'); return one(q, (o) => has(o, a) && has(o, b) && (/ (twice|three times|four times) /.exec(o)?.[1] ?? '') === { 2: 'twice', 3: 'three times', 4: 'four times' }[big / small]) },
  'notes-halves': (q) => { const [, a, b] = rowFor(q); return one(q, (o) => /^Both /.test(o) && has(o, a) && has(o, b)) },
}
/** What a sentence says that the table doesn't: a number or a cell put with the wrong one of the two. */
export function untrue(q: Seen): string[] {
  const [, a, b] = q.rows[0].map((h) => h.toLowerCase()), off: string[] = []
  for (const o of q.options) {
    const said = [...o.toLowerCase().matchAll(new RegExp(`the (${a}|${b})`, 'g'))]
    for (const row of q.rows.slice(1)) for (const side of [1, 2] as const) {
      const cell = row[side], i = o.indexOf(cell); if (row[1].includes(row[2]) || row[2].includes(row[1]) || !has(o, cell)) continue
      const before = said.filter((m) => m.index < i).at(-1), mine = side === 1 ? a : b
      const whose = before?.[1]
      if (whose !== mine) off.push(`${cell} isn’t the ${whose}’s: ${o}`)
    }
    const m = /has|weighs|runs for|miles long|serves/.test(o) && / (twice|three times|four times) the [a-z ]+’s (\d+)/.exec(o)
    if (m) { const big = Number(/(\d+) /.exec(o)![1]); if (big !== Number(m[2]) * { twice: 2, 'three times': 3, 'four times': 4 }[m[1] as 'twice']) off.push(`not ${m[1]}: ${o}`) }
  }
  return off
}

/** By the name after "new.". */
export const CHECK_SETS: Readonly<Record<string, Check>> = {
  'at-most': atMost, 'in-words': inWords, 'in-both': inBoth, crossing, 'crossing-pick': picked(crossing), square, 'square-pick': picked(square), 'same-line': sameLine, 'same-line-pick': picked(sameLine), touches, 'touches-pick': picked(touches), 'every-few': everyFew, moved, highest, 'highest-pick': picked(highest), 'two-rows': twoRows, 'two-rows-pick': picked(twoRows),
  'per-one': perOne, 'best-line': bestLine, chain, 'chain-pick': chain, 'the-angle': theAngle, 'the-angle-pick': picked(theAngle), stretched, 'stretched-pick': picked(stretched), 
  swapped, stride, 'closed-in': closedIn, peak, 'twice-k': twiceK, misses, 'false-root': falseRoot, 'false-root-pick': falseRootPick, 'a-factor': aFactor, 'one-step': oneStep, arch, undo, 'undo-pick': undo, balance, turned, 'turned-pick': turned, reach, 'part-of': partOf, 'tan-area': tanArea, wedge,
  ...Object.fromEntries(Object.entries({ swapped, stride, 'closed-in': closedIn, peak, 'twice-k': twiceK, misses, 'a-factor': aFactor, 'one-step': oneStep, arch, balance, reach, 'part-of': partOf, 'tan-area': tanArea, wedge }).map(([k, f]) => [`${k}-pick`, picked(f)])),
  ...Object.fromEntries(Object.entries(TOP_CHECKS.typed).flatMap(([k, f]) => [[k, f], [`${k}-pick`, picked(f)]])), ...TOP_CHECKS.letters,
  ...NOTES,
}
