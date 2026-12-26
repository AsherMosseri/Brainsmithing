// The checkers for strand 16's matrices. A product is never multiplied out the
// way the makers do it: each side is tried on columns of numbers, one matrix at
// a time from the right, and both have to do the same to every one. A
// determinant is added up over every order of the columns. Test code only.

import { fadd, fdiv, feq, fmul, fneg, frac, type Frac } from '../../frac.ts'
import { read, whole, type Checker } from './read.ts'
import { parse } from './terms.ts'

type M = readonly (readonly Frac[])[]
type Env = Readonly<Record<string, M>>
const ZERO = frac(0), ONE = frac(1)
const sum = (xs: readonly Frac[]) => xs.reduce(fadd, ZERO)
/** "[1, −2; 3/2, x]", with a value for x. */
const box = (s: string, x: Frac = ZERO): M => holes(s).map((r) => r.map((y) => (y.plus ? fadd(x, y.plus) : y.is)))
type Hole = { is: Frac; plus?: undefined } | { plus: Frac }
let kept: [string, readonly (readonly Hole[])[]] = ['', []]
/** The same, still with its x, or x and a number. The last one read is kept, since hundreds of numbers are tried in it. */
function holes(s: string): readonly (readonly Hole[])[] {
  if (kept[0] === s) return kept[1]
  const put = (t: string): Hole => { const y = /^x(?: \+ (\d+))?$/.exec(t); return y ? { plus: parse(y[1] ?? '0') } : { is: parse(t) } }
  if (!/^\[.*\]$/.test(s)) throw new Error(`"${s}" isn't a matrix`)
  const rows = s.slice(1, -1).split('; ').map((r) => r.split(', ').map(put))
  if (rows.some((r) => r.length !== rows[0].length)) throw new Error('rows of different lengths')
  kept = [s, rows]
  return rows
}
const apply = (a: M, v: readonly Frac[]): Frac[] => a.map((r) => { if (r.length !== v.length) throw new Error('that doesn’t fit'); return sum(r.map((x, i) => fmul(x, v[i]))) })
/** An expression's terms: the number in front of each, and its matrices, by letter or as printed. The last one is kept, since the same one is tried on hundreds of numbers. */
interface Term { k: Frac; parts: readonly (string | M)[] }
let last: [string, readonly Term[]] = ['', []]
function termsOf(expr: string): readonly Term[] {
  if (last[0] === expr) return last[1]
  const terms = (/^−/.test(expr) ? expr : `+ ${expr}`).replace(/^−/, '− ').split(/ (?=[+−] )/).map((t): Term => {
    const x = /^([+−]) (\d*)((?:[A-Z]²?|\[[^\]]*\])+)$/.exec(t)
    if (!x) throw new Error(`can't read "${t}"`)
    const k = parse(x[2] || '1')
    return { k: x[1] === '−' ? fneg(k) : k, parts: x[3].match(/[A-Z]²?|\[[^\]]*\]/g)!.flatMap((p): (string | M)[] => (p.startsWith('[') ? [box(p)] : p.endsWith('²') ? [p[0], p[0]] : [p])) }
  })
  last = [expr, terms]
  return terms
}
/** What an expression like "2A − 3B", "AB − BA", "A²" or "3[1, 2; 3, 4]" does to a column. */
function act(expr: string, env: Env, v: readonly Frac[]): Frac[] {
  return termsOf(expr).map(({ k, parts }) => parts.reduceRight<readonly Frac[]>((w, p) => apply(typeof p === 'string' ? env[p] : p, w), v).map((y) => fmul(k, y))).reduce((a, b) => { if (a.length !== b.length) throw new Error('two shapes added'); return a.map((y, i) => fadd(y, b[i])) })
}
const alike = (a: readonly Frac[], b: readonly Frac[]) => a.length === b.length && a.every((x, i) => feq(x, b[i]))
/** Columns with a 1 in one place each, and one with awkward numbers. */
const tries = (n: number): readonly Frac[][] => (COLUMNS[n] ??= [...Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO))), Array.from({ length: n }, (_, j) => frac(7 * j + 3, 2 * j + 5))])
const COLUMNS: Record<number, readonly Frac[][]> = {}
/** Whether two expressions do the same to every column this long. */
const matches = (l: string, r: string, env: Env, n: number) => tries(n).every((v) => alike(act(l, env, v), act(r, env, v)))
/** Whether a typed matrix does what an expression does. */
const does = (expr: string, env: Env, n: number) => (answer: string): boolean => { const a = box(answer); return a[0].length === n && tries(n).every((v) => alike(apply(a, v), act(expr, env, v))) }
/** One number of a product or a sum: what a column with a single 1 comes to. */
const placeOf = (expr: string, env: Env, i: string, j: string, n: number) => act(expr, env, tries(n)[Number(j) - 1])[Number(i) - 1]
/** Every order of 0 to n − 1, with whether it takes an even number of swaps. */
function orders(n: number): [number[], boolean][] {
  if (n === 1) return [[[0], true]]
  return orders(n - 1).flatMap(([o, even]) => Array.from({ length: n }, (_, i): [number[], boolean] => [[...o.slice(0, i), n - 1, ...o.slice(i)], (n - 1 - i) % 2 === 0 ? even : !even]))
}
const det = (a: M): Frac => sum(orders(a.length).map(([o, even]) => { const p = o.reduce((x, c, r) => fmul(x, a[r][c]), ONE); return even ? p : fneg(p) }))
/** The whole number x that makes something true; there has to be exactly one, or as many as asked. */
const find = (ok: (x: Frac) => boolean, most = 400): Frac[] => Array.from({ length: 2 * most + 1 }, (_, i) => frac(i - most)).filter(ok)
const only = (xs: readonly Frac[]): Frac => { if (xs.length !== 1) throw new Error(`${xs.length} numbers fit`); return xs[0] }
const BOX = '(\\[[^\\]]*\\])', N = '(−?\\d+)', pair = (s: string) => s.replace(/^\(|\)$/g, '').split(', ').map(parse)
/** The area of a shape from its corners. */
const area = (ps: readonly (readonly Frac[])[]): Frac => { const twice = sum(ps.map((p, i) => { const q = ps[(i + 1) % ps.length]; return fadd(fmul(p[0], q[1]), fneg(fmul(p[1], q[0]))) })), a = fdiv(twice, frac(2)); return a.p < 0n ? fneg(a) : a }

const S1606: Checker = (p) => read(p, [
  [new RegExp(`^A = ${BOX} and B = ${BOX}\\. What matrix is (.+)\\?$`), (a, b, e) => does(e, { A: box(a), B: box(b) }, box(a)[0].length)],
  [new RegExp(`^What matrix is (−?\\d+)${BOX}\\?$`), (k, a) => does(`${k}A`, { A: box(a) }, box(a)[0].length)],
  [new RegExp(`^Say that A = ${BOX} and B = ${BOX}\\. In row (\\d), column (\\d), (.+) has ${N}\\. What is x\\?$`), (a, b, i, j, e, c) => { const B = box(b), want = parse(c); return only(find((x) => feq(placeOf(e, { A: box(a, x), B }, i, j, 2), want))) }],
  [new RegExp(`^A = ${BOX} and B = ${BOX}\\. What matrix X makes (.+) = B true\\?$`), (a, b, e) => (answer) => matches(e, 'B', { A: box(a), B: box(b), X: box(answer) }, 2)],
  [new RegExp(`^Rows are two \\w+, and columns are (\\w+) and (\\w+)\\. S = ${BOX} is how many each has now\\. D = ${BOX} is how many each (gives away|gets) in a week\\. How many (\\w+) will the (first|second) one have after (\\d) weeks\\?$`), (one, two, s, d, how, what, which, k) => {
    if (what !== one && what !== two) throw new Error('no such column')
    let v = box(s)[which === 'first' ? 0 : 1][what === one ? 0 : 1]
    for (let w = 0; w < Number(k); w++) { const x = box(d)[which === 'first' ? 0 : 1][what === one ? 0 : 1]; v = fadd(v, how === 'gets' ? x : fneg(x)) }
    return v
  }],
])
const S1607: Checker = (p) => read(p, [
  [new RegExp(`^A = ${BOX} and B = ${BOX}\\. What number is in row (\\d), column (\\d) of (AB)\\?$`), (a, b, i, j, e) => placeOf(e, { A: box(a), B: box(b) }, i, j, 2)],
  [new RegExp(`^${BOX}${BOX} has one number in it\\. What is it\\?$`), (a, b) => act('AB', { A: box(a), B: box(b) }, [ONE])[0]],
  [new RegExp(`^A = ${BOX} and B = ${BOX}\\. What matrix is (.+)\\?$`), (a, b, e) => does(e, { A: box(a), B: box(b) }, box(b)[0].length)],
  [new RegExp(`^A = ${BOX}\\. What matrix is (A²), which is A times A\\?$`), (a, e) => does(e, { A: box(a) }, 2)],
  [/^The matrix A has (\d) rows? and (\d) columns, and B has (\d) rows and (\d) columns?\. How many numbers are in AB\?$/, (r, c, r2, c2) => {
    // Two matrices of ones, and count what comes out for each column.
    const ones = (n: string, m: string): M => Array.from({ length: Number(n) }, () => Array.from({ length: Number(m) }, () => ONE)), all = tries(Number(c2)).slice(0, Number(c2)).map((v) => act('AB', { A: ones(r, c), B: ones(r2, c2) }, v).length)
    return whole(all.reduce((x, y) => x + y, 0))
  }],
  [/^The matrix A has (\d) columns, and B has (\d) columns?\. The product AB can be worked out\. How many rows does B have\?$/, (c, c2) => {
    const fits = [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => { const ones = (h: number, w: number): M => Array.from({ length: h }, () => Array.from({ length: w }, () => ONE)); try { act('AB', { A: ones(2, Number(c)), B: ones(n, Number(c2)) }, tries(Number(c2))[0]); return true } catch { return false } })
    if (fits.length !== 1) throw new Error('more than one shape fits')
    return whole(fits[0])
  }],
  [new RegExp(`^Say that A = ${BOX} and B = ${BOX}\\. In row (\\d), column (\\d), AB has ${N}\\. What is x\\?$`), (a, b, i, j, c) => only(find((x) => feq(placeOf('AB', { A: box(a, x), B: box(b) }, i, j, 2), parse(c)), 60))],
])
/** Matrices with a given determinant, not all the same: a row added to another changes nothing. */
const madeWith = (d: Frac, n: number): M => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === 0 && j === 0 ? d : i === j ? ONE : i < j ? frac(2 * j + i) : ZERO))).map((r, i, all) => (i ? r.map((x, j) => fadd(x, fmul(frac(3), all[0][j]))) : r))
const S1608: Checker = (p) => read(p, [
  [new RegExp(`^What is the determinant of ${BOX}\\?$`), (a) => det(box(a))],
  [/^Two sides of a parallelogram start at \(0, 0\)\. One ends at (\(.+?\)) and the other at (\(.+?\))\. What is its area\?$/, (a, b) => { const [u, v] = [pair(a), pair(b)]; return area([[ZERO, ZERO], u, u.map((x, i) => fadd(x, v[i])), v]) }],
  [new RegExp(`^The number x is missing\\. The determinant of ${BOX} is ${N}\\. What is x\\?$`), (a, d) => only(find((x) => feq(det(box(a, x)), parse(d))))],
  [new RegExp(`^For what values of x is the determinant of ${BOX} 0\\? List every one\\.$`), (a) => (answer) => { const want = find((x) => det(box(a, x)).p === 0n), got = answer.split(', ').map(parse); return got.length === want.length && want.every((x) => got.some((y) => feq(x, y))) }],
  [new RegExp(`^The matrix A has (\\d) rows and \\1 columns, and its determinant is ${N}\\. What is the determinant of (\\d)A\\?$`), (n, d, k) => det(madeWith(parse(d), Number(n)).map((r) => r.map((x) => fmul(x, parse(k)))))],
  [new RegExp(`^The determinant of A is ${N}, and the determinant of B is ${N}\\. They are the same shape\\. What is the determinant of AB\\?$`), (d, e) => {
    const both = [2, 3].map((n) => { const env = { A: madeWith(parse(d), n), B: madeWith(parse(e), n) }, cols = tries(n).slice(0, n).map((v) => act('AB', env, v)); return det(cols[0].map((_, i) => cols.map((c) => c[i]))) })
    if (!feq(both[0], both[1])) throw new Error('it depends on the shape')
    return both[0]
  }],
  [new RegExp(`^The determinant of A is ${N}\\. Its two rows are swapped, top for bottom\\. What is the determinant now\\?$`), (d) => det([...madeWith(parse(d), 2)].reverse())],
  [new RegExp(`^The matrix A has (\\d) rows and \\1 columns, and its determinant is ${N}\\. Only its first row is multiplied by (\\d)\\. What is the determinant now\\?$`), (n, d, k) => det(madeWith(parse(d), Number(n)).map((r, i) => (i ? r : r.map((x) => fmul(x, parse(k))))))],
])
const undoes = (a: M, b: M) => tries(2).every((v) => alike(apply(a, apply(b, v)), v) && alike(apply(b, apply(a, v)), v))
const S1609: Checker = (p) => read(p, [
  [new RegExp(`^What matrix is the inverse of ${BOX}\\?$`), (a) => (answer) => undoes(box(a), box(answer))],
  [new RegExp(`^Is ${BOX} the inverse of ${BOX}\\?$`), (b, a) => undoes(box(a), box(b))],
  [new RegExp(`^${BOX}\\[x; y\\] = ${BOX}\\. What are x and y\\? Answer as \\(x, y\\)\\.$`), (a, b) => (answer) => det(box(a)).p !== 0n && alike(apply(box(a), pair(answer)), box(b).map((r) => r[0]))],
  [new RegExp(`^A = ${BOX} and B = ${BOX}\\. What matrix X makes (AX|XA) = B true\\?$`), (a, b, e) => (answer) => det(box(a)).p !== 0n && matches(e, 'B', { A: box(a), B: box(b), X: box(answer) }, 2)],
  [new RegExp(`^${BOX} has no inverse\\. What is x\\?$`), (a) => only(find((x) => det(box(a, x)).p === 0n))],
])
/** Each move by what it does to a point, in words. */
const MOVES: readonly [RegExp, (x: Frac, y: Frac) => [Frac, Frac]][] = [
  [/quarter turn counterclockwise/i, (x, y) => [fneg(y), x]], [/quarter turn clockwise/i, (x, y) => [y, fneg(x)]], [/half turn/i, (x, y) => [fneg(x), fneg(y)]],
  [/over the x-axis/, (x, y) => [x, fneg(y)]], [/over the y-axis/, (x, y) => [fneg(x), y]], [/over the line y = x/, (x, y) => [y, x]],
  [/twice (?:the size|as far) from the origin/, (x, y) => [fadd(x, x), fadd(y, y)]], [/twice as wide/, (x, y) => [fadd(x, x), y]], [/twice as tall/, (x, y) => [x, fadd(y, y)]],
]
const move = (s: string, v: readonly Frac[]): Frac[] => { const fit = MOVES.filter(([re]) => re.test(s)); if (fit.length !== 1) throw new Error(`${fit.length} moves in "${s}"`); return fit[0][1](v[0], v[1]) }
/** A triangle's corners from a picture's words. */
const corners = (words: string, name: string): Frac[][] => {
  const all = new RegExp(`Triangle ${name}[^:]*: ([^.]+)\\.`).exec(words)![1].split('; ')
  return all.map((s, i) => { if (!s.startsWith(`${name[i]}, `)) throw new Error(`no ${name[i]}`); const x = /(\d+) (right|left)/.exec(s), y = /(\d+) (up|down)/.exec(s); return [frac(x ? Number(x[1]) * (x[2] === 'left' ? -1 : 1) : 0), frac(y ? Number(y[1]) * (y[2] === 'down' ? -1 : 1) : 0)] })
}
const S1610: Checker = (p, words, choices) => read(p, [
  [new RegExp(`^Where does ${BOX} take the point (\\(.+\\))\\? Answer as \\(x, y\\)\\.$`), (a, v) => (answer) => alike(act('A', { A: box(a) }, pair(v)), pair(answer))],
  [/^A matrix takes \(1, 0\) to (\(.+?\)) and \(0, 1\) to (\(.+?\))\. What matrix is it\?$/, (u, v) => (answer) => alike(apply(box(answer), [ONE, ZERO]), pair(u)) && alike(apply(box(answer), [ZERO, ONE]), pair(v))],
  [/^A matrix takes ABC to DEF, A to D and B to E\. What matrix is it\?$/, () => (answer) => { const from = corners(words, 'ABC'), to = corners(words, 'DEF'); return area(from).p !== 0n && from.every((v, i) => alike(apply(box(answer), v), to[i])) }],
  [/^Every point is (.+)\. Then every point is (.+?)\. (?:Turns are about the origin\. )?What one matrix does both\?$/, (s, t) => (answer) => tries(2).every((v) => alike(apply(box(answer), v), move(t, move(s, v))))],
  [new RegExp(`^What does ${BOX} do to every point\\?$`), (a) => { const fit = choices!.filter((c) => tries(2).every((v) => alike(apply(box(a), v), move(c, v)))); if (fit.length !== 1) throw new Error(`${fit.length} choices fit`); return fit[0] }],
  [new RegExp(`^A shape has an area of (\\d+)\\. The matrix ${BOX} moves every point of it\\. What is the area of the new shape\\?$`), (s, a) => area([[ZERO, ZERO], [parse(s), ZERO], [parse(s), ONE], [ZERO, ONE]].map((v) => apply(box(a), v)))],
  [new RegExp(`^The matrix ${BOX} takes a shape to one with area (\\d+)\\. What was the area of the shape it started from\\?$`), (a, s) => only(find((x) => x.p > 0n && feq(area([[ZERO, ZERO], [x, ZERO], [x, ONE], [ZERO, ONE]].map((v) => apply(box(a), v))), parse(s))))],
  [new RegExp(`^The matrix ${BOX} takes a point to (\\(.+?\\))\\. Where was the point before, as \\(x, y\\)\\?$`), (a, v) => (answer) => det(box(a)).p !== 0n && alike(apply(box(a), pair(answer)), pair(v))],
])
export const CHECK_MATRICES: Readonly<Record<string, Checker>> = { 'ma.s16.06': S1606, 'ma.s16.07': S1607, 'ma.s16.08': S1608, 'ma.s16.09': S1609, 'ma.s16.10': S1610 }
