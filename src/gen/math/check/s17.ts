// Independent answers for strand 17, from the prompt and the words that go
// with its picture. Areas and volumes are put together from other pieces than
// the generator uses (triangles, boxes, thin layers), and an x is found by
// trying values.

import { STORIES } from './story.ts'
import { all, amount, fadd, fdiv, feq, find, fmul, frac, fsub, has, solveX, total, withX, type Frac } from './see.ts'
import { calc, read, type Checker, type Truth } from './read.ts'

const no = (): never => { throw new Error('not this skill’s question') }
const PI = frac(314, 100), HALF = frac(1, 2)
const times = (...xs: Frac[]): Frac => xs.reduce(fmul, frac(1))
/** Rounded half up to a tenth, by finding the tenth it's within half a tenth of. */
const tenth = (v: Frac): Frac => { const n = (v.p * 20n + v.q) / (2n * v.q); return frac(n, 10n) }

/** The labels of a picture of angles, in order; "not labeled" and "marked ?" stay as words. */
const labels = (s: string): string[] => find(s, /counterclockwise(?: around the crossing)?: (.+)\.$/)[0].split('; ')
/** "How many degrees" or "What is x": from the parts and what they add to. */
const fromSum = (parts: readonly string[], sum: Frac, x: boolean): Frac =>
  x ? solveX((v) => parts.reduce((s, t) => s + withX(t, v), 0) === Number(sum.p) && parts.every((t) => withX(t, v) > 0)) : fsub(sum, total(parts.filter((t) => t !== 'marked ?').map(amount)))
const ASK_X = /What is x\?$/, ASK_DEG = /How many degrees is the (?:angle marked|marked angle)\s?\?$/
const asks = (p: string): boolean => (ASK_X.test(p) ? true : ASK_DEG.test(p) ? false : no())

/** The two sides of a crossing, as directions around it: the same number of quarter turns means the same angle, as does half a turn more. */
const TURN: Record<string, number> = { 'above right': 0, 'above left': 1, 'below left': 2, 'below right': 3 }

/** A length out of the picture's words. */
const len = (s: string, re: RegExp): Frac => amount(find(s, re)[0])
const UNIT = '(\\d+ [a-z]+|marked \\?)'
const re = (text: string) => new RegExp(text.replace(/@/g, UNIT))

const TOTAL = (sides: number): Frac => total(Array.from({ length: sides - 2 }, () => frac(180)))
const SIDES: Record<string, number> = { quadrilateral: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, nonagon: 9, decagon: 10 }
const sidesOf = (name: string): number => SIDES[name] ?? Number(find(name, /with (\d+) sides/)[0])
/** The whole number whose power this is. */
const rootOf = (v: Frac, k: 2 | 3): Frac => { for (let x = 1n; x ** BigInt(k) * v.q <= v.p; x++) if (feq(frac(x ** BigInt(k)), v)) return frac(x); return no() }

/** The area of a circle's slice or edge, as the number in front of π. */
const circleOf = (s: string): Frac => (has(s, /Its radius is \d/) ? len(s, re('Its radius is @')) : fmul(HALF, len(s, re('Its diameter is @'))))

/** What a solid's question wants, out of the number in front of π and the wording. */
const asPi = (p: string, front: () => Frac, words: RegExp, decimal: RegExp): Truth => read(p, [[words, front], [decimal, () => fmul(PI, front())]])
const VOLUME = [/^The volume is \? × π cubic [a-z]+\. What number is missing\?$/, /^Use 3\.14 for π\. What is the volume, in cubic [a-z]+, as a decimal\?$/] as const
const SURFACE = [/^Its whole surface is \? × π square [a-z]+\. What number is missing\?$/, /^Use 3\.14 for π\. What is the area of its whole surface, in square [a-z]+, as a decimal\?$/] as const
/** Three matching pyramids fill a box, and three cones a cylinder. */
const third = (v: Frac): Frac => fdiv(v, frac(3))

export const CHECK_S17: Record<string, Checker> = {
  'ma.s17.02': (p, s) => {
    const type = /^Is this angle (acute|obtuse)\?$/.exec(p)
    if (type) { const [d] = find(s, /between them is (\d+)°/).map(Number); return type[1] === 'acute' ? d < 90 : d > 90 && d < 180 }
    if (has(s, /protractor/)) {
      const at = [...all(s, /crosses the scale (?:(\d+) ticks? past (\d+)|on (\d+))\./)].map(([k, from, on]) => (on ? Number(on) : Number(from) + 5 * Number(k)))
      return ASK_DEG.test(p) && at.length === 2 ? frac(Math.abs(at[0] - at[1])) : no()
    }
    return has(s, /all the way around/) && !asks(p) ? fromSum(labels(s), frac(360), false) : no()
  },
  'ma.s17.03': (p, s) => {
    const x = asks(p)
    if (has(s, /Two straight lines cross/)) {
      const around = labels(s), known = around.findIndex((t) => /\d/.test(t)), other = around.findIndex((t, i) => i !== known && t !== 'not labeled')
      // Two places on is straight across; one place on shares a straight line.
      const across = (other - known) % 2 === 0
      if (x) return across ? solveX((v) => withX(around[known], v) === withX(around[other], v)) : no()
      return across ? amount(around[known]) : fsub(frac(180), amount(around[known]))
    }
    return fromSum(labels(s), frac(has(s, /^A right angle/) ? 90 : has(s, /^A straight line/) ? 180 : no()), x)
  },
  'ma.s17.04': (p, s) => {
    if (!has(s, /^Two parallel lines/)) no()
    const x = asks(p), marks = all(s, /crossing, the angle (above left|above right|below left|below right) is (.+?)\.(?: |$)/)
    const known = marks.find(([, t]) => /^\d+°$/.test(t))!, other = marks.find((m) => m !== known)!
    const same = (TURN[known[0]] - TURN[other[0]]) % 2 === 0, want = same ? amount(known[1]) : fsub(frac(180), amount(known[1]))
    return x ? solveX((v) => withX(other[1], v) === Number(want.p)) : want
  },
  'ma.s17.05': (p, s) => {
    const x = asks(p), [a, b, c] = find(s, /^A triangle\. The angle at the left is (.+?), the one at the right is (.+?) and the one at the top is (.+?)\./)
    const out = /outside the triangle there is (\d+°|marked \?)\./.exec(s)?.[1]
    if (!out) return fromSum([a, b, c], frac(180), x)
    // The outside angle and the corner beside it make a straight line.
    if (out === 'marked ?') return fsub(frac(180), fsub(frac(180), fadd(amount(a), amount(c))))
    const beside = fsub(frac(180), amount(out)), far = a === 'marked ?' ? c : a
    return fsub(fsub(frac(180), beside), amount(far))
  },
  'ma.s17.06': (p) => read(p, [
    [/^What do the inside angles of a (.+) add up to, in degrees\?$/, (name) => TOTAL(sidesOf(name))],
    [/^All the angles of a polygon with (\d+) sides are equal\. How many degrees is each (inside|outside) angle\?$/, (k, which) => {
      const inside = fdiv(TOTAL(Number(k)), calc(k))
      return which === 'inside' ? inside : fsub(frac(180), inside)
    }],
    [/^Each (inside|outside) angle of a polygon is (\d+)°\. How many sides does it have\?$/, (which, d) => {
      const inside = which === 'inside' ? calc(d) : fsub(frac(180), calc(d))
      for (let k = 3; k < 400; k++) if (feq(fmul(inside, frac(k)), TOTAL(k))) return frac(k)
      return no()
    }],
    [/^A (.+) has angles of (.+)\. How many degrees is its last angle\?$/, (name, xs) => fsub(TOTAL(sidesOf(name)), total(xs.split(/, | and /).map(amount)))],
  ]),
  'ma.s17.07': (p, s) => {
    // Each shape as two triangles, cut corner to corner.
    const area = (h: Frac): Frac => {
      if (has(s, /^A rectangle\./)) { const w = len(s, re('Its width is @')); return fadd(times(HALF, w, h), times(HALF, w, h)) }
      if (has(s, /^A trapezoid\./)) { const [a, b] = find(s, re('sides are @ and @')).map(amount); return fadd(times(HALF, a, h), times(HALF, b, h)) }
      const base = len(s, re('Its base is @')), one = times(HALF, base, h)
      return has(s, /^A triangle\./) ? one : has(s, /^A parallelogram\./) ? fadd(one, one) : no()
    }
    return read(p, [
      [/^What is the area, in square [a-z]+\?$/, () => area(len(s, /height(?: is|, a dashed line square to the base, is) (\d+ [a-z]+)/))],
      // Area grows evenly with the height, so one unit of it settles the rest.
      [/^The area is (\d+) square [a-z]+\. What is the height, in [a-z]+\?$/, (v) => (has(s, /marked \?/) ? fdiv(calc(v), area(frac(1))) : no())],
    ])
  },
  'ma.s17.08': (p, s) => {
    const two = (text: RegExp) => find(s, text).map(amount)
    const area = (): Frac => {
      if (has(s, /^An L shape/)) {
        const [bottom, left, top, right] = two(/bottom is (\d+ [a-z]+), the left side is (\d+ [a-z]+), the top is (\d+ [a-z]+) and the right side is (\d+ [a-z]+)/)
        // Cut into a wide piece along the bottom and a narrow one above it.
        return fadd(fmul(bottom, right), fmul(top, fsub(left, right)))
      }
      const [w, h] = two(/(?:rectangle|big one) is (\d+ [a-z]+) wide and (\d+ [a-z]+) tall/)
      if (has(s, /triangle on top/)) return fadd(fmul(w, h), times(HALF, w, two(/its height is (\d+ [a-z]+)/)[0]))
      if (has(s, /cut out of it/)) { const [a, b] = two(/cut out is (\d+ [a-z]+) wide and (\d+ [a-z]+) tall/), side = fdiv(fsub(w, a), frac(2)), end = fdiv(fsub(h, b), frac(2)); return fadd(times(frac(2), side, h), times(frac(2), end, a)) }
      return fadd(fmul(w, h), times(PI, h, h, frac(1, 8)))
    }
    return read(p, [[/^What is the area(?: of the shaded part)?, in square [a-z]+\?$/, () => (has(s, /half circle/) ? no() : area())], [/^Use 3\.14 for π\. What is the area, in square [a-z]+, as a decimal\?$/, () => (has(s, /half circle/) ? area() : no())]])
  },
  'ma.s17.09': (p, s) => {
    if (!has(s, /^A circle\./) || has(s, /slice/)) no()
    const d = () => fmul(frac(2), circleOf(s)), area = () => fdiv(fmul(d(), d()), frac(4))
    return read(p, [
      [/^The distance around this circle is \? × π [a-z]+\. What number is missing\?$/, d],
      [/^The area of this circle is \? × π square [a-z]+\. What number is missing\?$/, area],
      [/^This circle is (\d+) × π [a-z]+ around\. Its area is \? × π square [a-z]+\. What number is missing\?$/, (c) => fdiv(fmul(calc(c), calc(c)), frac(4))],
      [/^Use 3\.14 for π\. What is the (area|distance around), to the nearest tenth of a (?:square )?[a-z]+\?$/, (what) => tenth(fmul(PI, what === 'area' ? area() : d()))],
    ])
  },
  'ma.s17.10': (p, s) => {
    if (!has(s, /A slice of it is shaded/)) no()
    const r = circleOf(s), angle = () => len(s, /slice’s angle is (\d+°)/), one = frac(1, 360)
    // One degree's worth, that many times over.
    const edge = (deg: Frac) => times(deg, one, r, frac(2)), area = (deg: Frac) => times(deg, one, r, r)
    return read(p, [
      [/^The curved edge of the slice is \? × π [a-z]+ long\. What number is missing\?$/, () => edge(angle())],
      [/^The area of the slice is \? × π square [a-z]+\. What number is missing\?$/, () => area(angle())],
      [/^Use 3\.14 for π\. How long is the curved edge of the slice, in [a-z]+, as a decimal\?$/, () => fmul(PI, edge(angle()))],
      [/^The (area|curved edge) of the slice is (\d+) × π .+ How many degrees is its angle\?$/, (what, v) => fdiv(calc(v), (what === 'area' ? area : edge)(frac(1)))],
    ])
  },
  'ma.s17.12': (p, s) => {
    const per = (): Frac => {
      if (has(s, /^A box\./)) { const [w, h] = find(s, new RegExp(`width is ${UNIT}, its height is ${UNIT}`)).map(amount); return fmul(w, h) }
      if (has(s, /^A prism/)) { const [a, b] = find(s, new RegExp(`short sides are ${UNIT} and ${UNIT}`)).map(amount); return times(HALF, a, b) }
      return no()
    }
    if (has(s, /^A cylinder\./)) {
      const r = len(s, re('radius is @')), h = () => len(s, re('its height is @')), v = () => times(r, r, h())
      const back = /^The volume is ([\d,]+) × π cubic [a-z]+\. What is the height, in [a-z]+\?$/.exec(p)
      return back ? fdiv(fdiv(calc(back[1]), r), r) : asPi(p, v, ...VOLUME)
    }
    return read(p, [
      [/^What is the volume, in cubic [a-z]+\?$/, () => fmul(per(), len(s, /(?:depth|length) is (\d+ [a-z]+)/))],
      [/^The volume is (\d+) cubic [a-z]+\. How long is the edge marked \?, in [a-z]+\?$/, (v) => (has(s, /(?:depth|length) is marked \?/) ? fdiv(calc(v), per()) : no())],
    ])
  },
  'ma.s17.13': (p, s) => {
    const front = (): Frac => {
      if (has(s, /^A (half )?sphere/)) { const r = len(s, re('radius is @')), box = times(r, r, r, frac(8)); return has(s, /^A half/) ? fdiv(box, frac(12)) : fdiv(box, frac(6)) }
      if (!has(s, /^A cone\./)) return no()
      const r = len(s, re('radius is @')), slant = /slant height, from the point down to the edge, is (\d+)/.exec(s)
      const h = slant ? rootOf(fsub(times(calc(slant[1]), calc(slant[1])), times(r, r)), 2) : len(s, re('its height is @'))
      return third(times(r, r, h))
    }
    if (has(s, /^A pyramid/)) { const [w, d, h] = find(s, new RegExp(`width is ${UNIT}, its depth is ${UNIT} and the pyramid’s height is ${UNIT}`)).map(amount); return read(p, [[/^What is the volume, in cubic [a-z]+\?$/, () => third(times(w, d, h))]]) }
    return asPi(p, front, ...VOLUME)
  },
  'ma.s17.14': (p, s) => {
    const plain = /What is the area of its whole surface, in square [a-z]+\?$/, [pi] = SURFACE
    if (has(s, /^A box\./)) {
      const [w, h, d] = find(s, new RegExp(`width is ${UNIT}, its height is ${UNIT} and its depth is ${UNIT}`)).map(amount)
      // The four sides unroll into one long strip, and then the top and bottom.
      return plain.test(p) ? fadd(fmul(times(frac(2), fadd(w, d)), h), times(frac(2), w, d)) : no()
    }
    if (has(s, /^A prism/)) { const [a, b, c, d] = find(s, new RegExp(`short sides are ${UNIT} and ${UNIT}, and its long side is ${UNIT}\\. The prism’s length is ${UNIT}`)).map(amount); return plain.test(p) ? total([fmul(a, b), fmul(a, d), fmul(b, d), fmul(c, d)]) : no() }
    if (has(s, /^A pyramid/)) { const [w, d, l] = find(s, new RegExp(`width is ${UNIT}, its depth is ${UNIT} and the slant height, up the middle of the front face, is ${UNIT}`)).map(amount); return plain.test(p) && feq(w, d) ? fmul(w, fadd(w, fmul(frac(2), l))) : no() }
    if (has(s, /^A cone\./)) { const r = len(s, re('radius is @')), l = len(s, /to the edge, is (\d+ [a-z]+)/); return pi.test(p) ? fmul(r, fadd(r, l)) : no() }
    if (has(s, /^A cylinder\./)) { const r = len(s, re('radius is @')), h = len(s, re('its height is @')); return asPi(p, () => times(frac(2), r, fadd(r, h)), ...SURFACE) }
    return no()
  },
  'ma.s17.16': (p) => read(p, [
    [/^Every (?:edge|side) of a [a-z]+ gets (\d+) times as long\. Its (area|volume) gets how many times as big\?$/, (k, what) => (what === 'area' ? times(calc(k), calc(k)) : times(calc(k), calc(k), calc(k)))],
    [/^A (solid|shape)’s (?:volume|area) is (\d+) .+ with every (?:edge|side) (\d+) times as long\?$/, (what, was, k) => (what === 'solid' ? times(calc(was), calc(k), calc(k), calc(k)) : times(calc(was), calc(k), calc(k)))],
    [/^A solid has (\d+) times the (surface area|volume) of a smaller copy\. How many times (?:as long are its (edges)|the (surface area|volume) does it have)\?$/, (v, from, e, w) => {
      const to = e ?? w
      const k = rootOf(calc(v), from === 'volume' ? 3 : 2)
      return to === 'edges' ? k : to === 'volume' ? times(k, k, k) : times(k, k)
    }],
  ]),
  'ma.s17.17': STORIES['ma.s17.17'].check,
}
