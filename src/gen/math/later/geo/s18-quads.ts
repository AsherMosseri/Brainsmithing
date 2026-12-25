// Strand 18, last part: four-sided shapes. What's true of a parallelogram and
// its relatives, and proving what a shape is from its corners' coordinates.

import {
  choice, deg, figure, frac, m, midOf, N, neg, placed, polar, pt, showFrac, signed, skill, str, sum, until,
  type At, type Figure, type FigureAngle, type FigureSide, type FullMaker, type Problem, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

const QUADS = ['ABCD', 'PQRS', 'WXYZ', 'JKLM'] as const
/** For a picture with an x in its labels, where a corner X would be taken for it. */
const NO_X = QUADS.filter((n) => !n.includes('X'))
const names = (p: Problem): string => str(p, 'names')
const linear = (a: number, b: number): string => sum([[a, 'x'], [b, '']])
type XY = [number, number]
/** Solving "ax + b = v" a step at a time. */
const solveX = (a: number, b: number, v: number, x: number): string[] => (a === 1 && b ? [`${b < 0 ? 'Add' : 'Take away'} ${Math.abs(b)}${b < 0 ? ' to' : ' from'} both sides: ${m(`x = ${x}`)}`] : [
  ...(b ? [`${b < 0 ? 'Add' : 'Take away'} ${Math.abs(b)}${b < 0 ? ' to' : ' from'} both sides: ${m(`${sum([[a, 'x']])} = ${N(v - b)}`)}.`] : []),
  a === 1 ? `So ${m(`x = ${x}`)}.` : `Divide by ${a}: ${m(`x = ${x}`)}`,
])

/** A parallelogram from its two side lengths and the angle at its first corner. */
function parallelogram(r: R, of: string, n: string, long: number, short: number, angle: number, sides: Record<string, [string?, string?]>, angles: FigureAngle[] = [], diagonals: FigureSide[] = [], turn = 0): Figure {
  const [A, B, C, D] = n, [x, y] = polar(short, angle), at: Record<string, XY> = { [A]: [0, 0], [B]: [long, 0], [C]: [long + x, y], [D]: [x, y] }
  if (diagonals.length) at.E = midOf(at[A], at[C])
  return figure(of, placed(at, turn, r.bool()), [...[A + B, B + C, C + D, D + A].map((s): FigureSide => [s, ...(sides[s] ?? sides[s[1] + s[0]] ?? [])] as FigureSide), ...diagonals], angles)
}
const PARA = (n: string) => `Parallelogram ${n}.`
const CROSSED = (what: string, n: string) => `${what} ${n}, with its diagonals ${n[0]}${n[2]} and ${n[1]}${n[3]} crossing at E.`

// ---------- 18.13 Properties of quadrilaterals ----------

type Kind = 'Parallelogram' | 'Rectangle' | 'Rhombus' | 'Square' | 'Kite' | 'Trapezoid'
const FACTS: readonly (readonly [q: string, right: Kind, wrong: readonly Kind[], why: string])[] = [
  ['Diagonals halve each other and are equal, but aren’t perpendicular', 'Rectangle', ['Rhombus', 'Square', 'Kite'], 'Diagonals that halve each other make a parallelogram, and equal ones make its corners square.'],
  ['Diagonals halve each other and are perpendicular, but aren’t equal', 'Rhombus', ['Rectangle', 'Square', 'Kite'], 'Diagonals that halve each other make a parallelogram, and perpendicular ones make its sides equal.'],
  ['Diagonals halve each other, are equal, and are perpendicular', 'Square', ['Rectangle', 'Kite', 'Trapezoid'], 'Equal diagonals make the corners square, and perpendicular ones make the sides equal.'],
  ['Diagonals halve each other, aren’t equal, and aren’t perpendicular', 'Parallelogram', ['Rectangle', 'Rhombus', 'Kite'], 'Halving each other is all a parallelogram’s diagonals have to do.'],
  ['Exactly one pair of sides is parallel', 'Trapezoid', ['Parallelogram', 'Kite', 'Rhombus'], 'A parallelogram and a rhombus have two pairs of parallel sides. A kite doesn’t have to have any.'],
  ['Four equal sides, and corners that aren’t square', 'Rhombus', ['Rectangle', 'Square', 'Kite'], 'Four equal sides make a rhombus.'],
  ['Four square corners, and sides that aren’t all equal', 'Rectangle', ['Square', 'Rhombus', 'Trapezoid'], 'Four square corners make a rectangle.'],
  ['Two pairs of equal sides, each pair side by side, not across', 'Kite', ['Parallelogram', 'Rectangle', 'Trapezoid'], 'In a parallelogram the equal sides are across from each other. In a kite they share a corner.'],
]
const OF_KIND: Readonly<Record<Kind, string>> = {
  Parallelogram: 'A parallelogram has two pairs of parallel sides, and its diagonals halve each other.', Rectangle: 'A rectangle has four square corners, and equal diagonals that halve each other.', Rhombus: 'A rhombus has four equal sides, and perpendicular diagonals that halve each other.',
  Square: 'A square has four equal sides and four square corners, so its diagonals are equal and perpendicular.', Kite: 'A kite has two pairs of equal sides that share a corner, and only one diagonal is cut in half.', Trapezoid: 'A trapezoid has one pair of parallel sides.',
}
const S1813 = skill('ma.s18.13',
  'Using what’s always true of parallelograms, rectangles, rhombuses, kites and trapezoids.',
  'In a parallelogram, sides and angles across from each other are equal, neighboring angles add to 180°, and the diagonals halve each other. A rectangle’s are also equal. A rhombus has equal sides and perpendicular diagonals. A kite has two pairs of equal sides next to each other. The two angles where unequal sides meet are equal. A trapezoid’s middle line averages its parallel sides.',
  [
    {
      kind: 'angles', at: [5, 0, 0],
      make(r) { const n = r.pick(QUADS), a = until(() => { const x = r.int(48, 132); return Math.abs(x - 90) > 6 ? x : null }), i = r.int(0, 3), j = (i + r.int(1, 3)) % 4, at = (k: number) => (k % 2 ? 180 - a : a), on = (k: number, t: string): FigureAngle => [n[(k + 3) % 4] + n[k] + n[(k + 1) % 4], t]; return { q: `How many degrees is angle ${n[j]}?`, v: { a: at(i), ans: at(j), i, j, names: n }, fig: parallelogram(r, PARA(n), n, 11, 7, a, {}, [on(i, deg(at(i))), on(j, '?')]), num: at(j) } },
      steps(v, p) { const n = names(p); return (v.i + v.j) % 2 ? [`Angles ${n[v.i]} and ${n[v.j]} are next to each other, at two ends of one side.`, 'That side crosses two parallel lines, so the two angles add to 180°.', m(`180 − ${v.a} = ${v.ans}`)] : [`Angles ${n[v.i]} and ${n[v.j]} are across from each other. In a parallelogram those are equal.`, `So it’s ${m(`${v.ans}`)}.`] },
      slips: (v) => [[180 - v.ans, (v.i + v.j) % 2 ? 'Those two are next to each other, so they add to 180°. The one across is equal.' : 'Those two are across from each other, so they’re equal. The one next door makes 180° with it.'], [360 - v.a, 'All four angles add to 360°. The question asks for one of them.'], [90 - v.a, 'No corner here is marked square.']],
    },
    {
      kind: 'diagonals', at: [5, 0, 0],
      make(r) {
        const n = r.pick(QUADS), [A, B, C, D] = n, long = r.int(9, 13), short = r.int(6, 9), a = r.pick([55, 62, 70, 110, 118]), [x, y] = polar(short, a), AC = Math.hypot(long + x, y), other = r.bool(), whole = r.bool(), h = r.int(3, 16), k = (2 * h) / (other ? Math.hypot(long - x, y) : AC), [P, Q] = other ? [B, D] : [A, C]
        const lab = (s: string): FigureSide => [s, s === `${P}E` ? (whole ? `${h}` : '?') : '']
        return { q: whole ? `How long is ${P}${Q}?` : `${P}${Q} is ${2 * h} long. How long is ${P}E?`, v: { h, whole: whole ? 1 : 0, names: n, on: P + Q }, fig: parallelogram(r, CROSSED('Parallelogram', n), n, long * k, short * k, a, {}, [], [lab(`${A}E`), lab(`${C}E`), lab(`${B}E`), lab(`${D}E`)]), num: whole ? 2 * h : h }
      },
      steps(v, p) { const [P, Q] = str(p, 'on'); return ['A parallelogram’s diagonals cut each other in half.', `So E is the middle of ${P}${Q}, and ${P}E is half of it.`, v.whole ? `Double it: ${m(`2 × ${v.h} = ${2 * v.h}`)}` : `Halve it: ${m(`${2 * v.h}/2 = ${v.h}`)}`] },
      slips: (v) => (v.whole ? [[v.h, `That’s half of the diagonal, from the corner to E.`], [4 * v.h, 'That counts both diagonals. They needn’t be equal.']] : [[2 * v.h, 'That’s the whole diagonal. E is in the middle of it.'], [4 * v.h, 'E cuts the diagonal in half, so divide.']]),
    },
    {
      kind: 'x', at: [0, 5, 0],
      make(r) {
        const n = r.pick(NO_X), side = r.bool(0.5), [a, b, c, d, x, v] = until(() => { const a = r.int(2, 6), c = r.int(0, a - 1), b = signed(r, 0, 12), x = r.int(3, 20), v = a * x + b, d = v - c * x; return Math.abs(d) <= 60 && v !== x && (side ? v >= 9 && v <= 40 : v >= 50 && v <= 130 && Math.abs(v - 90) > 6) && (c || d > 0) && !(c && !d && !b) ? [a, b, c, d, x, v] : null }), i = r.int(0, 1), one = linear(a, b), two = c ? linear(c, d) : `${d}`, un = (t: string) => (side || /x/.test(t) ? t : deg(t))
        const s = [[0, 1], [1, 2], [2, 3], [3, 0]].map(([p, q]) => n[p] + n[q]), ang = (k: number, t: string): FigureAngle => [n[(k + 3) % 4] + n[k] + n[(k + 1) % 4], t]
        const fig = side ? parallelogram(r, PARA(n), n, i ? v * 1.4 : v, i ? v : v * 0.66, r.pick([60, 68, 112]), { [s[i]]: [one], [s[i + 2]]: [two] }) : parallelogram(r, PARA(n), n, 12, 7, i ? 180 - v : v, {}, [ang(i, un(one)), ang(i + 2, un(two))])
        return { q: `The labels are ${side ? 'lengths' : 'in degrees'}. What is x?`, v: { a, b, c, d, x, y: v, side: side ? 1 : 0, names: n, i }, fig, num: x }
      },
      steps(v, p) { const n = names(p), two = v.c ? linear(v.c, v.d) : `${v.d}`, k = v.a - v.c; return [v.side ? `${n[v.i]}${n[v.i + 1]} and ${n[v.i + 2]}${n[(v.i + 3) % 4]} are across from each other. In a parallelogram those sides are equal.` : `Angles ${n[v.i]} and ${n[v.i + 2]} are across from each other. In a parallelogram those are equal.`, `So ${m(`${linear(v.a, v.b)} = ${two}`)}.`, ...(v.c ? [`Take ${m(sum([[v.c, 'x']]))} from both sides: ${m(`${linear(k, v.b)} = ${N(v.d)}`)}.`] : []), ...solveX(k, v.b, v.d, v.x)] },
      slips: (v) => [[v.y, v.side ? 'That’s the length of the side. The question asks for x.' : 'That’s the size of the angle. The question asks for x.'], [frac(180 - v.b - v.d, v.a + v.c), v.side ? 'Those are lengths, not angles, so they don’t add to 180.' : 'Angles across from each other are equal. It’s the ones next to each other that add to 180°.'], [frac(v.d + v.b, v.a - v.c), 'Check the plain number: to undo it, do the opposite on both sides.'], ...(v.c ? [[frac(v.d - v.b, v.a + v.c), 'Check the x terms: take the smaller one from both sides.'] as Wrong] : [])],
    },
    {
      kind: 'rhombus', at: [0, 4, 0], tight: true,
      make(r) {
        // Half the diagonals are the legs: the angle at A between a side and the diagonal is t.
        const n = r.pick(QUADS), [A, B, C, D] = n, t = until(() => { const x = r.int(28, 62); return Math.abs(x - 45) > 2 ? x : null }), ask = r.pick(['half', 'corner'] as const), k = Math.PI / 180, p = 10 * Math.cos(t * k), q = 10 * Math.sin(t * k)
        const at = placed({ [A]: [-p, 0], [B]: [0, -q], [C]: [p, 0], [D]: [0, q], E: [0, 0] }, r.pick([0, 90]), r.bool()), s: FigureSide[] = [[A + B], [B + C], [C + D], [D + A], [`${A}E`], [`${C}E`], [`${B}E`], [`${D}E`]]
        return { q: `${n} is a rhombus. How many degrees is angle ${ask === 'half' ? `${A}${B}E` : `${D}${A}${B}`}?`, v: { t, ask, names: n }, fig: figure(CROSSED('Rhombus', n), at, s, [[`${B}${A}E`, deg(t)], ...(ask === 'half' ? [[`${A}${B}E`, '?'] as FigureAngle] : [])]), num: ask === 'half' ? 90 - t : 2 * t }
      },
      steps(v, p) { const [A, B, , D] = names(p); return str(p, 'ask') === 'half' ? ['A rhombus’s diagonals cross at a right angle, so the angle at E is 90°.', `Triangle ${A}${B}E has that right angle and the ${v.t}° one.`, `All three add to 180°: ${m(`180 − 90 − ${v.t} = ${90 - v.t}`)}`] : [`The diagonal from ${A} cuts the angle there in half, because the rhombus folds onto itself along it.`, `So angle ${D}${A}${B} is twice angle ${B}${A}E.`, `Double it: ${m(`2 × ${v.t} = ${2 * v.t}`)}`] },
      slips: (v, p) => (str(p, 'ask') === 'half' ? [[v.t, 'Those two are different angles of a right triangle. They add to 90°.'], [180 - v.t, 'That leaves out the right angle at E.'], [180 - 2 * v.t, 'That’s the whole angle at the corner. The diagonal cuts it in half.']] : [[v.t, 'That’s half of the corner. The diagonal cuts it into two equal parts.'], [180 - 2 * v.t, 'That’s the corner next to it.'], [90 - v.t, 'That’s another angle in the small triangle.']]),
    },
    {
      kind: 'rectangle', at: [0, 4, 0],
      make(r) {
        const n = r.pick(NO_X), [A, B, C, D] = n, [a, b, x, h] = until(() => { const a = r.int(1, 4), b = signed(r, 0, 9), x = r.int(3, 12), h = a * x + b; return h >= 5 && h <= 24 && h !== x ? [a, b, x, h] : null }), w = 2 * h * 0.88, y = 2 * h * Math.sqrt(1 - 0.88 ** 2)
        const at = placed({ [A]: [0, 0], [B]: [w, 0], [C]: [w, y], [D]: [0, y], E: [w / 2, y / 2] }, 0, r.bool()), s: FigureSide[] = [[A + B], [B + C], [C + D], [D + A], [`${A}E`, linear(a, b)], [`${C}E`], [`${B}E`], [`${D}E`]]
        return { q: `${n} is a rectangle, and ${B}${D} is ${2 * h} long. What is x?`, v: { a, b, x, h, names: n }, fig: figure(CROSSED('Rectangle', n), at, s, [[D + A + B, '', '#']]), num: x }
      },
      steps(v, p) { const [A, B, C, D] = names(p); return [`A rectangle’s diagonals are equal, so ${A}${C} is as long as ${B}${D}: ${2 * v.h}.`, `They cut each other in half, so ${A}E is half of that: ${v.h}.`, `So ${m(`${linear(v.a, v.b)} = ${v.h}`)}.`, ...solveX(v.a, v.b, v.h, v.x)] },
      slips: (v) => [[frac(2 * v.h - v.b, v.a), 'That uses the whole diagonal. The label is only from the corner to E, half of it.'], [v.h, 'That’s the length from the corner to E. The question asks for x.'], [frac(v.h + v.b, v.a), 'Check the plain number: to undo it, do the opposite on both sides.'], [frac(v.h - 2 * v.b, 2 * v.a), 'That halves the wrong way. The label is half of the diagonal, not twice it.']],
    },
    trapezoid('trapezoid', false, 3), trapezoid('trapezoid side', true, 2),
    kite('kite', false, 2), kite('kite end', true, 2),
    {
      kind: 'name it', at: [0, 0, 3],
      make(r) { const i = r.int(0, FACTS.length - 1), [q, right, wrong, why] = FACTS[i]; return { q: `A four-sided shape: ${q[0].toLowerCase()}${q.slice(1)}. What’s its most exact name?`, v: { i }, right: { text: right, why }, wrong: wrong.map((w) => ({ text: w, why: OF_KIND[w] })) } },
      same: (v) => ['fact', v.i],
      steps(v, p) { const [, right, , why] = FACTS[v.i]; return [why, OF_KIND[right], `So the answer is: ${choice(p)}.`] },
    },
  ])

/** The line through the middle of a trapezoid from its two parallel sides, or one of those from the other two lengths. */
function trapezoid(kind: string, back: boolean, often: number): Way {
  return {
    kind, at: [0, 0, often], tight: true,
    make(r) {
      const n = r.pick(['ABCD', 'PQRS', 'WXYZ']), [A, B, C, D] = n, [top, base] = until(() => { const a = r.int(4, 16), b = a + 2 * r.int(2, 8); return b <= 3 * a ? [a, b] : null }), mid = (top + base) / 2, h = base * 0.55, lean = r.pick([0.15, 0.3, 0.5]) * (base - top) + 0.01
      const at = { [A]: [0, 0], [B]: [base, 0], [C]: [lean + top, h], [D]: [lean, h] } as Record<string, XY>
      return { q: `How long is ${back ? A + B : 'MN'}?`, v: { top, base, mid, back: back ? 1 : 0, names: n }, fig: figure(`Trapezoid ${n}. M is on ${A}${D} and N is on ${B}${C}, and a line joins M to N.`, placed({ ...at, M: midOf(at[A], at[D]), N: midOf(at[B], at[C]) }, r.pick([0, 180]), r.bool()), [[A + B, back ? '?' : `${base}`, '>'], [`${B}N`, '', '|'], [`N${C}`, '', '|'], [D + C, `${top}`, '>'], [`${D}M`, '', '||'], [`M${A}`, '', '||'], ['MN', back ? `${mid}` : '?']]), num: back ? base : mid }
    },
    steps(v, p) { const [A, B, C, D] = names(p); return [`${A}${B} and ${D}${C} are parallel, and M and N are the middles of the other two sides.`, `So MN is halfway between ${A}${B} and ${D}${C}: add them and halve.`, ...(v.back ? [`So the two parallel sides add to twice the middle line: ${m(`2 × ${v.mid} = ${2 * v.mid}`)}.`, `Take away the one you know: ${m(`${2 * v.mid} − ${v.top} = ${v.base}`)}`] : [`They add to ${m(`${v.base} + ${v.top} = ${v.base + v.top}`)}.`, `Half of that: ${m(`${v.base + v.top}/2 = ${v.mid}`)}`])] },
    slips: (v) => (v.back ? [[frac(v.top + v.mid, 2), 'That’s halfway between the two labels. MN is the one in the middle.'], [2 * v.mid, 'That’s both parallel sides together. Take away the one you know.'], [2 * v.top, 'The third length isn’t twice the shortest. MN is the average of the other two.']] : [[v.base + v.top, 'That adds the parallel sides. Halve it for the one halfway between.'], [(v.base - v.top) / 2, 'That halves the difference. Add the two, then halve.'], [frac(v.base, 2), 'Half works in a triangle, where the top is a point. Here the top side counts too.']]),
  }
}
/** One of a kite’s two equal angles, or the angle at one of its ends. */
function kite(kind: string, back: boolean, often: number): Way {
  return {
    kind, at: [0, 0, often], tight: true,
    make(r) {
      const n = r.pick(['ABCD', 'PQRS', 'WXYZ']), [A, B, C, D] = n, [a, c] = until(() => { const a = 2 * r.int(28, 55), c = 2 * r.int(20, 45); return a - c >= 12 && a + c <= 200 && a + c >= 110 ? [a, c] : null }), side = (360 - a - c) / 2, k = Math.PI / 180, p = 5 / Math.tan((a / 2) * k), q = 5 / Math.tan((c / 2) * k)
      const at = placed({ [A]: [0, p], [B]: [-5, 0], [C]: [0, -q], [D]: [5, 0] }, r.pick([90, 270]), r.bool())
      return { q: `${n} is a kite. How many degrees is angle ${back ? C : B}?`, v: { a, c, side, back: back ? 1 : 0, names: n }, fig: figure(`Kite ${n}.`, at, [[A + B, '', '|'], [A + D, '', '|'], [C + B, '', '||'], [C + D, '', '||']], [[D + A + B, deg(a)], back ? [A + B + C, deg(side)] : [B + C + D, deg(c)], back ? [B + C + D, '?'] : [A + B + C, '?']]), num: back ? c : side }
    },
    steps(v, p) { const [A, B, C, D] = names(p), two = 2 * v.side; return [`The kite folds onto itself along the line from ${A} to ${C}, so angles ${B} and ${D} are equal.`, 'The four angles of any four-sided shape add to 360°.', ...(v.back ? [`Angle ${D} is ${v.side}° too, so ${C} is what’s left: ${m(`360 − ${v.a} − ${v.side} − ${v.side} = ${v.c}`)}`] : [`Take away the two you know: ${m(`360 − ${v.a} − ${v.c} = ${two}`)}.`, `Half each: ${m(`${two}/2 = ${v.side}`)}`])] },
    slips: (v) => (v.back ? [[v.a, 'Those two aren’t equal. In a kite it’s the other pair that matches.'], [360 - v.a - v.side, 'That leaves out the fourth angle, which equals the marked one beside it.'], [180 - v.side, 'Next-door angles add to 180° in a parallelogram. A kite needn’t have parallel sides.']] : [[2 * v.side, 'That’s both equal angles together. Halve it.'], [180 - v.a, 'Next-door angles add to 180° in a parallelogram. A kite needn’t have parallel sides.'], [(v.a + v.c) / 2, 'That’s the average of the two marked angles. All four add to 360°.']]),
  }
}

// ---------- 18.15 Coordinate proofs ----------

/** "AB: (6 − 2)/(1 − 6) = 4/(−5) = −4/5": the change in y over the change in x, worked out. */
const slopeLine = (n: string, [x1, y1]: At, [x2, y2]: At): string => { const dy = y2 - y1, dx = x2 - x1, asked = `(${N(y2)} − ${neg(y1)})/(${N(x2)} − ${neg(x1)})`, got = `${dy < 0 && dx < 0 ? `(${N(dy)})` : N(dy)}/${dx < 0 ? `(${N(dx)})` : dx}`, low = showFrac(frac(dy, dx)); return `${n}: ${m(asked)}, which is ${m(got === low ? low : `${got} = ${low}`)}` }
const four = (v: Vals): At[] => [[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy], [v.dx, v.dy]]
const pack = (ps: readonly At[]) => Object.fromEntries(ps.flatMap(([x, y], i) => [[`${'abcd'[i]}x`, x], [`${'abcd'[i]}y`, y]])) as Record<string, number>
const lab = (ps: readonly At[]): string[] => ps.map(([x, y], i) => `${'ABCD'[i]} ${m(pt(x, y))}`)
const small = (ps: readonly At[], most = 9) => ps.every((p) => p.every((c) => Math.abs(c) <= most))
const SHAPES = {
  Parallelogram: 'A plain parallelogram’s sides next to each other aren’t perpendicular, and aren’t equal.', Rectangle: 'In a rectangle, sides next to each other are perpendicular but not equal.', Rhombus: 'In a rhombus, sides next to each other are equal but not perpendicular.', Square: 'In a square, sides next to each other are both perpendicular and equal.',
} as const
type Shape = keyof typeof SHAPES
const S1815 = skill('ma.s18.15',
  'Proving what a shape is from its corners’ coordinates.',
  'Parallel sides have equal slopes. Perpendicular ones have slopes that are each other upside down with the sign changed. Two sides are equal when across² + up² comes to the same number for both. A parallelogram with two equal sides that meet is a rhombus. With a right angle it’s a rectangle. With both it’s a square, and with neither it’s just a parallelogram.',
  [
    {
      kind: 'slopes', at: [1, 0, 0],
      make(r) {
        const square = r.bool(), yes = r.bool(), ps = until((): At[] | null => { const a: At = [signed(r, 0, 7), signed(r, 0, 7)], c: At = [signed(r, 0, 7), signed(r, 0, 7)], dx = signed(r, 1, 6), dy = signed(r, 1, 6), k = r.pick([1, 1, 2, -1]), [u, w] = square ? [-dy, dx] : [dx, dy], b: At = [a[0] + dx, a[1] + dy]
          const near: At = yes ? [u * k, w * k] : r.pick([[u, w + signed(r, 1, 1)], [u + signed(r, 1, 1), w], square ? [dy, dx] : [dy, dx]] as At[]), d: At = [c[0] + near[0], c[1] + near[1]], t = near[0] * w - near[1] * u
          return near[0] && near[1] && (yes ? t === 0 : t !== 0) && Math.abs(dx) !== Math.abs(dy) && small([a, b, c, d]) && (c[0] - a[0]) * dy !== (c[1] - a[1]) * dx ? [a, b, c, d] : null })
        const [a, b, c, d] = lab(ps); return { q: `${a}, ${b}, ${c}, ${d}. Is AB ${square ? 'perpendicular' : 'parallel'} to CD?`, v: { ...pack(ps), square: square ? 1 : 0, yes: yes ? 1 : 0 }, yes }
      },
      steps(v) { const [a, b, c, d] = four(v), s = frac(b[1] - a[1], b[0] - a[0]), t = frac(d[1] - c[1], d[0] - c[0]), flip = frac(-s.q, s.p); return ['Find each slope: the change in y over the change in x.', `${slopeLine('AB', a, b)}.`, `${slopeLine('CD', c, d)}.`, v.square ? `Turned upside down with its sign changed, ${m(showFrac(s))} is ${m(showFrac(flip))}. CD’s slope is ${v.yes ? 'exactly that, so yes' : `${m(showFrac(t))}, so no`}.` : `The slopes are ${v.yes ? 'equal, so yes' : 'different, so no'}.`] },
    },
    {
      kind: 'fourth corner', at: [0, 5, 0],
      make(r) { const ps = until((): At[] | null => { const a: At = [signed(r, 0, 8), signed(r, 0, 8)], u: At = [signed(r, 0, 8), signed(r, 0, 8)], w: At = [signed(r, 0, 8), signed(r, 0, 8)], p: At[] = [a, [a[0] + u[0], a[1] + u[1]], [a[0] + u[0] + w[0], a[1] + u[1] + w[1]], [a[0] + w[0], a[1] + w[1]]]; return Math.abs(u[0] * w[1] - u[1] * w[0]) >= 6 && small(p) ? p : null }), [a, b, c] = lab(ps); return { q: `ABCD is a parallelogram with ${a}, ${b} and ${c}. What point is D?`, v: pack(ps), text: pt(...ps[3]), form: 'pair', letters: 'xy' } },
      steps(v) { const dx = v.cx - v.bx, dy = v.cy - v.by, step = (n: number, one: string, two: string) => `${Math.abs(n)} ${n < 0 ? two : one}`; return ['The letters go around the shape in order, so AD and BC are across from each other. They’re the same step.', `From B to C: ${m(`${N(v.cx)} − ${neg(v.bx)} = ${N(dx)}`)} and ${m(`${N(v.cy)} − ${neg(v.by)} = ${N(dy)}`)}. That’s ${step(dx, 'right', 'left')} and ${step(dy, 'up', 'down')}.`, `Make that same step from A, ${m(pt(v.ax, v.ay))}, to get to D: ${m(pt(v.dx, v.dy))}`] },
      slips: (v) => [[pt(v.ax - v.cx + v.bx, v.ay - v.cy + v.by), 'That steps the wrong way. From B to C and from A to D are the same direction.'], [pt(v.bx + v.cx - v.ax, v.by + v.cy - v.ay), 'That makes a parallelogram, but its corners go A, B, D, C. The letters have to go around in order.'], [pt(v.cx - v.bx, v.cy - v.by), 'That’s the step from B to C. Take it starting at A.']],
    },
    {
      kind: 'k', at: [0, 5, 0],
      make(r) {
        const square = r.bool(0.6), [a, b, c, k] = until(() => { const [p, q] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 1]] as const), s = r.bool() ? 1 : -1, a: At = [signed(r, 0, 6), signed(r, 0, 6)], j = r.int(1, 3), b: At = [a[0] + q * j, a[1] + s * p * j], t = signed(r, 1, 3), c: At = square ? [b[0] + p * t, b[1] - s * q * t] : [signed(r, 0, 6), signed(r, 0, 6)]; if (!square) { const u = signed(r, 1, 3), d: At = [c[0] + q * u, c[1] + s * p * u]; return small([a, b, c, d]) && (c[0] - a[0]) * (b[1] - a[1]) !== (c[1] - a[1]) * (b[0] - a[0]) ? [a, b, c, d] as const : null } return small([a, b, c]) && c[1] !== b[1] ? [a, b, c, c] as const : null })
        const A = `A ${m(pt(...a))}`, B = `B ${m(pt(...b))}`
        if (square) return { q: `${A}, ${B} and C ${m(`(${N(c[0])}, k)`)}. What k makes BC perpendicular to AB?`, v: { ax: a[0], ay: a[1], bx: b[0], by: b[1], cx: c[0], cy: c[1], dx: 0, k: c[1], square: 1 }, num: c[1] }
        return { q: `${A}, ${B}, C ${m(pt(...c))}, D ${m(`(${N(k[0])}, k)`)}. What k makes CD parallel to AB?`, v: { ax: a[0], ay: a[1], bx: b[0], by: b[1], cx: c[0], cy: c[1], dx: k[0], k: k[1], square: 0 }, num: k[1] }
      },
      steps(v) {
        const s = frac(v.by - v.ay, v.bx - v.ax), t = v.square ? frac(-s.q, s.p) : s, [fx, fy, to, one, two] = v.square ? [v.bx, v.by, v.cx, 'B', 'C'] : [v.cx, v.cy, v.dx, 'C', 'D'], run = to - fx, up = v.k - fy
        return [`${slopeLine('The slope of AB', [v.ax, v.ay], [v.bx, v.by])}.`, v.square ? `A perpendicular line’s slope is that upside down with its sign changed: ${m(showFrac(t))}.` : `A parallel line has the same slope, ${m(showFrac(t))}.`, `From ${one} to ${two} the run is ${m(`${N(to)} − ${neg(fx)} = ${N(run)}`)}. The rise is the slope times that: ${m(`${t.p < 0n && t.q > 1n ? `−(${showFrac(frac(-t.p, t.q))})` : t.q > 1n ? `(${showFrac(t)})` : showFrac(t)}(${N(run)}) = ${N(up)}`)}.`, `Start from ${one}’s height, ${N(fy)}: ${m(`${N(fy)} ${up < 0 ? '−' : '+'} ${Math.abs(up)} = ${N(v.k)}`)}`]
      },
      slips(v) { const s = [v.by - v.ay, v.bx - v.ax], [fx, fy, to] = v.square ? [v.bx, v.by, v.cx] : [v.cx, v.cy, v.dx], run = to - fx, up = v.k - fy; return [...(v.square ? [[frac(fy * s[1] + run * s[0], s[1]), 'That makes the two lines parallel. A perpendicular slope is upside down with its sign changed.'], [frac(fy * s[0] + run * s[1], s[0]), 'That turns the slope upside down but keeps its sign. Change the sign too.'], [frac(fy * s[1] - run * s[0], s[1]), 'That changes the sign only. Turn the slope upside down too.']] : [[frac(fy * s[0] - run * s[1], s[0]), 'That makes the two lines perpendicular. Parallel lines have the same slope.']]) as Wrong[], [up, 'That’s the rise. Add it to the height you started from.'], [fy - up, 'The rise goes the other way. Check its sign.']] },
    },
    {
      kind: 'name it', at: [0, 0, 6],
      make(r) {
        const shape = r.pick(Object.keys(SHAPES) as Shape[]), ps = until((): At[] | null => {
          const a: At = [signed(r, 0, 7), signed(r, 0, 7)], x = signed(r, 1, 6), y = signed(r, 0, 6), u: At = [x, y], w: At = shape === 'Square' ? [-y, x] : shape === 'Rectangle' ? r.pick([[-2 * y, 2 * x], [-3 * y, 3 * x], [-y / 2, x / 2], [y / 2, -x / 2]] as At[]) : shape === 'Rhombus' ? r.pick([[y, x], [-x, y], [-y, -x]] as At[]) : [signed(r, 0, 6), signed(r, 0, 6)]
          const long = [u, w].map((q) => q[0] ** 2 + q[1] ** 2), dot = u[0] * w[0] + u[1] * w[1], p: At[] = [a, [a[0] + u[0], a[1] + u[1]], [a[0] + u[0] + w[0], a[1] + u[1] + w[1]], [a[0] + w[0], a[1] + w[1]]]
          return w.every(Number.isInteger) && Math.abs(u[0] * w[1] - u[1] * w[0]) >= 5 && small(p) && (dot === 0) === (shape === 'Square' || shape === 'Rectangle') && (long[0] === long[1]) === (shape === 'Square' || shape === 'Rhombus') && (y !== 0 || r.bool(0.2)) ? p : null
        })
        return { q: `ABCD is a parallelogram: ${lab(ps).join(', ')}. What’s its most exact name?`, v: { ...pack(ps), shape }, right: { text: shape, why: 'It fits both checks: the slopes and the lengths.' }, wrong: (Object.keys(SHAPES) as Shape[]).filter((s) => s !== shape).map((s) => ({ text: s, why: SHAPES[s] })) }
      },
      steps(v, p) {
        const [a, b, , e] = four(v), u = [v.bx - v.ax, v.by - v.ay], w = [v.dx - v.ax, v.dy - v.ay], flat = u[0] === 0 || u[1] === 0 || w[0] === 0 || w[1] === 0, sq = u[0] * w[0] + u[1] * w[1] === 0, l = [u, w].map(([x, y]) => x * x + y * y), len = ([x, y]: number[]) => `${Math.abs(x)}² + ${Math.abs(y)}² = ${x * x + y * y}`
        const line = flat && sq ? 'One runs straight across and the other straight up, so they’re perpendicular.' : flat ? 'Only one of them runs straight across or straight up, so they aren’t perpendicular.' : `${slopeLine('AB', a, b)}. ${slopeLine('AD', a, e)}. ${sq ? 'One is the other upside down with its sign changed, so they’re perpendicular.' : 'Neither is the other upside down with its sign changed, so they aren’t perpendicular.'}`
        return ['Two sides that meet are enough, since the sides across match them. Take AB and AD.', line, `Lengths squared: AB is ${len(u)}, and AD is ${len(w)}. They’re ${l[0] === l[1] ? 'equal' : 'different'}.`, `${sq ? 'Square corners' : 'No square corners'}, and ${l[0] === l[1] ? 'all four sides equal' : 'sides that aren’t all equal'}. So it’s a: ${choice(p)}.`]
      },
    },
    {
      kind: 'middle', at: [0, 0, 4],
      make(r) { const [ps, e] = until(() => { const p: At[] = Array.from({ length: 4 }, () => [signed(r, 0, 8), signed(r, 0, 8)] as At); const e: At = [(p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2], q: At[] = [p[0], p[1], p[2], [2 * e[0] - p[1][0], 2 * e[1] - p[1][1]]], area = Math.abs((q[1][0] - q[0][0]) * (q[3][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[3][0] - q[0][0])); return small(q) && area >= 8 && e.every(Number.isInteger) ? [q, e] as const : null }); return { q: `ABCD is a parallelogram with ${lab(ps).slice(0, 3).join(', ').replace(/, C/, ' and C')}. At what point do its diagonals cross?`, v: pack(ps), text: pt(...e), form: 'pair', letters: 'xy' } },
      steps(v) { return ['Diagonals join corners across from each other: A to C, and B to D. In a parallelogram they halve each other.', `So they cross at the middle of AC: ${m(`(${N(v.ax)} + ${neg(v.cx)})/2 = ${N((v.ax + v.cx) / 2)}`)} and ${m(`(${N(v.ay)} + ${neg(v.cy)})/2 = ${N((v.ay + v.cy) / 2)}`)}.`, `B isn’t needed. The point is ${m(pt((v.ax + v.cx) / 2, (v.ay + v.cy) / 2))}.`] },
      slips: (v) => [[pt(frac(v.ax + v.bx, 2), frac(v.ay + v.by, 2)), 'That’s the middle of side AB. A diagonal goes from A to C.'], [pt(v.ax + v.cx, v.ay + v.cy), 'That adds the coordinates. Halve each sum too.'], [pt(frac(v.cx - v.ax, 2), frac(v.cy - v.ay, 2)), 'That halves the difference. For the middle, add and halve.']],
    },
  ])

export const QUAD_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s18.13': S1813, 'ma.s18.15': S1815 }
