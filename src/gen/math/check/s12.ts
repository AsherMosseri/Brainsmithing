// Strand 12, worked out again from the words on screen: rules are run with
// numbers in them, graphs are read place by place, and a moved graph is tried
// against every move that could have made it.

import { frac, type Frac } from '../../frac.ts'
import { plainText } from '../alg/expr.ts'
import { choices, crossings, fits, wave, where, type P } from './curves.ts'
import { bowl, bowlAt, edges, heights, theOne, trails } from './plane.ts'
import { find } from './see.ts'
import { tidy, type Checker, type Truth } from './read.ts'
import { STORIES } from './story.ts'
import { close, exact, rule, valueAt, type Fn } from './value.ts'

const num = (x: number): Frac => { const { p, q } = exact(x); return frac(p, q) }
const n = (s: string): number => valueAt(s)
type Rule = readonly [RegExp, (m: string[], picture: string, options: readonly string[]) => Truth]
/** Runs the first pattern that reads the whole prompt. */
const reader = (rules: readonly Rule[]): Checker => (prompt, picture, options = []) => {
  const s = tidy(prompt)
  for (const [re, f] of rules) { const m = re.exec(s); if (m) return f(m.slice(1), picture, options) }
  throw new Error(`no checker reads "${prompt}"`)
}
const point = (x: number, y: number) => (answer: string): boolean => { const m = /^\((.+), (.+)\)$/.exec(answer); return !!m && close(n(m[1]), x) && close(n(m[2]), y) }
const one = (options: readonly string[], ok: (o: string) => boolean): string => { const hits = options.filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} choices fit of ${options.join(' | ')}`); return hits[0] }
const bare = (s: string) => s.replaceAll('`', '')
/** The slope from one place to another. */
const rate = (f: Fn, p: number, q: number) => num((f(q) - f(p)) / (q - p))
const NUM = '(−?\\d+(?:\\.\\d+)?)'
const re = (s: string) => new RegExp(`^${s.replaceAll('#', NUM)}$`)
const table = (s: string, name: string): number[] => find(s, new RegExp(`The ${name.replace(/[()]/g, '\\$&')} row: ([^.]+)\\.`))[0].split(', ').map(n)

/** Every whole or half move of a graph, tried until one fits. */
const REACH = Array.from({ length: 21 }, (_, i) => i - 10)
/** The moved rule, from the words that say how. */
function told(parent: string, words: string): Fn {
  let f = rule(parent)
  for (const w of words.split(/, then | and /)) {
    const g = f, m = /(\d+) (right|left|up|down)/.exec(w)
    if (m) { const k = Number(m[1]); f = m[2] === 'right' ? (x) => g(x - k) : m[2] === 'left' ? (x) => g(x + k) : m[2] === 'up' ? (x) => g(x) + k : (x) => g(x) - k } else if (/flipped over the x-axis/.test(w)) f = (x) => -g(x)
    else if (/twice/.test(w)) f = (x) => 2 * g(x)
    else if (/3 times/.test(w)) f = (x) => 3 * g(x)
    else throw new Error(`what is "${w}"?`)
  }
  return f
}
const same = (f: Fn) => (answer: string): boolean => [8.3, 9.1, 12.7, 10.4, 15.9].every((x) => close(rule(answer)(x), f(x)))

const both = (f: Fn, g: Fn, o: string): Fn => (x) => (o === '+' ? f(x) + g(x) : o === '−' ? f(x) - g(x) : f(x) * g(x))
/** A function given by a table. */
const looked = (s: string, name: string): Fn => { const xs = table(s, 'x'), ys = table(s, name); return (x) => { const i = xs.indexOf(x); if (i < 0) throw new Error(`${x} isn't in the table`); return ys[i] } }
/** Tenths and a little beside them, far enough each way. */
const SPREAD = Array.from({ length: 401 }, (_, i) => Math.round(i - 200) / 10)
const zerosOf = (f: Fn): number[] => SPREAD.filter((x) => close(f(x), 0))
const listOf = (z: readonly number[]) => (answer: string): boolean => { const got = answer.split(', ').map(n); return z.length > 1 && got.length === z.length && z.every((x) => got.some((y) => close(x, y))) }
/** Whether a number is in what's written: an inequality, or intervals. */
function inSet(said: string, x: number): boolean {
  if (said === 'all real numbers') return true
  return said.split(' or ').some((part) => {
    const span = /^([[(])(.+), (.+)([\])])$/.exec(part)
    if (span) { const [, l, a, b, r] = span, lo = a === '−infinity' ? -Infinity : n(a), hi = b === 'infinity' ? Infinity : n(b); return (l === '[' ? x >= lo : x > lo) && (r === ']' ? x <= hi : x < hi) }
    const bits = part.split(/ ([<>≤≥]) /), at = (t: string) => (t === 'x' ? x : n(t))
    return [1, 3].filter((i) => i < bits.length).every((i) => { const [a, b] = [at(bits[i - 1]), at(bits[i + 1])]; return bits[i] === '<' ? a < b : bits[i] === '>' ? a > b : bits[i] === '≤' ? a <= b : a >= b })
  })
}

const PARENTS = ['x', 'x²', 'x³', '|x|', '√x', '1/x', '2^x']
const CLUE: readonly (readonly [RegExp, (f: Fn) => boolean])[] = (() => {
  const v = (f: Fn, x: number) => { try { return f(x) } catch { return NaN } }, xs = [-4, -3, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3, 4], ys = (f: Fn) => xs.map((x) => v(f, x)), every = (f: Fn) => ys(f).every((y) => !Number.isNaN(y)), corner = (f: Fn) => close(v(f, 1) - v(f, 0), v(f, 2) - v(f, 1)) && v(f, -1) > 0
  const times = (a: number, b: number) => (f: Fn) => [0.5, 1, 2, 3].every((x) => close(v(f, a * x), b * v(f, x)))
  const straight = (f: Fn) => close(v(f, 1) - v(f, 0), v(f, -2) - v(f, -3))
  return [
    [/range is y ≥ 0\. It has a sharp corner/, (f) => every(f) && Math.min(...ys(f)) === 0 && corner(f)], [/range is y ≥ 0\. It has no corner/, (f) => every(f) && Math.min(...ys(f)) === 0 && !corner(f)],
    [/both all numbers but 0/, (f) => Number.isNaN(v(f, 0)) && !Number.isNaN(v(f, -1))], [/domain is x ≥ 0/, (f) => Number.isNaN(v(f, -1)) && v(f, 0) === 0], [/range is y > 0/, (f) => every(f) && Math.min(...ys(f)) > 0],
    [/same steepness everywhere/, (f) => straight(f) && v(f, 0) === 0 && v(f, -1) < 0], [/it isn’t a straight line/, (f) => every(f) && v(f, -9) < -8 && v(f, 9) > 8 && !straight(f)],
    [/negative for some x/, (f) => !ys(f).includes(0) && ys(f).some((y) => y < 0)], [/multiplies by 2 each time x goes up by 1/, (f) => xs.every((x) => close(v(f, x + 1), 2 * v(f, x)))],
    [/3 times as big, y is 9 times/, times(3, 9)], [/twice as big, y is 8 times/, times(2, 8)], [/4 times as big, y is twice/, times(4, 2)], [/twice as big, y is half/, times(2, 0.5)], [/distance from 0/, (f) => xs.every((x) => v(f, x) === Math.abs(x))],
  ]
})()

/** What a sentence about a rate claims: over which stretch, how much a unit of time, and whether on average. */
function claim(o: string): { from: number; to: number; k: number; sure: boolean } {
  const k = Number(/(\d+) (?:gallons|centimeters|followers|percent|meters|dollars)/.exec(o)![1]) * (/lost|dropped/.test(o) ? -1 : 1), m = /From \w+ (\d+) to \w+ (\d+)/.exec(o), f = /first (\d+)/.exec(o)
  return { from: m ? Number(m[1]) : f ? 0 : NaN, to: m ? Number(m[2]) : f ? Number(f[1]) : NaN, k, sure: /exactly/.test(o) }
}

const VALUE = /([fg])\((−?\d+)\) = (−?\d+)/g
export const CHECK_S12: Readonly<Record<string, Checker>> = {
  'ma.s12.10': STORIES['ma.s12.10'].check,
  'ma.s12.01': reader([
    [re('If f\\(#\\) = # and f\\(#\\) = #, what is the average rate of change of f from x = # to x = #\\?'), ([a, u, b, v, p, q]) => { const f: Fn = (x) => (x === n(a) ? n(u) : x === n(b) ? n(v) : NaN); return rate(f, n(p), n(q)) }],
    [re('This is the graph of f\\. What is its average rate of change from x = # to x = #\\?'), ([p, q], s) => { const c = bowl(s)!; return rate((x) => bowlAt(c, x), n(p), n(q)) }],
    [/^What is the average rate of change of f\(x\) = (.+) from x = (−?\d+) to x = (−?\d+)\?$/, ([f, p, q]) => rate(rule(f), n(p), n(q))],
    [/\(t\) \w+.+In numbers, \w\((\d+)\) = (\d+) and \w\((\d+)\) = (\d+)\. What does that tell you\?$/, ([p, u, q, v], _, options) => one(options, (o) => { const c = claim(o); return !c.sure && c.from === n(p) && c.to === n(q) && close(c.k, (n(v) - n(u)) / (n(q) - n(p))) })],
    [/^Over which stretch is the average rate of change of y greatest\?$/, (_, s, options) => { const xs = table(s, 'x'), ys = table(s, 'y'), at = (o: string) => { const [p, q] = find(o, /x = (−?\d+) to x = (−?\d+)/).map(n); return (ys[xs.indexOf(q)] - ys[xs.indexOf(p)]) / (q - p) }, best = Math.max(...options.map(at)); return one(options, (o) => at(o) === best) }],
  ]),
  'ma.s12.02': reader([
    [/^What is the (minimum|maximum) value of this function\?$/, ([w], s) => num((w === 'minimum' ? Math.min : Math.max)(...wave(s).map((p) => p.y)))],
    [/^At what x-value does this function have its (minimum|maximum)\?$/, ([w], s) => { const at = wave(s), best = (w === 'minimum' ? Math.min : Math.max)(...at.map((p) => p.y)), hits = at.filter((p) => p.y === best); if (hits.length !== 1) throw new Error('more than one'); return num(hits[0].x) }],
    [/^(?:What is the y-intercept of this graph\? Give its y-value\.|This is the graph of f\. What is f\(0\)\?)$/, (_, s) => num(wave(s).find((p) => p.x === 0)!.y)],
    [/^What are the x-intercepts of this graph\? List every one\.$/, (_, s) => (answer) => { const at = wave(s), z = at.filter((p) => p.y === 0).map((p) => p.x), got = answer.split(', ').map(n); return z.length === crossings(at, 0.001) && got.length === z.length && z.every((x) => got.includes(x)) }],
    [/^On what stretch of x is this function (increasing|decreasing)\? Write it as an inequality in x\.$/, ([w], s) => (answer) => {
      const at = wave(s), runs: [number, number][] = []
      for (let i = 1; i < at.length; i++) { if (at[i].y > at[i - 1].y !== (w === 'increasing')) continue; const last = runs.at(-1); if (last && last[1] === at[i - 1].x) last[1] = at[i].x; else runs.push([at[i - 1].x, at[i].x]) }
      const m = /^(−?\d+) < x < (−?\d+)$/.exec(answer)
      return runs.length === 1 && !!m && n(m[1]) === runs[0][0] && n(m[2]) === runs[0][1]
    }],
    [re('This is the graph of f\\. How many solutions does f\\(x\\) = # have\\?'), ([c], s) => num(crossings(wave(s), n(c)))],
    [/^This is the graph of f\. Where is f\(x\) ([<>≤≥]) 0\? Answer as an inequality in x\.$/, ([sign], s) => (answer) => { const runs = where(wave(s), (y) => (/[>≥]/.test(sign) ? y > 0 : y < 0)), m = /^(−?\d+) ([<≤]) x ([<≤]) (−?\d+)$/.exec(answer), op = /[<>]/.test(sign) ? '<' : '≤'; return runs.length === 1 && !!m && m[2] === op && m[3] === op && n(m[1]) === runs[0][0] && n(m[4]) === runs[0][1] }],
    [/^Which function is (increasing|decreasing) only from x = (−?\d+) to x = (−?\d+), and is 0 at x = (−?\d+)\?$/, ([w, a, b, z], s) => theOne(choices(s), (one) => {
      const at = wave(one), up = w === 'increasing', in_ = (p: P) => p.x >= n(a) && p.x <= n(b)
      return at.slice(1).every((q, i) => (q.y > at[i].y === up) === (in_(q) && in_(at[i]))) && at.some((p) => p.x === n(z) && p.y === 0)
    })],
  ]),
  'ma.s12.03': reader([
    [/^The point \((−?\d+), (−?\d+)\) is on the graph of y = f\(x\)\. What point must be on the graph of y = (.+)\?$/, ([x, y, now]) => (answer) => {
      // f is known at one place only: look for the x that asks about that place.
      const f: Fn = (u) => (close(u, n(x)) ? n(y) : NaN), hits = Array.from({ length: 1201 }, (_, i) => (i - 600) / 10).map((u) => [u, valueAt(now, { x: u, f })]).filter(([, v]) => !Number.isNaN(v))
      return hits.length === 1 && point(hits[0][0], hits[0][1])(answer)
    }],
    [/^How do you get the graph of y = (.+) from the graph of y = f\(x\)\? Move it …$/, ([now], _, options) => one(options, (o) => { const g: Fn = (u) => 0.3 * u * u + u, m = /^(\d+) (?:to the )?(left|right|up|down)$/.exec(o)!, k = Number(m[1]), dx = m[2] === 'right' ? k : m[2] === 'left' ? -k : 0, dy = m[2] === 'up' ? k : m[2] === 'down' ? -k : 0; return [1.3, 2.7, -4.1].every((u) => close(valueAt(now, { x: u + dx, f: g }), g(u) + dy)) })],
    [/^The graph of y = (.+?) is (.+)\. What expression in x gives y now\?$/, ([parent, words]) => same(told(parent, words))],
    [/^The picture shows y = f\(x\)\. Which graph is y = (.+)\?$/, ([now], s) => {
      const [first, ...rest] = s.split(/ (?=Graph A: )/), base = trails(first)[0].at, f: Fn = (u) => base.find((p) => p.x === u)?.y ?? NaN
      return theOne(choices(rest.join(' ')), (w) => { const at = trails(w)[0].at; return at.length === base.length && at.every((p) => close(valueAt(now, { x: p.x, f }), p.y)) })
    }],
  ]),
  'ma.s12.04': reader([
    [/^If f\(x\) = (.+), what is f\(−x\) in simplest form\?$/, ([f]) => (answer) => [1.7, -2.3, 0.6].every((x) => close(rule(answer)(x), rule(f)(-x)))],
    [/^Is f\(x\) = (.+) even, odd, both or neither\?$/, ([f]) => { const xs = [1.7, 2.3, 0.6], g = rule(f), even = xs.every((x) => close(g(x), g(-x))), odd = xs.every((x) => close(g(x), -g(-x))); return even && odd ? 'Both' : even ? 'Even' : odd ? 'Odd' : 'Neither' }],
    [/^f is an (odd|even) function, and f\((−?\d+)\) = (−?\d+)\. What is f\((−?\d+)\)\?$/, ([w, x, y, z]) => { if (n(z) !== -n(x)) throw new Error('not the opposite'); return num(w === 'odd' ? -n(y) : n(y)) }],
    [/^The point \((−?\d+), (−?\d+)\) is on the graph of an (odd|even) function\. What other point must be on it\?$/, ([x, y, w]) => point(-n(x), w === 'odd' ? -n(y) : n(y))],
    [/^f is (odd|even) and g is (odd|even)\. If (.+), what is (.+)\?$/, ([f, g, facts, ask]) => { const known = Object.fromEntries([...facts.matchAll(VALUE)].map((m) => [m[1], [n(m[2]), n(m[3])]])), as = (name: 'f' | 'g', w: string): Fn => (x) => (x === known[name][0] ? known[name][1] : x === -known[name][0] ? (w === 'odd' ? -1 : 1) * known[name][1] : NaN); return num(valueAt(ask, { f: as('f', f), g: as('g', g) })) }],
    [/^What value of k makes f\(x\) = (.+) an (odd|even) function\?$/, ([f, w]) => { const hits = Array.from({ length: 61 }, (_, i) => i - 30).filter((k) => [1.3, 2.9].every((x) => close(valueAt(f, { x, k }), (w === 'odd' ? -1 : 1) * valueAt(f, { x: -x, k })))); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return num(hits[0]) }],
    [/^Which of these is the graph of an (odd|even) function\?$/, ([w], s) => theOne(choices(s), (o) => { const at = wave(o); return at.every((p) => at.some((q) => q.x === -p.x && q.y === (w === 'odd' ? -p.y : p.y))) })],
  ]),
  'ma.s12.05': reader([
    [/^If f\(x\) = (.+) and g\(x\) = (.+), what is \(f ([+−·]) g\)\((−?\d+)\)\?$/, ([f, g, o, x]) => num(both(rule(f), rule(g), o)(n(x)))],
    [/^Use the table\. What is \(f ([+−·]) g\)\((−?\d+)\)\?$/, ([o, x], s) => num(both(looked(s, 'f'), looked(s, 'g'), o)(n(x)))],
    [/^If f\(x\) = (.+) and g\(x\) = (.+), what is \(f ?([+−·]) ?g\)\(x\) in simplest form\?$/, ([f, g, o]) => same(both(rule(f), rule(g), o))],
    [/^The picture shows the graphs of f and g\. What is \(f ([+−·]) g\)\((−?\d+)\)\?$/, ([o, x], s) => { const ls = edges(s), as = (name: string): Fn => { const l = ls.find((e) => e.name === name)!; return (u) => l.a.y + ((l.b.y - l.a.y) / (l.b.x - l.a.x)) * (u - l.a.x) }; return num(both(as('f'), as('g'), o)(n(x))) }],
    [/^If f\(x\) = .+ and g\(x\) = (.+), what x-values? (?:isn’t|aren’t) in the domain of \(f\/g\)\(x\)\?( List every one\.)?$/, ([g, all]) => { const z = zerosOf(rule(g)); return all ? listOf(z) : z.length === 1 ? num(z[0]) : (() => { throw new Error('not one') })() }],
    [/ f\(x\) = (.+?) dollars from .+? g\(x\) = (.+?) dollars .+gives the profit\?$/, ([f, g]) => same((x) => rule(f)(x) - rule(g)(x))],
    [/^A tank had leaked (\d+) gallons before a hose went on\. After x more minutes, the hose has put in f\(x\) = (.+?) gallons, and in all the leak has let out g\(x\) = (.+?) gallons\. .+gives the water gained since the leak began\?$/, ([lost, f, g]) => { if (rule(g)(0) !== n(lost)) throw new Error('the leak starts somewhere else'); return same((x) => rule(f)(x) - rule(g)(x)) }],
  ]),
  'ma.s12.06': reader([
    [/^If f\(x\) = (.+) and g\(x\) = (.+), what is ([fg]\([fg]\(−?\d+\)\))\?$/, ([f, g, ask]) => num(valueAt(ask, { f: rule(f), g: rule(g) }))],
    [/^Use the table\. What is (.+)\?$/, ([ask], s) => num(valueAt(ask, { f: looked(s, 'f'), g: looked(s, 'g') }))],
    [/^If f\(x\) = (.+) and g\(x\) = (.+), what is f\(g\(x\)\) in simplest form\?$/, ([f, g]) => same((x) => rule(f)(rule(g)(x)))],
    [/^Which two functions make f\(g\(x\)\) = (.+)\?$/, ([whole], _, options) => one(options, (o) => { const [, f, g] = /^f\(x\) is (.+), and g\(x\) is (.+)$/.exec(tidy(plainText(o)))!; return [8.3, 9.1, 12.7].every((x) => close(rule(f)(rule(g)(x)), rule(whole)(x))) })],
    [/^If f\(x\) = (.+) and g\(x\) = (.+), for what x is f\(g\(x\)\) = (−?\d+)\?$/, ([f, g, y]) => { const hits = Array.from({ length: 401 }, (_, i) => i / 10 - 20).filter((x) => close(rule(f)(rule(g)(x)), n(y))); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return num(hits[0]) }],
    [/those are c\(x\) = (.+) and d\(x\) = (.+)\. An item costs \$(\d+), and the (sale|coupon) is taken first, then the (?:sale|coupon)\. What does it come to, in dollars\?$/, ([c, d, price, first]) => num(first === 'sale' ? rule(c)(rule(d)(n(price))) : rule(d)(rule(c)(n(price))))],
  ]),
  'ma.s12.07': reader([
    [/^f has an inverse, and f\((−?\d+)\) = (−?\d+)\. What is f\^\(−1\)\((−?\d+)\)\?$/, ([x, y, z]) => { if (y !== z) throw new Error('not known'); return num(n(x)) }],
    [/^f has an inverse, and f\^\(−1\)\((−?\d+)\) = (−?\d+)\. What is f\((−?\d+)\)\?$/, ([y, x, z]) => { if (x !== z) throw new Error('not known'); return num(n(y)) }],
    [/^The point \((−?\d+), (−?\d+)\) is on the graph of f\. What point must be on the graph of f\^\(−1\)\?$/, ([x, y]) => point(n(y), n(x))],
    [/^This is the graph of f\. What is f\^\(−1\)\((−?\d+)\)\?$/, ([y], s) => { const t = trails(s), hits = Array.from({ length: 101 }, (_, i) => i / 10 - 5).filter((x) => heights(t, x).some((v) => close(v, n(y)))); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return num(hits[0]) }],
    [/^If f\(x\) = (.+?)(?: for x ≥ 0)?, what expression in x gives f\^\(−1\)\(x\)(?: for x ≥ 0)?\?$/, ([f]) => (answer) => [10.3, 12.1, 17.7].every((x) => close(rule(answer)(rule(f)(x)), x))],
    [/^If f\(x\) = (.+), what is f\^\(−1\)\((−?\d+)\)\?$/, ([f, y]) => { const hits = Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => close(rule(f)(x), n(y))); if (hits.length !== 1) throw new Error(`${hits.length} fit`); return num(hits[0]) }],
    [/^Are f\(x\) = (.+) and g\(x\) = (.+) inverses of each other\?$/, ([f, g]) => [1.3, -4.1, 7].every((x) => close(rule(g)(rule(f)(x)), x) && close(rule(f)(rule(g)(x)), x))],
  ]),
  'ma.s12.08': reader([
    [/^What value of x is not in the domain of f\(x\) = .+\/\((.+)\)\?$/, ([g]) => { const z = zerosOf(rule(g)); if (z.length !== 1) throw new Error('not one'); return num(z[0]) }],
    [/^What values of x are not in the domain of f\(x\) = .+\/\((.+)\)\? List every one\.$/, ([g]) => listOf(zerosOf(rule(g)))],
    [/^What is the domain of f\(x\) = (.+)\? (?:Answer as an inequality, or say all real numbers|Write it in interval notation)\.$/, ([f]) => (answer) => SPREAD.every((x) => { try { rule(f)(x); return inSet(answer, x) } catch { return !inSet(answer, x) } })],
    [/^Write (.+) in interval notation\.$/, ([said]) => (answer) => { const but = /^all real numbers but (.+)$/.exec(said); return SPREAD.every((x) => inSet(answer, x) === (but ? !close(x, n(but[1])) : inSet(said, x))) }],
    [/^Which function has the domain (.+)\?$/, ([set], _s, options) => one(options, (o) => SPREAD.every((x) => { try { return Number.isFinite(rule(plainText(o))(x)) === inSet(set, x) } catch { return !inSet(set, x) } }))],
  ]),
  'ma.s12.09': reader([
    [/^This is the graph of a basic function\. What is y\?$/, (_, s, options) => one(options.map(bare), (o) => fits(rule(o.replace('y = ', '')), s)).replace(/.+/, (o) => options.find((x) => bare(x) === o)!)],
    [/^(.+)\. Which rule gives y\?$/, ([clue], _, options) => { const [, ok] = CLUE.find(([r]) => r.test(clue))!; if (PARENTS.filter((p) => ok(rule(p))).length !== 1) throw new Error(`"${clue}" fits more than one`); return one(options, (o) => ok(rule(bare(o).replace('y = ', '')))) }],
    [/^This is the graph of y = (.+), moved but not stretched\. What expression in x gives y\?$/, ([parent], s) => {
      const hits = REACH.flatMap((h) => REACH.map((k) => [h, k])).filter(([h, k]) => fits((x) => rule(parent)(x - h) + k, s))
      // Sideways and up are the same thing for nothing here but a slide the graph can't show.
      if (hits.length !== 1) throw new Error(`${hits.length} moves fit`)
      return same((x) => rule(parent)(x - hits[0][0]) + hits[0][1])
    }],
    [/^Which is the graph of y = (.+)\?$/, ([f], s) => theOne(choices(s), (w) => fits(rule(f), w))],
  ]),
}
