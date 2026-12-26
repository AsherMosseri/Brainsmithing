// Independent answers for the last of strand 10. Divisions are tried with
// numbers in, roots are divided out in decimals, and graphs are read from
// their words.

import { frac } from '../../frac.ts'
import { agree, crossing, exactly, linear, valueAt, worth } from './algebra.ts'
import { choices as graphs, theOne } from './plane.ts'
import { at, curveEnds, curvePoints, degreeOf, everyRoot, numbersIn, parts, touches, up } from './poly.ts'
import { calc, read, whole, type Checker } from './read.ts'

const num = (s: string) => Number(s.replace('−', '-'))
/** What makes "x − 3" zero. */
const zeroOf = (d: string): bigint => { const v = crossing(`${d} = 0`); if (typeof v === 'string') throw new Error(v); return v }
const pick = (choices: readonly string[] | undefined, re: RegExp): string => { const hit = choices!.filter((c) => re.test(c)); if (hit.length !== 1) throw new Error(`${hit.length} choices match ${re}`); return hit[0] }
const row = (picture: string, name: RegExp): string[] => name.exec(picture)![1].split(', ')
/** The rows of a synthetic division, from its words. */
const rowsOf = (s: string) => ({ by: num(/on the left, is (−?\d+)\./.exec(s)![1]), top: row(s, /The top row: ([^.]+)\./).map(num), mid: row(s, /starting below the second number: ([^.]+)\./), low: row(s, /under the line: ([^.]+)\./) })
/** Each power's number times the number outside to the power left over, for the first few. */
const upTo = (top: number[], c: number, j: number) => top.slice(0, j + 1).reduce((s, a, i) => s + a * c ** (j - i), 0)
const asPoly = (cs: number[]) => cs.map((c, i) => `(${String(c).replace('-', '−')})x^${cs.length - 1 - i}`).join(' + ').replace(/x\^0/, '')
const text = (n: number) => String(n).replace('-', '−')

const DIVIDE: [RegExp, (...m: string[]) => ReturnType<Checker>] = [/^Divide \((.+)\) ÷ \((.+)\)\. Write any remainder over the divisor\.$/, (a, b) => worth(`(${a})/(${b})`)]
const SOLVE: [RegExp, (...m: string[]) => ReturnType<Checker>] = [/^Solve (.+ = 0)\.(?: One solution is .+\.)? Give every solution\.$/, (e) => everyRoot(e)]

export const CHECK_S10_LATER: Readonly<Record<string, Checker>> = {
  'ma.s10.13': (p, _, choices) => read(p, [
    DIVIDE,
    [/^Something divided by (.+) is (.+), with a remainder of (.+)\. What was divided\?/, (d, q, e) => worth(`(${d})(${q}) + (${e})`)],
    [/^Someone is dividing (.+) by (.+)\. They write (.+?), and take away (.+?)\. (?:They get (.+?)\. )?What went wrong, if anything\?$/, (a, d, t, back, left) => pick(choices, !agree(t, 'x^2') ? /first term/ : !agree(back, `x^2(${d})`) ? /multiplied/ : !agree(left, `${a} − (${back})`) ? /sign/ : /^Nothing/)],
  ]),
  'ma.s10.14': (p, picture, choices) => read(p, [
    DIVIDE,
    [/^This is a synthetic division by (.+), not finished yet\. What number goes where the \? is\?$/, (d) => {
      const { top, mid, low } = rowsOf(picture), c = Number(zeroOf(d) / 10n ** 40n), j = low.indexOf('?')
      return whole(j >= 0 ? upTo(top, c, j) : c * upTo(top, c, mid.indexOf('?')))
    }],
    [/^This synthetic division is finished\. What is the top row’s polynomial divided by (.+)\?$/, (d) => worth(`(${asPoly(rowsOf(picture).top)})/(${d})`)],
    [/^Someone did this to divide (.+) by (.+)\. What went wrong, if anything\?$/, (a, d) => {
      const { by, top, mid, low } = rowsOf(picture), cs = numbersIn(a), c = Number(zeroOf(d) / 10n ** 40n)
      return pick(choices, top.length < cs.length ? /^A 0/ : by !== c ? /outside/ : low.slice(1).some((x, i) => num(x) !== top[i + 1] + num(mid[i])) ? /column/ : /^Nothing/)
    }],
  ]),
  'ma.s10.15': (p) => read(p, [
    [/^What is the remainder when (.+) is divided by (.+)\?$/, (a, d) => exactly(valueAt(a, { x: zeroOf(d) }))],
    [/^Is (.+) a factor of (.+)\?$/, (d, a) => valueAt(a, { x: zeroOf(d) }) === 0n],
    [/^For what k is (.+) a factor of (.+)\?$/, (d, a) => { const v = crossing(`${a} = 0`, 'k', { x: zeroOf(d) }); return exactly(v as bigint) }],
    [/^For what k does (.+) leave a remainder of (.+) when divided by (.+)\?$/, (a, e, d) => { const v = crossing(`${a} = ${e}`, 'k', { x: zeroOf(d) }); return exactly(v as bigint) }],
    [/^.+ is a factor of (.+)\. What is the whole thing in factored form\?$/, (a) => worth(a)],
    [/^Dividing a polynomial by (.+) gives (.+), with a remainder of (.+)\. What does the polynomial come to when x is (.+)\?$/, (d, q, e, x) => exactly(valueAt(`(${d})(${q}) + (${e})`, { x: valueAt(x) }))],
    [/^A polynomial of degree 3 starts with (.+)\. It comes to 0 when x is (.+), (.+) and (.+)\. What does it come to when x is (.+)\?$/, (lead, a, b, c, x) => whole((num(x) - num(a)) * (num(x) - num(b)) * (num(x) - num(c)) * Number(exactly(valueAt(lead, { x: frac(1) })).p))],
  ]),
  'ma.s10.16': (p, _, choices) => read(p, [
    SOLVE,
    [/^Which of these could be a root of (.+)\?$/, (a) => {
      const cs = numbersIn(a), ok = choices!.filter((x) => { const [t, b = '1'] = x.replace('−', '').split('/'); return cs.at(-1)! % Number(t) === 0 && cs[0] % Number(b) === 0 })
      if (ok.length !== 1) throw new Error(`${ok.length} could be`)
      return ok[0]
    }],
    [/^By the rational root theorem, how many numbers could be roots of (.+)\? Count both signs\.$/, (a) => {
      const cs = numbersIn(a).map(Math.abs), found = new Set<number>()
      for (let t = 1; t <= cs.at(-1)!; t++) for (let b = 1; b <= cs[0]; b++) if (cs.at(-1)! % t === 0 && cs[0] % b === 0) { found.add(t / b); found.add(-t / b) }
      return whole(found.size)
    }],
  ]),
  'ma.s10.17': (p, picture) => read(p, [
    SOLVE,
    [/^Counting repeats and complex numbers, how many roots does (.+) have\?$/, (a) => whole(degreeOf(a))],
    [/^A degree \d polynomial with real coefficients has the root (.+)\. What other root must it have, as a \+ bi\?$/, (z) => (answer) => { const [a, b] = parts(z), [c, d] = parts(answer); return a === c && b === -d }],
    [/^The graph shows every real root of a degree (\d) polynomial, and none repeats\. How many of its roots aren’t real\?$/, (n) => whole(Number(n) - new Set(curvePoints(picture).filter((q) => q.y === 0).map((q) => q.x)).size)],
    [/^A cubic with real coefficients starts with x³, and has roots (.+) and (.+)\. What is it in standard form\?$/, (x, z) => { const [h, b] = parts(z); return worth(`(x − (${x}))((x − (${text(h)}))^2 + ${b * b})`) }],
  ]),
  'ma.s10.18': (p, picture, choices) => read(p, [
    [/^What does the graph of (.+) do at its two ends\?$/, (a) => pick(choices, SIDES[`${side(a, -1e5)} ${side(a, 1e5)}`])],
    [/^Does the graph of (.+) cross the x-axis at x = (.+)\?$/, (a, x) => side(a, num(x) - 0.01) !== side(a, num(x) + 0.01)],
    [/^All the zeros of a polynomial show in this graph\. What is the lowest degree it could have\?$/, () => whole(zerosIn(picture).length)],
    [/^Going by its degree alone, what is the most times the graph of (.+) could turn\?$/, (a) => whole(degreeOf(a) - 1)],
    [/^This is the graph of a polynomial (?:that starts with (.+)|of degree \d)\. What is it in factored form\?$/, () => worth(fromGraph(picture))],
    [/^Which is the graph of (.+)\?$/, (a) => theOne(graphs(picture), (w) => curvePoints(w).every((q) => Math.abs(at(a, q.x) - q.y * up(w)) < 1e-6) && curveEnds(w)[0][0] === (side(a, -1e5) === 'up' ? 'top' : 'bottom') && touches(w).every((x) => side(a, x - 0.01) === side(a, x + 0.01)))],
  ]),
  'ma.s10.19': (p) => read(p, [
    [/^Is (.+) = (.+) true for every x\?$/, (a, b) => agree(a, b)],
    [/^What number in place of \? makes (.+) true for every x\?$/, (e) => { const [a, b] = [frac(3), frac(-7, 2)].map((x) => exactly(crossing(e, '?', { x }) as bigint)); if (a.p !== b.p || a.q !== b.q) throw new Error('not the same for every x'); return a }],
    [/^Use .+\. What is (\d+² − \d+²|\d+ × \d+)\?$/, (e) => calc(e)],
    [/^.+ makes right triangles\. With m = (\d+) and n = (\d+), what is the longest side\?$/, (a, b) => { const m = Number(a), n = Number(b), long = Math.sqrt((m * m - n * n) ** 2 + (2 * m * n) ** 2); return whole(long) }],
    [/^(.+) = a\((.+)\) \+ b\((.+)\) is true for every x\. What is ([ab])\?$/, (l, p1, p2, which) => {
      // Two values of x make two equations in a and b.
      const [[A, B, C], [D, E, F]] = [2, 7].map((x) => [at(p1, x), at(p2, x), at(l, x)]), det = A * E - B * D
      return nearest(which === 'a' ? (C * E - B * F) / det : (A * F - C * D) / det)
    }],
    [/^If x ([+−]) y = (.+) and xy = (.+), what is (.+)\?$/, (s, a, b, want) => {
      // The two numbers themselves, in decimals.
      const t = num(a), k = s === '+' ? num(b) : -num(b), root = Math.sqrt(t * t - 4 * k), x = (t + root) / 2, y = s === '+' ? (t - root) / 2 : (root - t) / 2
      const got = want === 'x² + y²' ? x * x + y * y : want === '(x − y)²' ? (x - y) ** 2 : want === 'x³ + y³' ? x ** 3 + y ** 3 : NaN
      return nearest(got)
    }],
    [/^(.+) isn’t true for every x, only for one\. For what x is it true\?$/, (e) => linear(e)],
  ]),
  'ma.s10.20': (p) => read(p, [
    [/^Expand (.+)\. Answer in standard form\.$/, (e) => worth(e)],
    [/^What is the coefficient of (x(?:[²³]|\^\d+)?) in \((.+)\)([²³]|\^\d+)\?$/, (x, inside, n) => { const [a, b] = numbersIn(inside), all = again(new Map([[1, a], [0, b]]), powerOf(n)); return whole(all.get(powerOf(x.slice(1) || '^1')) ?? 0) }],
    [/^Expand \((x²?) ([+−]) (\d)\/x\)([²³]|\^\d+)\. Which number is on its own, with no x\?$/, (x, s, b, n) => whole(again(new Map([[x === 'x' ? 1 : 2, 1], [-1, Number(b) * (s === '+' ? 1 : -1)]]), powerOf(n)).get(0) ?? 0)],
    [/^When \((.+)\)([²³]|\^\d+) is multiplied out, what do all its coefficients add up to\?$/, (inside, n) => { const [a, b] = numbersIn(inside); return whole([...again(new Map([[1, a], [0, b]]), powerOf(n)).values()].reduce((s, c) => s + c, 0)) }],
  ]),
}

const side = (a: string, x: number) => (at(a, x) > 0 ? 'up' : 'down')
const SIDES: Record<string, RegExp> = { 'up up': /^Up on both/, 'down down': /^Down on both/, 'down up': /^Down on the left/, 'up down': /^Up on the left/ }
/** Where a graph meets the horizontal axis, a place it only touches listed twice. */
const zerosIn = (picture: string): number[] => [...new Set(curvePoints(picture).filter((q) => q.y === 0).map((q) => q.x)), ...touches(picture)]
/** The polynomial with a graph's zeros, stretched to go through another of its points. */
function fromGraph(picture: string): string {
  const xs = zerosIn(picture), other = curvePoints(picture).find((q) => q.y !== 0), one = (x: number) => xs.reduce((s, c) => s * (x - c), 1)
  const way = curveEnds(picture)[0][1] === 'top' ? 1 : -1, a = other ? (other.y * up(picture)) / one(other.x) : way
  if (Math.sign(a) !== way || !Number.isInteger(a)) throw new Error(`${a} in front`)
  return `(${text(a)})${xs.map((x) => `(x − (${text(x)}))`).join('')}`
}
/** A whole number, found in decimals. */
const nearest = (x: number) => { if (Math.abs(x - Math.round(x)) > 1e-6) throw new Error(`${x} isn’t whole`); return whole(Math.round(x) + 0) }
const powerOf = (s: string): number => (s === '²' ? 2 : s === '³' ? 3 : Number(s.slice(1)))
/** A sum of powers times itself, one factor at a time. */
function again(one: ReadonlyMap<number, number>, n: number): Map<number, number> {
  let all = new Map([[0, 1]])
  for (let i = 0; i < n; i++) { const next = new Map<number, number>(); for (const [p, c] of all) for (const [q, d] of one) next.set(p + q, (next.get(p + q) ?? 0) + c * d); all = next }
  return all
}
