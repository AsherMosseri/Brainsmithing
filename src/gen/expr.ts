// A tiny exact evaluator for the canonical expression on each generated item.
// verify() uses it as an independent path: it never reuses the generator's
// construction or the trick's steps.

import { add, dec, div, mul, neg, sub, type Dec } from './dec.ts'

export function evaluate(src: string): Dec {
  const toks = src.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').match(/\d+(?:\.\d+)?|[-+*/()]/g)
  if (!toks || toks.join('') !== src.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/\s+/g, '')) {
    throw new Error(`evaluate: can't read "${src}"`)
  }
  let i = 0
  const peek = () => toks[i]
  const take = () => toks[i++]
  const atom = (): Dec => {
    const t = take()
    if (t === '-') return neg(atom())
    if (t === '(') { const v = sum(); if (take() !== ')') throw new Error('missing )'); return v }
    if (t === undefined || !/^\d/.test(t)) throw new Error(`unexpected ${t}`)
    return dec(t)
  }
  const product = (): Dec => {
    let v = atom()
    while (peek() === '*' || peek() === '/') v = take() === '*' ? mul(v, atom()) : div(v, atom())
    return v
  }
  const sum = (): Dec => {
    let v = product()
    while (peek() === '+' || peek() === '-') v = take() === '+' ? add(v, product()) : sub(v, product())
    return v
  }
  const v = sum()
  if (i !== toks.length) throw new Error(`trailing input in "${src}"`)
  return v
}
