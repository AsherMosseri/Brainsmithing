// Independent answers for strand 18. Sides and angles are tried until they
// fit, triangles are told apart by their biggest angle, and points are tested
// by measuring.

import { near, valueAt } from './algebra.ts'
import { angleAt, areaOf, close, count, dist, frac, isEqual, seek, seen, wholeRoot, type P, type Seen } from './figure.ts'
import { allowed, pairIn, toNumber } from './plane.ts'
import { read, whole, type Checker, type Truth } from './read.ts'
import { all, find, solveX, withX } from './see.ts'

const n = (s: string): number => Number(s.replace('−', '-'))
const pts = (s: string): P[] => all(s, /\((−?\d+), (−?\d+)\)/).map(([x, y]) => ({ x: n(x), y: n(y) }))
/** A typed point as a place. */
const place = (answer: string): P => { const [x, y] = pairIn(answer).map(toNumber); return { x, y } }
const step = (p: P, q: P): P => ({ x: q.x - p.x, y: q.y - p.y })
const same = (p: P, q: P) => close(p.x, q.x) && close(p.y, q.y)

/** What kind of triangle three sides make, from its biggest angle. */
function kind(...sides: number[]): 'none' | 'right' | 'acute' | 'obtuse' {
  const [a, b, c] = sides.sort((x, y) => x - y)
  if (a + b <= c) return 'none'
  const deg = (Math.acos((a * a + b * b - c * c) / (2 * a * b)) * 180) / Math.PI
  return Math.abs(deg - 90) < 1e-6 ? 'right' : deg < 90 ? 'acute' : 'obtuse'
}

/** Which rule a set of matching parts gives: sides by the corner across from each, angles by their corner. */
function rule(sides: readonly string[], angles: readonly string[], right: string | null): string {
  if (sides.length === 3) return 'SSS'
  const between = (angle: string) => sides.length === 2 && !sides.includes(angle)
  if (angles.some(between)) return 'SAS'
  if (right && sides.length === 2 && sides.includes(right)) return 'HL'
  if (angles.length >= 2 && sides.length) return angles.length === 2 && !angles.includes(sides[0]) && sides.length === 1 ? 'ASA' : 'AAS'
  return 'Not enough is marked'
}
const across = (name: string, side: string) => [...name].find((c) => !side.includes(c))!
/** The parts of the first triangle that are known to match, from the marks and what the two share. */
function matched(d: string, one: string, two: string): { sides: string[]; angles: string[]; right: string | null } {
  const f = seen(d), sides = new Set<string>(), angles = new Set<string>(), mate = (c: string) => two[one.indexOf(c)]
  for (let i = 0; i < 3; i++) {
    const c = one[i], side = one.replace(c, ''), other = [...side].map(mate).join('')
    if (isEqual(f, side, other) || [...side].sort().join() === [...other].sort().join()) sides.add(c)
    const corner = (t: string, v: string) => [v, t.replace(v, '')[0] + v + t.replace(v, '')[1], t.replace(v, '')[1] + v + t.replace(v, '')[0]]
    if (f.angles.some((g) => g.some((x) => corner(one, c).includes(x)) && g.some((x) => corner(two, mate(c)).includes(x)))) angles.add(c)
    if ([one, two].every((t, j) => f.square.some((x) => corner(t, j ? mate(c) : c).includes(x)))) angles.add(c)
  }
  // Where two lines cross, the two triangles' angles there are across from each other.
  const at = /cross at ([A-Z])/.exec(d)?.[1]
  if (at && one.includes(at)) angles.add(at)
  return { sides: [...sides], angles: [...angles], right: f.square.length ? [...angles].find((c) => f.square.some((x) => x.length === 1 ? x === c : x[1] === c)) ?? null : null }
}

const sideOf = (f: Seen, on: string) => count(f.side(on))
/** Two triangles' letters, in the order they match. */
const pairOf = (d: string): [string, string] => { const [a, b, x1, y1, x2, y2, x3, y3] = find(d, /riangles,? ([A-Z]{3}) and ([A-Z]{3})\. ([A-Z]) matches ([A-Z]), ([A-Z]) matches ([A-Z]) and ([A-Z]) matches ([A-Z])/); if (a !== x1 + x2 + x3 || b !== y1 + y2 + y3) throw new Error('letters out of order'); return [a, b] }
const cut = /^Triangle ([A-Z]{3}), with M on ([A-Z]{2}) and N on ([A-Z]{2})\. A line joins M to N\./

export const CHECK_S18: Record<string, Checker> = {
  'ma.s18.01': (p) => read(p, [
    [/^How far apart are (\(.+?\)) and (\(.+?\))(, in simplest radical form)?\?$/, (a, b, exact): Truth => { const [s, t] = pts(a + b), sq = dist(s, t) ** 2; return exact ? (answer) => near(valueAt(answer) ** 2n, BigInt(Math.round(sq)) * valueAt('1') ** 2n) && valueAt(answer) > 0n : wholeRoot(Math.round(sq)) }],
    [/^What point is halfway between (.+) and (.+)\?(?: Fractions or decimals are both fine\.)?$/, (a, b) => { const [s, t] = pts(a + b); return (answer) => { const m = place(answer); return same(step(s, m), step(m, t)) } }],
    [/^M (.+) is the midpoint of the segment from A (.+) to B\. What point is B\?$/, (m, a) => { const [mid, from] = pts(m + a); return (answer) => same(step(from, mid), step(mid, place(answer))) }],
  ]),
  'ma.s18.02': (p, d) => read(p, [
    [/^(?:How long is ([A-Z]{2})|([A-Z]{2}) is the square root of a whole number\. What is that whole number)\?$/, (a, b) => {
      const f = seen(d), want = a ?? b
      if (all(d, /(\d+)°/).length || !f.square.length) throw new Error('not only a right angle')
      const foot = /([A-Z]) is on ([A-Z]{2}), and a line joins ([A-Z]) to \1\./.exec(d)
      if (foot) {
        // The line across splits it into two right triangles that share it.
        const [, M, [x, y], top] = foot, known = want.includes(x) ? y : x, h = wholeRoot(sideOf(f, top + known) ** 2 - sideOf(f, known + M) ** 2)
        return wholeRoot(Number(h.p) ** 2 + sideOf(f, [...want].find((c) => c !== top)! + M) ** 2)
      }
      const [tri] = find(d, /^Triangle ([A-Z]{3})\./), v = f.square[0], others = [...tri].filter((c) => c !== v), sq = (on: string) => sideOf(f, on) ** 2
      const legs = others.map((c) => c + v), long = others.join(''), n2 = [...want].includes(v) ? sq(long) - sq(legs.find((l) => [...l].sort().join() !== [...want].sort().join())!) : sq(legs[0]) + sq(legs[1])
      return a ? wholeRoot(n2) : whole(n2)
    }],
  ]),
  'ma.s18.03': (p, d) => read(p, [
    [/^Is a triangle with sides (\d+), (\d+) and (\d+) a right triangle\?$/, (...s) => kind(...s.map(Number)) === 'right'],
    [/^Columns 1 to 4 each give a triangle’s sides: a, b and c\. Which are (acute|right|obtuse) triangles\? List every one\.$/, (want) => {
      const rows = ['a', 'b', 'c'].map((x) => find(d, new RegExp(`The ${x} row: ([^.]+)\\.`))[0].split(', ').map(Number)), right = [1, 2, 3, 4].filter((i) => kind(rows[0][i - 1], rows[1][i - 1], rows[2][i - 1]) === want)
      return (answer) => answer.split(', ').map(Number).sort().join() === right.join()
    }],
    [/^What kind of triangle do sides of (\d+), (\d+) and (\d+) make, if they make one\?$/, (...s) => ({ none: 'No triangle', right: 'Right triangle', acute: 'Acute triangle', obtuse: 'Obtuse triangle' })[kind(...s.map(Number))]],
    [/^A triangle’s sides are (\d+), (\d+) and c, the longest\. What’s the (smallest|biggest) whole c that makes it (acute|obtuse)\?$/, (a, b, end, want) => { const fits = Array.from({ length: 200 }, (_, i) => i + 1).filter((c) => c >= Math.max(+a, +b) && kind(+a, +b, c) === want); return frac(end === 'smallest' ? fits[0] : fits.at(-1)!) }],
  ]),
  'ma.s18.04': (p) => read(p, [
    [/^Can sides of (\d+), (\d+) and (\d+) make a triangle\?$/, (...s) => kind(...s.map(Number)) !== 'none'],
    [/^Two sides of a triangle are (\d+) and (\d+)\. How long can the third side, x, be\? Write it as an inequality\.$/, (a, b) => (answer) => Array.from({ length: 200 }, (_, i) => i - 10).every((k) => allowed(answer, 'x', frac(k, 2)) === (k > 0 && kind(+a, +b, k / 2) !== 'none'))],
    [/^Two sides of a triangle are (\d+) and (\d+)\. How many whole numbers can the third side be\?$/, (a, b) => frac(Array.from({ length: 200 }, (_, i) => i + 1).filter((c) => kind(+a, +b, c) !== 'none').length)],
    [/^A triangle has two equal sides\. One of its sides is (\d+) and another is (\d+)\. What is its perimeter\?$/, (a, b) => { const ways = [[+a, +a, +b], [+a, +b, +b]].filter((s) => kind(...s) !== 'none'); if (ways.length !== 1) throw new Error('both ways work'); return frac(ways[0].reduce((s, x) => s + x)) }],
  ]),
  'ma.s18.05': (p, d) => read(p, [
    [/^Which rule shows that (?:these (?:right )?triangles|triangles ([A-Z]{3}) and ([A-Z]{3})) are congruent(?:, if one does)?\?$/, (a, b) => {
      const [one, two] = a ? [a, b] : find(d, /^Two triangles, ([A-Z]{3}) and ([A-Z]{3})\./)
      // Without letters that say which corners match, the marks have to: every order is tried.
      const orders = a ? [two] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => o.map((i) => two[i]).join('')), rules = orders.map((t) => matched(d, one, t)).map((m) => rule(m.sides, m.angles, m.right))
      const found = [...new Set(rules)].filter((x) => x !== 'Not enough is marked')
      if (found.length > 1) throw new Error(`${found.join(' and ')} both fit`)
      return found[0] ?? 'Not enough is marked'
    }],
    [/^Which numbered part would prove congruence on its own, if it equals its match\? List every one\.$/, () => {
      const [one, two] = pairOf(d), m = matched(d, one, two), parts = [...all(d, /([A-Z]{2}) is numbered (\d)/).map(([s, k]) => ({ k, side: across(one, s), angle: '' })), ...all(d, /Angle ([A-Z]) is numbered (\d)/).map(([a, k]) => ({ k, side: '', angle: a }))]
      const works = parts.filter((x) => rule(x.side ? [...m.sides, x.side] : m.sides, x.angle ? [...m.angles, x.angle] : m.angles, m.right) !== 'Not enough is marked').map((x) => x.k).sort()
      return (answer) => answer.split(', ').sort().join() === works.join()
    }],
  ]),
  'ma.s18.07': (p, d) => read(p, [
    [/^How many degrees is angle ([A-Z])\?$/, (want) => {
      const f = seen(d), chain = /^Triangle ([A-Z]{3})\. M is on ([A-Z]{2}), and a line joins ([A-Z]) to M\./.exec(d), out = /^Triangle ([A-Z])([A-Z])([A-Z]), with [A-Z]{2} carried on past [A-Z] to ([A-Z])\./.exec(d)
      if (chain) {
        const [far, near] = chain[2], top = chain[3]
        if (!isEqual(f, `${far}M`, `${top}M`) || !isEqual(f, `${top}M`, top + near)) throw new Error('not that chain')
        // An angle at the far end makes the one at M, outside its triangle, twice as big, and that's the base angle of the other.
        return want === near ? seek((k) => k === 180 - (180 - 2 * count(f.angle(far))), 1, 179) : seek((k) => 180 - (180 - 2 * k) === count(f.angle(near)), 1, 89)
      }
      const [A, B, C] = out ? out.slice(1, 4) : find(d, /^Triangle ([A-Z])([A-Z])([A-Z])\./)
      const angle = (c: string) => (out && c === C ? 180 - count(f.angle(A + C + out[4])) : f.hasAngle(c) && f.angle(c) !== '?' ? count(f.angle(c)) : null)
      if (!isEqual(f, A + B, A + C)) throw new Error('no equal sides')
      // Try every base angle: it's at both B and C, and the three add to 180°.
      const base = seek((k) => [B, C].every((c) => angle(c) === null || angle(c) === k) && (angle(A) === null || angle(A) === 180 - 2 * k), 1, 89)
      return want === A ? frac(180 - 2 * Number(base.p)) : base
    }],
    [/^(?:The labels are in degrees|Two sides have a label|The angle’s label is in degrees)\. What is x\?$/, () => {
      const f = seen(d), [A, B, C] = find(d, /^Triangle ([A-Z])([A-Z])([A-Z])\./), at = (on: string, x: number) => withX(on.length === 1 ? f.angle(on) : f.side(on), x)
      if (f.sides.some((g) => g.length === 3)) return solveX((x) => 3 * at([A, B, C].find((k) => f.hasAngle(k))!, x) === 180)
      if (f.angles.length) return solveX((x) => at(A + B, x) === at(A + C, x))
      return solveX((x) => { const [a, b, c] = [A, B, C].map((k) => (f.hasAngle(k) ? at(k, x) : null)), base = b ?? c!; return base > 0 && (b === null || c === null || b === c) && (a === null || a + 2 * base === 180) })
    }],
  ]),
  'ma.s18.09': (p, d) => read(p, [
    [/^Are these two triangles similar\?$/, () => {
      const [a, b] = find(d, /^Two triangles, ([A-Z]{3}) and ([A-Z]{3})\./), f = seen(d), known = [a, b].map((t) => [...t].filter((c) => f.hasAngle(c)).map((c) => count(f.angle(c)))), full = known.map((k) => [...k, 180 - k[0] - k[1]].sort((x, y) => x - y).join())
      return full[0] === full[1]
    }],
    [/^([A-Z]{3}) is similar to ([A-Z]{3})\. What is the scale factor from \1 to \2(?:, as a fraction in lowest terms)?\?$/, (a, b) => { const f = seen(d), at = [0, 1, 2].filter((i) => [a, b].every((t) => f.has(t[i] + t[(i + 1) % 3]))).map((i) => [a, b].map((t) => sideOf(f, t[i] + t[(i + 1) % 3]))); if (at.length !== 1) throw new Error('not one pair of sides'); return frac(at[0][1], at[0][0]) }],
    [/^Triangle ([A-Z]{3}) is similar to triangle ([A-Z]{3})\. How many degrees is angle ([A-Z])\?$/, (a, b, want) => { const f = seen(d), at = (i: number) => [a[i], b[i]].flatMap((c) => (f.hasAngle(c) && f.angle(c) !== '?' ? [count(f.angle(c))] : []))[0], i = (a + b).indexOf(want) % 3; return frac(at(i) ?? 180 - at((i + 1) % 3) - at((i + 2) % 3)) }],
    [/^Which rule shows that these triangles are similar, if one does\?$/, () => {
      const [a, b] = pairOf(d), f = seen(d), ratio = [0, 1, 2].map((i) => { const [x, y] = [a, b].map((t) => t.replace(t[i], '')); return f.has(x) && f.has(y) ? sideOf(f, x) / sideOf(f, y) : null }), angle = [0, 1, 2].map((i) => (f.hasAngle(a[i]) && f.hasAngle(b[i]) ? f.angle(a[i]) === f.angle(b[i]) : null))
      const eq = (i: number, j: number) => ratio[i] !== null && ratio[j] !== null && close(ratio[i]!, ratio[j]!)
      if (angle.filter((x) => x).length >= 2) return 'AA'
      if (eq(0, 1) && eq(1, 2)) return 'SSS'
      return [0, 1, 2].some((i) => angle[i] && eq((i + 1) % 3, (i + 2) % 3)) ? 'SAS' : 'No rule'
    }],
  ]),
  'ma.s18.10': (p, d) => read(p, [
    [/^Triangle ([A-Z]{3}) is similar to triangle ([A-Z]{3})\. How long is ([A-Z]{2})\?$/, (a, b, want) => {
      const f = seen(d), mate = (on: string) => [...on].map((c) => (a.includes(c) ? b[a.indexOf(c)] : a[b.indexOf(c)])).join(''), sides = [0, 1, 2].map((i) => a[i] + a[(i + 1) % 3]), whole = sides.find((s) => f.has(s) && f.has(mate(s)) && f.side(s) !== '?' && f.side(mate(s)) !== '?')!, k = sideOf(f, mate(want))
      const [x, y] = a.includes(want[0]) ? [sideOf(f, whole), sideOf(f, mate(whole))] : [sideOf(f, mate(whole)), sideOf(f, whole)]
      return frac(k * x, y)
    }],
    [/^An? (\d+) ft .+ has an? (\d+) ft shadow when an? .+ has an? (\d+) ft shadow\. How many feet tall is the .+\?$/, (h, s, t) => seek((k) => k * +s === +h * +t, 1, 2000)],
    [/^How long is ([A-Z]{2})\?$/, (want) => {
      const [tri] = find(d, cut), f = seen(d), top = tri[0], other = want === 'MN' || want === 'NM' ? tri.slice(1) : 'MN'
      if (!f.parallel.length || !f.has(`${top}M`) || !f.has(`M${tri[1]}`) || !f.has(other)) throw new Error('no small triangle')
      const small = sideOf(f, `${top}M`), big = small + sideOf(f, `M${tri[1]}`)
      return other === 'MN' ? frac(sideOf(f, 'MN') * big, small) : frac(sideOf(f, other) * small, big)
    }],
  ]),
  'ma.s18.11': (p, d) => read(p, [
    [/^(?:([A-Z]{2}) is (\d+) long\. )?How long is ([A-Z]{2})\?$/, (side, long, want) => {
      const [tri] = find(d, cut), f = seen(d), top = tri[0]
      if (f.sides.length === 2) { const third = tri.slice(1); return want === 'MN' ? frac(sideOf(f, third), 2) : frac(2 * sideOf(f, 'MN')) }
      if (!f.parallel.length || f.has('MN')) throw new Error('not that figure')
      // Each side is cut in the same way: the first part is the same share of the whole.
      const part = (on: string) => (f.has(on) && f.side(on) !== '?' ? sideOf(f, on) : null)
      if (side) { const m = sideOf(f, `${top}M`), b = sideOf(f, `M${tri[1]}`), near = frac(+long * m, m + b); return want === `${top}N` ? near : frac(+long * b, m + b) }
      const ends = { M: [part(`${top}M`), part(`M${tri[1]}`)], N: [part(`${top}N`), part(`N${tri[2]}`)] }
      return seek((x) => { const v = (y: number | null) => y ?? x; return v(ends.M[0]) * v(ends.N[1]) === v(ends.M[1]) * v(ends.N[0]) }, 1, 2000)
    }],
    [/^MN and the third side have labels\. What is x\?$/, () => { const [tri] = find(d, cut), f = seen(d); return solveX((x) => 2 * withX(f.side('MN'), x) === withX(f.side(tri.slice(1)), x)) }],
  ]),
  'ma.s18.12': (p, d) => read(p, [
    [/^G is the centroid\. (?:([A-Z]M) is (\d+) long\. )?How long is ([A-Z]G|GM|[A-Z]M)\?$/, (_, long, want) => {
      const f = seen(d), [top] = find(d, /two of its medians, ([A-Z])M and/), read = (on: string) => (f.has(on) && f.side(on) !== '?' ? sideOf(f, on) : null)
      // The part by the corner is twice the part by the side: try every size for the small one.
      const small = seek((k) => { const v: Record<string, number> = { [`${top}G`]: 2 * k, GM: k, [`${top}M`]: 3 * k }; return (!long || v[`${top}M`] === +long) && [`${top}G`, 'GM', `${top}M`].every((on) => read(on) === null || read(on) === v[on]) }, 1, 500)
      return frac(Number(small.p) * (want === 'GM' ? 1 : want === `${top}G` ? 2 : 3))
    }],
    [/^Which center (.+)\?$/, (what) => { const hit = Object.entries({ Centroid: /medians? |balance/, Incenter: /angle bisectors|all three sides|fits inside/, Circumcenter: /perpendicular bisectors|three corners/, Orthocenter: /altitudes|heights/ }).filter(([, re]) => re.test(what)); if (hit.length !== 1) throw new Error(what); return hit[0][0] }],
    [/^O is the triangle’s circumcenter\. O([A-Z]) and O([A-Z]) have labels\. What is x\?$/, (u, v) => { const f = seen(d), [a, b] = find(d, /Lines join O to ([A-Z]) and to ([A-Z])/); if (a + b !== u + v) throw new Error('other labels'); return solveX((x) => withX(f.side(`O${a}`), x) === withX(f.side(`O${b}`), x)) }],
    [/^A triangle has corners (.+)\. What point is its (centroid|circumcenter)\?$/, (s, which) => {
      const ps = pts(s)
      return (answer) => {
        const c = place(answer)
        if (which === 'circumcenter') return ps.every((q) => close(dist(q, c), dist(ps[0], c)))
        // Lines from the centroid to the corners cut the triangle into three equal parts.
        return ps.every((q, i) => close(areaOf([q, ps[(i + 1) % 3], c]) * 3, areaOf(ps)))
      }
    }],
    [/^I is the incenter\. How many degrees is angle ([A-Z]+)\?$/, (want) => {
      const f = seen(d), [tri] = find(d, /^Triangle ([A-Z]{3}), with I inside it/), top = tri[0]
      // Halves of the two other angles make a triangle with the angle at I.
      if (want.length === 3) return frac(180 - (180 - count(f.angle(top))) / 2)
      return seek((k) => 180 - (180 - k) / 2 === count(f.angle(`${tri[1]}I${tri[2]}`)), 1, 179)
    }],
  ]),
  'ma.s18.13': (p, d) => read(p, [
    [/^How many degrees is angle ([A-Z])\?$/, (want) => { const [name] = find(d, /^Parallelogram ([A-Z]{4})\./), f = seen(d), known = [...name].find((c) => c !== want && f.hasAngle(c))!; return frac((name.indexOf(want) - name.indexOf(known)) % 2 ? 180 - count(f.angle(known)) : count(f.angle(known))) }],
    [/^(?:([A-Z]{2}) is (\d+) long\. )?How long is ([A-Z]{2})\?$/, (_, long, want) => {
      const flat = /^Trapezoid ([A-Z]{4})\. M is on/.exec(d), f = seen(d)
      if (flat) { const [A, B, C, D] = flat[1], [p1, p2] = f.parallel[0]; if (![A + B, B + A].includes(p1) || ![C + D, D + C].includes(p2)) throw new Error('not that trapezoid'); return want === 'MN' ? frac(sideOf(f, p1) + sideOf(f, p2), 2) : frac(2 * sideOf(f, 'MN') - sideOf(f, want === p1 ? p2 : p1)) }
      const [name] = find(d, /^Parallelogram ([A-Z]{4}), with its diagonals/)
      if (want.includes('E')) return frac(long ? +long / 2 : sideOf(f, [name[(name.indexOf(want.replace('E', '')) + 2) % 4], 'E'].join('')))
      return frac(2 * [...want].map((c) => (f.has(`${c}E`) && f.side(`${c}E`) !== '?' ? sideOf(f, `${c}E`) : 0)).find((x) => x)!)
    }],
    [/^([A-Z]{4}) is a rectangle, and [A-Z]{2} is (\d+) long\. What is x\?$/, (_, long) => { const f = seen(d), [half] = all(d, /([A-Z]E) is \d*x/)[0]; return solveX((x) => 2 * withX(f.side(half), x) === +long) }],
    [/^The labels are in degrees\. What is x\?$/, () => { const [name] = find(d, /^Parallelogram ([A-Z]{4})\./), f = seen(d), [a, b] = [...name].filter((c) => f.hasAngle(c)); return solveX((x) => { const u = withX(f.angle(a), x), v = withX(f.angle(b), x); return u > 0 && v > 0 && ((name.indexOf(a) - name.indexOf(b)) % 2 ? u + v === 180 : u === v) }) }],
    [/^The labels are lengths\. What is x\?$/, () => { find(d, /^Parallelogram/); const f = seen(d), [a, b] = all(d, /([A-Z]{2}) is (?:\d|x)/).map(([s]) => f.side(s)); return solveX((x) => withX(a, x) === withX(b, x) && withX(a, x) > 0) }],
    [/^([A-Z]{4}) is a rhombus\. How many degrees is angle ([A-Z]{3})\?$/, (name, want) => {
      const f = seen(d), [known] = find(d, /Angle ([A-Z]{3}) is \d+°/), half = count(f.angle(known))
      // Built from its diagonals, which cross at a right angle.
      const v = known[1], i = name.indexOf(v), h = Math.tan((half * Math.PI) / 180), at: Record<string, P> = { E: { x: 0, y: 0 }, [name[i]]: { x: -1, y: 0 }, [name[(i + 2) % 4]]: { x: 1, y: 0 }, [name[(i + 1) % 4]]: { x: 0, y: h }, [name[(i + 3) % 4]]: { x: 0, y: -h } }
      return frac(Math.round(angleAt(at[want[0]], at[want[1]], at[want[2]])))
    }],
    [/^([A-Z]{4}) is a kite\. How many degrees is angle ([A-Z])\?$/, (name, want) => { const f = seen(d), sides = f.sides.map((g) => [...g[0]].find((c) => g[1].includes(c))!), equal = [...name].filter((c) => !sides.includes(c)), known = (c: string) => (f.hasAngle(c) && f.angle(c) !== '?' ? count(f.angle(c)) : null), side = known(equal[0]) ?? known(equal[1]); return equal.includes(want) ? (side !== null ? frac(side) : frac(360 - known(sides[0])! - known(sides[1])!, 2)) : frac(360 - 2 * side! - known(sides.find((c) => c !== want)!)!) }],
    [/^A four-sided shape: (.+)\. What’s its most exact name\?$/, (what) => {
      const has4 = (re: RegExp) => re.test(what)
      if (has4(/exactly one pair/)) return 'Trapezoid'
      if (has4(/side by side/) || has4(/only one .*diagonal|one diagonal/)) return 'Kite'
      const equalSides = has4(/four equal sides|(?:are|and) perpendicular/) && !has4(/aren’t perpendicular/), square = has4(/four (?:right angles|square corners)|diagonals .*(?:are|and) equal/) && !has4(/corners that aren’t square|aren’t equal/)
      return equalSides && square ? 'Square' : equalSides ? 'Rhombus' : square ? 'Rectangle' : 'Parallelogram'
    }],
  ]),
  'ma.s18.15': (p) => read(p, [
    [/^A (\(.+?\)), B (\(.+?\)), C (\(.+?\)), D (\(.+?\))\. Is AB (parallel|perpendicular) to CD\?$/, (a, b, c, e, how) => { const [A, B, C, D] = pts(a + b + c + e), u = step(A, B), v = step(C, D); return how === 'parallel' ? u.x * v.y === u.y * v.x : u.x * v.x + u.y * v.y === 0 }],
    [/^(.+)\. What k makes ([A-D])([A-D]) (parallel|perpendicular) to ([A-D])([A-D])\?$/, (s, a, b, how, c, e) => {
      const at = Object.fromEntries(all(s, /([A-D]) \((−?\d+|k), (−?\d+|k)\)/).map(([k, x, y]) => [k, [x, y]]))
      return seek((k) => { const [P1, P2, P3, P4] = [a, b, c, e].map((q) => { const [x, y] = at[q].map((v) => (v === 'k' ? k : n(v))); return { x, y } }), u = step(P1, P2), v = step(P3, P4); return (u.x || u.y) !== 0 && (v.x || v.y) !== 0 && (how === 'parallel' ? u.x * v.y === u.y * v.x : u.x * v.x + u.y * v.y === 0) }, -200, 200)
    }],
    [/^ABCD is a parallelogram with A (.+), B (.+) and C (.+)\. (What point is D|At what point do its diagonals cross)\?$/, (a, b, c, what) => { const [A, B, C] = pts(a + b + c); return (answer) => { const q = place(answer); return what.startsWith('What') ? same(step(B, A), step(C, q)) : same(step(A, q), step(q, C)) } }],
    [/^ABCD is a parallelogram: A (.+), B (.+), C (.+), D (.+)\. What’s its most exact name\?$/, (a, b, c, e) => { const [A, B, C, D] = pts(a + b + c + e), rhombus = close(dist(A, B), dist(B, C)), rect = close(dist(A, C), dist(B, D)); return rhombus && rect ? 'Square' : rhombus ? 'Rhombus' : rect ? 'Rectangle' : 'Parallelogram' }],
  ]),
}
