// Every made question of Earth and space, worked out again from what's printed:
// by halving year by year, sending two waves off and timing them, drawing a cliff's
// rock from the rows of letters, trying numbers until one fits. Never by the
// formula it was made with. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp | string): string => { const all = q.options.filter((o) => (typeof has === 'string' ? o === has : has.test(o))); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** To the places asked for, by way of the written number. */
const cut = (x: number, places: number): number => { const [w, d = ''] = Math.abs(x).toFixed(places + 6).split('.'), keep = Number(`${w}${d.slice(0, places)}`), up = Number(d[places]) >= 5; return Math.sign(x) * (keep + (up ? 1 : 0)) / 10 ** places }
const whole = (x: number): number => cut(x, 0), tenth = (x: number): number => cut(x, 1)
/** The x from 0 up where a rising sum reaches what's wanted, by halving. */
function solve(rises: (x: number) => number, want: number, most = 1e10): number { let lo = 0, hi = most; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (rises(mid) < want) lo = mid; else hi = mid } return (lo + hi) / 2 }
const again = (n: number, f: (x: number) => number, from: number): number => { let x = from; for (let i = 0; i < n; i++) x = f(x); return x }
const cell = (q: Printed, r: number, c: number): number => { const n = Number(q.rows[r][c].replace(/−/g, '-').replace(/[^\d.-]/g, '')); if (!Number.isFinite(n)) throw new Error(q.rows[r][c]); return n }
const say = (n: number): string => n.toLocaleString('en-US')
/** "7:05 PM" in minutes after midnight, and the first few in a text. */
const times = (s: string): number[] => [...s.matchAll(/(\d+):(\d\d) (AM|PM)/g)].map((m) => Number(m[1]) % 12 * 60 + Number(m[2]) + (m[3] === 'PM' ? 720 : 0))
const sorted = (xs: readonly number[]): number[] => [...xs].sort((a, b) => a - b)

/** What was there before what, from the rows of letters alone: under is older, and a cut is younger than what it's cut into. */
function story(q: Printed): string[] {
  const g = q.code.map((l) => l.split(' ')), layers = [...new Set(g.flat())].filter((c) => c !== 'X' && c !== '|'), older = new Set<string>(), put = (a: string, b: string) => { if (a !== b) older.add(`${a}${b}`) }
  const cutBy = g.flat().includes('X') ? 'X' : g.flat().includes('|') ? '|' : '~', sloped = g.filter((r) => new Set(r).size > 1)
  g.forEach((r, y) => r.forEach((c, x) => {
    const under = g[y + 1]?.[x], beside = [r[x - 1], r[x + 1]]
    if (c === 'X' || c === '|') { for (const b of beside) put(b, c) } else if (under) put(under, c)
  }))
  // Tilted rock was all there before it was tilted, and what lies flat across it wasn't.
  if (cutBy === '~') for (const l of layers) if (sloped.some((r) => r.includes(l))) put(l, '~'); else put('~', l)
  const left = new Set([...layers, cutBy]), out: string[] = []
  while (left.size) { const free = [...left].filter((c) => ![...left].some((o) => older.has(`${o}${c}`))); if (free.length !== 1) throw new Error(`${free.length} could come next: ${q.code.join(' / ')}`); out.push(free[0]); left.delete(free[0]) }
  return out
}
/** A chart's points, out of its words: how high each is, in its own numbers. */
function heights(q: Printed): [string, number][] {
  const [, each, base] = /lines across it are ([\d.]+) apart, starting from ([\d.]+)/.exec(q.all)!.map(Number), told = /The points are up: (.*?)\.(?:\n|$)/.exec(q.all)![1]
  return told.split('; ').map((x) => { const [name, up] = x.split(', '), m = /^(?:(no|\d+)( and a half)? spaces?|half a space)$/.exec(up); if (!m) throw new Error(up); return [name, base + each * (m[1] === undefined ? 0.5 : (m[1] === 'no' ? 0 : Number(m[1])) + (m[2] ? 0.5 : 0))] })
}
/** The first whole or tenth of a km where S comes that long after P. */
const farOff = (p: number, s: number, wait: number): number => solve((km) => km / s - km / p, wait, 1e5)
const dots = (q: Printed): Record<string, [number, number]> => Object.fromEntries([...q.all.matchAll(/Point ([A-Z]) is (.*?)\./g)].map((m) => [m[1], [Number(/(\d+) squares? right/.exec(m[2])?.[1] ?? 0), Number(/(\d+) squares? up/.exec(m[2])?.[1] ?? 0)]]))
const leap = (y: number): boolean => new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1
/** The Sun's height at noon where it's right overhead at `sun`, by walking toward it a tenth of a degree at a time. */
const noon = (lat: number, sun: number): number => { let up = 900, x = Math.round(lat * 10); const to = Math.round(sun * 10); while (x !== to) { x += Math.sign(to - x); up-- } return up / 10 }

export const CHECK_EARTH: Checkers = {
  'earth.rocks/mud': (q) => { const [rate] = q.row('Mud'), [left] = q.row('Buried'), [thick] = q.row('The layer'); return solve((ky) => ky * 1000 * rate / 1000 * left / 100, thick, 1e6) },
  'earth.layers/cliff': (q) => { const said: Record<string, RegExp> = { X: /^Melted rock/, '|': /breaks and slips/, '~': /are tilted/ }; return story(q).map((c) => one(q, said[c] ?? `Layer ${c} is laid down`)).join(' → ') },
  'earth.layers/younger': (q) => { const l = / younger than ([A-F])/.exec(q.all)![1], all = story(q).filter((c) => /[A-FX]/.test(c)); return all.length - 1 - all.indexOf(l) },
  // Back through time ten million years at a time, for as long as all three are alive.
  'earth.layers/overlap': (q) => { let oldest = 0; for (let t = 0; t < 1000; t += 10) if (q.rows.slice(1).every((_, i) => t <= cell(q, i + 1, 1) && t >= cell(q, i + 1, 2))) oldest = t; return oldest },
  'earth.clock/counted': (q) => { const left = cell(q, 0, 1), all = left + cell(q, 1, 1), half = cell(q, 2, 1); let age = 0, n = all; while (n > left) { n /= 2; age += half } if (n !== left) throw new Error('uneven'); return age },
  'earth.clock/ash-gap': (q) => { const half = Number(/half-life(?: of carbon-14 is| of) ([\d,]+) years/.exec(q.all)![1].replace(/,/g, '')); let t = 0, share = q.row('Upper')[0]; const goal = q.row('Lower')[0]; while (share > goal) { share /= 2; t += half } return t },
  'earth.clock/left-now': ({ nums: [n, half, years] }) => { let left = n; for (let t = half; t <= years; t += half) left -= left / 2; return whole(left) },
  'earth.deep-time/in-model': (q) => { const long = Number(/Let .*?(\d+) (?:yards|meters|hours|cm|days|pages)/.exec(q.all)![1]), of = / in (yards|cm|minutes|mm|days|pages)\?/.exec(q.all)![1], per = { yards: 1, cm: 100, minutes: 60, mm: 10, days: 1, pages: 1 }[of]!, ago = Number(/about ([\d,]+) million years ago/.exec(q.all)![1].replace(/,/g, '')); return tenth(solve((x) => x / (long * per) * 4540, ago)) },
  'earth.deep-time/one-step': (q) => { const n = q.nums[0], all = /in each centimeter/.test(q.all) ? 100 * n : /in each second/.test(q.all) ? 60 * n : n; return tenth(solve((x) => x * all, 4540)) },

  'earth.inside/small-earth': (q) => { const [across, ball] = q.nums, km = q.nums.at(-1)!; return cut(solve((mm) => mm / (ball * 10) * across, km), 2) },
  'earth.inside/heavy-core': (q) => { const [all] = q.row('Average'), [rock, part] = q.row('Its rock'); return tenth(solve((x) => rock * part / 100 + x * (1 - part / 100), all)) },
  'earth.edges/slab': (q) => { const step = cell(q, 1, 0), deep = cell(q, 1, 1), km = Number(/A city lies (\d+) km from the trench\. How/.exec(q.all)![1]); let x = 0, d = 0; while (x < km) { x += step; d += deep } if (x !== km) throw new Error('not a step'); if (d > 600 || deep >= step) throw new Error(`no plate is at ${d} km there`); return d },
  'earth.edges/parting': ({ nums: [km, my, cm] }) => { const v = 2 * km * cm / (my * 1e6); if (v < 0.99 || v > 15.01) throw new Error(`no ridge opens ${v} cm a year`); return tenth(v) },
  'earth.edges/which-edge': (q) => one(q, q.row('Deepest')[0] > 100 ? /dives under/ : /none/.test(q.rows[1][1]) ? /slide past/ : /pull apart/),
  // Nor may a wait times a speed, the likely mistake, come to it.
  'earth.quakes/how-far': (q) => { const p = q.row('P waves')[0], s = q.row('S waves')[0], wait = q.row('Time')[0], km = whole(farOff(p, s, wait)); if ([p, s, p - s].some((v) => Math.abs(v * wait - km) < 1)) throw new Error('a wrong way comes out right'); return km },
  'earth.quakes/energy': (q) => { const [low, high] = [...q.all.matchAll(/(\d\.\d)/g)].map((m) => Number(m[1])), by = /energy came out/.test(q.all) ? 32 : 10; let x = 1; for (let m = low; m < high - 0.01; m++) x *= by; return x },
  'earth.quakes/head-start': (q) => { const [near, speed, km] = q.nums; let t = 0; while (t * speed < km) t++; return t - near },
  // The spot whose three distances, in squares, are the three waits.
  'earth.quakes/center': (q) => { const at = dots(q), off = (n: string) => ['A', 'B', 'C'].reduce((m, s, i) => m + Math.abs(Math.hypot(at[n][0] - at[s][0], at[n][1] - at[s][1]) - cell(q, i + 1, 1)), 0), best = ['P', 'Q', 'R'].sort((a, b) => off(a) - off(b)); if (off(best[0]) > 0.2 || off(best[1]) < 2) throw new Error('not one spot'); return best[0] },
  'earth.volcanoes/swell': ({ all }) => { const v = Number(/fills (\d+) liters?/.exec(all)![1]), deep = Number(/under (\d+) times/.exec(all)![1]), top = Number(/pressure is (\d+) times/.exec(all)?.[1] ?? 1); return whole(solve((x) => x * top, v * deep)) },
  'earth.volcanoes/steam': (q) => { const [m, kg] = q.row('Magma'), [w] = q.row('Water'), [each] = q.row('Steam'); let v = 0; for (let i = 0; i < m; i++) v += kg * w * each / 100; return whole(v) },
  'earth.volcanoes/which-bursts': (q) => { const thick = cell(q, 1, 1) > cell(q, 1, 2) ? 1 : 2; if (cell(q, 2, thick) <= cell(q, 2, 3 - thick)) throw new Error('mixed'); return one(q, q.rows[0][thick]) },

  'earth.wind/front': ({ nums: [km, v] }) => whole(solve((m) => m * v / 60, km)),
  // Step off from the middle of the edge, the way the air is going, and see where it came from.
  'earth.wind/wind-from': (q) => {
    const g = q.code.map((l) => l.trim().split(/ +/).map(Number)), mid = g[1][1], low = mid < g[0][0], spin = low === /Canada/.test(q.all) ? 1 : -1, spot = { north: [0, 1], east: [1, 0], south: [0, -1], west: [-1, 0] }[/along the (\w+) edge/.exec(q.all)![1]]!
    const goes = [-spin * spot[1], spin * spot[0]]
    if (!g.flat().every((x, i) => i === 4 || (low ? x > mid : x < mid))) throw new Error('not a high or a low')
    return one(q, `The ${goes[0] > 0 ? 'west' : goes[0] < 0 ? 'east' : goes[1] > 0 ? 'south' : 'north'}`)
  },
  'earth.wind/which-front': (q) => { const jump = cell(q, 3, 1) - cell(q, 2, 1), turned = q.rows[2][2] !== q.rows[3][2]; if (turned !== Math.abs(jump) >= 4) throw new Error('half a front'); return one(q, !turned ? /^No/ : jump < 0 ? /cold/ : /warm/) },
  'earth.dew/how-full': (q) => { const t = /air is at (\d+)°C/.exec(q.all)![1], g = Number(/has ([\d.]+) grams/.exec(q.all)![1]); return whole(solve((x) => x / 100 * q.row(`${t}°C`)[0], g)) },
  'earth.dew/dew-point': (q) => { const [, t, full] = /air is at (\d+)°C, and the relative humidity is (\d+)%/.exec(q.all)!, g = q.row(`${t}°C`)[0] * Number(full) / 100, off = q.rows.slice(1).map((r, i) => [Math.abs(cell(q, i + 1, 1) - g), Number(/\d+/.exec(r[0])![0])]).sort((a, b) => a[0] - b[0]); if (off[1][0] < 3 * off[0][0]) throw new Error('between two lines'); return off[0][1] },
  'earth.dew/comes-out': (q) => { const [, room, t, full] = /room of (\d+) cubic meters is at (\d+)°C and (\d+)%/.exec(q.all)!.map(Number), cold = Number(/cools to (\d+)°C/.exec(q.all)![1]), had = q.row(`${t}°C`)[0] * full * room, stays = q.row(`${cold}°C`)[0] * 100 * room; return whole((had - stays) / 100) },
  'earth.storms/coming': (q) => { const [a, m, b, five] = q.nums; if (a > 10 * five) throw new Error('too far to hear'); return whole(solve((v) => v / 60 * m * five, a - b)) },
  'earth.storms/wait-more': (q) => { const t = times(q.all), last = Math.max(...t.slice(0, 3)); let now = t[3], n = 0; while (now < last + 30) { now++; n++ } return n },
  'earth.storms/damage': (q) => { const [a] = q.row('Storm P'), [b] = q.row('Storm Q'); return tenth(again(8, (x) => x * b, 1) / again(8, (x) => x * a, 1)) },
  'earth.tides/under-keel': (q) => { const [deep, draft] = q.nums, ask = times(q.all).at(-1)!, row = q.rows.findIndex((r) => times(r[1])[0] === ask); const left = tenth(deep + cell(q, row, 2) - draft); if ([deep, draft, cell(q, row, 2)].includes(left)) throw new Error('can be copied off the page'); return left },
  'earth.tides/later': (q) => { const days = Number(/In (\d+) days/.exec(q.all)![1]); let t = 0; for (let i = 0; i < days; i++) t += 24 * 60 + 50; return t - days * 1440 },
  'earth.tides/which-day': (q) => { const swing = [1, 2, 3].map((r) => cell(q, r, 1) - cell(q, r, 2)), want = /full or a new/.test(q.all) ? Math.max(...swing) : Math.min(...swing); return one(q, `The ${q.rows[swing.indexOf(want) + 1][0]}`) },

  'earth.trend/decades': (q) => { const add = (c: number) => [1, 2, 3, 4].reduce((n, r) => n + Math.round(cell(q, r, c) * 10), 0); return tenth((add(3) - add(1)) / 40) },
  'earth.trend/whole-line': (q) => { const v = heights(q).map(([, y]) => y), half = (xs: number[]) => xs.reduce((a, b) => a + b, 0), gap = (half(v.slice(4)) - half(v.slice(0, 4))) / 4; if (Math.abs(gap) > 0.25 && Math.abs(gap) < 1.25) throw new Error('could be either')
    // They have to have started at a peak if they say it cooled, and at a dip if they say it warmed.
    const [, year, says] = /Since \d\d(\d\d) it’s (cooled|warmed)/.exec(q.all)!, i = heights(q).findIndex(([n]) => n.endsWith(year)), up = says === 'cooled' ? 1 : -1; if (![i - 1, i + 1].every((x) => up * (v[i] - v[x]) >= 0) || up * (v[i] - half(v) / 8) < 0.7 || up * (v[i] - v[7]) <= 0) throw new Error('not a high or a low point')
    return one(q, gap > 1 ? /has warmed/ : gap < -1 ? /has cooled/ : /stayed about/) },
  'earth.trend/picker': (q) => {
    const at = Object.fromEntries(q.rows.slice(1).flatMap((r) => [[r[0], Number(r[1])], [r[2], Number(r[3])]])) as Record<string, number>, avg = (ys: number[]) => ys.reduce((n, y) => n + at[y], 0) / ys.length
    const fair = q.options.filter((o) => {
      const fell = /fell by ([\d.]+) from (\d+) to 2019/.exec(o), more = /average ([\d.]+) more/.exec(o)
      if (fell) { if (Math.abs(at[fell[2]] - at[2019] - Number(fell[1])) > 0.051) throw new Error(o); return avg([2017, 2018, 2019]) <= avg([2010, 2011, 2012]) }
      if (more) return Math.abs(avg([2017, 2018, 2019]) - avg([2010, 2011, 2012]) - Number(more[1])) < 0.051
      const odd = /^(\d{4}) was far/.exec(o); if (odd) return at[odd[1]] - Math.max(at[Number(odd[1]) - 1], at[Number(odd[1]) + 1]) > 2
      return true
    })
    const out = q.options.filter((o) => !fair.includes(o)); if (out.length !== 1) throw new Error('not one'); return out[0]
  },
  'earth.warming/more-than': (q) => { const old = Number(/it, (\d+) of every million/.exec(q.all)![1]), now = Number(/2026 it was (\d+)/.exec(q.all)![1]); return whole(solve((p) => old + old * p / 100, now)) },
  'earth.warming/filling': (q) => { const now = q.row('In the air')[0], step = q.row('Added')[0] - q.row('Soaked')[0], goal = Number(/will it be (\d+)\?/.exec(q.all)![1]); return whole(solve((y) => now + y * step, goal)) },
  'earth.sure/loop': ({ nums: [start, back] }) => { let sum = 0, bit = start; for (let i = 0; i < 400; i++) { sum += bit; bit *= back } return tenth(sum) },
  'earth.sure/doublings': (q) => { const per = q.nums[0], [, a, b] = /from (\d+) to ([\d,]+) parts/.exec(q.all)!.map((x) => Number(x.replace(/,/g, ''))); let x = a, t = 0; while (x < b) { x += x; t += per } if (x !== b) throw new Error('not doubled'); return tenth(t) },
  // What each loop does was worked out by hand, from its first words and its end.
  'earth.sure/push-or-hold': (q) => one(q, /gives off (?:more|less) heat to space|more dries up|start to sweat/.test(q.all) ? /against/ : /Snow melts early|more water vapor|Sea ice spreads|less grass can grow/.test(q.all) ? /adds/ : /nothing/),

  'earth.seasons/noon': (q) => { const sun = /23\.4° north/.test(q.all) ? 23.4 : /23\.4° south/.test(q.all) ? -23.4 : 0, [, lat, side] = /at noon at (\d+)° (north|south)\?/.exec(q.all)!; return tenth(noon(Number(lat) * (side === 'north' ? 1 : -1), sun)) },
  // Over the pole from the spot under the Sun, until it's 90 degrees away.
  'earth.seasons/midnight-sun': ({ nums: [t] }) => { let gone = Math.round((90 - t) * 10), lat = 900; while (gone < 900) { gone++; lat-- } return lat / 10 },
  'earth.seasons/which-days': (q) => { const north = /° north/.test(q.all), june = /late June/.test(q.all), dec = /late December/.test(q.all); return one(q, !june && !dec ? /^About/ : june === north ? /over/ : /under/) },
  'earth.moon/days-to': (q) => { const names = /spaced: (.*?)\./.exec(q.all)![1].split(', '), [, a, b] = /from a (.*?) to the next (.*?)\?/.exec(q.all)!; let i = names.indexOf(a), t = 0; do { i = (i + 1) % 8; t += 29.5 / 8 } while (names[i] !== b); return tenth(t) },
  // Angles around the Earth: the Moon's from the Sun's, and which way you face at that hour.
  'earth.moon/where-now': (q) => { const [, phase, when] = /a (new moon|first quarter|full moon|last quarter), and it’s (\w+)/.exec(q.all)!, moon = { 'new moon': 0, 'first quarter': 90, 'full moon': 180, 'last quarter': 270 }[phase]!, you = { noon: 0, sunset: 90, midnight: 180, sunrise: 270 }[when]!, turn = (you - moon + 360) % 360; return one(q, { 0: /^High/, 90: /west/, 180: /Below/, 270: /east/ }[turn]!) },
  'earth.days/star-days': (q) => { const [a, b] = times(q.all); let t = a, n = 0; while (t > b) { t -= 4; n++ } return whole(n - (b - t) / 4) },
  'earth.days/leap-count': (q) => { const [, a, b] = /from (\d+) through (\d+)/.exec(q.all)!.map(Number); let n = 0; for (let y = a; y <= b; y++) if (leap(y)) n++; return n },
  'earth.days/slide': (q) => { const n = Number(/After (\d+) years/.exec(q.all)![1]), mine = /365\.25 days/.test(q.all) ? 3652500 : 3650000; return tenth(Math.abs(n * mine - n * 3652422) / 10_000) },
  'earth.days/is-leap': (q) => one(q, leap(Number(/year (\d+)/.exec(q.all)![1])) ? 'Yes' : 'No'),
  'earth.far/signal': (q) => { const km = Number(/is ([\d,.]+) million km/.exec(q.all)![1].replace(/,/g, '')), way = /answer get back/.test(q.all) ? 2 : 1; return whole(solve((m) => m * 18, km * way)) },
  'earth.far/model': (q) => { const ball = Number(/ball (\d+) cm/.exec(q.all)![1]); return tenth(solve((m) => m * 100 / ball * cell(q, 0, 1), cell(q, 1, 1))) },
  'earth.far/back-then': (q) => { const [born, now, ly] = q.nums; let y = now, age = now - born; for (let i = 0; i < ly; i++) { y--; age-- } if (y < born) throw new Error('not born'); return age },

  'earth.planets/earths-in': (q) => { const w = Number(/about ([\d.]+) times as wide/.exec(q.all)![1]), ball = (r: number) => 4 / 3 * Math.PI * r * r * r; return whole(ball(w / 2) / ball(0.5)) },
  'earth.planets/mars-clock': (q) => { const day = q.nums[0], n = q.nums.at(-1)!; let t = 0; for (let i = 0; i < n; i++) t += Math.round((day - 24) * 10); return t / 10 },
  'earth.planets/rock-or-gas': (q) => { const w = q.row('Width')[0], d = q.row('Density')[0]; if (w > 1 && d > 3000 && d < 5400) throw new Error('too light to be all rock'); return one(q, d > 3000 ? /^Rock/ : /^Gas/) },
  'earth.orbits/its-year': ({ all }) => { const a = Number(/at ([\d.]+) times/.exec(all)![1]); return tenth(solve((t) => t * t, a * a * a, 1e5)) },
  'earth.orbits/its-distance': ({ all }) => { const t = Number(/every ([\d.]+) years/.exec(all)![1]); return tenth(solve((a) => a * a * a, t * t, 1e4)) },
  'earth.orbits/the-trip': ({ all }) => { const far = Number(/, ([\d.]+) times as far/.exec(all)![1]), mid = (1 + far) / 2; return whole(solve((t) => t * t, mid * mid * mid, 1e4) * 6) },
  // An orbit's height on the far side, from its speed here: v² = 2/r − 1/a.
  'earth.orbits/burn': (q) => { const low = /lowest point it fires/.test(q.all), r = low ? 1 : 3, v = Math.sqrt(2 / r - 1 / 2) * (/pushing itself forward/.test(q.all) ? 1.02 : 0.98), far = 2 / (2 / r - v * v) - r; return one(q, far > (low ? 3 : 1) ? /far side.*higher/ : /far side.*lower/) },
  'earth.stars/lasts': (q) => { const [m] = q.row('Another'), [l] = q.row('It burns'); return whole(solve((t) => t * l / m, 10_000, 1e9)) },
  'earth.stars/cluster': (q) => { const gone = Number(/star of ([\d.]+) Suns or more/.exec(q.all)![1]), i = q.rows.findIndex((r, n) => n > 0 && Number(r[0]) === gone); return one(q, `Between ${say(cell(q, i, 1))} and ${say(cell(q, i + 1, 1))} million years`) },
  'earth.stars/goes-first': (q) => { const left = q.rows.slice(1).map((_, i) => [q.rows[i + 1][0], cell(q, i + 1, 1), cell(q, i + 1, 2)] as [string, number, number]), order = [...left].sort((a, b) => a[1] * b[2] - b[1] * a[2]); return one(q, order[0][0]) },
  'earth.starlight/stretched': ({ all }) => { const lab = Number(/light at (\d+) nan/.exec(all)![1]), seen = Number(/line is at (\d+)/.exec(all)![1]); return tenth(solve((p) => lab + lab * p / 100, seen)) },
  'earth.starlight/speed-away': ({ nums: [each, d] }) => { let v = 0; for (let i = 0; i < d; i++) v += each; return v },
  'earth.starlight/candle': ({ all }) => { const near = Number(/One is ([\d,]+) light/.exec(all)![1].replace(/,/g, '')), dim = Number(/looks ([\d,]+) times/.exec(all)![1].replace(/,/g, '')); return whole(solve((d) => (d / near) ** 2, dim, 1e6)) },
  'earth.starlight/what-elements': (q) => { const gone = /missing: ([\d, ]+)\./.exec(q.all)![1].split(', '), all = q.rows.slice(1), has = all.filter((r) => r[1].split(', ').every((l) => gone.includes(l))); if (new Set(has.flatMap((r) => r[1].split(', '))).size !== gone.length) throw new Error('a line left over'); return has.map((r) => r[0]) },
  'earth.worlds/how-wide': ({ all }) => { const w = Number(/star is ([\d,]+) thousand/.exec(all)![1].replace(/,/g, '')), dim = Number(/drops by ([\d.]+)%/.exec(all)![1]), km = whole(solve((d) => d * d / (w * w) * 100, dim, 1e5)); if (km > 280) throw new Error('wider than any planet known'); return km },
  // The longest year that lands on every dip that was seen, and misses only one.
  'earth.worlds/next-dip': (q) => { const days = /on days ([\d, ]+ and \d+)/.exec(q.all)![1].match(/\d+/g)!.map(Number), end = days.at(-1)!; for (let y = end; y > 0; y--) { const due: number[] = []; for (let d = days[0]; d <= end; d += y) due.push(d); if (days.every((d) => due.includes(d))) { if (due.length !== days.length + 1) throw new Error('more than one missed'); return y } } throw new Error('none') },
  'earth.worlds/read-dips': (q) => { const low = heights(q).filter(([, y]) => y < 100).map(([d]) => Number(d)); if (low.length !== 2) throw new Error('not two'); return sorted(low)[1] - sorted(low)[0] },
}
