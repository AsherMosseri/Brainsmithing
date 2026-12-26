// Strand 21: polar coordinates, a distance and an angle in place of x and y,
// and the curves that short polar equations draw.

import { surd } from '../geo/kit.ts'
import { choice, frac, inPi, lap, m, minus, N, NAME, PART, quadrant, rad, said, signed, skill, SLANTED, text, times, until, value, whole, type FullMaker, type R, type Wrong } from './kit.ts'
import type { Polar } from '../../../../diagram/types.ts'

const RINGS = 5
/** "(3, (2π)/3)". */
const spot = (r: number | string, deg: number): string => `(${typeof r === 'number' ? N(r) : r}, ${rad(deg)})`
const POLAR = { form: 'polar', letters: 'π' } as const
const across = (r: number, deg: number): string => text(times(whole(r), value('cos', deg)!)), up = (r: number, deg: number): string => text(times(whole(r), value('sin', deg)!))
const flip = (s: string) => (s === '0' ? s : s.startsWith('−') ? s.slice(1) : `−${s}`)
const ALL = [...SLANTED, 90, 180, 270]

// ---------- 21.17 Polar and rectangular coordinates ----------

/** Polar equations and the same thing in x and y: what to do, and what it comes to. */
const TURNED: readonly { make: (k: number, j: number) => { q: string; a: string; how: string[]; not: Wrong[] } | null }[] = [
  { make: (k) => ({ q: `r = ${k}`, a: `x^2 + y^2 = ${k * k}`, how: ['Square both sides, since `r^2` is `x^2 + y^2`.', `So it’s ${m(`x^2 + y^2 = ${k * k}`)}`], not: [[`x^2 + y^2 = ${k}`, `Square the ${k} too.`], [`x + y = ${k}`, 'The distance from the origin takes squares and a root.']] }) },
  { make: (k) => ({ q: `r cos θ = ${k}`, a: `x = ${k}`, how: ['On a circle of radius r, how far across is r times the cosine. So `r cos θ` is x.', `So it’s ${m(`x = ${k}`)}`], not: [[`y = ${k}`, 'Cosine goes with across, and that’s x.'], [`x^2 + y^2 = ${k * k}`, 'That’s the circle `r = '.concat(String(k), '`.')]] }) },
  { make: (k) => ({ q: `r sin θ = ${k}`, a: `y = ${k}`, how: ['On a circle of radius r, how far up is r times the sine. So `r sin θ` is y.', `So it’s ${m(`y = ${k}`)}`], not: [[`x = ${k}`, 'Sine goes with up, and that’s y.'], [`x^2 + y^2 = ${k * k}`, 'That’s the circle `r = '.concat(String(k), '`.')]] }) },
  { make: (k) => ({ q: `r = ${2 * k} cos θ`, a: `x^2 + y^2 = ${2 * k}x`, how: [`Multiply both sides by r. That makes them `.concat('`r^2`', ` and ${m(`${2 * k}r cos θ`)}.`), '`r^2` is `x^2 + y^2`, and `r cos θ` is x.', `So it’s ${m(`x^2 + y^2 = ${2 * k}x`)}`], not: [[`x^2 + y^2 = ${2 * k}y`, 'Cosine goes with x.'], [`x^2 + y^2 = ${4 * k * k}`, 'The cosine is part of it too.'], [`x = ${2 * k}`, 'That’s a line. Multiply both sides by r first.']] }) },
  { make: (k) => ({ q: `r = ${2 * k} sin θ`, a: `x^2 + y^2 = ${2 * k}y`, how: [`Multiply both sides by r. That makes them `.concat('`r^2`', ` and ${m(`${2 * k}r sin θ`)}.`), '`r^2` is `x^2 + y^2`, and `r sin θ` is y.', `So it’s ${m(`x^2 + y^2 = ${2 * k}y`)}`], not: [[`x^2 + y^2 = ${2 * k}x`, 'Sine goes with y.'], [`x^2 + y^2 = ${4 * k * k}`, 'The sine is part of it too.'], [`y = ${2 * k}`, 'That’s a line. Multiply both sides by r first.']] }) },
  { make: (k, j) => (j === 1 ? null : { q: `r (cos θ + ${j} sin θ) = ${k}`, a: `x + ${j}y = ${k}`, how: [`Multiply it out: ${m(`r cos θ + ${j}r sin θ = ${k}`)}.`, '`r cos θ` is x, and `r sin θ` is y.', `So it’s ${m(`x + ${j}y = ${k}`)}`], not: [[`${j}x + y = ${k}`, 'Cosine goes with x, and sine goes with y.'], [`x^2 + ${j}y^2 = ${k * k}`, 'There are no squares here. Each r goes with one cosine or sine.']] }) },
]
const S2117 = skill('ma.s21.17',
  'Saying where a point is by a distance and an angle, and turning that into x and y.',
  'Polar coordinates `(r, θ)` say how far a point is from the origin, and at what angle. It’s on a circle with radius r. So `x = r cos θ` and `y = r sin θ`. Going back, r comes from the Pythagorean theorem, and the angle comes from the quadrant and the tangent.', [
    {
      kind: 'read the point', at: [5, 0, 0], tight: true,
      make(r) { const n = r.int(1, RINGS), deg = r.pick(ALL); return { q: 'What are the polar coordinates of point P, with r above 0 and the angle from 0 up to 2π?', v: { n, deg }, fig: { kind: 'polar', rings: RINGS, points: [[n, deg / 15, 'P']] }, text: spot(n, deg), ...POLAR } },
      steps: ({ n, deg }) => [`Count the rings from the middle: ${n}. That’s r.`, `Each spoke is 15° on from the last, counting from the right and counterclockwise. P is on spoke ${deg / 15}.`, `That’s ${deg}°, which is ${m(rad(deg))}. So it’s ${m(spot(n, deg))}`],
      slips: ({ n, deg }): Wrong[] => [[spot(n, 360 - deg), 'Angles go counterclockwise from the right.'], [spot(n, lap(90 - deg)), 'The angle starts from the right, not from the top.'], [spot(n, lap(deg + 180)), 'That’s straight across from it.']],
    },
    {
      kind: 'to x and y', at: [5, 0, 0], told: true, apart: true,
      make(r) { const n = r.int(1, 10) * 2, deg = r.pick([30, 45, 60, 30, 45, 60, 90, 180, 270]); return { q: `The polar coordinates of a point are ${m(spot(n, deg))}. What point (x, y) is it, with exact numbers?`, v: { n, deg }, text: `(${across(n, deg)}, ${up(n, deg)})`, form: 'pair', letters: 'xy', exact: true } },
      steps: ({ n, deg }) => toSteps(n, deg), slips: ({ n, deg }) => toSlips(n, deg),
    },
    {
      kind: 'to x and y, all around', at: [0, 5, 0], told: true, apart: true,
      make(r) { const n = r.int(1, 10) * 2, deg = r.pick(SLANTED.filter((d) => d > 90)); return { q: `The polar coordinates of a point are ${m(spot(n, deg))}. What point (x, y) is it, with exact numbers?`, v: { n, deg }, text: `(${across(n, deg)}, ${up(n, deg)})`, form: 'pair', letters: 'xy', exact: true } },
      steps: ({ n, deg }) => toSteps(n, deg), slips: ({ n, deg }) => toSlips(n, deg),
    },
    {
      kind: 'to polar', at: [0, 6, 0], told: true, apart: true,
      make(r) { const n = r.int(1, 8), deg = r.pick(ALL), k = deg % 90 === 45 ? 2 : 1, long = k === 2 ? times([frac(n), 2], whole(1)) : whole(2 * n), x = text(times(long, value('cos', deg)!)), y = text(times(long, value('sin', deg)!)); return { q: `A point is at ${m(`(${x}, ${y})`)}. What are its polar coordinates, with r above 0 and the angle from 0 up to 2π?`, v: { n, deg }, text: `(${text(long)}, ${rad(deg)})`, ...POLAR } },
      steps({ n, deg }) {
        const half = deg % 90 === 45, [x, y] = half ? [Math.sign(Math.cos((deg * Math.PI) / 180)) * n, Math.sign(Math.sin((deg * Math.PI) / 180)) * n].map(N) : [across(2 * n, deg), up(2 * n, deg)], long = half ? surd(n, 2) : String(2 * n)
        if (deg % 90 === 0) return ['It’s right on an axis, so its distance is plain to see.', `It’s ${2 * n} from the origin, ${['', 'straight up', 'straight left', 'straight down'][deg / 90]}. That’s the angle ${m(rad(deg))}.`, `So it’s ${m(`(${long}, ${rad(deg)})`)}`]
        const t = said('tan', deg)
        return [`Its distance from the origin: the squares of ${m(x)} and ${m(y)} add to ${half ? 2 * n * n : 4 * n * n}, so r is ${m(long)}.`, `Up over across is ${m(t)}. That’s a tangent for two angles, half a turn apart.`, `The point is in the ${PART[quadrant(deg)]} quadrant, so the angle is ${m(rad(deg))}.`, `So it’s ${m(`(${long}, ${rad(deg)})`)}`]
      },
      slips({ n, deg }): Wrong[] { const long = deg % 90 === 45 ? surd(n, 2) : String(2 * n); return [[`(${long}, ${rad(lap(deg + 180))})`, 'The tangent is the same half a turn on. Check the quadrant.'], [`(${long}, ${rad(360 - deg)})`, 'Check whether the point is above the x-axis or below it.'], ...(deg % 90 ? [[`(${long}, ${rad(lap(90 - deg))})`, 'The tangent is up over across, not across over up.'] as Wrong] : []), [`(${deg % 90 === 45 ? 2 * n * n : 4 * n * n}, ${rad(deg)})`, 'That’s the square of the distance. Take its root.']] },
    },
    {
      kind: 'another name', at: [0, 0, 4], told: true, apart: true,
      make(r) { const n = r.int(1, 9), deg = r.pick(ALL), back = r.bool(0.6); return { q: back ? `The point ${m(spot(n, deg))} is in polar coordinates. It can also be written with r = ${N(-n)}. What is the angle then, from 0 up to 2π and in terms of π?` : `The point ${m(spot(n, deg))} is in polar coordinates. What other angle, between −2π and 0, names the same point with r = ${n}, in terms of π?`, v: { n, deg, back: Number(back) }, ...inPi(rad(back ? lap(deg + 180) : deg - 360)) } },
      steps: ({ n, deg, back }) => (back ? [`A negative r means going backward: face the angle, and walk ${n} the other way.`, `So face the opposite direction, half a turn from ${m(rad(deg))}.`, `${deg < 180 ? 'Add' : 'Take away'} π: ${m(rad(lap(deg + 180)))}`] : ['A full turn brings you back to the same direction.', `A full turn is ${m('2π')}. Take that away from ${m(rad(deg))}.`, `That gives ${m(rad(deg - 360))}`]),
      slips: ({ deg, back }): Wrong[] => (back ? [[rad(deg), 'With a negative r, that lands on the other side of the origin.'], [rad(360 - deg), 'That’s its mirror image across the x-axis. Go half a turn on.'], [rad(lap(180 - deg)), 'That’s its mirror image across the y-axis. Go half a turn on.']] : [[rad(-deg), 'That’s its mirror image across the x-axis. Take away a full turn.'], [rad(deg - 180), 'That’s half a turn. It points the opposite way.']]),
    },
    {
      kind: 'an equation in x and y', at: [0, 0, 5],
      make: (r) => until(() => { const i = r.int(0, TURNED.length - 1), k = r.int(1, 9), j = r.int(2, 5), t = TURNED[i].make(k, j); return t && { q: `What equation in x and y has the same graph as ${m(t.q)}?`, v: { i, k, j }, text: t.a, form: 'curve', letters: 'xy' } }),
      steps: ({ i, k, j }) => TURNED[i].make(k, j)!.how, slips: ({ i, k, j }) => TURNED[i].make(k, j)!.not,
    },
    {
      kind: 'how far apart', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const p = r.int(1, 8), q = r.int(1, 8), gap = r.pick([60, 90, 120, 180]), a = r.pick(ALL), b = a + gap; if (p === q || b >= 360 || ![...ALL].includes(b as never)) return null; const n = square(p, q, gap); return { q: `Two points have polar coordinates ${m(spot(p, a))} and ${m(spot(q, b))}. How far apart are they, in simplest radical form?`, v: { p, q, a, gap }, text: surd(1, n), form: 'radical', ...(surd(1, n).includes('√') ? { exact: true as const } : {}) } }),
      steps: ({ p, q, a, gap }) => { const n = square(p, q, gap), t = surd(1, n); return [`The angle between them is ${m(`${rad(a + gap)} − ${rad(a).includes('/') && gap ? `${rad(a)}` : rad(a)} = ${rad(gap)}`)}.`, ...(gap === 180 ? [`That’s half a turn, so the origin is right between them: ${m(`${p} + ${q} = ${p + q}`)}`] : [`They make a triangle with the origin, with sides ${p} and ${q}.`, gap === 90 ? `It has a right angle: ${m(`${p}^2 + ${q}^2 = ${n}`)}.` : `Use the law of cosines. ${m(`cos(${rad(gap)}) = ${said('cos', gap)}`)}, so the square is ${m(`${p}^2 + ${q}^2 ${gap === 60 ? '−' : '+'} ${p} · ${q} = ${n}`)}.`, `Take the root: ${m(t)}`])] },
      slips: ({ p, q, gap }): Wrong[] => [[String(Math.abs(p - q)), 'That’s only for two points in the same direction.'], [String(p + q), 'That’s only for two points in opposite directions.'], ...(gap === 90 || gap === 180 ? [] : [[surd(1, p * p + q * q), 'That’s for a right angle. The part with the cosine is missing.'] as Wrong]), [String(square(p, q, gap)), 'That’s its square. Take the root.']],
    },
  ])
const square = (p: number, q: number, gap: number): number => p * p + q * q + (gap === 60 ? -1 : gap === 120 ? 1 : gap === 180 ? 2 : 0) * p * q
function toSteps(n: number, deg: number): string[] {
  return ['How far across is r times the cosine, and how far up is r times the sine.', `Across: ${m(`cos(${rad(deg)}) = ${said('cos', deg)}`)}, and ${n} times that is ${m(across(n, deg))}.`, `Up: ${m(`sin(${rad(deg)}) = ${said('sin', deg)}`)}, and ${n} times that is ${m(up(n, deg))}.`, `So it’s ${m(`(${across(n, deg)}, ${up(n, deg)})`)}`]
}
function toSlips(n: number, deg: number): Wrong[] {
  const x = across(n, deg), y = up(n, deg)
  return [[`(${y}, ${x})`, 'Cosine goes with x, and sine goes with y.'], [`(${said('cos', deg)}, ${said('sin', deg)})`, `That’s on a circle with radius 1. Multiply both by ${n}.`], [`(${flip(x)}, ${y})`, `Check the signs. ${deg % 90 ? `It’s in the ${PART[quadrant(deg)]} quadrant.` : 'It’s on an axis.'}`], [`(${x}, ${flip(y)})`, `Check the signs. ${deg % 90 ? `It’s in the ${PART[quadrant(deg)]} quadrant.` : 'It’s on an axis.'}`]]
}

// ---------- 21.18 Polar graphs ----------

type F = 'sin' | 'cos'
/** r = a + b·f(nθ), printed. */
function rule(a: number, b: number, f: F, n = 1): string {
  const wave = `${Math.abs(b) === 1 ? '' : `${Math.abs(b)} `}${f} ${n === 1 ? '' : n}θ`
  return `r = ${a === 0 ? `${b < 0 ? '−' : ''}${wave}` : `${a} ${b < 0 ? '−' : '+'} ${wave}`}`
}
const curve = (a: number, b: number, f: F, n: number): Polar => ({ kind: 'polar', rings: Math.abs(a) + Math.abs(b), curve: { a, b, f, n } })
const petals = (n: number) => (n % 2 ? n : 2 * n)
/** A family of curves, by its shape. */
type Curve = readonly [a: number, b: number, f: F, n: number]
const SHAPES = [
  ['A circle through the middle', 'That’s one sine or cosine alone, like `r = 4 cos θ`.'], ['A heart shape that touches the middle', 'For that, the two numbers have to be equal.'],
  ['A curve with a small loop inside', 'For that, the number with the sine or cosine has to be the bigger one.'], ['A curve that never gets to the middle', 'For that, the number alone has to be the bigger one.'],
] as const
const WHY = [
  'There’s only a sine or cosine, and its angle isn’t multiplied. That’s a circle through the middle.', 'The two numbers are equal. So r gets down to 0 at one angle, and never below it.', 'The number with the sine or cosine is the bigger one. So r goes below 0 for a while, and that draws the loop.', 'The number alone is the bigger one. So r is always above 0.',
] as const
function shaped(r: R, i: number): Curve { const f = r.pick(['sin', 'cos'] as const), s = r.pick([1, -1]); if (i === 0) return [0, r.int(2, 9), f, 1]; const lo = r.int(1, 5), hi = lo + r.int(1, 4); return i === 1 ? [lo + 1, s * (lo + 1), f, 1] : i === 2 ? [lo, s * hi, f, 1] : [hi, s * lo, f, 1] }
/** Four curves someone could mix up: which one is asked for, and what sets each other one apart. */
function four(r: R): { it: Curve; not: [Curve, string][] } {
  const f = r.pick(['sin', 'cos'] as const), g: F = f === 'sin' ? 'cos' : 'sin'
  if (r.bool(0.4)) { const n = r.pick([2, 3]), b = r.int(2, 4); return { it: [0, b, f, n], not: [[[0, b, f, n === 2 ? 3 : 2], `Count its petals. This one has ${petals(n === 2 ? 3 : 2)}.`], [[0, b, g, n], `At angle 0, this one is ${g === 'cos' ? `at its farthest` : 'at the middle'}.`], [[b - 1, 1, f, 1], 'This one has no petals. The angle is multiplied, so there are some.']] } }
  const a = r.int(2, 3), s = r.pick([1, -1]), it: Curve = [a, s * a, f, 1]
  return { it, not: [[[a, -s * a, f, 1], 'This one is turned around. Check the sign.'], [[a, s * a, g, 1], `This one is longest ${g === 'cos' ? 'to the right or left' : 'up or down'}, so it goes with a ${NAME[g]}.`], [[a - 1, s * (a + 1), f, 1], 'This one has a loop inside, so r goes below 0. Here it never does.']] }
}
const S2118 = skill('ma.s21.18',
  'Knowing what a polar equation draws before you draw it.',
  'At each angle, r says how far out. `r = 4 cos θ` is a circle. `r = 4 cos 3θ` is a flower with 3 petals, and an even number gives double. `r = a + b cos θ` is a heart when a and b are the same size. When b is bigger, there’s a loop inside.', [
    {
      kind: 'how far out', at: [5, 0, 0], told: true, apart: true,
      make: (r) => until(() => { const f = r.pick(['sin', 'cos'] as const), b = signed(r, 1, 4, 0.4) * 2, a = Math.abs(b) + r.int(0, 6), deg = r.pick(f === 'cos' ? [0, 60, 90, 120, 180, 240, 270, 300] : [0, 30, 90, 150, 180, 210, 270, 330]); return { q: `A curve has the equation ${m(rule(a, b, f))}. How far from the origin is it at the angle ${m(rad(deg))}?`, v: { f, a, b, deg }, num: frac(2 * a + b * half(f, deg)!, 2) } }),
      steps: ({ a, b, deg, f }) => { const g = String(f) as F, h = half(g, deg)!, part = frac(b * h, 2); return [`Put ${m(rad(deg))} in for the angle. Its ${NAME[g]} is ${m(said(g, deg))}.`, `Multiply: ${m(`${N(b)} · ${said(g, deg).startsWith('−') || said(g, deg).includes('/') ? `(${said(g, deg)})` : said(g, deg)} = ${N(part)}`)}.`, `Add: ${m(`${a} + ${N(part).startsWith('−') ? `(${N(part)})` : N(part)} = ${N(frac(2 * a + b * h, 2))}`)}`] },
      slips: ({ a, b, deg, f }): Wrong[] => { const g = String(f) as F, h = half(g, deg)!, o = half(g === 'sin' ? 'cos' : 'sin', deg); return [[frac(2 * a - b * h, 2), 'Check the signs.'], ...(o === null ? [] : [[frac(2 * a + b * o, 2), `That uses the ${NAME[g === 'sin' ? 'cos' : 'sin']}.`] as Wrong]), [a + b, `The ${NAME[g]} isn’t always 1. Work it out for this angle.`], [a, 'Look at the second part too.']] },
    },
    {
      kind: 'how far at most', at: [5, 0, 0], told: true, apart: true,
      make(r) { const f = r.pick(['sin', 'cos'] as const), b = signed(r, 1, 9, 0.4), a = r.int(1, 12), far = r.bool(0.6) || a <= Math.abs(b); return { q: `A curve has the equation ${m(rule(a, b, f))}. How far from the origin is it where it’s ${far ? 'farthest' : 'closest'}?`, v: { f, a, b, far: Number(far) }, num: far ? a + Math.abs(b) : a - Math.abs(b) } },
      steps: ({ a, b, far, f }) => [`A ${NAME[String(f) as F]} goes from −1 to 1. So the second part goes from ${N(-Math.abs(b))} to ${Math.abs(b)}.`, `It’s ${far ? 'farthest where that part is biggest' : 'closest where that part is lowest'}: ${far ? `${a} + ${Math.abs(b)} = ${a + Math.abs(b)}` : `${a} − ${Math.abs(b)} = ${a - Math.abs(b)}`}`],
      slips: ({ a, b, far }): Wrong[] => [[far ? Math.abs(a - Math.abs(b)) : a + Math.abs(b), far ? 'Pick the angle where the second part adds the most.' : 'That’s where it’s farthest.'], [a, 'The second part isn’t 0 there.'], [Math.abs(b), `Don’t leave out the ${a}.`]],
    },
    {
      kind: 'how many petals', at: [0, 4, 0], told: true, apart: true,
      make(r) { const f = r.pick(['sin', 'cos'] as const), b = r.int(2, 9), n = r.int(2, 9); return { q: `The curve ${m(rule(0, b, f, n))} looks like a flower. How many petals does it have?`, v: { b, n }, num: petals(n) } },
      steps: ({ n }) => [`In one full turn, r is at its highest ${n} times. It’s at its lowest, below 0, as many times.`, n % 2 ? 'A negative r draws on the opposite side. When the number is odd, those petals fall right on the others.' : 'A negative r draws on the opposite side. When the number is even, those petals fall in the gaps.', n % 2 ? `So there are only ${n}` : `So there are twice as many: 2 × ${n} = ${2 * n}`],
      slips: ({ b, n }): Wrong[] => [[n % 2 ? 2 * n : n, n % 2 ? 'For an odd number, half of the petals are drawn twice.' : 'For an even number, the negative parts draw petals of their own.'], [b, 'That’s how long each petal is.']],
    },
    {
      kind: 'the circle’s radius', at: [0, 4, 0], told: true, apart: true,
      make(r) { const f = r.pick(['sin', 'cos'] as const), b = 2 * r.int(1, 15); return { q: `The curve ${m(rule(0, b, f))} is a circle through the origin. How long is its radius?`, v: { f, b }, num: b / 2 } },
      steps: ({ f, b }) => [`It’s farthest from the origin where the ${NAME[String(f) as F]} is 1. There r is ${b}.`, 'It also goes through the origin, so that’s all the way across the circle.', `The radius is half of that: ${b} ÷ 2 = ${b / 2}`],
      slips: ({ b }): Wrong[] => [[b, 'That’s all the way across. The radius is half of it.'], [2 * b, 'The number is already all the way across.']],
    },
    {
      kind: 'where it gets to the origin', at: [0, 5, 0], told: true, apart: true,
      make(r) { const f = r.pick(['sin', 'cos'] as const), k = r.int(1, 6), i = r.int(0, 3), [a, b] = ([[k, 2 * k], [k, -2 * k], [k, k], [k, -k]] as const)[i]; return { q: `A curve has the equation ${m(rule(a, b, f))}. What is the first angle, from 0 up and in terms of π, where it goes through the origin?`, v: { f, a, b }, ...inPi(rad(zero(f, a, b))) } },
      steps: ({ f, a, b }) => { const g = String(f) as F, v = N(frac(-a, b)); return [`At the origin, r is 0. So ${m(`${b === 1 ? '' : b === -1 ? '−' : `${N(b)} `}${g} θ`)} has to be ${N(-a)}.`, `That makes the ${NAME[g]} ${m(v)}.`, `Going up from 0, that first happens at ${m(rad(zero(g, a, b)))}`] },
      slips: ({ f, a, b }): Wrong[] => { const g = String(f) as F, at = zero(g, a, b), twice = [...ALL, 0].find((d) => d !== at && d > at && said(g, d) === said(g, at)), off = zero(g, a, -b); return [[rad(off), `Check the sign. The ${NAME[g]} has to be ${N(frac(-a, b))}.`], ...(twice === undefined ? [] : [[rad(twice), 'It gets there earlier too.'] as Wrong]), [rad(zero(g === 'sin' ? 'cos' : 'sin', a, b)), `That’s for the ${NAME[g === 'sin' ? 'cos' : 'sin']}.`]] },
    },
    {
      kind: 'pick the graph', at: [0, 0, 5],
      make(r) { const { it, not } = four(r); return { q: `Which is the graph of ${m(rule(...it))}?`, v: { t: rule(...it) }, right: { graph: curve(...it), why: 'At each angle, it’s as far out as the equation says.' }, wrong: not.map(([c, why]) => ({ graph: curve(...c), why })) } },
      steps: (_, p) => ['Try the angles that are quick: 0, a quarter turn, half a turn and three quarters.', 'At each one, see how far out r is. A negative r goes to the opposite side.', `The graph that fits is ${choice(p)}`],
    },
    {
      kind: 'pick the rule', at: [0, 0, 4],
      make(r) { const { it, not } = four(r); return { q: 'Which equation draws this curve?', v: { t: rule(...it) }, fig: curve(...it), right: { text: m(rule(...it)), why: 'At each angle, it says how far out the curve is.' }, wrong: not.map(([c]) => ({ text: m(rule(...c)), why: telling(it, c) })) } },
      steps: (_, p) => ['Look at how far out the curve is to the right, straight up, to the left and straight down.', 'Those are the angles 0, a quarter turn, half a turn and three quarters. Try them in the equations. A negative r lands on the opposite side.', `The one that fits is ${choice(p)}`],
    },
    {
      kind: 'what shape', at: [0, 0, 4],
      make(r) { const i = r.int(0, 3), c = shaped(r, i); return { q: `What does the graph of ${m(rule(...c))} look like?`, v: { i }, right: { text: SHAPES[i][0], why: WHY[i] }, wrong: SHAPES.flatMap(([t, why], k) => (k === i ? [] : [{ text: t, why }])) } },
      steps: ({ i }, p) => ['Compare the number alone with the one in front of the sine or cosine.', WHY[i], `So: ${choice(p)}`],
    },
  ])
/** Twice a sine or cosine, where that's a whole number. */
const half = (f: F, deg: number): number | null => { const [x, root] = value(f, deg)!; return root === 1 ? Number(x.p * 2n / x.q) : null }
/** The first angle from 0 where a + b·f is 0. */
const zero = (f: F, a: number, b: number): number => [0, ...ALL].sort((x, y) => x - y).find((d) => said(f, d) === text(minus(whole(frac(a, b)))))!
/** What a wrong rule would draw instead. */
function telling(it: Curve, [a, b, f, n]: Curve): string {
  const wide = (c: Curve) => (c[0] ? c[0] + c[1] * (c[2] === 'cos' ? 1 : 0) : c[2] === 'cos' ? c[1] : 0)
  return n > 1 && it[3] !== n ? `That one draws ${petals(n)} petals.` : it[3] > 1 && n === 1 ? 'That one has no petals.' : a && Math.abs(b) > a ? 'That one draws a loop inside.' : wide(it) !== wide([a, b, f, n]) ? `At angle 0, that one is ${wide([a, b, f, n]) ? `${wide([a, b, f, n])} out` : 'at the origin'}.` : 'Straight up or straight down, that one is a different distance out.'
}

export const POLAR_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.17': S2117, 'ma.s21.18': S2118 }
