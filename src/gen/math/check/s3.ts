// Independent answers for strand 3, from the prompt's words alone.

import { fdiv, fmul, frac, type Frac } from '../../frac.ts'
import { calc, missing, read, whole, type Checker } from './read.ts'
import { STORIES } from './story.ts'

/** Each unit in the smallest one of its kind. */
const SIZE: Record<string, number> = {
  millimeter: 1, centimeter: 10, meter: 1000, kilometer: 1_000_000, inch: 1, foot: 12, yard: 36, gram: 1, kilogram: 1000, ounce: 1, pound: 16,
  milliliter: 1, liter: 1000, quart: 1, gallon: 4, second: 1, minute: 60, hour: 3600, day: 86_400,
}
const size = (unit: string): Frac => {
  const one = unit === 'feet' ? 'foot' : unit === 'inches' ? 'inch' : unit.replace(/s$/, '')
  if (!SIZE[one]) throw new Error(`no size for ${unit}`)
  return frac(SIZE[one])
}
const ratio = (a: string, b: string) => fdiv(size(a), size(b))

export const CHECK_S3: Record<string, Checker> = {
  'ma.s3.01': (p) => read(p, [
    // What it's the ratio of, by finding each word again beside its number.
    [/^(\d+ .+) and (\d+ .+): what is the ratio of (\w+) to (\w+), as a fraction in lowest terms\?$/, (x, y, first, second) => {
      const count = (word: string) => { const s = [x, y].find((k) => k.includes(word) || k.includes(word.replace(/s$/, ' tree'))); if (!s) throw new Error(`nothing is ${word}`); return whole(Number(s.split(' ')[0])) }
      return fdiv(count(first), count(second))
    }],
    [/^A ratio of three numbers is \d+ : (\d+) : (\d+)\. If the third number is (\d+), what is the second\?$/, (b, c, z) => fdiv(whole(Number(z) * Number(b)), whole(Number(c)))],
    [/^A ratio table pairs (\d+) with (\d+) and (\d+) with (\d+)\. What does it pair with (\d+)\?$/, (a, b, c, d, x) => {
      if (Number(a) * Number(d) !== Number(b) * Number(c)) throw new Error('the pairs don’t match')
      return fdiv(whole(Number(x) * Number(b)), whole(Number(a)))
    }],
    [/^(\d+) : (\d+) = (\d+) : \?\. What number is missing\?$/, (a, b, c) => missing(`${a}/${b} = ${c}/?`)],
  ]),
  'ma.s3.03': STORIES['ma.s3.03'].check,
  'ma.s3.04': (p) => read(p, [[/^Solve for x: (.+?)(?:, as a decimal)?$/, (eq) => missing(eq.replace('x', '?'))]]),
  'ma.s3.06': STORIES['ma.s3.06'].check,
  'ma.s3.07': (p) => read(p, [
    [/^How many square (\w+) are in (\d+) square (\w+)\?$/, (to, x, from) => fmul(calc(x), fmul(ratio(from, to), ratio(from, to)))],
    [/^How many (\w+) are in (\d+) (\w+) and (\d+) (\w+)\?$/, (to, x, big, y, small) => fdiv(frac(Number(x) * Number(size(big).p) + Number(y) * Number(size(small).p)), size(to))],
    [/^How many (\w+) are in (\S+) (\w+?)(?:, as a decimal)?\?$/, (to, x, from) => fmul(calc(x), ratio(from, to))],
    [/^Change (\d+) (\w+) per (\w+) to (\w+) per (\w+)\.$/, (x, a, t, b, u) => fdiv(fmul(calc(x), ratio(a, b)), ratio(t, u))],
  ]),
  'ma.s3.08': STORIES['ma.s3.08'].check,
  'ma.s3.09': STORIES['ma.s3.09'].check,
  'ma.s3.10': STORIES['ma.s3.10'].check,
}
