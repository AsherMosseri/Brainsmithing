// Whether the algebra in a worked line is true. An "=" between expressions has
// to hold for every value; in the working of an equation it has to hold for its
// solution, and an inequality has to say the same as the answer. Test code only.

import { ALL_REALS, NO_SOLUTION, parse, pieces, tryParse, WORD_ANSWERS, write, type Ex } from '../alg/expr.ts'
import { asNumber, equal, norm, put, same } from '../alg/norm.ts'
import { rayOf, solutions } from '../alg/judge.ts'
import { lineOf, sameCurve, sameLine, sameRegion, spansOf } from '../alg/plane.ts'
import { fadd, fcmp, fdiv, feq, fneg, frac, plainFrac, type Frac } from '../../frac.ts'
import { crossing, exactly, holds as trueAt, valueAt } from './algebra.ts'
import { allowed } from './plane.ts'
import { isCalculus, trueOfCalculus } from './calculus.ts'
import { trueOfMatrices } from './matrix.ts'
import type { Problem } from '../types.ts'
import { valueOf } from '../build.ts'

const solving = (p: Problem) => /^Solve|^For what|has no solution|^What number makes|^Complete the square|solutions? of|so that every term is the same/.test(p.prompt)

export function falseAlgebra(line: string, p: Problem, all: readonly string[] = []): string[] {
  const out: string[] = [], found = p.params.frame ? foundIn(all, p.tech === 'ma.s25.12') : null
  for (const piece of pieces(line)) {
    if (!('math' in piece)) continue
    if (FORMULAS.has(piece.math) || (p.answer.kind === 'choice' && p.answer.text === `\`${piece.math}\``) || (/ = /.test(piece.math) && mathOf(p).includes(piece.math))) continue
    if (p.tech.startsWith('ma.s25') && isCalculus(piece.math)) { if (!trueOfCalculus(piece.math, p)) out.push(`a false line: \`${piece.math}\``); continue }
    const ways = ruled(piece.math, p).map(tryParse)
    if (ways.some((x) => !x)) { out.push(`can't read \`${piece.math}\``); continue }
    if (!ways.some((x) => (x!.k === 'list' ? x!.xs : [x!]).every((y) => y.k !== 'rel' || trueOfMatrices(y, `${p.math ?? ''}${p.answer.kind === 'math' && p.answer.form === 'matrix' ? ` \`X = ${p.answer.text}\`` : ''}`) || holds(y, p) || fits(y, p, x!) || (found !== null && truthAt(y, found))))) out.push(`a false line: \`${piece.math}\``)
  }
  return out
}

/** What a story's working finds for its letters: "h = 5", and any other letter from an equation that has it alone. Every equation in the working has to be true there. */
function foundIn(lines: readonly string[], open = false): Record<string, Ex> {
  const all = lines.flatMap(pieces).flatMap((x) => ('math' in x ? [x.math] : [])), out: Record<string, Frac> = {}
  for (const x of all) { const y = /^([a-z]) = (?:.+ = )?(−?[\d.]+)$/.exec(x); if (y) out[y[1]] = exactly(valueAt(y[2])) }
  // Letters that stay open, like a walker's distance and their shadow: any x will do, and the rest have to follow from it.
  if (open && !Object.keys(out).length && all.some((x) => /^[^=]*[a-z][^=]* = [^=]+$/.test(x))) out.x = exactly(60n)
  for (const x of all) {
    const left = [...new Set(x.match(/[a-z]/g) ?? [])].filter((l) => !out[l])
    if (left.length !== 1 || x.split(' = ').length !== 2) continue
    // A quadratic has no one value to give; the working says which of the two it is.
    let v: ReturnType<typeof crossing>
    try { v = crossing(x, left[0], out) } catch { continue }
    if (typeof v === 'bigint') out[left[0]] = exactly(v)
  }
  return Object.fromEntries(Object.entries(out).map(([l, v]) => [l, parse(plainFrac(v).replace('-', '−'))]))
}
const truthAt = (x: Ex & { k: 'rel' }, env: Record<string, Ex>): boolean => {
  const at = x.xs.map((s) => Object.entries(env).reduce((e, [l, v]) => put(e, l, v), s))
  return x.ops.every((o) => o === '=') && at.slice(1).every((s, i) => equal(at[i], s) === true)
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
  const given = p.prompt.match(/(?<![/√^])\b[a-z] = −?\d+(?:[./]\d+)?(?![\d/(^])/g) ?? []
  if (x.ops.length === 1 && eq && given.some((g) => { const y = parse(g.replace(/[.]$/, '')) as Ex & { k: 'rel' }; return equal(y.xs[1], x.xs[1]) && JSON.stringify(y.xs[0]) === JSON.stringify(x.xs[0]) })) return true
  // With those numbers put in.
  if (eq && given.length) {
    const filled = given.reduce<Ex[]>((xs, g) => { const y = parse(g.replace(/[.]$/, '')) as Ex & { k: 'rel' }; return xs.map((s) => put(s, (y.xs[0] as { s: string }).s, y.xs[1])) }, x.xs)
    if (filled.slice(1).every((s, i) => equal(filled[i], s) === true)) return true
  }
  const a = p.answer
  // Saying one fact two ways: the answer is an equation itself, and its judge has checked it.
  if (a.kind === 'math' && /^(log|power)-eq$/.test(a.form) && write(x) === write(parse(a.text))) return true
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

// ---------- functions, lines and points ----------

const mathOf = (p: Problem) => pieces(p.math ?? '').flatMap((x) => ('math' in x ? [x.math] : []))
/** A line with each function's rule put in for it: f(4) = 11 reads as 3(4) − 1 = 11. One way for each rule the function has. */
function ruled(text: string, p: Problem): string[] {
  const rules = new Map<string, { of: string; is: string }[]>()
  const add = (name: string, of: string, is: string) => rules.set(name, [...(rules.get(name) ?? []), { of, is }])
  for (const m of mathOf(p)) { const d = /^([a-z])\(([a-z])\) = (.+)$/.exec(m); if (d && d[3].includes(d[2]) && !d[3].includes(`${d[1]}(`)) add(d[1], d[2], d[3]) }
  // A sequence shown by its first terms has a rule too.
  const seq = /(−?\d+), (−?\d+), (−?\d+)(?:, −?\d+)*, …/.exec(p.prompt)?.slice(1).map((t) => Number(t.replace('−', '-')))
  if (seq && seq[2] - seq[1] === seq[1] - seq[0]) add('a', 'n', `${seq[1] - seq[0]}n + ${2 * seq[0] - seq[1]}`.replace('+ -', '− ').replace('-', '−'))
  if (p.answer.kind === 'math' && !WORD_ANSWERS.has(p.answer.text) && p.prompt.includes('a(n)') && !rules.has('a')) add('a', 'n', p.answer.text.replace(/^.* = /, ''))
  const most = Math.max(1, ...[...rules.values()].map((v) => v.length))
  return Array.from({ length: most }, (_, i) => [...rules].reduce((s, [name, all]) => {
    const { of, is } = all[Math.min(i, all.length - 1)], call = new RegExp(`(?<![a-z])${name}\\(((?:[^()]|\\([^()]*\\))*)\\)`, 'g')
    return s.replace(call, (_, arg: string) => `(${write(put(parse(is), of, parse(arg)))})`)
  }, text))
}

/** What the letters in the working stand for: a solution's coordinates, a line's slope and y-intercept, or the number asked for. */
function letters(p: Problem): Record<string, Ex>[] {
  const a = p.answer, x = a.kind === 'math' && !WORD_ANSWERS.has(a.text) ? parse(a.text) : null, of = (f: Frac) => parse(plainFrac(f).replace('-', '−'))
  if (a.kind === 'math' && x) {
    if (a.form === 'pair' || a.form === 'system' || a.form === 'points') return (x.k === 'list' ? x.xs : [x]).map((q) => Object.fromEntries([...a.letters].map((l, i) => [l, (q as Ex & { k: 'pair' }).xs[i]])))
    if (a.form === 'slope') return [{ m: x }]
    const line = lineOf(x)
    if (line && line.b.p !== 0n) return [{ m: of(fdiv(fneg(line.a), line.b)), b: of(fdiv(line.c, line.b)) }]
  }
  if (a.kind === 'spot' && a.up) return [{ x: of(a.value), y: of(a.up) }]
  const asked = /(?:[Ff]or what (?:number |value of )?|What is |what is )([a-z])\b/.exec(p.prompt)?.[1], v = valueOf(p)
  return asked && v ? [{ [asked]: of(v) }] : []
}
/** Forms a line of working may quote as they are. */
const FORMULAS = new Set(['y = mx + b', 'y − k = m(x − h)', 'Ax + By = C', '(x − h)^2 + (y − k)^2 = r^2', 'y = kx', 'y = k/x', 'y = kx^2', 'y = k/x^2', 'z = kxy', 'z = (kx)/y', 'z = (kx)/y^2', 'z = (kx^2)/y'])
/** What r stands for in a circle's equation, and p in a parabola's: the distance from its vertex up to its focus. */
function curveLetters(eqs: readonly string[]): Record<string, Ex>[] {
  return eqs.flatMap((t): Record<string, Ex>[] => {
    const ring = /^\(?x(?: [+−] \d+\))?\^2 \+ \(?y(?: [+−] \d+\))?\^2 = (\d+)$/.exec(t), bowl = /^y = (−?)(?:\((\d+)\/(\d+)\)|(\d+))?\(?x(?: [+−] \d+\))?\^2/.exec(t)
    if (ring) return [{ r: parse(`√${ring[1]}`) }]
    if (!bowl) return []
    const p = frac(BigInt(bowl[3] ?? 1), 4n * BigInt(bowl[2] ?? bowl[4] ?? 1))
    return [{ p: parse(`${bowl[1]}${plainFrac(p)}`) }]
  })
}
const isNumber = (x: Ex) => { const v = norm(x); return v !== null && asNumber(v) !== null }
/** Whether a line about a graph is true: the same line as one in the question or its answer, or right at the point found. */
function fits(x: Ex & { k: 'rel' }, p: Problem, whole: Ex): boolean {
  const a = p.answer, given = mathOf(p).map(tryParse).filter((y): y is Ex & { k: 'rel' } => y?.k === 'rel')
  const text = a.kind === 'math' && !WORD_ANSWERS.has(a.text) ? parse(a.text) : null, known = text?.k === 'rel' ? [...given, text] : given
  if (x.ops.every((o) => o === '=')) {
    if (known.some((y) => sameLine(x, y) || sameCurve(x, y)) || foldLine(x, p)) return true
    // The edge of an inequality in the question or its answer: y = 3x + 1 for y < 3x + 1.
    if (known.some((y) => y.ops.length === 1 && y.ops[0] !== '=' && sameLine(x, { ...y, ops: ['='] }))) return true
    if (a.kind === 'math' && a.text === NO_SOLUTION && x.xs.length === 2 && never(x.xs[0], x.xs[1])) return true
    return [...letters(p), ...curveLetters([...mathOf(p), ...(text ? [(a as { text: string }).text] : [])])].some((env) => {
      const at = x.xs.map((s) => Object.entries(env).reduce((e, [l, v]) => put(e, l, v), s))
      return at.slice(1).every((s, i) => equal(at[i], s) === true) || known.some((y) => at.length === 2 && sameLine({ ...x, xs: at }, y))
    })
  }
  if (x.xs.every(isNumber)) return x.ops.every((o, i) => trueAt(`${write(x.xs[i])} ${o} ${write(x.xs[i + 1])}`, 0n))
  if (known.some((y) => sameRegion(x, y))) return true
  if (a.kind === 'math' && ['interval', 'interval-any', 'between', 'span'].includes(a.form)) return allows(x, whole, a.text, a.letters[0])
  // Working toward a number line to pick: true at the same numbers as the inequality in the question.
  if (a.kind === 'choice') return given.some((y) => ACROSS.every((v) => trueOf(x, v) === trueOf(y, v)))
  return false
}
/** An upright or flat line that a drawn shape folds onto itself along. */
function foldLine(x: Ex & { k: 'rel' }, p: Problem): boolean {
  const [, w, k] = /^([xy]) = (−?\d+)$/.exec(x.xs.map(write).join(' = ')) ?? [], shape = p.diagram?.kind === 'grid' && p.diagram.shapes?.length === 1 ? p.diagram.shapes[0].at : null
  if (!w || !shape) return false
  const far = 2 * Number(k.replace('−', '-')), all = new Set(shape.map(([a, b]) => `${a} ${b}`))
  return shape.every(([a, b]) => all.has(w === 'x' ? `${far - a} ${b}` : `${a} ${far - b}`))
}
const ACROSS = Array.from({ length: 181 }, (_, i) => frac(i - 90, 6))
const WRITTEN = new WeakMap<object, string>()
const trueOf = (y: Ex & { k: 'rel' }, v: Frac, letter = 'x') => {
  const text = WRITTEN.get(y) ?? write(y)
  WRITTEN.set(y, text)
  return allowed(text, letter, v)
}
/** An inequality in the working: true exactly where the answer is, or a part of it, with each of its ends an end of the answer. */
function allows(x: Ex & { k: 'rel' }, whole: Ex, answer: string, letter: string): boolean {
  const want = spansOf(answer, letter)!, got = spansOf(write(x), letter)
  const end = (f: Frac | null, incl: boolean, side: 'lo' | 'hi') => f === null || want.some((s) => s[side] !== null && feq(s[side], f) && s[side === 'lo' ? 'loIn' : 'hiIn'] === incl)
  if (got?.length && want.length && got.every((s) => end(s.lo, s.loIn, 'lo') && end(s.hi, s.hiIn, 'hi'))) return true
  // With bars or work still to do in it: tried at a great many numbers. Two joined by "or" are tried together.
  const all = (whole.k === 'list' ? whole.xs : [x]).filter((y): y is Ex & { k: 'rel' } => y.k === 'rel')
  const on = (v: Frac) => all.some((y) => trueOf(y, v, letter))
  const inside = (v: Frac) => want.some((s) => (s.lo === null || fcmp(v, s.lo) > 0 || (s.loIn && feq(v, s.lo))) && (s.hi === null || fcmp(v, s.hi) < 0 || (s.hiIn && feq(v, s.hi))))
  const ends = want.flatMap((w) => [w.lo, w.hi]).filter((v) => v !== null)
  return [...ends, ...ends.flatMap((v) => [-1, 1].map((d) => fadd(v, frac(d, 100)))), ...Array.from({ length: 81 }, (_, i) => frac(i - 40))].every((v) => on(v) === inside(v))
}
