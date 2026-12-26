// Strand 16's independent checkers. Complex numbers are worked out as a real and
// an imaginary part to 40 places, angles are found by trying every degree, and
// matrices are tested by what they do to points. Test code only.

import { exactly, near } from './algebra.ts'
import { alike, by, minus, over, plus, real, root, turn, worked, type Pair } from './complex.ts'
import { CHECK_MATRICES } from './s16-matrices.ts'
import { read, whole, type Checker, type Point } from './read.ts'

const k = (s: string) => Number(s.replace('−', '-'))
/** Whether an answer comes to the same as a line of the prompt. */
const worth = (src: string, env: Readonly<Record<string, Pair>> = {}) => (answer: string): boolean => alike(worked(src, env), worked(answer))
const is = (want: Pair) => (answer: string): boolean => alike(want, worked(answer))
const flip = ([a, b]: Pair): Pair => [a, -b]
const size = ([a, b]: Pair) => root(worked('x²', { x: [a, 0n] })[0] + worked('x²', { x: [b, 0n] })[0])
const DEGREES = Array.from({ length: 360 }, (_, d) => turn(BigInt(d)))
/** The whole number of degrees a number's direction is at. */
const angle = (z: Pair): number => { const s: Pair = [size(z), 0n], fit = DEGREES.flatMap((u, d) => (alike(by(u, s), z) ? [d] : [])); if (fit.length !== 1) throw new Error(`${fit.length} angles fit`); return fit[0] }
/** A place in a picture's words: "2 squares left of the origin and 3 squares up". */
function place(s: string): readonly [number, number] {
  if (/^at the origin/.test(s)) return [0, 0]
  const x = /(\d+) squares? (right|left) of the origin/.exec(s), y = /(\d+) squares? (up|down)/.exec(s)
  if (!x && !y) throw new Error(`no place in "${s}"`)
  return [x ? k(x[1]) * (x[2] === 'left' ? -1 : 1) : 0, y ? k(y[1]) * (y[2] === 'down' ? -1 : 1) : 0]
}
const at = (words: string, name: string) => { const x = new RegExp(`${name} is ([^.]+)\\.`).exec(words); if (!x) throw new Error(`no ${name}`); const [a, b] = place(x[1]); return [real(BigInt(a))[0], real(BigInt(b))[0]] as const }

const S1601: Checker = (p) => read(p, [
  [/^Simplify (.+)\.$/, (s) => worth(s)],
  [/^Solve (.+) = (\d+)\. Use i if you need it\.$/, (l, r) => (answer) => { const xs = answer.split(', ').map((x) => worked(x)); return xs.length === 2 && !alike(xs[0], xs[1]) && xs.every((x) => alike(worked(l, { x }), worked(r))) }],
  [/^What does (1 \+ )?i \+ i² \+ i³ \+ … \+ i\^(\d+) add to\? Answer as a \+ bi\.$/, (one, n) => { let v = real(one ? 1n : 0n); for (let j = 1; j <= k(n); j++) v = plus(v, worked(`i^${j}`)); return is(v) }],
])
const S1602: Checker = (p) => read(p, [
  [/^(?:Simplify|Multiply) (.+?)(?: out)?\.(?: Answer as a \+ bi\.)?$/, (s) => worth(s)],
  [/^Say that z = (.+)\. What is (.+), as a \+ bi\?$/, (z, s) => worth(s, { z: worked(z) })],
  [/^The numbers x and y are real, and (.+) = (.+)\. What are they, as \(x, y\)\?$/, (l, r) => (answer) => { const [x, y] = answer.slice(1, -1).split(', ').map((s) => worked(s)); return near(x[1], 0n) && near(y[1], 0n) && alike(worked(l, { x, y }), worked(r)) }],
])
const S1603: Checker = (p) => read(p, [
  [/^Multiply (.+) by its conjugate\. What is the result\?$/, (z) => exactly(by(worked(z), flip(worked(z)))[0])],
  [/^Simplify (.+)\. Answer as a \+ bi(?:, with fractions)?\.$/, (s) => worth(s)],
  [/^The number z makes (.+) = (.+) true\. What is z, as a \+ bi\?$/, (l, r) => (answer) => alike(worked(l, { z: worked(answer) }), worked(r))],
  [/^Add z and its conjugate, and you get (−?\d+)\. Multiply them, and you get (\d+)\. The part of z with i is (negative|positive)\. What is z, as a \+ bi\?$/, (s, t, sign) => (answer) => { const z = worked(answer); return alike(plus(z, flip(z)), worked(s)) && alike(by(z, flip(z)), worked(t)) && z[1] > 0n === (sign === 'positive') }],
  [/^Add z and its conjugate, and you get (−?\d+)\. Take the conjugate from z, and you get (.+)\. What is z, as a \+ bi\?$/, (s, t) => (answer) => { const z = worked(answer); return alike(plus(z, flip(z)), worked(s)) && alike(minus(z, flip(z)), worked(t)) }],
])
/** A size as an answer: a whole number, or a test of a root. */
const length = (n: bigint, asRoot: boolean) => (asRoot ? is([n, 0n]) : exactly(n, 1n))
const S1604: Checker = (p, words) => read(p, [
  [/^The point shows a number on the complex plane\. What number is it, as a \+ bi\?$/, () => is(at(words, 'The point'))],
  [/^Mark (.+) on the complex plane\.$/, (s): Point => { const [a, b] = worked(s); return { value: exactly(a, 1n), up: exactly(b, 1n) } }],
  [/^What is (\|.+\|)(, in simplest radical form)?\?$/, (s, asRoot) => length(worked(s)[0], !!asRoot)],
  [/^The points show z and w on the complex plane\. What is z ([+−]) w, as a \+ bi\?$/, (sign) => { const z = at(words, 'Point z'), w = at(words, 'Point w'); return is(sign === '+' ? plus(z, w) : minus(z, w)) }],
  [/^Turn the point (half way around 0|a quarter turn counterclockwise about 0|a quarter turn clockwise about 0)\. What number is it on now, as a \+ bi\?$/, (how) => { const z = at(words, 'The point'), d = angleBy(how); return is(by(z, turn(BigInt(d)))) }],
  [/^How far apart are (.+) and (.+) on the complex plane\?( Answer in simplest radical form\.)?$/, (z, w, asRoot) => length(size(minus(worked(z), worked(w))), !!asRoot)],
])
const angleBy = (how: string) => (how.startsWith('half') ? 180 : how.includes('counter') ? 90 : 270)
const S1605: Checker = (p) => read(p, [
  [/^Angles go counterclockwise from the positive real axis\. What is the angle of (.+), in degrees from 0 up to 360\?$/, (z) => whole(angle(worked(z)))],
  [/^Write (.+) as a \+ bi\. Keep any root\.$/, (z) => worth(z)],
  [/^Say that z = (.+) and w = (.+)\. What is the (size|angle) of (zw|z\/w)(?:, from 0° up to 360°)?\?$/, (z, w, what, how) => { const v = (how === 'zw' ? by : over)(worked(z), worked(w)); return what === 'size' ? exactly(size(v)) : whole(angle(v)) }],
  [/^Say that z = (.+)\. What is z(\^\d+|[²³]), as a \+ bi\? Keep any root\.$/, (z, n) => worth(`z${n}`, { z: worked(z) })],
  [/^What is (.+), as a \+ bi\?(?: Keep any root\.)?$/, (s) => worth(s)],
  [/^The equation z(\^\d+|[²³]) = (.+) has (\d+) solutions\. What (?:is the (smallest|largest) angle one can have, from 0° up to 360°|size are they all)\?$/, (n, right, many, which) => {
    const goal = worked(right)
    let r = 1
    while (!near(size(worked(`z${n}`, { z: real(BigInt(r)) })), size(goal))) if (++r > 40) throw new Error('no size fits')
    const fit = DEGREES.flatMap((u, d) => (alike(worked(`z${n}`, { z: by(u, real(BigInt(r))) }), goal) ? [d] : []))
    if (fit.length !== k(many)) throw new Error(`${fit.length} solutions at whole degrees`)
    return whole(which === 'smallest' ? fit[0] : which === 'largest' ? fit.at(-1)! : r)
  }],
  [/^Say that z = (.+)\. What is the smallest whole number n above 0 that makes z(?:\^n|ⁿ) (equal to 1|a real number)\?$/, (z, what) => { const u = worked(z); let v = u; for (let n = 1; n < 400; n++) { if (near(v[1], 0n) && (what !== 'equal to 1' || v[0] > 0n)) return whole(n); v = by(v, u) } throw new Error('never lands') }],
])
export const CHECK_S16: Readonly<Record<string, Checker>> = { 'ma.s16.01': S1601, 'ma.s16.02': S1602, 'ma.s16.03': S1603, 'ma.s16.04': S1604, ...CHECK_MATRICES }
/** Polar form, off until the unit circle is taught (../s16.ts). */
export const CHECK_S16_WAITING: Readonly<Record<string, Checker>> = { 'ma.s16.05': S1605 }
