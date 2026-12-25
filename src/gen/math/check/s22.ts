// Independent answers for strand 22: the numbers are read from the prompt or
// the chart's words, and worked out by counting and by trying values.

import { all, fadd, fcmp, fdiv, feq, find, fmul, frac, fsub, has, total, type Frac } from './see.ts'
import { calc, read, whole, type Checker } from './read.ts'

const no = (): never => { throw new Error('not this skill’s question') }
const data = (s: string): Frac[] => s.split(/, | and /).map(calc)
const mean = (xs: readonly Frac[]): Frac => fdiv(total(xs), whole(xs.length))
const away = (a: Frac, b: Frac): Frac => (fcmp(a, b) < 0 ? fsub(b, a) : fsub(a, b))
const count = (xs: readonly Frac[], ok: (x: Frac) => boolean): Frac => whole(xs.filter(ok).length)
/** The middle: strike out the least and the greatest until one or two are left. */
function median(xs: readonly Frac[]): Frac {
  const left = [...xs]
  while (left.length > 2) for (const far of [-1, 1]) left.splice(left.reduce((best, x, i) => (fcmp(x, left[best]) * far > 0 ? i : best), 0), 1)
  return mean(left)
}
/** The middles of what's under and over the median; every list here has different numbers. */
function quartiles(xs: readonly Frac[]): [Frac, Frac] {
  const m = median(xs)
  return [median(xs.filter((x) => fcmp(x, m) < 0)), median(xs.filter((x) => fcmp(x, m) > 0))]
}
const LIMIT = frac(3, 2)

/** Heights on a chart, by the name or range under each: "3 spaces", "4 and a half spaces", "half a space". */
function heights(s: string): { name: string; v: Frac }[] {
  const step = calc(find(s, /lines across it are (\d+) apart/)[0])
  return find(s, /(?:bars|points)(?: reach| are) up: (.+)\.$/)[0].split('; ').map((x) => {
    const [name, h] = x.split(', '), k = /^(\d+)/.exec(h)?.[1] ?? '0'
    return { name, v: fmul(step, fadd(calc(k), /half/.test(h) ? frac(1, 2) : frac(0))) }
  })
}
const at = (hs: { name: string; v: Frac }[], name: string): Frac => hs.find((h) => h.name === name)?.v ?? no()
/** Every dot of a dot plot, as the number under it. */
const dots = (s: string): Frac[] => (has(s, /^A dot plot/) ? all(s, /(\d+) has (\d+|none)/).flatMap(([v, k]) => Array.from({ length: k === 'none' ? 0 : Number(k) }, () => calc(v))) : no())

/** The five places on a box plot: "2 ticks past 20" or "on 20". */
function five(s: string): Frac[] {
  const labels = data(find(s, /The scale has (.+?) on it/)[0]), tick = fdiv(fsub(labels[1], labels[0]), calc(find(s, /with (\d+) equal spaces/)[0]))
  const place = (x: string): Frac => { const m = /^(?:(\d+) ticks? past|on) (\d+)$/.exec(x) ?? no(); return fadd(calc(m[2]), fmul(tick, calc(m[1] ?? '0'))) }
  const [min, q1, q3, mid, max] = find(s, /left whisker ends (.+?)\. The box starts (.+?) and ends (.+?), with a line inside it (.+?)\. The right whisker ends (.+?)\.$/)
  return [min, q1, mid, q3, max].map(place)
}
const FIVE = ['the least value', 'the lower quartile', 'the median', 'the upper quartile', 'the greatest value']

export const CHECK_S22: Record<string, Checker> = {
  'ma.s22.01': (p, s) => read(p, [
    [/^How many more .+ on (\w{3}) than on (\w{3})\?$/, (a, b) => fsub(at(heights(s), a), at(heights(s), b))],
    [/^How many .+ were .+ on (\w{3})\?$/, (d) => at(heights(s), d)],
    [/^How many .+ in all, over the five days\?$/, () => total(heights(s).map((h) => h.v))],
    [/^How many .+ (\d+) or more .+\?$/, (k) => count(dots(s), (x) => fcmp(x, calc(k)) >= 0)],
    [/^How many .+ fewer than (\d+) .+\?$/, (k) => count(dots(s), (x) => fcmp(x, calc(k)) < 0)],
    [/^How many .+ in all\?$/, () => total(dots(s))],
  ]),
  'ma.s22.02': (p) => read(p, [
    [/^What is the mean of (.+)\?$/, (xs) => mean(data(xs))],
    [/^What is the median of (.+)\?$/, (xs) => median(data(xs))],
    [/^What is the mode of (.+)\?$/, (xs) => { const all = data(xs), most = all.filter((x) => all.filter((y) => feq(x, y)).length > 1); return most.length === 2 ? most[0] : no() }],
    [/^What is the range of (.+)\?$/, (xs) => { const all = data(xs); return all.flatMap((a) => all.map((b) => fsub(a, b))).reduce((a, b) => (fcmp(a, b) > 0 ? a : b)) }],
    [/^The mean of (.+) and one more number is (\d+)\. What is the other number\?$/, (xs, m) => { for (let x = 0; x < 500; x++) if (feq(mean([...data(xs), whole(x)]), calc(m))) return whole(x); return no() }],
  ]),
  'ma.s22.03': (p, s) => {
    if (!has(s, /^A histogram/)) no()
    const bars = heights(s).map(({ name, v }) => { const [lo, hi] = name.split(' to ').map(calc); return { lo, hi, v } }), everyone = total(bars.map((b) => b.v))
    const side = (words: string): Frac => { const [, more, less] = /^(?:(\d+) or more|less than (\d+))$/.exec(words) ?? no(); return total(bars.filter((b) => (more ? fcmp(b.lo, calc(more)) >= 0 : fcmp(b.hi, calc(less)) <= 0)).map((b) => b.v)) }
    return read(p, [
      [/^How many [a-z]+ are in the bar from (\d+) to (\d+)\?$/, (a, b) => bars.find((x) => feq(x.lo, calc(a)) && feq(x.hi, calc(b)))?.v ?? no()],
      [/^How many [a-z]+ are at (.+)\?$/, side],
      [/^What percent of the [a-z]+ are at (.+)\?$/, (w) => fmul(frac(100), fdiv(side(w), everyone))],
    ])
  },
  'ma.s22.04': (p, s) => read(p, [
    [/^What is the (upper|lower) quartile of (.+)\?$/, (w, xs) => quartiles(data(xs))[w === 'upper' ? 1 : 0]],
    [/^What is the (interquartile )?range\?$/, (inner) => { const v = five(s); return inner ? fsub(v[3], v[1]) : fsub(v[4], v[0]) }],
    [/^What is (the [a-z ]+)\?$/, (w) => five(s)[FIVE.indexOf(w)] ?? no()],
  ]),
  'ma.s22.05': (p) => read(p, [
    [/^The quartiles are (\d+) and (\d+)\. What is 1\.5 times the interquartile range\?$/, (a, b) => fmul(LIMIT, fsub(calc(b), calc(a)))],
    // Five halves of the upper quartile less three halves of the lower one, and the other way around.
    [/^The quartiles are (\d+) and (\d+)\. (Above|Below) what number is a value an outlier\?$/, (a, b, w) => { const [x, y] = w === 'Above' ? [calc(b), calc(a)] : [calc(a), calc(b)]; return fsub(fmul(frac(5, 2), x), fmul(LIMIT, y)) }],
    [/^How many outliers are in (.+)\?$/, (list) => { const xs = data(list), [a, b] = quartiles(xs), far = fmul(LIMIT, fsub(b, a)); return count(xs, (x) => fcmp(fsub(a, x), far) > 0 || fcmp(fsub(x, b), far) > 0) }],
  ]),
  'ma.s22.06': (p) => {
    const spread = (list: string): Frac => { const xs = data(list), m = mean(xs); return mean(xs.map((x) => away(x, m))) }
    return read(p, [
      [/^The mean of (.+) is (\d+)\. What is their average distance from it\?$/, (xs, m) => (feq(mean(data(xs)), calc(m)) ? spread(xs) : no())],
      [/^What is the mean absolute deviation of (.+)\?$/, spread],
      [/^What is the standard deviation of (.+)\? Divide by (\d+), not \d+\.$/, (list, k) => {
        // The mean of the squares less the square of the mean, then its root by trying.
        const xs = data(list), m = mean(xs), v = fsub(mean(xs.map((x) => fmul(x, x))), fmul(m, m))
        if (xs.length !== Number(k)) no()
        for (let x = 0; x < 100; x++) if (feq(whole(x * x), v)) return whole(x)
        return no()
      }],
    ])
  },
  'ma.s22.17': (p) => read(p, [
    [/^(\d+) quizzes have a score of (\d+) and (\d+) (?:has|have) a score of (\d+)\. What is the mean score\?$/, (a, x, b, y) => mean([...Array.from({ length: Number(a) }, () => calc(x)), ...Array.from({ length: Number(b) }, () => calc(y))])],
    // Start from the homework score and go the tests' share of the way to theirs.
    [/^Tests are (\d+)% of a grade and homework is (\d+)%\. Tests are at (\d+) and homework at (\d+)\. What is the grade\?$/, (a, _b, x, y) => fadd(calc(y), fmul(fdiv(calc(a), frac(100)), fsub(calc(x), calc(y))))],
    [/^Class work is (\d+)% of a grade and the final is (\d+)%\. Class work is at (\d+)\. What final score makes the grade (\d+)\?$/, (a, b, x, g) => { for (let y = 0; y <= 200; y++) if (feq(fadd(fmul(calc(a), calc(x)), fmul(calc(b), whole(y))), fmul(frac(100), calc(g)))) return whole(y); return no() }],
  ]),
}
