// Independent answers for the last of strand 10. Divisions are tried with
// numbers in, roots are divided out in decimals, and graphs are read from
// their words.

import { frac } from '../../frac.ts'
import { agree, crossing, exactly, valueAt, worth } from './algebra.ts'
import { curvePoints, degreeOf, everyRoot, numbersIn, parts } from './poly.ts'
import { read, whole, type Checker } from './read.ts'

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
    [/^Someone is dividing (.+) by (.+)\. They write (.+?), and take away (.+?)\. (?:They get (.+?)\. )?What went wrong\?$/, (a, d, t, back, left) => pick(choices, !agree(t, 'x^2') ? /first term/ : !agree(back, `x^2(${d})`) ? /multiplied/ : !agree(left, `${a} − (${back})`) ? /sign/ : /^Nothing/)],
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
}
