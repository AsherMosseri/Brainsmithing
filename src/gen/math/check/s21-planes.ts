// Independent answers for strand 21, second part. A triangle is built from
// what's given, by putting its corners on the plane, and then measured.

import { angleAt, count, seen, toPlaces, type P } from './figure.ts'
import { choices, theOne } from './plane.ts'
import { find } from './see.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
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

type Pair = [number, number]
const partsOf = (v: string, env: Record<string, number> = {}): Pair => { const t = /^⟨(.+), (.+)⟩$/.exec(v); if (!t) throw new Error(`"${v}" isn't a vector`); return [valueAt(t[1], env), valueAt(t[2], env)] }
const vector = ([x, y]: readonly number[]): Truth => (a) => { const [s, t] = partsOf(a); return close(s, x) && close(t, y) }
const size = ([x, y]: Pair) => Math.hypot(x, y)
/** "2u − 3v", a part at a time. */
const mixed = (e: string, u: Pair, v: Pair): Pair => [valueAt(e, { u: u[0], v: v[0] }), valueAt(e, { u: u[1], v: v[1] })]
/** The dot product from three lengths: how much longer the sum of two is than the two would be at a right angle. */
const onto = (u: Pair, v: Pair) => (size([u[0] + v[0], u[1] + v[1]]) ** 2 - size(u) ** 2 - size(v) ** 2) / 2
const turnedBetween = (u: Pair, v: Pair) => angleAt({ x: u[0], y: u[1] }, { x: 0, y: 0 }, { x: v[0], y: v[1] })
/** An arrow by its name, from the words for its picture. */
function arrow(d: string, name: string): Pair {
  const [from, to] = find(d, new RegExp(`Arrow ${name} starts (.+?), and its tip is (.+?)\\.`)).map((w) => { const x = /(\d+) squares? (right|left)/.exec(w), y = /(\d+) squares? (up|down)/.exec(w); return { x: x ? +x[1] * (x[2] === 'right' ? 1 : -1) : 0, y: y ? +y[1] * (y[2] === 'up' ? 1 : -1) : 0 } })
  return [to.x - from.x, to.y - from.y]
}

/** Where a polar pair is on the plane. */
const put = (r: number, t: number): P => ({ x: r * Math.cos(t), y: r * Math.sin(t) })
const pairOf = (a: string): Pair => { const t = /^\((.+), (.+)\)$/.exec(a); if (!t) throw new Error(`"${a}" isn't a pair`); return [valueAt(t[1]), valueAt(t[2])] }
const samePoint = (p: Pair, q: Pair) => far(put(...p), put(...q)) < 1e-9 * (1 + Math.abs(p[0]))
const named = (r: number, t: number): Truth => (a) => { const [s, u] = pairOf(a); return s > 0 && u >= 0 && u < 2 * Math.PI && samePoint([s, u], [r, t]) }
const AROUND = Array.from({ length: 721 }, (_, i) => (i * Math.PI) / 360)
const out = (e: string) => (t: number): number => valueAt(e, { θ: t })
/** Whether an equation in r and θ and one in x and y have the same points: r is worked out at many angles, and near misses fail. */
function sameGraph(polar: string, plane: string): boolean {
  const [l, r] = polar.split(' = '), [u, v] = plane.split(' = '), gap = (x: number, y: number) => valueAt(u, { x, y }) - valueAt(v, { x, y })
  return [0.2, 0.5, 0.9, 1.2, 1.4].every((t) => {
    // The left side is r times something that goes by the angle alone.
    const k = valueAt(l, { r: 1, θ: t }), size = valueAt(r, { θ: t }) / k, p = put(size, t), q = put(size * 1.1, t)
    return Math.abs(gap(p.x, p.y)) < 1e-7 && Math.abs(gap(q.x, q.y)) > 1e-4
  })
}
/** Whether a rule goes through every place that a drawn curve's words name, and is that far out there. */
function onPolar(e: string, words: string): boolean {
  const f = out(e), spokes = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12), list = /Some of its places: (.+?)\./.exec(words)![1].split('; ')
  const rings = Number(/with (\d+) rings/.exec(words)![1]), most = Math.max(...AROUND.map((t) => Math.abs(f(t))))
  return close(most, rings, 1e-6) && list.every((s) => { if (s === 'at the middle') return spokes.some((t) => Math.abs(f(t)) < 1e-9); const [, r, k] = /^(\d+) rings? out on spoke (\d+)$/.exec(s)!.map(Number), at = put(r, (k * Math.PI) / 12); return spokes.some((t) => far(put(f(t), t), at) < 1e-9) })
}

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
  'ma.s21.15': (p, d) => read(p, [
    [/^What vector is the arrow v\?$/, () => vector(arrow(d, 'v'))],
    [/^An arrow starts at \((\S+), (\S+)\) and ends at \((\S+), (\S+)\)\. What vector is it\?$/, (...s) => { const [a, b, c, e] = s.map((x) => valueAt(x)); return (v) => { const [x, y] = partsOf(v); return close(a + x, c) && close(b + y, e) } }],
    [/^How long is the vector (⟨.+⟩)\?$/, (v) => whole(Math.round(size(partsOf(v)) * 1e8) / 1e8)],
    [/^How long is the vector (⟨.+⟩), in simplest radical form\?$/, (v) => (a) => close(valueAt(a), size(partsOf(v)))],
    [/^Say that u = (⟨.+?⟩) and v = (⟨.+?⟩)\. What vector is (.+)\?$/, (u, v, e) => vector(mixed(e, partsOf(u), partsOf(v)))],
    [/^What vector is (u . v)\?$/, (e) => vector(mixed(e, arrow(d, 'u'), arrow(d, 'v')))],
    [/^A vector is (\d+) long\. It points (\d+)° counterclockwise from straight right\. What vector is it, with exact numbers\?$/, (n, t) => vector([+n * Math.cos(+t * RAD), +n * Math.sin(+t * RAD)])],
    [/^A vector is (⟨.+⟩)\. Use a calculator\. How many degrees counterclockwise from straight right does it point, from 0 to 360, to the nearest degree\?$/, (v) => { const [x, y] = partsOf(v), n = size([x, y]); let best = 0; for (let k = 0; k < 36_000; k++) if (x * Math.cos((k / 100) * RAD) + y * Math.sin((k / 100) * RAD) > x * Math.cos(best * RAD) + y * Math.sin(best * RAD)) best = k / 100; if (n === 0) throw new Error('no direction'); return whole(Math.round(best)) }],
    [/^A vector points the same way as (⟨.+⟩), but it’s only 1 long\. What vector is it\?$/, (v) => (a) => { const [x, y] = partsOf(v), [s, t] = partsOf(a); return close(size([s, t]), 1) && close(x * t, y * s) && x * s + y * t > 0 }],
    [/^.* (⟨.+?⟩) .*?(⟨.+?⟩)[^⟨]*\. How many (?!degrees)[^.]+\?$/, (u, v) => whole(Math.round(size(mixed('u + v', partsOf(u), partsOf(v))) * 1e8) / 1e8)],
  ]),
  'ma.s21.16': (p) => read(p, [
    [/^What is the dot product of (⟨.+?⟩) and (⟨.+?⟩)\?$/, (u, v) => whole(Math.round(onto(partsOf(u), partsOf(v)) * 1e6) / 1e6)],
    [/^Do (⟨.+?⟩) and (⟨.+?⟩) make a right angle\?$/, (u, v) => close(turnedBetween(partsOf(u), partsOf(v)), 90)],
    [/^The vectors (⟨.+?⟩) and (⟨.+?⟩) make a right angle\. What is k\?$/, (u, v) => { const hits = Array.from({ length: 401 }, (_, i) => i - 200).filter((k) => { const w = partsOf(u, { k }); return size(w) > 0 && close(turnedBetween(w, partsOf(v)), 90) }); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return whole(hits[0]) }],
    [/^Two arrows start at the same point: (⟨.+?⟩) and (⟨.+?⟩)\. Use a calculator\. How many degrees is the angle between them, to the nearest degree\?$/, (u, v) => whole(Math.round(turnedBetween(partsOf(u), partsOf(v))))],
    [/^Vector u is (\d+) long, and vector v is (\d+) long\. The angle between them is (\d+)°\. What is the exact value of u · v\?$/, (a, b, t) => { const v = onto([+a, 0], [+b * Math.cos(+t * RAD), +b * Math.sin(+t * RAD)]); return (x) => close(valueAt(x), v) }],
    [/^Is the angle between (⟨.+?⟩) and (⟨.+?⟩) more than 90°\?$/, (u, v) => turnedBetween(partsOf(u), partsOf(v)) > 90],
    // One pair of vectors that's as told: u straight across, and v with whatever part across makes the product.
    [/^Vector u is (\d+) long, and the dot product of u and v is (\S+)\. What is the dot product of u and (.+)\?$/, (a, n, e) => { const u: Pair = [+a, 0], v: Pair = [valueAt(n) / +a, 7]; return whole(Math.round(onto(u, mixed(e, u, v)) * 1e6) / 1e6) }],
    [/(\d+) newtons, .* makes (\d+)° .* (\d+) meters\. Work is the dot product of .* How many joules of work is that\?$/, (f, t, m) => whole(Math.round(onto([+f * Math.cos(+t * RAD), +f * Math.sin(+t * RAD)], [+m, 0]) * 1e6) / 1e6)],
  ]),
  'ma.s21.17': (p, d) => read(p, [
    [/^What are the polar coordinates of point P, with r above 0 and the angle from 0 up to 2π\?$/, () => { const [n, k] = find(d, /Point P is (\d+) rings? out on spoke (\d+)\./).map(Number); return named(n, k * 15 * RAD) }],
    [/^The polar coordinates of a point are \((\S+), (\S+)\)\. What point \(x, y\) is it, with exact numbers\?$/, (r, t) => (a) => { const [x, y] = pairOf(a); return close(x, valueAt(r) * Math.cos(valueAt(t))) && close(y, valueAt(r) * Math.sin(valueAt(t))) }],
    [/^A point is at \((\S+), (\S+)\)\. What are its polar coordinates, with r above 0 and the angle from 0 up to 2π\?$/, (x, y) => named(size([valueAt(x), valueAt(y)]), Math.atan2(valueAt(y), valueAt(x)))],
    [/^The point \((\S+), (\S+)\) is in polar coordinates\. It can also be written with r = (\S+)\. What is the angle then, from 0 up to 2π and in terms of π\?$/, (r, t, s) => (a) => valueAt(a) >= 0 && valueAt(a) < 2 * Math.PI && samePoint([valueAt(r), valueAt(t)], [valueAt(s), valueAt(a)])],
    [/^The point \((\S+), (\S+)\) is in polar coordinates\. What other angle, between −2π and 0, names the same point with r = (\S+), in terms of π\?$/, (r, t, s) => (a) => valueAt(a) < 0 && valueAt(a) > -2 * Math.PI && samePoint([valueAt(r), valueAt(t)], [valueAt(s), valueAt(a)])],
    [/^What equation in x and y has the same graph as (.+)\?$/, (e) => (a) => sameGraph(e, a)],
    [/^Two points have polar coordinates \((\S+), (\S+)\) and \((\S+), (\S+)\)\. How far apart are they, in simplest radical form\?$/, (...s) => { const [r, t, q, u] = s.map((x) => valueAt(x)); return (a) => close(valueAt(a), far(put(r, t), put(q, u))) }],
  ]),
  'ma.s21.18': (p, d, given) => read(p, [
    [/^A curve has the equation r = (.+)\. How far from the origin is it at the angle (\S+)\?$/, (e, t) => whole(Math.round(Math.abs(out(e)(valueAt(t))) * 1e8) / 1e8)],
    [/^A curve has the equation r = (.+)\. How far from the origin is it where it’s (farthest|closest)\?$/, (e, w) => { const all = AROUND.map((t) => Math.abs(out(e)(t))); return whole(Math.round((w === 'farthest' ? Math.max(...all) : Math.min(...all)) * 1e6) / 1e6) }],
    // A petal has one farthest place: count those, by where they are on the plane.
    [/^The curve r = (.+) looks like a flower\. How many petals does it have\?$/, (e) => { const f = out(e), fine = Array.from({ length: 10_080 }, (_, i) => (i * 2 * Math.PI) / 10_080), most = Math.max(...fine.map((t) => Math.abs(f(t)))); return whole(new Set(fine.filter((t) => Math.abs(f(t)) > most - 1e-9).map((t) => { const { x, y } = put(f(t), t); return `${Math.round(x * 1e4) + 0} ${Math.round(y * 1e4) + 0}` })).size) }],
    [/^The curve r = (.+) is a circle through the origin\. How long is its radius\?$/, (e) => { const at = AROUND.map((t) => put(out(e)(t), t)), wide = Math.max(...at.map((q) => q.x)) - Math.min(...at.map((q) => q.x)); return toPlaces(wide / 2, 4) }],
    [/^A curve has the equation r = (.+)\. What is the first angle, from 0 up and in terms of π, where it goes through the origin\?$/, (e) => { const t = AROUND.find((x) => Math.abs(out(e)(x)) < 1e-9)!; return (a) => close(valueAt(a), t, 1e-8) }],
    [/^Which is the graph of r = (.+)\?$/, (e) => theOne(choices(d), (w) => onPolar(e, w))],
    [/^Which equation draws this curve\?$/, () => only(given!, (c) => onPolar(bare(c).replace('r = ', ''), d))],
    [/^What does the graph of r = (.+) look like\?$/, (e) => {
      const all = AROUND.map(out(e)), least = Math.min(...all), at = AROUND.map((t, i) => put(all[i], t)), mid = { x: (Math.max(...at.map((q) => q.x)) + Math.min(...at.map((q) => q.x))) / 2, y: (Math.max(...at.map((q) => q.y)) + Math.min(...at.map((q) => q.y))) / 2 }, round = at.every((q) => close(far(q, mid), far(at[0], mid), 1e-6))
      return only(given!, (c) => c.startsWith(round ? 'A circle' : Math.abs(least) < 1e-9 ? 'A heart' : least < 0 ? 'A curve with a small loop' : 'A curve that never'))
    }],
  ]),
}
