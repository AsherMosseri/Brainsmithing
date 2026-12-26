// Strand 21: vectors, by their two parts and by their length and direction, and
// the dot product, which tells the angle between two.

import { exactly, flag, frac, gcd, m, N, neg, said, scaled, signed, skill, surd, text, times, until, value, whole, type At, type FullMaker, type R, type Vals, type Wrong } from './kit.ts'
import type { Dec } from '../../build.ts'

type Two = readonly [number, number]
const V = (a: number | string, b: number | string): string => `⟨${typeof a === 'number' ? N(a) : a}, ${typeof b === 'number' ? N(b) : b}⟩`
const VECTOR = { form: 'vector' } as const
const RAD = Math.PI / 180
const some = (r: R, most: number): Two => until(() => { const v: Two = [signed(r, 0, most, 0.5), signed(r, 0, most, 0.5)]; return v[0] || v[1] ? v : null })
const full = (r: R, most: number): Two => [signed(r, 1, most, 0.5), signed(r, 1, most, 0.5)]
/** To the nearest degree, or null where it's close to rounding the other way. */
const degree = (x: number): Dec | null => (Math.abs(x - Math.floor(x) - 0.5) < 0.08 ? null : scaled(Math.round(x * 1e4), 4))
const steps = (d: number, plus: string, minus: string): string => (d === 0 ? '' : `${Math.abs(d)} ${d > 0 ? plus : minus}`)
const way = ([a, b]: Two): string => [steps(a, 'right', 'left'), steps(b, 'up', 'down')].filter(Boolean).join(' and ')
/** "2u − 3v" from its two numbers. */
const combo = (j: number, k: number): string => `${j === 1 ? '' : j === -1 ? '−' : N(j)}u ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}v`
const LONG = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29], [10, 24, 26], [15, 20, 25]] as const
const neatPair = (r: R): [Two, number] => { const [a, b, c] = r.pick(LONG), swap = r.bool(), s = r.pick([1, -1]), t = r.pick([1, -1]); return [swap ? [s * b, t * a] : [s * a, t * b], c] }
const sq = (n: number): string => (n < 0 ? `(${N(n)})^2` : `${n}^2`)

// ---------- 21.15 Vectors ----------

const PUSHES: readonly ((u: string, v: string) => string)[] = [
  (u, v) => `Two robots push the same box. One pushes with ${u} newtons, and the other with ${v}. How many newtons is the push of both together?`,
  (u, v) => `A drone’s motors move it at ${u} miles an hour, and the wind moves it at ${v} as well. How many miles an hour does it really go?`,
  (u, v) => `A swimmer moves at ${u} meters a minute through a river. The water moves at ${v} meters a minute. How many meters does the swimmer go in a minute, seen from the bank?`,
  (u, v) => `A drone flies ${u} meters from its base. From there it flies ${v} meters more. How many meters from its base is it then, in a straight line?`,
]
const S2115 = skill('ma.s21.15',
  'Working with something that has a size and a direction, like a push or a wind.',
  'A vector says how far to go across and how far up. `⟨3, −2⟩` is 3 right and 2 down, wherever it starts. Add two by adding their parts. A number in front multiplies both parts. The two parts are the legs of a right triangle, so the Pythagorean theorem gives its length.', [
    {
      kind: 'read the arrow', at: [5, 0, 0],
      make: (r) => until(() => { const from: At = [r.int(-5, 5), r.int(-4, 4)], on: At = [r.int(-5, 5), r.int(-4, 4)], a = on[0] - from[0], b = on[1] - from[1]; return Math.hypot(a, b) < 2.5 || a === b || (!a && !b) ? null : { q: 'What vector is the arrow v?', v: { a, b }, fig: { kind: 'grid', x: [-6, 6], y: [-5, 5], arrows: [[from, on, 'v']] }, text: V(a, b), ...VECTOR } }),
      steps: ({ a, b }) => ['Go from where it starts to its tip. Count across first, and then up or down.', `That’s ${way([a, b])}. Left and down are negative.`, `So it’s ${m(V(a, b))}`],
      slips: ({ a, b }): Wrong[] => [[V(-a, -b), 'That goes from the tip back to the start.'], [V(b, a), 'Across comes first.'], [V(Math.abs(a), Math.abs(b)), 'Left and down are negative.']],
    },
    {
      kind: 'from one point to another', at: [4, 0, 0], told: true, apart: true,
      make: (r) => { const p = full(r, 9), d = full(r, 9); return { q: `An arrow starts at (${N(p[0])}, ${N(p[1])}) and ends at (${N(p[0] + d[0])}, ${N(p[1] + d[1])}). What vector is it?`, v: { p: p[0], q: p[1], a: d[0], b: d[1] }, text: V(d[0], d[1]), ...VECTOR } },
      steps: ({ p, q, a, b }) => ['Take the start from the end, for each part.', `Across: ${m(`${N(p + a)} − ${neg(p)} = ${N(a)}`)}.`, `Up: ${m(`${N(q + b)} − ${neg(q)} = ${N(b)}`)}.`, `So it’s ${m(V(a, b))}`],
      slips: ({ p, q, a, b }): Wrong[] => [[V(-a, -b), 'That goes from the end back to the start.'], [V(2 * p + a, 2 * q + b), 'Take the start away. Don’t add it.'], [V(p + a, q + b), 'That’s where it ends. It didn’t start at the origin.'], [V(b, a), 'Across comes first.']],
    },
    {
      kind: 'how long', at: [5, 0, 0],
      make(r) { const [[a, b], c] = neatPair(r); return { q: `How long is the vector ${m(V(a, b))}?`, v: { a, b, c }, num: c } },
      steps: ({ a, b, c }) => ['The two parts are the legs of a right triangle, and the vector is its longest side.', `Square both and add: ${m(`${sq(a)} + ${sq(b)} = ${c * c}`)}.`, `Take the root: ${m(`√${c * c} = ${c}`)}`],
      slips: ({ a, b, c }): Wrong[] => [[c * c, 'That’s its square. Take the root.'], [Math.abs(a) + Math.abs(b), 'That’s the long way around, along both legs.'], [Math.abs(Math.abs(a) - Math.abs(b)), 'Square the parts first. A square is never negative.']],
    },
    {
      kind: 'combine two', at: [0, 6, 0], told: true, apart: true,
      make: (r) => until(() => { const [a, b] = full(r, 8), [c, d] = full(r, 8), j = r.pick([1, 1, 2, 3, 4, -1, -2]), k = r.pick([1, -1, 2, -2, 3, -3, 4]); return j === 1 && k === 1 || (j === k) || a === b || c === d ? null : { q: `Say that ${m(`u = ${V(a, b)}`)} and ${m(`v = ${V(c, d)}`)}. What vector is ${m(combo(j, k))}?`, v: { a, b, c, d, j, k }, text: V(j * a + k * c, j * b + k * d), ...VECTOR } }),
      steps: ({ a, b, c, d, j, k }) => ['A number in front multiplies both parts.', `${j === 1 ? '`u` is' : `${m(`${j === -1 ? '−' : N(j)}u`)} is`} ${m(V(j * a, j * b))}, and ${m(`${k === 1 ? '' : k === -1 ? '−' : N(k)}v`)} is ${m(V(k * c, k * d))}.`, `Add across: ${m(`${N(j * a)} + ${neg(k * c)} = ${N(j * a + k * c)}`)}. Add up: ${m(`${N(j * b)} + ${neg(k * d)} = ${N(j * b + k * d)}`)}.`, `So it’s ${m(V(j * a + k * c, j * b + k * d))}`],
      slips: ({ a, b, c, d, j, k }): Wrong[] => [[V(j * a - k * c, j * b - k * d), k < 0 ? 'The second one is taken away.' : 'The second one is added.'], ...(Math.abs(j) > 1 ? [[V(j * a + k * c, b + k * d), 'The number in front multiplies both parts.'] as Wrong] : []), ...(Math.abs(k) > 1 ? [[V(j * a + k * c, j * b + Math.sign(k) * d), 'The number in front multiplies both parts.'] as Wrong] : []), [V(a + c, b + d), 'That’s only the two added. Look at the numbers in front.']],
    },
    {
      kind: 'its length, with a root', at: [0, 5, 0], apart: true,
      make: (r) => until(() => { const [a, b] = some(r, 9), n = a * a + b * b, t = surd(1, n); return t.includes('√') ? { q: `How long is the vector ${m(V(a, b))}, in simplest radical form?`, v: { a, b }, text: t, form: 'radical', exact: true } : null }),
      steps: ({ a, b }) => { const n = a * a + b * b, t = surd(1, n), out = t === `√${n}`; return ['The two parts are the legs of a right triangle, and the vector is its longest side.', `Square both and add: ${m(`${sq(a)} + ${sq(b)} = ${n}`)}.`, out ? `Take the root. No square divides ${n}, so it’s ${m(t)}` : `Take the root, and bring out the biggest square in ${n}: ${m(`√${n} = ${t}`)}`] },
      slips: ({ a, b }): Wrong[] => [[N(Math.abs(a) + Math.abs(b)), 'That’s the long way around, along both legs.'], [N(a * a + b * b), 'That’s its square. Take the root.'], ...(Math.abs(a * a - b * b) ? [[surd(1, Math.abs(a * a - b * b)), 'Add the squares, even if a part is negative.'] as Wrong] : [])],
    },
    {
      kind: 'add from a picture', at: [0, 4, 0], apart: true,
      make: (r) => until(() => { const pair = [0, 1].map((): [At, At] => [[r.int(-5, 5), r.int(-4, 4)], [r.int(-5, 5), r.int(-4, 4)]]), [[p, q], [s, t]] = pair, u: Two = [q[0] - p[0], q[1] - p[1]], w: Two = [t[0] - s[0], t[1] - s[1]], minus = r.bool(0.4); if ([u, w].some(([x, y]) => Math.hypot(x, y) < 3 || Math.hypot(x, y) > 9) || clash(pair)) return null; const k = minus ? -1 : 1; return { q: `What vector is ${m(minus ? 'u − v' : 'u + v')}?`, v: { a: u[0], b: u[1], c: w[0], d: w[1], k }, fig: { kind: 'grid', x: [-6, 6], y: [-5, 5], arrows: [[p, q, 'u'], [s, t, 'v']] }, text: V(u[0] + k * w[0], u[1] + k * w[1]), ...VECTOR } }),
      steps: ({ a, b, c, d, k }) => ['Read each arrow from its start to its tip. Where it starts doesn’t matter.', `${m('u')} goes ${way([a, b])}: ${m(V(a, b))}. ${m('v')} goes ${way([c, d])}: ${m(V(c, d))}.`, `${k > 0 ? 'Add' : 'Take away'} the parts: ${m(V(a + k * c, b + k * d))}`],
      slips: ({ a, b, c, d, k }): Wrong[] => [[V(a - k * c, b - k * d), k > 0 ? 'Add them. That one takes v away.' : 'Take v away. That one adds it.'], [V(k * c - a, k * d - b), 'One arrow is read from its tip back to its start.'], [V(a, b), 'That’s only u.']],
    },
    {
      kind: 'from a length and a direction', at: [0, 0, 5], told: true, apart: true,
      make(r) { const deg = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330]), n = r.int(1, 10) * 2, [x, y] = parts(n, deg); return { q: `A vector is ${n} long. It points ${deg}° counterclockwise from straight right. What vector is it, with exact numbers?`, v: { n, deg }, text: V(x, y), ...VECTOR, exact: true } },
      steps({ n, deg }) { const [x, y] = parts(n, deg); return [`On a circle with radius 1, the cosine is how far across, and the sine is how far up. This one is ${n} times as long.`, `Across: ${m(`cos ${deg}° = ${said('cos', deg)}`)}, and ${n} times that is ${m(x)}.`, `Up: ${m(`sin ${deg}° = ${said('sin', deg)}`)}, and ${n} times that is ${m(y)}.`, `So it’s ${m(V(x, y))}`] },
      slips({ n, deg }): Wrong[] { const [x, y] = parts(n, deg), flip = (s: string) => (s.startsWith('−') ? s.slice(1) : `−${s}`); return [[V(y, x), 'Cosine goes with across, and sine with up.'], [V(said('cos', deg), said('sin', deg)), `That’s only 1 long. Multiply both by ${n}.`], [V(flip(x), y), 'Check the signs, from the quadrant it points into.'], [V(x, flip(y)), 'Check the signs, from the quadrant it points into.']] },
    },
    {
      kind: 'which way it points', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const [a, b] = full(r, 12); if (a > 0 && b > 0 && r.bool(0.8)) return null; const deg = ((Math.atan2(b, a) / RAD) + 360) % 360, raw = degree(deg); return raw && gcd(a, b) === 1 && Math.abs(a) !== Math.abs(b) ? { q: `A vector is ${m(V(a, b))}. Use a calculator. How many degrees counterclockwise from straight right does it point, from 0 to 360, to the nearest degree?`, v: { a, b }, raw, places: 0 } : null }),
      steps({ a, b }) { const t = Math.atan(Math.abs(b / a)) / RAD, d = ((Math.atan2(b, a) / RAD) + 360) % 360, near = (Math.round(t * 10) / 10).toFixed(1), q = Math.floor(d / 90) + 1; return [`The angle to the x-axis has tangent ${Math.abs(b)} over ${Math.abs(a)}. The inverse tangent of that is about ${near}°.`, `The vector goes ${way([a, b])}. So it’s in the ${['first', 'second', 'third', 'fourth'][q - 1]} quadrant.`, q === 1 ? 'That’s the angle itself, with nothing to add.' : `So the angle is ${q === 2 ? `180° less ${near}°` : q === 3 ? `180° and ${near}° more` : `360° less ${near}°`}.`, `To the nearest degree, that’s ${Math.round(d)}.`] },
      slips({ a, b }): Wrong[] { const t = Math.round(Math.atan(Math.abs(b / a)) / RAD), d = Math.round(((Math.atan2(b, a) / RAD) + 360) % 360); return ([[t, 'That’s only the angle to the x-axis. See which quadrant it’s in.'], [180 - t, 'Check which quadrant it’s in.'], [180 + t, 'A calculator gives the same tangent for the opposite way. Check the quadrant.'], [360 - t, 'Check which quadrant it’s in.'], [90 - t, 'That’s upside down: up goes over across.']] as Wrong[]).filter(([x]) => x !== d) },
    },
    {
      kind: 'one long', at: [0, 0, 4], told: true, apart: true,
      make(r) { const [[a, b], c] = neatPair(r); return { q: `A vector points the same way as ${m(V(a, b))}, but it’s only 1 long. What vector is it?`, v: { a, b, c }, text: V(N(frac(a, c)), N(frac(b, c))), ...VECTOR } },
      steps: ({ a, b, c }) => [`First find how long ${m(V(a, b))} is. The squares add to ${m(`${sq(a)} + ${sq(b)} = ${c * c}`)}, so it’s ${c} long.`, `Divide both parts by ${c}. That keeps the direction and makes it 1 long.`, `So it’s ${m(V(N(frac(a, c)), N(frac(b, c))))}`],
      slips: ({ a, b, c }): Wrong[] => { const s = Math.abs(a) + Math.abs(b); return [[V(N(frac(a, s)), N(frac(b, s))), 'Divide by its length, not by the two parts added.'], [V(Math.sign(a), Math.sign(b)), 'That one is longer than 1, and it points another way.'], [V(N(frac(b, c)), N(frac(a, c))), 'Across comes first.'], [V(N(frac(-a, c)), N(frac(-b, c))), 'That one points the opposite way.']] },
    },
    {
      kind: 'two at once', at: [0, 0, 4], told: true,
      make: (r) => until(() => { const [[x, y], c] = neatPair(r), i = r.int(0, PUSHES.length - 1), a = signed(r, 1, 14, 0.3), b = signed(r, 1, 14, 0.3); return x - a === 0 || y - b === 0 || Math.abs(x - a) > 25 || Math.abs(y - b) > 25 ? null : { q: PUSHES[i](m(V(a, b)), m(V(x - a, y - b))), v: { i, a, b, x, y, c }, num: c } }),
      steps: ({ a, b, x, y, c }) => ['Add the two vectors first, part by part.', `Across: ${m(`${N(a)} + ${neg(x - a)} = ${N(x)}`)}. Up: ${m(`${N(b)} + ${neg(y - b)} = ${N(y)}`)}.`, `Then find how long that is. The squares add to ${m(`${sq(x)} + ${sq(y)} = ${c * c}`)}.`, `Take the root: ${m(`√${c * c} = ${c}`)}`],
      slips: ({ a, b, x, y, c }): Wrong[] => { const n = Math.sqrt(a * a + b * b) + Math.sqrt((x - a) ** 2 + (y - b) ** 2); return [[c * c, 'That’s its square. Take the root.'], [Math.abs(x) + Math.abs(y), 'That adds the two parts. Use the Pythagorean theorem.'], ...(Math.round(n) !== c ? [[Math.round(n), 'Add the vectors first, and then find the length. The two lengths don’t add.'] as Wrong] : [])] },
    },
  ])
const parts = (n: number, deg: number): [string, string] => [text(times(whole(n), value('cos', deg)!)), text(times(whole(n), value('sin', deg)!))]
/** Two arrows that touch, or nearly, are hard to tell apart. */
const clash = (xs: readonly (readonly [At, At])[]): boolean => {
  const [[p, q], [s, t]] = xs, at = (a: At, b: At, k: number): At => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const a = at(p, q, i / 12), b = at(s, t, j / 12); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.3) return true }
  return false
}

// ---------- 21.16 Dot product ----------

const dot = ([a, b]: Two, [c, d]: Two) => a * c + b * d
const between = (u: Two, v: Two) => Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (Math.hypot(...u) * Math.hypot(...v))))) / RAD
const vals = (u: Two, v: Two) => ({ a: u[0], b: u[1], c: v[0], d: v[1] })
const added = ({ a, b, c, d }: Vals): string => m(`${N(a)} · ${neg(c)} + ${neg(b)} · ${neg(d)} = ${N(a * c + b * d)}`.replace(/^−(\d+) ·/, '(−$1) ·'))
const PULLS: readonly ((f: number, d: number, t: number) => string)[] = [
  (f, d, t) => `You pull a sled with a force of ${f} newtons, along a rope that makes ${t}° with the ground. The sled goes ${d} meters. Work is the dot product of the force and the way it goes. How many joules of work is that?`,
  (f, d, t) => `Someone pushes a lawn mower with ${f} newtons, along a handle that makes ${t}° with the ground. It rolls ${d} meters. Work is the dot product of the push and the way it rolls. How many joules of work is that?`,
  (f, d, t) => `A winch pulls a cart along a track with ${f} newtons, on a cable that makes ${t}° with the track. The cart goes ${d} meters. Work is the dot product of the pull and the way it goes. How many joules of work is that?`,
]
const S2116 = skill('ma.s21.16',
  'Finding the angle between two vectors, or telling if they make a right angle.',
  'Multiply across by across and up by up, and add. That’s the dot product, a plain number. It’s also the two lengths times the cosine of the angle between them. So it’s 0 at a right angle, positive for a smaller angle, and negative for a wider one. Divide it by both lengths, and you have the cosine.', [
    {
      kind: 'multiply and add', at: [5, 0, 0], apart: true,
      make(r) { const u = full(r, 9), v = full(r, 9); return { q: `What is the dot product of ${m(V(...u))} and ${m(V(...v))}?`, v: vals(u, v), num: dot(u, v) } },
      steps: (v) => [`Across times across: ${m(`${v.a < 0 ? `(${N(v.a)})` : v.a} · ${neg(v.c)} = ${N(v.a * v.c)}`)}. Up times up: ${m(`${v.b < 0 ? `(${N(v.b)})` : v.b} · ${neg(v.d)} = ${N(v.b * v.d)}`)}.`, `Add: ${m(`${N(v.a * v.c)} + ${neg(v.b * v.d)} = ${N(v.a * v.c + v.b * v.d)}`)}`],
      slips: ({ a, b, c, d }): Wrong[] => [[a * d + b * c, 'Across goes with across, and up with up.'], [a * c - b * d, 'Add the two products.'], [(a + c) * (b + d), 'Multiply first, then add.'], [a + b + c + d, 'Multiply the parts that match, then add.']],
    },
    {
      kind: 'a right angle or not', at: [4, 0, 0],
      make: (r) => until(() => { const u = full(r, 8), yes = r.bool(), k = r.pick([1, -1, 2]), v: Two = yes ? [-u[1] * k, u[0] * k] : r.bool(0.5) ? [u[1] * k, u[0] * k] : full(r, 9); return (dot(u, v) === 0) !== yes || Math.max(...v.map(Math.abs)) > 12 || gcd(u[0], u[1]) > 1 ? null : { q: `Do ${m(V(...u))} and ${m(V(...v))} make a right angle?`, v: vals(u, v), yes } }),
      steps: (v) => { const n = v.a * v.c + v.b * v.d; return ['At a right angle the cosine is 0, so the dot product is 0 too.', `Work it out: ${added(v)}.`, n === 0 ? 'It’s 0, so they do: yes' : 'It isn’t 0, so they don’t: no'] },
    },
    {
      kind: 'make it a right angle', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const u = full(r, 9), v = full(r, 12), first = r.bool(); return dot(u, v) !== 0 || Math.abs(u[0]) === Math.abs(u[1]) ? null : { q: `The vectors ${m(first ? V('k', u[1]) : V(u[0], 'k'))} and ${m(V(...v))} make a right angle. What is k?`, v: { ...vals(u, v), first: flag(first) }, num: first ? u[0] : u[1] } }),
      steps: ({ a, b, c, d, first }) => { const k = first ? a : b, on = first ? c : d, rest = first ? b * d : a * c; return ['At a right angle, the dot product is 0.', `The part you know gives ${m(`${first ? `${b < 0 ? `(${N(b)})` : b} · ${neg(d)}` : `${a < 0 ? `(${N(a)})` : a} · ${neg(c)}`} = ${N(rest)}`)}.`, `So ${N(on)} times k has to be ${N(-rest)}.`, `Divide: ${m(`${N(-rest)} ÷ ${neg(on)} = ${N(k)}`)}`] },
      slips: ({ a, b, c, d, first }): Wrong[] => { const k = first ? a : b; return [[-k, 'Check the sign. The two products have to add to 0.'], [first ? frac(b * c, d) : frac(a * d, c), 'Across goes with across, and up with up. The two products have to add to 0.'], [first ? -b * d : -a * c, `Divide by ${N(first ? c : d)}.`]] },
    },
    {
      kind: 'the angle between them', at: [0, 5, 0], told: true, apart: true,
      make: (r) => until(() => { const u = full(r, 9), v = full(r, 9), t = between(u, v), raw = degree(t); return raw && t > 10 && t < 170 && Math.abs(t - 90) > 2 ? { q: `Two arrows start at the same point: ${m(V(...u))} and ${m(V(...v))}. Use a calculator. How many degrees is the angle between them, to the nearest degree?`, v: vals(u, v), raw, places: 0 } : null }),
      steps: (v) => { const p = v.a * v.a + v.b * v.b, q = v.c * v.c + v.d * v.d, n = v.a * v.c + v.b * v.d, x = n / Math.sqrt(p * q), t = Math.acos(x) / RAD; return [`The dot product: ${added(v)}.`, `The lengths are ${m(surd(1, p))} and ${m(surd(1, q))}.`, `Divide by both lengths to get the cosine: about ${thousandths(x)}.`, `The inverse cosine gives about ${(Math.round(t * 10) / 10).toFixed(1)}°. To the nearest degree, that’s ${Math.round(t)}.`] },
      slips: (v): Wrong[] => { const t = between([v.a, v.b], [v.c, v.d]); return [[180 - Math.round(t), 'Check the sign of the dot product. A negative one means that the angle is over 90°.'], ...(Math.abs(90 - t) > 1 ? [[Math.round(Math.abs(90 - t)), 'That’s the inverse sine. The dot product goes with the cosine.'] as Wrong] : [])] },
    },
    {
      kind: 'from the lengths', at: [0, 0, 5], told: true, apart: true,
      make(r) { const p = r.int(2, 12), q = r.int(2, 12), t = r.pick([30, 45, 60, 60, 120, 120, 135, 150]); return { q: `Vector u is ${p} long, and vector v is ${q} long. The angle between them is ${t}°. What is the exact value of ${m('u · v')}?`, v: { p, q, t }, ...exactly(text(times(whole(p * q), value('cos', t)!))) } },
      steps: ({ p, q, t }) => ['The dot product is the two lengths times the cosine of the angle between them.', `${m(`cos ${t}° = ${said('cos', t)}`)}, and the lengths multiply to ${m(`${p} · ${q} = ${p * q}`)}.`, `Multiply those: ${m(text(times(whole(p * q), value('cos', t)!)))}`],
      slips: ({ p, q, t }): Wrong[] => [[text(times(whole(p * q), value('sin', t)!)), 'That uses the sine. The dot product goes with the cosine.'], [text(times(whole(-p * q), value('cos', t)!)), 'Check the sign of the cosine.'], [String(p * q), `That’s without the cosine of ${t}°.`]],
    },
    {
      kind: 'sharp or wide', at: [0, 0, 3],
      make: (r) => until(() => { const u = full(r, 9), v = full(r, 9), n = dot(u, v), t = between(u, v); return n === 0 || t < 60 || t > 120 ? null : { q: `Is the angle between ${m(V(...u))} and ${m(V(...v))} more than 90°?`, v: vals(u, v), yes: n < 0 } }),
      steps: (v) => { const n = v.a * v.c + v.b * v.d; return ['The lengths are positive. So the dot product has the same sign as the cosine.', `Work it out: ${added(v)}.`, n < 0 ? 'It’s negative, and a cosine is negative past 90°: yes' : 'It’s positive, and a cosine is positive only under 90°: no'] },
    },
    {
      kind: 'open it up', at: [0, 0, 4], told: true, apart: true,
      make: (r) => until(() => { const p = r.int(2, 7), n = signed(r, 1, 12, 0.5), j = r.int(1, 4), k = signed(r, 1, 5, 0.4); return p * p === Math.abs(n) ? null : { q: `Vector u is ${p} long, and the dot product of u and v is ${N(n)}. What is the dot product of u and ${m(combo(j, k))}?`, v: { p, n, j, k }, num: j * p * p + k * n } }),
      steps: ({ p, n, j, k }) => ['A dot product opens up over a sum, as multiplying does.', `The dot product of u with itself is its length squared: ${m(`${p}^2 = ${p * p}`)}.`, `So it’s ${m(`${j} · ${p * p} + ${neg(k)} · ${neg(n)} = ${N(j * p * p + k * n)}`)}`],
      slips: ({ p, n, j, k }): Wrong[] => [[j * p + k * n, 'Vector u with itself gives its length squared.'], [p * p + n, 'Look at the numbers in front.'], [j * p * p - k * n, 'Check the sign of the second part.'], [j * p * p, 'The part with v isn’t 0.']],
    },
    {
      kind: 'work done', at: [0, 0, 4], told: true,
      make(r) { const i = r.int(0, PULLS.length - 1), f = r.int(5, 20) * 10, d = r.int(3, 30); return { q: `${PULLS[i](f, d, 60)}`, v: { i, f, d }, num: (f * d) / 2 } },
      steps: ({ f, d }) => ['The dot product is the two lengths times the cosine of the angle between them.', `The cosine of 60° is ${m('1/2')}, so only half of the force counts: ${f} ÷ 2 = ${f / 2} newtons.`, `Times the distance: ${f / 2} × ${d} = ${N((f * d) / 2)}`],
      slips: ({ f, d }): Wrong[] => [[f * d, 'That’s for a pull straight along the way it goes. Multiply by the cosine of 60°.'], [f * d * 60, 'Multiply by the cosine of 60°, not by 60.'], [f / 2, 'That’s the part of the force that counts. Multiply by the distance.'], [Math.round(f * d * Math.sin(60 * RAD)), 'That uses the sine. The part along the way is the cosine.']],
    },
  ])
const thousandths = (x: number): string => `${x < 0 ? '−' : ''}${Math.round(Math.abs(x) * 1000) / 1000}`

export const VECTOR_TRIG: Readonly<Record<string, FullMaker>> = { 'ma.s21.15': S2115, 'ma.s21.16': S2116 }
