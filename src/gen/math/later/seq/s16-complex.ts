// Strand 16, first half: numbers with i in them, on their own, on the complex
// plane, and by distance and angle. Angles are in degrees.

import { frac, gcd, grid, keep, m, N, outOf, range, signed, skill, sum, surd, until, word, type Frac, type FullMaker, type Grid, type R, type Wrong } from './kit.ts'

type C = readonly [number, number]
const FORM = { form: 'complex', letters: 'i' } as const
/** "3 − 4i", "−i", "5". */
const cx = ([a, b]: readonly [number | Frac, number | Frac]): string => sum([[a, ''], [b, 'i']])
const br = (z: C): string => `(${cx(z)})`
/** The top of a fraction: in parentheses only when it has two parts. */
const top = (z: C): string => (z[0] && z[1] ? br(z) : cx(z))
const by = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]
const conj = ([a, b]: C): C => [a, -b]
const len2 = ([a, b]: C): number => a * a + b * b
/** A number with both parts, neither 0, up to so much in size. */
const two = (r: R, most = 7): C => [signed(r, 1, most), signed(r, 1, most)]
/** Two numbers multiplied part by part, before i² is put in, and what's done in lines: "The top: …". */
const parts = (a: C, b: C): string => sum(([[a[0] * b[0], ''], [a[0] * b[1], 'i'], [a[1] * b[0], 'i'], [a[1] * b[1], 'i^2']] as const).filter(([k]) => k))
const product = (what: string, a: C, b: C): string[] => [`${what}: ${m(`${top(a)}${br(b)} = ${parts(a, b)}`)}.`, ...(a[1] && b[1] ? [`${m('i^2')} is −1, so that’s ${m(cx(by(a, b)))}.`] : [])]
const pows = (z: C, n: number): C => range(n).reduce<C>((w) => by(w, z), [1, 0])

// ---------- 16.01 The number i and its powers ----------

const TURN = ['1', 'i', '−1', '−i'] as const
/** i to a power, as [real, imaginary]. */
const iTo = (n: number): C => ([[1, 0], [0, 1], [-1, 0], [0, -1]] as const)[((n % 4) + 4) % 4]
/** "4i√3": a number, i, and what's left under the root. */
const iRoot = (n: number): string => { const [k, j] = outOf(n); return `${k === 1 ? '' : k}i${j === 1 ? '' : `√${j}`}` }
const S1601 = skill('ma.s16.01',
  'Working with the square root of a negative number.',
  'No real number has a negative square. So `i` is a new number, with `i^2 = −1`. Its powers go around in four steps: `i`, `−1`, `−i`, `1`, and then again. Four of them multiply to 1, so only what’s left after dividing the power by 4 matters. A minus under a root comes out as `i`.',
  [
    {
      kind: 'a high power', at: [6, 0, 0],
      make(r) { const n = r.int(5, 99); return { q: `Simplify ${m(`i^${n}`)}.`, v: { n }, text: cx(iTo(n)), ...FORM } },
      steps({ n }) { const k = Math.floor(n / 4), left = n % 4; return [`Every four factors of ${m('i')} multiply to 1, so they drop out.`, `${n} = 4 × ${k}${left ? ` + ${left}. That leaves ${left} of them.` : ', with none left over.'}`, left ? `${m(`i^${n} = ${left === 1 ? 'i' : `i^${left} = ${TURN[left]}`}`)}` : `${m(`i^${n} = 1`)}`] },
      slips: ({ n }): Wrong[] => range(3, 1).map((k): Wrong => [cx(iTo(n + k)), k === 2 ? `Check the sign. ${m('i^2')} is −1 and ${m('i^4')} is 1.` : `Divide ${n} by 4 again. It’s what’s left over that counts, ${n % 4 || 'and here that’s nothing'}.`]),
    },
    {
      kind: 'root of a negative', at: [5, 0, 0],
      make(r) { const k = r.int(2, 15), c = r.pick([1, 1, 2, 3, -1]); return { q: `Simplify ${m(`${c === 1 ? '' : c === -1 ? '−' : c}√(−${k * k})`)}.`, v: { k, c }, text: cx([0, c * k]), ...FORM } },
      steps: ({ k, c }) => [`Split the minus off: ${m(`√(−${k * k}) = √${k * k} · √(−1)`)}.`, `${m('√(−1)')} is ${m('i')}, and ${m(`√${k * k} = ${k}`)}.`, c === 1 ? `Together: ${m(`√(−${k * k}) = ${k}i`)}` : `Multiply by what’s in front: ${m(`${c === -1 ? '−' : c}√(−${k * k}) = ${cx([0, c * k])}`)}`],
      slips: ({ k, c }): Wrong[] => [[N(-c * k), `Squaring ${N(-k)} gives ${k * k}, not −${k * k}. The minus comes out as ${m('i')}.`], [N(c * k), `The minus under the root comes out as ${m('i')}.`], [cx([0, -c * k]), 'Check the sign.'], [`${N(c * k * k)}i`, `The ${k * k} is still under the root, so take its root too.`]],
    },
    {
      kind: 'a square comes out', at: [0, 5, 0],
      make: (r) => until(() => { const j = r.pick([2, 3, 5, 6, 7, 10, 11]), k = r.int(1, 7), n = k * k * j; return n > 300 ? null : { q: `Simplify ${m(`√(−${n})`)}.`, v: { n, k, j }, text: iRoot(n), ...FORM } }),
      steps: ({ n, k, j }) => [`The minus comes out first, as ${m('i')}: ${m(`√(−${n}) = i√${n}`)}.`, ...(k > 1 ? [`Then look for a square in ${n}: ${n} = ${k * k} × ${j}, so ${m(`√${n} = ${k}√${j}`)}.`] : [`No square bigger than 1 goes into ${n}, so its root stays.`]), `So it’s ${m(iRoot(n))}`],
      slips: ({ n, k, j }): Wrong[] => [[surd(1, n), `The minus under the root comes out as ${m('i')}.`], [`−${surd(1, n)}`, `A minus under the root isn’t a minus in front. It comes out as ${m('i')}.`], ...(k > 1 ? [[`${k * k}i√${j}`, `The ${k * k} comes out as its root, ${k}.`] as Wrong] : [])],
    },
    {
      kind: 'two roots multiplied', at: [0, 5, 0],
      make: (r) => until(() => { const s = r.pick([1, 1, 2, 3, 5]), a = r.int(1, 6), b = r.int(1, 7), x = a * a * s, y = b * b * s, one = r.bool(0.25); return x === y || x * y === 1 ? null : { q: `Simplify ${m(`√(−${x}) · √${one ? y : `(−${y})`}`)}.`, v: { x, y, a, b, s, one: Number(one) }, text: one ? cx([0, a * b * s]) : N(-a * b * s), ...FORM } }),
      steps: ({ x, y, a, b, s, one }) => [`Take out each minus before multiplying: ${m(`√(−${x}) = ${iRoot(x)}`)}${one ? '' : ` and ${m(`√(−${y}) = ${iRoot(y)}`)}`}.`, ...(one ? [`The roots multiply: ${m(`√${x} · √${y} = √${x * y}`)}, which is ${a * b * s}.`, `There’s one ${m('i')}: ${m(`${a * b * s}i`)}`] : [`The roots make ${m(`√${x} · √${y} = √${x * y}`)}, which is ${a * b * s}.`, `The two ${m('i')}s make ${m('i^2 = −1')}: ${m(`${a * b * s}i^2 = ${N(-a * b * s)}`)}`])],
      slips: ({ a, b, s, one }): Wrong[] => (one ? [[N(-a * b * s), `There’s only one ${m('i')}, so nothing makes −1.`], [N(a * b * s), `The minus under the first root comes out as ${m('i')}.`]] : [[N(a * b * s), `Multiplying under the roots first loses the minus signs. Take out ${m('i')} from each, then ${m('i^2')} is −1.`], [cx([0, a * b * s]), `There are two of them, one from each root, and ${m('i^2')} is −1.`]]),
    },
    {
      kind: 'solve a square', at: [0, 5, 0],
      make: (r) => until(() => { const k = r.int(1, 12), a = r.pick([1, 1, 2, 3, 4]), c = r.pick([0, 0, 1]) * r.int(1, 20); return { q: `Solve ${m(`${a === 1 ? '' : a}x^2 + ${a * k * k + c} = ${c}`)}. Use ${m('i')} if you need it.`, v: { a, k, c }, text: `${cx([0, -k])}, ${cx([0, k])}`, form: 'solutions', letters: 'xi' } }),
      steps: ({ a, k, c }) => [`Take ${a * k * k + c} from both sides: ${m(`${a === 1 ? '' : a}x^2 = ${N(-a * k * k)}`)}.`, ...(a > 1 ? [`Divide by ${a}: ${m(`x^2 = ${N(-k * k)}`)}.`] : []), `No real number has that square, but ${m(k === 1 ? 'i^2 = −1' : `(${k}i)^2 = ${N(-k * k)}`)} does it.`, `Its opposite works too, as with any square: ${m(`x = ${cx([0, -k])}, x = ${cx([0, k])}`)}`],
      slips: ({ k }): Wrong[] => [[cx([0, k]), `${m(cx([0, -k]))} works too.`], [`${N(-k)}, ${k}`, `Those square to ${k * k}, not ${N(-k * k)}. They need an ${m('i')}.`], ['no solution', `No real number works, but numbers with ${m('i')} do.`]],
    },
    {
      kind: 'powers multiplied', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const a = signed(r, 2, 6), b = signed(r, 2, 6, 0.3), p = r.int(2, 15), q = r.int(2, 15), z = iTo(p + q); return { q: `Simplify ${m(`${N(a)}i^${p} · ${b < 0 ? `(${N(b)}i^${q})` : `${b}i^${q}`}`)}.`, v: { a, b, p, q }, text: cx([a * b * z[0], a * b * z[1]]), ...FORM } }),
      steps({ a, b, p, q }) { const n = p + q, z = iTo(n), left = n % 4; return [`Multiply the numbers, and add the powers: ${m(`${N(a * b)}i^${n}`)}.`, `${n} = 4 × ${Math.floor(n / 4)}${left ? ` + ${left}, so ${m(`i^${n} = ${TURN[left]}`)}` : `, so ${m(`i^${n} = 1`)}`}.`, `${left === 1 ? 'So it’s' : 'Put that in:'} ${m(cx([a * b * z[0], a * b * z[1]]))}`] },
      slips({ a, b, p, q }): Wrong[] { const at = (n: number) => { const z = iTo(n); return cx([a * b * z[0], a * b * z[1]]) }; return [[at(p * q), 'Powers of the same thing add when they’re multiplied.'], [at(p + q + 2), 'Check the sign of that power.'], [cx([(a + b) * iTo(p + q)[0], (a + b) * iTo(p + q)[1]]), 'The numbers in front multiply.']] },
    },
    {
      kind: 'a long run', at: [0, 0, 5], apart: /goes into evenly|are left over/,
      make: (r) => until(() => { const n = r.int(9, 60), from = r.pick([1, 1, 0]), z = range(n - from + 1, from).map(iTo).reduce((a, b) => [a[0] + b[0], a[1] + b[1]] as const); return { q: `What does ${from ? '' : '1 + '}${m('i + i^2 + i^3')} + … + ${m(`i^${n}`)} add to? Answer as ${m('a + bi')}.`, v: { n, from }, text: cx(z), ...FORM } }),
      steps({ n, from }) { const many = n - from + 1, left = many % 4, rest = range(left, from).map((k) => TURN[k % 4]), z = range(left, from).map(iTo).reduce<C>((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]); return [`Any four powers in a row add to 0: ${m('i − 1 − i + 1 = 0')}.`, `There are ${many} here, and ${many} = 4 × ${Math.floor(many / 4)}${left ? ` + ${left}` : ''}. So all but ${left ? `${left} of them` : 'none of them'} ${left ? 'cancel' : 'are left'}.`.replace('So all but none of them are left.', 'So all of them cancel.'), left ? `The first ${left === 1 ? 'one repeats' : `${left} repeat`} at the end, and ${left === 1 ? 'it’s' : `they are ${rest.slice(0, -1).map(m).join(', ')} and ${m(rest.at(-1)!)}, which add to`} ${m(cx(z))}` : `Nothing is left: ${m('0')}`] },
      slips({ n, from }): Wrong[] { const z = range(n - from + 1, from).map(iTo).reduce((a, b) => [a[0] + b[0], a[1] + b[1]] as const); return [[cx(iTo(n)), 'That’s only the last power.'], [cx([z[0] - 1 + 2 * (1 - from), z[1]]), 'Count how many powers there are, and what each group of four adds to.'], [cx([z[1], z[0]]), 'Check which powers are left over.'], ['0', 'That’s for a count that 4 goes into evenly.']] },
    },
    {
      kind: 'a negative power', at: [0, 0, 3],
      make(r) { const n = r.int(1, 40), a = r.pick([1, 1, 2, 3, 4, 5]), z = iTo(-n); return { q: `Simplify ${m(`${a === 1 ? '' : a}i^(−${n})`)}.`, v: { n, a }, text: cx([a * z[0], a * z[1]]), ...FORM } },
      steps({ n, a }) { const up = Math.ceil(n / 4) * 4, left = up - n, z = iTo(left); return [`Multiplying by ${m('i^4')} changes nothing, since that’s 1. So 4 can be added to the power as often as you like.`, `−${n} + ${up} = ${left}, so ${m(`i^(−${n}) = i^${left}`)}.`, ...(a === 1 ? [] : [`${m(left === 1 ? 'i^1 = i' : `i^${left} = ${TURN[left]}`)}, and it’s multiplied by ${a}.`]), a === 1 ? `${m(`i^${left} = ${TURN[left]}`)}` : `So it’s ${m(cx([a * z[0], a * z[1]]))}`] },
      slips({ n, a }): Wrong[] { const z = iTo(n); return [[cx([a * z[0], a * z[1]]), `That’s for ${m(`i^${n}`)}. This one is 1 over that.`], [cx([-a * z[0], -a * z[1]]), 'A minus in the power isn’t a minus in front.'], [cx([a * z[1], a * z[0]]), 'Add 4s to the power until it isn’t negative.']] },
    },
  ])

// ---------- 16.02 Complex arithmetic ----------

/** "1 − 4i + 4i^2": a square multiplied out, before i² is put in. */
const squared = ([a, b]: C): string => sum([[a * a, ''], [2 * a * b, 'i'], [b * b, 'i^2']])

const S1602 = skill('ma.s16.02',
  'Adding and multiplying numbers that have a part with `i`.',
  'Add the real parts together, and the parts with `i` together, like any two kinds of term. To multiply, take every part of one times every part of the other. There’s one more thing to do. Wherever `i^2` turns up, put −1. Then it’s a plain number, and joins the real part.',
  [
    {
      kind: 'times i', at: [5, 0, 0],
      make(r) { const k = signed(r, 1, 6, 0.25), z = two(r, 9), w = by([0, k], z); return { q: `Simplify ${m(`${cx([0, k])}${br(z)}`)}. Answer as ${m('a + bi')}.`, v: { k, a: z[0], b: z[1] }, text: cx(w), ...FORM } },
      steps: ({ k, a, b }) => [`Multiply each part by ${m(cx([0, k]))}: ${m(sum([[k * a, 'i'], [k * b, 'i^2']]))}.`, `${m('i^2')} is −1, so ${m(`${sum([[k * b, 'i^2']])} = ${N(-k * b)}`)}. That’s the real part now.`, `Real part first: ${m(cx([-k * b, k * a]))}`],
      slips: ({ k, a, b }): Wrong[] => [[cx([k * b, k * a]), `${m('i^2')} is −1, so that sign changes.`], [cx([k * a, k * b]), `The ${N(k * a)} still has an ${m('i')}, and the ${N(k * b)} has ${m('i^2')}.`], [cx([a, k * a + k * b]), 'Multiply both parts.']],
    },
    {
      kind: 'take one from another', at: [6, 0, 0],
      make: (r) => until(() => { const a = two(r, 9), b = two(r, 9), c = r.pick([1, 1, 2, 3]), minus = r.bool(0.7), s = minus ? -c : c; return !(a[0] + s * b[0]) || !(a[1] + s * b[1]) ? null : { q: `Simplify ${m(`${br(a)} ${minus ? '−' : '+'} ${c === 1 ? '' : c}${br(b)}`)}.`, v: { a: a[0], b: a[1], c: b[0], d: b[1], s }, text: cx([a[0] + s * b[0], a[1] + s * b[1]]), ...FORM } }),
      steps: ({ a, b, c, d, s }) => [`${s === 1 ? 'Nothing changes when the parentheses open' : `The ${s < 0 ? 'minus' : ''}${Math.abs(s) > 1 ? `${s < 0 ? ' ' : ''}${Math.abs(s)}` : ''} goes to both parts of the second one`}: ${m(sum([[s * c, ''], [s * d, 'i']]))}.`, `Real parts: ${N(a)} + ${s * c < 0 ? `(${N(s * c)})` : s * c} = ${N(a + s * c)}.`, `Parts with ${m('i')}: ${N(b)} + ${s * d < 0 ? `(${N(s * d)})` : s * d} = ${N(b + s * d)}.`, `Together: ${m(cx([a + s * c, b + s * d]))}`],
      slips: ({ a, b, c, d, s }): Wrong[] => [[cx([a + s * c, b - s * d]), `What’s in front goes to both parts, the one with ${m('i')} too.`], [cx([a - s * c, b - s * d]), 'Check whether it’s added or taken away.'], [N(a + s * c + b + s * d), `Real parts and parts with ${m('i')} don’t mix.`], ...(Math.abs(s) > 1 ? [[cx([a + s * c, b + Math.sign(s) * d]), `The ${Math.abs(s)} multiplies both parts.`] as Wrong] : [])],
    },
    {
      kind: 'multiply', at: [0, 6, 0],
      make: (r) => until(() => { const a = two(r, 6), b = two(r, 6), w = by(a, b); return !w[0] || !w[1] || (a[0] === b[0] && Math.abs(a[1]) === Math.abs(b[1])) ? null : { q: `Multiply ${m(`${br(a)}${br(b)}`)}. Answer as ${m('a + bi')}.`, v: { a: a[0], b: a[1], c: b[0], d: b[1] }, text: cx(w), ...FORM } }),
      steps: ({ a, b, c, d }) => [`Every part times every part: ${m(sum([[a * c, ''], [a * d, 'i'], [b * c, 'i'], [b * d, 'i^2']]))}.`, `${m('i^2')} is −1, so ${m(`${sum([[b * d, 'i^2']])} = ${N(-b * d)}`)}.`, `Real parts: ${N(a * c)} + ${-b * d < 0 ? `(${N(-b * d)})` : -b * d} = ${N(a * c - b * d)}.`, `With ${m('i')}: ${N(a * d)} + ${b * c < 0 ? `(${N(b * c)})` : b * c} = ${N(a * d + b * c)}. So it’s ${m(cx([a * c - b * d, a * d + b * c]))}`],
      slips: ({ a, b, c, d }): Wrong[] => [[cx([a * c + b * d, a * d + b * c]), `${m('i^2')} is −1, not 1.`], [cx([a * c, b * d]), 'Every part times every part: the outer and inner ones are missing.'], [cx([a * c - b * d, a * d - b * c]), `Check the signs of the two parts with ${m('i')}.`], [N(a * c - b * d), `The two parts with ${m('i')} are missing.`]],
    },
    {
      kind: 'square', at: [0, 5, 0],
      make: (r) => until(() => { const z = two(r, 8); return Math.abs(z[0]) === Math.abs(z[1]) ? null : { q: `Multiply ${m(`${br(z)}^2`)} out. Answer as ${m('a + bi')}.`, v: { a: z[0], b: z[1] }, text: cx(by(z, z)), ...FORM } }),
      steps: ({ a, b }) => [`That’s ${m(`${br([a, b])}${br([a, b])}`)}: ${m(sum([[a * a, ''], [2 * a * b, 'i'], [b * b, 'i^2']]))}.`, `The middle part comes twice, ${N(a * b)} each time.`, `${m('i^2')} is −1, so the last part is ${N(-b * b)}: ${m(cx([a * a - b * b, 2 * a * b]))}`],
      slips: ({ a, b }): Wrong[] => [[N(a * a - b * b), 'The middle part is missing. It comes twice.'], [cx([a * a + b * b, 2 * a * b]), `${m('i^2')} is −1, not 1.`], [cx([a * a - b * b, a * b]), 'The middle part comes twice.'], [N(a * a + b * b), `The middle part is missing, and ${m('i^2')} is −1.`]],
    },
    {
      kind: 'put it in', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 5), b = r.int(1, 5), hit = r.bool(0.4), p = hit ? -2 * a : signed(r, 1, 6), q = hit ? a * a + b * b : r.int(1, 15), z: C = [a, b], w = by(z, z); return a === b && !hit ? null : { q: `Say that ${m(`z = ${cx(z)}`)}. What is ${m(`${sum([[1, 'z^2'], [p, 'z'], [q, '']])}`)}, as ${m('a + bi')}?`, v: { a, b, p, q }, text: cx([w[0] + p * a + q, w[1] + p * b]), ...FORM } }),
      steps({ a, b, p, q }) { const w = by([a, b], [a, b]); return [`Square it first: ${m(`${br([a, b])}^2 = ${squared([a, b])}`)}.`, `${m('i^2')} is −1, so that’s ${m(cx(w))}.`, `Then ${m(`${N(p)}${br([a, b])} = ${cx([p * a, p * b])}`)}.`, `Real parts: ${N(w[0])} + ${p * a < 0 ? `(${N(p * a)})` : p * a} + ${q} = ${N(w[0] + p * a + q)}.`, `With ${m('i')}: ${N(w[1])} + ${p * b < 0 ? `(${N(p * b)})` : p * b} = ${N(w[1] + p * b)}.`, `So it’s ${m(cx([w[0] + p * a + q, w[1] + p * b]))}`] },
      slips({ a, b, p, q }): Wrong[] { const w = by([a, b], [a, b]); return [[cx([a * a + b * b + p * a + q, w[1] + p * b]), `${m('i^2')} is −1, not 1.`], [cx([a * a - b * b + p * a + q, p * b]), 'The middle part of the square is missing.'], [cx([w[0] + p * a + q, w[1] + b]), `The ${N(p)} multiplies both parts of ${m('z')}.`]] },
    },
    {
      kind: 'match the parts', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const x = signed(r, 1, 9), y = signed(r, 1, 9), a = r.int(2, 6), b = signed(r, 2, 6), c = signed(r, 1, 8), swap = r.bool(0.4); return { q: `The numbers ${m('x')} and ${m('y')} are real, and ${m(swap ? `${sum([[c, ''], [a, 'x']])} + ${b < 0 ? '(' : ''}${N(b)}yi${b < 0 ? ')' : ''} = ${cx([a * x + c, b * y])}` : `${a}x + (${sum([[1, 'y'], [c, '']])})i = ${cx([a * x, y + c])}`)}. What are they, as (x, y)?`, v: { x, y, a, b, c, swap: Number(swap) }, text: `(${N(x)}, ${N(y)})`, form: 'pair', letters: 'xy' } }),
      steps: ({ x, y, a, b, c, swap }) => ['Two numbers like these are equal only if their real parts match and their other parts match. So there are two small equations.', swap ? `Real parts: ${a} times ${m('x')}, ${c < 0 ? `less ${-c}` : `plus ${c}`}, is ${N(a * x + c)}. So ${m(`x = ${N(x)}`)}.` : `Real parts: ${a} times ${m('x')} is ${N(a * x)}. So ${m(`x = ${N(x)}`)}.`, swap ? `The parts with ${m('i')}: ${N(b)} times ${m('y')} is ${N(b * y)}. So ${m(`y = ${N(y)}`)}.` : `The parts with ${m('i')}: ${m('y')} ${c < 0 ? `less ${-c}` : `plus ${c}`} is ${N(y + c)}. So ${m(`y = ${N(y)}`)}.`, `As a point: ${m(`(${N(x)}, ${N(y)})`)}`],
      slips: ({ x, y, a, b, c, swap }): Wrong[] => [[`(${N(swap ? a * x + c : a * x)}, ${N(swap ? b * y : y + c)})`, 'Those are the two sides to match. Solve each one for its letter.'], [`(${N(y)}, ${N(x)})`, 'Those are the wrong way around.'], [swap ? `(${N(x)}, ${N(-y)})` : `(${N(x)}, ${N(y + 2 * c)})`, swap ? 'Check the sign.' : 'Undo adding by taking away.']],
    },
    {
      kind: 'three in a row', at: [0, 0, 4],
      make: (r) => until(() => { const z: C = [r.pick([1, 1, 2, -1, 3]), signed(r, 1, 3)], w = pows(z, 3); return !w[0] || !w[1] || (z[0] === 1 && z[1] === 1) ? null : { q: `Multiply ${m(`${br(z)}^3`)} out. Answer as ${m('a + bi')}.`, v: { a: z[0], b: z[1] }, text: cx(w), ...FORM } }),
      steps({ a, b }) { const z: C = [a, b], w = by(z, z), u = by(w, z); return [`Square first: ${m(`${br(z)}^2 = ${squared(z)}`)}.`, `${m('i^2')} is −1, so that’s ${m(cx(w))}.`, `Then once more: ${m(`${br(w)}${br(z)} = ${sum([[w[0] * a, ''], [w[0] * b, 'i'], [w[1] * a, 'i'], [w[1] * b, 'i^2']])}`)}.`, `Put −1 for ${m('i^2')}, and add: ${m(cx(u))}`] },
      slips({ a, b }): Wrong[] { const w = by([a, b], [a, b]); return [[cx([a ** 3, -(b ** 3)]), 'Each part can’t be raised on its own. Multiply it out.'], [cx(w), 'That’s the square. Multiply once more.'], [cx([w[0] * a + w[1] * b, w[0] * b + w[1] * a]), `${m('i^2')} is −1, not 1.`], [cx([3 * a, 3 * b]), 'That’s three of them added.']] },
    },
  ])

// ---------- 16.03 Conjugates and division ----------

const over = (z: C, d: number): [Frac, Frac] => [frac(z[0], d), frac(z[1], d)]
const S1603 = skill('ma.s16.03',
  'Dividing by a number that has a part with `i`.',
  'The conjugate of `a + bi` is `a − bi`: the `i` part turns its sign. The two multiply to `a^2 + b^2`, with no `i` left. So to divide, multiply the top and the bottom by the bottom’s conjugate. The bottom turns into a plain number, and you can divide each part by it.',
  [
    {
      kind: 'times its conjugate', at: [6, 0, 0], apart: true,
      make: (r) => { const z = two(r, 12); return { q: `Multiply ${m(cx(z))} by its conjugate. What is the result?`, v: { a: z[0], b: z[1] }, num: len2(z) } },
      steps: ({ a, b }) => [`The conjugate has the other sign on its ${m('i')} part: ${m(cx([a, -b]))}.`, `${m(`${br([a, b])}${br([a, -b])}`)} has ${m(`${cx([0, a * b])}`)} and ${m(cx([0, -a * b]))} in the middle, which cancel.`, `What’s left is ${m(`${a * a} − ${b * b}i^2`)}, and ${m('i^2')} is −1.`, `${a * a} + ${b * b} = ${a * a + b * b}`],
      slips: ({ a, b }): Wrong[] => [[a * a - b * b, `${m('i^2')} is −1, so the second square is added.`], [2 * a, 'That’s the two added. Multiply them.'], [a * a + Math.abs(b), `Square the ${Math.abs(b)} too.`]],
    },
    {
      kind: 'over i', at: [5, 0, 0],
      make: (r) => until(() => { const k = r.pick([1, 1, -1, 2, 3, -2, 4, 5]), w = two(r, 8), z = by(w, [0, k]); return { q: `Simplify ${m(`${br(z)}/${k === 1 ? 'i' : `(${cx([0, k])})`}`)}. Answer as ${m('a + bi')}.`, v: { k, a: z[0], b: z[1] }, text: cx(w), ...FORM } }),
      steps({ k, a, b }) { const w: C = [b / k, -a / k]; return [`Multiply the top and the bottom by ${m('i')}, to be rid of the one below.`, `The bottom: ${m(`${cx([0, k])} · i = ${sum([[k, 'i^2']])}`)}, which is ${N(-k)}.`, `The top: ${m(`${br([a, b])}i = ${sum([[a, 'i'], [b, 'i^2']])}`)}, which is ${m(cx([-b, a]))}.`, `Divide both parts by ${N(-k)}: ${m(cx(w))}`] },
      slips({ k, a, b }): Wrong[] { const w: C = [b / k, -a / k]; return [[cx([-w[0], -w[1]]), `The bottom turns into ${N(-k)}. Watch its sign.`], [cx([w[0], -w[1]]), `${m('1/i')} is ${m('−i')}, not ${m('i')}.`], [cx([a / k, b / k].every(Number.isInteger) ? [a / k, b / k] : [frac(a, k), frac(b, k)]), `That divides by ${N(k)} and leaves out the ${m('i')}.`]] },
    },
    {
      kind: 'comes out whole', at: [0, 5, 0],
      make: (r) => until(() => { const d = two(r, 4), w = two(r, 5), z = by(w, d); return !z[0] || !z[1] || gcd(d[0], d[1]) > 1 || Math.max(...z.map(Math.abs)) > 30 ? null : { q: `Simplify ${m(`${br(z)}/${br(d)}`)}. Answer as ${m('a + bi')}.`, v: { a: z[0], b: z[1], c: d[0], d: d[1] }, text: cx(w), ...FORM } }),
      steps({ a, b, c, d }) { const t = by([a, b], [c, -d]), q = c * c + d * d; return [`The bottom’s conjugate is ${m(cx([c, -d]))}. Multiply the top and the bottom by it.`, `The bottom: ${c * c} + ${d * d} = ${q}.`, ...product('The top', [a, b], [c, -d]), `Divide both parts by ${q}: ${m(cx([t[0] / q, t[1] / q]))}`] },
      slips({ a, b, c, d }): Wrong[] { const t = by([a, b], [c, -d]), u = by([a, b], [c, d]), q = c * c + d * d; return [[cx(t), `Divide both parts by the bottom, ${q}.`], [cx(over(u, q)), `Multiply by the conjugate, ${m(cx([c, -d]))}, not by the bottom itself.`], [cx([frac(a, c), frac(b, d)]), 'The parts don’t divide one by one.'], ...(c * c === d * d ? [] : [[cx(over(t, c * c - d * d)), `The bottom is ${c * c} + ${d * d}, since ${m('i^2')} is −1.`] as Wrong])] },
    },
    {
      kind: 'with fractions', at: [0, 5, 0],
      make: (r) => until(() => { const d = two(r, 4), z: C = r.bool(0.3) ? [r.int(1, 9), 0] : two(r, 6), q = len2(d), t = by(z, conj(d)), w = over(t, q); return !t[0] || !t[1] || (w[0].q === 1n && w[1].q === 1n) || gcd(d[0], d[1]) > 1 || (z[1] !== 0 && gcd(z[0], z[1]) > 1) ? null : { q: `Simplify ${m(z[1] ? `${br(z)}/${br(d)}` : `${z[0]}/${br(d)}`)}. Answer as ${m('a + bi')}, with fractions.`, v: { a: z[0], b: z[1], c: d[0], d: d[1] }, text: cx(w), ...FORM } }),
      steps({ a, b, c, d }) { const t = by([a, b], [c, -d]), q = c * c + d * d; return [`Multiply the top and the bottom by the bottom’s conjugate, ${m(cx([c, -d]))}.`, `The bottom: ${c * c} + ${d * d} = ${q}.`, ...product('The top', [a, b], [c, -d]), `Put each part over ${q}: ${m(cx(over(t, q)))}`] },
      slips({ a, b, c, d }): Wrong[] { const t = by([a, b], [c, -d]), q = c * c + d * d; return [[cx(t), `Both parts still go over ${q}.`], [cx(over(by([a, b], [c, d]), q)), `Multiply by the conjugate, ${m(cx([c, -d]))}, not by the bottom itself.`], [cx([frac(t[0], q), t[1]]), `Both parts go over ${q}.`], ...(c * c === d * d ? [] : [[cx(over(t, c * c - d * d)), `The bottom is ${c * c} + ${d * d}, since ${m('i^2')} is −1.`] as Wrong])] },
    },
    {
      kind: 'solve for z', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const d = two(r, 4), z = two(r, 5), k: C = r.bool(0.5) ? [0, 0] : two(r, 6), t = by(d, z), all: C = [t[0] + k[0], t[1] + k[1]]; return gcd(d[0], d[1]) > 1 || !all[0] || !all[1] ? null : { q: `The number ${m('z')} makes ${m(`${br(d)}z${k[0] ? ` ${k[0] < 0 ? '−' : '+'} ${sum([[Math.abs(k[0]), '']])} ${k[1] < 0 ? '−' : '+'} ${sum([[Math.abs(k[1]), 'i']])}` : ''} = ${cx(all)}`)} true. What is ${m('z')}, as ${m('a + bi')}?`, v: { c: d[0], d: d[1], a: z[0], b: z[1], j: k[0], k: k[1] }, text: cx(z), ...FORM } }),
      steps({ a, b, c, d, j, k }) { const t = by([c, d], [a, b]), q = c * c + d * d; return [...(j ? [`Take ${m(cx([j, k]))} from both sides: ${m(br([c, d]))} times ${m('z')} is ${m(cx(t))}.`] : []), `So ${m('z')} is ${m(`${top(t)}/${br([c, d])}`)}. Multiply the top and the bottom by ${m(cx([c, -d]))}.`, `The bottom: ${c * c} + ${d * d} = ${q}.`, ...product('The top', t, [c, -d]), `Divide both parts by ${q}: ${m(cx([a, b]))}`] },
      slips({ a, b, c, d, j, k }): Wrong[] { const t = by([c, d], [a, b]), q = c * c + d * d; return [[cx(by(t, [c, -d])), `Divide both parts by ${q}.`], [cx(over(by(t, [c, d]), q)), `Multiply by the conjugate, ${m(cx([c, -d]))}, not by ${m(cx([c, d]))} itself.`], ...(j ? [[cx(over(by([t[0] + j, t[1] + k], [c, -d]), q)), `Take ${m(cx([j, k]))} away before dividing.`] as Wrong] : []), [cx([t[0] - c, t[1] - d]), `${m(cx([c, d]))} multiplies ${m('z')}, so divide. Don’t take it away.`]] },
    },
    {
      kind: 'from its conjugate', at: [0, 0, 5], told: true, apart: true,
      make: (r) => until(() => { const a = signed(r, 1, 8, 0.3), b = signed(r, 1, 8), how = r.int(0, 1); return Math.abs(a) === Math.abs(b) ? null : { q: how ? `Add ${m('z')} and its conjugate, and you get ${N(2 * a)}. Multiply them, and you get ${a * a + b * b}. The part of ${m('z')} with ${m('i')} is ${b < 0 ? 'negative' : 'positive'}. What is ${m('z')}, as ${m('a + bi')}?` : `Add ${m('z')} and its conjugate, and you get ${N(2 * a)}. Take the conjugate from ${m('z')}, and you get ${m(cx([0, 2 * b]))}. What is ${m('z')}, as ${m('a + bi')}?`, v: { a, b, how }, text: cx([a, b]), ...FORM } }),
      steps: ({ a, b, how }) => [`Added together, the ${m('i')} parts cancel and the real part comes twice. So the real part is ${N(2 * a)} ÷ 2 = ${N(a)}.`, how ? `Multiplied, they give the two squares: ${a * a} and the other one. ${a * a + b * b} − ${a * a} = ${b * b}, so the ${m('i')} part is ${Math.abs(b)} in size.` : `Taken apart, the real parts cancel and the ${m('i')} part comes twice. So it’s half of ${N(2 * b)}, which is ${N(b)}.`, `So ${m('z')} is ${m(cx([a, b]))}`],
      slips: ({ a, b, how }): Wrong[] => [[cx([a, -b]), 'That’s the conjugate.'], [cx([2 * a, how ? b : 2 * b]), 'The real part comes twice when you add them, so halve it.'], ...(how ? [[cx([a, b * b]), `That’s the square of the ${m('i')} part.`] as Wrong] : [])],
    },
  ])

// ---------- 16.04 The complex plane ----------

const PLANE = { kind: 'grid', x: [-5, 5], y: [-5, 5], frame: true, axes: ['Re', 'Im'] } as const satisfies Grid
const plane = (points: Grid['points']): Grid => grid({ points }, PLANE as unknown as Grid)
/** Right triangles with whole sides. */
const NEAT = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]] as const
/** |z|: a whole number, or a root. */
const size = (n: number): string => surd(1, n)
const S1604 = skill('ma.s16.04',
  'Seeing a number with a real part and an `i` part as a point.',
  'Go across by the real part and up by the part with `i`. That point is the number. Its size, `|a + bi|`, is how far it is from 0. That’s the long side of a right triangle, so it’s `√(a^2 + b^2)`. Multiplying by `i` turns the point a quarter turn about 0, counterclockwise.',
  [
    {
      kind: 'read the point', at: [6, 0, 0],
      make: (r) => until(() => { const z: C = [r.int(-4, 4), r.int(-4, 4)]; return Math.abs(z[0]) === Math.abs(z[1]) ? null : { q: `The point shows a number on the complex plane. What number is it, as ${m('a + bi')}?`, v: { a: z[0], b: z[1] }, fig: plane([{ x: z[0], y: z[1] }]), text: cx(z), ...FORM } }),
      steps: ({ a, b }) => [`Read across for the real part: ${a ? N(a) : '0, since it’s straight above or below 0'}.`, `Read up for the part with ${m('i')}: ${N(b)}.`, `So it’s ${m(cx([a, b]))}`],
      slips: ({ a, b }): Wrong[] => [[cx([b, a]), `Across is the real part, and up is the part with ${m('i')}.`], [cx([a, -b]), 'Check whether it’s above or below the middle line.'], [cx([-a, b]), 'Check whether it’s left or right of the middle line.']],
    },
    {
      kind: 'mark a number', at: [5, 0, 0],
      make: (r) => until(() => { const z: C = [r.int(-4, 4), r.int(-4, 4)]; return Math.abs(z[0]) === Math.abs(z[1]) ? null : { q: `Mark ${m(cx(z))} on the complex plane.`, v: { a: z[0], b: z[1] }, fig: plane([]), spot: [z[0], z[1]] } }),
      steps: ({ a, b }) => [a ? `The real part is ${N(a)}, so go ${Math.abs(a)} to the ${a > 0 ? 'right' : 'left'}.` : 'There’s no real part, so stay on the line through 0 that goes up.', b ? `The part with ${m('i')} is ${N(b)}, so go ${Math.abs(b)} ${b > 0 ? 'up' : 'down'}` : `There’s no part with ${m('i')}, so don’t go up or down`],
      slips: ({ a, b }): Wrong[] => [[[b, a], `Those are swapped. The part with ${m('i')} goes up or down.`], [[a, -b], `Check the sign of the part with ${m('i')}.`], [[-a, b], 'Check the sign of the real part.']],
    },
    {
      kind: 'how far from 0', at: [0, 6, 0],
      make: (r) => until(() => { const neat = r.bool(0.45), [x, y] = neat ? r.pick([[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [7, 24], [20, 21], [12, 16], [10, 24]]) : [r.int(1, 9), r.int(1, 9)], z: C = [(r.bool() ? x : y) * (r.bool() ? 1 : -1), 0], w: C = [z[0], (Math.abs(z[0]) === x ? y : x) * (r.bool() ? 1 : -1)], n = len2(w), whole = outOf(n)[1] === 1; return x === y || (!neat && whole) ? null : { q: whole ? `What is ${m(`|${cx(w)}|`)}?` : `What is ${m(`|${cx(w)}|`)}, in simplest radical form?`, v: { a: w[0], b: w[1], n }, ...(whole ? { num: outOf(n)[0] } : { text: size(n), form: 'radical' as const, letters: 'x', exact: true as const }) } }),
      steps: ({ a, b, n }) => [`The bars ask how far ${m(cx([a, b]))} is from 0.`, `It’s ${Math.abs(a)} across and ${Math.abs(b)} ${b > 0 ? 'up' : 'down'}: the two short sides of a right triangle.`, `Square and add: ${a * a} + ${b * b} = ${n}.`, outOf(n)[1] === 1 ? `Then take the root: √${n} = ${outOf(n)[0]}` : `Then take the root: ${m(size(n) === `√${n}` ? `√${n}` : `√${n} = ${size(n)}`)}`],
      slips: ({ a, b, n }): Wrong[] => (outOf(n)[1] === 1 ? [[Math.abs(a) + Math.abs(b), 'That’s the walk along the two sides. The straight line is shorter.'], [n, 'Take the root at the end.'], [Math.abs(a + b), 'The two parts go in different directions, so they don’t add.']] : [[N(Math.abs(a) + Math.abs(b)), 'That’s the walk along the two sides. The straight line is shorter.'], [N(n), 'Take the root at the end.'], ...(a * a > b * b ? [[size(a * a - b * b), `The part with ${m('i')} is a distance here, so its square is added.`] as Wrong] : [])]),
    },
    {
      kind: 'add two points', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const z: C = [r.int(-4, 4), r.int(-4, 4)], w: C = [r.int(-4, 4), r.int(-4, 4)], minus = r.bool(0.4), s = minus ? -1 : 1, u: C = [z[0] + s * w[0], z[1] + s * w[1]]; return Math.abs(z[0] - w[0]) < 2 && Math.abs(z[1] - w[1]) < 2 || !u[0] || !u[1] || !len2(z) || !len2(w) ? null : { q: `The points show ${m('z')} and ${m('w')} on the complex plane. What is ${m(minus ? 'z − w' : 'z + w')}, as ${m('a + bi')}?`, v: { a: z[0], b: z[1], c: w[0], d: w[1], s }, fig: plane([{ x: z[0], y: z[1], name: 'z' }, { x: w[0], y: w[1], name: 'w' }]), text: cx(u), ...FORM } }),
      steps: ({ a, b, c, d, s }) => [`Read them off: ${m('z')} is ${m(cx([a, b]))}, and ${m('w')} is ${m(cx([c, d]))}.`, s > 0 ? `Adding ${m('w')} moves the point as far as ${m('w')} is from 0, the same way.` : `Taking ${m('w')} away moves the point as far as ${m('w')} is from 0, the opposite way.`, `Across, that’s ${N(a)} ${s > 0 ? '+' : '−'} ${c < 0 ? `(${N(c)})` : c} = ${N(a + s * c)}. Up, it’s ${N(b)} ${s > 0 ? '+' : '−'} ${d < 0 ? `(${N(d)})` : d} = ${N(b + s * d)}.`, `So it’s ${m(cx([a + s * c, b + s * d]))}`],
      slips: ({ a, b, c, d, s }): Wrong[] => [[cx([a - s * c, b - s * d]), s > 0 ? 'That takes one from the other.' : 'That adds them.'], [cx([b + s * d, a + s * c]), `Across is the real part, and up is the part with ${m('i')}.`], ...(s < 0 ? [[cx([c - a, d - b]), `That’s ${m('w − z')}. Take ${m('w')} from ${m('z')}.`] as Wrong] : [])],
    },
    {
      kind: 'a turn', at: [0, 0, 6],
      make: (r) => until(() => { const z: C = [r.int(-4, 4), r.int(-4, 4)], k = r.pick([1, 1, 2, 3]), w = by(z, iTo(k)); return !z[0] || !z[1] || Math.abs(z[0]) === Math.abs(z[1]) ? null : { q: `Turn the point ${k === 2 ? 'half way around 0' : `a quarter turn ${k === 1 ? 'counterclockwise' : 'clockwise'} about 0`}. What number is it on now, as ${m('a + bi')}?`, v: { a: z[0], b: z[1], k }, fig: plane([{ x: z[0], y: z[1] }]), text: cx(w), ...FORM } }),
      steps({ a, b, k }) { const w = by([a, b], iTo(k)); return [`The point is ${m(cx([a, b]))}.`, `${k === 1 ? `A quarter turn counterclockwise is multiplying by ${m('i')}` : k === 2 ? `Half way around is two quarter turns, so multiply by ${m('i^2')}, which is −1` : `Clockwise is the other way, so multiply by ${m('−i')}`}.`, k === 2 ? `Both signs change: ${m(cx(w))}` : `${m(`${k === 1 ? 'i' : '−i'}${br([a, b])} = ${sum([[k === 1 ? a : -a, 'i'], [k === 1 ? b : -b, 'i^2']])}`)}, and ${m('i^2')} is −1: ${m(cx(w))}`] },
      slips({ a, b, k }): Wrong[] { const w = by([a, b], iTo(k)); return [[cx([-w[0], -w[1]]), k === 2 ? 'That hasn’t moved. Half way around changes both signs.' : 'That turns it the other way.'], [cx([b, a]), 'That flips it over a slanted line. A turn also changes a sign.'], [cx([a, -b]), 'That flips it over the real axis. It isn’t a turn.']] },
    },
    {
      kind: 'how far apart', at: [0, 0, 5], apart: true,
      make: (r) => until(() => { const z = two(r, 9), neat = r.bool(0.4), [x, y] = neat ? r.pick([[3, 4], [6, 8], [5, 12], [8, 15]]) : [r.int(1, 7), r.int(1, 7)], w: C = [z[0] + x * (r.bool() ? 1 : -1), z[1] + y * (r.bool() ? 1 : -1)], n = x * x + y * y, whole = outOf(n)[1] === 1; return !w[0] || !w[1] || (!neat && whole) || Math.max(...w.map(Math.abs)) > 14 ? null : { q: `How far apart are ${m(cx(z))} and ${m(cx(w))} on the complex plane?${whole ? '' : ' Answer in simplest radical form.'}`, v: { a: z[0], b: z[1], c: w[0], d: w[1], n }, ...(whole ? { num: outOf(n)[0] } : { text: size(n), form: 'radical' as const, letters: 'x', exact: true as const }) } }),
      steps: ({ a, b, c, d, n }) => [`Take one from the other to see how far you have to go: ${m(`${br([c, d])} − ${br([a, b])} = ${cx([c - a, d - b])}`)}.`, 'The size of that is the distance.', `Square and add: ${(c - a) ** 2} + ${(d - b) ** 2} = ${n}.`, outOf(n)[1] === 1 ? `√${n} = ${outOf(n)[0]}` : `The root is ${m(size(n) === `√${n}` ? `√${n}` : `√${n} = ${size(n)}`)}`],
      slips({ a, b, c, d, n }): Wrong[] { const add = (a + c) ** 2 + (b + d) ** 2, w = outOf(n)[1] === 1, walk = Math.abs(c - a) + Math.abs(d - b); return [[w ? walk : N(walk), 'That’s the walk across and then up. The straight line is shorter.'], [w ? n : N(n), 'Take the root at the end.'], ...(w || !add ? [] : [[size(add), 'That adds the two numbers. Take one from the other.'] as Wrong])] },
    },
    {
      kind: 'size of a product', at: [0, 0, 4],
      make: (r) => until(() => {
        const turn = ([x, y]: readonly [number, number, number]): C => { const s = r.bool(), a = (s ? x : y) * (r.bool() ? 1 : -1), b = (s ? y : x) * (r.bool() ? 1 : -1); return [a, b] }, one = r.pick(NEAT), two_ = r.pick(NEAT), p = r.bool(0.35) ? (one[2] < 11 ? 3 : 2) : 0, z = turn(one), w = p ? z : turn(two_)
        return one[2] > 13 || (!p && one === two_) ? null : { q: `What is ${m(p ? `|${br(z)}^${p}|` : `|${br(z)}${br(w)}|`)}?`, v: { a: z[0], b: z[1], c: w[0], d: w[1], p, x: one[2], y: p ? one[2] : two_[2] }, num: p ? one[2] ** p : one[2] * two_[2] }
      }),
      steps: ({ a, b, c, d, p, x, y }) => ['There’s no need to multiply it out. When two numbers multiply, so do their sizes.', `${m(`|${cx([a, b])}| = ${x}`)}, from ${a * a} + ${b * b} = ${x * x}.${p ? '' : ` And ${m(`|${cx([c, d])}| = ${y}`)}, from ${c * c} + ${d * d} = ${y * y}.`}`, p ? `So it’s ${range(p).map(() => x).join(' × ')} = ${x ** p}` : `So it’s ${x} × ${y} = ${x * y}`],
      slips: ({ p, x, y }): Wrong[] => [[p ? x * p : x + y, 'The sizes multiply. They don’t add.'], [x, p ? 'That’s the size of one of them.' : 'That’s the size of the first one.'], [p ? x ** (2 * p) : (x * y) ** 2, 'That’s squared. Take the root.']],
    },
  ])

// ---------- 16.05 Polar form ----------

/** Whole parts of 1 and √3 for the angles that have them, as twice cosine and sine: each is [whole, times √2, times √3]. */
const HALF: Readonly<Record<number, readonly [cos: readonly [number, number], sin: readonly [number, number]]>> = {
  0: [[2, 1], [0, 1]], 30: [[1, 3], [1, 1]], 45: [[1, 2], [1, 2]], 60: [[1, 1], [1, 3]], 90: [[0, 1], [2, 1]],
}
/** Twice the cosine and twice the sine of an angle: a number and what's under its root. */
function doubled(deg: number): { c: [number, number]; s: [number, number] } {
  const d = ((deg % 360) + 360) % 360, near = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d, [c, s] = HALF[near]
  return { c: [d > 90 && d < 270 ? -c[0] : c[0], c[1]], s: [d > 180 ? -s[0] : s[0], s[1]] }
}
const SPECIAL = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330], RIGHT = [0, 90, 180, 270]
/** r(cos t + i sin t) as a + bi, with r even: "2 + 2i√3". */
function flat(r: number, deg: number): string {
  const { c, s } = doubled(deg), a = (r * c[0]) / 2, b = (r * s[0]) / 2, root = (n: number) => (n === 1 ? '' : `√${n}`)
  const real = a ? `${root(c[1]) && Math.abs(a) === 1 ? (a < 0 ? '−' : '') : N(a)}${root(c[1])}` : '', other = `${Math.abs(b) === 1 ? '' : Math.abs(b)}i${root(s[1])}`
  return b === 0 ? real || '0' : real ? `${real} ${b < 0 ? '−' : '+'} ${other}` : `${b < 0 ? '−' : ''}${other}`
}
/** The same point with √2 taken out of both parts, for angles halfway between the axes: "3 − 3i". */
const even = (r: number, deg: number): string => { const { c, s } = doubled(deg); return cx([(r / 2) * c[0], (r / 2) * s[0]]) }
const cis = (r: number, t: number): string => `${r === 1 ? '' : r}${r === 1 ? '' : '('}cos ${t}° + i sin ${t}°${r === 1 ? '' : ')'}`
const lap = (t: number): number => ((t % 360) + 360) % 360
const S1605 = skill('ma.s16.05',
  'Multiplying numbers, and raising them to high powers, by distance and angle.',
  'A number is a distance `r` from 0 and an angle `t`, counterclockwise from the right. That’s `r(cos t + i sin t)`. To multiply, multiply the distances and add the angles. To divide, divide them and take away the second angle. For a power `n`, raise `r` to `n` and take the angle `n` times: De Moivre’s theorem.',
  [
    {
      kind: 'the angle', at: [6, 0, 0], told: true,
      make: (r) => until(() => { const t = r.pick([...SPECIAL, ...SPECIAL, ...RIGHT]), k = r.int(1, 9), text = t % 45 ? flat(2 * k, t) : even(2 * k, t); return { q: `Angles go counterclockwise from the positive real axis. What is the angle of ${m(text)}, in degrees from 0 up to 360?`, v: keep({ t, k }, { z: text }), num: t } }),
      steps(v) { const { t } = v, z = word(v, 'z'), near = t <= 90 ? t : t <= 180 ? 180 - t : t <= 270 ? t - 180 : 360 - t; return t % 90 === 0 ? [`${m(z)} sits right on an axis, ${t === 0 ? 'to the right of 0' : t === 90 ? 'straight above 0' : t === 180 ? 'to the left of 0' : 'straight below 0'}.`, `So its angle is ${t}`] : [`${m(z)} is ${t < 90 || t > 270 ? 'right' : 'left'} of 0 and ${t < 180 ? 'above' : 'below'} it.`, ...(near === 45 ? ['It’s as far across as it is up or down, so it makes 45° with the real axis.'] : ['If its parts were equal, it would make 45° with the real axis. Here one is √3 times the other, as in half of an equilateral triangle.', `The ${near === 60 ? 'part that goes up or down' : 'part that goes across'} is the longer one, so it makes ${near}°.`]), t < 90 ? `It’s in the first quadrant, so the angle is ${t}` : t < 180 ? `Go back from 180: 180 − ${near} = ${t}` : t < 270 ? `Go on past 180: 180 + ${near} = ${t}` : `Go back from 360: 360 − ${near} = ${t}`] },
      slips({ t }): Wrong[] { if (t % 90 === 0) return [...RIGHT.filter((d) => d !== t).map((d): Wrong => [d, `That’s ${['to the right of', 'straight above', 'to the left of', 'straight below'][d / 90]} 0.`]), [360, 'That’s all the way around. Stop before 360.']]; const near = t <= 90 ? t : t <= 180 ? 180 - t : t <= 270 ? t - 180 : 360 - t; return [[near, 'That’s the angle to the nearest part of the real axis. Go all the way around from the positive side.'], [t < 90 ? 90 - near : t < 180 ? 90 + near : t < 270 ? 270 - near : 270 + near, 'Check which part is longer: the one across or the one up.'], [360 - t, 'That goes clockwise.'], [180 - t, 'Check which side of 0 it’s on.']] },
    },
    {
      kind: 'back to a + bi', at: [5, 0, 0],
      make: (r) => until(() => { const t = r.pick([...SPECIAL, ...SPECIAL, 90, 180, 270]), k = r.int(1, 6) * 2; return { q: `Write ${m(cis(k, t))} as ${m('a + bi')}. Keep any root.`, v: { t, k }, text: flat(k, t), ...FORM, exact: true } }),
      steps({ t, k }) { const { c, s } = doubled(t), half = ([a, b]: [number, number]) => (a === 0 ? '0' : Math.abs(a) === 2 ? N(a / 2) : b === 1 ? N(frac(a, 2)) : `${a < 0 ? '−' : ''}√${b}/2`); return [`Look up both: ${m(`cos ${t}° = ${half(c)}`)} and ${m(`sin ${t}° = ${half(s)}`)}.`, `Multiply each by ${k}. The cosine gives the real part, and the sine gives the part with ${m('i')}.`, `So it’s ${m(flat(k, t))}`] },
      slips({ t, k }): Wrong[] { return [[flat(k, lap(90 - t)), 'The cosine is the real part, and the sine goes with i.'], [flat(k, lap(-t)), 'Check the sign of the sine.'], [flat(k, lap(180 - t)), 'Check the sign of the cosine.'], ...(t % 90 ? [[flat(2 * k, t), 'Those are halves: divide by 2 as well.'] as Wrong] : [])] },
    },
    {
      kind: 'multiply or divide', at: [0, 6, 0], told: true, apart: /^Bring it back/,
      make: (r) => until(() => { const a = r.int(2, 9), b = r.int(2, 6), s = r.int(1, 34) * 10, t = r.int(1, 34) * 10, way = r.int(0, 1), ask = r.int(0, 1), sum_ = way ? s - t : s + t; return s === t || (way && a % b) || (ask === 0 && lap(sum_) === 0) || a === b ? null : { q: `Say that ${m(`z = ${cis(a, s)}`)} and ${m(`w = ${cis(b, t)}`)}. What is the ${ask ? 'size' : 'angle'} of ${m(way ? 'z/w' : 'zw')}${ask ? '?' : ', from 0° up to 360°?'}`, v: { a, b, s, t, way, ask }, num: ask ? (way ? a / b : a * b) : lap(sum_) } }),
      steps: ({ a, b, s, t, way, ask }) => { const x = way ? s - t : s + t; return [`${way ? 'Dividing' : 'Multiplying'} ${way ? 'divides' : 'multiplies'} the sizes, and ${way ? 'takes one angle from the other' : 'adds the angles'}.`, ...(ask ? [`The sizes are ${a} and ${b}: ${a} ${way ? '÷' : '×'} ${b} = ${way ? a / b : a * b}`] : [`The angles are ${s} and ${t}: ${s} ${way ? '−' : '+'} ${t} = ${N(x)}${lap(x) === x ? '' : '.'}`, ...(lap(x) === x ? [] : [`${x < 0 ? 'That’s below 0, so go around once more' : 'That’s more than once around'}: ${N(x)} ${x < 0 ? '+' : '−'} 360 = ${lap(x)}`])])] },
      slips: ({ a, b, s, t, way, ask }): Wrong[] => (ask ? [[way ? a - b : a + b, `The sizes ${way ? 'divide' : 'multiply'}. It’s the angles that ${way ? 'are taken away' : 'add'}.`], [way ? a * b : frac(a, b), way ? 'That multiplies them.' : 'That divides them.']] : [[lap(way ? s + t : s - t), way ? 'Dividing takes the second angle away.' : 'Multiplying adds the angles.'], ...(way ? [[lap(t - s), 'Take the second angle from the first.'] as Wrong] : [[lap(s * t), 'The sizes multiply, but the angles add.'] as Wrong]), [way ? s - t : s + t, 'Bring it back between 0 and 360.']]),
    },
    {
      kind: 'a power', at: [0, 6, 0],
      make: (r) => until(() => { const n = r.int(3, 10), t = r.pick([3, 5, 6, 9, 10, 12, 15, 18, 20, 24, 27, 36, 40, 50, 70, 75, 80, 100]), k = r.pick([1, 2, 2, 3]), size_ = k ** n, d = lap(t * n), ok = [...SPECIAL, ...RIGHT].includes(d); return !ok || size_ > 1100 || (size_ % 2 && d % 90) || t * n < 90 ? null : { q: `Say that ${m(`z = ${cis(k, t)}`)}. What is ${m(`z^${n}`)}, as ${m('a + bi')}? Keep any root.`, v: { n, t, k, d }, text: flat(size_, d), ...FORM, exact: true } }),
      steps({ n, t, k, d }) { return [`Raise the size to the power, and take the angle ${n} times.`, `The size: ${m(`${k}^${n} = ${k ** n}`)}. The angle: ${n} × ${t} = ${n * t}${n * t === d ? '.' : `, which is the same place as ${d}.`}`, `So it’s ${m(cis(k ** n, d))}, and that comes to ${m(flat(k ** n, d))}`] },
      slips({ n, k, d, t }): Wrong[] { const alt = [...SPECIAL, ...RIGHT].includes(lap(t)) ? lap(t) : null; return [...(k > 1 && (k * n) % 2 === 0 ? [[flat(k * n, d), `The size is raised to the power: ${m(`${k}^${n}`)}, not ${k} × ${n}.`] as Wrong] : []), ...(d % 90 ? [[flat(k ** n * 2, d), 'Those are halves: divide by 2 as well.'] as Wrong] : []), ...(alt !== null && (k ** n) % 2 === 0 ? [[flat(k ** n, alt), `The angle is taken ${n} times too.`] as Wrong] : []), [flat(k ** n, lap(-d)), 'Check the signs.'], [N(k ** n), 'That’s the size. The angle matters too.']] },
    },
    {
      kind: 'a power of a + bi', at: [0, 0, 5],
      make: (r) => until(() => { const three = r.bool(0.5), t = three ? r.pick([30, 60, 120, 150, 210, 240, 300, 330]) : r.pick([45, 135, 225, 315]), n = three ? r.int(3, 10) : r.pick([4, 6, 8, 10, 12, 5, 7, 9]), z = three ? flat(2, t) : even(2, t), d = lap(t * n), big = three ? 2 ** n : 2 ** (n / 2); const text = !three && n % 2 ? even(2 ** ((n + 1) / 2), d) : flat(big, d); return { q: `What is ${m(`(${z})^${n}`)}, as ${m('a + bi')}?${three ? ' Keep any root.' : ''}`, v: keep({ t, n, d, three: Number(three) }, { z, text }), text, ...FORM, exact: true } }),
      steps(v) { const { t, n, d, three } = v, z = word(v, 'z'); return ['Multiplying it out would take a long time. Use its size and its angle.', `The size of ${m(z)} is ${three ? '2' : m('√2')}, and its angle is ${t}°.`, `The size to that power: ${m(three ? `2^${n} = ${2 ** n}` : n % 2 ? `(√2)^${n} = ${2 ** ((n - 1) / 2)}√2` : `(√2)^${n} = ${2 ** (n / 2)}`)}. The angle: ${n} × ${t} = ${n * t}${n * t === d ? '.' : `, the same place as ${d}.`}`, `Put that back as ${m('a + bi')}: ${m(word(v, 'text'))}`] },
      slips(v): Wrong[] { const { n, d, three } = v; return [...(three || n % 2 === 0 ? [[flat((three ? 2 ** n : 2 ** (n / 2)), lap(-d)), 'Check the signs. Look at which quadrant that angle is in.'] as Wrong, [flat((three ? 2 ** n : 2 ** (n / 2)) * 2, d), 'Check the size.'] as Wrong] : [[even(2 ** ((n + 1) / 2), lap(-d)), 'Check the signs. Look at which quadrant that angle is in.'] as Wrong]), ...(three ? [[flat(2 * n, d), `The size is raised to the power. It isn’t multiplied by ${n}.`] as Wrong] : [])] },
    },
    {
      kind: 'every root', at: [0, 0, 5], told: true,
      make: (r) => until(() => { const n = r.int(3, 6), k = r.pick([1, 2, 3]), first = r.int(1, Math.floor(359 / n / 5)) * 5, t = first * n, which = r.int(0, 2); return t >= 360 || k ** n > 800 ? null : { q: `The equation ${m(`z^${n} = ${cis(k ** n, t)}`)} has ${n} solutions. ${which === 2 ? 'What size are they all?' : `What is the ${which ? 'largest' : 'smallest'} angle one can have, from 0° up to 360°?`}`, v: { n, k, first, t, which }, num: which === 0 ? first : which === 1 ? first + (360 / n) * (n - 1) : k } }),
      steps: ({ n, k, first, t, which }) => (which === 2 ? [`Raising a number to the power ${n} raises its size to the power ${n}.`, `So the size, to the power ${n}, is ${k ** n}.`, `${m(`${k}^${n} = ${k ** n}`)}, so it’s ${k}`] : [`An angle taken ${n} times has to land on ${t}°. One that does is ${t} ÷ ${n} = ${first}.`, `Going around once more lands there too, so ${t} + 360 works, and so on. Each time adds 360 ÷ ${n} = ${360 / n}.`, which === 0 ? `So they’re ${360 / n} apart, starting from ${first}` : `So they’re ${360 / n} apart, and the last one is ${n - 1} steps on: ${first} + ${n - 1} × ${360 / n} = ${first + (360 / n) * (n - 1)}`]),
      slips: ({ n, k, first, t, which }): Wrong[] => (which === 2 ? [[frac(k ** n, n), `Undo a power with a root. Don’t divide by ${n}.`], [k ** n, 'That’s the size after the power.']] : which === 0 ? [[t, `That’s the angle after the power. Divide it by ${n}.`], [360 / n, 'That’s how far apart they are.'], [t * n, `Divide by ${n}. Multiplying goes the wrong way.`]] : [[first, 'That’s the smallest one.'], [first + 360 / n, 'That’s the next one. Keep going around.'], [t, `That’s the angle after the power.`], [first + 360, 'That’s all the way around, so it’s the first one again.']]),
    },
    {
      kind: 'when it lands', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const t = r.pick([10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 50, 54, 60, 70, 72, 75, 80, 100, 108, 120, 140, 144, 150]), pos = r.bool(), full = pos ? 360 : 180, n = full / gcd(full, t); return n < 2 || (n * t) % full || n > 36 ? null : { q: `Say that ${m(`z = ${cis(1, t)}`)}. What is the smallest whole number ${m('n')} above 0 that makes ${m('z^n')} ${pos ? 'equal to 1' : 'a real number'}?`, v: { t, full, n }, num: n } }),
      steps: ({ t, full, n }) => [`The size stays 1. The angle of ${m('z^n')} is ${m('n')} times ${t}°.`, full === 360 ? 'It’s 1 when the angle is a whole number of times around: 360, 720 and so on. At 180 it’s −1, which is real too, but isn’t 1.' : 'It’s real when it’s on the real axis, on either side: 180, 360, 540 and so on.', `The first multiple of ${t} that is also a multiple of ${full} is ${n * t}.`, `${n * t} ÷ ${t} = ${n}`],
      slips: ({ t, full, n }): Wrong[] => [[n * t, 'That’s the angle. The question asks how many times.'], [frac(full, t), `It has to be a whole number, so it may take more than one time around.`], [full === 360 ? 360 / gcd(360, t) / 2 : 360 / gcd(360, t), full === 360 ? 'That gives −1. Keep going.' : 'A smaller one works: a negative number is real too.']],
    },
  ])

export const COMPLEX_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s16.01': S1601, 'ma.s16.02': S1602, 'ma.s16.03': S1603, 'ma.s16.04': S1604, 'ma.s16.05': S1605 }
