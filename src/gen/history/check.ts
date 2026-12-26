// Every made question of History, worked out again from what's printed: by
// counting year by year, by trying numbers until one fits, or by following a
// chain until nothing new joins. Test code.

import { numbersIn, type Checkers, type Printed } from '../plain/check/read.ts'

/** The option that says so. */
const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** The smallest whole number from `from` that will do. */
const least = (ok: (n: number) => boolean, from = 0): number => { let n = from; while (!ok(n)) { n++; if (n > 1e7) throw new Error('none') } return n }
const times = (x: number, n: number): number => { let sum = 0; for (let i = 0; i < n; i++) sum += x; return sum }
const cell = (q: Printed, starts: string): string => { const r = q.rows.find((x) => x[0].startsWith(starts)); if (!r) throw new Error(`no row ${starts}`); return r[1] }
/** "44 BC", "AD 14", "1789" as years on one line, with BC below zero. */
const stamps = (s: string): number[] => [...s.matchAll(/(\d+) BC|AD (\d+)/g)].map((m) => (m[1] ? -Number(m[1]) : Number(m[2])))
/** The next year: after 1 BC comes AD 1. */
const next = (y: number): number => (y === -1 ? 1 : y + 1)
const minutes = (s: string): number => { const [h, m] = /(\d+):(\d+)/.exec(s)!.slice(1).map(Number); return h * 60 + m }
/** What was eaten in Mexico and what in Spain before 1492, typed here a second time. */
const SPAIN = /^(Wheat|Beef|Olives|Rice|Onions|Pork|Barley|Oranges)/, MEXICO = /^(Potato|Tomato|Corn|Chili|Peanut|Chocolate|Pineapple|Pumpkin|Avocado)/
const CLEAR = { yes: /^Yes$/, no: /^No$/ }

export const CHECK_HISTORY: Checkers = {
  'hist.source/how-old': ({ nums: [, born, then] }) => { let age = 0; for (let y = born; y < then; y++) age++; return age },
  'hist.source/could-see': (q) => { const event = numbersIn(q.rows[0][1])[0], born = q.row('The writer')[0]; return one(q, born < event ? /possible/ : /can’t/) },
  'hist.check/witnesses': (q) => {
    const from = new Map(q.rows.map(([name, how]) => [name.replace('The ', ''), /^Copied the (\w+)/.exec(how)?.[1] ?? null]))
    const root = (x: string): string => { const f = from.get(x); if (f === undefined) throw new Error(x); return f === null ? x : root(f) }
    return new Set([...from.keys()].map(root)).size
  },
  'hist.causes/every-time': (q) => {
    const fits = q.options.filter((o) => q.rows.every(([town, had]) => had.toLowerCase().split(', ').includes(o.toLowerCase()) === !town.endsWith('none')))
    if (fits.length !== 1) throw new Error(`${fits.length} fit`)
    return fits[0]
  },
  'hist.time/across': (q) => { const [a, b] = stamps(q.all); let y = a, n = 0; while (y !== b) { y = next(y); n++ } return n },
  'hist.time/one-side': (q) => { const [a, b] = stamps(q.all); let y = a, n = 0; while (y !== b) { y = next(y); n++ } return n },
  'hist.time/century': (q) => { const y = Math.abs(stamps(q.all)[0] ?? q.nums[0]); let c = 1, last = 100; while (y > last) { c++; last += 100 } return c },
  'hist.time/scale': (q) => { const bc = / BC\./.test(q.all), [start, per, cm] = [...q.all.matchAll(/([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, ''))); let y = start; for (let i = 0; i < cm; i++) y += bc ? -per : per; return String(y) },
  'hist.time/earliest': (q) => [...q.options].sort((a, b) => stamps(a)[0] - stamps(b)[0])[0],

  'hist.farming/spare': (q) => { const farms = q.row('Farm')[0], food = times(q.row('Each')[0] - q.row('Kept')[0], farms); let fed = 0, left = food; const eat = q.row('Any')[0]; while (left >= eat) { left -= eat; fed++ } if (left) throw new Error('some left'); return fed - farms },
  'hist.writing/wedges': (q) => { const l = q.row('Left')[0], [t, o] = q.row('Right'); let n = 0; for (let i = 0; i < l * 6 + t; i++) n += 10; return n + o },
  'hist.writing/short': (q) => { let need = 0; for (let d = 0; d < q.row('Days')[0]; d++) need += times(q.row('Barley')[0], q.row('Workers')[0]); return least((x) => q.row('Sent')[0] + x === need) },
  'hist.roads/markup': (q) => { let [price, n] = q.nums; while (n--) price = /twice/.test(q.all) ? price + price : /three times/.test(q.all) ? price + price + price : price + price / 2; return price },
  'hist.roads/worth-it': (q) => { const load = q.row('One camel')[0]; return one(q, times(q.row('Sell')[0], load) - times(q.row('Buy')[0], load) > q.row('The trip')[0] ? CLEAR.yes : CLEAR.no) },
  'hist.plague/forty': (q) => { let day = q.nums[0], n = 0, over = false; const last = q.nums.find((x, i) => i > 3 && (x === 30 || x === 31))!; while (n < 40) { day++; n++; if (!over && day > last) { day = 1; over = true } } return day },
  'hist.plague/raise': (q) => { const a = q.rows[0][1], b = q.rows[1][1], [x] = numbersIn(a), [y] = numbersIn(b); return least((p) => x * (100 + p) === 100 * y) },

  'hist.printing/each': (q) => { const n = q.row('Copies')[0], all = q.row('Setting')[0] + times(q.row('Paper')[0], n); return least((x) => x * n === all) },
  'hist.printing/cheaper': (q) => { const n = q.row('Copies')[0], [set, each] = q.row('By press'); return one(q, times(q.row('By hand')[0], n) > set + times(each, n) ? /press/ : /hand/) },
  'hist.oceans/before': (q) => { const spain = /in Spain/.test(q.all); for (const o of q.options) if (SPAIN.test(o) === MEXICO.test(o)) throw new Error(o); return q.options.filter((o) => (spain ? SPAIN : MEXICO).test(o)) },
  'hist.tools/clock-off': ({ nums: [s, d] }) => { let off = 0, m = 0; for (let i = 0; i < d; i++) { off += s; while (off >= 60) { off -= 60; m++ } } if (off) throw new Error('not whole'); return m },
  'hist.tools/far-off': (q) => { let m = q.nums.at(-1)!, km = 0; while (m > 0) { m -= 4; km += 111 } return km },

  'hist.revolutions/two-counts': (q) => {
    const groups = q.rows.slice(1); let g = 0, p = 0
    for (const [, seats, how] of groups) { const sign = how === 'All for it' ? 1 : -1; g += sign; p += sign * Number(seats) }
    return one(q, g > 0 && p > 0 ? /Either/ : g > 0 ? /group/ : p > 0 ? /person/ : /Neither/)
  },
  'hist.constitution/override': ({ nums: [n] }) => least((x) => 3 * x >= 2 * n),
  'hist.constitution/states': ({ nums: [yes, all] }) => least((x) => (yes + x) * 4 >= all * 3),
  'hist.constitution/becomes-law': (q) => {
    const votes = (starts: string) => q.row(starts), more = ([y, n]: number[]) => y > n, big = ([y, n]: number[]) => 3 * y >= 2 * (y + n)
    const first = more(votes('House')) && more(votes('Senate')), pres = q.rows.find(([n]) => n === 'President')?.[1]
    return one(q, first && (pres === 'Signs it' || (pres === 'Vetoes it' && big(votes('House again')) && big(votes('Senate again')))) ? CLEAR.yes : CLEAR.no)
  },
  'hist.abolition/year-end': (q) => { const owed = q.row('Owed')[0], pct = q.row('The store')[0]; let debt = owed; for (let i = 0; i < pct; i++) debt += owed / 100; return Math.round(debt - (q.row('The crop')[0] - q.row('Landlord')[0])) },
  'hist.votes/by-then': (q) => { const at = q.nums.at(-1)!; return q.rows.filter(([, y]) => Number(y) <= at).map(([c]) => c) },
  'hist.votes/wait': (q) => { let age = 0; for (let y = Number(q.rows[0][1]); y < Number(q.rows[1][1]); y++) age++; return age },

  'hist.factories/pays-here': (q) => one(q, times(q.row('Each one')[0], q.row('It does')[0]) > q.row('Coal')[0] + q.row('Renting')[0] ? CLEAR.yes : CLEAR.no),
  'hist.factories/over-limit': (q) => { let work = -q.row('Meals')[0]; for (let h = q.row('Starts')[0]; h < q.row('Stops')[0] + 12; h++) work++; return work - (q.row('Worker')[0] < 13 ? 9 : 12) },
  'hist.railways/sun-gap': (q) => times(4, q.nums[1]),
  'hist.railways/real-trip': (q) => { const d = q.nums[0]; let m = minutes(cell(q, 'Arrives')) - minutes(cell(q, 'Leaves')); if (m < 0) m += 720; for (let i = 0; i < d; i++) m += 4; return m },
  'hist.empires/joined': (q) => least((x) => Number(q.rows[0][1]) + x === Number(q.rows[1][1])),
  'hist.empires/fastest': (q) => { let best = -1, at = ''; for (let i = 1; i < q.rows.length; i++) { const g = Number(q.rows[i][1]) - Number(q.rows[i - 1][1]); if (g > best) { best = g; at = `${q.rows[i - 1][0]} to ${q.rows[i][0]}` } } return at },
  'hist.wars/pulled-in': (q) => {
    const [, a, b] = /^(\w+) attacks (\w+)/m.exec(q.all)!, at = new Set([a, b])
    for (let n = 0; n !== at.size;) { n = at.size; for (const [land, how] of q.rows) { const on = /join if (\w+)/.exec(how)?.[1]; if (on && at.has(on)) at.add(land) } }
    return at.size
  },

  'hist.depression/bank-run': (q) => { let cash = q.row('Savings')[0] * q.row('Kept')[0] / 100, n = 0; while (cash >= q.row('Each')[0]) { cash -= q.row('Each')[0]; n++ } return n },
  'hist.depression/way-back': ({ nums: [a, b] }) => least((p) => b * (100 + p) >= 100 * a),
  'hist.cold-war/arms-race': (q) => {
    const [h1, h2] = q.row('You hold'), [b1, b2] = q.row('You build')
    if (b1 > h1 && b2 > h2) return one(q, /^Both build/)
    if (h1 > b1 && h2 > b2) return one(q, /^Both hold/)
    throw new Error('no clear choice')
  },
  'hist.civil-rights/fares': (q) => { const missing = q.row('Before')[0] * q.row('Now')[0] / 100; let cents = 0; for (let d = 0; d < q.nums.at(-1)!; d++) cents += missing * q.row('Fare')[0]; return cents / 100 },
  'hist.civil-rights/gap': (q) => { const col = /in 1988\?/.test(q.all) ? 1 : 0, w = q.row('White')[col], b = q.row('Black')[col]; return least((t) => Math.round(b * 10) + t >= Math.round(w * 10)) / 10 },
  'hist.computers/doubling': (q) => { const [y0, start] = q.nums, end = q.nums.at(-1)!; let n = start; for (let y = y0; y < end; y += 2) n += n; return n },
  'hist.long-life/passes-on': (q) => { const [n, pct, sick] = q.nums; return times(n - n * pct / 100, sick) },
}
