// Strand 17: angles, lengths, areas and volumes. Pictures are drawn to scale
// from the numbers here (src/diagram). An answer with π in it is asked for as
// "? × π", or with 3.14 given for π, so exact arithmetic settles every one.

import type { Corner, Diagram, Flat, Solid } from '../../diagram/types.ts'
import { cmp, dec } from '../dec.ts'
import type { Rng } from '../../engine/rng.ts'
import { D, dadd, ddiv, dmul, drawn, end, frac, list, n, num, S, say, scaled, slip, str, until, yesNo, type Dec } from './build.ts'
import { storySkill } from './story.ts'
import type { MathGenerator, Slip } from './types.ts'

const UNITS = { cm: 'centimeters', m: 'meters', in: 'inches', ft: 'feet' } as const
type Unit = keyof typeof UNITS
const unit = (r: Rng): Unit => r.pick(['cm', 'm', 'in', 'ft'] as const)
const deg = (x: number) => `${x}°`
const PI = dec('3.14')
/** Rounded half up to a tenth. */
const tenth = (v: Dec): Dec => { const t = dmul(v, dec(10)), whole = 10n ** BigInt(t.s); return scaled(Number((t.n * 2n + whole) / (2n * whole)), 1) }
/** Right triangles with whole sides: short, long, longest. */
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]] as const
const triple = (r: Rng, most: number): [number, number, number] => until(() => { const [a, b, c] = r.pick(TRIPLES); return c <= most ? (r.bool() ? [a, b, c] : [b, a, c]) : null })

// ---------- angles with an x in them ----------

/** a·x + b, as a label: "3x + 10". */
const linear = (a: number, b: number): string => `${a === 1 ? '' : a}x${b === 0 ? '' : ` ${b < 0 ? '−' : '+'} ${Math.abs(b)}`}`
interface Part { a: number; b: number }
const at = (p: Part, x: number) => p.a * x + p.b
const label = (p: Part): string => (p.a === 0 ? deg(p.b) : linear(p.a, p.b))
const pack = (ps: readonly Part[]): string[] => ps.map((p) => `${p.a} ${p.b}`)
const unpack = (xs: readonly string[]): Part[] => xs.map((s) => { const [a, b] = s.split(' ').map(Number); return { a, b } })
/** The lines that solve "these add to a total" for x. */
function solveLines(ps: readonly Part[], sum: number, why: string, x: number): string[] {
  const a = ps.reduce((s, p) => s + p.a, 0), b = ps.reduce((s, p) => s + p.b, 0)
  return [
    `${why}: ${ps.map((p) => (p.a === 0 ? String(p.b) : linear(p.a, p.b))).join(' + ')} is ${sum}.`,
    ...(ps.length > 1 ? [`Put the x’s together and the numbers together: ${linear(a, b)} is ${sum}.`] : []),
    ...(b === 0 ? [] : [`${b < 0 ? 'Add' : 'Take away'} ${Math.abs(b)}: ${linear(a, 0)} is ${sum} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${sum - b}.`]),
    a === 1 ? `So x is ${x}.` : `Divide by ${a}: ${sum - b} ÷ ${a} = ${x}`,
  ]
}

// ---------- 17.02 Types of angles and measuring them ----------

const TYPES = { acute: 'less than 90°', obtuse: 'more than 90° and less than 180°' } as const

const S1702: MathGenerator = {
  id: 'ma.s17.02', v: 1, softTime: [6, 14, 18],
  when: 'Saying how wide an angle opens, in degrees.',
  idea: 'A full turn is 360°, a straight line is 180° and a square corner is 90°, a right angle. Less than 90° is acute, and between 90° and 180° is obtuse. On a protractor, an angle is the difference between where its two sides cross the scale.',
  gen(r, tier) {
    if (tier === 1) {
      const size = until(() => { const x = r.bool(0.5) ? r.int(72, 108) : r.int(20, 170); return x !== 90 ? x : null }), type = r.pick(['acute', 'obtuse'] as const)
      return drawn(yesNo(this.id, tier, { size, type }, `Is this angle ${type}?`, type === 'acute' ? size < 90 : size > 90), { kind: 'angles', make: 'open', start: r.int(0, 11) * 30, sizes: [size], texts: [deg(size)] })
    }
    if (tier === 2) {
      const [lo, hi] = until(() => { const lo = 5 * r.int(2, 28), hi = 5 * r.int(6, 34); return hi - lo >= 25 && hi - lo !== 180 - hi ? [lo, hi] : null }), swap = r.bool()
      return drawn(num(this.id, tier, { lo, hi }, 'How many degrees is the marked angle?', hi - lo), { kind: 'protractor', sides: swap ? [hi, lo] : [lo, hi] })
    }
    const k = r.pick([2, 3, 3] as const)
    const sizes = until(() => { const xs = Array.from({ length: k }, () => 5 * r.int(8, 40)), last = 360 - xs.slice(1).reduce((a, b) => a + b, 0); const all = [last, ...xs.slice(1)]; return last >= 40 && last <= 300 && all.every((x) => Math.abs(x - 180) > 10) ? r.shuffle(all) : null })
    const q = r.int(0, sizes.length - 1)
    return drawn(num(this.id, tier, { sizes: sizes.map(String), q }, 'How many degrees is the angle marked ?', sizes[q]), { kind: 'angles', make: 'around', start: r.int(0, 11) * 30, sizes, texts: sizes.map((x, i) => (i === q ? '?' : deg(x))) })
  },
  steps(p) {
    if (p.tier === 1) {
      const size = n(p, 'size'), type = str(p, 'type') as keyof typeof TYPES, yes = type === 'acute' ? size < 90 : size > 90
      return [say(`${type === 'acute' ? 'An acute' : 'An obtuse'} angle is ${TYPES[type]}.`), end(`This one is ${size}°, so ${yes ? 'yes' : `no, it’s ${size < 90 ? 'acute' : 'obtuse'}`}.`, p)]
    }
    if (p.tier === 2) { const lo = n(p, 'lo'), hi = n(p, 'hi'); return [say(`Its sides cross the scale at ${lo} and ${hi}.`), end(`The angle is the difference: ${hi} − ${lo} = ${hi - lo}`, p)] }
    const q = n(p, 'q'), others = list(p, 'sizes').map(Number).filter((_, i) => i !== q), sum = others.reduce((a, b) => a + b, 0)
    return [say(`All the way around a point is 360°.`), ...(others.length > 1 ? [say(`The others add to ${others.join(' + ')} = ${sum}.`)] : []), end(`360 − ${sum} = ${360 - sum}`, p)]
  },
  slips(p) {
    if (p.tier === 1) return []
    if (p.tier === 2) { const lo = n(p, 'lo'), hi = n(p, 'hi'); return [slip(hi, `That reads one side only. The other side is at ${lo}, not 0.`), slip(180 - hi, 'That measures from the wrong end of the scale. Use the two places where the sides cross it.'), slip(180 - lo, 'That measures from the wrong end of the scale. Use the two places where the sides cross it.'), slip(hi - lo + 5, 'One small tick off. Each small tick is 5°.'), slip(hi - lo - 5, 'One small tick off. Each small tick is 5°.')] }
    const q = n(p, 'q'), sum = list(p, 'sizes').map(Number).filter((_, i) => i !== q).reduce((a, b) => a + b, 0)
    return [slip(180 - sum, 'That uses 180°, which is a straight line. All the way around is 360°.'), slip(sum - 180, 'That uses 180°, which is a straight line. All the way around is 360°.'), slip(sum, 'That’s what the other angles add to. Take it from 360°.')]
  },
}

// ---------- 17.03 Complementary, supplementary and vertical angles ----------

const S1703: MathGenerator = {
  id: 'ma.s17.03', v: 1, softTime: [8, 11, 28],
  when: 'Finding an angle from the ones beside it or across from it.',
  idea: 'Two angles that fill a right angle add to 90° (complementary). Two that fill a straight line add to 180° (supplementary). Where two lines cross, the angles across from each other are equal, because each one makes 180° with the same neighbor.',
  gen(r, tier) {
    const start = r.pick([0, 0, 0, 15, 30, 330, 345])
    if (tier === 3) {
      const make = r.pick(['right', 'straight', 'straight', 'cross'] as const), sum = make === 'right' ? 90 : 180
      const [ps, x] = until((): [Part[], number] | null => {
        const x = r.int(8, 50), a = r.int(1, 5), b = r.pick([0, 0, 5, 10, 15, 20, -10]), one = { a, b }
        if (make === 'cross') { const v = at(one, x); return a > 1 && v >= 40 && v <= 140 && v !== 90 && v !== x ? [[one, { a: 0, b: v }], x] : null }
        const c = r.int(1, 4), d = sum - at(one, x) - c * x, two = { a: c, b: d }
        return Math.abs(d) <= 40 && d % 5 === 0 && (a !== c || b !== d) && [one, two].every((q) => at(q, x) >= (make === 'right' ? 36 : 48)) ? [[one, two], x] : null
      })
      const sizes = make === 'cross' ? [at(ps[0], x), 180 - at(ps[0], x), at(ps[0], x), 180 - at(ps[0], x)] : ps.map((q) => at(q, x))
      const texts = make === 'cross' ? [label(ps[0]), null, label(ps[1]), null] : ps.map(label)
      return drawn(num(this.id, tier, { make, parts: pack(ps), x }, 'The labels are in degrees. What is x?', x), { kind: 'angles', make, start: make === 'right' && start > 180 ? 0 : start, sizes, texts })
    }
    if (tier === 1) {
      const make = r.bool() ? 'right' : 'straight', sum = make === 'right' ? 90 : 180, a = until(() => { const a = r.int(26, sum - 26); return a * 2 !== sum ? a : null }), first = r.bool()
      return drawn(num(this.id, tier, { make, known: [String(a)], sum }, 'How many degrees is the angle marked ?', sum - a), { kind: 'angles', make, start, sizes: first ? [a, sum - a] : [sum - a, a], texts: first ? [deg(a), '?'] : ['?', deg(a)] })
    }
    if (r.bool(0.65)) {
      const a = until(() => { const a = r.int(30, 150); return Math.abs(a - 90) > 4 ? a : null }), across = r.bool(0.4), sizes = [a, 180 - a, a, 180 - a]
      return drawn(num(this.id, tier, { make: across ? 'across' : 'beside', known: [String(a)], sum: 180 }, 'How many degrees is the angle marked ?', across ? a : 180 - a), { kind: 'angles', make: 'cross', start: r.pick([0, 15, 30, 340]), sizes, texts: [deg(a), across ? null : '?', across ? '?' : null, null] })
    }
    const make = r.bool(0.8) ? 'straight' : 'right', sum = make === 'right' ? 90 : 180, low = make === 'right' ? 26 : 30
    const known = until(() => { const a = r.int(low, sum - 2 * low), b = r.int(low, sum - 2 * low); return sum - a - b >= low ? [a, b] : null }), q = r.int(0, 2), sizes = [...known.slice(0, q), sum - known[0] - known[1], ...known.slice(q)]
    return drawn(num(this.id, tier, { make, known: known.map(String), sum }, 'How many degrees is the angle marked ?', sizes[q]), { kind: 'angles', make, start: 0, sizes, texts: sizes.map((x, i) => (i === q ? '?' : deg(x))) })
  },
  steps(p) {
    const make = str(p, 'make')
    if (p.tier === 3) {
      const ps = unpack(list(p, 'parts')), x = n(p, 'x')
      const lines = make === 'cross' ? solveLines([ps[0]], ps[1].b, 'Angles across from each other are equal', x) : solveLines(ps, make === 'right' ? 90 : 180, make === 'right' ? 'Together they fill a right angle, 90°' : 'Together they fill a straight line, 180°', x)
      return [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)]
    }
    const known = list(p, 'known').map(Number), sum = n(p, 'sum'), a = known[0]
    if (make === 'across') return [end(`It’s straight across from the ${a}° angle, so it’s equal to it: ${a}°.`, p)]
    const why = make === 'right' ? 'The angles fill a right angle, so they add to 90°.' : make === 'beside' ? 'It’s beside the marked angle on a straight line, so the two add to 180°.' : 'The angles fill a straight line, so they add to 180°.'
    return [say(why), end(`${sum} − ${known.join(' − ')} = ${known.reduce((s, x) => s - x, sum)}`, p)]
  },
  slips(p) {
    const make = str(p, 'make')
    if (p.tier === 3) {
      const ps = unpack(list(p, 'parts')), x = n(p, 'x'), out: Slip[] = [slip(at(ps[0], x), 'That’s the whole angle. The question asks for x.')]
      if (make !== 'cross') { const a = ps[0].a + ps[1].a, b = ps[0].b + ps[1].b; out.push(slip(frac((make === 'right' ? 180 : 90) - b, a), make === 'right' ? 'That uses 180°. The square corner says these fill 90°.' : 'That uses 90°. These fill a straight line, which is 180°.')); if (ps[1].a > 0) out.push(slip(at(ps[1], x), 'That’s one of the angles. The question asks for x.')) } else out.push(slip(frac(180 - ps[1].b - ps[0].b, ps[0].a), 'That makes them add to 180°. Angles across from each other are equal.'))
      return out
    }
    const known = list(p, 'known').map(Number), sum = n(p, 'sum'), left = known.reduce((s, x) => s - x, sum), a = known[0]
    if (make === 'across') return [slip(180 - a, 'That’s the angle beside it. The one straight across is equal.'), slip(90 - a, 'Angles across from each other are equal, with nothing to take away.')]
    const other = left + (sum === 90 ? 90 : -90)
    return [
      slip(other, sum === 90 ? 'That uses 180°. The square corner says they fill 90°.' : 'That uses 90°. A straight line is 180°.'),
      ...(make === 'beside' ? [slip(a, 'That’s the angle straight across. The one beside it makes 180° with it.')] : []),
      ...(known.length > 1 ? [slip(sum - a, 'That leaves out one of the marked angles.'), slip(sum - known[1], 'That leaves out one of the marked angles.')] : []),
    ]
  },
}

// ---------- 17.04 Parallel lines and transversals ----------

const CORNERS: readonly Corner[] = ['above left', 'above right', 'below left', 'below right']
/** The angle in a corner, for a crossing line at this slant. */
const cornerSize = (c: Corner, slant: number): number => (c === 'above right' || c === 'below left' ? slant : 180 - slant)
const matches = (a: Corner, b: Corner): boolean => cornerSize(a, 50) === cornerSize(b, 50)

const S1704: MathGenerator = {
  id: 'ma.s17.04', v: 1, softTime: [8, 12, 28],
  when: 'Carrying an angle from one parallel line to another.',
  idea: 'A line crosses two parallel lines at the same angle both times, so the four angles at one crossing repeat at the other. That leaves only two sizes: the smaller ones all match, the bigger ones all match, and one of each adds to 180°.',
  gen(r, tier) {
    const slant = until(() => { const s = r.int(42, 138); return Math.abs(s - 90) > 8 ? s : null })
    const [a, b] = until(() => { const a = r.pick(CORNERS), b = r.pick(CORNERS); return tier === 1 ? (matches(a, b) ? [a, b] : null) : tier === 2 ? (!matches(a, b) || r.bool(0.35) ? [a, b] : null) : [a, b] }), top = r.bool()
    const known = cornerSize(a, slant), want = cornerSize(b, slant), lines = top ? (['top', 'bottom'] as const) : (['bottom', 'top'] as const)
    const draw = (t: string, u: string): Diagram => ({ kind: 'parallels', slant, marks: [{ line: lines[0], corner: a, text: t }, { line: lines[1], corner: b, text: u }] })
    if (tier < 3) return drawn(num(this.id, tier, { a, b, known, want }, 'The two lines with arrows are parallel. How many degrees is the angle marked ?', want), draw(deg(known), '?'))
    const [part, x] = until((): [Part, number] | null => { const m = r.int(2, 6), c = r.pick([0, 5, 10, 15, 20, -5, -10]), x = (want - c) / m; return Number.isInteger(x) && x >= 6 && x !== known ? [{ a: m, b: c }, x] : null })
    return drawn(num(this.id, tier, { a, b, known, want, part: pack([part]), x }, 'The two lines with arrows are parallel. The labels are in degrees. What is x?', x), draw(deg(known), label(part)))
  },
  steps(p) {
    const a = str(p, 'a') as Corner, b = str(p, 'b') as Corner, known = n(p, 'known'), want = n(p, 'want'), same = matches(a, b)
    const why = a === b ? 'They’re in the same corner of each crossing, so they’re equal.' : same ? `The ${a} corner matches the ${b} one, straight across, and both crossings are the same. So they’re equal.` : `At one crossing, the ${a} and ${b} corners are side by side on a straight line. Both crossings are the same, so these two add to 180°.`
    const size = same ? `The marked angle is ${want}°.` : `180 − ${known} = ${want}`
    if (p.tier < 3) return [say(why), end(size, p)]
    const x = n(p, 'x'), lines = solveLines(unpack(list(p, 'part')), want, 'So', x).map((l) => l.replace('So: ', 'So '))
    return [say(why), ...(same ? [] : [say(size)]), ...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)]
  },
  slips(p) {
    const known = n(p, 'known'), want = n(p, 'want'), same = known === want
    const mixed = same ? 'These two match, so they’re equal. One is the small angle at its crossing, and so is the other, or both are the big one.' : 'These two don’t match: one is the small angle at its crossing and the other is the big one. They add to 180°.'
    if (p.tier < 3) return [slip(same ? 180 - known : known, mixed), slip(90 - known, 'That uses 90°. A straight line is 180°.')]
    const [q] = unpack(list(p, 'part'))
    return [slip(frac(180 - want - q.b, q.a), mixed), slip(want, 'That’s the whole angle. The question asks for x.')]
  },
}

// ---------- 17.05 Angles in a triangle ----------

const S1705: MathGenerator = {
  id: 'ma.s17.05', v: 1, softTime: [9, 13, 30],
  when: 'Finding a triangle’s last angle from the other two.',
  idea: 'The three angles in any triangle add to 180°. Tear off the corners and they fit along a straight line. So the outside angle, where a side carries on past a corner, equals the two far inside angles added together.',
  gen(r, tier) {
    const trio = (low: number) => until((): [number, number, number] | null => { const a = r.int(low, 120), b = r.int(low, 120), c = 180 - a - b; return c >= low && c <= 125 && new Set([a, b, c]).size === 3 ? [a, b, c] : null })
    if (tier === 1) {
      const angles = trio(28), q = r.int(0, 2), texts = angles.map((x, i) => (i === q ? '?' : deg(x))) as [string, string, string]
      return drawn(num(this.id, tier, { ask: 'inside', known: angles.filter((_, i) => i !== q).map(String) }, 'How many degrees is the angle marked ?', angles[q]), { kind: 'triangle', angles, texts })
    }
    if (tier === 2) {
      const [a, b, c] = until(() => { const t = trio(30); return t[1] <= 110 && t[1] >= 40 ? t : null }), out = 180 - b, ask = r.pick(['outside', 'far', 'far'] as const)
      if (ask === 'outside') return drawn(num(this.id, tier, { ask, known: [String(a), String(c)] }, 'How many degrees is the angle marked ?', out), { kind: 'triangle', angles: [a, b, c], texts: [deg(a), null, deg(c)], outside: '?' })
      const top = r.bool(), [given, want] = top ? [a, c] : [c, a]
      return drawn(num(this.id, tier, { ask, known: [String(out), String(given)] }, 'How many degrees is the angle marked ?', want), { kind: 'triangle', angles: [a, b, c], texts: top ? [deg(a), null, '?'] : ['?', null, deg(c)], outside: deg(out) })
    }
    const [ps, x] = until((): [Part[], number] | null => {
      const x = r.int(8, 45), kinds = r.pick(['two', 'three'] as const), one = { a: r.int(1, 4), b: r.pick([0, 0, 5, 10, 20]) }, two = { a: r.int(1, 4), b: r.pick([0, 5, 10, -5, 15]) }
      const rest = 180 - at(one, x) - at(two, x), three = kinds === 'two' ? { a: 0, b: rest } : { a: 1, b: rest - x }
      const sizes = [at(one, x), at(two, x), rest]
      return sizes.every((v) => v >= 42 && v <= 96) && (kinds === 'two' || (Math.abs(three.b) <= 40 && three.b % 5 === 0)) && new Set([one, two, three].map(label)).size === 3 ? [r.shuffle([one, two, three]), x] : null
    })
    return drawn(num(this.id, tier, { ask: 'x', parts: pack(ps), x }, 'The labels are in degrees. What is x?', x), { kind: 'triangle', angles: ps.map((q) => at(q, x)) as [number, number, number], texts: ps.map(label) as [string, string, string] })
  },
  steps(p) {
    const ask = str(p, 'ask')
    if (ask === 'x') { const x = n(p, 'x'), lines = solveLines(unpack(list(p, 'parts')), 180, 'The three angles add to 180°', x); return [...lines.slice(0, -1).map(say), end(lines.at(-1)!, p)] }
    const [a, b] = list(p, 'known').map(Number)
    if (ask === 'inside') return [say(`The two you know add to ${a} + ${b} = ${a + b}.`), end(`All three add to 180°: 180 − ${a + b} = ${180 - a - b}`, p)]
    if (ask === 'outside') return [say('The outside angle equals the two far inside angles together.'), end(`${a} + ${b} = ${a + b}`, p)]
    return [say(`The outside angle, ${a}°, equals the two far inside angles together, and one of them is ${b}°.`), end(`${a} − ${b} = ${a - b}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask')
    if (ask === 'x') { const ps = unpack(list(p, 'parts')), x = n(p, 'x'), a = ps.reduce((s, q) => s + q.a, 0), b = ps.reduce((s, q) => s + q.b, 0); return [slip(frac(180, a), 'That leaves out the plain numbers. Take them from 180 first.'), slip(frac(360 - b, a), 'That uses 360°. The angles in a triangle add to 180°.'), ...ps.filter((q) => q.a).map((q) => slip(at(q, x), 'That’s one of the angles. The question asks for x.'))] }
    const [a, b] = list(p, 'known').map(Number)
    if (ask === 'inside') return [slip(a + b, 'That’s what the two known angles add to. Take it from 180°.'), slip(360 - a - b, 'That uses 360°. The angles in a triangle add to 180°.')]
    if (ask === 'outside') return [slip(180 - a - b, 'That’s the inside angle at that corner. The outside one is the rest of the straight line.'), slip(360 - a - b, 'The outside angle is the two far inside angles added together.')]
    return [slip(180 - a, 'That’s the inside angle beside the outside one. The question is about a far corner.'), slip(180 - a - b, 'The outside angle isn’t inside the triangle, so these don’t add to 180° with it.'), slip(a + b, 'That adds. The outside angle is already the two far ones together, so subtract.')]
  },
}

// ---------- 17.06 Angles in a polygon ----------

const NAMES: Record<number, string> = { 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon' }
const many = (k: number) => NAMES[k] ?? `polygon with ${k} sides`
const EVEN = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40]

const S1706: MathGenerator = {
  id: 'ma.s17.06', v: 1, softTime: [12, 18, 28],
  when: 'Working out angles in shapes with more than three sides.',
  idea: 'Draw lines from one corner and a shape with n sides splits into n − 2 triangles, so its inside angles add to 180° × (n − 2). Walk around the outside instead and you turn once, so the outside angles always add to 360°.',
  gen(r, tier) {
    if (tier === 1) { const k = r.int(4, 30); return num(this.id, tier, { ask: 'sum', k }, `What do the inside angles of a ${many(k)} add up to, in degrees?`, 180 * (k - 2)) }
    if (tier === 2) {
      const k = r.pick(EVEN), ask = r.pick(['inside', 'inside', 'outside'] as const)
      return num(this.id, tier, { ask, k }, `All the angles of a polygon with ${k} sides are equal. How many degrees is each ${ask} angle?`, ask === 'outside' ? 360 / k : 180 - 360 / k)
    }
    if (r.bool()) { const k = r.pick(EVEN), inside = r.bool(); return num(this.id, tier, { ask: 'sides', k, from: inside ? 'inside' : 'outside' }, `Each ${inside ? 'inside' : 'outside'} angle of a polygon is ${inside ? 180 - 360 / k : 360 / k}°. How many sides does it have?`, k) }
    const k = r.int(4, 6), known = until(() => { const xs = Array.from({ length: k - 1 }, () => 5 * r.int(13, 30)), last = 180 * (k - 2) - xs.reduce((a, b) => a + b, 0); return last >= 60 && last < 170 ? xs : null })
    return num(this.id, tier, { ask: 'last', k, known: known.map(String) }, `A ${many(k)} has angles of ${known.slice(0, -1).map(deg).join(', ')} and ${deg(known.at(-1)!)}. How many degrees is its last angle?`, 180 * (k - 2) - known.reduce((a, b) => a + b, 0))
  },
  steps(p) {
    const ask = str(p, 'ask'), k = n(p, 'k'), split = (name = 'It') => say(`${name} splits into ${k} − 2 = ${k - 2} triangle${k === 3 ? '' : 's'}, each worth 180°.`)
    if (ask === 'sum') return [split(), end(`180 × ${k - 2} = ${S(180 * (k - 2))}`, p)]
    if (ask === 'outside') return [say('The outside angles add to one full turn, 360°.'), end(`Share it among ${k} corners: 360 ÷ ${k} = ${360 / k}`, p)]
    if (ask === 'inside') return [say(`The outside angles add to 360°, so each is 360 ÷ ${k} = ${360 / k}.`), end(`Inside and outside make a straight line: 180 − ${360 / k} = ${180 - 360 / k}`, p)]
    if (ask === 'sides') { const e = 360 / k; return [...(str(p, 'from') === 'inside' ? [say(`The outside angle is the rest of the straight line: 180 − ${180 - e} = ${e}`)] : []), end(`The outside angles add to 360°, so count how many fit: 360 ÷ ${e} = ${k}`, p)] }
    const known = list(p, 'known').map(Number), sum = known.reduce((a, b) => a + b, 0)
    return [split(`A ${many(k)}`), say(`So its angles add to 180 × ${k - 2} = ${180 * (k - 2)}.`), end(`${180 * (k - 2)} − ${sum} = ${180 * (k - 2) - sum}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), k = n(p, 'k')
    if (ask === 'sum') return [slip(180 * k, `That uses ${k} triangles. Lines from one corner make 2 fewer than the number of sides.`), slip(180 * (k - 1), 'Lines from one corner make 2 fewer triangles than the number of sides, not 1 fewer.'), slip(360, 'That’s what the outside angles add to.')]
    if (ask === 'outside') return [slip(180 - 360 / k, 'That’s the inside angle.'), slip(frac(180, k), 'That shares 180°. The outside angles add to a full turn, 360°.')]
    if (ask === 'inside') return [slip(360 / k, 'That’s the outside angle. Take it from 180° for the inside one.'), slip(180 * (k - 2), 'That’s all the inside angles together. Divide by how many there are.'), slip(frac(180, k), `That shares 180° among the corners. The inside angles add to ${180 * (k - 2)}°.`)]
    if (ask === 'sides') return str(p, 'from') === 'inside' ? [slip(frac(360 * k, 180 * k - 360), 'That divides 360 by the inside angle. It’s the outside angles that add to 360°.'), slip(k - 2, 'That’s the number of triangles. The polygon has 2 more sides than that.')] : [slip(frac(180 * k, 360), 'That divides 180 by the angle. The outside angles add to 360°.'), slip(k - 2, 'That’s the number of triangles. The polygon has 2 more sides than that.')]
    const sum = list(p, 'known').map(Number).reduce((a, b) => a + b, 0)
    return [slip(180 * k - sum, `That uses 180° for each side. The angles add to 180 × ${k - 2}.`), slip(360 - sum, 'That uses 360°, which is only right for four sides.'), slip(180 * (k - 1) - sum, `One triangle too many. There are ${k - 2}.`)]
  },
}

// ---------- 17.07 Areas of basic shapes ----------

const WAYS = { rectangle: 'width times height', parallelogram: 'base times height', triangle: 'half of base times height', trapezoid: 'half of the two parallel sides added, times the height' } as const

const S1707: MathGenerator = {
  id: 'ma.s17.07', v: 1, softTime: [10, 15, 24],
  when: 'How much surface a flat shape covers.',
  idea: 'A rectangle is width times height. A parallelogram slides into a rectangle, so it’s base times height. A triangle is half of that. A trapezoid is the average of its two parallel sides, times the height. The height always goes straight across, never along a slanted side.',
  gen(r, tier) {
    const u = unit(r), sq = `square ${UNITS[u]}`, len = (x: number | string) => `${x} ${u}`
    const shape = tier === 1 ? r.pick(['rectangle', 'parallelogram', 'parallelogram'] as const) : tier === 2 ? r.pick(['triangle', 'triangle', 'trapezoid'] as const) : r.pick(['parallelogram', 'triangle', 'trapezoid', 'triangle'] as const)
    const f = until((): { base: number; height: number; lean: number; top?: number; side?: number } | null => {
      if (shape === 'rectangle') { const base = r.int(4, 20), height = r.int(3, 14); return base !== height && base < height * 3 && height < base * 2 ? { base, height, lean: 0 } : null }
      if (shape === 'parallelogram') { const [lean, height, side] = triple(r, 17), base = r.int(5, 22); return base > lean * 0.8 && base + lean < height * 4 && height < (base + lean) * 1.3 && base !== side ? { base, height, lean, side } : null }
      if (shape === 'triangle') {
        // Now and then the top corner hangs past the base, so the height is outside.
        const base = r.int(5, 22), height = r.int(4, 16), over = r.bool(tier === 3 ? 0.35 : 0.15), lean = over ? base + r.int(2, 6) : r.int(0, base)
        return base * height % 2 === 0 && Math.max(base, lean) < height * 3 && height < base * 1.2 && (over || lean === 0 || (lean > 3 && lean < base - 2)) ? { base, height, lean } : null
      }
      const base = r.int(9, 24), top = r.int(4, base - 3), height = r.int(4, 14), lean = r.int(1, base - top - 1)
      return (base + top) * height % 2 === 0 && base < height * 3 && height < base ? { base, top, height, lean } : null
    })
    const { base, height, lean, top = 0, side } = f, twice = shape === 'trapezoid' ? (base + top) * height : shape === 'triangle' ? base * height : 2 * base * height, area = twice / 2
    const back = tier === 3, texts: Flat['texts'] = { base: len(base), height: back ? '?' : len(height), ...(top ? { top: len(top) } : {}), ...(side && (!back || r.bool()) ? { side: len(side) } : {}) }
    return drawn(num(this.id, tier, { shape, base, height, top, side: side ?? 0, area }, back ? `The area is ${area} ${sq}. What is the height, in ${UNITS[u]}?` : `What is the area, in ${sq}?`, back ? height : area),
      { kind: 'flat', shape, base, height, lean, ...(top ? { top } : {}), texts })
  },
  steps(p) {
    const shape = str(p, 'shape') as keyof typeof WAYS, [base, height, top, area] = ['base', 'height', 'top', 'area'].map((k) => n(p, k)), sum = base + top
    const first = say(`${shape === 'rectangle' ? 'A rectangle' : `A ${shape}`} is ${WAYS[shape]}.`)
    if (p.tier === 3) {
      if (shape === 'parallelogram') return [first, end(`So divide the area by the base: ${area} ÷ ${base} = ${height}`, p)]
      if (shape === 'triangle') return [first, say(`Undo the half: ${area} × 2 = ${area * 2}`), end(`Then divide by the base: ${area * 2} ÷ ${base} = ${height}`, p)]
      return [first, say(`Undo the half: ${area} × 2 = ${area * 2}`), end(`Then divide by the two sides together, ${base} + ${top} = ${sum}: ${area * 2} ÷ ${sum} = ${height}`, p)]
    }
    if (shape === 'triangle') return [first, say(`${base} × ${height} = ${base * height}`), end(`Half of that: ${base * height} ÷ 2 = ${area}`, p)]
    if (shape === 'trapezoid') return [first, say(`${base} + ${top} = ${sum}, and ${sum} × ${height} = ${sum * height}.`), end(`Half of that: ${sum * height} ÷ 2 = ${area}`, p)]
    return [first, end(`${base} × ${height} = ${area}`, p)]
  },
  slips(p) {
    const shape = str(p, 'shape'), [base, height, top, side, area] = ['base', 'height', 'top', 'side', 'area'].map((k) => n(p, k))
    if (p.tier === 3) {
      if (shape === 'trapezoid') return [slip(frac(area, base + top), 'That leaves out the half. Double the area first.'), slip(frac(area, base), 'That uses only one of the parallel sides, as if it were a parallelogram.'), slip(frac(2 * area, base), 'That uses only one of the parallel sides. Add the two.')]
      if (shape === 'triangle') return [slip(frac(area, base), 'That leaves out the half. A triangle is half of base times height, so double the area first.'), slip(frac(area, 2 * base), 'That halves again. Undo the half by doubling.')]
      return [slip(frac(2 * area, base), 'That doubles the area, which is for a triangle. A parallelogram is the whole base times height.'), ...(side ? [slip(side, 'That’s the slanted side. The height goes straight across.')] : [])]
    }
    if (shape === 'triangle') return [slip(base * height, 'That’s the whole rectangle around it. A triangle is half of that.'), slip(base + height, 'That adds. Area multiplies.')]
    if (shape === 'trapezoid') return [slip((base + top) * height, 'That leaves out the half.'), slip(base * height, 'That uses only the longer of the parallel sides.'), slip(top * height, 'That uses only the shorter of the parallel sides.'), slip(base * top, 'That multiplies the two parallel sides. Add them, then use the height.')]
    return [
      ...(side ? [slip(base * side, 'That uses the slanted side. The height is the dashed line, straight across.'), slip(2 * (base + side), 'That’s the distance around it. Area is the space inside.')] : [slip(2 * (base + height), 'That’s the distance around it. Area is the space inside.')]),
      slip(frac(base * height, 2), 'That takes half, which is for a triangle.'), slip(base + height, 'That adds. Area multiplies.'),
    ]
  },
}

// ---------- 17.08 Areas of combined shapes ----------

const S1708: MathGenerator = {
  id: 'ma.s17.08', v: 1, softTime: [18, 24, 32],
  when: 'Areas of shapes made from simpler ones.',
  idea: 'Split the shape into pieces you know, find each area, and add. Or take a bigger shape and subtract what’s missing. Work out any side that isn’t labeled first: on an L shape, the parts of one side add up to the side across from it.',
  gen(r, tier) {
    const u = unit(r), sq = `square ${UNITS[u]}`, form = tier === 1 ? 'L' : tier === 2 ? r.pick(['roof', 'hole'] as const) : 'cap', id = this.id
    if (form === 'cap') {
      const [w, h] = until(() => { const w = r.int(6, 20), h = 2 * r.int(2, 8); return w > h * 0.7 && w < h * 3 ? [w, h] : null })
      return drawn(num(id, tier, { form, w, h }, `Use 3.14 for π. What is the area, in ${sq}, as a decimal?`, dadd(dec(w * h), dmul(PI, frac2(h * h, 8)))), { kind: 'combined', form, w, h, unit: u })
    }
    const [w, h, a, b] = until(() => {
      const w = r.int(8, 20), h = r.int(form === 'roof' ? 5 : 7, 15), a = r.int(form === 'hole' ? 4 : 3, w - (form === 'hole' ? 4 : 3)), b = r.int(form === 'hole' ? 4 : 3, form === 'roof' ? 9 : h - 3)
      if (w > h * 2 || h > w * 1.1) return null
      return form === 'roof' ? (w * b % 2 === 0 ? [w, h, 0, b] : null) : form === 'hole' ? (b <= h - 4 && a > 4 ? [w, h, a, b] : null) : w - a !== h - b && w - a >= 3 && (w - a) * 3 > h ? [w, h, a, b] : null
    })
    const area = form === 'roof' ? w * h + (w * b) / 2 : w * h - a * b
    return drawn(num(id, tier, { form, w, h, a, b }, form === 'hole' ? `What is the area of the shaded part, in ${sq}?` : `What is the area, in ${sq}?`, area), { kind: 'combined', form, w, h, ...(form === 'roof' ? { b } : { a, b }), unit: u })
  },
  steps(p) {
    const form = str(p, 'form'), w = n(p, 'w'), h = n(p, 'h')
    if (form === 'cap') {
      const r = h / 2, full = dmul(PI, dec(r * r)), half = ddiv(full, dec(2))
      return [say(`The rectangle: ${w} × ${h} = ${w * h}`), say(`The half circle is ${h} across, so its radius is ${h} ÷ 2 = ${r}. A whole circle would be 3.14 × ${r}² = ${S(full)}.`), say(`Half of that: ${S(full)} ÷ 2 = ${S(half)}`), end(`Together: ${w * h} + ${S(half)} = ${S(dadd(dec(w * h), half))}`, p)]
    }
    const a = n(p, 'a'), b = n(p, 'b')
    if (form === 'roof') return [say(`The rectangle: ${w} × ${h} = ${w * h}`), say(`The triangle on top: ${w} × ${b} ÷ 2 = ${(w * b) / 2}`), end(`Together: ${w * h} + ${(w * b) / 2} = ${w * h + (w * b) / 2}`, p)]
    if (form === 'hole') return [say(`The big rectangle: ${w} × ${h} = ${w * h}`), say(`The one cut out: ${a} × ${b} = ${a * b}`), end(`What’s left: ${w * h} − ${a * b} = ${w * h - a * b}`, p)]
    return [say(`The missing sides: ${w} − ${w - a} = ${a} across and ${h} − ${h - b} = ${b} up.`), say(`The whole rectangle would be ${w} × ${h} = ${w * h}, and the corner cut away is ${a} × ${b} = ${a * b}.`), end(`${w * h} − ${a * b} = ${w * h - a * b}`, p)]
  },
  slips(p) {
    const form = str(p, 'form'), w = n(p, 'w'), h = n(p, 'h')
    if (form === 'cap') { const r = h / 2; return [slip(dadd(dec(w * h), dmul(PI, dec(r * r))), 'That adds a whole circle. Only half of one is there.'), slip(dadd(dec(w * h), ddiv(dmul(PI, dec(h * h)), dec(2))), `That uses ${h} as the radius. It’s the distance all the way across.`), slip(w * h, 'That’s the rectangle alone. Add the half circle.')] }
    const a = n(p, 'a'), b = n(p, 'b')
    if (form === 'roof') return [slip(w * h + w * b, 'That counts the triangle as a rectangle. Take half of it.'), slip(w * h, 'That’s the rectangle alone. Add the triangle.')]
    if (form === 'hole') return [slip(w * h, 'That’s the big rectangle. Take away the one cut out.'), slip(w * h + a * b, 'That adds the part cut out. It isn’t there, so subtract.'), slip(a * b, 'That’s the part cut out. The question is about what’s left.')]
    return [slip(w * h, 'That’s the whole rectangle. A corner of it is missing.'), slip(w * (h - b) + (w - a) * h, 'Those two pieces overlap in the bottom corner, so it’s counted twice.'), slip((w - a) * (h - b), 'That multiplies the two short sides, which is only the corner where the pieces meet.')]
  },
}
/** a/b as a decimal that ends. */
const frac2 = (a: number, b: number): Dec => D(frac(a, b))

// ---------- 17.09 Circumference and area of a circle ----------

const S1709: MathGenerator = {
  id: 'ma.s17.09', v: 1, softTime: [10, 14, 26],
  when: 'The distance around a circle, and the space inside it.',
  idea: 'A circle’s width fits around it a little over 3 times. That number is π, so the distance around is π × diameter, or 2 × π × radius. The area is π × radius², a little over 3 squares with the radius as their side.',
  gen(r, tier) {
    const u = unit(r), long = UNITS[u], across = r.bool(), rad = r.int(2, tier === 3 ? 12 : 15), len = (x: number) => `${x} ${u}`
    const d: Diagram = { kind: 'circle', r: rad, ...(across ? { diameter: len(2 * rad) } : { radius: len(rad) }) }, given = across ? 'diameter' : 'radius'
    if (tier === 1) return drawn(num(this.id, tier, { ask: 'around', r: rad, given }, `The distance around this circle is ? × π ${long}. What number is missing?`, 2 * rad), d)
    if (tier === 2) return drawn(num(this.id, tier, { ask: 'area', r: rad, given }, `The area of this circle is ? × π square ${long}. What number is missing?`, rad * rad), d)
    const ask = r.pick(['back', 'area', 'around'] as const)
    if (ask === 'back') return drawn(num(this.id, tier, { ask, r: rad, given: 'radius' }, `This circle is ${2 * rad} × π ${long} around. Its area is ? × π square ${long}. What number is missing?`, rad * rad), { kind: 'circle', r: rad, radius: '?' })
    const exact = ask === 'area' ? dmul(PI, dec(rad * rad)) : dmul(PI, dec(2 * rad))
    return drawn(num(this.id, tier, { ask: ask === 'area' ? 'area14' : 'around14', r: rad, given }, `Use 3.14 for π. What is the ${ask === 'area' ? 'area' : 'distance around'}, to the nearest tenth of a ${ask === 'area' ? 'square ' : ''}${long === 'feet' ? 'foot' : long === 'inches' ? 'inch' : long.slice(0, -1)}?`, tenth(exact)), d)
  },
  steps(p) {
    const ask = str(p, 'ask'), r = n(p, 'r'), half = str(p, 'given') === 'diameter' ? [say(`The line goes all the way across, so the radius is ${2 * r} ÷ 2 = ${r}.`)] : []
    if (ask === 'around') return str(p, 'given') === 'diameter' ? [end(`The distance around is π times the diameter, so it’s ${2 * r} × π.`, p)] : [say('The distance around is 2 × π × radius.'), end(`2 × ${r} = ${2 * r}, so it’s ${2 * r} × π.`, p)]
    if (ask === 'area') return [...half, say('The area is π × radius².'), end(`${r}² = ${r * r}, so it’s ${r * r} × π.`, p)]
    if (ask === 'back') return [say(`The distance around is 2 × π × radius, so the radius is ${2 * r} ÷ 2 = ${r}.`), end(`The area is π × radius², and ${r}² = ${r * r}.`, p)]
    const area = ask === 'area14', exact = dmul(PI, dec(area ? r * r : 2 * r)), v = tenth(exact), line = area ? `3.14 × ${r}² = ${S(exact)}` : `3.14 × ${2 * r} = ${S(exact)}`
    const last = cmp(v, exact) === 0 ? [end(area ? `The area is π × radius²: ${line}` : `The distance around is π × diameter: ${line}`, p)] : [say(area ? `The area is π × radius²: ${line}` : `The distance around is π × diameter: ${line}`), end(`To the nearest tenth, that’s ${S(v)}.`, p)]
    return [...(area ? half : []), ...last]
  },
  slips(p) {
    const ask = str(p, 'ask'), r = n(p, 'r'), d = 2 * r
    if (ask === 'around') return [slip(r, 'That’s the radius. The distance around is 2 × π × radius.'), slip(r * r, 'That’s for the area. The distance around is π × diameter.'), slip(2 * d, `That doubles the diameter. It’s 2 times the radius, or 1 times the diameter.`)]
    if (ask === 'area' || ask === 'back') return [slip(d, 'That’s for the distance around, or it doubles the radius. Squaring is the radius times itself.'), slip(d * d, 'That squares the diameter. Use the radius, half of it.'), slip(r, 'That’s the radius. Square it for the area.')]
    const v = (x: number) => tenth(dmul(PI, dec(x))), area = ask === 'area14'
    return [slip(v(area ? d : r * r), area ? 'That’s the distance around. The area is π × radius².' : 'That’s the area. The distance around is π × diameter.'), slip(v(area ? d * d : 2 * d), area ? 'That squares the diameter. Use the radius, half of it.' : 'That doubles the diameter. The distance around is π times it, once.'), slip(area ? r * r : d, 'That leaves out π. Multiply by 3.14.'), ...(area ? [] : [slip(v(r), 'That uses the radius once. The distance around is π × diameter.')]), slip(dmul(PI, dec(area ? r * r : d)), 'The multiplying is right. Now round to one decimal place.')]
  },
}

// ---------- 17.10 Arc length and sector area ----------

const SLICES = [30, 40, 45, 60, 72, 90, 120, 135, 144, 150, 180, 210, 240, 270, 300] as const

const S1710: MathGenerator = {
  id: 'ma.s17.10', v: 1, softTime: [16, 20, 28],
  when: 'Lengths and areas for a slice of a circle.',
  idea: 'A slice is a fraction of the whole circle: its angle out of 360. A 90° slice is 90/360, a quarter. Its curved edge is that fraction of the distance around, 2 × π × radius. Its area is that fraction of π × radius².',
  gen(r, tier) {
    const u = unit(r), long = UNITS[u], ask = tier === 1 ? 'arc' : tier === 2 ? 'area' : r.pick(['angle arc', 'angle area', 'arc14'] as const), wantArea = ask === 'area' || ask === 'angle area'
    const [a, rad] = until(() => { const a = r.pick(SLICES), rad = r.int(3, 18), whole = wantArea ? a * rad * rad % 360 === 0 : a * 2 * rad % 360 === 0; return whole ? [a, rad] : null })
    const arc = (a * 2 * rad) / 360, area = (a * rad * rad) / 360, params = { ask, a, r: rad, arc: wantArea ? 0 : arc, area: wantArea ? area : 0 }
    const d = (angle: string, edge?: string): Diagram => ({ kind: 'circle', r: rad, radius: `${rad} ${u}`, slice: a, angle, ...(edge ? { arc: edge } : {}) })
    if (ask === 'arc') return drawn(num(this.id, tier, params, `The curved edge of the slice is ? × π ${long} long. What number is missing?`, arc), d(deg(a), '?'))
    if (ask === 'area') return drawn(num(this.id, tier, params, `The area of the slice is ? × π square ${long}. What number is missing?`, area), d(deg(a)))
    if (ask === 'arc14') return drawn(num(this.id, tier, params, `Use 3.14 for π. How long is the curved edge of the slice, in ${long}, as a decimal?`, dmul(PI, dec(arc))), d(deg(a), '?'))
    return drawn(num(this.id, tier, params, wantArea ? `The area of the slice is ${area} × π square ${long}. How many degrees is its angle?` : `The curved edge of the slice is ${arc} × π ${long} long. How many degrees is its angle?`, a), d('?'))
  },
  steps(p) {
    const ask = str(p, 'ask'), [a, r, arc, area] = ['a', 'r', 'arc', 'area'].map((k) => n(p, k)), f = frac(a, 360), part = `${f.p}/${f.q}`, share = say(`${a} out of 360 is ${a}/360, or ${part} in lowest terms.`)
    if (ask === 'arc' || ask === 'arc14') {
      const lines = [share, say(`The whole way around is 2 × ${r} = ${2 * r}, times π.`)], last = `${part} × ${2 * r} = ${arc}, so the curved edge is ${arc} × π.`
      return ask === 'arc' ? [...lines, end(last, p)] : [...lines, say(last), end(`${arc} × 3.14 = ${S(dmul(PI, dec(arc)))}`, p)]
    }
    if (ask === 'area') return [share, say(`The whole circle’s area is ${r}² = ${r * r}, times π.`), end(`${part} × ${r * r} = ${area}`, p)]
    const [have, whole] = ask === 'angle arc' ? [arc, 2 * r] : [area, r * r]
    return [say(ask === 'angle arc' ? `The whole way around is 2 × ${r} = ${whole}, times π.` : `The whole circle’s area is ${r}² = ${whole}, times π.`), say(`So the slice is ${have}/${whole} of the circle.`), end(`${have}/${whole} × 360 = ${a}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), [a, r, arc, area] = ['a', 'r', 'arc', 'area'].map((k) => n(p, k))
    if (ask === 'arc') return [slip(2 * r, 'That’s the whole way around. Take the slice’s fraction of it.'), slip(frac(a * r, 360), 'That uses π × radius for the whole circle. It’s 2 × π × radius.'), slip(frac(a * r * r, 360), 'That’s the slice’s area. The edge is a fraction of 2 × π × radius.'), slip(frac(a * 2 * r, 180), 'That takes the angle out of 180. A whole circle is 360°.')]
    if (ask === 'area') return [slip(r * r, 'That’s the whole circle. Take the slice’s fraction of it.'), slip(frac(a * 2 * r, 360), 'That’s the curved edge. Area uses the radius squared.'), slip(frac(a * r * r, 180), 'That takes the angle out of 180. A whole circle is 360°.')]
    if (ask === 'arc14') return [slip(arc, 'That’s the number before π. Multiply it by 3.14.'), slip(dmul(PI, dec(2 * r)), 'That’s the whole way around. Take the slice’s fraction of it.')]
    return ask === 'angle arc' ? [slip(frac(arc * 360, r), 'That uses π × radius for the whole circle. It’s 2 × π × radius.'), slip(frac(arc * 180, 2 * r), 'That uses 180°. A whole circle is 360°.')] : [slip(frac(area * 360, 2 * r), 'That divides by the distance around. Area goes with the radius squared.'), slip(frac(area * 180, r * r), 'That uses 180°. A whole circle is 360°.')]
  },
}

// ---------- solids ----------

const near = (xs: readonly number[], times: number): boolean => Math.max(...xs) <= times * Math.min(...xs)

// ---------- 17.12 Volume of prisms and cylinders ----------

const S1712: MathGenerator = {
  id: 'ma.s17.12', v: 1, softTime: [12, 18, 24],
  when: 'How much fits in a box, a tent or a can.',
  idea: 'Any solid with the same shape all the way through is that shape’s area times how far it goes. So a box is width × depth × height, a prism is its triangle’s area times its length, and a cylinder is π × radius² × height.',
  gen(r, tier) {
    const u = unit(r), long = UNITS[u], len = (x: number | string) => `${x} ${u}`, form = tier === 1 ? 'box' : tier === 2 ? r.pick(['wedge', 'cylinder'] as const) : r.pick(['box', 'wedge', 'cylinder'] as const)
    if (form === 'cylinder') {
      const [rad, h] = until(() => { const rad = r.int(2, 9), h = r.int(3, 20); return near([2 * rad, h], 2.6) ? [rad, h] : null }), d = (hs: string): Solid => ({ kind: 'solid', form, w: rad, h, texts: { r: len(rad), h: hs } }), v = rad * rad * h
      if (tier === 2) return drawn(num(this.id, tier, { form, r: rad, h, v }, `The volume is ? × π cubic ${long}. What number is missing?`, v), d(len(h)))
      if (r.bool()) return drawn(num(this.id, tier, { form, r: rad, h, v, ask: 'h' }, `The volume is ${v} × π cubic ${long}. What is the height, in ${long}?`, h), d('?'))
      return drawn(num(this.id, tier, { form, r: rad, h, v, ask: 'pi' }, `Use 3.14 for π. What is the volume, in cubic ${long}, as a decimal?`, dmul(PI, dec(v))), d(len(h)))
    }
    const [w, h, deep] = until(() => {
      const w = r.int(3, 14), h = r.int(3, 14), deep = r.int(3, 14)
      return near([w, h, deep], 2.8) && new Set([w, h, deep]).size === 3 && (form === 'box' || w * h % 2 === 0) ? [w, h, deep] : null
    }), v = form === 'box' ? w * h * deep : (w * h * deep) / 2, back = tier === 3
    return drawn(num(this.id, tier, { form, w, h, d: deep, v }, back ? `The volume is ${S(v)} cubic ${long}. How long is the edge marked ?, in ${long}?` : `What is the volume, in cubic ${long}?`, back ? deep : v),
      { kind: 'solid', form, w, h, d: deep, texts: { w: len(w), h: len(h), d: back ? '?' : len(deep) } })
  },
  steps(p) {
    const form = str(p, 'form'), h = n(p, 'h'), v = n(p, 'v')
    if (form === 'cylinder') {
      const r = n(p, 'r'), base = say(`The circle at the end is π × ${r}², which is ${r * r} × π.`)
      if (p.tier === 2) return [base, end(`Times the height: ${r * r} × ${h} = ${S(v)}, so it’s ${S(v)} × π.`, p)]
      return str(p, 'ask') === 'h' ? [base, end(`Divide the volume by it: ${S(v)} ÷ ${r * r} = ${h}`, p)] : [base, say(`Times the height: ${r * r} × ${h} = ${S(v)}, so it’s ${S(v)} × π.`), end(`${S(v)} × 3.14 = ${S(dmul(PI, dec(v)))}`, p)]
    }
    const w = n(p, 'w'), d = n(p, 'd'), front = form === 'box' ? w * h : (w * h) / 2, first = say(form === 'box' ? `The front is ${w} × ${h} = ${front}.` : `The triangle is ${w} × ${h} ÷ 2 = ${front}.`)
    return [first, end(p.tier === 3 ? `Divide the volume by it: ${S(v)} ÷ ${front} = ${d}` : `Times how far back it goes: ${front} × ${d} = ${S(v)}`, p)]
  },
  slips(p) {
    const form = str(p, 'form'), h = n(p, 'h'), v = n(p, 'v')
    if (form === 'cylinder') {
      const r = n(p, 'r')
      if (p.tier === 2) return [slip(2 * r * h, 'That uses the distance around the circle. Volume uses its area, π × radius².'), slip(r * h, 'The radius has to be squared.'), slip(4 * v, 'That uses the diameter. Square the radius.'), slip(r * r * h * h, 'Only the radius is squared, not the height.')]
      return str(p, 'ask') === 'h' ? [slip(frac(v, r), 'Divide by the radius squared, not the radius.'), slip(frac(v, 2 * r), 'That divides by twice the radius. The circle’s area uses the radius squared.')] : [slip(v, 'That’s the number before π. Multiply it by 3.14.'), slip(dmul(PI, dec(4 * v)), 'That uses the diameter. Square the radius.'), slip(dmul(PI, dec(r * h)), 'The radius has to be squared.')]
    }
    const w = n(p, 'w'), d = n(p, 'd')
    if (p.tier === 3) return form === 'box' ? [slip(frac(v, w), `That divides by only one edge. Divide by ${w} × ${h}.`), slip(frac(v, h), `That divides by only one edge. Divide by ${w} × ${h}.`), slip(v - w * h, 'That subtracts. Volume multiplies the edges, so divide.')] : [slip(frac(v, w * h), 'That leaves out the half. The triangle is half of its width times its height.')]
    return form === 'box' ? [slip(w + h + d, 'That adds the edges. Volume multiplies them.'), slip(2 * (w * h + w * d + h * d), 'That’s the area of the outside. Volume is the space inside.'), slip(w * h, 'That’s only the front. Multiply by the depth too.')] : [slip(w * h * d, 'That’s a whole box. The end is a triangle, so take half.'), slip(frac(w * h, 2), 'That’s only the triangle. Multiply by the length too.')]
  },
}

// ---------- 17.13 Volume of pyramids, cones and spheres ----------

const S1713: MathGenerator = {
  id: 'ma.s17.13', v: 1, softTime: [16, 22, 32],
  when: 'Volumes of solids that come to a point, and of balls.',
  idea: 'A pyramid or cone fills exactly a third of the prism or cylinder around it, so take 1/3 of the base times the height. The height goes straight up, not along the slant. A sphere is 4/3 × π × radius³.',
  gen(r, tier) {
    const u = unit(r), long = UNITS[u], len = (x: number | string) => `${x} ${u}`, missing = `The volume is ? × π cubic ${long}. What number is missing?`
    if (tier === 1) {
      const [w, deep, h] = until(() => { const w = r.int(3, 14), deep = r.int(3, 14), h = r.int(4, 15); return w * deep * h % 3 === 0 && near([w, deep, h], 2.2) ? [w, deep, h] : null })
      return drawn(num(this.id, tier, { form: 'pyramid', w, d: deep, h }, `What is the volume, in cubic ${long}?`, (w * deep * h) / 3), { kind: 'solid', form: 'pyramid', w, d: deep, h, texts: { w: len(w), d: len(deep), h: len(h) } })
    }
    const form = tier === 2 ? r.pick(['cone', 'cone', 'cone', 'sphere'] as const) : r.pick(['cone', 'cone', 'hemisphere', 'cone14'] as const)
    if (form === 'sphere' || form === 'hemisphere') { const rad = 3 * r.int(1, 6), v = (form === 'sphere' ? 4 : 2) * rad ** 3 / 3; return drawn(num(this.id, tier, { form, r: rad }, missing, v), { kind: 'solid', form, w: rad, h: rad, texts: { r: len(rad) } }) }
    if (tier === 3 && form === 'cone') {
      // Only the slant is given: the height comes from the right triangle inside.
      const [rad, h, slant] = until(() => { const t = triple(r, 20), [a, b] = t, k = r.pick([1, 1, 2]); return a * a * b * k ** 3 % 3 === 0 && near([2 * a, b], 2.6) && t[2] * k <= 30 ? [a * k, b * k, t[2] * k] : null })
      return drawn(num(this.id, tier, { form: 'slant', r: rad, h, slant }, missing, (rad * rad * h) / 3), { kind: 'solid', form: 'cone', w: rad, h, texts: { r: len(rad), slant: len(slant) } })
    }
    const [rad, h] = until(() => { const rad = r.int(2, 10), h = r.int(4, 18); return rad * rad * h % 3 === 0 && near([2 * rad, h], 2.4) ? [rad, h] : null }), d: Solid = { kind: 'solid', form: 'cone', w: rad, h, texts: { r: len(rad), h: len(h) } }
    return form === 'cone' ? drawn(num(this.id, tier, { form, r: rad, h }, missing, (rad * rad * h) / 3), d) : drawn(num(this.id, tier, { form, r: rad, h }, `Use 3.14 for π. What is the volume, in cubic ${long}, as a decimal?`, dmul(PI, dec((rad * rad * h) / 3))), d)
  },
  steps(p) {
    const form = str(p, 'form')
    if (form === 'pyramid') { const [w, d, h] = ['w', 'd', 'h'].map((k) => n(p, k)), box = w * d * h; return [say(`A box around it would be ${w} × ${d} × ${h} = ${S(box)}.`), end(`The pyramid is a third of that: ${S(box)} ÷ 3 = ${S(box / 3)}`, p)] }
    const r = n(p, 'r')
    if (form === 'sphere' || form === 'hemisphere') {
      const cube = r ** 3, v = (4 * cube) / 3, ball = [say(`A sphere is 4/3 × π × radius³, and ${r}³ = ${S(cube)}.`)], line = `4/3 × ${S(cube)} = ${S(v)}`
      return form === 'sphere' ? [...ball, end(`${line}, so it’s ${S(v)} × π.`, p)] : [...ball, say(`${line}, so a whole sphere is ${S(v)} × π.`), end(`Half of it: ${S(v)} ÷ 2 = ${S(v / 2)}`, p)]
    }
    const h = n(p, 'h'), can = r * r * h, v = can / 3
    const lines = [...(form === 'slant' ? [say(`The radius, the height and the slant make a right triangle: ${n(p, 'slant')}² − ${r}² = ${h * h}, so the height is √${h * h} = ${h}.`)] : []), say(`A cylinder around it would be ${r}² × ${h} = ${S(can)}, times π.`)]
    const last = `The cone is a third of that: ${S(can)} ÷ 3 = ${S(v)}`
    return form === 'cone14' ? [...lines, say(last), end(`${S(v)} × 3.14 = ${S(dmul(PI, dec(v)))}`, p)] : [...lines, end(last, p)]
  },
  slips(p) {
    const form = str(p, 'form')
    if (form === 'pyramid') { const [w, d, h] = ['w', 'd', 'h'].map((k) => n(p, k)); return [slip(w * d * h, 'That’s the box around it. The pyramid is a third of that.'), slip(frac(w * d * h, 2), 'That takes half. A pyramid is a third of the box around it.'), slip(frac(w * d, 3), 'That leaves out the height.')] }
    const r = n(p, 'r')
    if (form === 'sphere' || form === 'hemisphere') { const v = (4 * r ** 3) / 3, right = form === 'sphere' ? v : v / 2; return [...(form === 'hemisphere' ? [slip(v, 'That’s a whole sphere. This is half of one.')] : []), slip(frac(4 * r * r, 3), 'That squares the radius. Volume cubes it.'), slip(4 * r * r, 'That’s the area of its surface. Volume is 4/3 × π × radius³.'), slip(r ** 3, 'That leaves out the 4/3.'), slip(right * 8, 'That uses the diameter. Cube the radius.')] }
    const h = n(p, 'h'), can = r * r * h
    if (form === 'cone14') return [slip(dmul(PI, dec(can)), 'That’s the cylinder around it. The cone is a third of that.'), slip(can / 3, 'That’s the number before π. Multiply it by 3.14.')]
    return [slip(can, 'That’s the cylinder around it. The cone is a third of that.'), ...(form === 'slant' ? [slip(frac(r * r * n(p, 'slant'), 3), 'That uses the slant as the height. The height goes straight up, inside the cone.')] : []), slip(frac(can, 2), 'That takes half. A cone is a third of the cylinder around it.'), slip(frac(r * h, 3), 'The radius has to be squared.'), slip(frac(4 * can, 3), 'That uses the diameter. Square the radius.')]
  },
}

// ---------- 17.14 Surface area ----------

const S1714: MathGenerator = {
  id: 'ma.s17.14', v: 1, softTime: [22, 32, 38],
  when: 'How much it takes to cover the outside of a solid.',
  idea: 'Surface area is every face added up, as if the solid were unfolded flat. Go face by face so none is missed. A cylinder unrolls into two circles and a rectangle as long as the circle’s edge: 2 × π × radius² + 2 × π × radius × height.',
  gen(r, tier) {
    const u = unit(r), long = UNITS[u], len = (x: number | string) => `${x} ${u}`, plainQ = `What is the area of its whole surface, in square ${long}?`, piQ = `Its whole surface is ? × π square ${long}. What number is missing?`
    const form = tier === 1 ? 'box' : tier === 2 ? r.pick(['wedge', 'cylinder', 'cylinder'] as const) : r.pick(['pyramid', 'cone', 'cylinder14'] as const)
    if (form === 'box') {
      const [w, h, deep] = until(() => { const xs = [r.int(2, 12), r.int(2, 12), r.int(2, 12)]; return near(xs, 2.8) && new Set(xs).size > 1 ? xs : null })
      return drawn(num(this.id, tier, { form, w, h, d: deep }, plainQ, 2 * (w * h + w * deep + h * deep)), { kind: 'solid', form, w, h, d: deep, texts: { w: len(w), h: len(h), d: len(deep) } })
    }
    if (form === 'wedge') {
      const [w, h, slant] = until(() => { const t = triple(r, 15); return t[1] <= 1.5 * t[0] ? t : null }), deep = until(() => { const x = r.int(5, 16); return near([w, h, x], 3) ? x : null })
      return drawn(num(this.id, tier, { form, w, h, d: deep, slant }, plainQ, w * h + deep * (w + h + slant)), { kind: 'solid', form, w, h, d: deep, texts: { w: len(w), h: len(h), d: len(deep), slant: len(slant) } })
    }
    if (form === 'pyramid') {
      const [half, h, slant] = until(() => { const t = triple(r, 20); return near([2 * t[0], t[1]], 2.2) && t[1] <= 2 * t[0] ? t : null })
      return drawn(num(this.id, tier, { form, w: 2 * half, slant }, `The base is a square. ${plainQ}`, 4 * half * half + 4 * half * slant), { kind: 'solid', form, w: 2 * half, d: 2 * half, h, texts: { w: len(2 * half), d: len(2 * half), slant: len(slant) } })
    }
    if (form === 'cone') {
      const [rad, h, slant] = until(() => { const t = triple(r, 20); return near([2 * t[0], t[1]], 2.6) ? t : null })
      return drawn(num(this.id, tier, { form, r: rad, slant }, piQ, rad * rad + rad * slant), { kind: 'solid', form, w: rad, h, texts: { r: len(rad), slant: len(slant) } })
    }
    const [rad, h] = until(() => { const rad = r.int(2, 9), h = r.int(3, 18); return near([2 * rad, h], 2.6) ? [rad, h] : null }), v = 2 * rad * rad + 2 * rad * h, d: Solid = { kind: 'solid', form: 'cylinder', w: rad, h, texts: { r: len(rad), h: len(h) } }
    return form === 'cylinder' ? drawn(num(this.id, tier, { form, r: rad, h }, piQ, v), d) : drawn(num(this.id, tier, { form, r: rad, h }, `Use 3.14 for π. What is the area of its whole surface, in square ${long}, as a decimal?`, dmul(PI, dec(v))), d)
  },
  steps(p) {
    const form = str(p, 'form')
    if (form === 'box') { const [w, h, d] = ['w', 'h', 'd'].map((k) => n(p, k)), [a, b, c] = [w * h, w * d, h * d]; return [say(`Three different faces: ${w} × ${h} = ${a}, ${w} × ${d} = ${b} and ${h} × ${d} = ${c}.`), say(`Together: ${a} + ${b} + ${c} = ${a + b + c}`), end(`There are two of each: 2 × ${a + b + c} = ${S(2 * (a + b + c))}`, p)] }
    if (form === 'wedge') { const [w, h, d, s] = ['w', 'h', 'd', 'slant'].map((k) => n(p, k)), round = w + h + s; return [say(`Each triangle is ${w} × ${h} ÷ 2 = ${(w * h) / 2}, so the two make ${w * h}.`), say(`The three rectangles are each ${d} long, and together ${w} + ${h} + ${s} = ${round} wide: ${round} × ${d} = ${round * d}`), end(`${w * h} + ${round * d} = ${S(w * h + round * d)}`, p)] }
    if (form === 'pyramid') { const w = n(p, 'w'), s = n(p, 'slant'); return [say(`The base is ${w} × ${w} = ${w * w}.`), say(`Each side is a triangle, ${w} × ${s} ÷ 2 = ${(w * s) / 2}, and four of them make ${2 * w * s}.`), end(`${w * w} + ${2 * w * s} = ${S(w * w + 2 * w * s)}`, p)] }
    const r = n(p, 'r')
    if (form === 'cone') { const s = n(p, 'slant'); return [say(`The circle at the bottom is ${r}² = ${r * r}, times π.`), say(`The rest is π × radius × slant: ${r} × ${s} = ${r * s}, times π.`), end(`${r * r} + ${r * s} = ${r * r + r * s}`, p)] }
    const h = n(p, 'h'), v = 2 * r * r + 2 * r * h, lines = [say(`The two circles: 2 × ${r}² = ${2 * r * r}, times π.`), say(`The side unrolls into a rectangle: 2 × ${r} × ${h} = ${2 * r * h}, times π.`)], last = `${2 * r * r} + ${2 * r * h} = ${v}`
    return form === 'cylinder' ? [...lines, end(last, p)] : [...lines, say(`${last}, so it’s ${v} × π.`), end(`${v} × 3.14 = ${S(dmul(PI, dec(v)))}`, p)]
  },
  slips(p) {
    const form = str(p, 'form')
    if (form === 'box') { const [w, h, d] = ['w', 'h', 'd'].map((k) => n(p, k)), half = w * h + w * d + h * d; return [slip(half, 'That’s only three faces. Each one has a match on the other side.'), slip(w * h * d, 'That’s the volume. The surface is the faces added up.'), slip(2 * (w * h + w * d), 'Two faces are missing.'), slip(2 * (w * h + h * d), 'Two faces are missing: the top and the bottom.')] }
    if (form === 'wedge') { const [w, h, d, s] = ['w', 'h', 'd', 'slant'].map((k) => n(p, k)); return [slip(2 * w * h + d * (w + h + s), 'That counts the ends as rectangles. Each triangle is half of one.'), slip(w * h + d * (w + h), 'The slanted face is missing.'), slip(d * (w + h + s), 'The two triangles at the ends are missing.'), slip(frac(w * h * d, 2), 'That’s the volume. The surface is the faces added up.')] }
    if (form === 'pyramid') { const w = n(p, 'w'), s = n(p, 'slant'); return [slip(2 * w * s, 'The base is missing.'), slip(w * w + 4 * w * s, 'That counts the sides as rectangles. Each triangle is half of one.'), slip(w * w + (w * s) / 2, 'That counts one side. There are four.')] }
    const r = n(p, 'r')
    if (form === 'cone') { const s = n(p, 'slant'); return [slip(r * s, 'The circle at the bottom is missing.'), slip(r * r + 2 * r * s, 'The slanted part is π × radius × slant, with no 2.')] }
    const h = n(p, 'h'), v = 2 * r * r + 2 * r * h, alt: [number, string][] = [[2 * r * h, 'The two circles are missing.'], [r * r + 2 * r * h, 'One circle is missing. There’s one at each end.'], [r * r * h, 'That’s the volume. The surface is the two circles and the side.'], [2 * r * r + r * h, 'The side is as long as the circle’s whole edge, 2 × π × radius.']]
    return form === 'cylinder' ? alt.map(([x, note]) => slip(x, note)) : [slip(v, 'That’s the number before π. Multiply it by 3.14.'), ...alt.map(([x, note]) => slip(dmul(PI, dec(x)), note))]
  },
}

// ---------- 17.16 How scaling changes area and volume ----------

const S1716: MathGenerator = {
  id: 'ma.s17.16', v: 1, softTime: [9, 14, 22],
  when: 'What happens to area and volume when a shape grows.',
  idea: 'Make every length 3 times as long and a square that was 1 by 1 becomes 3 by 3, so areas grow 3² = 9 times. A cube becomes 3 by 3 by 3, so volumes grow 3³ = 27 times. Lengths once, areas squared, volumes cubed.',
  gen(r, tier) {
    if (tier === 1) {
      const k = r.int(2, 12), solid = k <= 6 && r.bool(), what = solid ? r.pick(['cube', 'box', 'pyramid'] as const) : r.pick(['square', 'triangle', 'rectangle', 'hexagon'] as const)
      return num(this.id, tier, { ask: 'times', k, solid }, solid ? `Every edge of a ${what} gets ${k} times as long. Its volume gets how many times as big?` : `Every side of a ${what} gets ${k} times as long. Its area gets how many times as big?`, solid ? k ** 3 : k * k)
    }
    if (tier === 2) {
      const solid = r.bool(0.4), k = r.int(2, solid ? 5 : 9), was = r.int(2, 30)
      return num(this.id, tier, { ask: 'new', k, solid, was }, solid ? `A solid’s volume is ${was} cubic inches. How many cubic inches is a copy with every edge ${k} times as long?` : `A shape’s area is ${was} square inches. How many square inches is a copy with every side ${k} times as long?`, was * (solid ? k ** 3 : k * k))
    }
    const ask = r.pick(['area to length', 'volume to length', 'area to volume', 'volume to area'] as const), k = r.int(2, ask === 'area to length' ? 12 : 8)
    const [from, to] = ask.split(' to ') as ['area' | 'volume', 'length' | 'area' | 'volume'], size = { length: k, area: k * k, volume: k ** 3 }
    const q = to === 'length' ? 'How many times as long are its edges?' : `How many times the ${to === 'area' ? 'surface area' : 'volume'} does it have?`
    return num(this.id, tier, { ask, k, solid: true }, `A solid has ${size[from]} times the ${from === 'area' ? 'surface area' : 'volume'} of a smaller copy. ${q}`, size[to])
  },
  steps(p) {
    const ask = str(p, 'ask'), k = n(p, 'k'), solid = p.params.solid === true, pow = solid ? `${k}³ = ${k ** 3}` : `${k}² = ${k * k}`, by = solid ? k ** 3 : k * k
    const first = `${solid ? 'Volume grows in three directions' : 'Area grows in two directions'}, so ${pow} times.`
    if (ask === 'times') return [end(first, p)]
    if (ask === 'new') { const was = n(p, 'was'); return [say(first), end(`${was} × ${by} = ${S(was * by)}`, p)] }
    const [from, to] = ask.split(' to '), find = from === 'area' ? `Area grows by the length’s square, and ${k}² = ${k * k}, so the edges are ${k} times as long.` : `Volume grows by the length’s cube, and ${k}³ = ${k ** 3}, so the edges are ${k} times as long.`
    return to === 'length' ? [end(find, p)] : [say(find), end(to === 'area' ? `Area is that squared: ${k}² = ${k * k}` : `Volume is that cubed: ${k}³ = ${k ** 3}`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask'), k = n(p, 'k'), solid = p.params.solid === true
    if (ask === 'times') return solid ? [slip(k, `Each length is ${k} times as long, but a solid grows in three directions.`), slip(k * k, 'That’s how much its surface grows. Volume grows in three directions.'), slip(3 * k, `That’s 3 × ${k}. Multiply ${k} by itself three times.`)] : [slip(k, `Each length is ${k} times as long, but area grows in two directions.`), slip(2 * k, `That’s 2 × ${k}. Multiply ${k} by itself.`)]
    if (ask === 'new') { const was = n(p, 'was'); return [slip(was * k, solid ? 'That grows it in one direction. A solid grows in three.' : 'That grows it in one direction. Area grows in two.'), slip(was * (solid ? k * k : k ** 3), solid ? 'That grows it in two directions. A solid grows in three.' : 'That grows it in three directions. Area grows in two.')] }
    const [from, to] = ask.split(' to '), big = from === 'area' ? k * k : k ** 3
    return [slip(big, from === 'area' ? 'That’s how much the area grows. Lengths, areas and volumes each grow by a different amount.' : 'That’s how much the volume grows. Lengths, areas and volumes each grow by a different amount.'), ...(to === 'length' ? [slip(frac(big, from === 'area' ? 2 : 3), `That divides by ${from === 'area' ? 2 : 3}. Find the number that makes ${S(big)} when it’s multiplied by itself${from === 'area' ? '' : ' three times'}.`)] : [slip(k, 'That’s how much the edges grow. One more step.')])]
  },
}

// ---------- 17.17 Density and geometric models ----------

const S1717 = storySkill({
  id: 'ma.s17.17', v: 1, kinds: [['how many in all', 'density'], ['mass of a box', 'size from the total'], ['something round']], softTime: [35, 60, 85],
  when: 'Working with how much there is in each unit of area or volume.',
  idea: 'Density is how much there is in each unit of space: people for each square mile, or grams for each cubic centimeter. Density × size gives the total, the total ÷ the size gives the density, and the total ÷ the density gives the size. When the size isn’t given, find the area or the volume first, from a shape close to the real thing.',
})

export const S17: readonly MathGenerator[] = [S1702, S1703, S1704, S1705, S1706, S1707, S1708, S1709, S1710, S1712, S1713, S1714, S1716, S1717]
