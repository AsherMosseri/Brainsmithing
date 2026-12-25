// Reading a prompt the way the learner does, for the independent check. The
// checkers in this folder see only the prompt's text and the words that go with
// its picture, never the generator, its params or its steps, and work the
// answer out another way. They aren't in the
// app: only tests (and the browser tests, to answer questions) import them.

import { evaluateFrac } from '../../expr.ts'
import { feq, frac, fsub, fdiv, type Frac } from '../../frac.ts'

/** A point on a grid: `value` across and `up`. */
export interface Point { value: Frac; up: Frac }
/** A number, a yes or no, a point, the name of one of four choices, or for an algebra answer a test of it: answers can be written many ways, so the checker says whether one is right. */
export type Truth = Frac | boolean | string | Point | ((answer: string) => boolean)
/** `picture` is what a screen reader says for the problem's diagram, or for each graph to choose from; empty when there is none. `choices` are the ones on screen, for a question that can't be answered without them. */
export type Checker = (prompt: string, picture: string, choices?: readonly string[]) => Truth
export const isPoint = (t: Truth): t is Point => typeof t === 'object' && 'up' in t

/** Plain spaces, and no thousands commas (a comma before a space stays: it separates a list). */
export function tidy(prompt: string): string {
  // Every checker reads the same prompt and picture in turn, so the last few are kept.
  const had = TIDIED.get(prompt)
  if (had !== undefined) return had
  const s = prompt.replace(/\u00a0/g, ' ').replace(/(?<=\d),(?=\d{3}(?!\d))/g, '')
  if (TIDIED.size > 50) TIDIED.clear()
  TIDIED.set(prompt, s)
  return s
}
const TIDIED = new Map<string, string>()

/** Every number in the text, in order; a minus sign counts only when it isn't between two numbers. */
export const numbers = (s: string): number[] => (s.match(/(?<![\d)] )−?\d+(?:\.\d+)?/g) ?? []).map((x) => Number(x.replace('−', '-')))

const POWER = { '²': 2, '³': 3 } as const
/** Powers written out as multiplications, and a mixed number ("2 3/4") as a sum. */
export function spell(s: string): string {
  let t = s.replace(/(?<![\d/])(\d+) (\d+\/\d+)/g, '($1 + $2)')
  for (let again = true; again;) {
    again = false
    t = t.replace(/(\d+(?:\.\d+)?|\([^()]*\))([²³])/g, (_, base: string, p: '²' | '³') => { again = true; return `(${Array.from({ length: POWER[p] }, () => base).join(' × ')})` })
  }
  return t.replace(/√(\d+(?:\.\d+)?)/g, (_, x: string) => root(x))
}
/** An exact square root, found by trying: "81" is "9", "0.49" is "0.7". Throws when there isn't one. */
export function root(x: string, power = 2): string {
  const [whole, part = ''] = x.split('.')
  const places = part.length + (part.length % 2), n = BigInt(whole + part.padEnd(places, '0'))
  for (let k = 0n; k ** BigInt(power) <= n; k++) if (k ** BigInt(power) === n) return places ? `(${k}/${10 ** (places / 2)})` : `${k}`
  throw new Error(`√${x} isn't exact`)
}

/** The value of an expression as printed. */
export const calc = (s: string): Frac => { if (s.includes('!')) throw new Error('a factorial isn’t read here'); return evaluateFrac(spell(tidy(s))) }

/** The number that makes "7 × ? = 21" true: the two sides differ by something linear in the ?, so two tries find it. */
export function missing(equation: string): Frac {
  // A colon would read as ÷: a ratio is a strand 3 prompt, read there.
  if (equation.includes(':')) throw new Error('not an equation')
  const [l, r] = tidy(equation).split('=')
  const gap = (x: string) => fsub(calc(l.replace('?', x)), calc(r.replace('?', x)))
  // A ? on the top or bottom of a fraction: 3/4 = ?/20, 3/4 = 15/?.
  const bottom = /\/\?/.test(equation)
  if (bottom) { const [a, b] = l.trim().split('/'), [c] = r.trim().split('/'); return a === '?' || b === '?' ? fdiv(calc(l.replace('/?', '')), calc(r)) : fdiv(calc(c), calc(l)) }
  const at = (x: string) => gap(x)
  const g0 = at('0'), g1 = at('1')
  return fdiv(g0, fsub(g0, g1))
}

/** Runs the first pattern that matches the whole prompt. */
export function read(prompt: string, rules: readonly [RegExp, (...m: string[]) => Truth][]): Truth {
  const s = tidy(prompt)
  for (const [re, f] of rules) { const m = re.exec(s); if (m) return f(...m.slice(1)) }
  throw new Error(`no checker reads "${prompt}"`)
}
export { feq, frac }
/** A count or a whole number. */
export const whole = (n: number): Frac => { if (!Number.isInteger(n)) throw new Error(`${n} isn't whole`); return frac(n) }
