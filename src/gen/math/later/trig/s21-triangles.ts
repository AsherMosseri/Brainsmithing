// Strand 21: any triangle, not just a right one. The law of sines, the case
// where two triangles fit or none does, and the law of cosines. A side found
// from sines given to three places also comes out right from a calculator's own.

import { apexBy, apex, figure, placed, polar, pose, shown3, trio, type Trig } from '../geo/kit.ts'
import { choice, frac, m, N, scaled, skill, until, type FullMaker, type R, type Vals, type Wrong } from './kit.ts'
import type { Dec } from '../../build.ts'
import type { Figure, FigureAngle, FigureSide } from '../../../../diagram/types.ts'

const RAD = Math.PI / 180
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD)
/** To so many places, or null where another way of working might round the other way. */
const steady = (x: number, places: number): Dec | null => { const t = x * 10 ** places, off = Math.abs(t - Math.floor(t) - 0.5); return off < 0.08 ? null : scaled(Math.round(x * 1e6), 6) }
/** With a table's three places, and with the real thing: both have to round to the same. */
const both = (table: number, real: number, places: number): Dec | null => { const a = steady(table, places), b = steady(real, places); return a && b && Math.round(table * 10 ** places) === Math.round(real * 10 ** places) ? a : null }
const three = (f: Trig, d: number) => Number(shown3(f, f === 'sin' && d > 90 ? 180 - d : d))
const tenth = (x: number): string => (Math.round(x * 10) / 10).toFixed(1)
const dec = (x: number, places = 1): Dec => scaled(Math.round(x * 10 ** places), places)
const long = (x: number): string => String(Math.round(x * 1000) / 1000)
const apart = (d: number, ...from: readonly number[]) => from.every((x) => Math.abs(d - x) > 3)
type Names = [string, string, string]
/** A triangle by the angles at its first two corners and the side between them, with whatever is said on it. */
function byAngles(r: R, n: Names, A: number, B: number, side: number, sides: readonly [on: 'a' | 'b' | 'c', text: string][], angles: readonly [at: 0 | 1 | 2, text: string][]): Figure {
  return drawnAs(r, n, { [n[0]]: [0, 0], [n[1]]: [side, 0], [n[2]]: apexBy(side, A, B) }, sides, angles)
}
function drawnAs(r: R, n: Names, at: Record<string, readonly [number, number]>, sides: readonly [on: 'a' | 'b' | 'c', text: string][], angles: readonly [at: 0 | 1 | 2, text: string][]): Figure {
  const [turn, flip] = pose(r), ON = { a: n[1] + n[2], b: n[0] + n[2], c: n[0] + n[1] }, CORNER = [n[1] + n[0] + n[2], n[0] + n[1] + n[2], n[0] + n[2] + n[1]]
  return figure(`Triangle ${n.join('')}.`, placed(at, turn, flip), (['a', 'b', 'c'] as const).map((k): FigureSide => [ON[k], sides.find(([on]) => on === k)?.[1] ?? '']), angles.map(([i, t]): FigureAngle => [CORNER[i], t]))
}

// ---------- 21.12 Law of sines ----------

const FIRST_LAW = 'In any triangle, a side over the sine of the angle across from it is the same for all three'
const WAYS: readonly { tell: (c: number, A: number, B: number) => string }[] = [
  { tell: (c, A, B) => `Two lookouts, P and Q, are ${c} miles apart. Both see smoke. The angle at P between Q and the smoke is ${A}°, and the angle at Q between P and the smoke is ${B}°. How far is the smoke from P, to the nearest tenth of a mile?` },
  { tell: (c, A, B) => `Two posts, P and Q, stand ${c} meters apart on one side of a river. A tree is on the other side. The angle at P between Q and the tree is ${A}°, and the one at Q between P and the tree is ${B}°. How far is the tree from P, to the nearest tenth of a meter?` },
  { tell: (c, A, B) => `A kite is up over a field. Two friends, P and Q, hold strings to it, ${c} yards apart. P’s string makes ${A}° with the ground between them, and Q’s makes ${B}°. How long is P’s string, to the nearest tenth of a yard?` },
  { tell: (c, A, B) => `A boat is seen from two docks, P and Q, that are ${c} meters apart. The angle at P between Q and the boat is ${A}°, and the angle at Q between P and the boat is ${B}°. How far is the boat from P, to the nearest tenth of a meter?` },
]
/** How far apart the two are in each, so that the far thing can still be seen. */
const APART: readonly ((r: R) => number)[] = [(r) => r.int(4, 12), (r) => r.int(4, 60), (r) => r.int(10, 60), (r) => 10 * r.int(4, 30)]
/** An angle, the side across from it, and another side: how many triangles have them. */
function howMany(A: number, a: number, b: number): number { const h = b * sin(A); return A >= 90 ? (a > b ? 1 : 0) : Math.abs(a - h) < 1e-9 ? 1 : a < h ? 0 : a < b ? 2 : 1 }
const fit = (k: number): string => `So ${['none fits', 'one triangle fits', 'two triangles fit'][k]}: ${k}`
const S2112 = skill('ma.s21.12',
  'Finding sides and angles of a triangle that has no right angle.',
  'Divide a side by the sine of the angle across from it. In any triangle, all three sides give the same number. So a side, the angle across from it, and one more give the rest. Going back to an angle, watch out. Two angles that add to 180° have the same sine. So sometimes two triangles fit.', [
    {
      kind: 'a side', at: [6, 0, 0], tight: true,
      make: (r) => until(() => { const n = trio(r, true), A = r.int(32, 95), B = r.int(32, 95), a = r.int(5, 24), C = 180 - A - B; if (C < 30 || C > 100 || !apart(A, B, 90) || !apart(B, 90)) return null; const raw = both((a * three('sin', B)) / three('sin', A), (a * sin(B)) / sin(A), 1); return raw ? { q: `How long is x, to the nearest tenth? A calculator is fine. Use sin ${A}° = ${sin3(A)} and sin ${B}° = ${sin3(B)}.`, v: { A, B, a }, fig: byAngles(r, n, A, B, (a * sin(C)) / sin(A), [['a', String(a)], ['b', 'x']], [[0, `${A}°`], [1, `${B}°`]]), raw, places: 1 } : null }),
      steps: (v) => [`${FIRST_LAW}.`, `The ${v.a} is across from ${v.A}°, and x is across from ${v.B}°. So x ÷ ${sin3(v.B)} is the same as ${v.a} ÷ ${sin3(v.A)}.`, `${v.a} ÷ ${sin3(v.A)} is about ${long(v.a / Number(sin3(v.A)))}. Multiply by ${sin3(v.B)}: about ${long((v.a * Number(sin3(v.B))) / Number(sin3(v.A)))}.`, `To the nearest tenth, that’s ${tenth((v.a * Number(sin3(v.B))) / Number(sin3(v.A)))}.`],
      slips: (v): Wrong[] => [[dec((v.a * Number(sin3(v.A))) / Number(sin3(v.B))), 'That’s upside down. Each side goes over the sine of the angle across from it.'], [dec((v.a * v.B) / v.A), 'Sides go with the sines of the angles, not with the angles.'], [dec(v.a * Number(sin3(v.B))), `Divide by the sine of ${v.A}° too.`]],
    },
    {
      kind: 'set it up', at: [4, 0, 0], tight: true,
      make: (r) => until(() => {
        const n = trio(r, true), A = r.int(32, 95), B = r.int(32, 95), a = r.int(5, 24), C = 180 - A - B
        if (C < 30 || C > 100 || !apart(A, B, 90) || !apart(B, 90)) return null
        const e = (x: number, k: number, y: number) => m(`x/(sin ${x}°) = ${k}/(sin ${y}°)`)
        return { q: `Which equation gives the side marked x?`, v: { A, B, a }, fig: byAngles(r, n, A, B, (a * sin(C)) / sin(A), [['a', String(a)], ['b', 'x']], [[0, `${A}°`], [1, `${B}°`]]), right: { text: e(B, a, A), why: 'Each side is over the sine of the angle across from it.' }, wrong: [{ text: e(A, a, B), why: 'Each side is over the wrong angle: one next to it.' }, { text: m(`x/${B} = ${a}/${A}`), why: 'It’s the sines that go with the sides, not the angles.' }, { text: m(`x sin ${B}° = ${a} sin ${A}°`), why: 'Each side is divided by its sine, not multiplied.' }] }
      }),
      steps: (v, p) => [`Look across the triangle. The ${v.a} is across from ${v.A}°, and x is across from ${v.B}°.`, `${FIRST_LAW}.`, `So it’s ${choice(p)}`],
    },
    {
      kind: 'the third angle first', at: [0, 5, 0], tight: true,
      make: (r) => until(() => { const n = trio(r, true), A = r.int(30, 100), B = r.int(30, 100), C = 180 - A - B, c = r.int(5, 24); if (C < 28 || C > 105 || !apart(A, B, C, 90) || !apart(B, C, 90)) return null; const raw = steady((c * sin(A)) / sin(C), 1); return raw ? { q: 'Use a calculator. How long is the side marked x, to the nearest tenth?', v: { A, B, C, c }, fig: byAngles(r, n, A, B, c, [['c', String(c)], ['a', 'x']], [[0, `${A}°`], [1, `${B}°`]]), raw, places: 1 } : null }),
      steps: (v) => [`You know the side of ${v.c}, but not the angle across from it. The three add to 180°: ${m(`180 − ${v.A} − ${v.B} = ${v.C}`)}.`, `So x over the sine of ${v.A}° is the same as ${v.c} over the sine of ${v.C}°.`, `Multiply ${v.c} by the sine of ${v.A}° and divide by the sine of ${v.C}°: about ${long((v.c * sin(v.A)) / sin(v.C))}.`, `To the nearest tenth, that’s ${tenth((v.c * sin(v.A)) / sin(v.C))}.`],
      slips: (v): Wrong[] => [[dec((v.c * sin(v.A)) / sin(v.B)), `The ${v.c} isn’t across from ${v.B}°. Find the third angle.`], [dec((v.c * sin(v.C)) / sin(v.A)), 'That’s upside down. Each side goes over the sine of the angle across from it.'], [dec((v.c * sin(v.B)) / sin(v.C)), `That’s the side across from ${v.B}°.`]],
    },
    {
      kind: 'an angle', at: [0, 5, 0], tight: true,
      make: (r) => until(() => { const n = trio(r), A = r.int(35, 125), a = r.int(6, 26), b = r.int(4, 24), B = Math.asin((b * sin(A)) / a) / RAD; if (b >= a || !apart(A, 90) || B < 18 || 180 - A - B < 22 || Math.abs(A - B) < 5) return null; const raw = steady(B, 0); return raw ? { q: 'Use a calculator. How many degrees is the angle marked ?, to the nearest degree?', v: { A, a, b }, fig: byAngles(r, n, A, B, (a * sin(180 - A - B)) / sin(A), [['a', String(a)], ['b', String(b)]], [[0, `${A}°`], [1, '?']]), raw, places: 0 } : null }),
      steps: (v) => { const s = (v.b * sin(v.A)) / v.a, B = Math.asin(s) / RAD; return [`The ${v.a} is across from ${v.A}°, and the ${v.b} is across from the angle you want.`, `So its sine is ${v.b} times the sine of ${v.A}°, over ${v.a}. That’s about ${long(s)}.`, `Go back with the inverse sine: about ${long(Math.round(B * 10) / 10)}°.${v.b < v.a ? ` It’s across from the shorter side, so it’s less than ${v.A}°, and the other angle with that sine is too big.` : ''}`, `To the nearest degree, that’s ${Math.round(B)}.`] },
      slips: (v): Wrong[] => { const B = Math.asin((v.b * sin(v.A)) / v.a) / RAD; return [[180 - Math.round(B), `That has the same sine. But with ${v.A}° it’s too much for one triangle.`], [180 - v.A - Math.round(B), 'That’s the third angle.'], ...((v.a * sin(v.A)) / v.b <= 1 ? [[Math.round(Math.asin((v.a * sin(v.A)) / v.b) / RAD), 'That’s upside down. Each side goes over the sine of the angle across from it.'] as Wrong] : []), [Math.round((v.b * v.A) / v.a), 'Sides go with the sines of the angles, not with the angles.']] },
    },
    {
      kind: 'how many triangles', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const n = trio(r), A = r.pick([30, 30, r.int(25, 70), r.int(25, 70), r.int(25, 70), r.int(100, 140)]), b = r.int(5, 20), h = b * sin(A), a = A === 30 && r.bool(0.4) ? b / 2 : r.int(3, 24); if (!Number.isInteger(a) || a === b || (Math.abs(a - h) > 1e-9 && Math.abs(a - h) < 0.4)) return null; return { q: `In triangle ${n.join('')}, angle ${n[0]} is ${A}°, side ${n[1]}${n[2]} is ${a} and side ${n[0]}${n[2]} is ${b}. How many different triangles fit that?`, v: { A, a, b }, num: howMany(A, a, b) } }),
      steps: (v) => { const k = howMany(v.A, v.a, v.b), h = v.b * sin(v.A), touch = Math.abs(v.a - h) < 1e-9; return v.A >= 90 ? [`The angle is over 90°, so the side across from it has to be the longest.`, `The side across from it is ${v.a}, and the other is ${v.b}. So it ${k ? 'is' : 'isn’t'} long enough.`, fit(k)] : [`Swing the side of ${v.a} from the end of the side of ${v.b}, and see how often it reaches the third side.`, `The shortest way there is ${v.b} times the sine of ${v.A}°, ${touch ? `which is ${v.a}` : `about ${long(h)}`}.`, touch ? 'The side is exactly that long, so it only just touches, in one place.' : k === 0 ? `${v.a} is shorter than that, so it can’t reach.` : k === 2 ? `${v.a} is long enough to reach, and shorter than ${v.b}. So it reaches in two places.` : `${v.a} is longer than ${v.b}. So it reaches in only one place that makes a triangle.`, fit(k)] },
      slips: (v): Wrong[] => { const k = howMany(v.A, v.a, v.b); return ([[2, k === 0 ? 'Check that the side across from the angle is long enough to reach.' : 'Two triangles take a side that’s long enough to reach, and shorter than the other one.'], [1, k === 2 ? 'A sine belongs to two angles, and here both of them fit.' : 'Check that the side across from the angle is long enough to reach.'], [0, 'The side across from the angle is long enough to reach.'], [3, 'A sine belongs to only two angles under 180°.']] as Wrong[]).filter(([x]) => x !== k) },
    },
    {
      kind: 'the other triangle', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const n = trio(r), A = r.int(25, 60), a = r.int(5, 20), b = r.int(6, 24), s = (b * sin(A)) / a; if (a >= b || s > 0.97 || howMany(A, a, b) !== 2) return null; const B = 180 - Math.asin(s) / RAD, raw = steady(B, 0); return raw && 180 - A - B > 4 ? { q: `In triangle ${n.join('')}, angle ${n[0]} is ${A}°, side ${n[1]}${n[2]} is ${a} and side ${n[0]}${n[2]} is ${b}. Angle ${n[1]} is more than 90°. Use a calculator. How many degrees is angle ${n[1]}, to the nearest degree?`, v: { A, a, b }, raw, places: 0 } : null }),
      steps: (v) => { const s = (v.b * sin(v.A)) / v.a, B = Math.asin(s) / RAD; return [`The ${v.b} is across from the angle you want. Its sine is ${v.b} times the sine of ${v.A}°, over ${v.a}: about ${long(s)}.`, `The inverse sine gives about ${long(Math.round(B * 100) / 100)}°. That’s the one under 90°.`, `The other angle with the same sine is that much less than 180°: about ${long(180 - Math.round(B * 100) / 100)}°.`, `To the nearest degree, that’s ${Math.round(180 - B)}.`] },
      slips: (v): Wrong[] => { const B = Math.asin((v.b * sin(v.A)) / v.a) / RAD; return [[Math.round(B), 'That’s the one under 90°. Take it from 180°.'], [Math.round(B - v.A), 'That’s the third angle.'], [Math.round(180 - v.A - B), 'That’s the third angle, in the triangle that has no angle over 90°.']] },
    },
    {
      kind: 'how far away', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const i = r.int(0, WAYS.length - 1), A = r.int(30, 85), B = r.int(30, 85), c = APART[i](r), C = 180 - A - B; if (C < 20 || !apart(A, B, C) || !apart(B, C) || (i === 2 && (A < 40 || B < 40))) return null; const raw = steady((c * sin(B)) / sin(C), 1); return raw ? { q: WAYS[i].tell(c, A, B), v: { i, A, B, C, c }, raw, places: 1 } : null }),
      steps: (v) => [`Draw the triangle. The side of ${v.c} is between the two angles, so it’s across from the third one: ${m(`180 − ${v.A} − ${v.B} = ${v.C}`)} degrees.`, `The side you want ends at P, so it’s across from Q’s angle, ${v.B}°.`, `Multiply ${v.c} by the sine of ${v.B}° and divide by the sine of ${v.C}°: about ${long((v.c * sin(v.B)) / sin(v.C))}.`, `To the nearest tenth, that’s ${tenth((v.c * sin(v.B)) / sin(v.C))}.`],
      slips: (v): Wrong[] => [[dec((v.c * sin(v.A)) / sin(v.C)), 'That’s how far it is from Q. The side from P is across from Q’s angle.'], [dec((v.c * sin(v.B)) / sin(v.A)), `The ${v.c} is across from the third angle.`], [dec((v.c * sin(v.C)) / sin(v.B)), 'That’s upside down.']],
    },
  ])
const sin3 = (d: number): string => (d > 90 ? shown3('sin', 180 - d) : shown3('sin', d))

// ---------- 21.13 Law of cosines ----------

/** Whole sides around 60° and 120°: the two next to the angle, then the one across. */
const SIXTY = [[3, 8, 7], [5, 8, 7], [7, 15, 13], [8, 15, 13], [5, 21, 19], [16, 21, 19]] as const, WIDE = [[3, 5, 7], [7, 8, 13], [5, 16, 19], [11, 24, 31], [7, 33, 37], [9, 15, 21]] as const
const across = (a: number, b: number, C: number) => Math.sqrt(a * a + b * b - 2 * a * b * cos(C))
const angleFrom = (a: number, b: number, c: number) => Math.acos((a * a + b * b - c * c) / (2 * a * b)) / RAD
const wedge = (r: R, n: Names, a: number, b: number, C: number, x: string): Figure => drawnAs(r, n, { [n[2]]: [0, 0], [n[0]]: [b, 0], [n[1]]: polar(a, C) }, [['a', String(a)], ['b', String(b)], ['c', x]], [[2, `${C}°`]])
const SECOND_LAW = 'It works like the Pythagorean theorem, less twice the two sides times the cosine of the angle between them'
const squaresOf = (v: Vals): string => m(`${v.a}^2 + ${v.b}^2 = ${v.a * v.a + v.b * v.b}`)
/** What someone knows about a triangle, and what that lets them find first. */
const FIRSTS = [
  ['A side, with the law of cosines', 'To find a side that way, you need the two others and the angle between them.'], ['An angle, with the law of cosines', 'To find an angle that way, you need all three sides.'],
  ['An angle, with the law of sines', 'That takes an angle, the side across from it, and another side.'], ['The third angle, from 180°', 'That takes two angles.'],
] as const
const KNOWN = ['You know two sides and the angle between them. No side has its own angle known, so the law of sines can’t start.', 'You know three sides and no angle. The law of sines needs an angle to start.', 'You know an angle and the side across from it. One more side gives its angle’s sine.', 'You know two angles, and the three add to 180°.'] as const
/** The three facts, with the letters moved around: whichever is called A, the pattern is the same. */
function facts(r: R, i: number): string {
  const [x, y, z] = r.shuffle([0, 1, 2]), L = 'ABC', l = 'abc', [a, b, c] = until(() => { const t = [r.int(5, 15), r.int(5, 15), r.int(5, 15)].sort((p, q) => q - p); return t[0] < t[1] + t[2] - 1 && new Set(t).size === 3 ? t : null }), A = 5 * r.int(6, 15), B = 5 * r.int(6, 15)
  const list: [string, string][] = i === 0 ? [[L[x], `${A}°`], [l[y], String(b)], [l[z], String(c)]] : i === 1 ? [[l[x], String(a)], [l[y], String(b)], [l[z], String(c)]] : i === 2 ? [[L[x], `${A}°`], [l[x], String(a)], [l[y], String(b)]] : [[L[x], `${A}°`], [L[y], `${B}°`], [l[r.pick([x, y, z])], String(a)]]
  const [p, q, t] = list.sort(([m1], [m2]) => (m1.toUpperCase() < m2.toUpperCase() || (m1.toUpperCase() === m2.toUpperCase() && m1 < m2) ? -1 : 1)).map(([k, v]) => m(`${k} = ${v}`))
  return `${p}, ${q} and ${t}`
}
const TRIPS: readonly ((a: number, b: number, t: number) => string)[] = [
  (a, b, t) => `You walk ${a} kilometers straight ahead. Then you turn ${t}° to the left and walk ${b} more. Use a calculator. How many kilometers are you from where you started, to the nearest tenth?`,
  (a, b, t) => `A boat sails ${a} miles in a straight line. Then it turns ${t}° to the right and sails ${b} miles more. Use a calculator. How many miles is it from its starting point, to the nearest tenth?`,
  (a, b, t) => `A robot rolls ${a} meters forward. It turns ${t}° to the right, and then rolls ${b} meters more. Use a calculator. How many meters is it from where it started, to the nearest tenth?`,
]
const S2113 = skill('ma.s21.13',
  'Finding sides and angles when no side has its own angle known.',
  'Sides a and b meet at angle C. The side across is c, and `c^2 = a^2 + b^2 − 2ab cos C`. At 90° the cosine is 0, and it’s the Pythagorean theorem. For a wider angle the cosine is negative, so c is longer. With three sides known, solve it for the cosine to get an angle.', [
    {
      kind: 'a special angle', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const C = r.pick([60, 120]), [a, b, c] = C === 60 ? r.pick(SIXTY) : r.pick(WIDE), k = r.int(1, 3), swap = r.bool(), x = k * (swap ? b : a), y = k * (swap ? a : b); return Math.max(x, y) > 34 ? null : { q: `How long is the side marked x? Use cos ${C}° = ${C === 60 ? '1/2' : '−1/2'}.`, v: { a: x, b: y, C, c: k * c }, fig: wedge(r, trio(r, true), x, y, C, 'x'), num: k * c } }),
      steps: (v) => { const s = v.a * v.a + v.b * v.b, ab = v.a * v.b; return [`${SECOND_LAW}.`, `The two squares: ${squaresOf(v)}.`, `Twice the sides times the cosine: ${m(`2 · ${v.a} · ${v.b} · ${v.C === 60 ? '1/2' : '(−1/2)'} = ${N(v.C === 60 ? ab : -ab)}`)}.`, `${v.C === 60 ? 'Take it away' : 'Taking away a negative adds'}: ${m(`${s} ${v.C === 60 ? '−' : '+'} ${ab} = ${v.c * v.c}`)}.`, `Take the root: ${m(`√${v.c * v.c} = ${v.c}`)}`] },
      slips: (v): Wrong[] => { const wrong = Math.sqrt(v.a * v.a + v.b * v.b + (v.C === 60 ? 1 : -1) * v.a * v.b); return [[v.c * v.c, 'That’s its square. Take the root.'], [v.a * v.a + v.b * v.b, 'That’s the two squares. The part with the cosine is next, and then a root.'], ...(Number.isInteger(wrong) ? [[wrong, v.C === 60 ? 'The part with the cosine is taken away.' : 'The cosine is negative here, so taking it away adds.'] as Wrong] : []), [v.a + v.b, 'That’s the long way around, along the two sides.']] },
    },
    {
      kind: 'a side', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const a = r.int(5, 20), b = r.int(5, 20), C = r.int(28, 82), k = three('cos', C); if (a === b || !apart(C, 60, 45)) return null; const raw = both(Math.sqrt(a * a + b * b - 2 * a * b * k), across(a, b, C), 1); return raw && across(a, b, C) > 4 ? { q: `How long is x, to the nearest tenth? A calculator is fine. Use cos ${C}° = ${shown3('cos', C)}.`, v: { a, b, C }, fig: wedge(r, trio(r, true), a, b, C, 'x'), raw, places: 1 } : null }),
      steps: (v) => { const k = three('cos', v.C), s = v.a * v.a + v.b * v.b, t = 2 * v.a * v.b * k; return [`${SECOND_LAW}.`, `The two squares: ${squaresOf(v)}.`, `The part to take away: 2 × ${v.a} × ${v.b} × ${shown3('cos', v.C)} = ${long(t)}.`, `That leaves ${s} − ${long(t)} = ${long(s - t)}.`, `Take the root: about ${long(Math.sqrt(s - t))}. To the nearest tenth, that’s ${tenth(Math.sqrt(s - t))}.`] },
      slips: (v): Wrong[] => sideSlips(v, three('cos', v.C)),
    },
    {
      kind: 'an angle', at: [0, 5, 0], tight: true,
      make: (r) => until(() => { const [a, b, c] = [r.int(5, 20), r.int(5, 20), r.int(5, 24)], x = (a * a + b * b - c * c) / (2 * a * b); if (Math.abs(x) > 0.9 || new Set([a, b, c]).size < 3) return null; const C = angleFrom(a, b, c), others = [angleFrom(b, c, a), angleFrom(a, c, b)], raw = steady(C, 0); return raw && apart(C, 90, ...others) && Math.min(...others) > 22 ? { q: 'Use a calculator. How many degrees is the angle marked ?, to the nearest degree?', v: { a, b, c }, fig: bySides(r, a, b, c, [['a', String(a)], ['b', String(b)], ['c', String(c)]]), raw, places: 0 } : null }),
      steps: (v) => angleSteps(v, `The angle is between the ${v.a} and the ${v.b}, and across from the ${v.c}.`),
      slips: (v): Wrong[] => angleSlips(v),
    },
    {
      kind: 'a side past 90°', at: [0, 5, 0], tight: true,
      make: (r) => until(() => { const a = r.int(4, 16), b = r.int(4, 16), C = r.int(96, 150); if (a === b || !apart(C, 120)) return null; const raw = steady(across(a, b, C), 1); return raw ? { q: 'Use a calculator. How long is the side marked x, to the nearest tenth?', v: { a, b, C }, fig: wedge(r, trio(r, true), a, b, C, 'x'), raw, places: 1 } : null }),
      steps: (v) => { const s = v.a * v.a + v.b * v.b, t = 2 * v.a * v.b * cos(v.C); return [`The angle is over 90°, so its cosine is negative: about ${N(frac(Math.round(cos(v.C) * 1000), 1000)).startsWith('−') ? `−${long(-cos(v.C))}` : long(cos(v.C))}.`, `The two squares: ${squaresOf(v)}.`, `Twice the sides times that cosine, before rounding it, is about −${long(-t)}.`, `Taking away a negative adds: ${s} + ${long(-t)} is about ${long(s - t)}.`, `Take the root: about ${long(Math.sqrt(s - t))}. To the nearest tenth, that’s ${tenth(Math.sqrt(s - t))}.`] },
      slips: (v): Wrong[] => sideSlips(v, cos(v.C)),
    },
    {
      kind: 'its biggest angle', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const xs = [r.int(4, 18), r.int(4, 18), r.int(5, 24)], [a, b, c] = [...xs].sort((i, j) => i - j); if (a === b || b === c || a + b <= c + 1) return null; const C = angleFrom(a, b, c), raw = steady(C, 0); return raw && C > 65 && C < 150 && Math.abs(C - 90) > 3 && C - angleFrom(a, c, b) > 4 ? { q: `A triangle’s sides are ${xs[0]}, ${xs[1]} and ${xs[2]}. Use a calculator. How many degrees is its biggest angle, to the nearest degree?`, v: { a, b, c }, raw, places: 0 } : null }),
      steps: (v) => angleSteps(v, `The biggest angle is across from the longest side, ${v.c}. So the ${v.a} and the ${v.b} are next to it.`),
      slips: (v): Wrong[] => [[Math.round(angleFrom(v.a, v.c, v.b)), `That’s the angle across from the ${v.b}. The biggest one is across from the ${v.c}.`], [Math.round(angleFrom(v.b, v.c, v.a)), 'That’s the smallest angle.'], ...angleSlips(v).filter(([, why]) => !why.startsWith('That’s the angle'))],
    },
    {
      kind: 'which law', at: [0, 0, 4], told: true,
      make(r) { const i = r.int(0, 3), [right, ...wrong] = [i, ...[0, 1, 2, 3].filter((k) => k !== i)].map((k) => ({ text: FIRSTS[k][0], why: k === i ? KNOWN[i] : FIRSTS[k][1] })); return { q: `Side a is across from angle A, side b from angle B, and side c from angle C. You know that ${facts(r, i)}. What can you find first?`, v: { i }, right, wrong } },
      steps: (v, p) => ['See which facts go together: a side with the angle across from it, or two sides with the angle between them.', KNOWN[v.i], `So start with this: ${choice(p)}`],
    },
    {
      kind: 'a walk with a turn', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const i = r.int(0, TRIPS.length - 1), a = r.int(3, 20), b = r.int(3, 20), t = r.int(20, 130), C = 180 - t; if (a === b || !apart(t, 90)) return null; const raw = steady(across(a, b, C), 1); return raw && Math.abs(across(a, b, C) - across(a, b, t)) > 1 ? { q: TRIPS[i](a, b, t), v: { i, a, b, t, C }, raw, places: 1 } : null }),
      steps: (v) => { const s = v.a * v.a + v.b * v.b, t = 2 * v.a * v.b * cos(v.C); return [`Turning ${v.t}° bends the path away from straight on. Inside the triangle, the angle is ${m(`180 − ${v.t} = ${v.C}`)} degrees.`, `The two squares: ${squaresOf(v)}.`, `Twice the sides times the cosine of ${v.C}° is about ${t < 0 ? `−${long(-t)}` : long(t)}.`, `${t < 0 ? 'Taking away a negative adds' : 'Take that away'}: ${s} ${t < 0 ? '+' : '−'} ${long(Math.abs(t))} is about ${long(s - t)}.`, `Take the root: about ${long(Math.sqrt(s - t))}. To the nearest tenth, that’s ${tenth(Math.sqrt(s - t))}.`] },
      slips: (v): Wrong[] => [[dec(across(v.a, v.b, v.t)), `The turn isn’t the angle inside the triangle. That’s 180° less ${v.t}°.`], [dec(Math.sqrt(v.a * v.a + v.b * v.b)), 'That’s for a right angle. The part with the cosine is missing.'], [v.a + v.b, 'That’s how far it went, not how far away it ended.']],
    },
  ])
/** A triangle by its three sides, with c along the bottom and the angle across from it asked for. */
function bySides(r: R, a: number, b: number, c: number, sides: readonly [on: 'a' | 'b' | 'c', text: string][]): Figure { const n = trio(r); return drawnAs(r, n, { [n[0]]: [0, 0], [n[1]]: [c, 0], [n[2]]: apex(c, b, a) }, sides, [[2, '?']]) }
function sideSlips(v: Vals, k: number): Wrong[] {
  const s = v.a * v.a + v.b * v.b, t = 2 * v.a * v.b * k
  return [[dec(s - t), 'That’s its square. Take the root.'], [dec(Math.sqrt(s)), 'That’s for a right angle. The part with the cosine is missing.'], [dec(Math.sqrt(s + t)), k > 0 ? 'The part with the cosine is taken away.' : 'The cosine is negative, so taking it away makes the side longer.'], [dec(Math.sqrt(s - t / 2)), 'It’s twice the two sides times the cosine.'], ...((v.a - v.b) ** 2 * k > 0 ? [[dec(Math.sqrt((v.a - v.b) ** 2 * k)), 'Only the last part is multiplied by the cosine.'] as Wrong] : [])]
}
function angleSteps(v: Vals, first: string): string[] {
  const s = v.a * v.a + v.b * v.b, top = s - v.c * v.c, x = top / (2 * v.a * v.b), C = Math.acos(x) / RAD
  return [first, `Turn the law around. The cosine is the two squares less the third, over twice the two sides: ${m(`${v.a}^2 + ${v.b}^2 − ${v.c}^2 = ${N(top)}`)}, over ${m(`2 · ${v.a} · ${v.b} = ${2 * v.a * v.b}`)}.`, `That’s about ${x < 0 ? `−${long(-x)}, and a negative cosine means it’s over 90°` : long(x)}. The inverse cosine gives about ${long(Math.round(C * 10) / 10)}°.`, `To the nearest degree, that’s ${Math.round(C)}.`]
}
function angleSlips(v: Vals): Wrong[] {
  const C = angleFrom(v.a, v.b, v.c)
  return [[180 - Math.round(C), 'Check the sign of the cosine. The side across from the angle is the one taken away.'], [Math.round(angleFrom(v.a, v.c, v.b)), `That’s the angle across from the ${v.b}.`], [Math.round(angleFrom(v.b, v.c, v.a)), `That’s the angle across from the ${v.a}.`]]
}

export const TRIANGLE_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.12': S2112, 'ma.s21.13': S2113 }
