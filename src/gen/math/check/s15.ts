// Strand 15's independent checkers. Each lists the terms, as many as it takes,
// and adds or counts them; none uses a formula for a term or a sum. Test code only.

import { fadd, fcmp, fdiv, feq, fmul, frac, fsub, parse as f } from './terms.ts'
import { fromTwo, sum, term, terms, type Kind } from './terms.ts'
import { alike, number, of, real, worked } from './complex.ts'
import { LINES_1508 } from './s15-stories.ts'
import { reader } from './story.ts'
import { read, whole, type Checker } from './read.ts'

const k = Number
/** Whether an expression in a letter gives these values at 1, 2, 3 and so on. */
const gives = (letter: string, values: readonly ReturnType<typeof frac>[]) => (answer: string): boolean => {
  const body = answer.replace(/^.* = /, '')
  return values.every((v, i) => alike(worked(body, { [letter]: real(BigInt(i + 1)) }), of(v)))
}
/** A picture's points, as "1 square right of the origin and 3 squares up". */
const dots = (words: string): [number, number][] => [...words.matchAll(/(?:A|The) point is (?:(\d+) squares? right of the origin)(?:, level with it| and (\d+) squares? up)/g)].map((x) => [k(x[1]), k(x[2] ?? 0)])
const LIST = '(−?[\\d/]+(?:, −?[\\d/]+)+), …', N = '(−?[\\d/]+)'
const all = (s: string) => s.split(', ').map(f)
/** The terms of a sum as printed: "8 − 4 + 2". */
const printed = (s: string) => (s.startsWith('−') ? s : `+ ${s}`).replace(/ /g, '').match(/[+−][\d/]+/g)!.map((x) => f(x.replace('+', '')))
/** A rule for the next term, "2a(n − 1) + 3" or "a(n − 1) + 2a(n − 2)", used on the terms so far. */
const nextBy = (rule: string, so: readonly ReturnType<typeof frac>[]) => number(rule.replace('a(n − 1)', 'P').replace('a(n − 2)', 'Q'), { P: of(so.at(-1)!), ...(so.length > 1 ? { Q: of(so.at(-2)!) } : {}) })
const run = (first: readonly ReturnType<typeof frac>[], rule: string, n: number) => { const xs = [...first]; while (xs.length < n) xs.push(nextBy(rule, xs)); return xs }
/** How many terms it takes for the running total to be this. */
const until = (kind: Kind, start: string, goal: string) => { const xs = terms(kind, all(start), 400); let t = frac(0); for (let i = 0; i < xs.length; i++) { t = fadd(t, xs[i]); if (feq(t, f(goal))) return whole(i + 1) } throw new Error('never gets there') }
/** The number of terms from the first to the last printed one. */
const upTo = (kind: Kind, start: readonly ReturnType<typeof frac>[], last: string) => { const xs = terms(kind, start, 400), i = xs.findIndex((x) => feq(x, f(last))); if (i < 0) throw new Error('not a term'); return xs.slice(0, i + 1) }
const COUNTS = ['Five', 'Seven', 'Nine', 'Eleven', 'Thirteen', 'Fifteen'], PLACE = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'], at = (s: string) => (PLACE.includes(s) ? PLACE.indexOf(s) : Number.parseInt(s, 10))

const S1501: Checker = (p, words) => read(p, [
  [/^(.+) is arithmetic\. What is the (?:(\w+) )?missing number\?$/, (s, which) => { const xs = s.split(', '), a = f(xs[0]), z = f(xs.at(-1)!), i = which ? at(which) : 1; return term('+', fromTwo('+', [1, a], [xs.length, z]), i + 1) }],
  [/^The points show the first terms of an arithmetic sequence\. What is its common difference\?$/, () => { const d = dots(words); return whole(d[1][1] - d[0][1]) }],
  [/^The points show the first terms of an arithmetic sequence\. What is a\((\d+)\)\?$/, (n) => { const d = dots(words); if (d.some(([x], i) => x !== i + 1)) throw new Error('not the first terms'); return terms('+', d.map(([, y]) => whole(y)), k(n))[k(n) - 1] }],
  [new RegExp(`^In an arithmetic sequence, a\\((\\d+)\\) = ${N} and a\\((\\d+)\\) = ${N}\\. What is a\\((\\d+)\\)\\?$`), (i, x, j, y, n) => term('+', fromTwo('+', [k(i), f(x)], [k(j), f(y)]), k(n))],
  [new RegExp(`^${LIST} is arithmetic\\. For what n is a\\(n\\) = ${N}\\?$`), (s, x) => whole(upTo('+', all(s), x).length)],
  [new RegExp(`^Is ${N} a term of the arithmetic sequence ${LIST}\\?$`), (x, s) => terms('+', all(s), 400).some((y) => feq(y, f(x)))],
  [/^How many multiples of (\d+) are between (\d+) and (\d+)\?$/, (d, lo, hi) => { let c = 0; for (let x = k(lo) + 1; x < k(hi); x++) if (x % k(d) === 0) c++; return whole(c) }],
  [new RegExp(`^The sequences ${LIST} and ${LIST} are both arithmetic\\. For what n is a\\(n\\) the same in both\\?$`), (a, b) => { const x = terms('+', all(a), 400), y = terms('+', all(b), 400); return whole(x.findIndex((v, i) => feq(v, y[i])) + 1) }],
])
const S1502: Checker = (p) => read(p, [
  [new RegExp(`^${LIST} is geometric\\. What is the next term\\?$`), (s) => terms('×', all(s), all(s).length + 1).at(-1)!],
  [new RegExp(`^${LIST} is geometric\\. What is its common ratio, as a fraction in lowest terms\\?$`), (s) => fdiv(all(s)[2], all(s)[1])],
  [new RegExp(`^${LIST} is geometric\\. What expression in n gives a\\(n\\)\\?$`), (s) => gives('n', terms('×', all(s), 7))],
  [new RegExp(`^A geometric sequence starts at ${N} and has a common ratio of ${N}\\. What is its (\\w+) term\\?$`), (a, r, n) => terms('×', [f(a), fmul(f(a), f(r)), fmul(fmul(f(a), f(r)), f(r))], at(n))[at(n) - 1]],
  [new RegExp(`^In a geometric sequence, a\\((\\d+)\\) = ${N} and a\\((\\d+)\\) = ${N}\\. What is a\\(1\\)\\?$`), (i, x, j, y) => fromTwo('×', [k(i), f(x)], [k(j), f(y)])[0]],
  [new RegExp(`^In a geometric sequence, a\\(1\\) = ${N} and a\\(3\\) = ${N}\\. What could a\\(2\\) be\\? List every one\\.$`), (x, z) => (answer) => {
    const got = answer.split(', ').map(f), want: string[] = []
    for (let t = -900; t <= 900; t++) if (t && feq(fmul(frac(t), frac(t)), fmul(f(x), f(z)))) want.push(String(t))
    return got.length === want.length && want.every((t) => got.some((g) => feq(g, frac(Number(t)))))
  }],
  [new RegExp(`^A geometric sequence starts ${LIST} What is the first n with a\\(n\\) over (\\d+)\\?$`), (s, top) => whole(terms('×', all(s), 40).findIndex((x) => fcmp(x, f(top)) > 0) + 1)],
])
const S1503: Checker = (p) => read(p, [
  [/^What is (sum from .+)\?$/, (s) => number(s)],
  [/^How many numbers does sum from k = (\d+) to (\d+) of .+ add together\?$/, (a, b) => { let c = 0; for (let x = k(a); x <= k(b); x++) c++; return whole(c) }],
  [/^(−?[\d +−]+) \+ … \+ (\d+) is sum from k = 1 to (\d+) of \?\. What expression in k is missing\?$/, (s, last, n) => { const xs = terms('+', printed(s), k(n)); if (!feq(xs.at(-1)!, f(last))) throw new Error('the last number doesn’t fit'); return gives('k', xs) }],
  [/^(−?[\d +−]+) \+ … \+ (\d+) is sum from k = (\d+) to n of (.+)\. What is n\?$/, (s, last, lo, body) => {
    printed(s).forEach((x, i) => { if (!feq(number(body, { k: real(BigInt(k(lo) + i)) }), x)) throw new Error('the first numbers don’t fit') })
    for (let n = k(lo); n < 400; n++) if (feq(number(body, { k: real(BigInt(n)) }), f(last))) return whole(n)
    throw new Error('never gets there')
  }],
  [/^sum from k = (\d+) to (\d+) of (.+) is also sum from j = 1 to (\d+) of \?\. What expression in j is missing\?$/, (a, b, body, n) => { if (k(b) - k(a) + 1 !== k(n)) throw new Error('not as many numbers'); return gives('j', Array.from({ length: k(n) }, (_, i) => number(body, { k: real(BigInt(k(a) + i)) }))) }],
  [/^The numbers a\(1\) to a\((\d+)\) add to (\d+)\. What is sum from k = 1 to \1 of \((\d+)a\(k\) ([+−]) (\d+)\)\?$/, (n, t, a, sign, b) => {
    // Any numbers with that total will do: all but the first are made up.
    const xs = Array.from({ length: k(n) }, (_, i) => frac(i * i + 1)), rest = sum(xs.slice(1))
    xs[0] = fsub(f(t), rest)
    return sum(xs.map((x) => { const y = fmul(f(a), x); return sign === '+' ? fadd(y, f(b)) : fsub(y, f(b)) }))
  }],
  [/^Say that sum from k = 1 to (\d+) of a\(k\) is (\d+) and sum from k = 1 to (\d+) of a\(k\) is (\d+)\. What is sum from k = (\d+) to \1 of a\(k\)\?$/, (_, t, j, s, from) => { if (k(from) !== k(j) + 1) throw new Error('a gap'); return fsub(f(t), f(s)) }],
])
const S1504: Checker = (p) => read(p, [
  [/^What is (−?[\d +−]+) \+ … \+ (\d+)(?:, where every step is the same)?\?$/, (s, last) => sum(upTo('+', printed(s), last))],
  [new RegExp(`^An arithmetic sequence has (\\d+) terms\\. The first is ${N} and the last is ${N}\\. What do they all add to\\?$`), (n, a, z) => { const two = fromTwo('+', [1, f(a)], [k(n), f(z)]); return sum(Array.from({ length: k(n) }, (_, i) => term('+', two, i + 1))) }],
  [/^What is (sum from .+)\?$/, (s) => number(s)],
  [new RegExp(`^The first (\\d+) terms of an arithmetic sequence add to (\\d+)\\. The first term is ${N}\\. What is the (\\w+) term\\?$`), (n, s, a, m) => {
    // Try every step until the total is right.
    for (let d = -40; d <= 40; d++) { const xs = terms('+', [f(a), fadd(f(a), frac(d)), fadd(f(a), frac(2 * d))], k(n)); if (feq(sum(xs), f(s))) return xs[at(m) - 1] }
    throw new Error('no step fits')
  }],
  [new RegExp(`^An arithmetic sequence starts ${LIST} and its first n terms add to (\\d+)\\. What is n\\?$`), (s, t) => until('+', s, t)],
  [/^(\w+) numbers in an arithmetic sequence add to (\d+)\. What is the middle one\?$/, (n, s) => {
    const c = COUNTS.indexOf(n) * 2 + 5
    // Whatever the step is, the middle one has to come out the same.
    const mids = [1, 3].map((d) => { const xs = Array.from({ length: c }, (_, i) => frac(d * i)), a = fdiv(fsub(f(s), sum(xs)), frac(c)); return fadd(a, xs[(c - 1) / 2]) })
    if (!feq(mids[0], mids[1])) throw new Error('it depends on the step')
    return mids[0]
  }],
  [/^(\w+) numbers in an arithmetic sequence add to (\d+)\. They go up by (\d+) each time\. What is the (smallest|largest) one\?$/, (n, s, d, which) => { const c = COUNTS.indexOf(n) * 2 + 5, xs = Array.from({ length: c }, (_, i) => frac(k(d) * i)), a = fdiv(fsub(f(s), sum(xs)), frac(c)); return which === 'smallest' ? a : fadd(a, xs.at(-1)!) }],
])
const S1505: Checker = (p) => read(p, [
  [/^Say that S = ([\d +]+)\. What is (\d+)S − S\?$/, (s, r) => { const t = sum(printed(s)); return fsub(fmul(f(r), t), t) }],
  [/^What is ([\d +]+) \+ … \+ (\d+), a geometric series\?$/, (s, last) => sum(upTo('×', printed(s), last))],
  [new RegExp(`^What do the first (\\d+) terms of (?:the geometric sequence )?${LIST} add to(?:, as a fraction in lowest terms)?\\?$`), (n, s) => sum(terms('×', all(s), k(n)))],
  [/^What is (sum from .+)\?$/, (s) => number(s)],
  [new RegExp(`^A geometric sequence starts ${LIST} and its first n terms add to (\\d+)\\. What is n\\?$`), (s, t) => until('×', s, t)],
])
/** A sum that never ends: added up until what's left can't be seen. */
const endless = (xs: readonly ReturnType<typeof frac>[]) => {
  const a = of(xs[0]), r = worked('P/Q', { P: of(xs[1]), Q: of(xs[0]) })
  if (!feq(fdiv(xs[2], xs[1]), fdiv(xs[1], xs[0]))) throw new Error('not geometric')
  return number('sum from k = 0 to infinity of A(R)^k', { A: a, R: r }, 9999n)
}
const S1506: Checker = (p) => read(p, [
  [/^The geometric series ([−\d][\d/ +−]*) [+−] … never ends\. What does it add to\?$/, (s) => endless(printed(s))],
  [/^A geometric series goes ([−\d][\d/ +−]*) [+−] … forever\. Does it settle on one number\?$/, (s) => { const xs = printed(s), far = terms('×', xs, 60).at(-1)!; return fcmp(fmul(far, far), frac(1, 100)) < 0 }],
  [/^What does ([−\d][\d/ +−]*) [+−] …, a geometric series, add to\? Answer as a fraction in lowest terms\.$/, (s) => endless(printed(s))],
  [/^0\.(\d+)… is 0\.(\d+) \+ 0\.(\d+) \+ …, a geometric series\. What is it as a fraction in lowest terms\?$/, (long, a, b) => {
    // Long division: the fraction whose digits come out as printed.
    const n = a.length, bottom = n === 1 ? 9 : 99, top = k(a)
    let left = top, digits = ''
    while (digits.length < long.length) { left *= 10; digits += Math.floor(left / bottom); left %= bottom }
    if (digits !== long || b !== '0'.repeat(n) + a) throw new Error('not that decimal')
    return frac(top, bottom)
  }],
  [/^What is (sum from k = 1 to infinity of .+)\?$/, (s) => number(s)],
  [new RegExp(`^A geometric series that never ends adds to (\\d+), and its first term is (\\d+)\\. What is its common ratio, as a fraction in lowest terms\\?$`), (s, a) => {
    for (let q = 2; q <= 9; q++) for (let t = 1 - q; t < q; t++) if (t && feq(fmul(f(s), fsub(frac(1), frac(t, q))), f(a))) return frac(t, q)
    throw new Error('no ratio fits')
  }],
  [/^The geometric series ([\d/ +]+) \+ … adds to (\d+) in the end\. How much is still missing after the first (\d+) terms, as a fraction in lowest terms\?$/, (s, t, n) => { const xs = printed(s); if (!feq(endless(xs), f(t))) throw new Error('not that sum'); return fsub(f(t), sum(terms('×', xs, k(n)))) }],
  [/^A ball is dropped from (\d+) feet\. Each bounce takes it back up to ([\d/]+) of the height it fell from\. Say it bounces forever\. How many feet does it travel in all\?$/, (h, r) => { const down = [f(h), fmul(f(h), f(r)), fmul(fmul(f(h), f(r)), f(r))]; return fadd(endless(down), endless(down.map((x) => fmul(x, f(r))))) }],
])
const S1507: Checker = (p, _, choices) => read(p, [
  [new RegExp(`^a\\(1\\) = ${N} and a\\(n\\) = (.+)\\. What is a\\((\\d+)\\)\\?$`), (a, rule, n) => run([f(a)], rule, k(n))[k(n) - 1]],
  [new RegExp(`^A sequence goes ${LIST} Which rule fits it\\?$`), (s) => { const xs = all(s), fit = choices!.filter((c) => feq(run([xs[0]], c.replace('a(n) = ', ''), xs.length).reduce((bad, x, i) => fadd(bad, feq(x, xs[i]) ? frac(0) : frac(1)), frac(0)), frac(0))); if (fit.length !== 1) throw new Error(`${fit.length} rules fit`); return fit[0] }],
  [new RegExp(`^a\\(1\\) = ${N} and a\\(n\\) = (.+)\\. What expression in n gives a\\(n\\) directly\\?$`), (a, rule) => gives('n', run([f(a)], rule, 7))],
  [new RegExp(`^a\\(1\\) = ${N}, a\\(2\\) = ${N} and a\\(n\\) = (.+)\\. What is a\\((\\d+)\\)\\?$`), (a, b, rule, n) => run([f(a), f(b)], rule, k(n))[k(n) - 1]],
  [/^A sequence has the rule a\(n\) = (.+)\. What could it start at so that every term is the same\?$/, (rule) => { for (let x = -60; x <= 60; x++) if (feq(nextBy(rule, [frac(x)]), frac(x))) return whole(x); throw new Error('nothing stays') }],
  [new RegExp(`^a\\(n\\) = (.+) and a\\((\\d+)\\) = ${N}\\. What is a\\(1\\)\\?$`), (rule, n, z) => { const fit = Array.from({ length: 61 }, (_, i) => frac(i - 30)).filter((a) => feq(run([a], rule, k(n)).at(-1)!, f(z))); if (fit.length !== 1) throw new Error(`${fit.length} starts fit`); return fit[0] }],
  [/^The sequence (.+) follows the rule a\(n\) = pa\(n − 1\) \+ q\. What is ([pq])\?$/, (s, which) => { const xs = all(s); for (let P = -9; P <= 9; P++) { const Q = fsub(xs[1], fmul(frac(P), xs[0])); if (xs.slice(1).every((x, i) => feq(x, fadd(fmul(frac(P), xs[i]), Q)))) return which === 'p' ? frac(P) : Q } throw new Error('no rule fits') }],
])
export const CHECK_S15: Readonly<Record<string, Checker>> = { 'ma.s15.01': S1501, 'ma.s15.02': S1502, 'ma.s15.03': S1503, 'ma.s15.04': S1504, 'ma.s15.05': S1505, 'ma.s15.06': S1506, 'ma.s15.07': S1507, 'ma.s15.08': reader(LINES_1508).check }

