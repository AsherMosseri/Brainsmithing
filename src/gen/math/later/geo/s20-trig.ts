// Strand 20, first part: right triangles by their angles. The two special
// ones, sine, cosine and tangent, a missing side, a missing angle, and a
// triangle's area from two sides and the angle between them.

import {
  apexBy, fdiv, figure, fmul, frac, given, m, N, over, placed, polar, pose, RADICAL, rightAt, rounded, scaled, settled, shown3, showFrac, six, skill, str, surd, tooNear, trig, trig3, triple, trio, until,
  type Ask, type Dec, type Frac, type FullMaker, type Problem, type R, type Trig, type Vals, type Wrong,
} from './kit.ts'

const F = (d: Dec): Frac => frac(d.n, 10n ** BigInt(d.s))
/** A rounded value as it's read: "6.9", "14.0". */
const say = (d: Dec, places: number): string => { const t = String(d.n).padStart(d.s + 1, '0'), whole = d.s ? t.slice(0, -d.s) : t, rest = (d.s ? t.slice(-d.s) : '').padEnd(places, '0'); return places ? `${whole}.${rest}` : whole }
/** Cut after three places, for working: "13.937". */
const about = (v: Frac): string => { const d = rounded(v, 3); return say(d, d.s) }

// ---------- 20.01 Special right triangles ----------

const HALF = 'Cut a square corner to corner: each half has two 45° angles and two equal legs.'
const THIRD = 'Two of these triangles back to back make one with three equal sides. So the side across from 30° is half of the longest side.'
/** A 30°, 60°, 90° triangle, or one with two 45° angles, drawn with the labels its sides are given. */
/** A side's two letters: the leg across from the first corner, the other leg, or the longest side. */
const named = ([A, B, C]: readonly [string, string, string], side: 'a' | 'b' | 'c'): string => (side === 'c' ? A + B : side === 'a' ? B + C : A + C)
const special = (r: R, names: [string, string, string], deg: 30 | 45, labels: { a?: string; b?: string; c?: string }) => {
  const showB = deg === 30 && r.bool(0.5), root = Math.tan((deg * Math.PI) / 180)
  return rightAt(names, 10 * root, 10, r, labels, showB ? { B: `${90 - deg}°` } : { A: `${deg}°` })
}
const S2001 = skill('ma.s20.01',
  'Getting exact sides in triangles with 45°, or 30° and 60°, angles.',
  'Two right triangles come up so often that their sides are worth knowing. With two 45° angles, the legs are equal. The longest side is a leg times √2. With 30° and 60°, the shortest side is across from 30°. The longest side is twice that, and the other leg is the shortest side times √3.',
  [
    {
      kind: 'half a square', at: [6, 0, 0], tight: true,
      make(r) { const n = trio(r), a = r.int(2, 20), up = r.bool(); return { q: `How long is ${named(n, 'c')}${RADICAL}?`, v: { a }, fig: special(r, n, 45, { [up ? 'a' : 'b']: String(a), c: '?' }), text: surd(a, 2), form: 'radical', exact: true } },
      steps: (v) => [HALF, `The longest side squared is ${m(`${v.a}^2 + ${v.a}^2 = 2 · ${v.a}^2`)}. So it’s a leg times √2.`, `Take the square root: ${m(surd(v.a, 2))}`],
      slips: (v): Wrong[] => [[2 * v.a, 'Twice as long is for a 30° angle. With 45°, multiply by √2.'], [surd(v.a, 3), '√3 goes with 30° and 60°. With 45°, multiply by √2.'], [v.a, 'That’s the other leg. The longest side is across from the right angle.']],
    },
    {
      kind: 'double', at: [4, 0, 0], tight: true,
      make(r) { const n = trio(r), a = r.int(2, 20); return { q: `How long is ${named(n, 'c')}?`, v: { a }, fig: special(r, n, 30, { a: String(a), c: '?' }), num: 2 * a } },
      steps: (v) => [THIRD, `The side across from 30° is ${v.a}, so the longest side is ${m(`2 × ${v.a} = ${2 * v.a}`)}`],
      slips: (v) => [[frac(v.a, 2), 'That halves it. The longest side is twice the shortest.'], [3 * v.a, 'It’s 2 times the shortest side, not 3.'], [v.a * v.a, 'That squares it. The longest side is twice the shortest.']],
    },
    {
      kind: 'third side', at: [0, 5, 0], tight: true,
      make(r) { const n = trio(r), a = r.int(2, 20); return { q: `How long is ${named(n, 'b')}${RADICAL}?`, v: { a }, fig: special(r, n, 30, { a: String(a), b: '?' }), text: surd(a, 3), form: 'radical', exact: true } },
      steps: (v) => [THIRD, `The longest side is ${m(`2 × ${v.a} = ${2 * v.a}`)}, and ${m(`${2 * v.a}^2 − ${v.a}^2 = ${3 * v.a * v.a}`)}, which is ${m(`3 · ${v.a}^2`)}. So the other leg is the shortest side times √3.`, `Take the square root: ${m(surd(v.a, 3))}`],
      slips: (v): Wrong[] => [[surd(v.a, 2), '√2 goes with 45° angles. With 30° and 60°, multiply by √3.'], [2 * v.a, 'That’s the longest side, across from the right angle.'], [surd(2 * v.a, 3), 'Multiply the shortest side by √3, not the longest one.']],
    },
    {
      kind: 'half', at: [0, 4, 0], tight: true,
      make(r) { const n = trio(r), c = 2 * r.int(2, 24); return { q: `How long is ${named(n, 'a')}?`, v: { c }, fig: special(r, n, 30, { a: '?', c: String(c) }), num: frac(c, 2) } },
      steps: (v) => [THIRD, `The longest side is ${v.c}, so this one is ${over(v.c, 2)}`],
      slips: (v) => [[2 * v.c, 'That doubles it. The side across from 30° is shorter than the longest side, not longer.'], [frac(v.c, 3), 'It’s half of the longest side, not a third.'], [v.c, 'That’s the longest side. The one across from 30° is half of it.']],
    },
    {
      kind: 'back to a leg', at: [0, 0, 4], tight: true,
      make(r) { const n = trio(r), k = r.int(2, 14), up = r.bool(); return { q: `How long is ${named(n, up ? 'a' : 'b')}${RADICAL}?`, v: { k }, fig: special(r, n, 45, { [up ? 'a' : 'b']: '?', c: String(2 * k) }), text: surd(k, 2), form: 'radical', exact: true } },
      steps: (v) => [HALF, `The longest side is a leg times √2. So divide the longest side by √2: ${m(`${2 * v.k}/√2`)}.`, `To clear the root from the bottom, multiply the top and bottom by √2: ${m(`(${2 * v.k}√2)/2 = ${surd(v.k, 2)}`)}`],
      slips: (v): Wrong[] => [[surd(2 * v.k, 2), 'That multiplies by √2. A leg is shorter than the longest side, so divide.'], [v.k, 'Half is for a 30° angle. With 45°, divide by √2.'], [surd(v.k, 3), '√3 goes with 30° and 60°. With 45°, divide by √2.']],
    },
    {
      kind: 'back from √2', at: [0, 0, 2], tight: true,
      make(r) { const n = trio(r), k = r.int(2, 14), up = r.bool(); return { q: `How long is ${named(n, up ? 'a' : 'b')}?`, v: { k }, fig: special(r, n, 45, { [up ? 'a' : 'b']: '?', c: surd(k, 2) }), num: k } },
      steps: (v) => [HALF, 'The longest side is a leg times √2. So divide the longest side by √2.', `The √2 on top and the one on the bottom cancel: ${m(`(${surd(v.k, 2)})/√2 = ${v.k}`)}`],
      slips: (v): Wrong[] => [[2 * v.k, 'That multiplies by √2. A leg is shorter than the longest side, so divide.'], [frac(v.k, 2), 'Half is for a 30° angle. With 45°, divide by √2.']],
    },
    {
      kind: 'back from √3', at: [0, 0, 6], tight: true,
      make(r) { const n = trio(r), k = r.int(1, 9), long = r.bool(); return { q: `How long is ${named(n, long ? 'c' : 'a')}${RADICAL}?`, v: { k, long: Number(long) }, fig: special(r, n, 30, { b: String(3 * k), [long ? 'c' : 'a']: '?' }), text: surd(long ? 2 * k : k, 3), form: 'radical', exact: true } },
      steps: (v) => [`The side marked ${3 * v.k} is across from 60°, so it’s the shortest side times √3.`, `Divide by √3: the shortest side is ${m(`${3 * v.k}/√3`)}. Multiply the top and bottom by √3 to clear the root: ${m(`(${3 * v.k}√3)/3 = ${surd(v.k, 3)}`)}.`, v.long ? `The longest side is twice that: ${m(surd(2 * v.k, 3))}.` : `That’s the side across from 30°: ${m(surd(v.k, 3))}.`],
      slips: (v): Wrong[] => [[surd((v.long ? 2 : 1) * 3 * v.k, 3), 'That multiplies by √3. The shortest side is shorter, so divide.'], [surd(v.long ? v.k : 2 * v.k, 3), v.long ? 'That’s the shortest side. This one is twice as long.' : 'That’s the longest side. This one is half of it.'], ...(v.long ? [[6 * v.k, 'Twice the shortest side is the longest. This side isn’t the shortest one.'] as Wrong] : v.k % 2 ? [] : [[(3 * v.k) / 2, 'Half of the longest side is the shortest. This side isn’t the longest one.'] as Wrong])],
    },
  ])

// ---------- 20.02 Sine, cosine and tangent ----------

/** How each is told: its name, and which side goes over which. */
const TELL: Readonly<Record<Trig, readonly [name: string, over: string]>> = { sin: ['Sine', 'the opposite side over the hypotenuse'], cos: ['Cosine', 'the side next to the angle over the hypotenuse'], tan: ['Tangent', 'the opposite side over the side next to the angle'] }
const FS = ['sin', 'cos', 'tan'] as const
/** The function's value from the sides opposite, next to and across from the right angle. */
const of = (f: Trig, a: number, b: number, c: number): Frac => (f === 'sin' ? frac(a, c) : f === 'cos' ? frac(b, c) : frac(a, b))
const pairOf = (f: Trig, a: number, b: number, c: number): [number, number] => (f === 'sin' ? [a, c] : f === 'cos' ? [b, c] : [a, b])
const fOf = (p: Problem, k = 'f'): Trig => str(p, k) as Trig
const LOW = ', as a fraction in lowest terms'
const ratioSlips = (f: Trig, a: number, b: number, c: number): Wrong[] => [
  ...FS.filter((g) => g !== f).map((g): Wrong => [of(g, a, b, c), `That’s the ${TELL[g][0].toLowerCase()}. ${TELL[f][0]} is ${TELL[f][1]}.`]),
  [of(f, b, a, c), 'That’s for the other acute angle. Start from the one it names.'],
  // Two that could be a sine: one upside down never is.
  ...(f === 'tan' ? [] : [[frac(f === 'sin' ? a : b, a + b), 'The hypotenuse isn’t the two legs added. Square them, add, and take the root.'], [frac(c - (f === 'sin' ? b : a), c), 'It’s the squares of the sine and the cosine that add up to 1, not the two themselves.']] as Wrong[]),
  [frac(1n * of(f, a, b, c).q, of(f, a, b, c).p), 'That’s upside down.'],
]
const sides3 = (v: Vals): (number | string)[] => ['sides', ...[v.a, v.b, v.c].sort((x, y) => x - y)]
const S2002 = skill('ma.s20.02',
  'Writing sine, cosine and tangent as one side over another.',
  'In a right triangle, pick an acute angle. The hypotenuse is across from the right angle, the opposite side is across from your angle, and the adjacent side is next to it. Sine is opposite over hypotenuse, cosine is adjacent over hypotenuse, and tangent is opposite over adjacent. One angle’s sine is the other’s cosine.',
  [
    {
      kind: 'read it off', at: [1, 0, 0], tight: true,
      make(r) { const n = trio(r), [a, b, c] = triple(r), f = r.pick(FS), fromB = r.bool(), at = fromB ? n[1] : n[0], [o, d] = fromB ? [b, a] : [a, b]; return { q: `What is ${f} ${at}${LOW}?`, v: { f, at, a: o, b: d, c }, fig: rightAt(n, a, b, r, { a: String(a), b: String(b), c: String(c) }), frac: of(f, o, d, c) } },
      same: sides3,
      steps(v, p) { const f = fOf(p), at = str(p, 'at'); return [`From angle ${at}, the opposite side is ${v.a}, the side next to it is ${v.b}, and the hypotenuse is ${v.c}.`, `${TELL[f][0]} is ${TELL[f][1]}.`, `So ${f} ${at} is ${over(...pairOf(f, v.a, v.b, v.c))}`] },
      slips: (v, p) => ratioSlips(fOf(p), v.a, v.b, v.c),
    },
    {
      kind: 'side missing', at: [0, 6, 0], tight: true,
      make(r) { const n = trio(r), [a, b, c] = triple(r), fromB = r.bool(), at = fromB ? n[1] : n[0], [o, d] = fromB ? [b, a] : [a, b], miss = r.int(0, 2), f = miss === 0 ? r.pick(['sin', 'tan'] as const) : miss === 1 ? r.pick(['cos', 'tan'] as const) : r.pick(['sin', 'cos'] as const), hide = miss === 2 ? 'c' : (miss === 0) !== fromB ? 'a' : 'b', L = { a: String(a), b: String(b), c: String(c), [hide]: '' }; return { q: `What is ${f} ${at}${LOW}?`, v: { f, at, a: o, b: d, c, miss }, fig: rightAt(n, a, b, r, L), frac: of(f, o, d, c) } },
      same: sides3,
      steps(v, p) { const f = fOf(p), at = str(p, 'at'), [x, y, z] = [v.a, v.b, v.c]; return [`${TELL[f][0]} is ${TELL[f][1]}, and one of those isn’t given.`, v.miss === 2 ? `Find the hypotenuse: ${m(`${x}^2 + ${y}^2 = ${z * z}`)}, so it’s ${z}.` : `Find the missing leg: ${m(`${z}^2 − ${v.miss ? x : y}^2 = ${(v.miss ? y : x) ** 2}`)}, so it’s ${v.miss ? y : x}.`, `So ${f} ${at} is ${over(...pairOf(f, x, y, z))}`] },
      slips: (v, p) => ratioSlips(fOf(p), v.a, v.b, v.c),
    },
    {
      kind: 'other angle', at: [0, 4, 0],
      make(r) { const d = until(() => { const k = r.int(5, 85); return k === 45 ? null : k }), sine = r.bool(), [f, g] = sine ? ['sin', 'cos'] : ['cos', 'sin']; return { q: `x is between 0 and 90, and ${g} x° = ${f} ${d}°. What number is x?`, v: { d, f, g }, num: 90 - d } },
      steps: (v) => [`Picture a right triangle with a ${v.d}° angle. The other acute angle is ${m(`90 − ${v.d} = ${90 - v.d}`)} degrees.`, 'The side opposite one of them is next to the other. So one’s sine is the other’s cosine.', `x is ${m(`${90 - v.d}`)}`],
      slips: (v) => [[v.d, 'The same angle has a different sine and cosine. Use the triangle’s other acute angle.'], [180 - v.d, 'The two acute angles in a right triangle add to 90°, not 180°.']],
    },
    {
      kind: 'from one to another', at: [0, 0, 1],
      make(r) { const [a, b, c] = triple(r, 40, 3), [f, g] = until(() => { const x = [r.pick(FS), r.pick(FS)]; return x[0] !== x[1] ? x : null }), swap = r.bool(0.4), [o, d] = swap ? [b, a] : [a, b]; return { q: swap ? `In a right triangle with acute angles A and B, ${f} A = ${N(of(f, a, b, c))}. What is ${g} B${LOW}?` : `A is an acute angle of a right triangle, and ${f} A = ${N(of(f, a, b, c))}. What is ${g} A${LOW}?`, v: { f, g, a, b, c, o, d, swap: Number(swap) }, frac: of(g, o, d, c) } },
      steps(v, p) { const f = fOf(p), g = fOf(p, 'g'), low = of(f, v.a, v.b, v.c), k = pairOf(f, v.a, v.b, v.c)[0] / Number(low.p), [a, b, c] = [v.a / k, v.b / k, v.c / k], whole = [a, b, c].every(Number.isInteger), [x, y, z] = whole ? [a, b, c] : [v.a, v.b, v.c], at = v.swap ? 'B' : 'A', [o, d] = v.swap ? [y, x] : [x, y]; return [`${TELL[f][0]} is ${TELL[f][1]}. So draw a triangle where those are ${pairOf(f, x, y, z).join(' and ')}.`, f === 'tan' ? `The hypotenuse comes from ${m(`${x}^2 + ${y}^2 = ${z * z}`)}: it’s ${z}.` : `The other leg comes from ${m(`${z}^2 − ${f === 'sin' ? x : y}^2 = ${(f === 'sin' ? y : x) ** 2}`)}: it’s ${f === 'sin' ? y : x}.`, ...(v.swap ? [`From B, the opposite side is ${o} and the side next to it is ${d}.`] : []), `So ${g} ${at} is ${over(...pairOf(g, o, d, z))}`] },
      slips: (v, p) => { const g = fOf(p, 'g'); return [...(v.swap ? [[of(g, v.a, v.b, v.c), 'That’s for angle A. From B, the opposite and adjacent sides trade places.'] as Wrong] : []), ...ratioSlips(g, v.o, v.d, v.c).filter((_, i) => !v.swap || i !== 2)] },
    },
  ])

// ---------- 20.03 A side from an angle ----------

type Side = 'a' | 'b' | 'c'
/** The six ways to find one side from another: what's known, what's wanted, and which function links them. */
const LINKS: readonly { f: Trig; known: Side; want: Side; times: boolean }[] = [
  { f: 'sin', known: 'c', want: 'a', times: true }, { f: 'cos', known: 'c', want: 'b', times: true }, { f: 'tan', known: 'b', want: 'a', times: true },
  { f: 'sin', known: 'a', want: 'c', times: false }, { f: 'cos', known: 'b', want: 'c', times: false }, { f: 'tan', known: 'a', want: 'b', times: false },
]
const ROLE: Readonly<Record<Side, string>> = { a: 'opposite it', b: 'next to it', c: 'the hypotenuse' }
const apply = (k: number, v: Frac, times: boolean): Frac => (times ? fmul(frac(k), v) : fdiv(frac(k), v))
/** Angles where sine and cosine are far enough apart to tell which was used. */
const angle = (r: R, least = 18): number => until(() => { const d = r.int(least, 72); return d < 40 || d > 50 ? d : null })
/** Rounded answers from the wrong function, or from multiplying where it divides, when they're not close to the right one. */
function sideSlips(k: number, deg: number, f: Trig, times: boolean, right: Frac, scale = frac(1)): Wrong[] {
  const at = (g: Trig, t: boolean) => fmul(scale, apply(k, F(trig3(g, deg)), t)), all: [Frac, string][] = [[at(f, !times), times ? 'That divides. Here the side you want is on top, so multiply.' : 'That multiplies. Here the side you want is on the bottom, so divide.'], ...FS.filter((g) => g !== f).map((g): [Frac, string] => [at(g, times), `That uses ${g}. Check which two sides you have, starting from the angle.`])]
  return all.filter(([v]) => !tooNear(v, right, 1)).map(([v, note]) => [rounded(v, 1), note])
}
const FIND = 'Find x to the nearest tenth. A calculator is fine.'
function sideAsk(r: R, times: boolean): Ask {
  return until(() => {
    const link = r.pick(LINKS.filter((l) => l.times === times)), deg = angle(r), k = r.int(4, 30), n = trio(r, true), low = F(trig3(link.f, deg)), raw = apply(k, low, times), exact = apply(k, trig(link.f, deg), times)
    if (!settled(raw, exact, 1) || Number(exact.p) / Number(exact.q) > 60) return null
    const t = (deg * Math.PI) / 180, size = link.known === 'c' ? k : link.known === 'a' ? k / Math.sin(t) : k / Math.cos(t), fromB = r.bool(), [a, b] = [size * Math.sin(t), size * Math.cos(t)]
    // Seen from B, the two legs trade places.
    const put = (s: Side): Side => (!fromB || s === 'c' ? s : s === 'a' ? 'b' : 'a')
    return { q: `${FIND} ${given(deg)}`, v: { deg, k, f: link.f, times: Number(times), at: fromB ? n[1] : n[0], known: link.known, want: link.want }, fig: rightAt(n, fromB ? b : a, fromB ? a : b, r, { [put(link.known)]: String(k), [put(link.want)]: 'x' }, { [fromB ? 'B' : 'A']: `${deg}°` }), raw: six(raw), places: 1 }
  })
}
const sideSteps = (v: Vals, p: Problem): string[] => {
  const f = fOf(p), t3 = shown3(f, v.deg), raw = apply(v.k, F(trig3(f, v.deg)), !!v.times)
  return [
    `Start from the ${v.deg}° angle. The side marked x is ${ROLE[str(p, 'want') as Side]}, and the ${v.k} is ${ROLE[str(p, 'known') as Side]}.`,
    `${TELL[f][0]} is ${TELL[f][1]}. So ${f} ${v.deg}° is ${v.times ? `x over ${v.k}` : `${v.k} over x`}.`,
    v.times ? `Multiply both sides by ${v.k}: x is ${v.k} × ${t3} = ${about(raw)}.` : `Multiply both sides by x, then divide by ${t3}: x is ${v.k} ÷ ${t3}, about ${about(raw)}.`,
    `To the nearest tenth, that’s ${say(rounded(raw, 1), 1)}.`,
  ]
}
const equalSides = (r: R, n: [string, string, string], deg: number, base: number, labels: [side: string, base: string]) => { const [turn, flip] = pose(r), [A, B, C] = n; return figure(`Triangle ${A}${B}${C}.`, placed({ [B]: [0, 0], [C]: [base, 0], [A]: apexBy(base, deg, deg) }, turn, flip), [[A + B, labels[0], '|'], [A + C, '', '|'], [B + C, labels[1]]], [[A + B + C, `${deg}°`]]) }
const S2003 = skill('ma.s20.03',
  'Finding a side of a right triangle from an angle and one side.',
  'Start from the angle you know. Name the side you have and the side you want: opposite it, next to it, or the hypotenuse. Those two pick the function: sine is opposite over hypotenuse, cosine is adjacent over hypotenuse, tangent is opposite over adjacent. Write that as an equation, then multiply or divide to get x alone.',
  [
    { kind: 'x on top', at: [1, 0, 0], tight: true, make: (r) => sideAsk(r, true), steps: sideSteps, slips: (v, p) => sideSlips(v.k, v.deg, fOf(p), true, apply(v.k, F(trig3(fOf(p), v.deg)), true)) },
    { kind: 'x on the bottom', at: [0, 1, 0], tight: true, make: (r) => sideAsk(r, false), steps: sideSteps, slips: (v, p) => sideSlips(v.k, v.deg, fOf(p), false, apply(v.k, F(trig3(fOf(p), v.deg)), false)) },
    {
      kind: 'base', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const deg = angle(r, 32), k = r.int(5, 24), raw = fmul(frac(2 * k), F(trig3('cos', deg))), exact = fmul(frac(2 * k), trig('cos', deg)); return settled(raw, exact, 1) ? { q: `${FIND} ${given(deg)}`, v: { deg, k }, fig: equalSides(r, trio(r, true), deg, 2 * k * Math.cos((deg * Math.PI) / 180), [String(k), 'x']), raw: six(raw), places: 1 } : null }),
      steps(v) { const half = apply(v.k, F(trig3('cos', v.deg)), true), raw = fmul(frac(2), half); return ['Two sides are equal, so a line from where they meet to the middle of the third side makes two matching right triangles.', `In one of them, the hypotenuse is ${v.k}, and half of x is next to the ${v.deg}° angle. That’s cosine.`, `So half of x is ${v.k} × ${shown3('cos', v.deg)} = ${about(half)}.`, `Double it for all of x: 2 × ${about(half)} = ${about(raw)}.`, `To the nearest tenth, that’s ${say(rounded(raw, 1), 1)}.`] },
      slips(v) { const right = fmul(frac(2 * v.k), F(trig3('cos', v.deg))); return [[rounded(fmul(frac(v.k), F(trig3('cos', v.deg))), 1), 'That’s half of x. Double it.'], ...sideSlips(v.k, v.deg, 'cos', true, right, frac(2))] },
    },
    {
      kind: 'equal sides', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const deg = angle(r, 32), k = r.int(3, 20), raw = fdiv(frac(k), F(trig3('cos', deg))), exact = fdiv(frac(k), trig('cos', deg)); return settled(raw, exact, 1) ? { q: `${FIND} ${given(deg)}`, v: { deg, k }, fig: equalSides(r, trio(r, true), deg, 2 * k, ['x', String(2 * k)]), raw: six(raw), places: 1 } : null }),
      steps(v) { const raw = fdiv(frac(v.k), F(trig3('cos', v.deg))); return ['Two sides are equal, so a line from where they meet to the middle of the third side makes two matching right triangles.', `In one of them, the side next to the ${v.deg}° angle is half of ${2 * v.k}, which is ${v.k}, and x is the hypotenuse. That’s cosine.`, `So cos ${v.deg}° is ${v.k} over x, and x is ${v.k} ÷ ${shown3('cos', v.deg)}, about ${about(raw)}.`, `To the nearest tenth, that’s ${say(rounded(raw, 1), 1)}.`] },
      slips(v) { const right = fdiv(frac(v.k), F(trig3('cos', v.deg))); return [[rounded(fmul(frac(2), right), 1), 'That uses the whole third side. Only half of it is in the right triangle.'], ...sideSlips(v.k, v.deg, 'cos', false, right)] },
    },
  ])

// ---------- 20.04 An angle from two sides ----------

const TO_DEG = 180 / Math.PI
/** The angle with this sine, cosine or tangent, to two places, when it's not close to halfway between two whole degrees. */
function back(f: Trig, v: number): Dec | null {
  const d = (f === 'sin' ? Math.asin(v) : f === 'cos' ? Math.acos(v) : Math.atan(v)) * TO_DEG
  return Math.abs((d % 1) - 0.5) < 0.12 ? null : scaled(Math.round(d * 100), 2)
}
const degIn = (d: Dec): string => about(F(d))
/** The other two functions' angles for the same number, where there is one and it's not close. */
const otherWays = (f: Trig, v: number, right: number, note = 'Check which two sides you have, starting from the angle.'): Wrong[] => FS.filter((g) => g !== f && (g === 'tan' || v <= 1)).flatMap((g): Wrong[] => { const d = Math.round((g === 'sin' ? Math.asin(v) : g === 'cos' ? Math.acos(v) : Math.atan(v)) * TO_DEG); return Math.abs(d - right) < 2 ? [] : [[d, `That goes back from ${g}. ${note}`]] })
const near = (d: Dec): number => Number(rounded(d, 0).n)
const KEY: Readonly<Record<Trig, string>> = { sin: 'sine', cos: 'cosine', tan: 'tangent' }
/** Two whole sides that make a clear angle, neither close to the other. */
const twoSides = (r: R, f: Trig): [number, number, Dec] => until(() => { const x = r.int(3, 24), y = r.int(4, 30), v = x / y, d = f !== 'tan' && v >= 0.96 ? null : v > 4 || v < 0.25 ? null : back(f, v); return d && near(d) >= 16 && near(d) <= 74 && Math.abs(near(d) - 45) > 3 ? [x, y, d] : null })
const S2004 = skill('ma.s20.04',
  'Finding an angle of a right triangle from two of its sides.',
  'Two sides give a sine, cosine or tangent, and each value goes with just one acute angle. To go backward, look the value up in a table, or use a calculator’s inverse key. Set it to degrees. Press 2nd or shift, then sin, cos or tan. Which key depends on which two sides you have.',
  [
    {
      kind: 'table', at: [5, 0, 0],
      make(r) { const f = r.pick(FS), from = r.int(12, 66), at = from + r.int(0, 4), five = [0, 1, 2, 3, 4].map((i) => from + i); return { q: `${f} A is about ${shown3(f, at)}. Use the table. How many degrees is angle A?`, v: { f, from, at }, fig: { kind: 'table', rows: [{ name: 'A', cells: five.map((d) => `${d}°`) }, { name: f, cells: five.map((d) => shown3(f, d)) }] }, num: at } },
      steps: (v, p) => [`Find ${shown3(fOf(p), v.at)} in the ${str(p, 'f')} row. That row goes with the angle above it.`, `Above it is ${m(`${v.at}`)} degrees.`],
      slips: (v) => [[v.at + 1, 'That’s one column over. Check the number under it.'], [v.at - 1, 'That’s one column over. Check the number under it.']],
    },
    {
      kind: 'closest', at: [5, 0, 0], tight: true,
      make: (r) => until(() => { const f = r.pick(FS), from = r.int(18, 66), n = trio(r), [x, y] = [r.int(3, 20), r.int(5, 24)], v = x / y, d = f !== 'tan' && v >= 0.96 ? null : back(f, v); if (!d || near(d) < from + 1 || near(d) > from + 3) return null; const five = [0, 1, 2, 3, 4].map((i) => from + i); return { q: `${f} ${n[0]} is ${showFrac(frac(x, y))}. Use the table. Which of its angles is ${n[0]} closest to, in degrees?`, v: { f, from, x: Number(frac(x, y).p), y: Number(frac(x, y).q), at: near(d), A: n[0] }, fig: { kind: 'table', rows: [{ name: n[0], cells: five.map((k) => `${k}°`) }, { name: f, cells: five.map((k) => shown3(f, k)) }] }, num: near(d) } }),
      steps: (v, p) => [`As a decimal, ${v.x}/${v.y} is ${v.x} ÷ ${v.y}, about ${about(frac(v.x, v.y))}.`, `In the ${str(p, 'f')} row, the closest number is ${shown3(fOf(p), v.at)}.`, `It goes with ${m(`${v.at}`)} degrees.`],
      slips: (v) => [[v.at + 1, 'Check how far each number in the row is from yours. Another one is closer.'], [v.at - 1, 'Check how far each number in the row is from yours. Another one is closer.']],
    },
    {
      kind: 'calculator', at: [0, 4, 0],
      make: (r) => until(() => { const f = r.pick(FS), n = f === 'tan' ? r.int(26, 330) : r.int(20, 95), d = back(f, n / 100); return d && Math.abs(near(d) - 45) > 3 ? { q: `${f} A = ${n < 100 ? `0.${n}` : `${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}`}. Use a calculator. What is angle A, to the nearest degree?`, v: { f, n, d: near(d) }, raw: d, places: 0 } : null }),
      steps(v, p) { const f = fOf(p), d = back(f, v.n / 100)!; return [`You know the ${KEY[f]} and want the angle, so go backward: use the inverse ${KEY[f]} key.`, `With the calculator in degrees, it gives about ${degIn(d)}.`, `To the nearest degree, that’s ${v.d}.`] },
      slips: (v, p) => otherWays(fOf(p), v.n / 100, v.d, `The question gives ${fOf(p)}.`),
    },
    {
      kind: 'triangle', at: [0, 6, 0], tight: true,
      make(r) { const f = r.pick(FS), [x, y, d] = twoSides(r, f), n = trio(r), t = Number(d.n) / 100 / TO_DEG, size = f === 'sin' ? y : f === 'cos' ? y : Math.hypot(x, y), [a, b] = f === 'tan' ? [x, y] : [size * Math.sin(t), size * Math.cos(t)], fromB = r.bool(), at = fromB ? n[1] : n[0], L: Record<string, string> = f === 'sin' ? { a: String(x), c: String(y) } : f === 'cos' ? { b: String(x), c: String(y) } : { a: String(x), b: String(y) }, put = fromB ? { a: L.b, b: L.a, c: L.c } : L; return { q: `Use a calculator. What is angle ${at}, to the nearest degree?`, v: { f, x, y, d: near(d), at }, fig: rightAt(n, fromB ? b : a, fromB ? a : b, r, put, { [fromB ? 'B' : 'A']: '?' }), raw: d, places: 0 } },
      steps(v, p) { const f = fOf(p), d = back(f, v.x / v.y)!, [s, t] = f === 'sin' ? ['a', 'c'] : f === 'cos' ? ['b', 'c'] : ['a', 'b']; return [`From angle ${str(p, 'at')}, the ${v.x} is ${ROLE[s as Side]} and the ${v.y} is ${ROLE[t as Side]}. Those two make ${KEY[f]}.`, `So ${f} ${str(p, 'at')} is ${v.x} ÷ ${v.y}, about ${about(frac(v.x, v.y))}.`, `Go backward with the inverse ${KEY[f]} key: about ${degIn(d)}.`, `To the nearest degree, that’s ${v.d}.`] },
      slips: (v, p) => [...otherWays(fOf(p), v.x / v.y, v.d), ...(Math.abs(90 - 2 * v.d) > 2 && fOf(p) === 'tan' ? [[90 - v.d, 'That’s the other acute angle. Put the opposite side on top.'] as Wrong] : [])],
    },
    {
      kind: 'equal sides', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const k = r.int(3, 16), s = r.int(6, 26), v = k / s; if (v > 0.94) return null; const d = back('cos', v); return d && near(d) > 22 && near(d) < 76 && Math.abs(near(d) - 45) > 3 ? equalAngle(r, k, s, d) : null }),
      steps(v) { const d = back('cos', v.k / v.s)!; return ['Two sides are equal, so a line from where they meet to the middle of the third side makes two matching right triangles.', `In one of them, half of ${2 * v.k}, which is ${v.k}, is next to the angle, and ${v.s} is the hypotenuse. That’s cosine.`, `${v.k} ÷ ${v.s} is about ${about(frac(v.k, v.s))}. The inverse cosine key gives about ${degIn(d)}.`, `To the nearest degree, that’s ${v.d}.`] },
      slips: (v) => [...(2 * v.k < v.s ? [[Math.round(Math.acos((2 * v.k) / v.s) * TO_DEG), 'That uses the whole third side. Only half of it is in the right triangle.'] as Wrong] : []), ...otherWays('cos', v.k / v.s, v.d)],
    },
    {
      kind: 'between equal sides', at: [0, 0, 5], tight: true,
      make: (r) => until(() => { const k = r.int(3, 16), s = r.int(6, 26), v = k / s; if (v > 0.9) return null; const h = Math.asin(v) * TO_DEG, d = 2 * h; return d > 24 && d < 120 && Math.abs(d - 90) > 4 && Math.abs((d % 1) - 0.5) > 0.12 ? topAngle(r, k, s, scaled(Math.round(d * 100), 2)) : null }),
      steps(v, p) { const h = scaled(Math.round(Math.asin(v.k / v.s) * TO_DEG * 100), 2); return ['Two sides are equal, so a line from where they meet to the middle of the third side makes two matching right triangles, and cuts the angle in half.', `In one of them, half of ${2 * v.k}, which is ${v.k}, is opposite the half angle, and ${v.s} is the hypotenuse. That’s sine.`, `${v.k} ÷ ${v.s} is about ${about(frac(v.k, v.s))}. The inverse sine key gives about ${degIn(h)}.`, `That’s half of angle ${str(p, 'at')}, so double it before rounding: 2 × ${degIn(h)} = ${say(rounded(fmul(frac(2), F(h)), 2), 2)}.`, `To the nearest degree, that’s ${v.d}.`] },
      slips: (v) => [[Math.round(Math.asin(v.k / v.s) * TO_DEG), 'That’s half of the angle. Double it.'], [Math.round(Math.acos(v.k / v.s) * TO_DEG), 'That’s one of the two equal angles. This one is between the equal sides.']],
    },
  ])
function equalAngle(r: R, k: number, s: number, d: Dec): Ask { const n = trio(r), [turn, flip] = pose(r), [A, B, C] = n; return { q: `Use a calculator. What is angle ${B}, to the nearest degree?`, v: { k, s, d: near(d) }, fig: figure(`Triangle ${A}${B}${C}.`, placed({ [B]: [0, 0], [C]: [2 * k, 0], [A]: [k, Math.sqrt(s * s - k * k)] }, turn, flip), [[A + B, String(s), '|'], [A + C, '', '|'], [B + C, String(2 * k)]], [[A + B + C, '?']]), raw: d, places: 0 } }
function topAngle(r: R, k: number, s: number, d: Dec): Ask { const n = trio(r), [turn, flip] = pose(r), [A, B, C] = n; return { q: `Use a calculator. What is angle ${A}, to the nearest degree?`, v: { k, s, d: near(d), at: A }, fig: figure(`Triangle ${A}${B}${C}.`, placed({ [B]: [0, 0], [C]: [2 * k, 0], [A]: [k, Math.sqrt(s * s - k * k)] }, turn, flip), [[A + B, String(s), '|'], [A + C, '', '|'], [B + C, String(2 * k)]], [[B + A + C, '?']]), raw: d, places: 0 } }

// ---------- 20.06 Area from two sides and the angle between them ----------

/** A triangle by two sides and the angle between them, at its third letter. */
const wedge = (r: R, [A, B, C]: [string, string, string], b: number, a: number, deg: number, labels: [string, string] = [String(b), String(a)]) => { const [turn, flip] = pose(r); return figure(`Triangle ${A}${B}${C}.`, placed({ [C]: [0, 0], [A]: [b, 0], [B]: polar(a, deg) }, turn, flip), [[A + C, labels[0]], [B + C, labels[1]], [A + B, '']], [[A + C + B, `${deg}°`]]) }
const twoOf = (r: R, lo: number, hi: number): [number, number] => until(() => { const x = [r.int(lo, hi), r.int(lo, hi)] as [number, number]; return x[0] !== x[1] && Math.max(...x) / Math.min(...x) < 2.4 ? x : null })
const S2006 = skill('ma.s20.06',
  'Finding a triangle’s area without being told its height.',
  'A triangle’s area is half of a side times the height. When you know two sides, a and b, and the angle C between them, the height is a times sin C. So the area is half of a times b times sin C. For an angle over 90°, take it from 180° first: both have the same sine.',
  [
    {
      kind: 'with 30°', at: [1, 0, 0], tight: true,
      make(r) { const [a, b] = until(() => { const x = twoOf(r, 4, 20); return (x[0] * x[1]) % 4 ? null : x }); return { q: 'What is the triangle’s area, in square units? Use sin 30° = 1/2.', v: { a, b }, fig: wedge(r, trio(r), b, a, 30), num: frac(a * b, 4) } },
      steps: (v) => [`The two sides are ${v.b} and ${v.a}, and the 30° angle is between them.`, `The height is ${v.a} times the sine of the angle: ${m(`${v.a} × 1/2 = ${N(frac(v.a, 2))}`)}.`, `The area is half of side times height: ${m(`1/2 × ${v.b} × ${N(frac(v.a, 2))} = ${N(frac(v.a * v.b, 4))}`)}`],
      slips: (v) => [[frac(v.a * v.b, 2), 'That leaves out the sine, or the half. Take half for the triangle and half again for sin 30°.'], [v.a * v.b, 'That’s a rectangle with those sides. Multiply by the sine of the angle, and by a half.'], [15 * v.a * v.b, 'Multiply by the sine of 30°, which is 1/2, not by 30.']],
    },
    {
      kind: 'any angle', at: [0, 1, 0], tight: true,
      make: (r) => until(() => { const [a, b] = twoOf(r, 4, 16), deg = until(() => { const d = r.int(32, 80); return Math.abs(d - 45) > 5 && d !== 30 ? d : null }), raw = fmul(frac(a * b, 2), F(trig3('sin', deg))), exact = fmul(frac(a * b, 2), trig('sin', deg)); return settled(raw, exact, 1) ? { q: `What is the triangle’s area, to the nearest tenth? A calculator is fine. Use sin ${deg}° = ${shown3('sin', deg)}.`, v: { a, b, deg }, fig: wedge(r, trio(r), b, a, deg), raw: six(raw), places: 1 } : null }),
      steps(v) { const raw = fmul(frac(v.a * v.b, 2), F(trig3('sin', v.deg))); return [`The two sides are ${v.b} and ${v.a}, and the ${v.deg}° angle is between them.`, `Half of their product is ${m(`1/2 × ${v.b} × ${v.a} = ${N(frac(v.a * v.b, 2))}`)}.`, `Multiply by the sine of the angle: ${(v.a * v.b) / 2} × ${shown3('sin', v.deg)} = ${say(raw3(raw), raw3(raw).s)}.`, `To the nearest tenth, that’s ${say(rounded(raw, 1), 1)}.`] },
      slips(v) { const right = fmul(frac(v.a * v.b, 2), F(trig3('sin', v.deg))); return [[rounded(fmul(frac(2), right), 1), 'That leaves out the half. A triangle is half of side times height.'], [frac(v.a * v.b, 2), 'That leaves out the sine. The height is less than the slanted side.'], ...(tooNear(fmul(frac(v.a * v.b, 2), F(trig3('cos', v.deg))), right, 1) ? [] : [[rounded(fmul(frac(v.a * v.b, 2), F(trig3('cos', v.deg))), 1), 'That uses cosine. The height is opposite the angle, so it’s sine.'] as Wrong])] },
    },
    {
      kind: 'exact', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const [a, b] = twoOf(r, 4, 18), deg = r.pick([45, 60]), j = deg === 45 ? 2 : 3; return (a * b) % 4 === 0 ? { q: `What is the triangle’s area${RADICAL}? Use sin ${deg}° = √${j}/2.`, v: { a, b, deg, j }, fig: wedge(r, trio(r), b, a, deg), text: surd((a * b) / 4, j), form: 'radical', exact: true } : null }),
      steps: (v) => [`The two sides are ${v.b} and ${v.a}, and the ${v.deg}° angle is between them.`, `Half of their product is ${m(`1/2 × ${v.b} × ${v.a} = ${(v.a * v.b) / 2}`)}.`, `Multiply by the sine: ${m(`${(v.a * v.b) / 2} · √${v.j}/2 = ${surd((v.a * v.b) / 4, v.j)}`)}.`],
      slips: (v): Wrong[] => [[surd((v.a * v.b) / 2, v.j), 'One half is missing. There’s one for the triangle and one in the sine.'], [surd(v.a * v.b, v.j), 'Two halves are missing: one for the triangle and one in the sine.'], [(v.a * v.b) / 4, 'The root is missing. The sine has it on top.'], [surd((v.a * v.b) / 4, 5 - v.j), `Check which sine goes with ${v.deg}°.`]],
    },
    {
      kind: 'over 90°', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const [a, b] = twoOf(r, 4, 14), less = until(() => { const d = r.int(25, 80); return Math.abs(d - 45) > 4 && d !== 30 ? d : null }), raw = fmul(frac(a * b, 2), F(trig3('sin', less))), exact = fmul(frac(a * b, 2), trig('sin', less)); return settled(raw, exact, 1) ? { q: `What is the triangle’s area, to the nearest tenth? A calculator is fine. Use sin ${less}° = ${shown3('sin', less)}.`, v: { a, b, deg: 180 - less, less }, fig: wedge(r, trio(r), b, a, 180 - less), raw: six(raw), places: 1 } : null }),
      steps(v) { const raw = fmul(frac(v.a * v.b, 2), F(trig3('sin', v.less))); return [`The angle between the two sides is ${v.deg}°. Its sine is the same as the sine of ${m(`180 − ${v.deg} = ${v.less}`)} degrees.`, `Half of the sides’ product is ${m(`1/2 × ${v.b} × ${v.a} = ${N(frac(v.a * v.b, 2))}`)}.`, `Multiply by the sine: ${(v.a * v.b) / 2} × ${shown3('sin', v.less)} = ${say(raw3(raw), raw3(raw).s)}.`, `To the nearest tenth, that’s ${say(rounded(raw, 1), 1)}.`] },
      slips(v) { const right = fmul(frac(v.a * v.b, 2), F(trig3('sin', v.less))); return [[rounded(fmul(frac(2), right), 1), 'That leaves out the half. A triangle is half of side times height.'], [frac(v.a * v.b, 2), 'That leaves out the sine. The height is less than the slanted side.']] },
    },
    {
      kind: 'back to a side', at: [0, 0, 4], tight: true,
      make: (r) => until(() => { const [a, b] = twoOf(r, 4, 20); return a * b % 4 === 0 ? { q: `The triangle’s area is ${(a * b) / 4} square units. How long is the side marked x? Use sin 30° = 1/2.`, v: { a, b, area: (a * b) / 4 }, fig: wedge(r, trio(r, true), b, a, 30, [String(b), 'x']), num: a } : null }),
      steps: (v) => [`The area is half of ${v.b} times x times the sine of 30°.`, `Half of ${v.b}, times 1/2, is ${m(`1/2 × ${v.b} × 1/2 = ${N(frac(v.b, 4))}`)}. So the area is ${N(frac(v.b, 4))} times x.`, `Divide the area by that: ${m(`${v.area} ÷ ${v.b % 4 ? `(${N(frac(v.b, 4))})` : v.b / 4} = ${v.a}`)}`],
      slips: (v) => [[frac(v.a, 2), 'One half is missing. There’s one for the triangle and one for sin 30°.'], [frac(v.a, 4), 'That divides the area by the side only. Undo both halves too.'], [2 * v.a, 'That undoes one half too many.']],
    },
  ])
/** An area worked out in full, which has four places at most. */
const raw3 = (v: Frac): Dec => rounded(v, 4)

export const TRIG_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s20.01': S2001, 'ma.s20.02': S2002, 'ma.s20.03': S2003, 'ma.s20.04': S2004, 'ma.s20.06': S2006 }
