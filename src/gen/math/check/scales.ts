// 13.12, log scales, worked out again from the words: readings are turned into
// how big the thing is and back, by powers and logs. Test code only.

import { tidy, whole, type Checker, type Truth } from './read.ts'
import { find } from './see.ts'
import { every, pickOne, which } from './words.ts'

const near = (x: number): Truth => { if (Math.abs(x - Math.round(x)) > 1e-6 * Math.max(1, x)) throw new Error(`${x} isn't whole`); return whole(Math.round(x)) }
const num = (s: string): number => Number(s.replace(/,/g, ''))
/** How big it is, for a reading: the shaking, the acid or the intensity. */
const size = { quake: (m: number) => 10 ** m, acid: (p: number) => 10 ** -p, sound: (d: number) => 10 ** (d / 10) }
const same = (a: number, b: number): boolean => Math.abs(a / b - 1) < 1e-6
/** What a claim comes to, by a sum of its own. */
const SUMS: readonly (readonly [RegExp, (...n: number[]) => boolean])[] = [
  [/^A magnitude (\d) quake shakes a recorder (twice|\d+)(?: times)? as much as a magnitude (\d)\.$/, (a, k, b) => same(size.quake(a) / size.quake(b), k)], [/^Water at pH (\d) is (\w+)(?: times)? as acidic as water at pH (\d)\.$/, (a, k, b) => same(size.acid(a) / size.acid(b), k)], [/^Something (\d+) times less acidic than pH (\d) has pH (\d)/, (k, a, b) => same(size.acid(a) / size.acid(b), k)],
  [/^A sound of (\d+) decibels is (twice) as intense as one of (\d+)/, (a, k, b) => same(size.sound(a) / size.sound(b), k)], [/^Going from (\d+) to (\d+) decibels .+ from (\d+) to (\d+)/, (a, b, c, d) => same(size.sound(b) / size.sound(a), size.sound(d) / size.sound(c))], [/^At (0) decibels/, (d) => size.sound(d) === 0],
  [/^(Two|Ten) motors of (\d+) decibels make (\d+)/, (n, a, b) => Math.abs(10 * Math.log10(n * size.sound(a)) - b) < 0.5], [/^A magnitude (\d) quake gives off about (\d+) times the energy of a magnitude (\d)/, (a, k, b) => Math.abs(Math.log(10 ** (1.5 * (a - b)) / k)) < 0.1], [/^A magnitude can’t be below (0)/, () => Math.log10(0.1) >= 0],
  [/^On a log axis, from (\d+) to (\d+) is as far as from (\d+) to (\d+)/, (a, b, c, d) => same(b / a, d / c)], [/^A log axis can start at (0)/, (x) => Number.isFinite(Math.log10(x))], [/^On a log axis, the middle between (\d+) and (\d+) is (\d+)/, (a, b, c) => same(Math.sqrt(a * b), c)],
  [/^Something that doubles every (year) climbs/, () => same(Math.log(8) - Math.log(4), Math.log(4) - Math.log(2))], [/grows by (\d+) every year makes a straight line/, (d) => same(Math.log(3 * d) - Math.log(2 * d), Math.log(2 * d) - Math.log(d))],
]
const WORDS: Readonly<Record<string, number>> = { twice: 2, ten: 10, Two: 2, Ten: 10, year: 1 }
export const CHECK_SCALES: Readonly<Record<string, Checker>> = {
  'ma.s13.12': (prompt, pic, choices) => {
    const s = tidy(prompt), n = (re: RegExp): number[] => find(s, re).map(num)
    if (s.startsWith('Every equal space')) {
      const shown = find(pic, /The numbers on it are (.+), with 2 equal spaces/)[0].split(/, (?=\d)| and /).map(num), [off, of] = find(pic, /The point is (\d+) spaces? to the right of ([\d,]+)\./).map(num), step = (Math.log10(shown.at(-1)!) - Math.log10(shown[0])) / (2 * (shown.length - 1))
      return near(10 ** (Math.log10(of) + off * step))
    }
    if (/ axis/.test(s) && s.startsWith('On a')) { const [a, b] = n(/between (\d+) and (\d+)\?/); return near(10 ** ((Math.log10(a) + Math.log10(b)) / 2)) }
    if (s.startsWith('Think of steps')) return every(which(s, (x) => { for (const [re, f] of SUMS) { const m = re.exec(x); if (m) return f(...m.slice(1).map((y) => WORDS[y] ?? num(y))) } throw new Error(`no sum for ${x}`) }))
    if (s.startsWith('Energy grows')) { const [k] = n(/about (\d+) times the energy/), [a, b] = n(/magnitude (\d+) .+ magnitude (\d+)/); let x = 1; for (let i = a; i !== b; i += Math.sign(b - a)) x *= k; return whole(x) }
    if (s.startsWith('Someone reads')) {
      const kind = s.includes('magnitude') ? 'quake' : s.includes('pH') ? 'acid' : 'sound', [a, b] = n(/(?:magnitude|pH of|sound is) (\d+)(?: decibels)? and another(?: a)? (\d+)\./), k = size[kind](a) / size[kind](b)
      return pickOne(choices, (c) => { const t = tidy(c), less = /^It’s less acidic: the other one is (\d+) times/.exec(t), more = /^It’s (twice|\d+)/.exec(t); return less ? same(1 / k, num(less[1])) : same(k, more![1] === 'twice' ? 2 : num(more![1])) })
    }
    if (s.includes('make together')) { const [a, many] = n(/makes (\d+) decibels .+ do (\d+) of the same/), by = s.startsWith('Doubling') ? 3 * Math.log2(many) : 10 * Math.log10(many); return near(a + by) }
    const kind = s.includes('magnitude') ? 'quake' : s.includes('pH') ? 'acid' : 'sound'
    if (/ and another a | and another a pH/.test(s) || s.includes('. Take ')) { const [a, b] = n(kind === 'quake' ? /is a magnitude ([\d.]+) and another a ([\d.]+),/ : kind === 'acid' ? /pH of ([\d.]+) and another a pH of ([\d.]+)\./ : /at (\d+) decibels, and .+ at (\d+)\./); return near(size[kind](a) / size[kind](b)) }
    const [a, k] = n(kind === 'quake' ? /is a magnitude (\d+)\. .+ recorder (\d+) times/ : kind === 'acid' ? /has a pH of (\d+)\. Another is (\d+) times/ : /is (\d+) decibels\. Another is (\d+) times/), big = size[kind](a) * k
    return near(kind === 'quake' ? Math.log10(big) : kind === 'acid' ? -Math.log10(big) : 10 * Math.log10(big))
  },
}
