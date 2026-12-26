// Strand 21, first part: sine and cosine as a point on a circle of radius 1,
// angles that end in the same place, the signs in each quadrant, and the
// functions run backward.

import type { Turn } from '../../../../diagram/types.ts'
import {
  angle, at, BEYOND, choice, exactly, FIRST, flag, fOf, frac, inPi, lap, m, minus, N, NAME, near, neat, outOf, PART, PI, piOf, quadrant, rad, said, Say, signed, skill, SLANTED, STRAIGHT, text, texts, THREE, times, toAxis, until, value, whole, word, words,
  type Exact, type Fn, type Frac, type FullMaker, type Vals, type Wrong,
} from './kit.ts'

/** "(−√3/2, 1/2)": where an angle ends on the circle. */
const spot = (deg: number): string => `(${text(value('cos', deg)!)}, ${text(value('sin', deg)!)})`
const across = (f: Fn) => (f === 'cos' ? 'how far across' : 'how far up')
const swap = (f: Fn): Fn => (f === 'sin' ? 'cos' : 'sin')
const SIDE: Readonly<Record<Fn, readonly [up: string, down: string]>> = { sin: ['above the x-axis', 'below the x-axis'], cos: ['right of the y-axis', 'left of the y-axis'], tan: ['', ''], csc: ['', ''], sec: ['', ''], cot: ['', ''] }
/** "That’s the sine" and "Check the sign", for a value read off the circle. */
const valueSlips = (f: Fn, deg: number): Wrong[] => {
  const v = value(f, deg), others = (f === 'sin' || f === 'cos' ? [swap(f)] : f === 'tan' ? ['cot'] : []) as Fn[]
  return [
    ...(v && v[0].p !== 0n ? [[text(minus(v)), 'Check the sign. It depends on which side of the axis the point is.'] as Wrong] : []),
    ...others.flatMap((g): Wrong[] => { const w = value(g, deg); return w ? [[text(w), f === 'tan' ? 'That’s upside down. Tangent is sine over cosine.' : `That’s the ${NAME[g]}. ${NAME[f] === 'sine' ? 'Sine' : 'Cosine'} is ${across(f)}.`]] : [] }),
    ...(v === null ? [['0', 'The bottom is 0 here, not the top. Nothing can be divided by 0.'] as Wrong] : v[0].p === 0n ? [['1', 'Look at where the angle ends, and read off that point.'] as Wrong] : []),
  ]
}

// ---------- 21.01 The unit circle ----------

const TRIANGLE: Readonly<Record<number, string>> = { 30: 'The radius is 1, so the side across from 30° is half of it, and the other leg is √3 times that.', 45: 'The radius is 1, and the two legs are equal, so each one is `√2/2`.', 60: 'The radius is 1, so the side across from 30° is half of it. That’s the one along the bottom.' }
const S2101 = skill('ma.s21.01', 'Finding sine and cosine of any angle, not only the small ones in a triangle.',
  'Draw a circle with radius 1 around the origin. Start at (1, 0) and turn counterclockwise. The point where you stop gives you both. Cosine is how far across it is. Sine is how far up. That works for any angle. Tangent is sine divided by cosine.', [
    {
      kind: 'quarter turns', at: [5, 0, 0],
      make(r) { const deg = r.pick([0, 90, 180, 270, 360, 450, -90, -180]), u = flag(r.bool()), f = r.pick(['sin', 'cos'] as const); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(said(f, deg)) } },
      steps(v) { const f = fOf(v); return [v.deg ? `Start at (1, 0) and turn ${v.deg < 0 ? 'clockwise ' : ''}${m(angle(Math.abs(v.deg), v.u))}${v.deg < 0 ? '' : ' counterclockwise'}. You stop at ${m(spot(v.deg))}.` : 'With no turn at all, you’re still at (1, 0).', `${f === 'cos' ? 'Cosine' : 'Sine'} is ${across(f)} that point is: ${m(`${at(f, v.deg, v.u)} = ${said(f, v.deg)}`)}`] },
      slips: (v) => valueSlips(fOf(v), v.deg),
    },
    {
      kind: 'read the point', at: [4, 0, 0],
      make(r) {
        const [a, b, c] = neat(r), x = a * r.pick([1, -1]), y = b * r.pick([1, -1]), f = r.pick(['sin', 'cos'] as const), deg = Math.round(lap((Math.atan2(y, x) * 180) / Math.PI) * 10) / 10
        const fig: Turn = { kind: 'turn', deg, text: 't', point: `(${N(frac(x, c))}, ${N(frac(y, c))})` }
        return { q: `The circle’s radius is 1. What is the exact value of ${m(`${f} t`)}?`, v: { f, x, y, c }, fig, ...exactly(N(frac(f === 'cos' ? x : y, c))) }
      },
      steps(v) { const f = fOf(v); return ['On a circle with radius 1, the point at angle t is (cos t, sin t).', `So ${f} t is ${across(f)} the point is, the ${f === 'cos' ? 'first' : 'second'} number: ${m(N(frac(f === 'cos' ? v.x : v.y, v.c)))}`] },
      slips(v) { const f = fOf(v), mine = f === 'cos' ? v.x : v.y, other = f === 'cos' ? v.y : v.x; return [[N(frac(other, v.c)), `That’s the ${NAME[swap(f)]}. ${f === 'cos' ? 'Cosine is across, the first number.' : 'Sine is up, the second number.'}`], [N(frac(-mine, v.c)), 'Keep the sign that the point has.'], [N(frac(v.y, v.x)), 'That’s the tangent, one over the other.']] },
    },
    {
      kind: 'the first quarter', at: [5, 0, 0],
      make(r) { const deg = r.pick(FIRST), u = flag(r.bool()), f = r.pick(['sin', 'cos'] as const); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(said(f, deg)) } },
      steps(v) { const f = fOf(v); return [`${v.u ? `${m(rad(v.deg))} is ${v.deg}°. ` : ''}Drop a line from the point to the x-axis. That makes a right triangle.`, TRIANGLE[v.deg], `${f === 'cos' ? 'Cosine is the side along the bottom' : 'Sine is the side that goes up'}: ${m(`${at(f, v.deg, v.u)} = ${said(f, v.deg)}`)}`] },
      slips: (v) => [...valueSlips(fOf(v), v.deg), ...(v.deg === 45 ? [['1/2', 'Half goes with 30° and 60°. At 45°, across and up are the same.'] as Wrong] : [['√2/2', 'That’s for 45°, where across and up are the same.'] as Wrong])],
    },
    {
      kind: 'all the way around', at: [0, 6, 0],
      make(r) { const deg = r.pick(BEYOND), u = flag(r.bool(0.6)), f = r.pick(['sin', 'cos'] as const); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(said(f, deg)) } },
      steps(v) { const f = fOf(v), n = near(v.deg), down = value(f, v.deg)![0].p < 0n; return [`${m(angle(v.deg, v.u))} ends in the ${PART[quadrant(v.deg)]} quadrant. The angle left to the x-axis is ${m(toAxis(v.deg, v.u))}.`, `So its ${NAME[f]} is the same size as for ${m(angle(n, v.u))}: ${m(`${at(f, n, v.u)} = ${said(f, n)}`)}.`, `The point is ${SIDE[f][flag(down)]}, so it’s ${down ? 'negative' : 'positive'}: ${m(`${at(f, v.deg, v.u)} = ${said(f, v.deg)}`)}`] },
      slips: (v) => valueSlips(fOf(v), v.deg),
    },
    {
      kind: 'tangent', at: [0, 5, 0],
      make(r) { const deg = r.pick([...SLANTED, ...SLANTED, ...STRAIGHT, 90, 270]), u = flag(r.bool(0.6)); return { q: `Give the exact value of ${m(at('tan', deg, u))}. If it has none, say undefined.`, v: { deg, u }, ...exactly(said('tan', deg)) } },
      steps(v) {
        const s = said('sin', v.deg), c = said('cos', v.deg), t = said('tan', v.deg), head = `Find the point: ${m(angle(v.deg, v.u))} ends at ${m(spot(v.deg))}.`
        if (t === 'undefined') return [head, 'Tangent is up over across. Here across is 0, and nothing can be divided by 0.', 'So it is undefined']
        return [head, 'Tangent is sine over cosine: up over across.', ...(t === '0' ? [`Up is 0, so ${m(`${at('tan', v.deg, v.u)} = 0`)}`] : [`That’s ${m(s.replace('−', ''))} over ${m(c.replace('−', ''))}${s.startsWith('−') === c.startsWith('−') ? s.startsWith('−') ? ', and two negatives make a positive' : '' : ', and one of them is negative'}: ${m(`${at('tan', v.deg, v.u)} = ${t}`)}`])]
      },
      slips: (v) => valueSlips('tan', v.deg),
    },
    {
      kind: 'which angle', at: [0, 0, 5], told: true,
      make(r) { const deg = r.pick([...SLANTED, ...SLANTED, 90, 180, 270]); return { q: `Say that ${m(`cos t = ${said('cos', deg)}`)} and ${m(`sin t = ${said('sin', deg)}`)}, with t from 0 up to 2π. What is t${PI}?`, v: { deg }, ...inPi(rad(deg)) } },
      same: (v) => ['which', v.deg],
      steps(v) { const n = near(v.deg), q = quadrant(v.deg); return v.deg % 90 ? [`The point is ${m(spot(v.deg))}. That’s ${q === 1 || q === 4 ? 'to the right' : 'to the left'} and ${q < 3 ? 'above' : 'below'}, so it’s in the ${PART[q]} quadrant.`, `Without the signs, those are the cosine and sine of ${m(rad(n))}. So that’s the angle to the x-axis.`, q === 1 ? `In the first quadrant that’s the angle itself: ${m(rad(v.deg))}` : `Count it from the x-axis: ${m(`${q === 2 ? `π − ${rad(n)}` : q === 3 ? `π + ${rad(n)}` : `2π − ${rad(n)}`} = ${rad(v.deg)}`)}`] : [`The point is ${m(spot(v.deg))}, right on an axis.`, `Turning from (1, 0) to there takes ${v.deg / 90} quarter ${v.deg === 90 ? 'turn' : 'turns'}: ${m(rad(v.deg))}`] },
      slips: (v): Wrong[] => (v.deg % 90 ? [[rad(near(v.deg)), 'That’s the angle to the x-axis. Go all the way around to the right quadrant.'], [rad(360 - v.deg), 'That goes clockwise, or has the wrong sign for the sine.'], [rad(lap(180 - v.deg)), 'Check the sign of the cosine.'], [rad(lap(90 - v.deg)), 'Cosine is across, and sine is up. Those are swapped.'], [rad(lap(180 + v.deg)), 'That’s the opposite side of the circle. Check both signs.']] : [[rad(lap(v.deg + 180)), 'That’s the opposite side of the circle.'], [rad(v.deg / 2), 'A quarter turn is half of π.']]),
    },
    {
      kind: 'the other coordinate', at: [0, 0, 5], told: true,
      make(r) {
        const roots = r.bool(0.4), [a, b, c] = neat(r), q = r.int(2, 7), p = r.int(1, q - 1), known = roots ? frac(p, q) : frac(a, c), rest: Exact = roots ? times([frac(1, Number(known.q)), 1], [frac(1), 1]) : whole(frac(b, c))
        const other: Exact = roots ? (() => { const n = Number(known.q) ** 2 - Number(known.p) ** 2, [k, j] = outOf(n); return [frac(k, Number(known.q)), j] })() : rest, up = r.bool(), back = r.bool(), x = r.bool(), want = up ? other : minus(other), given = back ? frac(-known.p, known.q) : known
        return { q: `The point ${m(x ? `(${N(given)}, y)` : `(x, ${N(given)})`)} is on the circle of radius 1 around the origin, ${x ? (up ? 'above the x-axis' : 'below the x-axis') : up ? 'right of the y-axis' : 'left of the y-axis'}. What is the exact value of ${m(x ? 'y' : 'x')}?`, v: { p: Number(given.p), q: Number(given.q), x: flag(x), up: flag(up) }, ...exactly(text(want)) }
      },
      steps({ p, q, x, up }) { const n = q * q - p * p, w = text([frac(outOf(n)[0], q), outOf(n)[1]]); return [`Across, up and the radius make a right triangle, so the two squares add to 1.`, `Take away the one you know: ${m(`1 − (${N(frac(Math.abs(p), q))})^2 = ${N(frac(n, q * q))}`)}.`, `Take the square root: ${m(`√(${N(frac(n, q * q))}) = ${w}`)}.`, `The point is ${x ? (up ? 'above the x-axis' : 'below the x-axis') : up ? 'on the right' : 'on the left'}, so it’s ${m(`${up ? '' : '−'}${w}`)}`] },
      slips({ p, q, up }) { const n = q * q - p * p, w = [frac(outOf(n)[0] * (up ? 1 : -1), q), outOf(n)[1]] as Exact; return [[text(minus(w)), 'Check the sign, from which side the point is on.'], [N(frac((up ? 1 : -1) * n, q * q)), 'That’s the square. Take its root.'], [N(frac((up ? 1 : -1) * (q - Math.abs(p)), q)), 'It’s the squares that add to 1, not the numbers themselves.']] },
    },
    {
      kind: 'a bigger circle', at: [0, 0, 5], told: true,
      make(r) { const deg = r.pick(BEYOND), R_ = 2 * r.int(2, 12), f = r.pick(['sin', 'cos'] as const); return { q: `A wheel’s center is at the origin, and its radius is ${R_}. A dot on its rim starts at (${R_}, 0) and turns ${deg}° counterclockwise. What is the exact value of the dot’s ${f === 'cos' ? 'x' : 'y'}-coordinate?`, v: { f, deg, k: R_ }, ...exactly(text(times(whole(R_), value(f, deg)!))) } },
      steps(v) { const f = fOf(v); return [`On a circle with radius 1, ${across(f)} is the ${NAME[f]}: ${m(`${at(f, v.deg, 0)} = ${said(f, v.deg)}`)}.`, `This circle is ${v.k} times as big, so everything on it is ${v.k} times as far out.`, `Multiply: ${m(`${v.k}(${said(f, v.deg)}) = ${text(times(whole(v.k), value(f, v.deg)!))}`)}`] },
      slips(v) { const f = fOf(v), k = whole(v.k), w = times(k, value(f, v.deg)!); return [[text(times(k, value(swap(f), v.deg)!)), `That’s the ${f === 'cos' ? 'y' : 'x'}-coordinate.`], [text(minus(w)), 'Check the sign, from which quadrant the dot is in.'], [said(f, v.deg), `That’s on a circle with radius 1. This one is ${v.k} times as big.`]] },
    },
  ])

// ---------- 21.02 Reference and coterminal angles ----------

/** "Add 360°" as often as it takes, in words. */
const lapsOff = (deg: number, u: number): string[] => {
  const n = Math.abs(Math.floor(deg / 360)), one = angle(360, u), more = deg < 0
  return [`One whole turn is ${m(one)}. ${more ? 'Add' : 'Take away'} whole turns until it’s from 0 up to ${m(one)}.`, `${n === 1 ? 'Once is enough' : `It takes ${n} of them`}: ${m(u ? `${angle(deg, 1)} ${more ? '+' : '−'} ${n === 1 ? '2π' : `${2 * n}π`} = ${rad(lap(deg))}` : `${N(deg)} ${more ? '+' : '−'} ${n * 360} = ${lap(deg)}`)}`]
}
const S2102 = skill('ma.s21.02', 'Turning any angle, however big, into one from the first quarter of the circle.',
  'Angles that differ by a whole turn end in the same place. So they share one sine and one cosine. Add or take away 360°, or 2π. Then look at the angle that’s left to the nearest part of the x-axis. It’s the reference angle, from 0° to 90°. It gives the size. The quadrant gives the sign.', [
    {
      kind: 'the same place', at: [6, 0, 0], told: true,
      make: (r) => until(() => { const deg = r.bool() ? r.int(75, 230) * 5 : -r.int(3, 140) * 5; return deg % 90 === 0 || (deg >= 0 && deg < 360) ? null : { q: `An angle is ${N(deg)}°. What angle from 0° up to 360° ends in the same place, in degrees?`, v: { deg }, num: lap(deg) } }),
      steps: (v) => lapsOff(v.deg, 0),
      slips: (v): Wrong[] => [[360 - lap(v.deg), 'That turns the other way, so it ends on the other side of the x-axis.'], [near(v.deg), 'That’s the angle to the x-axis. Here only whole turns are taken off.'], [v.deg < 0 ? v.deg + 180 : v.deg - 180, 'That’s half a turn, so it ends on the opposite side.'], [v.deg < 0 ? v.deg + 360 : v.deg - 360, v.deg < 0 ? 'That’s still below 0°. Add another whole turn.' : 'That’s still more than 360°. Take off another whole turn.']],
    },
    {
      kind: 'to the x-axis', at: [5, 0, 0],
      make: (r) => until(() => { const deg = r.int(91, 359), n = near(deg); return n < 12 || n > 80 ? null : { q: `What is the reference angle of ${deg}°, in degrees?`, v: { deg }, ...(r.bool() ? { fig: { kind: 'turn', deg, text: `${deg}°`, near: '?' } as const } : {}), num: n } }),
      steps: (v) => [`${v.deg}° ends in the ${PART[quadrant(v.deg)]} quadrant. The nearest part of the x-axis is at ${v.deg < 270 ? '180°' : '360°'}.`, `Find how far it is from there: ${toAxis(v.deg, 0).replace(/°/g, '')}`],
      slips: (v): Wrong[] => [[v.deg < 180 ? v.deg - 90 : v.deg < 270 ? 270 - v.deg : v.deg - 270, 'That’s the angle to the y-axis. A reference angle always goes to the x-axis.'], [360 - v.deg, 'That goes on to 360°. The x-axis at 180° is nearer.'], [v.deg - 180, v.deg < 180 ? `A reference angle is never below 0. Take ${v.deg} from 180 instead.` : 'Count from the nearest part of the x-axis, at 360°.']],
    },
    {
      kind: 'in radians', at: [0, 5, 0], told: true,
      make: (r) => until(() => { const q = r.pick([3, 4, 5, 6, 8]), p = r.bool() ? r.int(2 * q + 1, 7 * q) : -r.int(1, 4 * q), f = frac(p, q), up = frac(((p % (2 * q)) + 2 * q) % (2 * q), q); return Number(f.q) !== q ? null : { q: `An angle is ${m(piOf(f))} radians. What angle from 0 up to 2π ends in the same place${PI}?`, v: { p, q }, ...inPi(piOf(up)) } }),
      steps({ p, q }) { const n = Math.abs(Math.floor(p / (2 * q))), up = p < 0 ? p + 2 * q * n : p - 2 * q * n; return [`A whole turn is 2π, and that’s ${m(piOf(frac(2 * q, q)) === '2π' ? `(${2 * q}π)/${q}` : '2π')}. So whole turns can be ${p < 0 ? 'added' : 'taken off'} without moving the end.`, `${n === 1 ? 'Once is enough' : `It takes ${n} of them, ${m(`(${2 * q * n}π)/${q}`)} in all`}: ${m(`${piOf(frac(p, q))} ${p < 0 ? '+' : '−'} (${2 * q * n}π)/${q} = ${piOf(frac(up, q))}`)}`] },
      slips({ p, q }) { const T = 2 * q, up = ((p % T) + T) % T; return [[piOf(frac(T - up, q)), 'That turns the other way.'], [piOf(frac((up + q) % T, q)), 'That’s half a turn off. A whole turn is 2π, not π.'], [piOf(frac(p < 0 ? p + T : p - T, q)), p < 0 ? 'That’s still below 0. Add another whole turn.' : 'That’s still more than `2π`. Take off another whole turn.']] },
    },
    {
      kind: 'to the x-axis, in radians', at: [0, 5, 0],
      make: (r) => until(() => { const q = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), p = r.int(1, 2 * q - 1), f = frac(p, q), n = Math.min(p, Math.abs(q - p), 2 * q - p); return Number(f.q) !== q || 2 * p < q || !n ? null : { q: `What is the reference angle of ${m(piOf(f))} radians${PI}?`, v: { p, q, n }, ...inPi(piOf(frac(n, q))) } }),
      steps: ({ p, q, n }) => [`${m(`${piOf(frac(p, q))}`)} is ${p < q ? `less than a half turn, ${m('π')}, but more than a quarter` : 2 * p < 3 * q ? `past a half turn, ${m('π')}, and short of three quarters` : 'in the last quarter of the way around'}. So the nearest part of the x-axis is at ${m(2 * p < 3 * q ? 'π' : '2π')}.`, `Find how far it is from there: ${m(`${p < q ? `π − ${piOf(frac(p, q))}` : 2 * p < 3 * q ? `${piOf(frac(p, q))} − π` : `2π − ${piOf(frac(p, q))}`} = ${piOf(frac(n, q))}`)}`],
      slips: ({ p, q, n }) => [[piOf(frac(Math.abs(q - 2 * n), 2 * q)), 'That’s the angle to the y-axis. A reference angle always goes to the x-axis.'], [piOf(frac(2 * q - p, q)), 'That goes on to `2π`. The x-axis at `π` is nearer.'], [piOf(frac(Math.abs(p - q), q)), 'Count from the nearest part of the x-axis, at 2π.']],
    },
    {
      kind: 'an exact value', at: [0, 0, 6],
      make: (r) => until(() => { const base = r.pick(SLANTED), deg = base + 360 * r.pick([-3, -2, -1, 1, 2, 3]), u = flag(r.bool()), f = r.pick(THREE); return { q: `What is the exact value of ${m(at(f, deg, u))}?`, v: { f, deg, u }, ...exactly(said(f, deg)) } }),
      steps(v) { const f = fOf(v), t = lap(v.deg), n = near(t); return [lapsOff(v.deg, v.u)[1].replace(/^Once is enough|^It takes (\d) of them/, (_, k?: string) => (k ? `Whole turns change nothing. ${v.deg < 0 ? 'Add' : 'Take off'} ${k}` : `A whole turn changes nothing. ${v.deg < 0 ? 'Add' : 'Take off'} one`)) + '.', ...(t < 90 ? [] : [`That’s in the ${PART[quadrant(t)]} quadrant, and its reference angle is ${m(toAxis(t, v.u))}.`]), `${m(`${at(f, n, v.u)} = ${said(f, n)}`)}${value(f, t)![0].p < 0n ? `, and ${NAME[f]} is negative there` : t < 90 ? '' : `, and ${NAME[f]} is positive there`}.`, `So ${m(`${at(f, v.deg, v.u)} = ${said(f, t)}`)}`] },
      slips: (v) => valueSlips(fOf(v), v.deg),
    },
    {
      kind: 'back from the reference angle', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const n = r.int(5, 85), q = r.pick([2, 3, 4]); return n === 45 ? null : { q: `An angle ends in the ${PART[q]} quadrant, and its reference angle is ${n}°. What is the angle, in degrees from 0 up to 360?`, v: { n, q }, num: q === 2 ? 180 - n : q === 3 ? 180 + n : 360 - n } }),
      steps: ({ n, q }) => [`In the ${PART[q]} quadrant, the nearest part of the x-axis is at ${q === 4 ? 360 : 180}°.`, q === 3 ? `The angle goes ${n}° past it: 180 + ${n} = ${180 + n}` : `The angle stops ${n}° short of it: ${q === 2 ? 180 : 360} − ${n} = ${q === 2 ? 180 - n : 360 - n}`],
      slips: ({ n, q }): Wrong[] => [[q === 2 ? 90 + n : q === 3 ? 270 - n : 270 + n, 'That measures from the y-axis. A reference angle is measured from the x-axis.'], ...([2, 3, 4].filter((k) => k !== q).map((k): Wrong => [k === 2 ? 180 - n : k === 3 ? 180 + n : 360 - n, `That one is in the ${PART[k]} quadrant.`])), [n, 'That’s in the first quadrant.']],
    },
    {
      kind: 'the other one', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const deg = r.int(5, 355), f = r.pick(THREE), other = f === 'sin' ? lap(180 - deg) : f === 'cos' ? 360 - deg : lap(deg + 180); return deg % 90 === 0 || deg % 45 === 0 ? null : { q: `Two angles from 0° up to 360° have the same ${NAME[f]}. One is ${deg}°. What is the other, in degrees?`, v: { f, deg, other }, num: other } }),
      steps(v) { const f = fOf(v); return f === 'sin' ? ['Sine is how far up. The other point just as high is straight across the circle, a flip over the y-axis.', `A flip over that axis turns the angle into 180 less it: ${v.deg < 180 ? `180 − ${v.deg} = ${v.other}` : `180 − ${v.deg} = ${N(180 - v.deg)}, and 360 more is ${v.other}`}`] : f === 'cos' ? ['Cosine is how far across. The other point just as far across is straight above or below it.', `That’s the same turn the other way: 360 − ${v.deg} = ${v.other}`] : ['Tangent is up over across. On the opposite side of the circle, both signs change, and the division comes out the same.', `The opposite side is half a turn on: ${v.deg < 180 ? `${v.deg} + 180` : `${v.deg} − 180`} = ${v.other}`] },
      slips(v) { const f = fOf(v), all: [Fn, number, string][] = [['sin', lap(180 - v.deg), 'That one is just as high, so it has the same sine.'], ['cos', 360 - v.deg, 'That one is just as far across, so it has the same cosine.'], ['tan', lap(v.deg + 180), 'That’s the opposite side of the circle. It has the same tangent, and the sine and cosine turn negative.']]; return all.filter(([g]) => g !== f).map(([, x, note]) => [x, note]) },
    },
  ])

// ---------- 21.03 Signs by quadrant ----------

/** Which of sine, cosine and tangent are positive in each quadrant. */
const sign = (f: Fn, deg: number): number => { const s = Math.sin((deg * Math.PI) / 180), c = Math.cos((deg * Math.PI) / 180); return Math.sign(f === 'sin' || f === 'csc' ? s : f === 'cos' || f === 'sec' ? c : s * c) }
const TELLS = ['', 'across and up are both positive', 'across is negative and up is positive', 'across and up are both negative', 'across is positive and up is negative'] as const
/** The six from a point x across, y up and r away. */
const ratio = (f: Fn, x: number, y: number, r: number): Frac => ({ sin: frac(y, r), cos: frac(x, r), tan: y && x ? frac(y, x) : frac(0), csc: frac(r, y), sec: frac(r, x), cot: frac(x, y) })[f]
const OVER: Readonly<Record<Fn, string>> = { sin: 'up over the distance out', cos: 'across over the distance out', tan: 'up over across', csc: 'the distance out over up', sec: 'the distance out over across', cot: 'across over up' }
const ratioSlips = (g: Fn, x: number, y: number, c: number): Wrong[] => { const v = ratio(g, x, y, c); return [[N(frac(-v.p, v.q)), 'Check the sign, from the quadrant.'], [N(frac(v.q, v.p)), 'That’s upside down.'], [N(ratio(g, y, x, c)), 'Up and across are swapped.']] }
const S2103 = skill('ma.s21.03', 'Knowing whether a sine, cosine or tangent is negative, and finding one from another.',
  'The sign comes from where the angle ends. Sine is up, so it’s positive in the top half. Cosine is across, so it’s positive in the right half. Tangent is up over across, so it’s positive where those two match. One of the three and a quadrant are enough to find the others.', [
    {
      kind: 'which quadrant', at: [6, 0, 0], told: true, apart: true,
      make: (r) => until(() => { const f = r.pick(THREE), g = r.pick(THREE), q = r.int(1, 4), d = q * 90 - 45; return [1, 2, 3, 4].filter((k) => sign(f, k * 90 - 45) === sign(f, d) && sign(g, k * 90 - 45) === sign(g, d)).length !== 1 ? null : { q: `Say that ${m(`${f} t ${sign(f, d) > 0 ? '>' : '<'} 0`)} and ${m(`${g} t ${sign(g, d) > 0 ? '>' : '<'} 0`)}. Which quadrant does the angle t end in: 1, 2, 3 or 4?`, v: { f, g, q }, num: q } }),
      same: (v) => ['q', ...[word(v, 'f'), word(v, 'g')].sort(), v.q],
      steps(v) { const d = v.q * 90 - 45, about = (f: Fn) => { const up = sign(f, d) > 0; return `${m(`${f} t`)} is ${up ? 'positive' : 'negative'}: ${f === 'sin' ? `${up ? 'the top' : 'the bottom'} half` : f === 'cos' ? `the ${up ? 'right' : 'left'} half` : up ? 'quadrants 1 and 3' : 'quadrants 2 and 4'}.` }; return [about(fOf(v)), about(fOf(v, 'g')), `Both are true only in quadrant ${v.q}`] },
      slips(v) { const f = fOf(v), g = fOf(v, 'g'), d = v.q * 90 - 45; return [1, 2, 3, 4].filter((k) => k !== v.q).map((k): Wrong => { const t = k * 90 - 45, bad = sign(f, t) !== sign(f, d) ? f : g; return [k, `In quadrant ${k}, ${TELLS[k]}, so ${m(`${bad} t`)} is ${sign(bad, t) > 0 ? 'positive' : 'negative'}.`] }) },
    },
    {
      kind: 'positive or not', at: [4, 0, 0],
      make: (r) => until(() => { const deg = r.int(5, 355), f = r.pick(THREE); return near(deg) < 5 || near(deg) > 85 || deg < 95 ? null : { q: `Is ${m(`${f} ${deg}°`)} positive?`, v: { f, deg }, yes: sign(f, deg) > 0 } }),
      steps(v) { const f = fOf(v), q = quadrant(v.deg), up = sign(f, v.deg) > 0; return [`${v.deg}° ends in the ${PART[q]} quadrant. There, ${TELLS[q]}.`, `${f === 'sin' ? 'Sine is up' : f === 'cos' ? 'Cosine is across' : 'Tangent is up over across'}, so it’s ${up ? 'positive: yes' : 'negative: no'}`] },
    },
    {
      kind: 'one from another', at: [0, 6, 0], told: true, apart: true,
      make: (r) => until(() => { const [a, b, c] = neat(r), q = r.pick([2, 3, 4]), x = q === 4 ? a : -a, y = q === 2 ? b : -b, f = r.pick(THREE), g = r.pick(THREE); return f === g ? null : { q: `Say that ${m(`${f} t = ${N(ratio(f, x, y, c))}`)}, and t ends in the ${PART[q]} quadrant. What is the exact value of ${m(`${g} t`)}?`, v: { f, g, x, y, c, q }, ...exactly(N(ratio(g, x, y, c))) } }),
      steps: (v) => fromOne(v),
      slips: (v) => ratioSlips(fOf(v, 'g'), v.x, v.y, v.c),
    },
    {
      kind: 'from a point', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const [a, b, c] = neat(r, 17), k = r.pick([1, 1, 2]), x = a * k * r.pick([1, -1]), y = b * k * r.pick([1, -1]), g = r.pick(THREE); return x > 0 && y > 0 ? null : { q: `An angle’s last side goes from the origin through ${m(`(${N(x)}, ${N(y)})`)}. What is the exact value of its ${NAME[g]}?`, v: { g, x, y, c: c * k }, ...exactly(N(ratio(g, x, y, c * k))) } }),
      steps(v) { const g = fOf(v, 'g'); return [`The point is ${Math.abs(v.x)} to the ${v.x > 0 ? 'right' : 'left'} and ${Math.abs(v.y)} ${v.y > 0 ? 'up' : 'down'}.`, ...(g === 'tan' || g === 'cot' ? [] : [`Its distance from the origin: ${m(`√(${v.x * v.x} + ${v.y * v.y}) = √${v.c * v.c}`)}, which is ${v.c}. A distance is positive.`]), `The ${NAME[g]} is ${OVER[g]}: ${m(quotient(g, v.x, v.y, v.c))}`] },
      slips: (v) => ratioSlips(fOf(v, 'g'), v.x, v.y, v.c),
    },
    {
      kind: 'with a root', at: [0, 0, 6], told: true, apart: true,
      make: (r) => until(() => {
        const c = r.int(2, 9), k = r.int(1, c - 1), q = r.pick([2, 3, 4]), f = r.pick(['sin', 'cos'] as const), g = r.pick([swap(f), swap(f), 'tan'] as const), n = c * c - k * k
        if (frac(k, c).q !== BigInt(c) || outOf(n)[1] === 1) return null
        const up = q === 2 ? 1 : -1, right = q === 4 ? 1 : -1, mine = f === 'sin' ? up : right, rest = f === 'sin' ? right : up
        return { q: `Say that ${m(`${f} t = ${N(frac(mine * k, c))}`)}, and t ends in the ${PART[q]} quadrant. What is the exact value of ${m(`${g} t`)}?`, v: { f, g, k, c, q, mine, rest }, ...exactly(text(rooted(f, g, k * mine, c, rest))) }
      }),
      steps(v) { const f = fOf(v), g = fOf(v, 'g'), n = v.c * v.c - v.k * v.k, leg = text([frac(outOf(n)[0]), outOf(n)[1]]), o = swap(f); return [`Draw it with the distance out ${v.c}. Then ${f === 'sin' ? 'up' : 'across'} is ${m(N(v.mine * v.k))}.`, `The squares give the other one: ${m(`${v.c * v.c} − ${v.k * v.k} = ${n}`)}, so its size is ${m(leg === `√${n}` ? leg : `√${n} = ${leg}`)}.`, `In the ${PART[v.q]} quadrant, ${o === 'cos' ? 'across' : 'up'} is ${v.rest > 0 ? 'positive' : 'negative'}: ${m(`${v.rest > 0 ? '' : '−'}${leg}`)}.`, g === 'tan' ? `Tangent is up over across. With no root on the bottom, that’s ${m(text(rooted(f, g, v.mine * v.k, v.c, v.rest)))}` : `Put it over ${v.c}: ${m(text(rooted(f, g, v.mine * v.k, v.c, v.rest)))}`] },
      slips(v) { const f = fOf(v), g = fOf(v, 'g'), w = rooted(f, g, v.mine * v.k, v.c, v.rest), n = v.c * v.c - v.k * v.k; return [[text(minus(w)), `Check the sign in the ${PART[v.q]} quadrant.`], ...(g === 'tan' ? [[text(rooted(f, swap(f), v.mine * v.k, v.c, v.rest)), `That’s the ${NAME[swap(f)]}. Tangent is up over across.`] as Wrong] : [[N(frac(v.rest * (v.c - v.k), v.c)), 'It’s the squares that add up, not the sides.'] as Wrong, [N(frac(v.rest * n, v.c * v.c)), 'That’s the square. Take its root.'] as Wrong])] },
    },
    {
      kind: 'signs instead of a quadrant', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const [a, b, c] = neat(r), q = r.pick([2, 3, 4]), x = q === 4 ? a : -a, y = q === 2 ? b : -b, f = r.pick(THREE), s = r.pick(THREE), g = r.pick(THREE), d = q * 90 - 45; return f === s || f === g || [1, 2, 3, 4].filter((k) => sign(f, k * 90 - 45) === sign(f, d) && sign(s, k * 90 - 45) === sign(s, d)).length !== 1 ? null : { q: `Say that ${m(`${f} t = ${N(ratio(f, x, y, c))}`)}, and ${m(`${s} t ${sign(s, d) > 0 ? '>' : '<'} 0`)}. What is the exact value of ${m(`${g} t`)}?`, v: { f, s, g, x, y, c, q }, ...exactly(N(ratio(g, x, y, c))) } }),
      steps: (v) => { const f = fOf(v), s = fOf(v, 's'), d = v.q * 90 - 45; return [`${m(`${f} t`)} is ${sign(f, d) > 0 ? 'positive' : 'negative'} and ${m(`${s} t`)} is ${sign(s, d) > 0 ? 'positive' : 'negative'}. That only happens in the ${PART[v.q]} quadrant.`, ...fromOne(v)] },
      slips: (v) => ratioSlips(fOf(v, 'g'), v.x, v.y, v.c),
    },
    {
      kind: 'the only positive one', at: [0, 0, 4],
      make: (r) => until(() => { const pool = r.shuffle(THREE.flatMap((f) => [r.int(95, 175), r.int(185, 265), r.int(275, 355)].map((d) => ({ f, d })))), good = pool.find((x) => sign(x.f, x.d) > 0)!, bad = pool.filter((x) => sign(x.f, x.d) < 0).slice(0, 3); return new Set(bad.map((x) => quadrant(x.d))).size < 2 || new Set(bad.map((x) => x.f)).size < 2 ? null : { q: `Which one is positive: ${words(r.shuffle([good, ...bad]).map((x) => `${x.f} ${x.d}°`)).replace(' and ', ' or ')}?`, v: { f: good.f, d: good.d }, right: { text: `${good.f} ${good.d}°`, why: `Right. ${WHERE(good.f, good.d)}` }, wrong: texts(bad.map((x) => [`${x.f} ${x.d}°`, WHERE(x.f, x.d)] as const)) } }),
      steps: (v, p) => ['Find where each angle ends. Sine is positive in the top half, cosine in the right half, and tangent in quadrants 1 and 3.', `${WHERE(fOf(v), v.d)} So it’s ${choice(p)}`],
      same: (v) => ['only', word(v, 'f'), v.d],
    },
  ])
const WHERE = (f: Fn, d: number): string => `${d}° is in quadrant ${quadrant(d)}, where ${TELLS[quadrant(d)]}. So its ${NAME[f]} is ${sign(f, d) > 0 ? 'positive' : 'negative'}.`
/** "(−8)/17 = −8/17": one of the six, before and after it's put in lowest terms. */
function quotient(g: Fn, x: number, y: number, c: number): string {
  const [a, b] = { sin: [y, c], cos: [x, c], tan: [y, x], csc: [c, y], sec: [c, x], cot: [x, y] }[g], v = N(frac(a, b)), as = `${b < 0 ? `${N(a)}/(${N(b)})` : `${N(a)}/${b}`}`
  return as === v ? v : `${as} = ${v}`
}
/** Tangent, or the other of sine and cosine, from one that's k/c: its root's sign is `rest`. */
function rooted(f: Fn, g: Fn, k: number, c: number, rest: number): Exact {
  const [a, b] = outOf(c * c - k * k), leg: Exact = [frac(rest * a), b]
  if (g !== 'tan') return times(leg, whole(frac(1, c)))
  const over = (p: Exact, q: Exact): Exact => times(p, [frac(q[0].q, q[0].p * BigInt(q[1])), q[1]])
  return f === 'sin' ? over(whole(k), leg) : over(leg, whole(k))
}
/** From one ratio and a quadrant to another ratio. */
function fromOne(v: Vals): string[] {
  const f = fOf(v), g = fOf(v, 'g'), has = { sin: 'yr', cos: 'xr', tan: 'xy', csc: 'yr', sec: 'xr', cot: 'xy' }[f], [x, y, c] = [Math.abs(v.x), Math.abs(v.y), v.c]
  return [
    `${m(`${f} t`)} is ${OVER[f]}. So draw a right triangle ${has === 'yr' ? `${y} tall with longest side ${c}` : has === 'xr' ? `${x} wide with longest side ${c}` : `${x} wide and ${y} tall`}.`,
    has === 'xy' ? `Its longest side is ${m(`√(${x * x} + ${y * y}) = √${c * c}`)}, which is ${c}.` : `Its other side comes from ${m(`${c * c} − ${has === 'yr' ? y * y : x * x} = ${has === 'yr' ? x * x : y * y}`)}: it’s ${has === 'yr' ? x : y}.`,
    `In the ${PART[v.q]} quadrant, ${TELLS[v.q]}. So the ${NAME[g]}, ${OVER[g]}, is ${m(quotient(g, v.x, v.y, v.c))}`,
  ]
}

// ---------- 21.06 Inverse trig functions ----------

type Arc = 'arcsin' | 'arccos' | 'arctan'
const ARCS = ['arcsin', 'arccos', 'arctan'] as const
const of = (a: Arc): Fn => a.slice(3) as Fn
const RANGE: Readonly<Record<Arc, readonly [number, number]>> = { arcsin: [-90, 90], arccos: [0, 180], arctan: [-90, 90] }
/** Where its answers are. A tangent has no value at a quarter turn, so arctan never gets there. */
const from = (a: Arc, u: number | boolean): string => a === 'arctan' ? `between ${m(angle(-90, u))} and ${m(angle(90, u))}` : `from ${a === 'arccos' ? '0' : m(angle(-90, u))} to ${m(angle(RANGE[a][1], u))}`
const half = (a: Arc): string => `${Say(a)} answers ${a === 'arccos' ? 'in the top half, so up is positive' : 'in the right half, so across is positive'}.`
const OPEN: Readonly<Record<Arc, readonly number[]>> = { arcsin: [0, 30, 45, 60, 90], arccos: [0, 30, 45, 60, 90], arctan: [0, 30, 45, 60] }
const BACK: Readonly<Record<Arc, readonly number[]>> = { arcsin: [-30, -45, -60, -90], arccos: [120, 135, 150, 180], arctan: [-30, -45, -60] }
const asked = (u: number): string => (u ? ', in radians and in terms of π' : ', in degrees? Give just the number.')
const arcAsk = (a: Arc, deg: number, u: number) => ({ q: `What is ${m(`${a}(${said(of(a), deg)})`)}${asked(u)}${u ? '?' : ''}`, v: { a, deg, u }, ...(u ? inPi(rad(deg)) : { num: deg }) })
const out = (deg: number, u: number): string | number => (u ? rad(deg) : deg)
const arcSlips = (a: Arc, deg: number, u: number): Wrong[] => [
  ...(a !== 'arctan' && deg % 90 && deg !== 45 && deg !== 135 ? [[out(90 - deg, u), `That’s the angle with this ${a === 'arcsin' ? 'cosine' : 'sine'}. The question is about the ${NAME[of(a)]}.`] as Wrong] : a === 'arctan' && deg % 45 ? [[out(Math.sign(deg) * 90 - deg, u), 'There, across and up are the other way around.'] as Wrong] : []),
  ...(deg < 0 ? [[out(360 + deg, u), `That angle works too, but ${a} always answers ${from(a, u)}.`] as Wrong, [out(a === 'arctan' ? 180 + deg : 180 - deg, u), `That angle works too, but ${a} always answers ${from(a, u)}.`] as Wrong, [out(-deg, u), 'Check the sign.'] as Wrong] : deg > 90 ? [[out(180 - deg, u), 'That one has a positive cosine. This one is negative.'] as Wrong, [out(deg - 180, u), `Going below the x-axis isn’t in range: arccos always answers ${from('arccos', u)}.`] as Wrong] : [...(a === 'arctan' ? [[out(180 + deg, u), `That angle works too, but arctan always answers ${from(a, u)}.`] as Wrong] : []), [out(180 - deg, u), a === 'arccos' ? 'That one has a negative cosine.' : `${a === 'arcsin' ? 'That angle works too, but' : 'Check the sign, and'} ${a} always answers ${from(a, u)}.`] as Wrong]),
]
const S2106 = skill('ma.s21.06', 'Going from a sine, cosine or tangent back to the angle.',
  '`arcsin(1/2)` asks: which angle has a sine of 1/2? Many do, so one stretch is agreed on. Arcsine answers from −90° to 90°. Arctangent answers between those two, and never reaches them. Arccosine answers from 0° to 180°. On a calculator it’s the key with a small −1. That −1 means “go back”, not “1 over”.', [
    {
      kind: 'in degrees', at: [5, 0, 0],
      make(r) { const a = r.pick(ARCS); return arcAsk(a, r.pick(OPEN[a]), 0) },
      steps: (v) => arcSteps(v), slips: (v) => arcSlips(word(v, 'a') as Arc, v.deg, 0),
    },
    {
      kind: 'in terms of π', at: [5, 0, 0],
      make(r) { const a = r.pick(ARCS); return arcAsk(a, r.pick(OPEN[a]), 1) },
      steps: (v) => arcSteps(v), slips: (v) => arcSlips(word(v, 'a') as Arc, v.deg, 1),
    },
    {
      kind: 'is there one', at: [3, 0, 0],
      make: (r) => until(() => { const a = r.pick(ARCS), q = r.int(2, 9), p = signed(r, 1, 14, 0.3); return Math.abs(p) === q || frac(p, q).q !== BigInt(q) ? null : { q: `Is there an angle for ${m(`${a}(${N(frac(p, q))})`)}?`, v: { a, p, q }, yes: a === 'arctan' || Math.abs(p) < q } }),
      steps(v) { const a = word(v, 'a') as Arc, big = Math.abs(v.p) > v.q; return a === 'arctan' ? ['Tangent is up over across. Close to straight up, that gets as big as you like, and just past it, as far below 0 as you like.', 'So every number is some angle’s tangent: yes'] : [`It asks which angle has a ${NAME[of(a)]} of ${m(N(frac(v.p, v.q)))}.`, `On a circle with radius 1, nothing is more than 1 ${a === 'arcsin' ? 'up or down' : 'to either side'}. This number is ${big ? 'outside that: no' : 'inside that: yes'}`] },
    },
    {
      kind: 'below zero', at: [0, 5, 0],
      make(r) { const a = r.pick(ARCS); return arcAsk(a, r.pick(BACK[a]), flag(r.bool(0.6))) },
      steps: (v) => arcSteps(v), slips: (v) => arcSlips(word(v, 'a') as Arc, v.deg, v.u),
    },
    {
      kind: 'then another function', at: [0, 6, 0], told: true, apart: true,
      make: (r) => until(() => { const a = r.pick(ARCS), g = r.pick(THREE), s = r.bool(0.35) ? -1 : 1, [x, y, c] = neat(r, 25), [px, py] = a === 'arccos' ? [s * x, y] : [x, s * y]; return of(a) === g ? null : { q: `Say that ${m(`t = ${a}(${N(ratio(of(a), px, py, c))})`)}. What is the exact value of ${m(`${g} t`)}?`, v: { a, g, x: px, y: py, c }, ...exactly(N(ratio(g, px, py, c))) } }),
      steps(v) { const a = word(v, 'a') as Arc, g = fOf(v, 'g'), f = of(a), [x, y, c] = [Math.abs(v.x), Math.abs(v.y), v.c]; return [`So t is an angle, and its ${NAME[f]} is ${m(N(ratio(f, v.x, v.y, v.c)))}, and that’s ${OVER[f]}.`, f === 'tan' ? `So it’s ${x} across and ${y} ${v.y < 0 ? 'down' : 'up'}, and the distance out is ${m(`√(${x * x} + ${y * y}) = √${c * c}`)}, which is ${c}.` : `The other side comes from ${m(`${c * c} − ${f === 'sin' ? y * y : x * x} = ${f === 'sin' ? x * x : y * y}`)}: it’s ${f === 'sin' ? x : y}.`, half(a), `The ${NAME[g]} is ${OVER[g]}: ${m(quotient(g, v.x, v.y, v.c))}`] },
      slips: (v) => ratioSlips(fOf(v, 'g'), v.x, v.y, v.c),
    },
    {
      kind: 'there and back', at: [0, 0, 6], apart: true,
      make: (r) => until(() => { const a = r.pick(ARCS), f = of(a), deg = r.pick(SLANTED), [lo, hi] = RANGE[a], home = [deg, deg - 360, 180 - deg, deg - 180, 360 - deg, -180 - deg, 540 - deg].find((d) => d >= lo && d <= hi && (a !== 'arctan' || Math.abs(d) < 90) && said(f, d) === said(f, deg))!, u = flag(r.bool(0.6)); return home === deg ? null : { q: u ? `What is ${m(`${a} y`)}, where ${m(`y = ${at(f, deg, u)}`)}${asked(u)}?` : `What is ${m(`${a}(${at(f, deg, u)})`)}${asked(u)}`, v: { a, deg, home, u }, ...(u ? inPi(rad(home)) : { num: home }) } }),
      steps(v) { const a = word(v, 'a') as Arc, f = of(a); return [`Work from the inside: ${m(`${at(f, v.deg, v.u)} = ${said(f, v.deg)}`)}.`, `Now find the angle ${from(a, v.u)} with that ${NAME[f]}. It isn’t ${m(angle(v.deg, v.u))}, which is outside that stretch.`, `It’s ${v.u ? m(rad(v.home)) : N(v.home)}`] },
      slips: (v) => [[out(v.deg, v.u), `Going there and back only gets you home from inside the range. ${Say(word(v, 'a'))} answers ${from(word(v, 'a') as Arc, v.u)}.`], [out(-v.home, v.u), 'Check the sign.'], [out(near(v.deg), v.u), 'That’s the reference angle. Check the sign and the range.']],
    },
    {
      kind: 'with x inside', at: [0, 0, 5],
      make: (r) => until(() => { const a = r.pick(ARCS), g = r.pick(THREE), k = r.pick([1, 1, 2, 3, 4, 5, 6]); return g === of(a) || (a === 'arcsin' && g === 'tan') || (a === 'arccos' && g === 'tan') ? null : { q: `What expression in x is the same as ${m(`${g}(${a}(${k === 1 ? 'x' : `x/${k}`}))`)}, with no trig in it?`, v: { a, g, k }, text: withX(a, g, k), form: 'any', letters: 'x' } }),
      steps(v) { const a = word(v, 'a') as Arc, g = fOf(v, 'g'), f = of(a), r2 = `√(${v.k * v.k} ${f === 'tan' ? '+' : '−'} x^2)`; return [`Call the angle t. Its ${NAME[f]} is ${m(v.k === 1 ? 'x' : `x/${v.k}`)}. So draw a right triangle where ${f === 'tan' ? `up is x and across is ${v.k}` : `${f === 'sin' ? 'up' : 'across'} is x and the longest side is ${v.k}`}.`, `The third side is ${m(r2)}, from the squares.`, half(a), `The ${NAME[g]} is ${OVER[g]}: ${m(withX(a, g, v.k))}`] },
      slips(v) { const a = word(v, 'a') as Arc, g = fOf(v, 'g'), k = v.k; return a === 'arctan' ? [[g === 'sin' ? `${k}/√(${k * k} + x^2)` : `x/√(${k * k} + x^2)`, `That’s the ${NAME[swap(g)]}.`], [g === 'sin' ? `x/√(${k * k} − x^2)` : `${k}/√(${k * k} − x^2)`, 'The third side is the longest one here, so the squares add.']] : [[k === 1 ? 'x' : `x/${k}`, `That’s the ${NAME[of(a)]} again. Find the third side first.`], [`√(${k * k} + x^2)${k === 1 ? '' : `/${k}`}`, `The side ${k} is the longest, so take one square from the other.`], [k === 1 ? '1 − x' : `(${k} − x)/${k}`, 'A root of a difference isn’t the difference of the roots.'], ...(k > 1 ? [[`√(${k * k} − x^2)`, `That’s the side. Divide it by the longest one, ${k}.`] as Wrong] : [])] },
    },
  ])
function withX(a: Arc, g: Fn, k: number): string {
  if (a === 'arctan') return g === 'sin' ? `x/√(${k * k} + x^2)` : `${k}/√(${k * k} + x^2)`
  return k === 1 ? '√(1 − x^2)' : `√(${k * k} − x^2)/${k}`
}
function arcSteps(v: Vals): string[] {
  const a = word(v, 'a') as Arc, f = of(a), val = said(f, v.deg)
  return [`It asks: which angle ${from(a, v.u)} has a ${NAME[f]} of ${m(val)}?`, ...(v.deg < 0 || v.deg > 90 ? [`Without the minus, it would be ${m(angle(near(v.deg), v.u))}. ${a === 'arccos' ? 'A negative cosine is on the left, so go back from the half turn by that much.' : `A negative ${NAME[f]} is below the x-axis, and that’s the same angle the other way.`}`] : []), `${m(`${at(f, v.deg, v.u)} = ${val}`)}, so it’s ${v.u ? m(rad(v.deg)) : N(v.deg)}`]
}

export const CIRCLE_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.01': S2101, 'ma.s21.02': S2102, 'ma.s21.03': S2103, 'ma.s21.06': S2106 }
