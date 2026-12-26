// Terms of a sequence, one after another, for strand 15's checkers. Test code only.

import { fadd, fcmp, fdiv, feq, fmul, frac, fsub, type Frac } from '../../frac.ts'

export { fadd, fcmp, fdiv, feq, fmul, frac, fsub }
/** Adding the same number each time, or multiplying by it. */
export type Kind = '+' | '×'
export const parse = (s: string): Frac => { const m = /^([−-]?\d+)(?:\/(\d+))?$/.exec(s.trim()); if (!m) throw new Error(`"${s}" isn't a number`); return frac(BigInt(m[1].replace('−', '-')), BigInt(m[2] ?? 1)) }
export const sum = (xs: readonly Frac[]): Frac => xs.reduce((a, b) => fadd(a, b), frac(0))
/** The first n terms, from three or more at the start, which have to agree on the step. */
export function terms(kind: Kind, start: readonly Frac[], n: number): Frac[] {
  const step = (a: Frac, b: Frac) => (kind === '+' ? fsub(b, a) : fdiv(b, a)), s = step(start[0], start[1])
  if (start.length < 3 || start.slice(1).some((x, i) => !feq(step(start[i], x), s))) throw new Error('the first terms don’t agree on a step')
  const out = [start[0]]
  while (out.length < n) out.push(kind === '+' ? fadd(out.at(-1)!, s) : fmul(out.at(-1)!, s))
  return out
}
/** The first term and the step, from two terms and their places: every step from −60 to 60 is tried. */
export function fromTwo(kind: Kind, [i, x]: readonly [number, Frac], [j, y]: readonly [number, Frac]): [Frac, Frac] {
  const go = (v: Frac, s: Frac, n: number) => { let w = v; for (let c = 0; c < Math.abs(n); c++) w = kind === '+' ? (n > 0 ? fadd(w, s) : fsub(w, s)) : n > 0 ? fmul(w, s) : fdiv(w, s); return w }
  const fit = Array.from({ length: 121 }, (_, c) => frac(c - 60)).filter((s) => (kind === '+' || s.p !== 0n) && feq(go(x, s, j - i), y))
  if (fit.length !== 1) throw new Error(`${fit.length} steps fit`)
  return [go(x, fit[0], 1 - i), fit[0]]
}
export const term = (kind: Kind, [a, s]: readonly [Frac, Frac], n: number): Frac => { let v = a; for (let c = 1; c < n; c++) v = kind === '+' ? fadd(v, s) : fmul(v, s); return v }
