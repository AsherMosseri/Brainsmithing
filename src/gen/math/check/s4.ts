// Independent answers for strand 4, from the prompt's words alone.

import { fdiv, frac, fneg } from '../../frac.ts'
import { calc, missing, read, root, whole, type Checker } from './read.ts'

const lowest = (p: string) => read(p, [[/^(.+), as a fraction in lowest terms$/, (e) => calc(e)], [/^([^a-z]+)$/, (e) => calc(e)]])

/** What a printed number is, from how it's written. */
function kind(x: string): 'integer' | 'rational' | 'irrational' {
  if (x === 'π') return 'irrational'
  if (x.startsWith('√')) { try { return /\./.test(root(x.slice(1))) ? 'rational' : 'integer' } catch { return 'irrational' } }
  if (x.endsWith('…')) return 'rational' // shown repeating
  return calc(x).q === 1n ? 'integer' : 'rational'
}

export const CHECK_S4: Record<string, Checker> = {
  'ma.s4.02': calc,
  'ma.s4.03': calc,
  'ma.s4.04': lowest,
  'ma.s4.05': calc,
  'ma.s4.07': (p) => read(p, [
    [/^What number added to (\S+) makes 0\?$/, (x) => fneg(calc(x))],
    [/^What number times (\S+) makes 1\? Give it as a fraction\.$/, (x) => fdiv(frac(1), calc(x))],
    [/^(.+=.+)\. What number is missing\?$/, (eq) => missing(eq)],
  ]),
  'ma.s4.08': (p) => read(p, [
    [/^What is the cube root of (\d+)\?$/, (x) => calc(root(x, 3))],
    [/^The square root of (\d+)\/(\d+), as a fraction in lowest terms$/, (a, b) => fdiv(calc(root(a)), calc(root(b)))],
    [/^([^a-z]+)$/, (e) => calc(e)],
  ]),
  'ma.s4.10': (p) => read(p, [[/^How many of these are (integers|rational|irrational): (.+)\?$/, (ask, xs) => {
    const all = xs.replace(' and ', ', ').split(', ').map(kind)
    return whole(all.filter((k) => (ask === 'integers' ? k === 'integer' : ask === 'rational' ? k !== 'irrational' : k === 'irrational')).length)
  }]]),
}
