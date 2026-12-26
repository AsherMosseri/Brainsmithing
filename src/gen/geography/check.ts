// Every made question of Geography, worked out again from what's printed: year
// by year, by trying numbers until one fits, by counting letters, or backward
// from the answer. Never by the formula it was made with. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp | string): string => { const all = q.options.filter((o) => (typeof has === 'string' ? o === has : has.test(o))); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** To the places asked for, by way of the written number. */
const cut = (x: number, places: number): number => { const [w, d = ''] = x.toFixed(places + 6).split('.'), keep = Number(`${w}${d.slice(0, places)}`), up = Number(d[places]) >= 5; return (keep + (up ? 1 : 0)) / 10 ** places }
const whole = (x: number): number => cut(x, 0), tenth = (x: number): number => cut(x, 1)
/** The x from 0 up where a rising sum reaches what's wanted, by halving. */
function solve(rises: (x: number) => number, want: number, most = 1e10): number { let lo = 0, hi = most; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (rises(mid) < want) lo = mid; else hi = mid } return (lo + hi) / 2 }
/** The smallest whole number that will do. */
const least = (ok: (n: number) => boolean): number => { let n = 0; while (!ok(n)) if (n++ > 1e6) throw new Error('none'); return n }
const again = (n: number, f: (x: number) => number, from: number): number => { let x = from; for (let i = 0; i < n; i++) x = f(x); return x }
const cell = (q: Printed, r: number, c: number): number => { const n = Number(q.rows[r][c].replace(/[$,%]|million| /g, '')); if (!Number.isFinite(n)) throw new Error(q.rows[r][c]); return n }
/** The town, a line at a time, or a column at a time. */
const lines = (q: Printed): string[] => q.code.map((l) => l.replace(/ /g, ''))
const columns = (q: Printed): string[] => lines(q)[0].split('').map((_, x) => lines(q).map((l) => l[x]).join(''))
const wins = (districts: readonly string[]): number => districts.filter((d) => d.split('').sort().join('')[2] === 'P').length
/** A chart's points, out of its words: how high each is, in its own numbers. */
function heights(q: Printed): Record<string, number> {
  const each = Number(/lines across it are ([\d.]+) apart/.exec(q.all)![1]), out: Record<string, number> = {}
  for (const m of q.all.matchAll(/([A-Z][a-z]{2}|\d+–\d+|75\+), (?:(no|\d+)( and a half)? spaces?|half a space)/g)) out[m[1]] = each * (m[2] === undefined ? 0.5 : (m[2] === 'no' ? 0 : Number(m[2])) + (m[3] ? 0.5 : 0))
  return out
}
const UTC = (s: string): number => (s === 'UTC' ? 0 : Number(s.replace('UTC', '').replace('−', '-')))
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const CHECK_GEOGRAPHY: Checkers = {
  // The island is as big as it looks at the equator, times the stretch both ways.
  'geo.projection/shrink': ({ nums: [, area, wide, tall] }) => tenth(solve((x) => x * wide * tall, area)),
  'geo.projection/same-look': (q) => { const [, , wide, tall] = q.nums, seen = /twice as big/.test(q.all) ? 200 : 100; return tenth(seen / solve((x) => x * wide * tall, 100)) },
  'geo.scale/ground': ({ nums: [, n, d] }) => tenth(solve((km) => km * 1000 * 100 / n, d)),
  'geo.scale/bar': ({ nums: [bar, km, d] }) => tenth(solve((x) => x / km * bar, d)),
  'geo.scale/which-map': (q) => { const [a, b] = q.nums.filter((n) => n > 1); return one(q, `The one at 1:${(/door|bike path/.test(q.all) ? Math.min(a, b) : Math.max(a, b)).toLocaleString('en-US')}`) },
  'geo.longitude/km-north': (q) => { const [a, b, each] = q.nums, to = /° south/.test(q.all) ? -b : b; let km = 0; for (let x = Math.min(a, to); x < Math.max(a, to); x++) km += each; return km },
  'geo.longitude/sun-hours': (q) => { const [a, b, turn] = q.nums; let at = b, h = 0; const to = /Town A is at \d+° west/.test(q.all) ? -a : a; while (at > to) { at -= turn; h++ } return h },
  'geo.longitude/call': (q) => {
    const [, h, half, day] = /It’s (\d+) (AM|PM) (\w+)/.exec(q.all)!, start = Number(h) % 12 + (half === 'PM' ? 12 : 0) + 24 * DAYS.indexOf(day), then = start - UTC(q.rows[0][1]) + UTC(q.rows[1][1])
    return one(q, `${then % 24 % 12 || 12} ${then % 24 < 12 ? 'AM' : 'PM'} ${DAYS[Math.floor(then / 24) % 7]}`)
  },
  'geo.density/three': (q) => { const top = q.row(/farmers are/.test(q.all) ? 'Farmers' : 'People')[0], under = q.row(/km² of farmland\?/.test(q.all) ? 'Farmland' : 'All land')[0]; return whole(solve((x) => x * under / 1e6, top, 1e6)) },
  'geo.density/harder': (q) => { const each = [1, 2].map((r) => cell(q, r, 1) / cell(q, r, 3)); return one(q, q.rows[each[0] > each[1] ? 1 : 2][0]) },

  'geo.growth/rate': ({ nums: [b, d] }) => { const from = 1_000_000; return tenth((from + from / 1000 * b - from / 1000 * d - from) / from * 100) },
  'geo.growth/double': ({ nums: [g] }) => whole(solve((y) => y * g, 70)),
  'geo.growth/later': ({ nums: [p, t, years] }) => { let now = p; for (let y = t; y <= years; y += t) now += now; return now },
  'geo.pyramid/lean': (q) => whole(solve((x) => x * q.row('15 to 64')[0] / 100, q.row('Under 15')[0] + q.row('65')[0])),
  'geo.pyramid/shape': (q) => { const h = heights(q), [kids, parents, middle] = [h['0–19'], h['20–39'], h['40–59']]; return one(q, kids > parents * 1.2 ? /^It grows/ : kids < middle * 0.8 ? /^Births stay/ : /^It changes/) },
  'geo.transition/widest': (q) => Math.max(...q.rows.slice(1).map((_, i) => cell(q, i + 1, 1) - cell(q, i + 1, 2))),
  'geo.transition/where': (q) => { const [b0, b1, d0, d1] = [cell(q, 1, 1), cell(q, 1, 2), cell(q, 2, 1), cell(q, 2, 2)]; return one(q, d0 < 15 && b0 < 15 ? /low already/ : d1 > 30 ? /still high/ : b1 > 30 ? /haven’t yet/ : b1 < b0 ? /are dropping/ : /none/) },
  'geo.move/after-year': (q) => (q.row('People')[0] + q.row('Births')[0] + q.row('Moved in')[0] - (q.row('Deaths')[0] + q.row('Moved out')[0])) / 1000,
  'geo.move/sent-home': ({ nums: [s, f] }) => { let got = 0; for (let m = 0; m < 12; m++) got += s - s / 100 * f; return whole(got) },

  'geo.spread/each-shows': ({ nums: [s, k, n] }) => again(n, (all) => { let more = all; for (let i = 0; i < k; i++) more += all; return more }, s),
  'geo.spread/pattern': (q) => {
    const by = q.rows.slice(1).map((r) => r.slice(1).map((c) => Number(c.replace(/,/g, '')))).sort((a, b) => a[2] - b[2]), falls = by.every((r, i) => i === 0 || r[0] < by[i - 1][0]), climbs = by.every((r, i) => i === 0 || r[1] > by[i - 1][1])
    if (falls === climbs) throw new Error('both, or neither')
    return one(q, falls ? /^Big places/ : /^To the nearest/)
  },
  // The family's words for three start with t or d and have an r in them.
  'geo.language/odd-one': (q) => { const odd = q.rows.slice(1).filter(([, w]) => !/^[td]r/.test(w)); if (odd.length !== 1) throw new Error(`${odd.length} odd`); return one(q, odd[0][0]) },
  'geo.religion/earlier': ({ nums: [moons, days, year, n] }) => { if (moons !== 12) throw new Error('moons'); let gap = 0; for (let i = 0; i < n; i++) gap += year - days; return gap },
  'geo.religion/moons': ({ nums: [y, sun, moon] }) => tenth(solve((x) => x * moon, y * sun)),
  // Out from both coasts a mile at a time, until they meet or reach their limit.
  'geo.borders/sea-mine': ({ nums: [d, most] }) => { let out = 0; while (out < most && 2 * out < d) out++; return out },
  'geo.districts/rows-win': (q) => wins(/Each column/.test(q.all) ? columns(q) : lines(q)),
  'geo.districts/fewest': ({ nums: [d, m] }) => least((n) => n > d - n) * least((n) => n > m - n),
  'geo.districts/which-cut': (q) => { const a = wins(lines(q)), b = wins(columns(q)); return one(q, a > b ? /^Each row/ : b > a ? /^Each column/ : /^Both/) },

  'geo.places/by-water': (q) => { const t = q.row('Grain')[0], m = q.row('How far')[0]; return whole((t * m * q.row('By truck')[0] - t * m * q.row('By barge')[0]) / 100) },
  'geo.farm/miles-out': ({ nums: [p, h] }) => whole(solve((x) => x * h, p)),
  'geo.farm/which-crop': (q) => { const miles = Number(/a farm (\d+) miles/.exec(q.all)![1]), left = [1, 2].map((c) => again(miles, (x) => x - cell(q, 2, c), cell(q, 1, c))); return one(q, q.rows[0][left[0] > left[1] ? 1 : 2]) },
  'geo.green-revolution/less-land': (q) => { const need = q.row('Wheat')[0]; return tenth(solve((x) => x * q.row('Old')[0], need) - solve((x) => x * q.row('New')[0], need)) },
  'geo.green-revolution/grain-each': ({ nums: [p, g, kg] }) => whole(solve((x) => x * p / kg, g)),
  'geo.city-size/by-rank': ({ nums: [top, n] }) => tenth(solve((x) => { let all = 0; for (let i = 0; i < n; i++) all += x; return all }, top)),
  'geo.city-size/enough': ({ nums: [need, each] }) => least((n) => n * each >= need),
  'geo.city-size/which-kind': (q) => one(q, cell(q, 2, 1) * 3 > cell(q, 1, 1) ? /rank-size/ : /towers/),
  'geo.city-shape/share-land': ({ nums: [land, floors, each] }) => whole(land / floors / each),
  'geo.city-shape/bus-lane': (q) => { const [buses, on] = q.row('Bus lane'), [cars, inside] = q.row('Car lane'); return least((n) => n * cars * inside >= buses * on - 1e-6) },

  'geo.supply-chain/each-item': ({ nums: [cost, pairs] }) => tenth(solve((x) => x * pairs / 100, cost)),
  'geo.supply-chain/detour': ({ nums: [km, speed] }) => tenth(solve((days) => days * 24 * speed, km)),
  'geo.supply-chain/plant': (q) => { const a = q.row('Goes in')[0], b = q.row('Comes out')[0], bill = [b, a, (a + b) / 2], low = Math.min(...bill); return one(q, [/^Next to the (?!buyers)/, /buyers/, /Halfway/][bill.indexOf(low)]) },
  'geo.trade/gives-up': (q) => { const [, rice, cloth] = /grow (\d+) tons of rice or weave (\d+)/.exec(q.all)!.map(Number); return tenth(solve((x) => x * cloth, rice)) },
  'geo.trade/tariff': ({ nums: [n, price, t] }) => { let owed = 0; for (let i = 0; i < n; i++) owed += price * t; return owed / 100 },
  'geo.trade/who-makes': (q) => { const what = /make the (\w+)/.exec(q.all)![1], c = q.rows[0].findIndex((h) => h.toLowerCase() === what), gives = [1, 2].map((r) => cell(q, r, 3 - c) / cell(q, r, c)); if (gives[0] === gives[1]) throw new Error('no gain'); return one(q, q.rows[gives[0] < gives[1] ? 1 : 2][0]) },
  'geo.development/per-person': ({ nums: [g, p] }) => whole(solve((x) => x * p * 1e6, g * 1e9)),
  'geo.development/buys': (q) => { const pay = q.nums[0], here = cell(q, 1, 1), there = cell(q, 2, 1); return whole(solve((x) => x / here, pay / there)) },

  'geo.climate/cooler': ({ nums: [t, h, each] }) => tenth(t - solve((x) => x / each, h, 1000)),
  'geo.climate/which-half': (q) => { const h = heights(q), gap = h.Jul - h.Jan; return one(q, Math.abs(gap) < 5 ? /^Close/ : gap > 0 ? /north/ : /south/) },
  'geo.rivers/well-dry': (q) => whole(solve((y) => y * q.row('Pumped')[0] - y * q.row('Rain')[0], q.row('Water')[0] * 12)),
  'geo.rivers/flood-odds': (q) => { const p = Number(/a (\d+)% chance/.exec(q.all)![1]), n = Number(/river for (\d+) years/.exec(q.all)![1]); let hit = 0, dry = 1; for (let i = 0; i < n; i++) { hit += dry * p / 100; dry -= dry * p / 100 } return whole(hit * 100) },
  'geo.plates/drift': ({ nums: [c, m, cm] }) => whole(c * (m * 1e6) / cm),
  'geo.plates/island': ({ nums: [s, d] }) => tenth(solve((my) => my * 1e6 * s / 100_000, d, 1e4)),
}
