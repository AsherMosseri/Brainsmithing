// Independent answers for strand 21, first part: the printed question worked
// out with a computer's own sines and cosines, or the answer found by trying
// every angle. An exact answer is right when it comes to the same number.

import { angleAt, type P } from './figure.ts'
import { choices, theOne } from './plane.ts'
import { CHECK_S21_CURVES } from './s21-curves.ts'
import { CHECK_S21_PLANES } from './s21-planes.ts'
import { draws, drawnRule, extreme, repeats, SHARES } from './turns.ts'
import { frac, read, whole, type Checker, type Truth } from './read.ts'
import { STORIES } from './story.ts'
import { agree, close, exact, valueAt } from './value.ts'

const RAD = Math.PI / 180, NONE = 1e9
/** What a printed expression comes to; Infinity where it has no value. */
export const worthOf = (s: string): number => { try { const v = valueAt(s); return Math.abs(v) > NONE ? Infinity : v } catch (e) { if (e instanceof RangeError) return Infinity; throw e } }
/** An exact answer that has to come to this, or say there's none. */
export const comesTo = (v: number): Truth => (answer) => (Math.abs(v) === Infinity ? answer === 'undefined' : answer !== 'undefined' && close(valueAt(answer), v, 1e-10))
export const number = (v: number, most = 400) => { const { p, q } = exact(v, most); return frac(p, q) }
const lap = (x: number, all: number) => { const y = ((x % all) + all) % all; return Math.abs(y - all) < 1e-9 ? 0 : y }
/** The only whole degree, from 0 to 359, that something is true of. */
const onlyDegree = (ok: (d: number) => boolean) => { const hits = Array.from({ length: 360 }, (_, i) => i).filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} angles fit`); return hits[0] }
const FN: Record<string, (x: number, y: number, r: number) => number> = { sine: (_, y, r) => y / r, cosine: (x, _, r) => x / r, tangent: (x, y) => y / x, cosecant: (_, y, r) => r / y, secant: (x, _, r) => r / x, cotangent: (x, y) => x / y }
const ORDER = ['first', 'second', 'third', 'fourth']
/** The value of one function wherever others are as told, found by walking the circle for a quadrant and then solving there. */
function fromAnother(f: string, v: string, want: string, ok: (t: number) => boolean): number {
  const goal = valueAt(v), at = (t: number) => valueAt(`${f} t`, { t }) - goal, found: number[] = []
  for (let q = 0; q < 4; q++) {
    let lo = q * Math.PI / 2 + 1e-9, hi = (q + 1) * Math.PI / 2 - 1e-9
    if (!ok((lo + hi) / 2) || at(lo) * at(hi) > 0) continue
    for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (at(lo) * at(mid) <= 0) hi = mid; else lo = mid }
    found.push(valueAt(`${want} t`, { t: lo }))
  }
  if (found.length !== 1) throw new Error(`${found.length} angles fit`)
  return found[0]
}
const inQuadrant = (name: string) => (t: number) => Math.floor(t / (Math.PI / 2)) === ORDER.indexOf(name)

export const CHECK_S21_CIRCLE: Readonly<Record<string, Checker>> = {
  'ma.s21.01': (p, d) => read(p, [
    [/^What is the exact value of (.+)\?$/, (e): Truth => {
      const pt = /marked \((\S+), (\S+)\)/.exec(d)
      if (/The circle/.test(e) || !pt) return comesTo(worthOf(e))
      throw new Error('a point nobody asked about')
    }],
    [/^The circle’s radius is 1\. What is the exact value of (sin|cos) t\?$/, (f) => { const m = /It is marked t\..*marked \((\S+), (\S+)\)\.$/.exec(d)!; if (!close(valueAt(m[1]) ** 2 + valueAt(m[2]) ** 2, 1)) throw new Error('not on the circle'); return comesTo(valueAt(m[f === 'cos' ? 1 : 2])) }],
    [/^Give the exact value of (.+)\. If it has none, say undefined\.$/, (e) => comesTo(worthOf(e))],
    [/^Say that cos t = (.+) and sin t = (.+), with t from 0 up to 2π\. What is t, in terms of π\?$/, (c, s) => { const [x, y] = [valueAt(c), valueAt(s)], deg = onlyDegree((k) => close(Math.cos(k * RAD), x) && close(Math.sin(k * RAD), y)); return (a) => close(valueAt(a), deg * RAD) }],
    [/^The point \((.+), (.+)\) is on the circle of radius 1 around the origin, (above|below|right of|left of) the [xy]-axis\. What is the exact value of ([xy])\?$/, (x, y, side, want) => { const known = valueAt(want === 'x' ? y : x), size = Math.sqrt(1 - known * known); return comesTo(side === 'above' || side === 'right of' ? size : -size) }],
    [/^A wheel’s center is at the origin, and its radius is (\d+)\. A dot on its rim starts at \(\1, 0\) and turns (\d+)° counterclockwise\. What is the exact value of the dot’s ([xy])-coordinate\?$/, (r, deg, w) => comesTo(+r * (w === 'x' ? Math.cos : Math.sin)(+deg * RAD))],
  ]),
  'ma.s21.02': (p, d) => read(p, [
    [/^An angle is (−?\d+)°\. What angle from 0° up to 360° ends in the same place, in degrees\?$/, (a) => whole(lap(Number(a.replace('−', '-')), 360))],
    [/^What is the reference angle of (\d+)°, in degrees\?$/, (a) => { if (d && !d.includes(`marked ${a}°`)) throw new Error('another angle'); const at = (k: number): P => ({ x: Math.cos(k * RAD), y: Math.sin(k * RAD) }); return whole(Math.round(Math.min(...[0, 180].map((k) => angleAt(at(k), { x: 0, y: 0 }, at(+a)))))) }],
    [/^An angle is (.+) radians\. What angle from 0 up to 2π ends in the same place, in terms of π\?$/, (a) => { const v = lap(valueAt(a), 2 * Math.PI); return (x) => close(valueAt(x), v) }],
    [/^What is the reference angle of (.+) radians, in terms of π\?$/, (a) => { const v = valueAt(a), t = Math.asin(Math.abs(Math.sin(v))); return (x) => close(valueAt(x), t, 1e-8) }],
    [/^What is the exact value of (.+)\?$/, (e) => comesTo(worthOf(e))],
    [/^An angle ends in the (second|third|fourth) quadrant, and its reference angle is (\d+)°\. What is the angle, in degrees from 0 up to 360\?$/, (q, n) => whole(onlyDegree((k) => Math.floor(k / 90) === ORDER.indexOf(q) && close(Math.abs(Math.sin(k * RAD)), Math.sin(+n * RAD), 1e-9)))],
    [/^Two angles from 0° up to 360° have the same (sine|cosine|tangent)\. One is (\d+)°\. What is the other, in degrees\?$/, (f, a) => { const v = (k: number) => FN[f](Math.cos(k * RAD), Math.sin(k * RAD), 1); return whole(onlyDegree((k) => k !== +a && k % 90 !== 0 && close(v(k), v(+a), 1e-9))) }],
  ]),
  'ma.s21.03': (p, _d, choices) => read(p, [
    [/^Say that (\w+) t ([<>]) 0 and (\w+) t ([<>]) 0\. Which quadrant does the angle t end in: 1, 2, 3 or 4\?$/, (f, a, g, b) => { const ok = [1, 2, 3, 4].filter((q) => ([[f, a], [g, b]] as const).every(([h, s]) => (valueAt(`${h} t`, { t: (q * 90 - 50) * RAD }) > 0) === (s === '>'))); if (ok.length !== 1) throw new Error('not one quadrant'); return whole(ok[0]) }],
    [/^Is (.+) positive\?$/, (e) => valueAt(e) > 0],
    [/^Say that (\w+) t = (\S+), and t ends in the (\w+) quadrant\. What is the exact value of (\w+) t\?$/, (f, v, q, g) => comesTo(fromAnother(f, v, g, inQuadrant(q)))],
    [/^Say that (\w+) t = (\S+), and (\w+) t ([<>]) 0\. What is the exact value of (\w+) t\?$/, (f, v, s, way, g) => comesTo(fromAnother(f, v, g, (t) => (valueAt(`${s} t`, { t }) > 0) === (way === '>')))],
    [/^An angle’s last side goes from the origin through \((\S+), (\S+)\)\. What is the exact value of its (\w+)\?$/, (x, y, f) => { const [a, b] = [valueAt(x), valueAt(y)]; return comesTo(FN[f](a, b, Math.hypot(a, b))) }],
    [/^Which one is positive: .+\?$/, () => { const up = choices!.filter((c) => valueAt(c) > 0); if (up.length !== 1) throw new Error('not one'); return up[0] }],
  ]),
  'ma.s21.06': (p) => read(p, [
    [/^What is ((?:arc)\w+\(.+\)), in degrees\? Give just the number\.$/, (e) => whole(Math.round(valueAt(e) / RAD * 1e6) / 1e6)],
    [/^What is (arc\w+) y, where y = (.+), in radians and in terms of π\?$/, (a, y) => (x) => close(valueAt(x), valueAt(`${a}(${y})`), 1e-8)],
    [/^What is (arc\w+\(.+\)), in radians and in terms of π\?$/, (e) => (a) => close(valueAt(a), valueAt(e), 1e-8)],
    [/^Is there an angle for (arc\w+\(.+\))\?$/, (e) => { try { return !Number.isNaN(valueAt(e)) } catch (x) { if (x instanceof RangeError) return false; throw x } }],
    [/^Say that t = (arc.+)\. What is the exact value of (\w+) t\?$/, (a, g) => comesTo(worthOf(`${g}(${a})`))],
    [/^What expression in x is the same as (.+), with no trig in it\?$/, (e) => (a) => !/sin|cos|tan/.test(a) && agree(e, a, {}, [0.12, 0.37, 0.71, 0.93, 0.55])],
  ]),
}
const theRule = (e: string) => (x: number) => valueAt(e, { x })
const CHECK_S21_GRAPHS: Readonly<Record<string, Checker>> = {
  'ma.s21.04': (p, d) => read(p, [
    [/^What is the amplitude of this wave\?$/, () => number((extreme(drawnRule(d), true) - extreme(drawnRule(d), false)) / 2)],
    [/^What is the period of this wave, in terms of π\?$/, () => (a) => close(valueAt(a), repeats(drawnRule(d), SHARES), 1e-8)],
    [/^What is the period of y = (.+), in terms of π\?$/, (e) => (a) => close(valueAt(a), repeats(theRule(e), SHARES), 1e-8)],
    [/^What is the (greatest|least) value of y = (.+)\?$/, (w, e) => whole(Math.round(extreme(theRule(e), w === 'greatest') * 1e4) / 1e4)],
    [/^What equation, starting with y =, has this graph\?$/, () => (a) => draws(theRule(a.replace(/^y = /, '')), d)],
    [/^What is the smallest x above 0 where y = (.+) is as high as it goes, in terms of π\?$/, (e) => { const f = theRule(e), best = extreme(f, true), at = Array.from({ length: 48 * 8 }, (_, i) => (i + 1) * Math.PI / 48).find((x) => Math.abs(f(x) - best) < 1e-4)!; return (a) => close(valueAt(a), at) }],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(choices(d), (w) => draws(theRule(e), w))],
  ]),
  'ma.s21.05': (p, d, given) => read(p, [
    [/^What is the exact value of (.+)\?$/, (e) => comesTo(worthOf(e))],
    [/^Give the exact value of (.+)\. If it has none, say undefined\.$/, (e) => comesTo(worthOf(e))],
    [/^What is the smallest x above 0 where y = (.+) has no value, in terms of π\?$/, (e) => { const at = [...SHARES].sort((x, y) => x - y).find((x) => worthOf(e.replace(/x/g, `(${x.toFixed(15)})`)) === Infinity || Math.abs(valueOr(theRule(e), x)) > 1e8)!; return (a) => close(valueAt(a), at, 1e-8) }],
    [/^What is the period of y = (.+), in terms of π\?$/, (e) => (a) => close(valueAt(a), repeats(theRule(e), SHARES), 1e-8)],
    [/^The graph of y = (.+) never goes between two heights\. Which y are between them, as an inequality\?$/, (e) => { const ys = Array.from({ length: 24_001 }, (_, i) => valueOr(theRule(e), i * Math.PI / 960)); return (a) => { const [l, h] = /^(\S+) < y < (\S+)$/.exec(a)!.slice(1).map((x) => valueAt(x)); return !ys.some((y) => y > l + 1e-9 && y < h - 1e-9) && [l, h].every((v) => ys.some((y) => close(y, v))) } }],
    [/^Which is the graph of y = (.+)\?$/, (e) => theOne(choices(d), (w) => draws(theRule(e), w))],
    [/^Which equation has this graph\?$/, () => { const ok = given!.filter((c) => draws(theRule(c.replace(/`|y = /g, '')), d)); if (ok.length !== 1) throw new Error(`${ok.length} fit`); return ok[0] }],
  ]),
}
const valueOr = (f: (x: number) => number, x: number): number => { try { return f(x) } catch (e) { if (e instanceof RangeError) return Infinity; throw e } }
/** Some angle where a function has this value. */
const someAngle = (f: string, v: string, ok: (t: number) => boolean = () => true): number => {
  const goal = valueAt(v), at = (t: number) => valueOr(theRule(f), t) - goal
  for (let i = 0, d = Math.PI / 720; i < 1440; i++) {
    let lo = i * d + 1e-7, hi = lo + d
    if (!ok((lo + hi) / 2) || at(lo) * at(hi) > 0 || Math.abs(at(lo) - at(hi)) > 5) continue
    for (let j = 0; j < 100; j++) { const mid = (lo + hi) / 2; if (at(lo) * at(mid) <= 0) hi = mid; else lo = mid }
    return lo
  }
  throw new Error('no such angle')
}
const same = (e: string): Truth => (a) => agree(e, a, {}, [0.31, 0.74, 1.13, 2.2, 3.9, 5.3])
/** Every x from 0 up to 2π that makes an equation true, found by walking the circle in small steps. */
export const around = (eq: string): Truth => {
  const [l, r] = eq.split(' = '), h = (x: number) => valueOr(theRule(l), x) - valueOr(theRule(r), x), n = 4800, x = (i: number) => (i * 2 * Math.PI) / n, zero = (i: number) => Math.abs(h(x(i))) < 1e-9
  const roots = Array.from({ length: n }, (_, i) => i).filter(zero)
  for (let i = 0; i < n; i++) { const a = h(x(i)), b = h(x(i + 1)); if (!zero(i) && !zero(i + 1) && a * b < 0 && Math.abs(a - b) < 1) throw new Error('an angle between the steps') }
  return (a) => { const said = a === 'no solution' ? [] : a.split(', ').map((v) => valueAt(v)); return said.length === roots.length && roots.every((i) => said.some((s) => close(s, x(i), 1e-9))) }
}
const bare = (c: string) => c.replace(/`/g, '')
const equal = (a: string, b: string) => agree(a, b, {}, [0.31, 0.74, 1.13, 2.2, 3.9, 5.3])
const only = (given: readonly string[], ok: (c: string) => boolean): string => { const hits = given.filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return hits[0] }
/** A formula without its spaces and marks, whichever way its powers are written. */
const plain = (s: string) => s.replace(/[` ]/g, '').replace(/²/g, '^2').replace(/⁴/g, '^4')
/** The fact behind each step, written down apart from the makers. */
const FACT_BEHIND: Readonly<Record<string, string>> = Object.fromEntries(([
  ['1 − sin^2 x', 'cos^2 x', 'sin^2 x + cos^2 x = 1'], ['sec^2 x − 1', 'tan^2 x', '1 + tan^2 x = sec^2 x'], ['1 + cot^2 x', 'csc^2 x', '1 + cot^2 x = csc^2 x'], ['2 sin x cos x', 'sin 2x', 'sin 2x = 2 sin x cos x'], ['cos^2 x − sin^2 x', 'cos 2x', 'cos 2x = cos^2 x − sin^2 x'],
  ['1 − cos^2 x', '(1 + cos x)(1 − cos x)', 'a^2 − b^2 = (a + b)(a − b)'], ['sin x sec x', '(sin x)/(cos x)', 'sec x = 1/(cos x)'], ['tan x csc x', '(sin x)/(cos x) · csc x', 'tan x = (sin x)/(cos x)'], ['cot x sin x', '(cos x)/(sin x) · sin x', 'cot x = (cos x)/(sin x)'], ['sin^2 3x + cos^2 3x', '1', 'sin^2 x + cos^2 x = 1'],
  ['sin x cos x', '(sin 2x)/2', 'sin 2x = 2 sin x cos x'], ['tan^4 x − 1', '(tan^2 x + 1)(tan^2 x − 1)', 'a^2 − b^2 = (a + b)(a − b)'], ['sin 6x', '2 sin 3x cos 3x', 'sin 2x = 2 sin x cos x'], ['sin x csc^2 x', '(csc^2 x)/(csc x)', 'csc x = 1/(sin x)'],
] as const).map(([a, b, f]) => [`${plain(a)} to ${plain(b)}`, f]))
const CHECK_S21_IDENTITIES: Readonly<Record<string, Checker>> = {
  'ma.s21.07': (p) => read(p, [
    [/^Simplify (.+)\.$/, same],
    [/^What is (.+)\?$/, (e) => whole(Math.round(valueAt(e) * 1e8) / 1e8)],
    [/^For some angle x, (\w+ x) = (\S+)\. What is the exact value of (\w+² x)\?$/, (f, v, g) => comesTo(valueAt(g, { x: someAngle(f, v) }))],
    [/^For some angle x, (sin x . cos x) = (\S+)\. What is the exact value of sin x cos x\?$/, (e, v) => comesTo(valueAt('sin x cos x', { x: someAngle(e, v) }))],
  ]),
  'ma.s21.08': (p, _d, given) => read(p, [
    [/^Someone is proving that (.+) = (.+)\. They’re at (.+)\. Which one could be the next line\?$/, (l, r, now) => { if (!equal(l, r) || !equal(l, now)) throw new Error('a proof of something false'); return only(given!, (c) => equal(now, bare(c))) }],
    [/^In a proof, (.+) turns into a single trig function A\. What is A, as short as you can write it\?$/, (e) => (a) => equal(e, a)],
    [/^In a proof, (.+) turns into (.+)\. Which fact does that step use\?$/, (a, b) => { if (!equal(a, b)) throw new Error('a step that isn’t true'); return only(given!, (c) => plain(c) === plain(FACT_BEHIND[`${plain(a)} to ${plain(b)}`] ?? 'none')) }],
    [/^In a proof, (.+) is written as (.+)\. What is A, as short as you can write it\?$/, (e, as) => (a) => equal(e, as.replace('A', `(${a})`))],
    [/^Each line should equal the one before\. (.+)\. Which line is the first that doesn’t\?$/, (all) => { const lines = all.split(/ ?\(\d\) /).filter(Boolean), at = lines.findIndex((l, i) => i > 0 && !equal(l, lines[i - 1])); if (at < 0) throw new Error('nothing breaks'); return whole(at + 1) }],
    [/^Is (.+) = (.+) for every x where both sides have a value\?$/, (a, b) => equal(a, b)],
    [/^Someone says that (.+) = (.+) for every x\. Which x proves them wrong\?$/, (a, b) => only(given!, (c) => { const x = valueAt(bare(c).replace('x = ', '')); return !close(valueAt(a, { x }), valueAt(b, { x }), 1e-8) })],
  ]),
  'ma.s21.09': (p) => read(p, [
    [/^The expression (.+) is the (sine|cosine) of one acute angle\. How many degrees is it\?$/, (e, f) => { const v = valueAt(e), hit = Array.from({ length: 89 }, (_, i) => i + 1).filter((d) => close(FN[f](Math.cos(d * RAD), Math.sin(d * RAD), 1), v)); if (hit.length !== 1) throw new Error('not one angle'); return whole(hit[0]) }],
    [/^What is the exact value of (.+)\?$/, (e) => comesTo(worthOf(e))],
    [/^Angles A and B are both acute, with (\w+) A = (\S+) and (\w+) B = (\S+)\. What is the exact value of (sin|cos)\(A ([+−]) B\)\?$/, (f, v, g, w, h, s) => { const small = (t: number) => t < Math.PI / 2, a = someAngle(`${f} x`, v, small), b = someAngle(`${g} x`, w, small); return comesTo(Math[h as 'sin' | 'cos'](s === '+' ? a + b : a - b)) }],
    [/^Say that tan A = (\S+) and tan B = (\S+)\. What is the exact value of tan\(A ([+−]) B\)\?$/, (a, b, s) => comesTo(Math.tan(Math.atan(valueAt(a)) + (s === '+' ? 1 : -1) * Math.atan(valueAt(b))))],
    [/^Simplify (.+)\.$/, same],
  ]),
  'ma.s21.10': (p) => read(p, [
    [/^Angle x is acute, and (\w+ (?:2x|x)) = (\S+)\. What is the exact value of (.+)\?$/, (f, v, g) => comesTo(valueAt(g, { x: someAngle(f, v, (t) => t < Math.PI / 2) }))],
    [/^Angle x ends in the (\w+) quadrant, and (\w+ x) = (\S+)\. What is the exact value of (.+)\?$/, (q, f, v, g) => comesTo(valueAt(g, { x: someAngle(f, v, inQuadrant(q)) }))],
    [/^Angle x is between (\d+)° and (\d+)°, and (cos x) = (\S+)\. What is the exact value of (.+)\?$/, (a, b, f, v, g) => comesTo(valueAt(g, { x: someAngle(f, v, (t) => t > +a * RAD && t < +b * RAD) }))],
    [/^What is the exact value of (.+)\?$/, (e) => comesTo(worthOf(e))],
    [/^Simplify (.+)\.$/, same],
  ]),
  'ma.s21.11': (p) => read(p, [
    [/^Solve (.+)\. Give every x with 0 ≤ x < 2π\.$/, around],
    [/^Think of the graph, or the circle\. How many solutions does (\w+ x) = (\S+) have, for x from 0 up to (\d+)π\?$/, (f, v, k) => { const goal = valueAt(v), at = (x: number) => valueOr(theRule(f), x) - goal, d = Math.PI / 5000; let n = 0; for (let x = d / 3; x < +k * Math.PI; x += d) { const [a, b] = [at(x), at(x + d)]; if (a * b < 0 && Math.abs(a - b) < 5) n++ } return whole(n) }],
  ]),
}
export const CHECK_S21: Readonly<Record<string, Checker>> = { ...CHECK_S21_CIRCLE, ...CHECK_S21_GRAPHS, ...CHECK_S21_IDENTITIES, ...CHECK_S21_PLANES, ...CHECK_S21_CURVES, 'ma.s21.14': STORIES['ma.s21.14'].check }
