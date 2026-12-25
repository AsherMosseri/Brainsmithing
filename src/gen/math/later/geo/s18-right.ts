// Strand 18, first part: lengths. Distance and midpoint, the Pythagorean
// theorem and what it says about a triangle's type, and which three lengths
// can make a triangle at all.

import {
  addOn, choice, figure, frac, isSquare, m, N, neg, outLine, outOf, placed, pt, RADICAL, rightAt, signed, S, skill, str, surd, trio, triple, until,
  type Ask, type At, type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const half = (a: number, b: number): string => N(frac(a + b, 2))
const ends = (v: Vals): [At, At] => [[v.x1, v.y1], [v.x2, v.y2]]
const points = ([a, b]: At, [c, d]: At) => ({ x1: a, y1: b, x2: c, y2: d })

// ---------- 18.01 Distance and midpoint ----------

/** How far across and up from one point to the other, as the two short sides of a right triangle. */
const legs = (v: Vals): string[] => {
  const across = Math.abs(v.x2 - v.x1), up = Math.abs(v.y2 - v.y1)
  return [
    `Across, from ${N(Math.min(v.x1, v.x2))} to ${N(Math.max(v.x1, v.x2))}, is ${across}. Up, from ${N(Math.min(v.y1, v.y2))} to ${N(Math.max(v.y1, v.y2))}, is ${up}.`,
    `Those are the two short sides of a right triangle, and the distance is its longest side.`,
    `Square them and add: ${m(`${across}^2 + ${up}^2 = ${across ** 2} + ${up ** 2} = ${across ** 2 + up ** 2}`)}`,
  ]
}
const legSlips = (v: Vals): Wrong[] => {
  const across = Math.abs(v.x2 - v.x1), up = Math.abs(v.y2 - v.y1), sq = across ** 2 + up ** 2, a2 = Math.abs(v.x2 + v.x1), u2 = Math.abs(v.y2 + v.y1)
  return [[across + up, 'That goes across and then up. The straight way is shorter: square each part, add, then take the root.'], [sq, 'That’s the distance squared. Take its square root.'], ...(isSquare(a2 ** 2 + u2 ** 2) && a2 + u2 ? [[Math.sqrt(a2 ** 2 + u2 ** 2), 'That adds the coordinates. How far apart they are comes from subtracting.'] as Wrong] : [])]
}
const reach = (v: Vals): (number | string)[] => ['reach', ...[Math.abs(v.x2 - v.x1), Math.abs(v.y2 - v.y1)].sort((a, b) => a - b)]
/** Two points whose distance is a root, one that a square comes out of or one that stays as it is. */
function rootApart(r: R, comesOut: boolean): Ask {
  const v = until(() => { const v = points([signed(r, 0, 9), signed(r, 0, 9)], [signed(r, 0, 9), signed(r, 0, 9)]), a = Math.abs(v.x1 - v.x2), b = Math.abs(v.y1 - v.y2), n = a * a + b * b; return a && b && a <= 12 && b <= 12 && !isSquare(n) && n > 2 && (outOf(n)[0] > 1) === comesOut && outOf(n)[1] <= (comesOut ? 41 : 97) ? v : null }), n = (v.x1 - v.x2) ** 2 + (v.y1 - v.y2) ** 2
  return { q: `How far apart are ${m(pt(v.x1, v.y1))} and ${m(pt(v.x2, v.y2))}${RADICAL}?`, v: { ...v, n }, text: surd(1, n), form: 'radical', exact: true }
}
const rootSlips = (v: Vals): Wrong[] => [...legSlips(v).slice(0, 2), [surd(1, Math.abs((v.x1 - v.x2) ** 2 - (v.y1 - v.y2) ** 2) || 1), 'That subtracts the squares. Add them: the distance is the longest side.']]
const S1801 = skill('ma.s18.01',
  'Finding how far apart two points are, and the point halfway between.',
  'Halfway between two points, add the two x’s and halve, then do the same with the y’s. For the distance, go straight across, then straight up. Those are the short sides of a right triangle: square both, add, and take the square root. If no square number except 1 goes into the sum, leave the root as it is.',
  [
    {
      kind: 'middle', at: [6, 0, 0],
      make(r) { const [x1, y1, x2, y2] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9)]; return (v[0] + v[2]) % 2 === 0 && (v[1] + v[3]) % 2 === 0 && v[0] !== v[2] && v[1] !== v[3] && v.some((x) => x < 0) ? v : null }); return { q: `What point is halfway between ${m(pt(x1, y1))} and ${m(pt(x2, y2))}?`, v: { x1, y1, x2, y2 }, text: pt((x1 + x2) / 2, (y1 + y2) / 2), form: 'pair', letters: 'xy' } },
      steps: (v) => midSteps(v),
      slips: (v) => midSlips(v),
    },
    {
      kind: 'level', at: [4, 0, 0],
      make(r) { const [a, b, c] = until(() => { const v = [signed(r, 1, 9), signed(r, 1, 12, 0.7), signed(r, 1, 12, 0.3)]; return v[1] !== v[2] && (v[1] < 0 || v[2] < 0) ? v : null }), up = r.bool(), v = up ? points([a, b], [a, c]) : points([b, a], [c, a]); return { q: `How far apart are ${m(pt(v.x1, v.y1))} and ${m(pt(v.x2, v.y2))}?`, v: { ...v, up: up ? 1 : 0 }, num: Math.abs(b - c) } },
      steps(v) { const [a, b] = v.up ? [v.y1, v.y2] : [v.x1, v.x2], hi = Math.max(a, b), lo = Math.min(a, b); return [`Both points have the same ${v.up ? 'x, so one is straight above the other' : 'y, so one is straight across from the other'}.`, `Take the smaller ${v.up ? 'y' : 'x'} from the bigger one: ${m(`${N(hi)} − ${neg(lo)} = ${hi - lo}`)}`] },
      slips(v) { const [a, b] = v.up ? [v.y1, v.y2] : [v.x1, v.x2]; return [[Math.abs(a + b), 'That loses a sign. From below 0 to above it, both sides of 0 count.'], [Math.abs(a - b) + 1, 'That counts the points. Count the spaces between them.']] },
    },
    {
      kind: 'apart', at: [0, 6, 0],
      make(r) { const [v, c] = until(() => { const [a, b, c] = triple(r, 26, 4), x1 = signed(r, 0, 9), y1 = signed(r, 0, 9), x2 = x1 + a * (r.bool() ? 1 : -1), y2 = y1 + b * (r.bool() ? 1 : -1); return Math.abs(x2) <= 15 && Math.abs(y2) <= 15 && [x1, y1, x2, y2].some((k) => k < 0) ? [points([x1, y1], [x2, y2]), c] as const : null }); return { q: `How far apart are ${m(pt(v.x1, v.y1))} and ${m(pt(v.x2, v.y2))}?`, v: { ...v, c }, num: c } },
      same: (v) => reach(v),
      steps: (v) => [...legs(v), `Take the square root: ${m(`√${v.c ** 2} = ${v.c}`)}`],
      slips: legSlips,
    },
    {
      kind: 'halves', at: [0, 4, 0],
      make(r) { const [x1, y1, x2, y2] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 9)]; return (v[0] + v[2]) % 2 !== 0 && v[1] !== v[3] && v[0] + v[2] + v[1] + v[3] !== 0 && v.some((x) => x < 0) ? v : null }); return { q: `What point is halfway between ${m(pt(x1, y1))} and ${m(pt(x2, y2))}? Fractions or decimals are both fine.`, v: { x1, y1, x2, y2 }, text: pt(frac(x1 + x2, 2), frac(y1 + y2, 2)), form: 'pair', letters: 'xy' } },
      steps: (v) => midSteps(v),
      slips: (v) => midSlips(v),
    },
    {
      kind: 'end', at: [0, 0, 5],
      make(r) { const [x1, y1, x2, y2] = until(() => { const [a, b, mx, my] = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 8), signed(r, 0, 8)], v = [a, b, 2 * mx - a, 2 * my - b]; return a !== mx && b !== my && Math.abs(v[2]) <= 15 && Math.abs(v[3]) <= 15 ? v : null }), [X, Y] = [(x1 + x2) / 2, (y1 + y2) / 2]; return { q: `M ${m(pt(X, Y))} is the midpoint of the segment from A ${m(pt(x1, y1))} to B. What point is B?`, v: { x1, y1, x2, y2, mx: X, my: Y }, text: pt(x2, y2), form: 'pair', letters: 'xy' } },
      steps(v) { const dx = v.mx - v.x1, dy = v.my - v.y1; return ['M is halfway, so the step from A to M is the same as the step from M to B.', `From A to M, x changes by ${m(`${N(v.mx)} − ${neg(v.x1)} = ${N(dx)}`)} (${Math.abs(dx)} ${dx < 0 ? 'left' : 'right'}) and y by ${m(`${N(v.my)} − ${neg(v.y1)} = ${N(dy)}`)} (${Math.abs(dy)} ${dy < 0 ? 'down' : 'up'}).`, `Add that same step to M: ${addOn(v.mx, dx)} and ${addOn(v.my, dy)}.`, `So B is ${m(pt(v.x2, v.y2))}.`] },
      slips: (v) => [[pt(frac(v.x1 + v.mx, 2), frac(v.y1 + v.my, 2)), 'That’s halfway from A to M. B is on the far side of M.'], [pt(v.mx - v.x1, v.my - v.y1), 'That’s the step from A to M. Take it again, starting at M.'], [pt(2 * v.x1 - v.mx, 2 * v.y1 - v.my), 'That steps away from M. Go from A to M, then the same way again.']],
    },
    {
      kind: 'exact', at: [0, 0, 5],
      make: (r) => rootApart(r, true),
      same: (v) => reach(v),
      steps(v) { const [k] = outOf(v.n); return [...legs(v), `The distance is ${m(`√${v.n}`)}. Look for the biggest square number that goes into ${v.n}. It’s ${k * k}.`, `Take that out of the root: ${outLine(v.n)}`] },
      slips: (v) => rootSlips(v),
    },
    {
      kind: 'stays a root', at: [0, 0, 2], tells: true,
      make: (r) => rootApart(r, false),
      same: (v) => reach(v),
      steps: (v) => [...legs(v), `The distance is the root of ${v.n}. No square number except 1 goes into ${v.n}, so the root stays as it is: ${m(`√${v.n}`)}`],
      slips: (v) => rootSlips(v),
    },
  ])
function midSteps(v: Vals): string[] {
  return [
    'Halfway between two points, each coordinate is halfway between theirs.',
    `The x’s: add them and halve. ${m(`(${N(v.x1)} + ${neg(v.x2)})/2 = ${half(v.x1, v.x2)}`)}`,
    `The y’s: ${m(`(${N(v.y1)} + ${neg(v.y2)})/2 = ${half(v.y1, v.y2)}`)}`,
    `So the point is ${m(`(${half(v.x1, v.x2)}, ${half(v.y1, v.y2)})`)}.`,
  ]
}
function midSlips(v: Vals): Wrong[] {
  const [[a, b], [c, d]] = ends(v)
  return [[pt(a + c, b + d), 'That adds the coordinates. Halve each sum too.'], [pt(frac(c - a, 2), frac(d - b, 2)), 'That halves the difference. For halfway, add the two coordinates and halve.'], [pt(frac(a - c, 2), frac(b - d, 2)), 'That halves the difference. For halfway, add the two coordinates and halve.'], [pt(frac(b + d, 2), frac(a + c, 2)), 'Those are swapped. x comes first.']]
}

// ---------- 18.02 The Pythagorean theorem ----------

/** The names of a right triangle's sides: across from the right angle, then the two legs. */
const sideNames = (p: { params: unknown }) => (p.params as { names: string }).names
const three = (...sides: number[]): (number | string)[] => ['triangle', ...sides.sort((x, y) => x - y)]
const S1802 = skill('ma.s18.02',
  'Finding a side of a right triangle from the other two.',
  'In a right triangle, the two shorter sides are called legs. The longest side, across from the right angle, is the hypotenuse. Square the legs and add, and you get the longest side squared: 3² + 4² = 9 + 16 = 25, and 25 is 5². If a leg is missing, subtract the other leg’s square from the longest side’s square.',
  [
    {
      kind: 'longest', at: [1, 0, 0],
      make(r) { const [a, b, c] = triple(r), [A, B, C] = trio(r); return { q: `How long is ${A}${B}?`, v: { a, b, c, names: A + B + C }, fig: rightAt([A, B, C], a, b, r, { a: `${a}`, b: `${b}`, c: '?' }), num: c } },
      same: (v) => three(v.a, v.b, v.c),
      steps(v, p) { const [A, B, C] = sideNames(p); return [`${A}${B} is across from the right angle at ${C}, so it’s the longest side.`, `Square the two shorter sides: ${m(`${v.a}^2 = ${v.a ** 2}`)} and ${m(`${v.b}^2 = ${v.b ** 2}`)}.`, `Add them to get the longest side squared: ${m(`${v.a ** 2} + ${v.b ** 2} = ${v.c ** 2}`)}`, `Undo the square with a square root: ${m(`√${v.c ** 2} = ${v.c}`)}`] },
      slips: (v) => [[v.a + v.b, 'That adds the sides as they are. Square each one first.'], [v.c ** 2, 'That’s the side squared. Take its square root.'], [Math.abs(v.a - v.b), 'That subtracts the sides. Square them, add, then take the root.'], [2 * v.a + 2 * v.b, 'That doubles the sides. A square is a number times itself.']],
    },
    {
      kind: 'shorter', at: [0, 5, 0],
      make(r) { const [a, b, c] = triple(r), [A, B, C] = trio(r); return { q: `How long is ${B}${C}?`, v: { a, b, c, names: A + B + C }, fig: rightAt([A, B, C], a, b, r, { a: '?', b: `${b}`, c: `${c}` }), num: a } },
      same: (v) => three(v.a, v.b, v.c),
      steps(v, p) { const [A, B, C] = sideNames(p); return [`${A}${B} is across from the right angle at ${C}, so it’s the longest side. ${B}${C} is one of the shorter ones.`, `The shorter sides’ squares add to the longest side’s square, so take away the one you know.`, `${m(`${v.c}^2 − ${v.b}^2 = ${v.c ** 2} − ${v.b ** 2} = ${v.a ** 2}`)}`, `Undo the square with a square root: ${m(`√${v.a ** 2} = ${v.a}`)}`] },
      slips: (v) => [[v.c - v.b, 'That subtracts the sides as they are. Square each one first.'], [v.a ** 2, 'That’s the side squared. Take its square root.'], [v.b + v.c, 'That adds the sides. A shorter side has to be less than the longest one.'], ...(isSquare(v.b ** 2 + v.c ** 2) ? [[Math.sqrt(v.b ** 2 + v.c ** 2), 'That adds the squares. The longest side is already known, so subtract.'] as Wrong] : [])],
    },
    {
      kind: 'under', at: [0, 5, 3],
      make(r, tier) {
        const [A, B, C] = trio(r), long = tier === 2 ? r.bool() : r.bool(0.25)
        const [a, b, n] = until(() => { const a = r.int(2, 12), b = r.int(2, 12), c = r.int(4, 15); if (long) return a !== b && a / b < 3 && b / a < 3 && !isSquare(a * a + b * b) ? [a, b, a * a + b * b] : null; const n = c * c - b * b; return b < c && n > 8 && !isSquare(n) && Math.sqrt(n) / b < 3 && b / Math.sqrt(n) < 3 ? [c, b, n] : null })
        const root = Math.sqrt(n), side = long ? A + B : B + C
        return { q: `${side} is the square root of a whole number. What is that whole number?`, v: { a, b, n, long: long ? 1 : 0, names: A + B + C }, fig: long ? rightAt([A, B, C], a, b, r, { a: `${a}`, b: `${b}`, c: '?' }) : rightAt([A, B, C], root, b, r, { a: '?', b: `${b}`, c: `${a}` }), num: n }
      },
      steps(v, p) { const [A, B, C] = sideNames(p); return v.long ? [`${A}${B} is across from the right angle at ${C}, so it’s the longest side.`, `Its square is the other two squares added: ${m(`${v.a}^2 + ${v.b}^2 = ${v.a ** 2} + ${v.b ** 2}`)}.`, `That’s ${v.n}, which isn’t a square number. So the side is √${v.n}, and the number under the root is ${m(`${v.n}`)}.`] : [`${A}${B} is the longest side, across from the right angle at ${C}. ${B}${C} is a shorter one, so subtract.`, `Its square is ${m(`${v.a}^2 − ${v.b}^2 = ${v.a ** 2} − ${v.b ** 2}`)}.`, `That’s ${v.n}, which isn’t a square number. So the side is √${v.n}, and the number under the root is ${m(`${v.n}`)}.`] },
      slips: (v) => (v.long ? [[Math.abs(v.a ** 2 - v.b ** 2), 'That subtracts the squares. For the longest side, add them.'], [v.a + v.b, 'That adds the sides as they are. Square each one first.'], [(v.a + v.b) ** 2, 'Square each side before adding, not after.']] : [[v.a ** 2 + v.b ** 2, 'That adds the squares. The longest side is already known, so subtract.'], [v.a - v.b, 'That subtracts the sides as they are. Square each one first.'], [(v.a - v.b) ** 2, 'Square each side before subtracting, not after.']]),
    },
    {
      kind: 'two', at: [0, 0, 6],
      make(r) {
        // Two right triangles back to back, sharing the line from C down to D.
        const [h, s, t, L, R] = until(() => { const [h, s, L] = triple(r, 41, 4), [k, t, R] = triple(r, 41, 4); return h === k && s !== t && s + t <= 60 ? [h, s, t, L, R] : null }), [A, B, C, D] = r.pick(['ABCD', 'PQRS', 'JKLM', 'WXYZ'])
        return { q: `How long is ${C}${B}?`, v: { h, s, t, L, R, names: A + B + C + D }, fig: figure(`Triangle ${A}${B}${C}. ${D} is on ${A}${B}, and a line joins ${C} to ${D}.`, placed({ [A]: [0, 0], [B]: [s + t, 0], [C]: [s, h], [D]: [s, 0] }, r.pick([0, 0, 180]), r.bool()), [[A + D, `${s}`], [D + B, `${t}`], [A + C, `${L}`], [C + B, '?'], [C + D]], [[A + D + C, '', '#']]), num: R }
      },
      same: (v) => three(v.h, v.s, v.L),
      steps(v, p) { const [A, B, C, D] = sideNames(p); return [`The line ${C}${D} makes two right triangles, and both of them have it as a side. Find it first.`, `In triangle ${A}${D}${C}, the longest side is ${A}${C}. So ${C}${D} squared is ${m(`${v.L}^2 − ${v.s}^2 = ${v.L ** 2} − ${v.s ** 2} = ${v.h ** 2}`)}, and ${C}${D} is ${v.h}.`, `In triangle ${B}${D}${C}, the longest side is ${C}${B}. Its square is ${m(`${v.h}^2 + ${v.t}^2 = ${v.h ** 2} + ${v.t ** 2} = ${v.R ** 2}`)}.`, `Take the square root: ${m(`√${v.R ** 2} = ${v.R}`)}`] },
      slips: (v) => [[v.h, 'That’s the line down the middle. Use it in the other triangle now.'], [v.R ** 2, 'That’s the side squared. Take its square root.'], [v.L, 'The two slanted sides aren’t equal: the parts under them are different.'], [v.h + v.t, 'That adds the two shorter sides as they are. Square each one first.']],
    },
  ])

// ---------- 18.03 Classifying triangles by their sides ----------

type Type = 'right' | 'acute' | 'obtuse'
const typeOf = (a: number, b: number, c: number): Type => { const d = a * a + b * b - c * c; return d === 0 ? 'right' : d > 0 ? 'acute' : 'obtuse' }
/** Three sides, shortest first, of a type, close enough to a right triangle that a look isn't enough. */
const sidesOf = (r: R, type: Type, most = 26): [number, number, number] => until(() => {
  const [a, b, c] = triple(r, most, 4).map(Number).sort((x, y) => x - y)
  if (type === 'right') return [a, b, c]
  const c2 = c + (type === 'obtuse' ? 1 : -1) * r.int(1, 2), x = r.bool(0.4) ? [a, b, c2] : [a + r.int(0, 1), b, c2]
  return x[2] >= x[1] && x[1] >= x[0] && x[0] + x[1] > x[2] && typeOf(x[0], x[1], x[2]) === type ? x as [number, number, number] : null
})
const compare = (a: number, b: number, c: number): string => { const d = a * a + b * b - c * c; return `${S(a * a + b * b)} ${d === 0 ? 'equals' : d > 0 ? 'is more than' : 'is less than'} ${S(c * c)}` }
const cells = (p: { params: unknown }): [number, number, number][] => (p.params as { sets: string[] }).sets.map((x) => x.split(' ').map(Number) as [number, number, number])
const NAMED = { right: 'Right triangle', acute: 'Acute triangle', obtuse: 'Obtuse triangle', none: 'No triangle' } as const
const S1803 = skill('ma.s18.03',
  'Telling a right, acute or obtuse triangle from its three sides.',
  'Square all three sides. If the two smaller squares add up to exactly the biggest one, the triangle is right. If they add to more, it’s acute: every angle is under 90°. If they add to less, it’s obtuse: the longest side is so long that the angle across from it has to open past 90°.',
  [
    {
      kind: 'right', at: [1, 0, 0],
      make(r) { const [a, b, c] = sidesOf(r, r.pick(['right', 'right', 'acute', 'obtuse'] as const), 41); return { q: `Is a triangle with sides ${a}, ${b} and ${c} a right triangle?`, v: { a, b, c }, yes: typeOf(a, b, c) === 'right' } },
      steps(v) { const right = v.a ** 2 + v.b ** 2 === v.c ** 2; return [`The longest side is ${v.c}. Its square is ${S(v.c ** 2)}.`, `The other two squares add to ${v.a}² + ${v.b}² = ${v.a ** 2} + ${v.b ** 2} = ${S(v.a ** 2 + v.b ** 2)}.`, right ? 'They’re equal, so yes.' : 'They aren’t equal, so no.'] },
    },
    {
      kind: 'list', at: [0, 1, 0],
      make(r) {
        const want = r.pick(['right', 'acute', 'obtuse'] as const), types = until(() => { const t = Array.from({ length: 4 }, () => r.pick(['right', 'acute', 'obtuse'] as const)), k = t.filter((x) => x === want).length; return k >= 1 && k <= 3 ? t : null })
        const sets = until(() => { const s = types.map((t) => sidesOf(r, t)); return new Set(s.map(String)).size === 4 ? s : null }), row = (i: number) => sets.map((s) => `${s[i]}`)
        return { q: `Columns 1 to 4 each give a triangle’s sides: a, b and c. Which are ${want} triangles? List every one.`, v: { want, sets: sets.map((s) => s.join(' ')) }, fig: { kind: 'table', rows: [{ name: 'no.', cells: ['1', '2', '3', '4'] }, { name: 'a', cells: row(0) }, { name: 'b', cells: row(1) }, { name: 'c', cells: row(2) }] }, text: types.flatMap((t, i) => (t === want ? [`${i + 1}`] : [])).join(', '), form: 'set' }
      },
      steps(_, p) { const want = str(p, 'want') as Type; return [`The longest side is c. It’s ${want === 'right' ? 'a right triangle when a² + b² equals c²' : want === 'acute' ? 'acute when a² + b² is more than c²' : 'obtuse when a² + b² is less than c²'}.`, ...cells(p).map(([a, b, c], i) => `Column ${i + 1}: ${a}² + ${b}² = ${a * a + b * b} and ${c}² = ${c * c}. ${compare(a, b, c)}, so it’s ${typeOf(a, b, c)}.`), `The list: ${m(cells(p).flatMap((s, i) => (typeOf(...s) === want ? [`${i + 1}`] : [])).join(', '))}`] },
      slips(_, p) { const want = str(p, 'want') as Type, of = (f: (t: Type) => boolean) => cells(p).flatMap((s, i) => (f(typeOf(...s)) ? [`${i + 1}`] : [])).join(', '), other = want === 'acute' ? 'obtuse' : 'acute'; return [...(want === 'right' ? [[of((t) => t !== 'right'), 'Those are the ones that aren’t right triangles.']] : [[of((t) => t === other), `Those are the ${other} ones. More than c² means acute, and less means obtuse.`], [of((t) => t !== other), 'One in there is a right triangle: its squares match exactly.']]) as Wrong[], ['1, 2, 3, 4', 'Not all four. Square the sides in each column and compare.']].filter(([t]) => t) as Wrong[] },
    },
    {
      kind: 'type', at: [0, 0, 5],
      make(r) {
        const type = r.pick(['right', 'acute', 'acute', 'obtuse', 'obtuse', 'none'] as const), [a, b, c] = type === 'none' ? until(() => { const a = r.int(3, 9), b = a + r.int(1, 8), c = a + b + r.int(0, 3); return [a, b, c] }) : sidesOf(r, type, 30)
        const why = { right: 'A right triangle’s two smaller squares add to exactly the biggest one.', acute: 'In an acute triangle the two smaller squares add to more than the biggest one.', obtuse: 'In an obtuse triangle the two smaller squares add to less than the biggest one, and the sides still have to meet.', none: 'The two shorter sides are longer than the third one together, so they do meet.' }
        return { q: `What kind of triangle do sides of ${a}, ${b} and ${c} make, if they make one?`, v: { a, b, c, type }, right: { text: NAMED[type], why: 'It fits the squares of the sides.' }, wrong: (Object.keys(NAMED) as (keyof typeof NAMED)[]).filter((k) => k !== type).map((k) => ({ text: NAMED[k], why: why[k] })) }
      },
      steps(v, p) { const two = v.a + v.b, none = two <= v.c; return [`First, can they meet? The two shorter sides, end to end, have to be longer than the longest one: ${v.a} + ${v.b} = ${two}, which ${none ? `isn’t more than ${v.c}, so they can’t` : `is more than ${v.c}, so yes`}.`, ...(none ? [] : [`Now the squares: ${v.a}² + ${v.b}² = ${v.a ** 2 + v.b ** 2} and ${v.c}² = ${v.c ** 2}.`, `${compare(v.a, v.b, v.c)}.`]), `So the answer is ${choice(p)}.`] },
    },
    {
      kind: 'limit', at: [0, 0, 5],
      make(r) { const acute = r.bool(), [a, b] = until(() => { const a = r.int(3, 12), b = a + r.int(1, 8), k = Math.floor(Math.sqrt(a * a + b * b)); return k - b >= 1 && a + b - k >= 3 ? [a, b] : null }), n = a * a + b * b, under = Math.ceil(Math.sqrt(n)) - 1, over = Math.floor(Math.sqrt(n)) + 1; return { q: `A triangle’s sides are ${a}, ${b} and c, the longest. What’s the ${acute ? 'biggest' : 'smallest'} whole c that makes it ${acute ? 'acute' : 'obtuse'}?`, v: { a, b, acute: acute ? 1 : 0, c: acute ? under : over }, num: acute ? under : over } },
      steps(v) { const n = v.a ** 2 + v.b ** 2, sq = v.c ** 2; return [`The two known squares add to ${v.a}² + ${v.b}² = ${n}.`, v.acute ? `For an acute triangle, c² has to be less than ${n}.` : `For an obtuse triangle, c² has to be more than ${n}.`, `Try whole numbers: ${v.c}² = ${sq}, which is ${v.acute ? 'less' : 'more'}. ${v.acute ? `${v.c + 1}² = ${(v.c + 1) ** 2}, which isn’t less.` : `${v.c - 1}² = ${(v.c - 1) ** 2}, which isn’t more.`}`, `So c is ${m(`${v.c}`)}.`] },
      slips: (v) => [[v.acute ? v.c + 1 : v.c - 1, isSquare(v.a ** 2 + v.b ** 2) ? 'That makes the squares match exactly, so it’s a right triangle.' : `That goes one ${v.acute ? 'too far' : 'too few'}. Compare its square with the other two added.`], [v.a + v.b - 1, 'That’s the longest c that still makes a triangle. This question is about the squares.'], [v.a + v.b, 'With that, the sides lie flat and make no triangle.']],
    },
  ])

// ---------- 18.04 The triangle inequality ----------

const S1804 = skill('ma.s18.04',
  'Telling which three lengths can make a triangle.',
  'Two sides of a triangle, end to end, have to reach farther than the third. If they’re shorter they can’t meet, and if they’re exactly as long they lie flat. So with sides 5 and 9, the third is less than 5 + 9 = 14. It’s also more than 9 − 5 = 4, or it and the 5 couldn’t reach across the 9.',
  [
    {
      kind: 'close', at: [1, 0, 0],
      make(r) { const a = r.int(2, 14), b = r.int(2, 14), c = Math.max(a + b + r.pick([-2, -1, -1, 0, 0, 1, 2]), a, b), three = r.shuffle([a, b, c]); return { q: `Can sides of ${three[0]}, ${three[1]} and ${three[2]} make a triangle?`, v: { a, b, c }, yes: a + b > c } },
      steps(v) { const s = v.a + v.b; return [`Check the two shorter sides against the longest one, ${v.c}.`, `${v.a} + ${v.b} = ${s}, which is ${s > v.c ? `more than ${v.c}. They reach, so yes.` : s === v.c ? `exactly ${v.c}. They only lie flat along it, so no.` : `less than ${v.c}. They can’t meet, so no.`}`] },
    },
    {
      kind: 'between', at: [0, 1, 0],
      make(r) { const [a, b] = until(() => { const a = r.int(2, 20), b = r.int(2, 20); return a !== b ? [a, b] : null }); return { q: `Two sides of a triangle are ${a} and ${b}. How long can the third side, ${m('x')}, be? Write it as an inequality.`, v: { a, b }, text: `${Math.abs(a - b)} < x < ${a + b}`, form: 'interval' } },
      steps(v) { const hi = Math.max(v.a, v.b), lo = Math.min(v.a, v.b); return [`The third side can’t reach as far as the other two end to end: ${m(`x < ${hi} + ${lo}`)}, so it’s less than ${hi + lo}.`, `And ${lo} and ${m('x')} together have to reach farther than ${hi}. So ${m('x')} is more than ${m(`${hi} − ${lo} = ${hi - lo}`)}.`, `Both at once: ${m(`${hi - lo} < x < ${hi + lo}`)}`] },
      slips(v) { const hi = v.a + v.b, lo = Math.abs(v.a - v.b); return [[`${lo} ≤ x ≤ ${hi}`, 'At either end the sides lie flat and make no triangle, so those two numbers don’t count.'], [`0 < x < ${hi}`, 'The top end is right. A very short side couldn’t reach across the gap between the other two.'], [`x < ${hi}`, 'The top end is right. There’s a least length too: the third side has to reach across the gap between the other two.'], [`${Math.min(v.a, v.b)} < x < ${Math.max(v.a, v.b)}`, 'The third side needn’t be between the other two. Add them for one end and subtract for the other.']] },
    },
    {
      kind: 'how many', at: [0, 0, 5],
      make(r) { const [a, b] = until(() => { const a = r.int(2, 15), b = r.int(2, 20); return a !== b ? [a, b] : null }); return { q: `Two sides of a triangle are ${a} and ${b}. How many whole numbers can the third side be?`, v: { a, b }, num: 2 * Math.min(a, b) - 1 } },
      steps(v) { const hi = v.a + v.b, lo = Math.abs(v.a - v.b); return [`The third side is less than ${v.a} + ${v.b} = ${hi} and more than ${Math.max(v.a, v.b)} − ${Math.min(v.a, v.b)} = ${lo}.`, `So the whole numbers run from ${lo + 1} to ${hi - 1}, both included.`, `Take one end from the other and add 1, so both ends count: ${m(`${hi - 1} − ${lo + 1} + 1 = ${hi - lo - 1}`)}`] },
      slips(v) { const k = 2 * Math.min(v.a, v.b); return [[k, 'One too many. The two ends of the range make flat triangles, so neither counts.'], [k + 1, 'That counts both ends of the range. There the sides lie flat.'], [k - 2, 'One too few. The first and the last both count.'], [v.a + v.b - 1, 'That leaves out the least length. The third side has to reach across the gap between the other two.']] },
    },
    {
      kind: 'two equal', at: [0, 0, 5],
      make(r) { const [a, b] = until(() => { const a = r.int(2, 12), b = a * 2 + r.int(0, 9); return [a, b] }), swap = r.bool(); return { q: `A triangle has two equal sides. One of its sides is ${swap ? b : a} and another is ${swap ? a : b}. What is its perimeter?`, v: { a, b }, num: a + 2 * b } },
      steps: (v) => [`The third side matches one of these, so the sides are ${v.a}, ${v.a}, ${v.b} or ${v.b}, ${v.b}, ${v.a}.`, `Try the first: ${v.a} + ${v.a} = ${2 * v.a}, which isn’t more than ${v.b}. Those two sides can’t meet.`, `So it’s ${v.b}, ${v.b} and ${v.a}. The perimeter is the distance all the way around: ${m(`${v.b} + ${v.b} + ${v.a} = ${v.a + 2 * v.b}`)}`],
      slips: (v) => [[2 * v.a + v.b, `That uses ${v.a}, ${v.a} and ${v.b}. The two short sides can’t reach across the ${v.b}.`], [v.a + v.b, 'That’s two of the sides. There’s a third, equal to one of them.'], [2 * (v.a + v.b), 'A triangle has three sides, not four.']],
    },
  ])

export const RIGHT_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s18.01': S1801, 'ma.s18.02': S1802, 'ma.s18.03': S1803, 'ma.s18.04': S1804 }

