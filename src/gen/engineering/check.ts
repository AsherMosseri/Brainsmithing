// Every made question of Engineering, worked out again from what's printed: by
// trying values until one fits, counting one at a time, or playing it out, and
// not by the formula the question was made with. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** To the places asked for, by way of the written number. */
const cut = (x: number, places: number): number => { const [w, d = ''] = x.toFixed(places + 6).split('.'), keep = Number(`${w}${d.slice(0, places)}`), up = Number(d[places]) >= 5; return (keep + (up ? 1 : 0)) / 10 ** places }
const whole = (x: number): number => cut(x, 0), tenth = (x: number): number => cut(x, 1), cent = (x: number): number => cut(x, 2)
/** The x from 0 up where a rising sum reaches what's wanted, by halving. */
function solve(rises: (x: number) => number, want: number, most = 1e7): number { let lo = 0, hi = most; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (rises(mid) < want) lo = mid; else hi = mid } return (lo + hi) / 2 }
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
const first = (xs: readonly number[]): number => xs[0]
/** Done `n` times over. */
const times = (n: number, x: number, step: (x: number) => number): number => { for (let i = 0; i < n; i++) x = step(x); return x }
/** The numbers of a table without its heads: a row each. */
const cells = (q: Printed): number[][] => q.rows.slice(1).map((r) => r.slice(1).map((c) => Number(c.replace(/[^\d.]/g, '') || NaN)))
/** How stiff a bar is, cut into thin layers: each one's width times its distance from the middle, squared. A hollow is left out. */
function stiff(wide: number, deep: number, hole = 0): number { const n = 20_000, h = deep / n; let s = 0; for (let i = 0; i < n; i++) { const y = -deep / 2 + (i + 0.5) * h; s += (Math.abs(y) < hole / 2 ? wide - hole : wide) * y * y * h } return s }
/** The options that are the best by a count, the least or the most. */
const best = (q: Printed, value: (name: string) => number, most: boolean): string => { const v = q.options.map(value), top = most ? Math.max(...v) : Math.min(...v); if (v.filter((x) => Math.abs(x - top) < 1e-9).length !== 1) throw new Error('a tie'); return q.options[v.indexOf(top)] }
/** A line graph's heights, out of its words. */
function heights(q: Printed): number[] {
  const each = Number(/lines across it are ([\d,]+) apart/.exec(q.all)![1].replace(/,/g, ''))
  return [...q.all.matchAll(/(\d+) s, (?:(no|\d+)( and a half)? spaces?|half a space)/g)].map((m) => each * (m[2] === undefined ? 0.5 : (m[2] === 'no' ? 0 : Number(m[2])) + (m[3] ? 0.5 : 0)))
}

export const CHECK_ENGINEERING: Checkers = {
  'eng.problem/meets': (q) => { const [kg, usd, cm] = q.nums; return q.rows.slice(1).filter((_, i) => { const [a, b, c] = cells(q)[i]; return !(a > kg) && !(b > usd) && !(c > cm) }).map((r) => r[0]) },
  'eng.choose/total': (q) => { let n = 0; for (const [w, s] of cells(q)) for (let i = 0; i < w; i++) n += s; return n },
  'eng.choose/to-tie': (q) => { const c = cells(q), belt = total(c.map(([w, a]) => w * a)); for (let x = 0; x < 50; x++) if (c[0][0] * c[0][2] + c[1][0] * c[1][2] + c[2][0] * x === belt) return x; return -1 },
  'eng.choose/winner': (q) => best(q, (n) => { const at = q.rows[0].indexOf(n); return total(q.rows.slice(1).map((r) => Number(r[0].split('× ')[1]) * Number(r[at]))) }, true),
  'eng.prototype/every-mix': ({ nums: [a, b, c, n] }) => { let runs = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) runs += n; return runs },
  'eng.prototype/one-each': ({ nums: [a, b, c] }) => { const seen = new Set(['0,0,0']); for (let i = 0; i < a; i++) seen.add(`${i},0,0`); for (let i = 0; i < b; i++) seen.add(`0,${i},0`); for (let i = 0; i < c; i++) seen.add(`0,0,${i}`); return seen.size },
  'eng.test/lucky': ({ nums: [, k, n] }) => whole(times(n, 100, (x) => x - x / k)),
  'eng.test/needs': ({ nums: [p, n, bad] }) => { let more = 0; while ((n - bad - more - 1) / n * 100 >= p - 1e-9) more++; return more },

  'eng.measure/steady': (q) => { const block = q.nums[0], x = q.rows.map((r) => Number(r[1].replace(' mm', ''))); return cent(Math.abs(total(x.map((v) => v - block)) / x.length)) },
  'eng.measure/warm': ({ nums: [g, , t], ...q }) => { const m = Number(/is ([\d.]+) meters? long/.exec((q as Printed).all)![1]); let mm = 0; for (let i = 0; i < t; i++) mm += g * m; return cent(mm) },
  'eng.measure/which-tool': (q) => { const block = q.nums[0], c = cells(q), far = (k: number) => Math.abs(total(c.map((r) => r[k] - block))), span = (k: number) => Math.max(...c.map((r) => r[k])) - Math.min(...c.map((r) => r[k])), of = /precise\?/.test(q.all) ? span : far; return of(0) < of(1) ? 'Tool A' : 'Tool B' },
  'eng.caliper/two-scales': (q) => { let x = first(q.row('Slide')); const k = first(q.row('Line that meets')), step = first(q.row('One slide')); for (let i = 0; i < k; i++) x += step; return cent(x) },
  'eng.caliper/zero': (q) => cent(solve((x) => x + first(q.row('Closed')), first(q.row('On the part')))),
  'eng.caliper/dial': (q) => { const [bar, n] = /bar shows ([\d.]+) inches, and the needle is on (\d+)/.exec(q.all)!.slice(1).map(Number); return cut(bar + 0.1 * n / 100, 3) },
  'eng.caliper/wall': ({ nums: [o, i] }) => cent(solve((w) => i + w + w, o)),
  'eng.caliper/centers': ({ nums: [d, g] }) => cent(d / 2 + g + d / 2),
  'eng.fit/least-room': (q) => { const [h0, h1] = q.row('Hole'), [p0, p1] = q.row('Pin'); return cent(Math.min(...[h0, h1].flatMap((h) => [p0, p1].map((p) => h - p)))) },
  'eng.fit/stack': ({ nums: [n, t, e] }) => tenth(times(n, 0, (x) => x + t + e)),
  'eng.fit/good-parts': (q) => { const [d, e] = q.nums.map((x) => Math.round(x * 100)); return q.options.filter((o) => Math.abs(Math.round(Number(o.replace(' mm', '')) * 100) - d) <= e) },
  'eng.fit/how-fits': (q) => { const [[h0, h1], [p0, p1]] = cells(q).map((r) => r.map((x) => Math.round(x * 100))); let goes = 0, all = 0; for (let h = h0; h <= h1; h++) for (let p = p0; p <= p1; p++) { all++; if (p < h) goes++ } return one(q, goes === all ? /^Every pin slides/ : goes === 0 ? /pressed/ : /^Some/) },
  'eng.drawing/to-real': (q) => { const n = Number(/1:(\d+)/.exec(q.all)![1]), mm = Number(/is (\d+) mm long/.exec(q.all)![1]); return tenth(times(n, 0, (x) => x + mm / 10)) },
  'eng.drawing/to-paper': (q) => { const n = Number(/1:(\d+)/.exec(q.all)![1]), cm = Number(/is (\d+) cm long/.exec(q.all)![1]); return tenth(solve((mm) => mm * n / 10, cm)) },
  'eng.drawing/left-out': (q) => { const all = first(q.row('Whole')); return (all - first(q.row('Right'))) - first(q.row('Left')) },
  'eng.drawing/chain': (q) => { const n = q.nums[0], e = Number(/give or take ([\d.]+?)\.?(?:\n|$)/m.exec(q.all)![1]); return tenth(times(n, 0, (x) => x + e)) },

  'eng.material/swap': (q) => { const v = Number(/is (\d+) cm³ of metal/.exec(q.all)![1]), what = /made of (?:the )?(.+?), in grams/.exec(q.all)![1], row = q.rows.find((r) => r[0].toLowerCase() === what)!; return whole(solve((g) => g / Number(row[1]), v)) },
  'eng.material/stretch': (q) => { const [, b, a] = /as far does (?:the )?(.+?) bend as (?:the )?(.+?)\?/.exec(q.all)!, of = (n: string) => Number(q.rows.find((r) => r[0].toLowerCase() === n)![1].replace(' GPa', '')); return tenth(1 / of(b) / (1 / of(a))) },
  'eng.material/lightest-rod': (q) => best(q, (n) => { const [mpa, g] = cells(q)[q.rows.findIndex((r) => r[0] === n) - 1]; return 1000 / mpa * g }, false),
  'eng.beam/on-edge': ({ nums: [w, t] }) => tenth(stiff(t, w) / stiff(w, t)),
  'eng.beam/deeper': ({ nums: [d, e] }) => tenth(stiff(10, e) / stiff(10, d)),
  'eng.beam/longer': ({ nums: [a, s, b] }) => tenth(times(3, s, (x) => x * b / a)),
  'eng.beam/tube': (q) => { const a = q.nums[0], hole = Number(/hollow is (\d+) mm/.exec(q.all)![1]); return whole(stiff(a, a, hole) / stiff(a, a) * 100) },
  'eng.frame/bars': ({ nums: [j, m] }) => { let need = 1; for (let c = 3; c <= j; c++) need += 2; return need - m },
  'eng.frame/hanging': (q) => { const w = q.rows.map((r) => Number(r[1].replace(' kg', ''))); let sum = 0; for (let i = 2; i >= (/above the top bucket/.test(q.all) ? 0 : 1); i--) sum += w[i]; return sum },
  'eng.frame/corner-bar': (q) => { // Move the top a little and measure the bar again.
    const from = /bottom left/.test(q.all) ? 0 : 1, move = /top to the right/.test(q.all) ? 0.01 : -0.01, long = Math.hypot((1 - from) + move - from, 1); return one(q, long > Math.SQRT2 ? /pulled/ : /squeezed/) },
  'eng.load/factor': (q) => tenth(solve((f) => f * first(q.row('It has')), first(q.row('A hook')))),
  'eng.load/allowed': ({ nums: [b, f] }) => whole(solve((x) => x * f, b)),
  'eng.load/must-hold': ({ nums: [n, p, t, f] }) => { let kg = t; for (let i = 0; i < n; i++) kg += p; return times(f, 0, (x) => x + kg) },
  'eng.load/one-goes': ({ nums: [w, n] }) => whole(solve((x) => x * (n - 1), w)),

  'eng.crack/shaft-swings': (q) => { const [n, h] = q.nums, d = Number(/in (\d+) days/.exec(q.all)![1]); let s = 0; for (let i = 0; i < d; i++) s += n * h * 60; return tenth(s / 1e6) },
  'eng.crack/retire': (q) => { const [all, , f, day] = q.nums; let left = all / f, days = 0; while (left >= day - 1e-9) { left -= day; days++ } return days },
  'eng.wear/buckle': ({ nums: [a, f, b] }) => whole(solve((x) => x * b * b, f * a * a)),
  'eng.wear/rust-years': ({ nums: [t, m, need] }) => whole(solve((y) => y * m, t - need)),
  'eng.wear/chain-worn': ({ nums: [step, n, now] }) => tenth((now / n - step) / step * 100),
  'eng.join/edge': (q) => { const n = Number(/row of (\d+) bolts/.exec(q.all)![1]), d = Number(/each (\d+) mm wide/.exec(q.all)![1]); let at = 2 * d; for (let i = 1; i < n; i++) at += 4 * d; return at + 2 * d },
  'eng.join/glue-area': ({ nums: [f, s, k] }) => tenth(solve((a) => a * s / k, f)),
  'eng.join/nut-turns': ({ nums: [p, mm] }) => { let n = 0; while (n * p < mm - 1e-6) n++; return n },
  'eng.print/layer-count': ({ nums: [mm, h] }) => { let n = 0; while (n * h < mm - 1e-6) n++; return n },
  'eng.print/hole-room': ({ nums: [d, g] }) => tenth((d / 2 + g) * 2),
  'eng.print/wall-share': ({ nums: [a, n, w] }) => { let area = 0, side = a; for (let i = 0; i < n; i++) { area += 4 * w * (side - w); side -= 2 * w } return whole(area / (a * a) * 100) },
  'eng.print/left-across': (q) => whole(solve((p) => p / 100 * first(q.row('Pulled along')), first(q.row('Pulled apart')))),

  'eng.drive/under-load': (q) => { // Down the straight line from top speed to a standstill.
    const top = first(q.row('Speed')), jam = first(q.row('Torque')), load = first(q.row('Your load')); return whole(solve((n) => -jam * (1 - n / top), -load, top)) },
  'eng.drive/ratio': (q) => { const got = first(q.row('The motor')) * (1 - first(q.row('The gears')) / 100); return whole(solve((r) => r * got, first(q.row('The arm')))) },
  'eng.drive/swing': ({ nums: [n, deg] }) => cent(solve((s) => s * n * 360 / 60, deg)),
  'eng.motion/screw-time': ({ nums: [l, n, d] }) => tenth(solve((s) => s / 60 * n * l, d)),
  'eng.motion/drum': ({ nums: [d, n, pi] }) => { let cm = 0; for (let i = 0; i < n * 2; i++) cm += pi * d / 2; return tenth(cm) },
  'eng.motion/rack': ({ nums: [t, p, n] }) => { let mm = 0; for (let i = 0; i < t * n; i++) mm += p; return mm },
  'eng.motion/crank': (q) => { // Turn the shortest bar around, and see if the other two can always reach.
    const a = first(q.row('Shortest')), [b, c, d] = q.row('The others'), turns = (held: number, x: number, y: number) => { for (let i = 0; i < 720; i++) { const t = i * Math.PI / 360, gap = Math.hypot(held - a * Math.cos(t), a * Math.sin(t)); if (gap > x + y || gap < Math.abs(x - y)) return false } return true }
    const every = [turns(b, c, d), turns(c, b, d), turns(d, b, c)]; if (new Set(every).size !== 1) throw new Error('it depends on the bar held'); return every[0] ? 'Yes' : 'No' },
  'eng.feedback/push': (q) => { let p = 0; for (let at = first(q.row('The arm')); at < first(q.row('The mark')); at++) p += first(q.row('Gain')); return p },
  'eng.feedback/droop': ({ nums: [k, f] }) => tenth(solve((d) => d * k, f)),
  'eng.feedback/steps': ({ nums: [d, p, n] }) => tenth(times(n, d, (x) => x - x * p / 100)),
  'eng.feedback/cycle': ({ nums: [lo, hi, up, down] }) => tenth(solve((m) => lo + m * up, hi, 1e4) + solve((m) => m * down, hi - lo, 1e4)),
  'eng.feedback/read-graph': (q) => {
    const v = heights(q), goal = Number(/go to (\d+) degrees/.exec(q.all)![1]), end = v.at(-1)!, over = v.some((x) => x > goal), late = v.slice(3)
    return one(q, !over && end === goal ? /eases in/ : !over ? /stops before/ : Math.max(...late) - Math.min(...late) >= Math.max(...v) - Math.min(...v.slice(2)) ? /both ways/ : /settles/)
  },
  'eng.wire/lost': (q) => { const [a, m] = q.nums, o = Number(/has ([\d.]+) ohms/.exec(q.all)![1]); return cent(a * m * o + a * m * o) },
  'eng.wire/motor-gets': (q) => tenth(solve((v) => v + first(q.row('Current')) * first(q.row('Wire')) * first(q.row('Resistance')), first(q.row('Battery')))),
  'eng.wire/which-fuse': (q) => { const wire = first(q.row('The wire')), draw = first(q.row('The motor')), ok = q.options.filter((o) => parseFloat(o) > draw && parseFloat(o) <= wire); if (ok.length !== 1) throw new Error(`${ok.length} fuses fit`); return ok[0] },

  'eng.reliable/all-work': ({ nums: [n, p] }) => whole(times(n, 100, (x) => x - x * (100 - p) / 100)),
  'eng.reliable/spare': ({ nums: [f] }) => cent((100 - f) + f * (100 - f) / 100),
  'eng.reliable/best-fix': (q) => best(q, (n) => q.rows.reduce((all, r) => all * (r[0] === n ? 99 : Number(/\d+/.exec(r[1])![0])), 1), true),
  'eng.weight/height': (q) => { const c = cells(q); return tenth(solve((h) => total(c.map(([w, y]) => w * (h - y))), 0, 1000)) },
  'eng.weight/reach': ({ nums: [m, a, b] }) => tenth(solve((x) => x * b, m * a)),
  'eng.weight/budget': (q) => { const [max, keep] = q.nums; return tenth(solve((x) => x + keep + total(q.rows.map((r) => Number(r[1].replace(' kg', '')))), max, 100)) },
  'eng.weight/steady': ({ nums: [t, h] }) => cent(t / 2 / h),
  'eng.cost/each': ({ nums: [s, c, n] }) => cent((s + n * c) / n),
  'eng.cost/cross': (q) => { const p = first(q.row('3D')), s = first(q.row('Mold')), m = first(q.row('Molded')); return whole(solve((n) => n * p - n * m, s)) },
  'eng.cost/screws': (q) => { const [n, s] = q.nums, k = Number(/needs only (\d+)/.exec(q.all)![1]), u = Number(/making ([\d,]+) boxes/.exec(q.all)![1].replace(/,/g, '')); return tenth(n * s * u / 3600 - k * s * u / 3600) },
  'eng.cost/which-way': (q) => { const n = q.nums[0]; return best(q, (w) => { const [set, each] = cells(q)[q.rows.findIndex((r) => r[0] === w) - 1]; return set + n * each }, false) },
  'eng.honest/pounds': ({ nums: [p] }) => whole(times(p, 0, (x) => x + 4.45)),
}
