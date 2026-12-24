// Independent answers for the picture skills of strands 1 to 4, from the
// prompt and the words that go with its picture.

import { all, fadd, fcmp, fdiv, feq, find, fmul, frac, fsub, gridPoint, has, pointAt, scale, type Frac } from './see.ts'
import { calc, read, whole, type Checker, type Point } from './read.ts'

const size = (v: Frac): Frac => (v.p < 0n ? fsub(frac(0), v) : v)
const no = (): never => { throw new Error('not this skill’s question') }

/** What one box of a tape diagram is worth, from whichever amount is given. */
function tape(s: string): { rows: { name: string; boxes: Frac }[]; one: Frac } {
  const rows = all(s, /([A-Z][a-z ]+?): (\d+) box(?:es)?(?:, ([\d?]+) in all)?/).map(([name, k, w]) => ({ name: name.trim(), boxes: whole(Number(k)), w }))
  if (rows.length !== 2) no()
  const known = rows.find((r) => r.w && r.w !== '?')
  if (known) return { rows, one: fdiv(calc(known.w), known.boxes) }
  const [a, b] = rows.map((r) => r.boxes)
  if (has(s, /Both bars together: \d/)) return { rows, one: fdiv(calc(find(s, /together: (\d+)/)[0]), fadd(a, b)) }
  return { rows, one: fdiv(calc(find(s, /has (\d+) more/)[0]), size(fsub(a, b))) }
}

/** The whole number nearest a square root, by comparing squares: √40 is 6 because 40 < 6.5². */
const nearestRoot = (x: Frac, parts: number): Frac => {
  for (let k = 0; ; k++) { const mid = frac(2 * k + 1, 2 * parts); if (fcmp(x, fmul(mid, mid)) < 0) return frac(k, parts) }
}

export const CHECK_PICTURES: Record<string, Checker> = {
  'ma.s2.01': (p, s) => read(p, [
    [/^Mark (\d+\/\d+) on the number line\.$/, (v) => calc(v)],
    [/^What number is at the point\? Give it as a fraction in lowest terms\.$/, () => pointAt(s)],
  ]),
  'ma.s2.10': (p, s) => {
    const [b, a] = find(s, /^A bar cut into (\d+) equal boxes, (\d+) of them shaded\./).map(calc), left = fsub(b, a)
    const one = has(s, /The whole bar is \d/) ? fdiv(calc(find(s, /whole bar is (\d+)/)[0]), b) : fdiv(calc(find(s, /shaded part is (\d+)/)[0]), a)
    return read(p, [[/^What is the shaded part worth\?$/, () => fmul(a, one)], [/^What is the part that isn’t shaded worth\?$/, () => fmul(left, one)], [/^What is the whole bar worth\?$/, () => fmul(b, one)]])
  },
  'ma.s3.02': (p, s) => {
    const { rows, one } = tape(s), [who] = find(p, /^How many (.+?) are there( altogether)?\?$/), row = rows.find((r) => r.name.toLowerCase() === who)
    return row ? fmul(row.boxes, one) : has(p, /altogether/) ? fmul(fadd(rows[0].boxes, rows[1].boxes), one) : no()
  },
  'ma.s3.05': (p, s) => {
    if (!has(s, /A straight line starts at the origin/)) no()
    const { x, y } = gridPoint(s, 'P')
    return read(p, [
      [/^The line is y = kx\. What is k(?:, as a fraction in lowest terms)?\?$/, () => fdiv(y, x)],
      // Similar steps: as many P-sized steps along as fit, each one going up by P's height.
      [/What is y when x is (\d+)\?$/, (at) => fmul(fdiv(calc(at), x), y)],
    ])
  },
  'ma.s4.01': (p, s) => read(p, [
    [/^Mark (−?\d+) on the number line\.$/, (v) => calc(v)],
    [/^What number is at the point\?$/, () => pointAt(s)],
    [/^What is the absolute value of the number at the point\?$/, () => size(pointAt(s))],
    [/^What is the opposite of the number at the point\?$/, () => fsub(frac(0), pointAt(s))],
    [/^How far apart are A and B\?$/, () => size(fsub(pointAt(s, 'A'), pointAt(s, 'B')))],
    [/What is \|a\| ([+−]) \|b\|\?$/, (o) => (o === '+' ? fadd : fsub)(size(pointAt(s, 'A')), size(pointAt(s, 'B')))],
  ]),
  'ma.s4.06': (p, s) => read(p, [
    [/^Mark the point \((\S+), (\S+)\)\.$/, (x, y): Point => ({ value: calc(x), up: calc(y) })],
    [/^What is the ([xy])-coordinate of point P\?$/, (k) => gridPoint(s, 'P')[k as 'x' | 'y']],
    [/^How many units is it from P to Q\?$/, () => {
      const a = gridPoint(s, 'P'), b = gridPoint(s, 'Q')
      return feq(a.x, b.x) ? size(fsub(a.y, b.y)) : feq(a.y, b.y) ? size(fsub(a.x, b.x)) : no()
    }],
    [/flipped over the ([xy])-axis\.$/, (axis): Point => { const { x, y } = gridPoint(s, 'P'), z = frac(0); return axis === 'x' ? { value: x, up: fsub(z, y) } : { value: fsub(z, x), up: y } }],
  ]),
  'ma.s4.09': (p, s) => read(p, [
    [/^Mark the whole number closest to √(\d+)\.$/, (x) => nearestRoot(calc(x), 1)],
    [/^√(\d+) is somewhere on this line\. What is it to the nearest tenth, as a decimal\?$/, (x) => {
      const v = nearestRoot(calc(x), 10), { first, each } = scale(s)
      // It has to be on the line shown.
      return fcmp(v, first) >= 0 && fcmp(v, fadd(first, fmul(each, frac(10)))) <= 0 ? v : no()
    }],
    [/^The point is at the square root of a whole number\. Which whole number\?$/, () => {
      const [lo, , from, near] = find(s, /between (\d+) and (\d+) spaces to the right of (\S+), closer to (\d+)\./).map(calc), { each } = scale(s)
      const left = fadd(from, fmul(each, lo)), half = fmul(each, frac(1, 2)), a = feq(near, lo) ? left : fadd(left, half), b = fadd(a, half)
      const fits = Array.from({ length: 200 }, (_, i) => frac(i + 1)).filter((v) => fcmp(v, fmul(a, a)) > 0 && fcmp(v, fmul(b, b)) < 0)
      return fits.length === 1 ? fits[0] : no()
    }],
  ]),
}
