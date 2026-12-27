// Strand 20, second part: circles. Angles at the center and on the edge, the
// lengths that chords, secants and tangents make, radians, and four-sided
// shapes with every corner on a circle. Every circle here is drawn to scale.

import {
  D, figure, fmul, frac, gcd, m, N, over, polar, S, skill, solveLine, str, sum, TRIPLES, until,
  type At, type Figure, type FigureAngle, type FigureSide, type Frac, type FullMaker, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

/** Places on a circle of radius 10 around O, by their directions in degrees. */
const ring = (dirs: Readonly<Record<string, number>>): Record<string, At> => Object.fromEntries([['O', [0, 0] as At], ...Object.entries(dirs).map(([k, d]): [string, At] => [k, polar(10, d)])])
const two = (n: number): number => Math.round(n * 100) / 100 + 0
const circle = (of: string, at: Record<string, At>, sides: readonly (FigureSide | null)[], angles: readonly (FigureAngle | null)[] = [], more: Partial<Figure> = {}, r = 10): Figure => figure(of, Object.fromEntries(Object.entries(at).map(([k, [x, y]]) => [k, [two(x), two(y)]])), sides, angles, { ...more, circle: more.circle ? [more.circle[0], two(more.circle[1])] : ['O', two(r)] })
const d1 = (x: number): string => `${N(x)}°`
/** "2x + 5" with its degrees sign: "(2x + 5)°". */
const lin = (a: number, b: number): string => sum([[a, 'x'], [b, '']])
const linDeg = (a: number, b: number): string => (b ? `(${lin(a, b)})°` : `${lin(a, 0)}°`)
/** A line, ax + b, that comes to `v` at x, with small numbers. */
const lineTo = (r: R, x: number, v: number, most = 9): [number, number] | null => { const all = Array.from({ length: most - 1 }, (_, i): [number, number] => [i + 2, v - (i + 2) * x]).filter(([, b]) => b && Math.abs(b) <= 48); return all.length ? r.pick(all) : null }
const solveFor = (a: number, b: number, c: number, why: string): string[] => [why, `${b > 0 ? `Take ${b} from` : `Add ${-b} to`} both sides: ${m(`${sum([[a, 'x']])} = ${c - b}`)}.`, `Divide by ${a}: ${m(`x = ${(c - b) / a}`)}`]

// ---------- 20.07 Central and inscribed angles ----------

const HALF_RULE = 'An angle at the center is the same size as its arc. One with its corner on the circle is half of its arc.'
/** A, B and C on the circle, with the short arc from A to B on the far side from C, and C not so far around that a line to it runs along a radius. */
const threeOn = (r: R, arc: number): { dirs: Record<string, number>; tilt: number } => { const tilt = r.pick([0, 45, 90, 135, 180, 225, 270, 315]) - arc / 2, rest = 360 - arc, c = tilt + arc + Math.min(160, Math.max(rest - 160, (rest * r.int(38, 62)) / 100)); return { dirs: { A: tilt, B: tilt + arc, C: c }, tilt } }
/** An angle on the circle goes by three letters: the places on it could be corners of a shape as well. */
const LETTERS = { letters: true } as const
/** Which side of AB the third place is on has to be said, too: from the other one, its angle would be 180° less this. */
const FAR_SIDE = 'A, B and C are on a circle with center O. C is on the longer arc from A to B.'
const S2007 = skill('ma.s20.07',
  'Comparing an angle at a circle’s center with one on its edge.',
  'An angle at the center is the same size as the arc it opens onto. An inscribed angle has its corner on the circle, and it’s half of the arc it opens onto. So two inscribed angles on the same arc are equal, and one that opens onto a half circle is a right angle.',
  [
    {
      kind: 'from the center', at: [5, 0, 0], tight: true,
      make(r) { const arc = 2 * r.int(22, 80), { dirs } = threeOn(r, arc), back = r.bool(0.35); return { q: back ? 'O is the center. How many degrees is angle AOB?' : 'O is the center. How many degrees is angle ACB?', v: { arc, back: Number(back) }, fig: circle(FAR_SIDE, ring(dirs), [['OA'], ['OB'], ['AC'], ['BC']], [['AOB', back ? '?' : d1(arc)], ['ACB', back ? d1(arc / 2) : '?']], LETTERS), num: back ? arc : arc / 2 } },
      steps: (v) => ['Both angles open onto the same arc, from A to B.', HALF_RULE, v.back ? `So the one at the center is twice the one at C: ${m(`2 × ${v.arc / 2} = ${v.arc}`)}` : `So the one at C is half of the one at the center: ${over(v.arc, 2)}`],
      slips: (v) => (v.back ? [[v.arc / 2, 'That’s for two angles on the edge. The one at the center is twice as big.'], [frac(v.arc, 4), 'That halves it. The one at the center is the bigger one.'], [180 - v.arc / 2, 'These two don’t add to 180°. One is twice the other.']] : [[v.arc, 'That’s the angle at the center. The one on the edge is half of it.'], [2 * v.arc, 'That doubles it. The one on the edge is the smaller one.'], [180 - v.arc, 'These two don’t add to 180°. One is half of the other.']]),
    },
    {
      kind: 'from the arc', at: [5, 0, 0], tight: true,
      make(r) { const arc = 2 * r.int(22, 80), { dirs } = threeOn(r, arc), back = r.bool(0.4); return { q: back ? 'How many degrees is the arc from A to B, the one without C?' : 'How many degrees is angle ACB?', v: { arc, back: Number(back) }, fig: circle('A, B and C are on a circle.', noO(ring(dirs)), [['AC'], ['BC']], [['ACB', back ? d1(arc / 2) : '?']], { ...LETTERS, circle: ['o', 10], arcs: [['A', 'B', back ? '?' : d1(arc)]] }), num: back ? arc : arc / 2 } },
      steps: (v) => ['The angle’s corner, C, is on the circle, so it’s half of the arc it opens onto.', v.back ? `So the arc is twice the angle: ${m(`2 × ${v.arc / 2} = ${v.arc}`)}` : `Half of ${v.arc} is ${over(v.arc, 2)}`],
      slips: (v) => (v.back ? [[v.arc / 2, 'An arc equals its angle at the center. The angle on the edge is only half of it.'], [360 - v.arc / 2, 'That takes the angle from the whole circle. The arc is twice the angle.'], [360 - v.arc, 'That’s the rest of the circle, the arc with C on it.']] : [[v.arc, 'That would be the angle at the center. One on the edge is half of the arc.'], [2 * v.arc, 'That doubles it. The angle is half of the arc.'], [frac(360 - v.arc, 2), 'That uses the other arc. The angle opens onto the one from A to B.']]),
    },
    {
      kind: 'half circle', at: [0, 5, 0], tight: true,
      make(r) { const a = until(() => { const k = r.int(20, 70); return k !== 45 ? k : null }), tilt = r.pick([0, 0, 90, 180, 270]); return { q: 'AB goes through the center, O. How many degrees is angle B?', v: { a }, fig: circle('A, B and C are on a circle with center O. AB goes through O.', ring({ A: 180 + tilt, B: tilt, C: 2 * a + tilt }), [['AB'], ['AC'], ['BC']], [['BAC', d1(a)], ['ABC', '?']]), num: 90 - a } },
      steps: (v) => ['AB is a diameter, so angle C opens onto half of the circle, 180°. It’s half of that: 90°.', `The three angles add to 180°, so A and B add to 90°: ${m(`90 − ${v.a} = ${90 - v.a}`)}`],
      slips: (v) => [[180 - v.a, 'That leaves out the angle at C, which is 90°.'], [v.a, 'A and B are equal only when AC and BC are.'], [90, 'That’s the angle at C.'], [2 * v.a, 'That’s an angle at the center. B is on the edge.']],
    },
    {
      kind: 'same arc', at: [0, 5, 0], tight: true,
      make(r) { const arc = 2 * r.int(25, 65), tilt = r.pick([0, 90, 180, 270]) - 90 - arc / 2, rest = 360 - arc, c = r.int(56, 70) / 100, d = r.int(28, 42) / 100, whole = r.bool(0.4); return { q: whole ? 'How many degrees is the arc from A to B, the one without C and D?' : 'How many degrees is angle ADB?', v: { arc, whole: Number(whole) }, fig: circle('A, B, D and C are on a circle, in that order around it. Lines join C to A and to B, and D to A and to B.', noO(ring({ A: tilt, B: tilt + arc, D: tilt + arc + rest * d, C: tilt + arc + rest * c })), [['AC'], ['BC'], ['AD'], ['BD']], [['ACB', d1(arc / 2)], whole ? null : ['ADB', '?']], { ...LETTERS, circle: ['o', 10] }), num: whole ? arc : arc / 2 } },
      steps: (v) => ['Angles C and D are both on the circle, and both open onto the arc from A to B.', v.whole ? `Each is half of that arc, so the arc is twice as big: ${m(`2 × ${v.arc / 2} = ${v.arc}`)}` : `Each is half of that arc, so they’re equal: ${m(`${v.arc / 2}`)}`],
      slips: (v) => (v.whole ? [[v.arc / 2, 'An angle on the edge is only half of its arc.'], [360 - v.arc, 'That’s the rest of the circle, with C and D on it.']] : [[v.arc, 'That’s the arc. The angle is half of it.'], [180 - v.arc / 2, 'They’d add to 180° if C and D were on opposite sides of AB. Here they’re on the same side.'], [frac(v.arc, 4), 'Neither one is half of the other. Both are half of the same arc.']]),
    },
    {
      kind: 'x', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const x = r.int(4, 24), half = r.int(34, 72), one = lineTo(r, x, half, 6), c = lineTo(r, x, 2 * half, 12); if (!one || !c || c[0] === 2 * one[0]) return null; const [a, b] = one, { dirs } = threeOn(r, 2 * half), atO = r.bool(); return { q: 'O is the center. What is x?', v: { x, a, b, c: c[0], d: c[1], half }, fig: circle(FAR_SIDE, ring(dirs), [atO ? ['OA'] : null, atO ? ['OB'] : null, ['AC'], ['BC']], [atO ? ['AOB', linDeg(c[0], c[1])] : null, ['ACB', linDeg(a, b)]], atO ? LETTERS : { ...LETTERS, arcs: [['A', 'B', linDeg(c[0], c[1])]] }), num: x } }),
      steps: (v) => ['The angle at C is on the circle, so twice it is the angle at the center, which is the same as the arc.', `So ${m(`2(${lin(v.a, v.b)}) = ${lin(v.c, v.d)}`)}. Multiply out: ${m(`${lin(2 * v.a, 2 * v.b)} = ${lin(v.c, v.d)}`)}.`, ...solveLine(2 * v.a, 2 * v.b, v.c, v.d, v.x)],
      slips: (v): Wrong[] => [...(v.c !== v.a ? [[frac(v.b - v.d, v.c - v.a), 'That makes the two equal. The one on the edge is half of the other.'] as Wrong] : []), [v.half, 'That’s the angle at C. The question asks for x.'], [2 * v.half, 'That’s the angle at the center. The question asks for x.']],
    },
    {
      kind: 'two radii', at: [0, 0, 5], tight: true,
      make(r) { const a = r.int(12, 62), arc = 180 - 2 * a, { dirs } = threeOn(r, arc); return { q: 'O is the center. How many degrees is angle ACB?', v: { a, arc }, fig: circle(FAR_SIDE, ring(dirs), [['OA'], ['OB'], ['AB'], ['AC'], ['BC']], [['OAB', d1(a)], ['ACB', '?']], LETTERS), num: 90 - a } },
      steps: (v) => ['OA and OB are both radii, so they’re equal, and the angles across from them are too.', `Two angles of ${v.a}° leave this for the one at O: ${m(`180 − 2 × ${v.a} = ${v.arc}`)}.`, `The angle at C opens onto the same arc from the edge, so it’s half of that: ${over(v.arc, 2)}`],
      slips: (v) => [[v.arc, 'That’s the angle at O. The one at C is half of it.'], [v.a, 'That’s an angle in triangle OAB. Find the one at O first.'], [frac(v.a, 2), 'Halve the angle at O, not the one at A.'], [180 - v.a, 'The triangle has two angles that size. Take both from 180°.']],
    },
  ])
/** The same places with the center only holding the circle, not named. */
function noO(at: Record<string, At>): Record<string, At> { const { O, ...rest } = at; return { ...rest, o: O } }

// ---------- 20.08 Chords, secants and tangents ----------

const RAD = Math.PI / 180
const crossing = (a: number, b: number, c: number, d: number, phi: number, tilt: number): { at: Record<string, At>; r: number } => {
  // Two chords through E: A and B on one, C and D on the other. The center is level with the middle of each.
  const u = [Math.cos(phi * RAD), Math.sin(phi * RAD)], p = (b - a) / 2, q = (d - c) / 2, ox = p, oy = (q - ox * u[0]) / u[1], r = Math.hypot(ox + a, oy)
  const t = (x: number, y: number): At => [x * Math.cos(tilt * RAD) - y * Math.sin(tilt * RAD), x * Math.sin(tilt * RAD) + y * Math.cos(tilt * RAD)]
  return { at: { o: t(ox, oy), E: t(0, 0), A: t(-a, 0), B: t(b, 0), C: t(-c * u[0], -c * u[1]), D: t(d * u[0], d * u[1]) }, r }
}
/** Lines from P that meet a circle: each by how far its near and far ends are, on the two sides of the line from P to the center. */
const outside = (lines: readonly (readonly [string, string, number, number])[], r: number, tilt: number): Record<string, At> | null => {
  const [, , n0, f0] = lines[0], power = n0 * f0, D = Math.sqrt(power + r * r), out: Record<string, At> = { P: [0, 0], o: polar(D, tilt) }
  for (const [i, [near, far, n, f]] of lines.entries()) {
    const mid = (n + f) / 2, turn = Math.acos(Math.min(1, mid / D)) / RAD
    if (mid > D) return null
    const dir = tilt + (i ? -1 : 1) * turn
    out[far] = polar(f, dir)
    if (n !== f) out[near] = polar(n, dir)
  }
  return out
}
const factorPairs = (n: number, lo: number, hi: number): [number, number][] => Array.from({ length: hi }, (_, i): [number, number] => [i + 1, n / (i + 1)]).filter(([a, b]) => Number.isInteger(b) && a >= lo && b <= hi && a < b)
const PRODUCT = 'When two chords cross, the two parts of one multiply to the same number as the two parts of the other.'
const FROM_P = 'From a point outside, each line’s part out to the circle times its whole length gives the same number.'
const S2008 = skill('ma.s20.08',
  'Finding lengths and angles made by lines that cross or touch a circle.',
  'When two chords cross, each one’s parts multiply to the same number. The angle is half the sum of its arcs. From a point outside, multiply a line’s part up to the circle by its whole length. That’s the same for every line, and a tangent’s is its length squared. The angle there is half the arcs’ difference. A tangent meets a radius at 90°.',
  [
    {
      kind: 'crossing chords', at: [6, 0, 0], tight: true,
      make: (r) => until(() => { const n = r.pick([12, 18, 20, 24, 30, 36, 40, 42, 48, 54, 56, 60, 72]), two = r.shuffle(factorPairs(n, 2, 18)); if (two.length < 2) return null; const [p, q] = two.map(([x, y]): [number, number] => (r.bool() ? [x, y] : [y, x])), [a, b, c, d] = [...p, ...q], { at, r: size } = crossing(a, b, c, d, r.int(60, 115), r.int(0, 359)), hide = r.int(0, 3), L = [a, b, c, d].map((x, i) => (i === hide ? '?' : String(x))); return size > 16 || Math.min(a, b, c, d) < size * 0.36 ? null : { q: `How long is E${'ABCD'[hide]}?`, v: { a, b, c, d, hide }, fig: circle('Chords AB and CD cross at E.', at, [['AE', L[0]], ['EB', L[1]], ['CE', L[2]], ['ED', L[3]]], [], { circle: ['o', size] }), num: [a, b, c, d][hide] } }),
      steps(v) { const [x, y] = v.hide < 2 ? [v.c, v.d] : [v.a, v.b], other = v.hide === 0 ? v.b : v.hide === 1 ? v.a : v.hide === 2 ? v.d : v.c; return [PRODUCT, `The chord with both parts given has ${m(`${x} × ${y} = ${x * y}`)}.`, `The other one has ${other} times the missing part. So divide: ${m(`${x * y}/${other} = ${(x * y) / other}`)}`] },
      slips(v) { const [x, y] = v.hide < 2 ? [v.c, v.d] : [v.a, v.b], other = v.hide === 0 ? v.b : v.hide === 1 ? v.a : v.hide === 2 ? v.d : v.c; return [...(x + y > other ? [[x + y - other, 'The parts multiply to the same number. They don’t add to it.'] as Wrong] : []), [frac(x * other, y), 'Multiply the two parts of the same chord.'], [frac(y * other, x), 'Multiply the two parts of the same chord.'], [x * y, 'That’s the product. Divide it by the part you know.']] },
    },
    {
      kind: 'two tangents', at: [5, 0, 0], tight: true,
      make(r) { const t = r.int(5, 24), size = until(() => { const k = r.int(4, 16); return k / t > 0.45 && k / t < 1.3 ? k : null }), at = outside([['', 'A', t, t], ['', 'B', t, t]], size, r.pick([0, 45, 90, 135, 180, 225, 270, 315]))!, x = r.bool(0.45) ? r.int(2, 9) : 0, [a, b] = x ? until(() => { const k = r.int(2, 6), e = t - k * x; return e && Math.abs(e) <= 30 ? [k, e] : null }) : [0, 0]; return { q: x ? 'PA and PB touch the circle at A and B. What is x?' : 'PA and PB touch the circle at A and B. How long is PB?', v: { t, x, a, b }, fig: circle('PA and PB are tangents to a circle, touching it at A and B.', at, [['PA', String(t)], ['PB', x ? lin(a, b) : '?']], [], { circle: ['o', size] }), num: x || t } },
      steps: (v) => (v.x ? solveFor(v.a, v.b, v.t, `Two tangents from the same point are equal. So ${m(`${lin(v.a, v.b)} = ${v.t}`)}.`) : ['Two tangents from the same point are equal, because the picture matches itself across the line from P to the center.', `So PB is ${m(`${v.t}`)}`]),
      slips: (v) => (v.x ? [[frac(v.t + v.b, v.a), 'Check the sign when you undo the number added to the x’s.'], [v.t, 'That’s how long PB is. The question asks for x.']] : [[2 * v.t, 'That’s both of them together. Each one is the same length.'], [frac(v.t, 2), 'Neither is half of the other. They’re equal.']]),
    },
    {
      kind: 'two secants', at: [0, 4, 0], tight: true,
      make: (r) => until(() => { const n = r.pick([24, 36, 40, 48, 60, 72, 80, 84, 90, 96, 120]), two = r.shuffle(factorPairs(n, 3, 24)).filter(([a, b]) => b - a >= 3); if (two.length < 2) return null; const [[a, b], [c, d]] = two, size = Math.max(b - a, d - c) / 2 + r.int(1, 3), at = outside([['A', 'B', a, b], ['C', 'D', c, d]], size, r.int(0, 359)), part = r.bool(0.5); if (!at || !spread(at, ['P', 'A', 'C'])) return null; return { q: part ? 'How long is CD?' : 'How long is PD, the whole way from P?', v: { a, b, c, d, part: Number(part) }, fig: circle('A line from P meets a circle at A, then B. Another from P meets it at C, then D.', at, [['PA', String(a)], ['AB', String(b - a)], ['PC', String(c)], ['CD', part ? '?' : '']], [], { circle: ['o', size] }), num: part ? d - c : d } }),
      steps: (v) => [FROM_P, `PB is ${m(`${v.a} + ${v.b - v.a} = ${v.b}`)}, so the number is ${m(`${v.a} × ${v.b} = ${v.a * v.b}`)}.`, `${v.part ? 'PD is' : 'So PD is'} ${m(`${v.a * v.b}/${v.c} = ${v.d}`)}${v.part ? '.' : ''}`, ...(v.part ? [`CD is the rest of it past C: ${m(`${v.d} − ${v.c} = ${v.d - v.c}`)}`] : [])],
      slips: (v) => [[frac(v.a * (v.b - v.a), v.c), 'That multiplies PA by AB. Use the whole length from P to B.'], v.part ? [v.d, 'That’s all of PD. Take away PC.'] : [v.d - v.c, 'That’s only CD. PD goes all the way from P.'], ...(v.b !== v.d ? [[v.part ? v.b - v.a : v.b, 'The two lines aren’t the same length. Their products match.'] as Wrong] : [])],
    },
    {
      kind: 'tangent and secant', at: [0, 4, 0], tight: true,
      make: (r) => until(() => { const t = r.int(4, 30), two = factorPairs(t * t, 2, 50).filter(([a, b]) => b - a >= 3 && b / a <= 6.3); if (!two.length) return null; const [a, b] = r.pick(two), size = (b - a) / 2 + r.int(1, 3), at = outside([['', 'T', t, t], ['A', 'B', a, b]], size, r.int(0, 359)); const back = r.bool(0.4); return at ? { q: back ? 'PT touches the circle at T. How long is AB?' : 'PT touches the circle at T. How long is PT?', v: { t, a, b, back: Number(back) }, fig: circle('PT is a tangent to a circle, touching it at T. Another line from P meets the circle at A, then B.', at, [['PT', back ? String(t) : '?'], ['PA', String(a)], ['AB', back ? '?' : String(b - a)]], [], { circle: ['o', size] }), num: back ? b - a : t } : null }),
      steps: (v) => v.back ? [FROM_P, `A tangent’s length counts twice, so the number is ${m(`${v.t} × ${v.t} = ${v.t * v.t}`)}.`, `PB, the whole length, is ${m(`${v.t * v.t}/${v.a} = ${v.b}`)}.`, `AB is the rest of it past A: ${m(`${v.b} − ${v.a} = ${v.b - v.a}`)}`] : [FROM_P, `PB is ${m(`${v.a} + ${v.b - v.a} = ${v.b}`)}, so the number is ${m(`${v.a} × ${v.b} = ${v.a * v.b}`)}.`, `A tangent’s length counts twice, so PT squared is ${v.t * v.t}. Take the square root: ${m(`√${v.t * v.t} = ${v.t}`)}`],
      slips: (v) => v.back ? [[v.b, 'That’s all of PB. Take away PA.'], [v.t - v.a, 'The lengths multiply. PT times itself is PA times PB.'], [v.b + v.a, 'Take PA away from PB, since A is between P and B.']] : [[v.t * v.t, 'That’s PT squared. Take its square root.'], ...(Number.isInteger(Math.sqrt(v.a * (v.b - v.a))) ? [[Math.sqrt(v.a * (v.b - v.a)), 'That multiplies PA by AB. Use the whole length from P to B.'] as Wrong] : []), [frac(v.a + v.b, 2), 'That’s halfway between. The lengths multiply, so take a square root.'], [frac(v.t * v.t, 2), 'That halves it. Take the square root.']],
    },
    {
      kind: 'tangent and radius', at: [0, 4, 0], tight: true,
      make(r) { const [a, b, c] = until(() => { const t = r.pick(TRIPLES); return t[1] / t[0] <= 2.5 ? t : null }), [rad, t] = r.bool() ? [a, b] : [b, a], hide = r.pick(['r', 't', 'o'] as const), at = outside([['', 'T', t, t]], rad, r.pick([0, 45, 90, 135, 180, 225, 270, 315]))!, L = (k: string, x: number) => (k === hide ? '?' : String(x)); return { q: `PT touches the circle at T, and O is the center. How long is ${hide === 'r' ? 'OT' : hide === 't' ? 'PT' : 'OP'}?`, v: { rad, t, c, hide }, fig: circle('PT is a tangent to a circle with center O, touching it at T.', { O: at.o, P: at.P, T: at.T }, [['OT', L('r', rad)], ['PT', L('t', t)], ['OP', L('o', c)]], [], {}, rad), num: hide === 'r' ? rad : hide === 't' ? t : c } },
      steps(v, p) { const hide = str(p, 'hide'), other = hide === 'r' ? v.t : v.rad, ans = hide === 'r' ? v.rad : v.t; return ['A tangent meets the radius at a right angle. So the angle at T is 90°, and OP is the hypotenuse, the longest side.', hide === 'o' ? `Square the legs and add: ${m(`${v.rad}^2 + ${v.t}^2 = ${v.c * v.c}`)}.` : `Take one square from the other: ${m(`${v.c}^2 − ${other}^2 = ${ans * ans}`)}.`, hide === 'o' ? `OP is ${m(`√${v.c * v.c} = ${v.c}`)}` : `${hide === 'r' ? 'OT' : 'PT'} is ${m(`√${ans * ans} = ${ans}`)}`] },
      slips(v, p) { const hide = str(p, 'hide'), other = hide === 'r' ? v.t : v.rad; return hide === 'o' ? [[v.rad + v.t, 'That adds the two legs. The straight way is shorter: square, add, then take the root.'], [v.c * v.c, 'That’s OP squared. Take its square root.']] : [[v.c - other, 'The right angle is at T, so use a² + b² = c². The lengths don’t just subtract.'], [v.c * v.c - other * other, 'That’s the length squared. Take its square root.']] },
    },
    {
      kind: 'angle inside', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const p = r.int(30, 130), q = r.int(30, 130); if ((p + q) % 2 || p === q || Math.abs(p - q) < 8) return null; const gap = until(() => { const g = r.int(30, 260); return 360 - p - q - g >= 30 && g >= 30 ? g : null }), t = r.pick([0, 90, 180, 270]), dirs = { A: t, C: t + p, B: t + p + gap, D: t + p + gap + q }, at = ring(dirs), E = meet(at.A, at.B, at.C, at.D); return Math.hypot(...E) > 7 ? null : { q: 'Chords AB and CD cross at E. How many degrees is angle AEC?', v: { p, q }, fig: circle('Chords AB and CD cross at E.', { ...noO(at), E }, [['AB'], ['CD']], [['AEC', '?']], { circle: ['o', 10], arcs: [['A', 'C', d1(p)], ['B', 'D', d1(q)]] }), num: (p + q) / 2 } }),
      steps: (v) => ['An angle where two chords cross opens onto an arc in front and another behind.', `It’s halfway between them, half of their sum: ${m(`(${v.p} + ${v.q})/2 = ${(v.p + v.q) / 2}`)}`],
      slips: (v) => [[v.p, 'That would be the angle at the center. E isn’t the center, so the arc behind counts too.'], [frac(v.p, 2), 'Half of one arc is for a corner on the circle. E is inside, so add the arc behind first.'], [frac(Math.abs(v.p - v.q), 2), 'Half of the difference is for a corner outside the circle. Here, add.'], [v.p + v.q, 'That’s the sum. Take half of it.']],
    },
    {
      kind: 'angle outside', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const near = r.int(34, 80), far = r.int(90, 176), e = (far - near) / 2; if ((far - near) % 2 || e < 24 || e > 60) return null; const t = r.pick([0, 45, 90, 135, 180, 225, 270, 315]), s = r.int(-6, 6), at = ring({ A: t + 180 + near / 2, C: t + 180 - near / 2, B: t - far / 2 + s, D: t + far / 2 + s }), P = meet(at.A, at.B, at.C, at.D); return Math.hypot(...P) > 32 || Math.hypot(...P) < 13 ? null : { q: 'How many degrees is angle P?', v: { near, far }, fig: circle('A line from P meets a circle at A, then B. Another from P meets it at C, then D.', { ...noO(at), P }, [['PB'], ['PD']], [['BPD', '?']], { circle: ['o', 10], arcs: [['C', 'A', d1(near)], ['B', 'D', d1(far)]] }), num: e } }),
      steps: (v) => ['The two lines from P cut off a near arc and a far one.', `With the corner outside the circle, the angle is half of their difference: ${m(`(${v.far} − ${v.near})/2 = ${(v.far - v.near) / 2}`)}`],
      slips: (v) => [[frac(v.far + v.near, 2), 'Half of the sum is for a crossing inside the circle. P is outside, so subtract.'], [frac(v.far, 2), 'Half of one arc is for a corner on the circle. P is outside, so take the near arc away first.'], [v.far - v.near, 'That’s the difference. Take half of it.']],
    },
    {
      kind: 'x', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const t = r.int(4, 30), two = factorPairs(t * t, 2, 50).filter(([a, b]) => b - a >= 3 && b / a <= 6.3); if (!two.length) return null; const [x, b] = r.pick(two), size = (b - x) / 2 + r.int(1, 3), at = outside([['', 'T', t, t], ['A', 'B', x, b]], size, r.int(0, 359)); return at ? { q: 'PT touches the circle at T. What is x?', v: { t, x, k: b - x, b }, fig: circle('PT is a tangent to a circle, touching it at T. Another line from P meets the circle at A, then B.', at, [['PT', String(t)], ['PA', 'x'], ['AB', String(b - x)]], [], { circle: ['o', size] }), num: x } : null }),
      steps: (v) => ['PA times PB is the same as PT times itself.', `PB is ${m(`x + ${v.k}`)}, so ${m(`x(x + ${v.k}) = ${v.t * v.t}`)}.`, `Move everything to one side: ${m(`x^2 + ${v.k}x − ${v.t * v.t} = 0`)}.`, `Factor it. Two numbers that multiply to −${v.t * v.t} and add to ${v.k} are ${v.b} and −${v.x}, so ${m(`(x + ${v.b})(x − ${v.x}) = 0`)}.`, `A length can’t be negative, so x is the other one: ${m(`x = ${v.x}`)}`],
      slips: (v) => [[frac(v.t * v.t, v.k), 'That multiplies PA by AB. Use the whole length from P to B.'], [v.b, 'That’s PB, the whole length. PA is the part up to the circle.'], [-v.b, 'That solves the equation, but a length can’t be negative.'], ...(v.t > v.k ? [[v.t - v.k, 'The lengths multiply to the same number. They don’t add to it.'] as Wrong] : [])],
    },
  ])
/** Where the lines through two pairs of places cross. */
function meet(a: At, b: At, c: At, d: At): At { const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - c[0], d[1] - c[1]], t = ((c[0] - a[0]) * v[1] - (c[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]); return [a[0] + t * u[0], a[1] + t * u[1]] }
/** Whether the angle at the first place is wide enough to read. */
function spread(at: Record<string, At>, [p, a, b]: readonly [string, string, string]): boolean { const w = [at[a], at[b]].map((q) => Math.atan2(q[1] - at[p][1], q[0] - at[p][0]) / RAD), d = Math.abs(w[0] - w[1]) % 360; return Math.min(d, 360 - d) >= 24 }

// ---------- 20.09 Radians and degrees ----------

/** A fraction of π as it's written: "(5π)/6", "2π", "π/4". The parentheses put the whole top over the bottom. */
const pi = (f: Frac): string => { const top = f.p === 1n ? 'π' : `${S(Number(f.p))}π`; return f.q === 1n ? top : `${f.p === 1n ? top : `(${top})`}/${f.q}` }
const arcOf = (v: Vals): Frac => frac(v.rad * v.p, v.q)
const PI_FORM = { form: 'simplest', letters: 'π', exact: true } as const
const S2009 = skill('ma.s20.09',
  'Measuring angles by the arc they cut off, in terms of π.',
  'One radian is the angle whose arc is as long as the radius. Half a turn, 180°, is π radians. So to go from degrees to radians, multiply by π/180. To go back, put 180° in place of π. In radians, an arc’s length is the radius times the angle. A slice’s area is half of the radius squared, times the angle.',
  [
    {
      kind: 'to radians', at: [1, 0, 0],
      make(r) { const d = r.bool(0.5) ? 15 * r.int(1, 24) : r.bool() ? 10 * r.int(1, 36) : 12 * r.int(1, 30); return { q: `Write ${d}° in radians, in terms of π.`, v: { d }, text: pi(frac(d, 180)), ...PI_FORM } },
      steps(v) { const g = gcd(v.d, 180); return [`180° is π radians. So ${v.d}° is ${m(`${v.d}/180`)} of π.`, g === 1 ? `Write it with π: ${m(pi(frac(v.d, 180)))}.` : `Divide the top and bottom by ${g}: ${m(pi(frac(v.d, 180)))}.`] },
      slips: (v): Wrong[] => [[pi(frac(v.d, 360)), 'That uses 360°. π radians is 180°, half a turn.'], [pi(frac(v.d, 90)), 'That uses 90°. π radians is 180°.'], ...(v.d === 180 ? [] : [[pi(frac(180, v.d)), 'That’s upside down. The degrees go over 180.'] as Wrong])],
    },
    {
      kind: 'to degrees', at: [0, 6, 0],
      make: (r) => until(() => { const q = r.pick([2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20]), p = r.int(1, 2 * q), f = frac(p, q); return f.q === BigInt(q) && p !== 1 ? { q: `Write ${m(pi(f))} radians in degrees. Give just the number.`, v: { p, q }, num: (180 * p) / q } : null }),
      steps: (v) => [`π radians is 180°, so put 180 in for π.`, `${v.p === 1 ? '' : `Multiply by ${v.p} and divide by ${v.q}: `}${m(`(${v.p} × 180)/${v.q} = ${(180 * v.p) / v.q}`)}`],
      slips: (v) => [[frac(360 * v.p, v.q), 'That uses 360°. π radians is 180°, half a turn.'], [frac(90 * v.p, v.q), 'That uses 90°. π radians is 180°.'], [frac(180 * v.q, v.p), 'That’s upside down. Multiply by the top and divide by the bottom.']],
    },
    {
      kind: 'whole radians', at: [0, 4, 0],
      make: (r) => until(() => { const rad = r.int(2, 20), t = frac(r.int(1, 24), r.pick([1, 1, 2, 4, 5])), arc = fmul(frac(rad), t); return 2n * t.p > t.q && t.p < 6n * t.q && t.p !== t.q && arc.q <= 2n ? { q: `An arc is ${S(D(arc))} long on a circle with radius ${rad}. How many radians is its angle${t.q === 1n ? '' : ', as a decimal'}?`, v: { rad, p: Number(t.p), q: Number(t.q) }, num: t } : null }),
      steps: (v) => ['An angle in radians is how many times the radius fits along its arc.', `So divide the arc by the radius: ${S(D(arcOf(v)))} ÷ ${v.rad} = ${S(D(frac(v.p, v.q)))}`],
      slips: (v) => [[frac(v.q, v.p), 'That’s upside down. Divide the arc by the radius.'], [fmul(arcOf(v), frac(v.rad)), 'That multiplies. Divide the arc by the radius.'], [frac(v.p, 2 * v.q), 'That divides by the diameter. Use the radius.']],
    },
    {
      kind: 'arc length', at: [0, 0, 5],
      make: (r) => until(() => { const q = r.pick([2, 3, 4, 6, 5, 8, 9, 10, 12]), p = r.int(1, 2 * q - 1), rad = r.int(2, 24), f = frac(p, q), len = frac(rad * p, q); return f.q === BigInt(q) && len.q <= 3n ? { q: `A circle has radius ${rad}. How long is the arc of a ${m(pi(f))} radian angle, in terms of π?`, v: { p, q, rad }, text: pi(len), ...PI_FORM } : null }),
      steps: (v) => ['In radians, an arc’s length is the radius times the angle.', `So it’s ${m(`${v.rad} · ${pi(frac(v.p, v.q))} = ${pi(frac(v.rad * v.p, v.q))}`)}.`],
      slips: (v): Wrong[] => [[pi(frac(2 * v.rad * v.p, v.q)), 'That uses the diameter. Multiply by the radius.'], [pi(frac(v.rad * v.p, 360 * v.q)), 'Dividing by 360 is for degrees. In radians, just multiply.'], [pi(frac(v.rad * v.rad * v.p, 2 * v.q)), 'That’s the area of the slice. The arc is the radius times the angle.'], [pi(frac(v.p, v.q * v.rad)), 'That divides. Multiply the angle by the radius.']],
    },
    {
      kind: 'slice', at: [0, 0, 5],
      make: (r) => until(() => { const q = r.pick([2, 3, 4, 6, 5, 8, 9, 10, 12]), p = r.int(1, 2 * q - 1), rad = r.int(2, 12), f = frac(p, q), area = frac(rad * rad * p, 2 * q); return f.q === BigInt(q) && area.q <= 2n ? { q: `A slice of a circle has radius ${rad} and angle ${m(pi(f))} radians. What is its area, in terms of π?`, v: { p, q, rad }, text: pi(area), ...PI_FORM } : null }),
      steps: (v) => ['The whole circle is 2π radians, and its area is πr². The slice is angle/(2π) of it, and the π’s cancel. So its area is half of r², times the angle.', `${m(`${v.rad}^2 = ${v.rad * v.rad}`)}, and half of ${v.rad * v.rad} is ${m(N(frac(v.rad * v.rad, 2)))}.`, `Times the angle: ${m(`${v.rad % 2 ? `(${v.rad * v.rad}/2)` : (v.rad * v.rad) / 2} · ${pi(frac(v.p, v.q))} = ${pi(frac(v.rad * v.rad * v.p, 2 * v.q))}`)}.`],
      slips: (v): Wrong[] => [[pi(frac(v.rad * v.rad * v.p, v.q)), 'That leaves out the half.'], [pi(frac(v.rad * v.p, v.q)), 'That’s the length of the curved edge. The area uses the radius squared, and a half.'], [pi(frac(v.rad * v.p, 2 * v.q)), 'Square the radius first.']],
    },
  ])

// ---------- 20.10 Cyclic quadrilaterals ----------

/** Four corners in order around the circle, by the arcs between them. */
const fourOn = (r: R): { arcs: [number, number, number, number]; at: Record<string, At>; angles: [number, number, number, number] } => until(() => {
  const [p, q, s] = [r.int(24, 72), r.int(24, 72), r.int(24, 72)].map((x) => 2 * x), t = 360 - p - q - s
  if (t < 48 || t > 150) return null
  const start = r.pick([200, 215, 230, 290]), arcs: [number, number, number, number] = [p, q, s, t], angles: [number, number, number, number] = [(q + s) / 2, (s + t) / 2, (t + p) / 2, (p + q) / 2]
  return angles.some((a) => a === 90) || Math.abs(angles[0] - angles[1]) < 4 || Math.abs(angles[0] - angles[3]) < 4 ? null : { arcs, angles, at: noO(ring({ A: start, B: start + p, C: start + p + q, D: start + p + q + s })) }
})
const quadAt = 'ABCD is a four-sided shape with every corner on a circle.'
const EDGES: readonly FigureSide[] = [['AB'], ['BC'], ['CD'], ['DA']]
const AT = ['DAB', 'ABC', 'BCD', 'CDA'] as const
const S2010 = skill('ma.s20.10',
  'Finding angles in a four-sided shape drawn inside a circle.',
  'When all four corners of a shape are on one circle, angles across from each other add to 180°. Each is half of the arc it opens onto, and the two arcs together are the whole circle, 360°. It works the other way too: if one pair adds to 180°, a circle goes through all four corners.',
  [
    {
      kind: 'across', at: [6, 0, 0], tight: true,
      make(r) { const { at, angles } = fourOn(r), i = r.int(0, 3), j = (i + 2) % 4, k = r.pick([(i + 1) % 4, (i + 3) % 4]); return { q: `How many degrees is angle ${'ABCD'[j]}?`, v: { have: angles[i], side: angles[k], i, j }, fig: circle(quadAt, at, EDGES, [[AT[i], d1(angles[i])], [AT[k], d1(angles[k])], [AT[j], '?']], { circle: ['o', 10] }), num: angles[j] } },
      steps: (v) => [`${'ABCD'[v.i]} and ${'ABCD'[v.j]} are across from each other, and all four corners are on the circle. So their angles add to 180°.`, `Take the one you know away: ${m(`180 − ${v.have} = ${180 - v.have}`)}`],
      slips: (v) => [[v.have, 'Angles across from each other are equal in a parallelogram. In a circle, they add to 180°.'], [180 - v.side, 'That uses the angle beside it. Use the one across from it.'], [360 - v.have, 'All four angles add to 360°. These two add to 180°.']],
    },
    {
      kind: 'does it fit', at: [4, 0, 0],
      make(r) { const [a, b, c, d, yes] = until(() => { const a = r.int(55, 125), b = r.int(55, 125), yes = r.bool(), c = yes ? 180 - a : r.pick([a, 180 - a + r.pick([-20, -10, 10, 20])]), d = 360 - a - b - c; return d >= 50 && d <= 130 && a !== 90 && b !== 90 && a !== b && (a + c === 180) === yes ? [a, b, c, d, yes] as const : null }); return { q: `In order around it, a shape’s angles are ${a}°, ${b}°, ${c}° and ${d}°. Can a circle go through all four corners?`, v: { a, b, c, d }, yes } },
      steps: (v) => ['A circle goes through all four corners exactly when angles across from each other add to 180°.', `The first and third are across from each other: ${m(`${v.a} + ${v.c} = ${v.a + v.c}`)}.`, v.a + v.c === 180 ? 'That’s 180°, so yes.' : 'That isn’t 180°, so no.'],
    },
    {
      kind: 'x', at: [0, 6, 0], tight: true,
      make: (r) => until(() => { const { at, angles } = fourOn(r), i = r.int(0, 3), j = (i + 2) % 4, x = r.int(5, 30), both = r.bool(0.6), p = lineTo(r, x, angles[i]), q = both ? lineTo(r, x, angles[j]) : [0, angles[j]]; if (!p || !q) return null; const [a, b] = p, [c, d] = q; return b + d && b + d !== 180 && Math.abs(b + d) < 170 ? { q: 'What is x?', v: { x, a, b, c, d, i, j }, fig: circle(quadAt, at, EDGES, [[AT[i], linDeg(a, b)], [AT[j], both ? linDeg(c, d) : d1(d)]], { circle: ['o', 10] }), num: x } : null }),
      steps(v) { const a = v.a + v.c, b = v.b + v.d; return ['The two marked angles are across from each other, and every corner is on the circle. So they add to 180°.', `Add them: ${v.c ? m(`${lin(v.a, v.b)} + ${lin(v.c, v.d)} = ${lin(a, b)}`) : m(`${lin(v.a, v.b)} + ${v.d} = ${lin(a, b)}`)}.`, ...solveFor(a, b, 180, `So ${m(`${lin(a, b)} = 180`)}.`)] },
      slips: (v): Wrong[] => [...(v.c !== v.a ? [[frac(v.d - v.b, v.a - v.c), 'That makes them equal. In a circle, angles across from each other add to 180°.'] as Wrong] : []), [frac(360 - v.b - v.d, v.a + v.c), 'All four angles add to 360°. These two add to 180°.'], [v.a * v.x + v.b, 'That’s one of the angles. The question asks for x.']],
    },
    {
      kind: 'beside a diagonal', at: [0, 5, 0], tight: true,
      make(r) { const { at, arcs } = fourOn(r), one = arcs[2] / 2, two = arcs[3] / 2; return { q: 'How many degrees is angle B?', v: { one, two, d: 180 - one - two, b: one + two }, fig: circle(`${quadAt} AC is drawn across it.`, at, [...EDGES, ['AC']], [['DAC', d1(one)], ['ACD', d1(two)], ['ABC', '?']], { circle: ['o', 10] }), num: one + two } },
      steps: (v) => [`Triangle ACD gives angle D: ${m(`180 − ${v.one} − ${v.two} = ${v.d}`)}.`, `B is across from D, and every corner is on the circle, so they add to 180°: ${m(`180 − ${v.d} = ${v.b}`)}`],
      slips: (v) => [[v.d, 'That’s angle D. B is across from it, so the two add to 180°.'], [360 - v.d, 'All four angles add to 360°. B and D add to 180°.']],
    },
    {
      kind: 'outside angle', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const { at, angles } = fourOn(r), [bx, by] = at.B, [cx, cy] = at.C, k = 6 / Math.hypot(cx - bx, cy - by), E: At = [cx + (cx - bx) * k, cy + (cy - by) * k], back = r.bool(0.4); return Math.hypot(...E) < 11.5 ? null : { q: back ? `BC goes on past C to E. Angle DCE is ${angles[0]}°. How many degrees is angle A?` : 'BC goes on past C to E. How many degrees is angle DCE?', v: { a: angles[0], c: angles[2], b: angles[1], back: Number(back) }, fig: circle(`${quadAt} BC goes on past C to E.`, { ...at, E }, [['AB'], ['BE'], ['CD'], ['DA']], [['DAB', back ? '?' : d1(angles[0])], ['ABC', d1(angles[1])], ['DCE', back ? d1(angles[0]) : '?']], { circle: ['o', 10] }), num: angles[0] } }),
      steps: (v) => (v.back ? [`The angle inside at C is beside the one outside, on a straight line: ${m(`180 − ${v.a} = ${v.c}`)}.`, `A is across from it, and every corner is on the circle: ${m(`180 − ${v.c} = ${v.a}`)}`] : [`The angle inside at C is across from A, and every corner is on the circle: ${m(`180 − ${v.a} = ${v.c}`)}.`, `The angle outside is beside it on a straight line: ${m(`180 − ${v.c} = ${v.a}`)}`]),
      slips: (v) => [[v.c, v.back ? 'That’s the angle inside at C. A is across from it, so take it from 180°.' : 'That’s the angle inside at C. The one outside is beside it, so take it from 180°.'], [v.b, 'That’s angle B. Use the corner across from A.'], [180 - v.b, 'That goes with B, across to D.']],
    },
    fromArcs('from its arcs', true), fromArcs('from the other arcs', false),
  ])

/** An angle from the two arcs it opens onto, or from the two on its own side. */
function fromArcs(kind: string, far: boolean): Way {
  return {
    kind, at: [0, 0, 3], tight: true,
    make(r) { const { at, arcs, angles } = fourOn(r), i = r.int(0, 3), names = 'ABCD', to = (k: number): [string, string, string] => [names[k % 4], names[(k + 1) % 4], d1(arcs[k % 4])]; return { q: `How many degrees is angle ${names[i]}?`, v: { i, p: arcs[(i + (far ? 1 : 0)) % 4], q: arcs[(i + (far ? 2 : 3)) % 4], want: angles[i] }, fig: circle(quadAt, at, EDGES, [[AT[i], '?']], { circle: ['o', 10], arcs: far ? [to(i + 1), to(i + 2)] : [to(i), to(i + 3)] }), num: angles[i] } },
    steps(v) {
      const at = (k: number) => 'ABCD'[(v.i + k) % 4], which = (k: number) => `${at(k)} to ${at(k + 1)}`
      return far ? [`Check which arcs these are. ${which(1)} and ${which(2)} are the ones angle ${at(0)} opens onto, so add them: ${m(`${v.p} + ${v.q} = ${v.p + v.q}`)}.`, `Its corner is on the circle, so it’s half of that: ${over(v.p + v.q, 2)}`]
        : [`Check which arcs these are. ${which(3)} and ${which(0)} are beside angle ${at(0)}, not the ones it opens onto. The rest of the circle is ${m(`360 − ${v.p} − ${v.q} = ${360 - v.p - v.q}`)} degrees.`, `The angle’s corner is on the circle, so it’s half of that: ${over(360 - v.p - v.q, 2)}`]
    },
    slips: (v) => (far ? [[v.p + v.q, 'That’s the arc. An angle on the edge is half of it.'], [180 - v.want, 'That’s the angle across from it.'], [frac(v.p, 2), 'It opens onto both arcs, all the way around to the other side of its corner.']] : [[frac(v.p + v.q, 2), 'Those arcs are on its own side. The angle opens onto the rest of the circle.'], [360 - v.p - v.q, 'That’s the arc it opens onto. The angle is half of it.']]),
  }
}

export const CIRCLE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s20.07': S2007, 'ma.s20.08': S2008, 'ma.s20.09': S2009, 'ma.s20.10': S2010 }
