// Strand 13, worked out again from the words on screen. A log or a power is
// worked out with a computer's own, and an equation is solved by looking along
// the number line for where its two sides are equal.

import { frac, type Frac } from '../../frac.ts'
import { plainText } from '../alg/expr.ts'
import { choices, fits } from './curves.ts'
import { edges, theOne } from './plane.ts'
import { find } from './see.ts'
import { tidy, type Checker, type Truth } from './read.ts'
import { STORIES } from './story.ts'
import { agree, close, exact, rule, valueAt, worth, type Fn } from './value.ts'

const num = (x: number): Frac => { const { p, q } = exact(x); return frac(p, q) }
const to = (x: number, places: number): Frac => frac(Math.round(x * 10 ** places), 10 ** places)
/** A decimal with two places at most. */
const cents = (x: number): Frac => { if (!close(Math.round(x * 100) / 100, x)) throw new Error(`${x} has more places`); return to(x, 2) }
const n = (s: string): number => valueAt(s)
type Rule = readonly [RegExp, (m: string[], picture: string, options: readonly string[]) => Truth]
const reader = (rules: readonly Rule[]): Checker => (prompt, picture, options = []) => {
  const s = tidy(prompt)
  for (const [re, f] of rules) { const m = re.exec(s); if (m) return f(m.slice(1), picture, options) }
  throw new Error(`no checker reads "${prompt}"`)
}
const one = (options: readonly string[], ok: (o: string) => boolean): string => { const hits = options.filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} choices fit of ${options.join(' | ')}`); return hits[0] }
const same = (f: Fn) => (answer: string): boolean => [1.3, 2.6, 0.4, 3.1, -1.2].every((x) => close(rule(answer)(x), f(x)))
const row = (s: string, name: string): string[] => find(s, new RegExp(`The ${name} row: ([^.]+)\\.`))[0].split(', ')

/** Everywhere two sides are equal: on a fine grid, and where their difference changes sign between two places. */
function solve(equation: string, lo = -60, hi = 300): number[] {
  const [l, r] = equation.split(' = '), gap: Fn = (x) => { try { return valueAt(l, { x }) - valueAt(r, { x }) } catch (e) { if (e instanceof RangeError) return NaN; throw e } }
  const out: number[] = [], tiny = (x: number) => { const g = gap(x); if (Number.isNaN(g)) return false; const size = Math.max(Math.abs(valueAt(l, { x })), Math.abs(valueAt(r, { x }))); return Math.abs(g) <= 1e-9 * (r === '0' ? 1 : size) }, step = hi - lo > 100 ? 1 / 4 : 1 / 32
  for (let i = 0; i <= (hi - lo) / step; i++) {
    let p = lo + i * step, q = p + step, u = gap(p)
    if (tiny(p)) { out.push(p); continue }
    const v = gap(q)
    if (Number.isNaN(u) || Number.isNaN(v) || u * v >= 0 || tiny(q)) continue
    for (let k = 0; k < 80; k++) { const mid = (p + q) / 2, w = gap(mid); if (w * u > 0) { p = mid; u = w } else q = mid }
    out.push((p + q) / 2)
  }
  return out
}
const only = (xs: readonly number[]): number => { if (xs.length !== 1) throw new Error(`${xs.length} solutions`); return xs[0] }
const allOf = (xs: readonly number[]) => (answer: string): boolean => {
  if (answer === 'no solution') return xs.length === 0
  const got = answer.split(', ').map(n)
  return got.length === xs.length && xs.every((x) => got.some((y) => close(x, y, 1e-7)))
}
/** What an equation with a power or a log says: base, exponent, and what it comes to. */
function said(equation: string): [string, string, string] {
  const log = /^(?:log_(\(.+?\)|\w+)|(log|ln))\((.+)\) = (.+)$/.exec(equation), pow = /^(\w+?)(?:\^(\(.+?\)|\w+)|([²³])) = (.+)$/.exec(equation), bare = (s: string) => s.replace(/^\((.+)\)$/, '$1')
  if (log) return [log[2] === 'ln' ? 'e' : log[2] === 'log' ? '10' : bare(log[1]), log[4], log[3]]
  if (pow) return [pow[1], pow[3] === '²' ? '2' : pow[3] === '³' ? '3' : bare(pow[2]), pow[4]]
  throw new Error(`what does "${equation}" say?`)
}
const says = (given: string, kind: RegExp) => (answer: string): boolean => { const [a, b] = [said(given), said(tidy(plainText(`\`${answer}\``)))]; return kind.test(tidy(plainText(`\`${answer}\``))) && a.every((x, i) => x === b[i]) }

/** What a table shows, with null where the number is missing. */
const shown = (s: string): { xs: number[]; ys: (number | null)[] } => ({ xs: row(s, 'x').map(n), ys: row(s, 'y').map((y) => (y === '?' ? null : n(y))) })
/** The line and the power that fit a table's numbers, where there is one. */
function laws(xs: readonly number[], ys: readonly (number | null)[]): { line: Fn | null; power: Fn | null } {
  const on = xs.flatMap((x, i) => { const y = ys[i]; return y === null ? [] : [[x, y] as const] }), [[p, u], [q, v]] = on, m = (v - u) / (q - p), b = (v / u) ** (1 / (q - p)), line: Fn = (x) => u + m * (x - p), power: Fn = (x) => u * b ** (x - p)
  const ok = (f: Fn) => on.every(([x, y]) => close(f(x), y, 1e-7))
  return { line: ok(line) ? line : null, power: v / u > 0 && ok(power) ? power : null }
}
const fitting = (s: string): Fn => { const { xs, ys } = shown(s), { line, power } = laws(xs, ys), f = line ?? power; if (!f || (line && power)) throw new Error('one of the two should fit'); return f }
/** What "grows by 8%" multiplies by. */
const change = (word: string, p: string): number => 1 + (/grows/.test(word) ? 1 : -1) * n(p) / 100
/** Where an exponential levels off: far to one side, its power is next to nothing. */
const level = (f: string): number => only([-200, 200].map((x) => rule(f)(x)).filter((y) => Math.abs(y) < 1000))

export const CHECK_S13: Readonly<Record<string, Checker>> = {
  'ma.s13.02': STORIES['ma.s13.02'].check, 'ma.s13.11': STORIES['ma.s13.11'].check,
  'ma.s13.01': reader([
    [/ (grows|falls) by (\d+)% every \w+\. What is it multiplied by each \w+, as a decimal\?$/, ([w, p]) => cents(change(w, p))],
    [/^In y = \d+\(([\d.]+)\)\^x, by what percent does y go (up|down) each time x goes up by 1\?$/, ([b, w]) => { if ((w === 'up') !== n(b) > 1) throw new Error('the wrong way'); return num(Math.round(100 * Math.abs(n(b) - 1))) }],
    [/^What is y when x = (\d+), if y = (.+)\?$/, ([x, f]) => num(rule(f)(n(x)))],
    [/ (\d+) .+ (doubles|triples|is multiplied by 4) every \w+\. What expression in x gives the number after x \w+\?$/, ([a, how]) => same((x) => n(a) * (how === 'doubles' ? 2 : how === 'triples' ? 3 : 4) ** x)],
    [/ \$?(\d+)[^.]*\. That (grows|falls) by (\d+)% every \w+\. What expression in x gives .+ after x \w+\?$/, ([a, w, p]) => same((x) => n(a) * change(w, p) ** x)],
    [/^y = a·b\^x is (\d+) when x = (\d+), and (\d+) when x = (\d+)\. For a positive b, what expression in x gives y\?$/, ([u, p, v, q]) => same((x) => n(u) * (n(v) / n(u)) ** ((x - n(p)) / (n(q) - n(p))))],
    [/^The rule y = \d+\(([\d.]+)\)\^x gives .+ after x \w+\. What does the ([\d.]+) say\?$/, ([b, c], _, options) => { if (b !== c) throw new Error('another number'); return one(options, (o) => { const m = /(\d+)% (more|fewer|less)/.exec(o); return !!m && close(1 + ((m[2] === 'more' ? 1 : -1) * n(m[1])) / 100, n(b)) }) }],
  ]),
  'ma.s13.03': reader([
    [/^What is the equation of the asymptote of the graph of y = (.+)\?$/, ([f]) => (answer) => { const m = /^y = (.+)$/.exec(answer); return !!m && close(n(m[1]), level(f), 1e-6) }],
    [/^Where does the graph of y = (.+) cross the y-axis\? Give the y-value\.$/, ([f]) => num(rule(f)(0))],
    [/^As x gets bigger, does y get bigger in y = (.+)\?$/, ([f]) => rule(f)(2) > rule(f)(1)],
    [/^The dashed line is this curve’s asymptote\. .+ What expression in x gives y\?$/, (_, s) => (answer) => { const [l] = edges(s); return l.dashed && l.a.y === l.b.y && fits(rule(answer), s.replace(/A dashed straight line [^.]+\./, '')) && close(level(answer), l.a.y, 1e-6) }],
    [/^What is the range of y = (.+)\? Write it as an inequality in y\.$/, ([f]) => (answer) => { const ys = Array.from({ length: 41 }, (_, i) => rule(f)(5 * i - 100)), m = /^y ([<>]) (.+)$/.exec(answer); return !!m && close(n(m[2]), level(f), 1e-6) && (m[1] === '>') === ys.some((y) => y > n(m[2]) + 50) }],
    [/^Which is the graph of y = (.+)\?$/, ([f], s) => theOne(choices(s), (w) => fits(rule(f), w))],
    [/^Does the graph of y = (.+) ever reach a height of (−?\d+)\?$/, ([f, c]) => { const flat = level(f), far = [-40, 40].map((x) => rule(f)(x)).find((y) => Math.abs(y) >= 1000)!; return Math.abs(n(c) - flat) > 1e-6 && n(c) > flat === far > flat }],
  ]),
  'ma.s13.04': reader([
    [/^This table is linear or exponential\. What number belongs in place of the \?$/, (_, s) => { const { xs, ys } = shown(s); return num(Math.round(fitting(s)(xs[ys.indexOf(null)]))) }],
    [/^What kind of function could this table come from\?$/, (_, s) => { const { xs, ys } = shown(s), { line, power } = laws(xs, ys); return line && power ? 'Both' : line ? 'Linear' : power ? 'Exponential' : 'Neither' }],
    [/^This table is linear or exponential\. What expression in x gives y\?$/, (_, s) => same(fitting(s))],
    [/^This table comes from an exponential function\. What expression in x gives y\?$/, (_, s) => { const { xs, ys } = shown(s); return same(laws(xs, ys).power!) }],
    [/^(.+) x is .+ Which rule gives the amount\?$/, ([text], _, options) => { const [a, b] = text.match(/\d+/g)!.map(Number), times = /multiplied by|times as many/.test(text); return one(options, (o) => [1, 2, 3].every((x) => close(rule(tidy(plainText(o)))(x), times ? a * b ** x : a + b * x))) }],
    [/^What is the first whole number x where (.+) is more than (.+)\?$/, ([f, g]) => { for (let x = 0; x < 40; x++) if (rule(f)(x) > rule(g)(x)) return num(x); throw new Error('never') }],
  ]),
  'ma.s13.05': reader([
    [/^Write (.+) as an equation with a log\.$/, ([e]) => says(e, /^(?:log|ln)/)],
    [/^Write (.+) as an equation with an exponent\.$/, ([e]) => says(e, /[\^²³]/)],
    [/^What is (\w) if (.+) = (\d+)\?$/, ([L, left, p]) => { const hits: number[] = []; for (let k = 1; k <= 2000; k++) { try { if (close(valueAt(left, { [L]: k }), n(p))) hits.push(k) } catch { /* no such log */ } } return num(only(hits)) }],
    [/^(log.+) is between two whole numbers next to each other\. What is the smaller one\?$/, ([e]) => num(Math.floor(n(e)))],
  ]),
  'ma.s13.06': reader([
    [/^What is (.+?)(?:, as a fraction in lowest terms)?\?$/, ([e]) => num(n(e))],
    [/^Is there a number equal to (.+)\?$/, ([e]) => { try { return Number.isFinite(n(e)) } catch { return false } }],
  ]),
  'ma.s13.07': reader([
    [/^What is ((?:log|ln).+)\?$/, ([e]) => num(n(e))],
    [/^Write (.+) as one log\.$/, ([e]) => (answer) => /^(?:log|ln)/.test(answer) && (answer.match(/log|ln/g) ?? []).length === 1 && agree(e, answer)],
    [/^Write (.+) as a sum or difference of logs of .+\.$/, ([e]) => (answer) => !/[/^]/.test(answer) && agree(e, answer)],
    // Which base it is doesn't matter: what counts is how many of each number are multiplied.
    [/^If log_b\((\d+)\) = (\S+) and log_b\((\d+)\) = (\S+), what (?:is|expression in p and q gives) log_b\((.+?)\)(?:, as a decimal)?\?$/, ([u, p, w, q, x]) => {
      const hits: [number, number][] = []
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (close(n(u) ** i * n(w) ** j, n(x))) hits.push([i, j])
      if (hits.length !== 1) throw new Error(`${hits.length} ways`)
      const [[i, j]] = hits, by = (k: number) => (k < 0 ? `(−${-k})` : `${k}`)
      return p === 'p' ? worth(`${by(i)}·p + ${by(j)}·q`) : cents(Math.round((i * n(p) + j * n(q)) * 1e6) / 1e6)
    }],
    [/^Which is equal to (.+) for all positive numbers\?$/, ([e], _, options) => one(options, (o) => agree(e, tidy(plainText(o)), {}, [1.7, 2.23, 3.91, 6.78, 4.63, 8.12]))],
  ]),
  'ma.s13.08': reader([
    [/^Write (.+) using (natural|common) logs only\.$/, ([e, which]) => (answer) => close(n(answer), n(e)) && (which === 'natural' ? !/log/.test(answer) : !/ln|log_/.test(answer))],
    [/^The common logs are log\((\d+)\) = ([\d.]+) and log\((\d+)\) = ([\d.]+), to three places\. What is (.+), as a decimal to the nearest tenth\?$/, ([b, p, x, q, e]) => {
      if (e !== `log_${b}(${x})` || Math.round(1000 * Math.log10(n(x))) !== Math.round(1000 * n(q)) || Math.round(1000 * Math.log10(n(b))) !== Math.round(1000 * n(p))) throw new Error('the logs are off')
      if (Math.round((10 * n(q)) / n(p)) !== Math.round(10 * n(e))) throw new Error('rounds two ways')
      return to(n(e), 1)
    }],
    [/^Use a calculator\. What is (.+), as a decimal to the nearest hundredth\?$/, ([e]) => to(n(e), 2)],
    [/^What is (.+?)(?:, as a fraction in lowest terms)?\?$/, ([e]) => num(n(e))],
    // p is given its real value, so the answer has to come to the other log's.
    [/^If (.+) = p, what expression in p gives (.+)\?$/, ([given, e]) => (answer) => close(valueAt(answer, { p: n(given) }), n(e)) && !/log|ln/.test(answer)],
  ]),
  'ma.s13.09': reader([
    [/^Solve (.+ = .+?)\. (?:Give an exact answer, with a log|Give every exact answer, with logs)\.$/, ([e]) => (answer) => /log|ln/.test(answer) && allOf(solve(e, -20, 20))(answer)],
    [/^Solve (.+ = .+?)\.(?: Answer as a fraction in lowest terms\.)?$/, ([e]) => num(only(solve(e, -30, 30)))],
    [/^Use a calculator\. What is x, as a decimal to the nearest hundredth, if (.+)\?$/, ([e]) => to(only(solve(e, -20, 20)), 2)],
  ]),
  'ma.s13.10': reader([
    [/^Solve (.+ = .+?)\. Give an exact answer, with e\.$/, ([e]) => (answer) => /e/.test(answer) && allOf(solve(e, -20, 500))(answer)],
    [/^Solve (.+ = .+?), or say no solution\.$/, ([e]) => allOf(solve(e, -60, 200))],
    [/^Solve ((?:log|ln)\S*(?: [+−] \d+\)|\))? [+−] (?:log|ln).+ = \d+)\.$/, ([e]) => allOf(solve(e, -60, 200))],
    [/^Solve (.+ = .+?)\.$/, ([e]) => num(only(solve(e, -60, 300)))],
  ]),
}
