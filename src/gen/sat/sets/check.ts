// The math and the notes made for mixed sets, worked out again from what's
// printed: by counting, by trying numbers, or by following the story a step at
// a time. Test code: it shares nothing with the makers.

import { wordsOf } from '../../../diagram/say.ts'
import { value } from '../check.ts'
import type { Body } from './kit.ts'

/** What a checker gets: the words on the screen, the table, what's said of the picture, and the choices. */
export interface Seen { all: string; rows: readonly (readonly string[])[]; picture: string; options: readonly string[] }
export const seen = (q: Pick<Body, 'text' | 'rows' | 'code' | 'chart' | 'ask' | 'options'>): Seen => ({
  all: [...(q.text ?? []), ...(q.code ?? []), q.ask].join('\n').replace(/`/g, ''), rows: q.rows ?? [], picture: q.chart ? wordsOf({ diagram: q.chart }) : '', options: (q.options ?? []).map((o) => o.text),
})
/** The number, or the text of the one choice that will do. */
type Check = (q: Seen) => number | string

const N = (s: string): number => Number(s.replace(/[$,%]/g, '').replace('−', '-'))
const says = (s: string, re: RegExp): string[] => { const m = re.exec(s); if (!m) throw new Error(`no ${re} in ${s}`); return m.slice(1) }
const one = (q: Seen, ok: (o: string) => boolean): string => { const all = q.options.filter((o) => ok(o.replace(/`/g, ''))); if (all.length !== 1) throw new Error(`${all.length} choices fit: ${all.join(' / ')}`); return all[0] }
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b))
/** "x^2" as value() reads it, at these letters. */
const at = (s: string, letters: Readonly<Record<string, number>>): number => value(s.replace(/\^2/g, '²'), letters)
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
  const [start] = says(q.all, /starts with ([\d,]+)/).map(N), [k] = says(q.all, /Every (\d+)/).map(N), [m] = says(q.all, /([\d.]+) times as many/).map(Number)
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

/** The choice that's this number, where there are choices. */
const picked = (f: Check): Check => (q) => { const v = f(q) as number; return one(q, (o) => near(at(o.replace(/°$/, ''), {}), v)) }

// ---------- notes ----------

/** Which row each goal is about, typed again. */
const ABOUT: readonly (readonly [RegExp, string])[] = [[/watered/, 'Watered'], [/beds/, 'Beds'], [/sound/, 'Sound'], [/films?.*length|length.*films?/, 'Minutes'], [/get around/, 'Moves on'], [/heavy/, 'Pounds'], [/learn a song/, 'Learns songs'], [/size/, 'Singers'], [/underfoot/, 'Underfoot'], [/length/, 'Miles'], [/known for/, 'Known for'], [/serve/, 'Buyers a day']]
const rowFor = (q: Seen): readonly string[] => { const names = ABOUT.filter(([re]) => re.test(q.all)).map(([, n]) => n), row = q.rows.find((r) => names.includes(r[0])) ?? (/length/.test(q.all) ? q.rows.find((r) => r[0] === 'Minutes') : undefined); if (!row) throw new Error(`no row for ${q.all}`); return row }
const has = (o: string, cell: string): boolean => new RegExp(`(?<![\\w])${cell}(?![\\w])`).test(o)
const NOTES: Readonly<Record<string, Check>> = {
  'notes-differ': (q) => { const [, a, b] = rowFor(q); return one(q, (o) => has(o, a) && has(o, b)) },
  'notes-share': (q) => one(q, (o) => /^Both /.test(o)),
  'notes-how-much': (q) => { const [, a, b] = rowFor(q); return one(q, (o) => has(o, a) && has(o, b)) },
  'notes-halves': (q) => { const [, a, b] = rowFor(q); return one(q, (o) => /^Both /.test(o) && has(o, a) && has(o, b)) },
}
/** What a sentence says that the table doesn't: a number or a cell put with the wrong one of the two. */
export function untrue(q: Seen): string[] {
  const [, a, b] = q.rows[0].map((h) => h.toLowerCase()), off: string[] = []
  for (const o of q.options) {
    const said = [...o.toLowerCase().matchAll(new RegExp(`the (${a}|${b})`, 'g'))]
    for (const row of q.rows.slice(1)) for (const side of [1, 2] as const) {
      const cell = row[side], i = o.indexOf(cell); if (row[1].includes(row[2]) || row[2].includes(row[1]) || !has(o, cell)) continue
      const before = said.filter((m) => m.index < i).at(-1), after = said.find((m) => m.index >= i), mine = side === 1 ? a : b
      // "the 2 of the hill trail" names it after.
      const whose = /^\S+ of the /.test(o.slice(i)) ? after?.[1] : before?.[1]
      if (whose !== mine) off.push(`${cell} isn’t the ${whose}’s: ${o}`)
    }
    const m = /has|weighs|runs for|goes on for|serves/.test(o) && / (twice|three times|four times) the (\d+)/.exec(o)
    if (m) { const big = Number(/(\d+) /.exec(o)![1]); if (big !== Number(m[2]) * { twice: 2, 'three times': 3, 'four times': 4 }[m[1] as 'twice']) off.push(`not ${m[1]}: ${o}`) }
  }
  return off
}

/** By the name after "new.". */
export const CHECK_SETS: Readonly<Record<string, Check>> = {
  'at-most': atMost, 'in-words': inWords, 'in-both': inBoth, crossing, 'crossing-pick': picked(crossing), square, 'square-pick': picked(square), 'same-line': sameLine, 'same-line-pick': picked(sameLine), touches, 'touches-pick': picked(touches), 'every-few': everyFew, moved, highest, 'highest-pick': picked(highest), 'two-rows': twoRows, 'two-rows-pick': picked(twoRows),
  'per-one': perOne, 'best-line': bestLine, chain, 'chain-pick': chain, 'the-angle': theAngle, 'the-angle-pick': picked(theAngle), stretched, 'stretched-pick': picked(stretched), ...NOTES,
}
