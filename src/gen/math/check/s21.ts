// Independent answers for strand 21, first part: the printed question worked
// out with a computer's own sines and cosines, or the answer found by trying
// every angle. An exact answer is right when it comes to the same number.

import { angleAt, type P } from './figure.ts'
import { frac, read, whole, type Checker, type Truth } from './read.ts'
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
export const CHECK_S21: Readonly<Record<string, Checker>> = { ...CHECK_S21_CIRCLE }
