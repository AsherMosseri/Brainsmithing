// Whether a line of working about matrices is true: each side worked out,
// number by number, with the matrices the question names put in for A, B and so
// on. Test code only.

import { bare, pieces, tryParse, type Ex } from '../alg/expr.ts'
import { equal } from '../alg/norm.ts'

type Rows = Ex[][]
const add = (x: Ex, y: Ex, minus = false): Ex => ({ k: 'sum', xs: [{ sign: '+', x }, { sign: minus ? '−' : '+', x: y }] })
const by = (x: Ex, y: Ex): Ex => ({ k: 'prod', xs: [x, y], ops: ['·'] })
const total = (xs: readonly Ex[]): Ex => ({ k: 'sum', xs: xs.map((x) => ({ sign: '+', x })) })

/** What an expression with matrices in it comes to: its rows, or a number for a part with none. */
function work(x: Ex, named: ReadonlyMap<string, Rows>): Rows | Ex {
  const y = bare(x), of = (z: Ex) => work(z, named)
  switch (y.k) {
    case 'mat': return y.rows
    case 'sym': return named.get(y.s) ?? y
    case 'sum': {
      const parts = y.xs.map((t) => ({ minus: t.sign === '−', v: of(t.x) }))
      if (!parts.some((t) => Array.isArray(t.v))) return y
      const rows = parts.map(({ v, minus }) => { if (!Array.isArray(v)) throw new Error('a number added to a matrix'); return minus ? v.map((r) => r.map((c) => by({ k: 'par', x: { k: 'sum', xs: [{ sign: '−', x: { k: 'num', s: '1' } }] } }, c))) : v })
      return rows.reduce((a, b) => { if (a.length !== b.length || a[0].length !== b[0].length) throw new Error('two shapes added'); return a.map((r, i) => r.map((c, j) => add(c, b[i][j]))) })
    }
    case 'prod': {
      const parts = y.xs.map(of)
      return parts.reduce((a, b) => {
        if (!Array.isArray(a)) return Array.isArray(b) ? b.map((r) => r.map((c) => by(a, c))) : by(a, b)
        if (!Array.isArray(b)) return a.map((r) => r.map((c) => by(c, b)))
        if (a[0].length !== b.length) throw new Error('shapes that don’t multiply')
        return a.map((r) => b[0].map((_, j) => total(r.map((c, k) => by(c, b[k][j])))))
      })
    }
    default: return y
  }
}
/** Whether every side of an equation comes to the same matrix. False when there's no matrix in it. */
export function trueOfMatrices(x: Ex, prompt: string): boolean {
  if (x.k !== 'rel' || x.ops.some((o) => o !== '=')) return false
  const named = new Map<string, Rows>()
  for (const p of pieces(prompt)) {
    const y = 'math' in p ? tryParse(p.math) : null
    if (y?.k === 'rel' && y.xs[0].k === 'sym' && y.xs.at(-1)!.k === 'mat') named.set(y.xs[0].s, (y.xs.at(-1) as Ex & { k: 'mat' }).rows)
  }
  try {
    const sides = x.xs.map((s) => work(s, named)), first = sides[0]
    return sides.every((s) => Array.isArray(s) && Array.isArray(first) && s.length === first.length && s.every((r, i) => r.length === first[i].length && r.every((c, j) => equal(c, first[i][j]) === true)))
  } catch { return false }
}
