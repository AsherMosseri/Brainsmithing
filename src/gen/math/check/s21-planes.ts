// Independent answers for strand 21, second part. A triangle is built from
// what's given, by putting its corners on the plane, and then measured.

import { angleAt, count, seen, toPlaces, type P } from './figure.ts'
import { find } from './see.ts'
import { read, whole, type Checker } from './read.ts'
import { close, valueAt } from './value.ts'

const RAD = Math.PI / 180
const far = (p: P, q: P) => Math.hypot(p.x - q.x, p.y - q.y)
/** A triangle on a base of 1, from its angles at the two ends, then sized so that one of its sides fits. */
function fromAngles(A: number, B: number, on: 'a' | 'b' | 'c', size: number): Record<'A' | 'B' | 'C', P> {
  const [s, t] = [Math.tan(A * RAD), Math.tan(B * RAD)], x = t / (s + t), at = { A: { x: 0, y: 0 }, B: { x: 1, y: 0 }, C: { x, y: x * s } }, k = size / lengths(at)[on]
  return { A: at.A, B: { x: k, y: 0 }, C: { x: k * at.C.x, y: k * at.C.y } }
}
const lengths = (t: Record<'A' | 'B' | 'C', P>) => ({ a: far(t.B, t.C), b: far(t.A, t.C), c: far(t.A, t.B) })
/** Two sides, a and b, that meet at an angle: how long the third is. */
const third = (a: number, b: number, C: number) => far({ x: b, y: 0 }, { x: a * Math.cos(C * RAD), y: a * Math.sin(C * RAD) })
/** The angle between two sides, from all three: the third corner is where two circles cross. */
const between = (a: number, b: number, c: number) => { const x = (b * b - a * a + c * c) / (2 * c), C = { x, y: Math.sqrt(b * b - x * x) }; return angleAt({ x: 0, y: 0 }, C, { x: c, y: 0 }) }
/** Every triangle with an angle at A, the side across from it and the side b: where a circle around C meets the line from A. */
function fits(A: number, a: number, b: number): Record<'A' | 'B' | 'C', P>[] {
  const C = { x: b * Math.cos(A * RAD), y: b * Math.sin(A * RAD) }, under = a * a - C.y * C.y, half = Math.abs(under) < 1e-9 ? 0 : Math.sqrt(under)
  return Number.isNaN(half) ? [] : [...new Set([C.x - half, C.x + half])].filter((x) => x > 1e-9).map((x) => ({ A: { x: 0, y: 0 }, B: { x, y: 0 }, C }))
}
const names = (d: string) => find(d, /^Triangle ([A-Z])([A-Z])([A-Z])\./) as [string, string, string]
/** A drawn triangle's labels, by a, b and c for its sides and A, B and C for its angles. */
function drawn(d: string) {
  const [P, Q, R] = names(d), f = seen(d), side = { a: Q + R, b: P + R, c: P + Q }, angle = { A: P, B: Q, C: R }
  return { side: (k: 'a' | 'b' | 'c') => (f.has(side[k]) ? f.side(side[k]) : ''), angle: (k: 'A' | 'B' | 'C') => (f.hasAngle(angle[k]) ? f.angle(angle[k]) : '') }
}
const near3 = (f: 'sin' | 'cos', deg: string, v: string) => { if (Math.abs(Math[f](+deg * RAD) - valueAt(v)) > 0.000501) throw new Error(`not that ${f}`) }
/** The side marked x, from two angles and another side. */
function sideX(d: string): number {
  const t = drawn(d), known = (['a', 'b', 'c'] as const).find((k) => /^\d/.test(t.side(k)))!, x = (['a', 'b', 'c'] as const).find((k) => t.side(k) === 'x')!, [A, B] = [count(t.angle('A')), count(t.angle('B'))]
  return lengths(fromAngles(A, B, known, count(t.side(known))))[x]
}
const wedgeX = (d: string) => { const t = drawn(d); if (t.side('c') !== 'x') throw new Error('another side'); return third(count(t.side('a')), count(t.side('b')), count(t.angle('C'))) }
const only = (given: readonly string[], ok: (c: string) => boolean): string => { const hits = given.filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return hits[0] }
const bare = (c: string) => c.replace(/`/g, '')

export const CHECK_S21_PLANES: Readonly<Record<string, Checker>> = {
  'ma.s21.12': (p, d, given) => read(p, [
    [/^How long is x, to the nearest tenth\? A calculator is fine\. Use sin (\d+)° = (\S+) and sin (\d+)° = (\S+)\.$/, (a, s, b, t) => { near3('sin', a, s); near3('sin', b, t); return toPlaces(sideX(d), 1) }],
    [/^Which equation gives the side marked x\?$/, () => { const x = sideX(d); return only(given!, (c) => { const [l, r] = bare(c).split(' = '); return close(valueAt(l, { x }), valueAt(r, { x }), 1e-8) }) }],
    [/^Use a calculator\. How long is the side marked x, to the nearest tenth\?$/, () => toPlaces(sideX(d), 1)],
    [/^Use a calculator\. How many degrees is the angle marked \?, to the nearest degree\?$/, () => { const t = drawn(d), all = fits(count(t.angle('A')), count(t.side('a')), count(t.side('b'))); if (all.length !== 1 || t.angle('B') !== '?') throw new Error('not one triangle'); return whole(Math.round(angleAt(all[0].A, all[0].B, all[0].C))) }],
    [/^In triangle ([A-Z])([A-Z])([A-Z]), angle \1 is (\d+)°, side \2\3 is (\d+) and side \1\3 is (\d+)\. How many different triangles fit that\?$/, (_a, _b, _c, A, a, b) => whole(fits(+A, +a, +b).length)],
    [/^In triangle ([A-Z])([A-Z])([A-Z]), angle \1 is (\d+)°, side \2\3 is (\d+) and side \1\3 is (\d+)\. Angle \2 is more than 90°\. Use a calculator\. How many degrees is angle \2, to the nearest degree\?$/, (_a, _b, _c, A, a, b) => { const wide = fits(+A, +a, +b).map((t) => angleAt(t.A, t.B, t.C)).filter((x) => x > 90); if (wide.length !== 1) throw new Error('not one'); return whole(Math.round(wide[0])) }],
    [/(\d+) (?:miles|meters|yards|kilometers) apart.*? (\d+)°.*? (\d+)°.*to the nearest tenth of a \w+\?$/, (c, A, B) => toPlaces(lengths(fromAngles(+A, +B, 'c', +c)).b, 1)],
  ]),
  'ma.s21.13': (p, d, given) => read(p, [
    [/^How long is the side marked x\? Use cos (\d+)° = (\S+)\.$/, (C, v) => { near3('cos', C, v); return whole(Math.round(wedgeX(d) * 1e8) / 1e8) }],
    [/^How long is x, to the nearest tenth\? A calculator is fine\. Use cos (\d+)° = (\S+)\.$/, (C, v) => { near3('cos', C, v); return toPlaces(wedgeX(d), 1) }],
    [/^Use a calculator\. How long is the side marked x, to the nearest tenth\?$/, () => toPlaces(wedgeX(d), 1)],
    [/^Use a calculator\. How many degrees is the angle marked \?, to the nearest degree\?$/, () => { const t = drawn(d); if (t.angle('C') !== '?') throw new Error('another angle'); return whole(Math.round(between(count(t.side('a')), count(t.side('b')), count(t.side('c'))))) }],
    [/^A triangle’s sides are (\d+), (\d+) and (\d+)\. Use a calculator\. How many degrees is its biggest angle, to the nearest degree\?$/, (...s) => { const [a, b, c] = s.map(Number); return whole(Math.round(Math.max(between(a, b, c), between(a, c, b), between(b, c, a)))) }],
    [/^Side a is across from angle A, side b from angle B, and side c from angle C\. You know that (\w) = \S+?, (\w) = \S+ and (\w) = \S+\. What can you find first\?$/, (...has) => {
      const angles = has.filter((x) => x < 'a'), pair = angles.some((x) => has.includes(x.toLowerCase()))
      return only(given!, (c) => c.startsWith(angles.length === 2 ? 'The third angle' : angles.length === 0 ? 'An angle, with the law of cos' : pair ? 'An angle, with the law of sin' : 'A side, with the law of cos'))
    }],
    [/ (\d+) (?:kilometers|miles|meters) .*?turns? (\d+)° to the (?:left|right).*? (\d+) (?:more|miles more|meters more)\. Use a calculator\. How many (?:kilometers|miles|meters) .*, to the nearest tenth\?$/, (a, t, b) => toPlaces(far({ x: 0, y: 0 }, { x: +a + +b * Math.cos(+t * RAD), y: +b * Math.sin(+t * RAD) }), 1)],
  ]),
}
