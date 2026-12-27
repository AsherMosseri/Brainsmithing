// Every made question in part two of Clear thinking, worked out again from
// what's printed: by trying every way things could be, by counting one at a
// time, or backward. Test code.

import { type Checkers, type Printed } from '../plain/check/read.ts'

const one = (q: Printed, ok: (o: string) => boolean): string => { const all = q.options.filter(ok); if (all.length !== 1) throw new Error(`${all.length} options`); return all[0] }
const find = (ok: (n: number) => boolean, from = 0, step = 1): number => { for (let i = 0; i < 3e6; i++) if (ok(from + i * step)) return from + i * step; throw new Error('none') }
const sum = (v: readonly number[]): number => { let s = 0; for (const x of v) s += x; return s }
const numbers = (s: string): number[] => [...s.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')))
/** The option with the most of something, which no other may have. */
const top = (q: Printed, of: (o: string) => number): string => { const v = q.options.map(of), most = Math.max(...v); if (v.filter((x) => x > most - 1e-9).length !== 1) throw new Error(`a tie: ${v}`); return q.options[v.indexOf(most)] }
/** To the nearest whole percent, by trying each: the one whose distance is least. Two as near as each other would be two right answers. */
const percent = (part: number, all: number): number => { const off = Array.from({ length: 101 }, (_, p) => Math.abs(p * all - part * 100)), least = Math.min(...off); if (off.filter((x) => x === least).length !== 1) throw new Error(`half a percent: ${part} of ${all}`); return off.indexOf(least) }

/** Every world that fits what's said, and whether a thing holds in all of them, in none, or in some. */
function worlds(fits: (w: readonly boolean[]) => boolean, asks: (w: readonly boolean[]) => boolean, n: number): 0 | 1 | 2 {
  let yes = 0, no = 0
  for (let m = 0; m < 2 ** n; m++) { const w = Array.from({ length: n }, (_, i) => (m >> i & 1) === 1); if (fits(w)) { if (asks(w)) yes++; else no++ } }
  if (!yes && !no) throw new Error('no world fits')
  return no === 0 ? 0 : yes === 0 ? 1 : 2
}
/** A rule about one thing: w[0] is "it's heavy", w[1] is "it has a red tag". */
function ruled(q: Printed): string {
  const rule = q.rows[0][1], seen = q.rows[1][1], only = /^Only /.test(rule)
  const [, adj, mark] = (only ? /^Only (\S+) \S+ have (.+)\.$/ : /^If an? \S+ is (\S+), it has (.+)\.$/).exec(rule)!
  const facts: Record<string, (w: readonly boolean[]) => boolean> = { [`It’s ${adj}.`]: (w) => w[0], [`It isn’t ${adj}.`]: (w) => !w[0], [`It has ${mark}.`]: (w) => w[1], [`It doesn’t have ${mark}.`]: (w) => !w[1] }
  const asks = q.all.endsWith(`Is it ${adj}?`) ? 0 : q.all.endsWith(`Does it have ${mark}?`) ? 1 : NaN
  return ['Yes', 'No', 'You can’t tell'][worlds((w) => facts[seen](w) && (only ? !(w[1] && !w[0]) : !(w[0] && !w[1])), (w) => w[asks], 2)]
}
/** Jobs that wait for each other, done a day at a time. */
function run(rows: readonly (readonly string[])[], less?: string): number {
  const jobs = rows.slice(1).map(([name, days, after]) => ({ name, left: Number(days) - (name === less ? 1 : 0), after })), done = new Set<string>(jobs.filter((j) => j.left <= 0 && j.after === 'Nothing').map((j) => j.name))
  let day = 0
  while (done.size < jobs.length) {
    const can = jobs.filter((j) => !done.has(j.name) && (j.after === 'Nothing' || done.has(j.after)))
    if (can.every((j) => j.left > 0)) { day++; for (const j of can) j.left-- }
    for (const j of can) if (j.left <= 0) done.add(j.name)
    if (day > 200) throw new Error('never done')
  }
  return day
}
/** The chance that a fair coin comes up between two counts in n tosses. */
function chance(n: number, ok: (heads: number) => boolean): number { let row = [1]; for (let i = 0; i < n; i++) row = Array.from({ length: row.length + 1 }, (_, k) => ((row[k - 1] ?? 0) + (row[k] ?? 0)) / 2); return sum(row.filter((_, k) => ok(k))) }
const SEEN = { 'All of': (w: readonly boolean[], a: number, b: number) => !some(w, a, b, false), 'None of': (w: readonly boolean[], a: number, b: number) => !some(w, a, b, true), 'Some of': (w: readonly boolean[], a: number, b: number) => some(w, a, b, true) } as const
/** w says which of the 8 sorts of box there are. Is there one that's a, and is (or isn't) b? */
function some(w: readonly boolean[], a: number, b: number, is: boolean): boolean { return w.some((there, sort) => there && (sort >> a & 1) === 1 && (sort >> b & 1) === (is ? 1 : 0)) }

export const CHECK_TWO: Checkers = {
  // ---------- does it follow? ----------
  'logic.follows/numbers': (q) => {
    const [, a, b, n, k, n2, end] = /multiple of (\d+) is a multiple of (\d+)\. (\d+) is a multiple of (\d+)\. So (\d+) is a multiple of (\d+)\./.exec(q.all)!.map(Number)
    if (n !== n2) throw new Error('two numbers')
    let first = true; for (let x = a; x <= 600; x += a) if (x % b) first = false
    // Worlds: is n one of a, is it one of b? The reasons are "a, so b" and "it's one of k".
    const at = (x: number) => (x === a ? 0 : 1), holds = worlds((w) => !(w[0] && !w[1]) && w[at(k)], (w) => w[at(end)], 2) === 0, both = first && n % k === 0
    return one(q, (o) => o.startsWith('It follows') === holds && o.endsWith('are true') === both)
  },
  'logic.backward/one-way': ruled,
  'logic.backward/only': ruled,
  'logic.backward/check': (q) => {
    // Look at one of each sort: could it break the rule?
    const [is, isnt, has, hasnt] = q.rows.slice(1).map((r) => Number(r[1])), could = (known: 0 | 1, value: boolean) => [true, false].some((other) => { const w = known === 0 ? [value, other] : [other, value]; return w[0] && !w[1] })
    return sum([[0, true, is], [0, false, isnt], [1, true, has], [1, false, hasnt]].map(([k, v, n]) => (could(k as 0 | 1, v as boolean) ? n as number : 0)))
  },
  'logic.some/sets': (q) => {
    const [, x, y, z] = /of each sort: (.+?), (.+?) and (.+?)\./.exec(q.all)!, sorts = [x, y, z], find3 = (t: string): number => { const at = sorts.map((s) => new RegExp(`(^| )${s}( |$)`).test(t)); if (at.filter(Boolean).length !== 1) throw new Error(t); return at.indexOf(true) }
    const said = [...q.all.matchAll(/(All|None|Some) of the (.+?) are (.+?)\./g)].map((m) => [SEEN[`${m[1]} of` as keyof typeof SEEN], find3(m[2]), find3(m[3])] as const)
    if (said.length !== 2) throw new Error('two lines')
    return ['At least one is', 'None is', 'You can’t tell'][worlds((w) => [0, 1, 2].every((s) => w.some((there, k) => there && k >> s & 1)) && said.every(([f, a, b]) => f(w, a, b)), (w) => some(w, 0, 2, true), 8)]
  },
  'logic.some/sink': ({ nums: [k, n] }) => find((bad) => n - bad < k),
  'logic.some/both': ({ nums: [n, a, b] }) => find((both) => a + b - both <= n),

  // ---------- explaining it ----------
  'logic.clue/times': (q) => { const [a, b] = q.rows.map((r) => numbers(r[1])[0]); return find((k) => k * b === a) },
  'logic.clue/stronger': (q) => top(q, (o) => { const [, a, b] = q.rows.find((r) => r[0] === o)!; return Number(a) / Number(b) }),
  'logic.clue/favors': (q) => { const [a, b] = q.rows.map((r) => numbers(r[1])[0]); return a === b ? 'It can’t say' : one(q, (o) => q.rows[a > b ? 0 : 1][0].startsWith(o)) },
  'logic.update/now': (q) => { const cases = hundred(q); return percent(cases.filter(([so, clue]) => so && clue).length, cases.filter(([, clue]) => clue).length) },
  'logic.update/without': (q) => { const cases = hundred(q); return percent(cases.filter(([so, clue]) => so && !clue).length, cases.filter(([, clue]) => !clue).length) },
  'logic.update/again': (q) => { const [a, b, [p, x]] = [Number(q.rows[0][1]), Number(q.rows[1][1]), numbers(q.rows[2][1])]; return percent(a * p, a * p + b * x) },

  // ---------- what a study can say ----------
  'logic.small/swing': (q) => {
    const far = q.all.includes('70% or more'), n = (o: string) => numbers(o)[0]
    const size = q.rows.map((r) => numbers(r[1])[0]), odds = size.map((m) => chance(m, (k) => (far ? k >= 0.7 * m - 1e-9 : k >= 0.4 * m - 1e-9 && k <= 0.6 * m + 1e-9)))
    if (Math.abs(odds[0] - odds[1]) * 365 < 7) throw new Error(`too close: ${odds}`)
    const best = size[odds.indexOf(Math.max(...odds))]
    return one(q, (o) => n(o) === best)
  },
  'logic.small/one-more': ({ nums: [x, n] }) => Math.round(((x + 1) / n - x / n) * 1e6) / 1e4,
  'logic.luck/all-right': ({ nums: [k, ways] }) => { let all = [0]; for (let i = 0; i < k; i++) all = all.flatMap((x) => Array.from({ length: ways }, () => x)); return all.length },
  'logic.luck/tally': (q) => { const at = numbers(q.all.split('\n')[0])[0]; return sum(q.rows.filter((r) => !/fewer/.test(r[0]) && numbers(r[0])[0] >= at).map((r) => Number(r[1]))) * 100 / sum(q.rows.map((r) => Number(r[1]))) },
  'logic.luck/crowd': ({ nums: [n, k] }) => { let left = n; for (let i = 0; i < k; i++) left -= left / 2; return left },
  'logic.many/pool': (q) => { const [a, b] = [q.rows[1], q.rows[2]].map((r) => r.slice(1).map(Number)); return percent(a[1] + b[1], a[0] + b[0]) },
  'logic.many/drawer': ({ nums: [all, , yes] }) => percent(yes, all),
  'logic.times-what/extra': ({ all }) => { const [, base, , pct] = /, (\d+) of every ([\d,]+) .*“(\d+)% more/.exec(all)!.map((x) => Number(x.replace(/,/g, ''))); return find((x) => x * 100 === base * pct) },
  'logic.times-what/headline': (q) => { const [a, b] = q.rows.map((r) => numbers(r[1])[0]); return find((p) => Math.abs(a * (100 + p) - b * 100) < 1e-9) },
  'logic.times-what/saves-more': (q) => top(q, (o) => { const [, what, pct] = /cuts (.+) by (\d+)%/.exec(o)!, row = q.rows.find((r) => r[0].toLowerCase() === what)!; return numbers(row[1])[0] * Number(pct) }),

  // ---------- rough numbers and plans ----------
  'logic.rough/each': ({ nums: [people, all] }) => find((x) => x * people === all),
  'logic.rough/build': ({ nums: [people, , share, each, per] }) => find((packs) => packs * per * share === people * each),
  'logic.rough/size': (q) => { const people = numbers(q.all)[0], per = Number(/1 in (\d+)/.exec(q.all)![1]), claim = numbers(/“That’s ([\d,]+)/.exec(q.all)![1])[0], k = claim * per / people; return k > 20 ? 'It’s much too big' : k < 1 / 20 ? 'It’s much too small' : k > 0.5 && k < 2 ? 'It’s about the right size' : 'none' },
  'logic.rare/how-many': ({ nums: [, n, all] }) => find((k) => k * n === all),
  'logic.rare/tipster': ({ all }) => { let left = Number(/emails ([\d,]+) people/.exec(all)![1].replace(/,/g, '')); for (let d = Number(/After (\d+) days/.exec(all)![1]); d > 0; d--) left -= left / 2; return left },
  'logic.rare/pairs': ({ nums: [n] }) => { let k = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) k++; return k },
  'logic.late/finish': (q) => run(q.rows),
  'logic.late/spare': (q) => { const due = Number(/due in (\d+) days/.exec(q.all)![1]); return find((late) => run(q.rows) + late === due) },
  'logic.late/shorten': (q) => { const now = run(q.rows); return one(q, (o) => run(q.rows, o) < now) },
  'logic.look-back/costly': (q) => {
    // Which reason goes with which fix, in words that both have or that belong together.
    const goes: readonly (readonly [RegExp, RegExp])[] = [[/rain/i, /tent/], [/street/, /street/], [/wrong day/, /twice/], [/hose/, /hose/], [/sees/, /up a sign/], [/lot/, /lot/], [/sound/, /cable/], [/sell/, /early/], [/sick/, /second singer/]]
    return top(q, (fix) => { const why = goes.find(([, f]) => f.test(fix))![0], row = q.rows.slice(1).find((r) => why.test(r[0]))!; return numbers(row[1])[0] * numbers(row[2])[0] })
  },

  // ---------- what you're shown ----------
  'logic.get-around/favorite': (q) => top(q, (o) => { const [, minutes, points] = q.rows.find((r) => r[0] === o)!; let earned = 0; for (let t = Number(minutes); t <= 60; t += Number(minutes)) earned += Number(points); return earned }),
  'logic.get-around/by-the-page': ({ nums: [pay, small, big, words] }) => { let s = 0, b = 0; for (let w = words; w > 0; w -= small) s += pay; for (let w = words; w > 0; w -= big) b += pay; return b - s },
  'logic.feed/taps': (q) => { const [a, c] = q.rows.slice(1).map((r) => numbers(r[0])[0] * Number(r[1])); return percent(a, a + c) },
  'logic.feed/real-share': ({ nums: [all, x, seen] }) => { if (seen > x) throw new Error('more in the feed than there are'); return percent(x, all) },
  'logic.feed/first': (q) => top(q, (o) => { const [, stop, stay] = q.rows.find((r) => r[0] === o)!; return sum(Array<number>(Number(stop)).fill(Number(stay))) }),

  // ---------- settling it ----------
  'logic.enough/first-pass': (q) => { const most = Number(/under \$(\d+)/.exec(q.all)![1]); return Number(q.rows.slice(1).find((r) => numbers(r[1])[0] < most && r[2] === 'Yes')![0]) },
  'logic.enough/worth-looking': ({ all }) => { const [, h] = /look for (\d+) more/.exec(all)!, [, save] = /for \$(\d+) less/.exec(all)!, [, pay] = /pays \$(\d+)/.exec(all)!; let behind = -Number(save); for (let i = 0; i < Number(h); i++) behind += Number(pay); return behind },
}
/** A hundred cases, one by one: is it so, and is the clue there? */
function hundred(q: Printed): (readonly [boolean, boolean])[] {
  const [so, not] = numbers(q.rows[0][1]), hit = numbers(q.rows[1][1])[0], miss = numbers(q.rows[2][1])[0]
  if (so + not !== 100) throw new Error('not a hundred')
  return Array.from({ length: 100 }, (_, i) => (i < so ? [true, i < hit] : [false, i - so < miss]) as readonly [boolean, boolean])
}
