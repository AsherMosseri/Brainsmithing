// Every made question of Everyday skills, worked out again from what's printed:
// by stepping a clock, by counting up, or by trying each answer. Test code.

import { numbersIn, type Checkers, type Printed } from '../plain/check/read.ts'

/** The first number that will do, stepping up from `from`. */
const find = (ok: (n: number) => boolean, from = 0, step = 1): number => { for (let i = 0; i < 2e6; i++) if (ok(from + i * step)) return from + i * step; throw new Error('none') }
const same = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6
/** "5:15 PM" as minutes after midnight. */
const mins = (s: string): number => { const [, h, m, half] = /(\d+):(\d\d) (AM|PM)/.exec(s)!; let t = Number(h) === 12 ? 0 : Number(h) * 60; t += Number(m); return half === 'PM' ? t + 720 : t }
const times = (s: string): number[] => [...s.matchAll(/\d+:\d\d (?:AM|PM)/g)].map((m) => mins(m[0]))
/** The one choice at that minute, any day. */
const at = (q: Printed, min: number): string => { const all = q.options.filter((o) => mins(o) === ((min % 1440) + 1440) % 1440); if (all.length !== 1) throw new Error(`${all.length} choices at ${min}`); return all[0] }
const cell = (q: Printed, starts: string): string => { const r = q.rows.find((x) => x[0].startsWith(starts)); if (!r) throw new Error(`no row ${starts}`); return r[1] }
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const CITY: Readonly<Record<string, number>> = { 'Los Angeles': 9, Denver: 10, Chicago: 11, 'New York': 12 }

export const CHECK_SKILLS: Checkers = {
  // Run both to the end, and see when the quick one has to begin.
  'life.do.recipe/apart': ({ nums: [slow, quick] }) => find((wait) => wait + quick === slow),
  'life.do.recipe/oven-on': (q) => { const eat = times(q.all)[0]; let t = eat; for (const row of ['Rests', 'Bakes', 'Oven']) t -= numbersIn(cell(q, row))[0]; return at(q, t) },
  'life.do.scale/amount': ({ all }) => { const [, serves, a, have] = /for (\d+) people uses (\d+) .*cooking for (\d+)/.exec(all)!.map(Number); return find((x) => same(x * serves, a * have), 0, 0.125) },
  'life.do.scale/times': ({ nums: [serves, have] }) => find((x) => same(x * serves, have), 0, 0.05),
  'life.do.scale/spoons': ({ nums: [each, k] }) => { let left = 0, spoons = 0; for (let i = 0; i < k; i++) left += each; while (left >= 3) { left -= 3; spoons++ } if (left) throw new Error('some over'); return spoons },
  'life.do.scale/short': ({ nums: [makes, uses, have] }) => find((n) => n * uses === makes * have),
  'life.do.food-safe/fridge-by': (q) => { const deg = Number(/(\d+)°F/.exec(q.all)![1]); return at(q, times(q.all)[0] + (deg > 90 ? 60 : 120)) },
  'life.do.food-safe/last-day': ({ all }) => { let i = WEEK.indexOf(/fridge on (\w+)\./.exec(all)![1]); for (let n = 0; n < 4; n++) i = i === 6 ? 0 : i + 1; return WEEK[i] },
  'life.do.power/reading': (q) => { const [a] = q.row('Last'), [b] = q.row('Today'); return find((x) => a + x === b) },
  'life.do.power/bill': (q) => { let c = 0; const [n] = q.row('Used'), [p] = q.row('Price'); for (let i = 0; i < n; i++) c += p; return c / 100 },
  'life.do.power/energy': ({ nums: [w, h] }) => { let wh = 0; for (let i = 0; i < h; i++) wh += w; return wh / 1000 },
  'life.do.water/per-day': (q) => { const [a] = q.row('Meter'), [b] = q.row('Two hours'); let lost = 0; for (let h = 0; h < 24; h += 2) lost += b - a; return lost },
  'life.do.water/month': ({ nums: [a, c, days] }) => { let cents = 0; for (let d = 0; d < days; d++) cents += a * c; return cents / 100 },
  'life.do.cpr/rate': ({ nums: [n, s] }) => find((x) => same(x * s, n * 60)),
  'life.do.cpr/tempo': (q) => { const s = Number(/for (\d+) seconds/.exec(q.all)![1]), ok = q.options.filter((o) => { const rate = Number(o) / s * 60; return rate >= 100 - 1e-9 && rate <= 120 + 1e-9 }); if (ok.length !== 1) throw new Error(`${ok.length} in range`); return ok[0] },
  'life.do.stroke-seizure/five': (q) => at(q, times(q.all)[0] + 5),
  'life.do.route/scale': ({ all }) => { const per = all.includes('half a mile') ? 0.5 : Number(/is (\d+) miles/.exec(all)![1]), inches = Number(/are ([\d.]+) inches/.exec(all)![1]); let d = 0; for (let i = 0; i < inches * 2; i++) d += per / 2; return d },
  'life.do.route/walk': ({ all }) => { const miles = Number(/it’s ([\d.]+) mile/.exec(all)![1]), per = Number(/in (\d+) minutes/.exec(all)![1]); let t = 0; for (let i = 0; i < miles * 2; i++) t += per / 2; return t },
  // Try every bus, and keep the last one that's in time.
  'life.do.route/last-bus': (q) => { const due = times(q.all)[0], walk = Number(/an? (\d+)-minute/.exec(q.all)![1]), ok = q.rows.slice(1).filter((r) => mins(r[1]) + walk <= due); return ok.at(-1)![0] },
  'life.do.time-zone/gap': (q) => { const h = q.rows.map((r) => { const m = /UTC([+−])?(\d+)?/.exec(r[1])!; return (m[1] === '−' ? -1 : 1) * Number(m[2] ?? 0) }); let n = 0; for (let x = h[1]; x < h[0]; x++) n++; return n },
  // Put both ends on New York's clock.
  'life.do.time-zone/flight': (q) => { const ny = (row: readonly string[]) => mins(row[1]) + (row[0].endsWith('New York') ? 0 : (12 - CITY[row[0].replace(/^(Leaves|Lands in) /, '')]) * 60), [a, b] = q.rows; return ((ny(b) - ny(a) + 1440) % 1440) / 60 },
  'life.do.time-zone/us': (q) => { const [, t, a, b] = /it’s (\d+:\d\d [AP]M) in ([A-Za-z ]+)\. What time is it in ([A-Za-z ]+)\?/.exec(q.all)!; return at(q, mins(t) - mins(cell(q, a)) + mins(cell(q, b))) },
  'life.do.fine-print/jointly': ({ nums: [rent] }) => rent,
  'life.do.fine-print/whole-lease': (q) => { const [rent] = q.row('Rent'), [months] = q.row('Term'), [dep] = q.row('Deposit'); let paid = dep; for (let m = 0; m < months; m++) paid += rent; return paid - dep },
  'life.do.fine-print/ends': (q) => { const d = new Date(`${cell(q, 'Bought')} 12:00 UTC`); d.setUTCMonth(d.getUTCMonth() + q.row('Warranty')[0]); return d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }) },
  'life.do.week/last-time': (q) => { const [guess] = q.row('Last essay, your'), [took] = q.row('Last essay, really'), [next] = q.row('This'); return find((x) => x * guess === next * took) },
  'life.do.week/left': (q) => q.rows.slice(1).reduce((left, r) => left - numbersIn(r[1])[0], numbersIn(q.rows[0][1])[0]),
}
