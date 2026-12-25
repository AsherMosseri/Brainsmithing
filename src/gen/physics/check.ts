// Every made question of Physics, worked out again from what's printed: by
// taking small steps in time, by trying values until one fits, or by keeping a
// total, never by the formula the question was made with. Test code.

import type { Checkers, Printed } from '../plain/check/read.ts'

const one = (q: Printed, has: RegExp): string => { const all = q.options.filter((o) => has.test(o)); if (all.length !== 1) throw new Error(`${all.length} options for ${has}`); return all[0] }
/** To the places asked for, by way of the written number. */
const cut = (x: number, places: number): number => { const [w, d = ''] = x.toFixed(places + 6).split('.'), keep = Number(`${w}${d.slice(0, places)}`), up = Number(d[places]) >= 5; return (keep + (up ? 1 : 0)) / 10 ** places }
const whole = (x: number): number => cut(x, 0), tenth = (x: number): number => cut(x, 1), cent = (x: number): number => cut(x, 2)
/** The x from 0 up where a rising sum reaches what's wanted, by halving. */
function solve(rises: (x: number) => number, want: number, most = 1e7): number { let lo = 0, hi = most; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (rises(mid) < want) lo = mid; else hi = mid } return (lo + hi) / 2 }
/** Falls from rest in small steps, each at the speed in its middle: how far. */
function falls(t: number, g = 9.8): number { const n = 2000, dt = t / n; let v = 0, y = 0; for (let i = 0; i < n; i++) { y += (v + g * dt / 2) * dt; v += g * dt } return y }
const total = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
const first = (xs: readonly number[]): number => xs[0]
/** A line graph's points out of its words: seconds and height, in the title's unit. */
function points(q: Printed): { t: number; y: number }[] {
  const each = Number(/lines across it are ([\d,]+) apart/.exec(q.all)![1].replace(/,/g, ''))
  return [...q.all.matchAll(/(\d+) s, (?:(no|\d+)( and a half)? spaces?|half a space)/g)].map((m) => ({ t: Number(m[1]), y: each * (m[2] === undefined ? 0.5 : (m[2] === 'no' ? 0 : Number(m[2])) + (m[3] ? 0.5 : 0)) }))
}

export const CHECK_PHYSICS: Checkers = {
  'sci.phys.units/kmh': ({ nums: [v] }) => tenth(solve((x) => x * 60 * 60 / 1000, v)),
  'sci.phys.units/floor': ({ nums: [a, b] }) => whole((a * 100) * (b * 100)),
  'sci.phys.units/drip': ({ nums: [n, per, ml] }) => { let l = 0; for (let h = 0; h < 24; h++) l += n * 60 / per / ml; return tenth(l) },
  'sci.phys.speed/trip': (q) => { const [a, t1] = q.row('First'), [b, t2] = q.row('Second'), wait = first(q.row('Waiting')); return tenth(solve((v) => v * (t1 + t2 + wait) / 60, a + b)) },
  'sci.phys.speed/back': ({ nums: [d, a, b] }) => tenth((d + d) / (d / a + d / b)),
  'sci.phys.speed/steep': (q) => { const p = points(q), [, from, till] = /between (\d+) and (\d+)/.exec(q.all)!.map(Number), at = (t: number) => p.find((x) => x.t === t)!.y; return tenth((at(till) - at(from)) / (till - from)) },
  'sci.phys.speed/still': (q) => { const p = points(q), flat = p.slice(1).filter((x, i) => x.y === p[i].y); if (flat.length !== 1) throw new Error('not one flat part'); return one(q, new RegExp(`to ${flat[0].t} seconds`)) },
  'sci.phys.acceleration/gain': ({ nums: [u, v, t] }) => tenth(solve((a) => u + a * t, v)),
  'sci.phys.acceleration/stop': ({ nums: [v, t] }) => { const n = 1000, dt = t / n; let s = 0; for (let i = 0; i < n; i++) s += v * (1 - (i + 0.5) / n) * dt; return tenth(s) },
  'sci.phys.acceleration/area': (q) => { const p = points(q); return whole(total(p.slice(1).map((x, i) => (x.t - p[i].t) * (x.y + p[i].y) / 2))) },
  'sci.phys.falling/well': ({ nums: [t, g] }) => tenth(falls(t, g)),
  'sci.phys.falling/land': ({ nums: [h, g] }) => tenth(solve((t) => falls(t, g), h, 20)),
  'sci.phys.falling/ruler': ({ nums: [d, g] }) => cent(solve((t) => falls(t, g) * 100, d, 2)),
  'sci.phys.falling/up': ({ nums: [v, g] }) => { // Its height back at zero.
    const rise = (t: number) => v * t - falls(t, g); let lo = v / g, hi = 20; for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (rise(mid) > 0) lo = mid; else hi = mid } return tenth(lo) },
  'sci.phys.two-ways/walk': ({ nums: [a, b] }) => tenth(solve((c) => c * c, a * a + b * b)),
  'sci.phys.two-ways/river': ({ nums: [w, c, v] }) => tenth(c * solve((t) => t * v, w)),
  'sci.phys.two-ways/table': ({ nums: [h, v, g] }) => cent(v * solve((t) => falls(t, g), h, 5)),
  'sci.phys.no-push/steady': (q) => whole(first(q.row('Air')) + first(q.row('Rolling'))),
  'sci.phys.no-push/left-over': (q) => { const f = q.rows.map((r) => Number(/\d+/.exec(r[1])![0]) * (/right/.test(r[1]) ? 1 : -1)); return whole(Math.abs(total(f))) },
  'sci.phys.no-push/sign': ({ nums: [m, n, g] }) => tenth(solve((f) => f * n, m * g)),
  'sci.phys.no-push/next': ({ nums: [push, back], ...q }) => { let v = 5; for (let i = 0; i < 10; i++) v += (push - back) / 1000; return one(q as Printed, v > 5 ? /speeds up/ : v < 5 ? /slows down/ : /same speed/) },
  'sci.phys.force/robot': (q) => tenth(solve((a) => a * first(q.row('Robot')) + first(q.row('Rubbing')), first(q.row('Wheels')))),
  'sci.phys.force/car': ({ nums: [m, a] }) => whole(solve((f) => f / m, a)),
  'sci.phys.force/planet': (q) => { const m = Number(/mass of ([\d.]+) kg/.exec(q.all)![1]), where = /weigh (on \w+(?: \w+)?),/.exec(q.all)![1]; return tenth(solve((f) => f / first(q.row(where.replace('on', 'On'))), m)) },
  'sci.phys.force/lift': ({ nums: [m, a, g] }) => tenth(solve((f) => (f - m * g) / m, a) || 0),
  'sci.phys.pairs/skaters': (q) => { const a = Number(/at ([\d.]+) m/.exec(q.all)![1]); return tenth(solve((x) => x * first(q.row('Loaded sled B')), a * first(q.row('Loaded sled A')))) },
  'sci.phys.pairs/earth': ({ nums: [m, g] }) => tenth(solve((f) => f / m, g)),
  'sci.phys.pairs/rope': ({ nums }) => Number(nums[0]),
  'sci.phys.friction/keep': (q) => tenth(solve((f) => f / first(q.row('Rubbing')), first(q.row('Crate')))),
  'sci.phys.friction/start': (q) => { const g = Number(/g = ([\d.]+)/.exec(q.all)![1]); return tenth(first(q.row('Box')) * first(q.row('Grip')) * g) },
  'sci.phys.friction/brake': ({ nums: [v, d, w] }) => { // The braking that stops it in d, then the same from w.
    const a = v * v / d; let s = 0; const n = 4000, dt = w / a / n; for (let i = 0; i < n; i++) s += w * (1 - (i + 0.5) / n) * dt; return whole(2 * s) },
  'sci.phys.circles/string': ({ nums: [m, l, v] }) => { // How much the velocity turns in a tiny moment.
    const dt = 1e-5, turn = v * dt / l; return tenth(m * Math.hypot(v * Math.cos(turn) - v, v * Math.sin(turn)) / dt) },
  'sci.phys.circles/bend': ({ nums: [a, b] }) => cent(b * b / (a * a)),
  'sci.phys.circles/far': ({ nums: [w, n] }) => tenth(solve((f) => f * n * n, w)),
  'sci.phys.energy/lift': ({ nums: [m, h, g] }) => { let e = 0; for (let i = 0; i < 100; i++) e += m * g * h / 100; return whole(e) },
  'sci.phys.energy/coaster': ({ nums: [h, g] }) => tenth(g * solve((t) => falls(t, g), h, 20)),
  'sci.phys.energy/moving': ({ nums: [m, v] }) => { // The work of a push of 1 newton for each kilogram, until it's at v.
    const t = v; return whole(m * falls(t, 1) / 1000) },
  'sci.phys.energy/bounce': (q) => { const [h, p] = q.nums; let y = h; for (let i = 0; i < ['one', 'two', 'three'].findIndex((w) => q.all.includes(`after ${w} bounce`)) + 1; i++) y -= y * (100 - p) / 100; return cent(y) },
  'sci.phys.power/winch': ({ nums: [m, h, t, g] }) => whole(m * g * (h / t)),
  'sci.phys.power/needs': ({ nums: [e, w] }) => whole(solve((x) => x - x * (100 - e) / 100, w)),
  'sci.phys.power/kwh': ({ nums: [p, h] }) => { let e = 0; for (let m = 0; m < h * 60; m++) e += p / 1000 / 60; return cent(e) },
  'sci.phys.momentum/stick': ({ nums: [a, v, b] }) => cent(solve((x) => a * x + b * x, a * v)),
  'sci.phys.momentum/throw': ({ nums: [M, m, v] }) => cent(solve((x) => M * x, m * v)),
  'sci.phys.momentum/soften': ({ nums: [m, v, t] }) => whole(solve((f) => f / m * t, v)),
  'sci.phys.levers/beam': ({ nums: [a, d, b] }) => cent(solve((x) => b * x, a * d)),
  'sci.phys.levers/wrench': ({ nums: [f, l] }) => tenth(l * (f / 100)),
  'sci.phys.levers/arm': ({ nums: [l, m, g] }) => tenth(l * g * m),
  'sci.phys.levers/pry': ({ nums: [a, b, w] }) => whole(solve((f) => f * b, w * a)),
  'sci.phys.gears/turns': (q) => whole(solve((n) => n * first(q.row('Gear on the wheel')), first(q.row('Gear on the motor')) * first(q.row('The motor')))),
  'sci.phys.gears/torque': ({ nums: [t, a, b] }) => tenth(solve((x) => x / b, t / a)),
  'sci.phys.gears/train': (q) => { const [a, b, c, d] = q.rows.map((r) => Number(/\d+/.exec(r[1])![0])); return tenth(solve((n) => n * a / b * c / d, 1)) },
  'sci.phys.gears/drive': ({ nums: [d, n, pi] }) => { let m = 0; for (let i = 0; i < n; i++) m += pi * d / 100; return cent(m / 60) },
  'sci.phys.pressure/box': ({ nums: [m, a, b, g] }) => whole(solve((p) => p * a * b, m * g)),
  'sci.phys.pressure/deep': ({ nums: [h, kg, g] }) => { let p = 0; for (let i = 0; i < 50; i++) p += h / 50 * kg * g; return tenth(p / 1000) },
  'sci.phys.pressure/jack': (q) => whole(solve((f) => f / first(q.row('Big')), first(q.row('You')) / first(q.row('Small')))),
  'sci.phys.floating/under': (q) => whole(solve((x) => x / 100 * first(q.row('Fresh')), first(q.row('Block')))),
  'sci.phys.floating/raft': ({ nums: [a, m, kg] }) => tenth(solve((cm) => a * cm / 100 * kg, m)),
  'sci.phys.floating/rock': ({ nums: [m, l, kg, g] }) => tenth(m * g - l * kg * g),
  'sci.phys.heat/warm': ({ nums: [m, a, b, c] }) => { let j = 0; for (let t = a; t < b; t++) j += m * c; return whole(j / 1000) },
  'sci.phys.heat/kettle': ({ nums: [p, m, a, b, c] }) => whole(solve((s) => a + p * s / (m * c), b)),
  'sci.phys.heat/mix': ({ nums: [a, s, b, t] }) => tenth(solve((x) => a * (x - s) - b * (t - x), 0, 100)),
  'sci.phys.waves/thunder': ({ nums: [t, v] }) => tenth(solve((km) => km * 1000 / v, t)),
  'sci.phys.waves/length': ({ nums: [f, v] }) => cent(solve((l) => l * f, v)),
  'sci.phys.waves/sonar': ({ nums: [t, v] }) => whole(solve((d) => (d + d) / v, t)),
  'sci.phys.resonance/own-beat': ({ nums: [n, t] }) => tenth(solve((x) => x * n, t)),
  'sci.phys.resonance/fret': ({ nums: [l, f, s] }) => whole(solve((x) => x * s, f * l)),
  'sci.phys.resonance/octaves': (q) => { let f = q.nums[0]; for (let i = -1; i < ['one', 'two', 'three', 'four'].findIndex((w) => q.all.includes(`${w} octave`)); i++) f += f; return f },
  'sci.phys.resonance/timing': (q) => { const beat = Number(/takes ([\d.]+) seconds/.exec(q.all)![1]), gap = Number(/every ([\d.]+) seconds/.exec(q.all)![1]); let x = 0, y = 0; for (let i = 0; i < 40; i++) { const at = 2 * Math.PI * i * gap / beat; x += Math.cos(at); y += Math.sin(at) } return one(q, Math.hypot(x, y) > 20 ? /higher and higher/ : /never gets going/) },
  'sci.phys.light/delay': ({ nums: [d, c] }) => tenth(solve((m) => m * 60 * c, d * 1e6)),
  'sci.phys.light/mirror': ({ nums: [d, s] }) => tenth((d - s) + (d - s)),
  'sci.phys.light/moon': ({ nums: [t, c] }) => whole(solve((d) => (d + d) / c, t)),
  'sci.phys.light/angle': ({ nums: [a] }) => { // The two beams as arrows from the mirror.
    const r = a * Math.PI / 180, u = [Math.cos(r), Math.sin(r)], w = [-Math.cos(r), Math.sin(r)]; return whole(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1]) * 180 / Math.PI) },
  'sci.phys.circuits/amps': ({ nums: [v, o] }) => cent(solve((i) => i * o, v)),
  'sci.phys.circuits/led': (q) => whole(solve((o) => o * first(q.row('Current')) / 1000 + first(q.row('The LED')), first(q.row('Battery')))),
  'sci.phys.circuits/plug': ({ nums: [p, v] }) => tenth(solve((i) => i * v, p)),
  'sci.phys.branches/loop': (q) => cent(solve((i) => i * first(q.row('First')) + i * first(q.row('Second')), first(q.row('Battery')))),
  'sci.phys.branches/split': (q) => { const v = first(q.row('Battery')); return cent(total(['First', 'Second'].map((x) => solve((i) => i * first(q.row(x)), v)))) },
  'sci.phys.branches/kitchen': (q) => { const v = Number(/one (\d+)-volt/.exec(q.all)![1]); return tenth(total(q.rows.map((r) => Number(r[1].replace(/\D/g, '')) / v))) },
  'sci.phys.branches/equal': ({ nums: [n, o] }) => { let lets = 0; for (let i = 0; i < n; i++) lets += 1 / o; return tenth(1 / lets) },
  'sci.phys.branches/trip': (q) => one(q, total(q.rows.map((r) => Number(r[1].replace(/\D/g, '')))) > 120 * 15 ? /cuts/ : /stays/),
  'sci.phys.motors/last': ({ nums: [c, a] }) => whole(solve((m) => m * a / 60, c)),
  'sci.phys.motors/spin': (q) => { const back = /jammed/.test(q.all) ? 0 : first(q.row('Voltage')); return tenth(solve((i) => i * first(q.row('The motor')) + back, first(q.row('Battery')))) },
  'sci.phys.motors/energy': ({ nums: [v, c] }) => { let wh = 0; for (let i = 0; i < c; i += 100) wh += v * 0.1; return tenth(wh) },
}
