// A tiny exact evaluator for the canonical expression on each generated item.
// verify() uses it as an independent path: it never reuses the generator's
// construction or the trick's steps. Every value is an exact fraction inside,
// so thirds and ninths work too.
//
// Besides + − × ÷ and brackets it reads a fraction written tight ("3/4", one
// number, so 3/4 ÷ 2/5 divides two fractions), a percent ("35%"), "of" for
// times, max(a, b), whole powers written small ("40²", "10⁻³"), and log10(x) of a
// power of ten: which one it is.

import { dec, type Dec } from './dec.ts'
import { fadd, fcmp, fdiv, fmul, fneg, frac, fromDec, fsub, toDec, type Frac } from './frac.ts'

const HUNDRED = frac(100)

/** The small digits a power is written with, "⁰" to "⁹". */
export const SMALL = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** A whole number as a power: 12 -> "¹²", -3 -> "⁻³". */
export const small = (n: number): string => String(n).replace(/\d/g, (d) => SMALL[Number(d)]).replace('-', '⁻')
const fromSmall = (s: string) => Number([...s].map((c) => (c === '⁻' ? '-' : SMALL.indexOf(c))).join(''))

const ONE = frac(1), TEN = frac(10)
function power(x: Frac, n: number): Frac {
  // Lowest terms stay lowest when both parts are raised, so there's nothing to simplify.
  const k = BigInt(Math.abs(n)), v = { p: x.p ** k, q: x.q ** k }
  return n < 0 ? fdiv(ONE, v) : v
}
/** Which power of ten this is; throws when it isn't one. */
function log10(x: Frac): Frac {
  for (let n = -30; n <= 30; n++) if (fcmp(power(TEN, n), x) === 0) return frac(n)
  throw new Error('not a power of ten')
}

export function evaluateFrac(src: string): Frac {
  const s = src.replace(/−/g, '-').replace(/×|\bof\b/g, '*').replace(/÷/g, ':')
  const toks = s.match(/\d+\/\d+(?!\.?\d)|\d+(?:\.\d+)?|max|log10|⁻?[⁰¹²³⁴-⁹]+|[-+*/:(),%]/gu)
  if (!toks || toks.join('') !== s.replace(/\s+/g, '')) throw new Error(`evaluate: can't read "${src}"`)
  let i = 0
  const peek = () => toks[i]
  const take = () => toks[i++]
  const expectTok = (t: string) => { if (take() !== t) throw new Error(`missing ${t} in "${src}"`) }
  const atom = (): Frac => {
    const t = take()
    if (t === '-') return fneg(atom())
    let v: Frac
    if (t === '(') { v = sum(); expectTok(')') }
    else if (t === 'log10') { expectTok('('); v = log10(sum()); expectTok(')') }
    else if (t === 'max') { expectTok('('); const a = sum(); expectTok(','); const b = sum(); expectTok(')'); v = fcmp(a, b) >= 0 ? a : b }
    else if (t === undefined || !/^\d/.test(t)) throw new Error(`unexpected ${t}`)
    else if (t.includes('/')) { const [p, q] = t.split('/'); v = frac(BigInt(p), BigInt(q)) }
    else v = fromDec(dec(t))
    if (/^[⁻⁰¹²³⁴-⁹]/u.test(peek() ?? '')) v = power(v, fromSmall(take()))
    while (peek() === '%') { take(); v = fdiv(v, HUNDRED) }
    return v
  }
  const product = (): Frac => {
    let v = atom()
    while (peek() === '*' || peek() === '/' || peek() === ':') v = take() === '*' ? fmul(v, atom()) : fdiv(v, atom())
    return v
  }
  const sum = (): Frac => {
    let v = product()
    while (peek() === '+' || peek() === '-') v = take() === '+' ? fadd(v, product()) : fsub(v, product())
    return v
  }
  const v = sum()
  if (i !== toks.length) throw new Error(`trailing input in "${src}"`)
  return v
}

/** The value as an exact decimal; throws when it doesn't end. */
export const evaluate = (src: string): Dec => toDec(evaluateFrac(src))
