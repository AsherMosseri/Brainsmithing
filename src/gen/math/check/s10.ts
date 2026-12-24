// Independent answers for strand 10, from the prompt's words alone.

import { frac, read, type Checker, type Truth } from './read.ts'
import { valueAt, worth } from './algebra.ts'

/** The highest power that matters: far out, doubling x multiplies the size by 2 to the degree. */
function degree(e: string): number {
  const at = (x: bigint) => valueAt(e, { x: x * 10n ** 40n }), big = 10n ** 12n, times = Number((at(2n * big) * 1_000_000n) / at(big)) / 1e6
  return Math.round(Math.log2(times))
}
/** The number in front of it: what's left when the size is divided by that power. */
function leading(e: string): number {
  const x = 10n ** 12n, v = valueAt(e, { x: x * 10n ** 40n }), by = x ** BigInt(degree(e)) * 10n ** 40n
  return Math.round(Number((v * 1_000_000n) / by) / 1e6)
}
const ask = (re: RegExp): Checker => (p) => read(p, [[re, worth]])
const factor = ask(/^Factor (?:out the greatest common factor of )?(.+?)(?: completely)?\.$/)
const expand = ask(/^(?:Expand|Simplify)(?: and simplify)? (.+)\.$/)

export const CHECK_S10: Record<string, Checker> = {
  'ma.s10.01': (p) => read(p, [
    [/^What is the degree of (.+)\?$/, (e): Truth => frac(degree(e))],
    [/^What is the leading coefficient of (.+)\?$/, (e): Truth => frac(leading(e))],
    [/^(?:Write|Simplify) (.+?)(?:, and write it)? in standard form\.$/, worth],
  ]),
  'ma.s10.02': (p) => read(p, [[/^Simplify (.+)\.$/, worth], [/^Subtract (.+) from (.+)\.$/, (a, b): Truth => worth(`(${b}) − (${a})`)]]),
  'ma.s10.03': expand,
  'ma.s10.04': expand,
  'ma.s10.05': expand,
  'ma.s10.06': factor,
  'ma.s10.07': factor,
  'ma.s10.08': factor,
  'ma.s10.09': factor,
  'ma.s10.10': factor,
  'ma.s10.11': factor,
  'ma.s10.12': factor,
}
