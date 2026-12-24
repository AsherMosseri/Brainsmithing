// Whether the algebra in a worked line is true. An "=" between expressions has
// to hold for every value; in the working of an equation it has to hold for its
// solution, and an inequality has to say the same as the answer. Test code only.

import { ALL_REALS, NO_SOLUTION, parse, pieces, tryParse, type Ex } from '../alg/expr.ts'
import { equal, norm, put, same } from '../alg/norm.ts'
import { rayOf, solutions } from '../alg/judge.ts'
import { feq, plainFrac } from '../../frac.ts'
import type { Problem } from '../types.ts'
import { valueOf } from '../build.ts'

const solving = (p: Problem) => /^Solve|^For what|has no solution|^What number makes|^Complete the square|solutions? of/.test(p.prompt)

export function falseAlgebra(line: string, p: Problem): string[] {
  const out: string[] = []
  for (const piece of pieces(line)) {
    if (!('math' in piece)) continue
    const x = tryParse(piece.math)
    if (!x) { out.push(`can't read \`${piece.math}\``); continue }
    for (const y of x.k === 'list' ? x.xs : [x]) if (y.k === 'rel' && !holds(y, p)) out.push(`a false line: \`${piece.math}\``)
  }
  return out
}

/** The same for a line that isn't about one problem, like a skill's idea: every piece can be read, and arithmetic is true. */
export function falseNumbers(line: string): string[] {
  return pieces(line).flatMap((piece) => {
    if (!('math' in piece)) return []
    const x = tryParse(piece.math)
    if (!x) return [`can't read \`${piece.math}\``]
    return (x.k === 'list' ? x.xs : [x]).flatMap((y) => (y.k === 'rel' && !/[a-z]/.test(piece.math) && y.ops.every((o) => o === '=') && !y.xs.slice(1).every((s, i) => equal(y.xs[i], s) === true) ? [`a false line: \`${piece.math}\``] : []))
  })
}

function holds(x: Ex & { k: 'rel' }, p: Problem): boolean {
  if (x.xs.some((s) => /\?/.test(JSON.stringify(s)))) return true
  const eq = x.ops.every((o) => o === '=')
  if (eq && x.xs.slice(1).every((s, i) => equal(x.xs[i], s) === true)) return true
  // The numbers the prompt gives its letters: "x = 4".
  const given = p.prompt.match(/\b[a-z] = −?[\d./]+/g) ?? []
  if (x.ops.length === 1 && eq && given.some((g) => { const y = parse(g.replace(/[.]$/, '')) as Ex & { k: 'rel' }; return equal(y.xs[1], x.xs[1]) && JSON.stringify(y.xs[0]) === JSON.stringify(x.xs[0]) })) return true
  // With those numbers put in.
  if (eq && given.length) {
    const filled = given.reduce<Ex[]>((xs, g) => { const y = parse(g.replace(/[.]$/, '')) as Ex & { k: 'rel' }; return xs.map((s) => put(s, (y.xs[0] as { s: string }).s, y.xs[1])) }, x.xs)
    if (filled.slice(1).every((s, i) => equal(filled[i], s) === true)) return true
  }
  const a = p.answer
  if (a.kind === 'math' && a.form === 'inequality') { const u = rayOf(x), v = rayOf(parse(a.text)); return !!u && !!v && u.letter === v.letter && u.op === v.op && feq(u.at, v.at) }
  if (a.kind === 'math' && a.form === 'formula') {
    const letter = /for (\w)[.,]/.exec(p.prompt)?.[1]
    return !!letter && eq && x.xs.slice(1).every((s, i) => equal(put(x.xs[i], letter, parse(a.text)), put(s, letter, parse(a.text))) === true)
  }
  if (!solving(p) || !eq) return false
  if (a.kind === 'math') {
    if (a.text === ALL_REALS) return false // every line of one is true for all x, so it was caught above
    if (a.text === NO_SOLUTION) return x.xs.length === 2 && never(x.xs[0], x.xs[1])
    return solutions(parse(a.text), 'x')?.some((s) => at(x, s)) ?? false
  }
  const v = valueOf(p)
  return v !== null && at(x, parse(plainFrac(v).replace('-', '−')))
}
const at = (x: Ex & { k: 'rel' }, s: Ex) => x.xs.slice(1).every((r, i) => equal(put(x.xs[i], 'x', s), put(r, 'x', s)) === true)
/** Two sides that differ by a number, whatever x is; or a size that would have to be negative. */
function never(l: Ex, r: Ex): boolean {
  if (/"abs"/.test(JSON.stringify([l, r]))) return true
  const a = norm(l), b = norm(r)
  if (!a || !b || same(a, b)) return false
  const one = norm(put(l, 'x', parse('7'))), two = norm(put(r, 'x', parse('7'))), three = norm(put(l, 'x', parse('−5'))), four = norm(put(r, 'x', parse('−5')))
  return !same(one!, two!) && !same(three!, four!)
}
