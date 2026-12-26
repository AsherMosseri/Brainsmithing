// Two ways (E18): other ways to work out a product, with tricks from the list.
// It isn't a trick of its own, so it has no card. The session screen offers
// these after an answer in a mixed round, from tricks the learner has already
// (ui/Session.tsx), so there's always a second look and never a test.

import { small } from '../expr.ts'
import { I, line, ones, S } from './build.ts'
import type { Problem, Step } from './types.ts'

export interface Way { tech: string; steps: Step[] }

const eqn = (left: string, n: number): Step => line(`${left} = ${S(n)}`, I(n))
const sq = (n: number) => `${n}${small(2)}`

/** Ways to work out a × b, the most telling first. */
export function waysToMultiply(x: number, y: number): Way[] {
  const a = Math.max(x, y), b = Math.min(x, y), n = a * b, out: Way[] = []
  // Two digits by one, up to three digits by two: past that, no way is quick, and under that it's a fact.
  if (b < 3 || a < 12 || a > 999 || b > 99 || ones(a) === 0 || ones(b) === 0) return out
  const way = (tech: string, ...steps: Step[]) => { if (!out.some((w) => w.tech === tech)) out.push({ tech, steps }) }
  const t = Math.floor(a / 10), mid = (a + b) / 2, d = (a - b) / 2
  if (a === b && ones(a) === 5) way('mm.d1', eqn(`${t} × ${t + 1}`, t * (t + 1)), line(`Write 25 after it: ${S(n)}`, I(n)))
  else if (b > 10 && a !== b && t === Math.floor(b / 10) && ones(a) + ones(b) === 10) {
    const end = ones(a) * ones(b)
    way('mm.d2', eqn(`${t} × ${t + 1}`, t * (t + 1)), line(`${ones(a)} × ${ones(b)} = ${end}. Written after it${end < 10 ? ` as 0${end}` : ''}: ${S(n)}`, I(n)))
  }
  if (a !== b && b > 10 && mid % 10 === 0 && d <= 12 && mid <= 200) way('mm.d6', eqn(`Both are ${d} from ${mid}: ${mid} × ${mid}`, mid * mid), eqn(`${S(mid * mid)} − ${sq(d)}`, n))
  if (a === b && a < 100 && ones(a) !== 5) {
    const r = ones(a) > 5 ? 10 - ones(a) : ones(a), lo = a - r, hi = a + r
    way('mm.d5', eqn(`${lo} × ${hi}`, lo * hi), eqn(`Add ${r} × ${r}: ${S(lo * hi)} + ${r * r}`, n))
  }
  for (const [k, o] of [[a, b], [b, a]]) {
    if (k === 25 && o % 4 === 0) way('mm.b10', eqn(`A quarter of ${o}: ${o} ÷ 4`, o / 4), eqn(`${o / 4} × 100`, n))
    if (k === 11 && o > 11) way('mm.b6', eqn(`${o} × 10`, o * 10), eqn(`${o * 10} + ${o}`, n))
    if (ones(k) === 5 && o % 2 === 0 && k !== 25 && k < 100 && o > 5) way('mm.b14', line(`Halve ${o} and double ${k}: ${o / 2} × ${2 * k}.`), eqn(`${o / 2} × ${2 * k}`, n))
    if (k > 10 && k < 100 && ones(k) >= 8 && o < 100) { const up = k + 10 - ones(k); way(o < 10 ? 'mm.b9' : 'mm.d10', eqn(`${o} × ${up}`, o * up), eqn(`Take back ${o === 1 ? 'one' : `${o} × ${up - k}`}: ${S(o * up)} − ${o * (up - k)}`, n)) }
    if (o > 11 && (k === 4 || k === 8)) way('mm.b4', eqn(`2 × ${o}`, 2 * o), eqn(`2 × ${2 * o}`, 4 * o), ...(k === 8 ? [eqn(`2 × ${4 * o}`, n)] : []))
    if (k === 5) way('mm.b3', eqn(`${o} × 10`, o * 10), eqn(`${S(o * 10)} ÷ 2`, n))
  }
  const both = b > 10, z = Math.floor(b / 10) * 10
  if (both && a < 100 && t === Math.floor(b / 10) && a !== b) { const p = a - z, q = b - z; way('mm.d8', eqn(`${z} × ${z + p + q}`, z * (z + p + q)), eqn(`Add ${p} × ${q}: ${S(z * (z + p + q))} + ${p * q}`, n)) }
  if (both) {
    const f = [9, 8, 7, 6, 5, 4, 3, 2].find((k) => b % k === 0 && b / k < 10)
    if (f && a < 100) way('mm.d11', eqn(`${b} is ${f} × ${b / f}. ${a} × ${f}`, a * f), eqn(`${S(a * f)} × ${b / f}`, n))
    way(a > 99 ? 'mm.d14' : 'mm.d9', eqn(`${a} × ${z}`, a * z), eqn(`Add ${a} × ${b - z}: ${S(a * z)} + ${S(a * (b - z))}`, n))
  } else if (a < 100) way('mm.b8', eqn(`${10 * t} × ${b}`, 10 * t * b), eqn(`Add ${ones(a)} × ${b}: ${10 * t * b} + ${ones(a) * b}`, n))
  return out
}

/** Other ways than the item's own trick, from tricks that `has` allows, three at most. Empty for anything but a product of whole numbers. */
export function otherWays(p: Pick<Problem, 'tech' | 'expr' | 'decoy'>, has: (tech: string) => boolean): Way[] {
  const m = /^(\d+) × (\d+)$/.exec(p.expr)
  return m ? waysToMultiply(Number(m[1]), Number(m[2])).filter((w) => (p.decoy || w.tech !== p.tech) && has(w.tech)).slice(0, 3) : []
}
