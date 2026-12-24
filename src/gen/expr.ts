// A tiny exact evaluator for the canonical expression on each generated item.
// verify() uses it as an independent path: it never reuses the generator's
// construction or the trick's steps. Every value is an exact fraction inside,
// so thirds and ninths work too.
//
// Besides + − × ÷ and brackets it reads a fraction written tight ("3/4", one
// number, so 3/4 ÷ 2/5 divides two fractions), a percent ("35%"), "of" for
// times, and max(a, b).

import { dec, type Dec } from './dec.ts'
import { fadd, fcmp, fdiv, fmul, fneg, frac, fromDec, fsub, toDec, type Frac } from './frac.ts'

const HUNDRED = frac(100)

export function evaluateFrac(src: string): Frac {
  const s = src.replace(/−/g, '-').replace(/×|\bof\b/g, '*').replace(/÷/g, ':')
  const toks = s.match(/\d+\/\d+(?!\.?\d)|\d+(?:\.\d+)?|max|[-+*/:(),%]/g)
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
    else if (t === 'max') { expectTok('('); const a = sum(); expectTok(','); const b = sum(); expectTok(')'); v = fcmp(a, b) >= 0 ? a : b }
    else if (t === undefined || !/^\d/.test(t)) throw new Error(`unexpected ${t}`)
    else if (t.includes('/')) { const [p, q] = t.split('/'); v = frac(BigInt(p), BigInt(q)) }
    else v = fromDec(dec(t))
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
