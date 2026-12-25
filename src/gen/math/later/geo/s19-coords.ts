// Strand 19, second part: figures by their coordinates. Splitting a segment in
// a ratio, circles and parabolas as equations, and lengths and areas on a grid.

import {
  addOn, fneg, frac, gcd, grid, inField, isSquare, lopsided, m, N, neg, outOf, over, pt, RADICAL, showFrac, signed, SMALL_FIELD, skill, sum, surd, TRIPLES, until,
  type At, type Frac, type FullMaker, type R, type Vals, type Way, type Wrong,
} from './kit.ts'

const pair = (text: string) => ({ text, form: 'pair', letters: 'xy' }) as const
const big = (p: readonly number[], most = 12): boolean => p.every((c) => Math.abs(c) <= most)
/** "−3 + 5 = 2", unmarked. */
const plus = (a: number, b: number): string => `${N(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${N(a + b)}`
/** "5 − (−2) = 7", unmarked. */
const less = (a: number, b: number): string => `${N(a)} − ${neg(b)} = ${N(a - b)}`
const wrongPoints = (right: string, all: readonly Wrong[]): Wrong[] => all.filter(([p]) => p !== right)
const f = (n: number, d: number): string => showFrac(frac(n, d))

// ---------- 19.07 Splitting a segment ----------

/** The ends of a segment and the place p parts out of n of the way along, all on whole numbers. */
function split(r: R, p: number, n: number, most = 12): { ax: number; ay: number; bx: number; by: number; p: number; n: number } {
  return until(() => {
    const u = signed(r, 0, 4), v = signed(r, 0, 4), ax = signed(r, 0, 9), ay = signed(r, 0, 9), bx = ax + u * n, by = ay + v * n
    return (u || v) && Math.abs(u) !== Math.abs(v) && big([bx, by], most) ? { ax, ay, bx, by, p, n } : null
  })
}
const along = (v: Vals): At => [v.ax + ((v.bx - v.ax) * v.p) / v.n + 0, v.ay + ((v.by - v.ay) * v.p) / v.n + 0]
/** The working from A, once it's known what part of the way it is. */
const partSteps = (v: Vals, name = 'The point'): string[] => {
  const dx = v.bx - v.ax, dy = v.by - v.ay, x = (dx * v.p) / v.n, y = (dy * v.p) / v.n
  return [
    `From A to B, x changes by ${m(less(v.bx, v.ax))} and y by ${m(less(v.by, v.ay))}.`,
    `Take ${m(f(v.p, v.n))} of each: ${m(`${f(v.p, v.n)} × ${neg(dx)} = ${N(x)}`)} and ${m(`${f(v.p, v.n)} × ${neg(dy)} = ${N(y)}`)}.`,
    `Add those to A: ${addOn(v.ax, x)} and ${addOn(v.ay, y)}.`,
    `${name} is ${m(pt(...along(v)))}.`,
  ]
}
const partSlips = (v: Vals): Wrong[] => {
  const from = (p: number, n: number): string => pt(frac(v.ax * n + (v.bx - v.ax) * p, n), frac(v.ay * n + (v.by - v.ay) * p, n)), dx = v.bx - v.ax, dy = v.by - v.ay
  return wrongPoints(from(v.p, v.n), [[from(v.n - v.p, v.n), 'That measures from B. Start at A.'], [pt(frac(dx * v.p, v.n), frac(dy * v.p, v.n)), 'That’s how far to go from A. Add it to A.'], [from(1, 2), 'That’s the midpoint, halfway along.'], ...(v.n - v.p !== v.p ? [[from(v.p, v.n - v.p), `The whole segment is ${v.n} equal parts, not ${v.n - v.p}.`] as Wrong] : [])])
}
const S1907 = skill('ma.s19.07',
  'Finding the point that splits a segment in a given ratio.',
  'To go part of the way from A to B, find how far x and y change over the whole segment, take that part of each, and add them to A. A ratio of 2 to 3 means 5 equal parts, with 2 of them before the point and 3 after. So the point is 2/5 of the way from A to B.',
  [
    {
      kind: 'part', at: [6, 0, 0],
      make(r) { const [p, n] = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]] as const), v = split(r, p, n); return { q: `A is ${m(pt(v.ax, v.ay))} and B is ${m(pt(v.bx, v.by))}. What point is ${m(f(p, n))} of the way from A to B?`, v, ...pair(pt(...along(v))) } },
      steps: (v) => partSteps(v), slips: partSlips,
    },
    {
      kind: 'mark', at: [4, 0, 0], tight: true,
      make(r) { const [p, n] = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]] as const), v = until(() => { const u = split(r, p, n, 6); return inField([[u.ax, u.ay], [u.bx, u.by]]) ? u : null }); return { q: `Mark the point ${m(f(p, n))} of the way from A to B.`, v, fig: grid({ points: [{ x: v.ax, y: v.ay, name: 'A' }, { x: v.bx, y: v.by, name: 'B' }] }), spot: along(v) } },
      steps: (v) => partSteps(v),
      slips: (v) => { const back = along({ ...v, p: v.n - v.p }), here = along(v); return back[0] === here[0] && back[1] === here[1] ? [] : [[back, 'That measures from B. Start at A.']] },
    },
    {
      kind: 'ratio', at: [0, 1, 0],
      make(r) { const [a, b] = until(() => { const k = [r.int(1, 5), r.int(1, 5)]; return k[0] !== k[1] && gcd(k[0], k[1]) === 1 && k[0] + k[1] <= 7 ? k : null }), v = split(r, a, a + b, 15); return { q: `A is ${m(pt(v.ax, v.ay))} and B is ${m(pt(v.bx, v.by))}. P is on AB, and AP to PB is ${a} to ${b}. What point is P?`, v, ...pair(pt(...along(v))) } },
      steps: (v) => [`${v.p} part${v.p === 1 ? '' : 's'} before P and ${v.n - v.p} after make ${v.n} parts in all. So P is ${m(f(v.p, v.n))} of the way from A to B.`, ...partSteps(v, 'P')],
      slips: partSlips,
    },
    {
      kind: 'far end', at: [0, 0, 5],
      make(r) { const [a, b] = until(() => { const k = [r.int(2, 5), r.int(2, 5)]; return gcd(k[0], k[1]) === 1 && k[0] + k[1] <= 7 ? k : null }), v = split(r, a, a + b, 15), [x, y] = along(v); return { q: `P is on AB, and AP to PB is ${a} to ${b}. A is ${m(pt(v.ax, v.ay))} and P is ${m(pt(x, y))}. What point is B?`, v, ...pair(pt(v.bx, v.by)) } },
      steps(v) { const [x, y] = along(v), a = v.p, b = v.n - v.p, dx = x - v.ax, dy = y - v.ay; return [`From A to P, x changes by ${m(less(x, v.ax))} and y by ${m(less(y, v.ay))}.`, `A to P is ${a} parts, so divide by ${a} to get one part: ${m(`${N(dx)}/${a} = ${N(dx / a)}`)} and ${m(`${N(dy)}/${a} = ${N(dy / a)}`)}.`, `Then P to B is ${b} of those: ${m(`${b} × ${neg(dx / a)} = ${N((b * dx) / a)}`)} and ${m(`${b} × ${neg(dy / a)} = ${N((b * dy) / a)}`)}.`, `Add them to P: ${addOn(x, (b * dx) / a)} and ${addOn(y, (b * dy) / a)}.`, `B is ${m(pt(v.bx, v.by))}.`] },
      slips(v) { const [x, y] = along(v), dx = x - v.ax, dy = y - v.ay; return wrongPoints(pt(v.bx, v.by), [[pt(x + dx, y + dy), 'That goes the same distance again. PB is a different number of parts.'], [pt(v.ax - ((v.bx - v.ax) * v.p) / v.n, v.ay - ((v.by - v.ay) * v.p) / v.n), 'That goes away from P. B is on the other side of P from A.'], [pt(frac(v.ax * v.n + dx * v.p, v.n), frac(v.ay * v.n + dy * v.p, v.n)), 'That splits AP. P is already between A and B, so B is farther on.'], [pt(v.ax + (dx * (v.n - v.p)) / v.p, v.ay + (dy * (v.n - v.p)) / v.p), 'That takes PB’s step from A. Take it from P.']]) },
    },
    {
      kind: 'which part', at: [0, 0, 5],
      make(r) { const n = r.int(3, 7), p = until(() => { const k = r.int(1, n - 1); return gcd(k, n) === 1 ? k : null }), v = split(r, p, n, 15), [x, y] = along(v); return { q: `A ${m(pt(v.ax, v.ay))}, P ${m(pt(x, y))} and B ${m(pt(v.bx, v.by))} lie on a line. What fraction of AB is AP, in lowest terms?`, v, frac: frac(p, n) } },
      steps(v) { const [x, y] = along(v), flat = v.ax === v.bx, [a, b, c, w] = flat ? [v.ay, v.by, y, 'y'] : [v.ax, v.bx, x, 'x']; return [`Look at one coordinate that changes. From A to B, ${w} changes by ${m(less(b, a))}.`, `From A to P, it changes by ${m(less(c, a))}.`, `Put the part over the whole: ${over(Math.abs(c - a), Math.abs(b - a))}`] },
      slips: (v): Wrong[] => [[frac(v.n - v.p, v.n), 'That’s measured from B. Start at A.'], ...(v.p !== v.n - v.p ? [[frac(v.p, v.n - v.p), 'That’s AP over PB. Put AP over all of AB.'] as Wrong] : []), [frac(v.n, v.p), 'That’s upside down. The part goes over the whole.']],
    },
  ])

// ---------- 19.08 Circles as equations ----------

/** "(x − 3)^2": x alone when there's nothing to take away. */
const sq = (v: string, h: number): string => (h ? `(${sum([[1, v], [-h, '']])})^2` : `${v}^2`)
const ringIs = (h: number, k: number, n: number): string => `${sq('x', h)} + ${sq('y', k)} = ${n}`
const RING = 'as (x − h)² + (y − k)² = r²'
const NEAR = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144]
const center = (r: R, least = 0): At => until((): At | null => { const c: At = [signed(r, least, 9), signed(r, least, 9)]; return (c[0] || c[1]) && Math.abs(c[0]) !== Math.abs(c[1]) ? c : null })
const signNote = 'Check the signs. The equation takes the center away, so x + 3 means the center’s x is −3.'
/** The equation spread out: x² + y² + Dx + Ey = F. */
const spread = (h: number, k: number, n: number): string => `${sum([[1, 'x^2'], [1, 'y^2'], [-2 * h, 'x'], [-2 * k, 'y']])} = ${N(n - h * h - k * k)}`
const squared = (v: Vals): string[] => {
  const one = (l: string, h: number) => `Half of ${N(-2 * h)} is ${N(-h)}, and ${m(`${neg(-h)}^2 = ${h * h}`)}. So ${m(`${sum([[1, `${l}^2`], [-2 * h, l], [h * h, '']])} = ${sq(l, h)}`)}.`
  return [
    `Make a square with the x’s. ${one('x', v.h)}`,
    `Do the same with the y’s. ${one('y', v.k)}`,
    `Add both squares to the right side too: ${m(`${N(v.n - v.h * v.h - v.k * v.k)} + ${v.h * v.h} + ${v.k * v.k} = ${v.n}`)}. Now it’s ${m(ringIs(v.h, v.k, v.n))}.`,
  ]
}
/** A circle's equation spread out, with a plus in one group and a minus in the other, to be put back together for its center or its radius. */
function rearrange(kind: string, ask: boolean): Way {
  return {
    kind, at: [0, 0, 3],
    make(r) { const [h, k] = until(() => { const c = center(r, 1); return big(c, 7) && c[0] * c[1] < 0 ? c : null }), n = r.pick(NEAR); return { q: ask ? `What point is the center of the circle ${m(spread(h, k, n))}?` : `What is the radius of the circle ${m(spread(h, k, n))}?`, v: { h, k, n }, ...(ask ? pair(pt(h, k)) : { num: Math.sqrt(n) }) } },
    steps: (v) => [...squared(v), ask ? `That takes away ${N(v.h)} from x and ${N(v.k)} from y, so the center is ${m(pt(v.h, v.k))}.` : `The right side is the radius squared, so take its square root: ${m(`√${v.n} = ${Math.sqrt(v.n)}`)}`],
    slips: (v): Wrong[] => { const c = v.n - v.h * v.h - v.k * v.k; return ask ? wrongPoints(pt(v.h, v.k), [[pt(-v.h, -v.k), signNote], [pt(-2 * v.h, -2 * v.k), 'Those are the numbers in front of x and y. Halve them and change their signs.'], [pt(2 * v.h, 2 * v.k), 'Halve those.']]) : [[v.n, 'That’s the radius squared. Take its square root.'], ...(c > 0 && isSquare(c) ? [[Math.sqrt(c), 'Complete the squares first. The right side changes when you do.'] as Wrong] : [])] },
  }
}
/** A triangle's legs and the distance they make, for points a whole distance apart. */
const reachOf = (r: R, most = 15): [number, number, number] => { const [a, b, c] = until(() => { const t = r.pick(TRIPLES); return t[2] <= most ? t : null }); return r.bool() ? [a, b, c] : [b, a, c] }
const S1908 = skill('ma.s19.08',
  'Reading, writing and rearranging the equation of a circle.',
  'Every point on a circle is the same distance from its center. With center (h, k) and radius r, that gives (x − h)² + (y − k)² = r². So (x − 3)² + (y + 2)² = 25 has center (3, −2) and radius 5. When it’s multiplied out, complete a square for x and one for y to bring that form back.',
  [
    {
      kind: 'center', at: [5, 0, 0],
      make(r) { const [h, k] = center(r), n = r.pick(NEAR); return { q: `What point is the center of the circle ${m(ringIs(h, k, n))}?`, v: { h, k, n }, ...pair(pt(h, k)) } },
      steps: (v) => [`Match it to ${m('(x − h)^2 + (y − k)^2 = r^2')}. The center is ${m('(h, k)')}.`, ...([['x', v.h], ['y', v.k]] as const).map(([l, c]) => (c > 0 ? `${m(`${l} − ${c}`)} takes away ${c}, so that number is ${c}.` : c ? `${m(`${l} + ${-c}`)} is ${m(`${l} − ${neg(c)}`)}, so that number is ${N(c)}.` : `${m(`${l}^2`)} alone is ${m(`(${l} − 0)^2`)}, so that number is 0.`)), `The center is ${m(pt(v.h, v.k))}.`],
      slips: (v) => wrongPoints(pt(v.h, v.k), [[pt(-v.h, -v.k), signNote], [pt(-v.h, v.k), signNote], [pt(v.h, -v.k), signNote], [pt(v.k, v.h), 'Those are in the wrong order. The x goes first.']]),
    },
    {
      kind: 'radius', at: [4, 0, 0],
      make(r) { const [h, k] = center(r), n = r.pick(NEAR); return { q: `What is the radius of the circle ${m(ringIs(h, k, n))}?`, v: { h, k, n }, num: Math.sqrt(n) } },
      steps: (v) => [`The right side is the radius squared: ${m(`r^2 = ${v.n}`)}.`, `Take the square root: ${m(`√${v.n} = ${Math.sqrt(v.n)}`)}`],
      slips: (v) => [[v.n, 'That’s the radius squared. Take its square root.'], [2 * Math.sqrt(v.n), 'That’s the diameter, all the way across.'], [frac(v.n, 2), 'That halves it. The right side is the radius squared, so take the square root.']],
    },
    {
      kind: 'write', at: [0, 5, 0],
      make(r) { const [h, k] = until(() => { const c = center(r, 1); return c[0] < 0 || c[1] < 0 ? c : null }), n = r.int(2, 12); return { q: `A circle has center ${m(pt(h, k))} and radius ${n}. Write its equation ${RING}.`, v: { h, k, n }, text: ringIs(h, k, n * n), form: 'circle', letters: 'xy' } },
      steps: (v) => [`Take the center away from x and y: ${m(sq('x', v.h))} and ${m(sq('y', v.k))}. Taking away a negative number turns into adding: ${v.h < 0 ? m(`x − ${neg(v.h)} = x + ${-v.h}`) : m(`y − ${neg(v.k)} = y + ${-v.k}`)}.`, `The right side is the radius squared: ${m(`${v.n}^2 = ${v.n * v.n}`)}.`, `So it’s ${m(ringIs(v.h, v.k, v.n * v.n))}.`],
      slips: (v) => ringSlips(v.h, v.k, v.n),
    },
    {
      kind: 'through', at: [0, 4, 0],
      make(r) { const [h, k] = center(r), [a, b, c] = reachOf(r), x = h + a * (r.bool() ? 1 : -1), y = k + b * (r.bool() ? 1 : -1); return { q: `A circle has center ${m(pt(h, k))} and goes through ${m(pt(x, y))}. What is its radius?`, v: { h, k, x, y, n: c }, num: c } },
      steps(v) { const a = Math.abs(v.x - v.h), b = Math.abs(v.y - v.k); return ['The radius is the distance from the center to any point on the circle.', `Across, it’s ${a}. Up or down, it’s ${b}.`, `Those are the legs of a right triangle: ${m(`${a}^2 + ${b}^2 = ${a * a + b * b}`)}.`, `Take the square root: ${m(`√${v.n * v.n} = ${v.n}`)}`] },
      slips: (v) => [[v.n * v.n, 'That’s the radius squared. Take its square root.'], [Math.abs(v.x - v.h) + Math.abs(v.y - v.k), 'That goes across and then up. The radius goes straight there.'], [2 * v.n, 'That’s the diameter.']],
    },
    rearrange('rearrange', true), rearrange('rearrange for the radius', false),
    {
      kind: 'from a diameter', at: [0, 0, 4],
      make(r) { const [h, k] = until(() => { const c = center(r); return big(c, 6) ? c : null }), [a, b, c] = reachOf(r, 13), up = r.bool() ? 1 : -1; return { q: `A circle’s diameter goes from ${m(pt(h - a, k - b * up))} to ${m(pt(h + a, k + b * up))}. Write its equation ${RING}.`, v: { h, k, a, b: b * up, n: c }, text: ringIs(h, k, c * c), form: 'circle', letters: 'xy' } },
      steps: (v) => [`The center is halfway between the ends: ${m(pt(v.h, v.k))}.`, `From the center to an end is ${v.a} across and ${Math.abs(v.b)} up or down.`, `So the radius squared is ${m(`${v.a}^2 + ${Math.abs(v.b)}^2 = ${v.n * v.n}`)}.`, `The equation is ${m(ringIs(v.h, v.k, v.n * v.n))}.`],
      slips: (v) => [[ringIs(v.h, v.k, 4 * v.n * v.n), 'That uses the whole diameter. The radius is half of it.'], ...ringSlips(v.h, v.k, v.n)],
    },
  ])
function ringSlips(h: number, k: number, n: number): Wrong[] {
  return [[ringIs(-h, -k, n * n), 'Check the signs. The center is taken away, so −3 in the center gives x + 3.'], ...(h && k ? [[ringIs(-h, k, n * n), 'Check the sign with x. The center is taken away.'], [ringIs(h, -k, n * n), 'Check the sign with y. The center is taken away.']] as Wrong[] : []), ...(n > 1 ? [[ringIs(h, k, n), 'The left side is right. The right side is the radius squared.']] as Wrong[] : []), ...(n > 2 ? [[ringIs(h, k, 2 * n), 'That doubles the radius. Square it: multiply it by itself.']] as Wrong[] : [])]
}

// ---------- 19.09 Parabolas from a focus ----------

/** y = (1/(4p))(x − h)² + k, the way it's written. */
const bowl = (h: number, k: number, p: Frac): string => { const c = frac(p.q, 4n * p.p), size = { p: c.p < 0n ? -c.p : c.p, q: c.q }, one = size.p === 1n && size.q === 1n; return `y = ${c.p < 0n ? '−' : ''}${one ? '' : c.q === 1n ? N(size) : `(${N(size)})`}${sq('x', h)}${k ? ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}` : ''}` }
const P = (v: Vals): Frac => frac(v.p, v.q ?? 1)
const upBy = (k: number, p: Frac): Frac => frac(BigInt(k) * p.q + p.p, p.q)
const flatLine = (y: number | Frac): string => `y = ${N(y)}`
const focusOf = (v: Vals): string => pt(v.h, upBy(v.k, P(v)))
/** From the number in front of the square to how far the focus is from the vertex. */
const readBack = (v: Vals): string[] => { const p = P(v), c = frac(p.q, 4n * p.p), size = p.p < 0n ? fneg(p) : p; return [`The vertex is ${m(pt(v.h, v.k))}.`, `The number in front of the square is ${m(N(c))}. It’s ${m('1/(4p)')}, with 4p all on the bottom, where p is how far the focus is above the vertex.`, `So ${m(`4p = ${N(frac(4n * p.p, p.q))}`)}, and ${m(`p = ${N(p)}`)}. The focus is ${N(size)} ${v.p < 0 ? 'below' : 'above'} the vertex.`] }
const writeIt = (v: Vals): string[] => { const p = P(v), d = frac(4n * p.p, p.q); return [`The vertex is halfway between the focus and the directrix: ${m(pt(v.h, v.k))}.`, `The focus is ${N(v.p < 0 ? -v.p : v.p)} ${v.p < 0 ? 'below' : 'above'} it, so ${m(`p = ${N(p)}`)}.`, `The number in front of the square is ${m('1/(4p)')}: ${m(`1/${neg(d)}${v.p < 0 ? ` = ${N(frac(1n, 1n * d.p))}` : ''}`)}.`, `So it’s ${m(bowl(v.h, v.k, p))}.`] }
const bowlSlips = (v: Vals): Wrong[] => [[bowl(v.h, v.k, frac(-v.p, v.q ?? 1)), 'It opens toward the focus. Check the sign in front.'], [bowl(v.h, v.k, frac(v.p, 4)), 'Put 4 times p under the 1.'], ...(Math.abs(v.p) > 1 ? [[bowl(v.h, v.k, frac(2 * v.p)), 'That uses the whole way from the focus to the directrix. The vertex is halfway, so p is half of it.'] as Wrong] : []), ...(v.h ? [[bowl(-v.h, v.k, P(v)), 'Check the sign with x. The vertex’s x is taken away.'] as Wrong] : [])]
const foot = (r: R, on = 7, far = 5): { h: number; k: number; p: number } => ({ h: signed(r, 0, on), k: signed(r, 0, on), p: signed(r, 1, far, 0.4) })
const S1909 = skill('ma.s19.09',
  'Working with a parabola as the points equally far from a point and a line.',
  'Every point on a parabola is as far from one point, the focus, as from one line, the directrix. The vertex is halfway between them. If the focus is p above the vertex, the directrix is p below it, and the equation is y = (1/(4p))(x − h)² + k, with the vertex at (h, k). When the focus is below, p is negative.',
  [
    {
      kind: 'same distance', at: [3, 0, 0],
      make(r) { const [d, x, y] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), signed(r, 0, 12)]; return Math.abs(v[2] - v[0]) >= 2 && Math.abs(v[2] - v[0]) <= 15 && Math.abs(v[1]) !== Math.abs(v[2] - v[0]) ? v : null }); return { q: `A parabola with directrix ${m(flatLine(d))} goes through ${m(pt(x, y))}. How far is that point from the focus?`, v: { d, x, y }, num: Math.abs(y - d) } },
      steps: (v) => ['Every point on a parabola is as far from the focus as from the directrix.', `The directrix is flat, so go straight up or down to it, from ${N(v.y)} to ${N(v.d)}.`, `That’s ${m(less(Math.max(v.y, v.d), Math.min(v.y, v.d)))}`],
      slips: (v) => [[Math.abs(v.y + v.d), 'Check the signs. Count from one height to the other.'], [Math.abs(v.x - v.d), 'That uses the x. The directrix is flat, so the distance is up or down.'], [Math.abs(v.y), 'That’s the distance to the x-axis. Measure to the directrix.']],
    },
    {
      kind: 'vertex', at: [4, 0, 0],
      make(r) { const v = foot(r); return { q: `A parabola has focus ${m(pt(v.h, v.k + v.p))} and directrix ${m(flatLine(v.k - v.p))}. What point is its vertex?`, v, ...pair(pt(v.h, v.k)) } },
      steps: (v) => [`The vertex is halfway between them, straight ${v.p > 0 ? 'below' : 'above'} the focus. So its x is ${N(v.h)}.`, `Its y is halfway from ${N(v.k + v.p)} to ${N(v.k - v.p)}: ${m(`(${N(v.k + v.p)} + ${neg(v.k - v.p)})/2 = ${N(v.k)}`)}.`, `The vertex is ${m(pt(v.h, v.k))}.`],
      slips: (v) => wrongPoints(pt(v.h, v.k), [[pt(v.h, v.k - v.p), 'That’s on the directrix. The vertex is halfway to it.'], [pt(v.h, 2 * v.p), 'That’s the distance between them. Find the middle.'], [pt(v.h, v.p), 'That’s how far the vertex is from each. Count that far from the focus.'], [pt(v.k, v.h), 'Those are in the wrong order. The x goes first.']]),
    },
    {
      kind: 'directrix', at: [4, 0, 0],
      make(r) { const v = foot(r); return { q: `A parabola has vertex ${m(pt(v.h, v.k))} and focus ${m(pt(v.h, v.k + v.p))}. What is the equation of its directrix?`, v, text: flatLine(v.k - v.p), form: 'line', letters: 'xy' } },
      steps: (v) => [`The focus is ${Math.abs(v.p)} ${v.p > 0 ? 'above' : 'below'} the vertex.`, `The directrix is just as far on the other side: ${m(plus(v.k, -v.p))}.`, `It’s flat, so it’s ${m(flatLine(v.k - v.p))}.`],
      slips: (v): Wrong[] => [[flatLine(v.k + v.p), 'That line goes through the focus. The directrix is on the other side of the vertex.'], [`x = ${N(v.k - v.p)}`, 'The number is right, but that line is upright. On a flat line, every point has the same y, so its equation starts with y.'], ...(v.k ? [[flatLine(-v.p), 'Count from the vertex, not from 0.'] as Wrong] : [])].filter(([t]) => t !== flatLine(v.k - v.p)) as Wrong[],
    },
    readFocus('read', 1), readFocus('read below', -1),
    {
      kind: 'write', at: [0, 5, 0],
      make(r) { const p = signed(r, 1, 8), h = 0, k = r.bool(0.45) ? 0 : signed(r, 1, 9); return { q: `A parabola has focus ${m(pt(h, k + p))} and directrix ${m(flatLine(k - p))}. What is its equation?`, v: { h, k, p }, text: bowl(h, k, frac(p)), form: 'curve', letters: 'xy' } },
      steps: writeIt, slips: bowlSlips,
    },
    readAny('read any', 1), readAny('read any below', -1),
    {
      kind: 'write any', at: [0, 0, 5],
      make(r) { const v = until(() => { const x = foot(r, 6, 4); return x.h ? x : null }); return { q: `A parabola has focus ${m(pt(v.h, v.k + v.p))} and directrix ${m(flatLine(v.k - v.p))}. What is its equation?`, v, text: bowl(v.h, v.k, frac(v.p)), form: 'curve', letters: 'xy' } },
      steps: writeIt, slips: bowlSlips,
    },
  ])

/** A parabola on the y-axis that opens up (1) or down (−1), and where its focus is. */
function readFocus(kind: string, side: 1 | -1): Way {
  return {
    kind, at: [0, 3, 0],
    make(r) { const p = side * r.int(1, 9), h = 0, k = signed(r, 0, 9); return { q: `What point is the focus of the parabola ${m(bowl(h, k, frac(p)))}?`, v: { h, k, p }, ...pair(focusOf({ h, k, p })) } },
    steps: (v) => [...readBack(v), `Go ${v.p < 0 ? 'down' : 'up'} that far: the focus is ${m(focusOf(v))}.`],
    slips: (v) => wrongPoints(focusOf(v), [[pt(v.h, v.k + 4 * v.p), 'That’s 4 times p. Divide by 4 to get p.'], [pt(v.h, v.k - v.p), 'That’s on the directrix. The focus is on the side it opens toward.'], [pt(v.h, v.p), 'Count from the vertex, not from 0.'], [pt(v.h, v.k), 'That’s the vertex. The focus is p away from it.']]),
  }
}
/** The same for one anywhere, and its focus or its directrix. */
function readAny(kind: string, side: 1 | -1): Way {
  return {
    kind, at: [0, 0, 3],
    make(r) { const h = signed(r, 1, 9), k = signed(r, 0, 9), [a0, b] = r.bool(0.35) ? r.pick([[1, 4], [1, 2], [1, 8], [3, 2]] as const) : [r.int(1, 6), 1], a = side * a0, v = { h, k, p: a, q: b }, ask = r.bool(0.6); return ask ? { q: `What point is the focus of the parabola ${m(bowl(h, k, P(v)))}?`, v: { ...v, ask: 1 }, ...pair(focusOf(v)) } : { q: `What is the equation of the directrix of the parabola ${m(bowl(h, k, P(v)))}?`, v: { ...v, ask: 0 }, text: flatLine(upBy(k, frac(-a, b))), form: 'line', letters: 'xy' } },
    steps: (v) => [...readBack(v), v.ask ? `Go ${v.p < 0 ? 'down' : 'up'} that far: the focus is ${m(focusOf(v))}.` : `The directrix is as far the other way from the vertex: ${m(flatLine(upBy(v.k, frac(-v.p, v.q))))}.`],
    slips: (v): Wrong[] => { const p = P(v), back = frac(-v.p, v.q); return v.ask ? wrongPoints(focusOf(v), [[pt(v.h, upBy(v.k, back)), 'That’s on the directrix. The focus is on the side it opens toward.'], [pt(-v.h, upBy(v.k, p)), 'Check the sign with x. The equation takes the vertex’s x away.'], [pt(v.h, upBy(v.k, frac(4n * p.p, p.q))), 'That’s 4 times p. Divide by 4 to get p.'], [pt(v.h, v.k), 'That’s the vertex. The focus is p away from it.']]) : [[flatLine(upBy(v.k, p)), 'That goes through the focus. The directrix is on the other side of the vertex.'], [flatLine(v.k), 'That goes through the vertex. The directrix is p away from it.']] },
  }
}

// ---------- 19.10 Perimeter and area on a grid ----------

const twice = (ps: readonly At[]): number => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p[0] * q[1] - q[0] * p[1] }, 0))
/** The box around a triangle, and the right triangles between them: the sides of each. */
function boxed(ps: readonly At[]): { w: number; h: number; cut: [number, number][]; rest: number } {
  const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys)
  const cut = ps.map((p, i): [number, number] => { const q = ps[(i + 1) % 3]; return [Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])] }).filter(([a, b]) => a && b)
  return { w, h, cut, rest: w * h - twice(ps) / 2 - cut.reduce((s, [a, b]) => s + (a * b) / 2, 0) }
}
const halves = (n: number): Frac => frac(n, 2)
const cornersOf = (v: Vals): At[] => [[v.ax, v.ay], [v.bx, v.by], [v.cx, v.cy]]
/** "(1, 2), (3, 4) and (5, 6)", marked. */
function corners(ps: readonly At[]): string { const all = ps.map((p) => m(pt(...p))); return `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` }
const flatV = (ps: readonly At[]) => ({ ax: ps[0][0], ay: ps[0][1], bx: ps[1][0], by: ps[1][1], cx: ps[2][0], cy: ps[2][1] })
const S1910 = skill('ma.s19.10',
  'Finding the distance around a shape, or its area, from its corners.',
  'For a side that runs flat or upright, count the squares or subtract. For a slanted one, go across and up, and use a² + b² = c². A triangle with a flat side has area half of that side times the height above it. When every side slants, put a box around it and take away the right triangles in the corners.',
  [
    {
      kind: 'box', at: [5, 0, 0],
      make(r) { const [x, y, w, h] = until(() => { const v = [signed(r, 0, 9), signed(r, 0, 9), r.int(2, 14), r.int(2, 14)]; return v[2] !== v[3] && v[0] + v[2] <= 12 && v[1] + v[3] <= 12 && (v[0] < 0 || v[1] < 0) ? v : null }), area = r.bool(), ps: At[] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; return { q: `A rectangle’s corners are ${corners(ps)}. What is its ${area ? 'area' : 'perimeter'}?`, v: { x, y, w, h, area: Number(area) }, num: area ? w * h : 2 * (w + h) } },
      same: (v) => ['box', ...[v.w, v.h].sort((a, b) => a - b), v.area],
      steps: (v) => [`Along the bottom, x goes from ${N(v.x)} to ${N(v.x + v.w)}: ${m(less(v.x + v.w, v.x))}.`, `Up the side, y goes from ${N(v.y)} to ${N(v.y + v.h)}: ${m(less(v.y + v.h, v.y))}.`, v.area ? `Multiply for the area: ${m(`${v.w} × ${v.h} = ${v.w * v.h}`)}` : `Add all four sides: ${m(`2(${v.w} + ${v.h}) = ${2 * (v.w + v.h)}`)}`],
      slips: (v) => [[v.area ? 2 * (v.w + v.h) : v.w * v.h, v.area ? 'That’s the perimeter, the distance around. Multiply for the area.' : 'That’s the area. Add the sides for the perimeter.'], [v.area ? frac(v.w * v.h, 2) : v.w + v.h, v.area ? 'That’s half of it. Halving is for triangles.' : 'That’s two of the sides. Go all the way around.']],
    },
    {
      kind: 'right triangle', at: [5, 0, 0],
      make(r) { const [w, h] = until(() => { const v = [r.int(2, 9), r.int(2, 9)]; return v[0] !== v[1] && (v[0] * v[1]) % 2 === 0 ? v : null }), ps = until(() => { const x = r.int(-6, 6), y = r.int(-6, 6), t: At[] = [[x, y], [x + w * (r.bool() ? 1 : -1), y], [x, y + h * (r.bool() ? 1 : -1)]]; return inField(t) ? t : null }); return { q: 'Each square is 1 unit wide. What is the triangle’s area, in square units?', v: { w, h }, fig: grid({ shapes: [{ at: ps }] }), num: halves(w * h) } },
      same: (v) => ['area', ...[v.w, v.h].sort((a, b) => a - b)],
      steps: (v) => [`Its flat side is ${v.w} squares long, and it’s ${v.h} squares high.`, `A triangle is half of the box that fits around it: ${m(`1/2 × ${v.w} × ${v.h} = ${N(halves(v.w * v.h))}`)}`],
      slips: (v) => [[v.w * v.h, 'That’s the whole box. A triangle is half of it.'], [halves(v.w + v.h), 'Multiply the two sides, then halve.'], [v.w + v.h, 'That adds two sides. For area, multiply them and halve.']],
    },
    {
      kind: 'flat side', at: [0, 5, 0],
      make(r) { const [ps, w, h] = until((): [At[], number, number] | null => { const x = signed(r, 0, 9), y = signed(r, 0, 9), w = r.int(3, 14), h = signed(r, 2, 12), d = r.int(-4, w + 4), up = r.bool(), t: At[] = [[x, y], [x + w, y], [x + d, y + h]], s = up ? t.map(([a, b]): At => [b, a]) : t; return d && d !== w && w !== Math.abs(h) && (w * h) % 2 === 0 && s.every((p) => big(p)) ? [s, w, Math.abs(h)] : null }); return { q: `What is the area of the triangle with corners ${corners(ps)}?`, v: { ...flatV(ps), w, h }, num: halves(w * h) } },
      same: (v) => ['area', ...[v.w, v.h].sort((a, b) => a - b)],
      steps(v) { const up = v.ax === v.bx, [c, d] = up ? [v.cx, v.ax] : [v.cy, v.ay]; return [`${m(pt(v.ax, v.ay))} and ${m(pt(v.bx, v.by))} have the same ${up ? 'x' : 'y'}, so the side between them runs ${up ? 'straight up' : 'flat'}. Its length is ${v.w}.`, `The third corner is ${m(less(Math.max(c, d), Math.min(c, d)))} away from that side’s line. That’s the height.`, `Half of side times height: ${m(`1/2 × ${v.w} × ${v.h} = ${N(halves(v.w * v.h))}`)}`] },
      slips: (v) => [[v.w * v.h, 'That’s the whole box. A triangle is half of it.'], [halves(v.w + v.h), 'Multiply the side and the height, then halve.'], [v.w + v.h, 'That adds. Multiply the side and the height, then halve.']],
    },
    slanted('slanted side', false), slanted('two slanted sides', true),
    {
      kind: 'box around it', at: [0, 0, 5],
      make(r) { const ps = until(() => { const t = lopsided(r, 5, 7, 7), b = boxed(t); return b.cut.length === 3 && !b.rest && twice(t) % 2 === 0 && t.every((p, i) => p[0] !== t[(i + 1) % 3][0] && p[1] !== t[(i + 1) % 3][1]) ? t : null }); return { q: 'Each square is 1 unit wide. What is the triangle’s area, in square units?', v: flatV(ps), fig: grid({ shapes: [{ at: ps }] }, SMALL_FIELD), num: halves(twice(ps)) } },
      steps(v) { const { w, h, cut } = boxed(cornersOf(v)); return [`Put a box around it. It’s ${w} across and ${h} up: ${m(`${w} × ${h} = ${w * h}`)}.`, `Three right triangles fill the corners. For each one, multiply across by up, then halve: ${cut.map(([a, b]) => m(`1/2 × ${a} × ${b} = ${N(halves(a * b))}`)).join(', ')}.`, `Take them all away: ${m(`${w * h} − ${cut.map(([a, b]) => N(halves(a * b))).join(' − ')} = ${N(halves(twice(cornersOf(v))))}`)}`] },
      slips(v) { const { w, h } = boxed(cornersOf(v)); return [[w * h, 'That’s the whole box. Take away the triangles in its corners.'], [halves(w * h), 'Half of the box works only when one side lies along the box. Take away the triangles in its corners.'], [twice(cornersOf(v)), 'That’s twice the area. Each corner triangle is half of its own box.']] },
    },
    roots('roots', false), roots('roots to simplify', true),
  ])

/** The way around a triangle with one slanted side, or with two alike over a flat one. */
function slanted(kind: string, tent: boolean): Way {
  return {
    kind, at: [0, 3, 0],
    make(r) { const [a, b, c] = until(() => { const t = reachOf(r, 13); return tent && t[0] >= 12 ? null : t }), [ps, all] = until((): [At[], number] | null => { const x = signed(r, 0, 9), y = signed(r, 0, 9), sx = r.bool() ? 1 : -1, sy = r.bool() ? 1 : -1, t: At[] = tent ? [[x, y], [x + 2 * a * sx, y], [x + a * sx, y + b * sy]] : [[x, y], [x + a * sx, y], [x, y + b * sy]]; return t.every((p) => big(p, 14)) ? [t, tent ? 2 * a + 2 * c : a + b + c] : null }); return { q: `What is the perimeter of the triangle with corners ${corners(ps)}?`, v: { ...flatV(ps), a, b, c, tent: Number(tent), all }, num: all } },
    same: (v) => ['around', ...[v.a, v.b].sort((a, b) => a - b), v.c],
    steps: (v) => (v.tent ? [`The flat side is ${m(`${2 * v.a}`)} long. The other two are slanted, so find each one the same way.`, `Each goes ${v.a} across and ${v.b} up or down: ${m(`√(${v.a}^2 + ${v.b}^2) = √${v.c * v.c} = ${v.c}`)}.`, `Add them all: ${m(`${2 * v.a} + ${v.c} + ${v.c} = ${v.all}`)}`] : [`One side is flat, ${v.a} long, and one is upright, ${v.b} long.`, `The third goes ${v.a} across and ${v.b} up or down: ${m(`√(${v.a}^2 + ${v.b}^2) = √${v.c * v.c} = ${v.c}`)}.`, `Add them all: ${m(`${v.a} + ${v.b} + ${v.c} = ${v.all}`)}`]),
    slips: (v) => [[v.tent ? 2 * v.a + 2 * (v.a + v.b) : 2 * (v.a + v.b), 'A slanted side is shorter than going across and then up. Use a² + b² = c².'], [v.tent ? v.a * v.b : frac(v.a * v.b, 2), 'That’s the area. The perimeter is the distance around.'], [v.tent ? 2 * v.a + v.c : v.a + v.b, 'That leaves out a side. Go all the way around.']],
  }
}
/** Four equal slanted sides whose length is a root: one that stays as it is, or one that a square comes out of. */
function roots(kind: string, comesOut: boolean): Way {
  return {
    kind, at: [0, 0, 3],
    make(r) {
      const [a, b, n] = until(() => { const v = [r.int(1, 7), r.int(1, 7)], n = v[0] ** 2 + v[1] ** 2; return !isSquare(n) && outOf(n)[0] > 1 === comesOut && v[0] !== v[1] && outOf(n)[1] <= 41 ? [v[0], v[1], n] : null }), square = r.bool()
      const ps = until(() => { const x = signed(r, 0, 7), y = signed(r, 0, 7), t: At[] = square ? [[x, y], [x + a, y + b], [x + a - b, y + b + a], [x - b, y + a]] : [[x - a, y], [x, y - b], [x + a, y], [x, y + b]]; return t.every((p) => big(p, 9)) && corners(t).length <= (square ? 46 : 45) ? t : null })
      return { q: `A ${square ? 'square' : 'rhombus'} has corners ${corners(ps)}. What is its perimeter${RADICAL}?`, v: { a, b, n, square: Number(square) }, text: surd(4, n), form: 'radical', exact: true }
    },
    same: (v) => ['four sides', ...[v.a, v.b].sort((a, b) => a - b)],
    steps(v) { const [k, j] = outOf(v.n); return ['All four sides are the same length, so find one.', `Each goes ${v.square ? `${v.a} one way and ${v.b} the other` : `${v.a} across and ${v.b} up or down`}: ${m(`√(${v.a}^2 + ${v.b}^2) = √${v.n}`)}.`, k > 1 ? `The biggest square number that goes into ${v.n} is ${k * k}, so take it out of the root: ${m(`√${v.n} = √${k * k} · √${j} = ${surd(1, v.n)}`)}.` : `No square number except 1 goes into ${v.n}, so the root stays as it is.`, `Four of them: ${m(`4 · ${surd(1, v.n)} = ${surd(4, v.n)}`)}.`] },
    slips: (v): Wrong[] => [[surd(1, v.n), 'That’s one side. There are four.'], [4 * (v.a + v.b), 'A slanted side is shorter than going across and then up. Use a² + b² = c².'], [`√${4 * v.n}`, 'Four roots added together make 4 times the root. The 4 stays outside.'], [surd(2, v.n), 'That’s two sides. There are four.']],
  }
}

export const COORD_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s19.07': S1907, 'ma.s19.08': S1908, 'ma.s19.09': S1909, 'ma.s19.10': S1910 }
