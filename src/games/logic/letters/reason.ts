// The solver that reasons about a sum, a column at a time: what a column says
// of one letter, or of what's carried, from the digits still left. A step is
// one a person could check by trying the few digits it's about. Nothing is
// supposed, so a sum it finishes needs no guess. The grade is the hardest step:
// 1, a column with only one thing it could be; 2, a few digits to try, or how
// big or small a letter can be; 3, more to try, or two letters that share two digits.

import type { Grade } from '../grid.ts'
import type { SumPuzzle } from './sum.ts'

/** The digits a letter could still be, as bits: 1 << digit. A carry is 0 or 1 the same way. */
type Mask = number
const ANY = (1 << 10) - 1
const count = (m: Mask) => { let c = 0; for (; m; m &= m - 1) c++; return c }
const digits = (m: Mask) => Array.from({ length: 10 }, (_, d) => d).filter((d) => m & (1 << d))
const lone = (m: Mask) => 31 - Math.clz32(m)

export type SumOf = Pick<SumPuzzle, 'words' | 'letters'>
/** What's still possible: each letter, then what each column gets from the one to its right. */
interface State { m: Mask[] }
interface Column { name: string; a: number; b: number; r: number; /** What's carried in, and out, by place in the state. */ in: number; out: number }

export interface SumStep {
  grade: Grade
  /** The letter, or the carry, that it's about, and what's left for it. */
  of: number
  to: Mask
  /** Everything it rests on. */
  uses: number[]
  /** The column, counted from the ones, or null. */
  col: number | null
  why: string
}

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands']

function columnsOf(p: SumOf): Column[] {
  const n = p.letters.length, [a, b, c] = p.words.map((w) => [...w].reverse().map((x) => p.letters.indexOf(x)))
  return c.map((r, k) => ({ name: PLACES[k], a: a[k] ?? -1, b: b[k] ?? -1, r, in: n + k, out: n + k + 1 }))
}

export function begin(p: SumOf, known: readonly (number | null)[]): State {
  const n = p.letters.length, cols = p.words[2].length, first = new Set(p.words.map((w) => p.letters.indexOf(w[0])))
  const m = [...p.letters].map((_, l) => (known[l] !== null ? 1 << known[l]! : first.has(l) ? ANY & ~1 : ANY))
  // Nothing comes into the ones, and nothing's left over at the end.
  for (let k = 0; k <= cols; k++) m.push(k === 0 || k === cols ? 1 : 3)
  return spread({ m }, n)
}
/** A digit that's taken is no other letter's. Too plain to be a step. */
function spread(st: State, n: number): State {
  const m = [...st.m]
  for (let again = true; again;) {
    again = false
    for (let l = 0; l < n; l++) if (count(m[l]) === 1) for (let o = 0; o < n; o++) if (o !== l && m[o] & m[l]) { m[o] &= ~m[l]; again = true }
  }
  return { m }
}

/** What's left for a letter, said the shorter way: what it is, or what it isn't. */
const leaves = (letter: string, was: Mask, to: Mask) => { const gone = digits(was & ~to), kept = digits(to); return kept.length <= gone.length || kept.length < 4 ? `${letter} is ${orList(kept)}` : `${letter} isn’t ${orList(gone)}` }

const orList = (xs: readonly (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`)

/** Every step there is from here, plainest first. */
function stepsFrom(p: SumOf, st: State, upTo: Grade): SumStep[] {
  const n = p.letters.length, { m } = st, out: { s: SumStep; tries: number }[] = [], cols = columnsOf(p)
  const name = (v: number) => (count(m[v]) === 1 ? `${p.letters[v]} (${lone(m[v])})` : p.letters[v])
  for (const [k, c] of cols.entries()) {
    const vars = [...new Set([c.a, c.b, c.r].filter((v) => v !== -1))], open = vars.filter((v) => count(m[v]) > 1), ins = digits(m[c.in]), outs = m[c.out]
    if (!open.length && ins.length === 1 && count(outs) === 1) continue
    // ---------- the column in words ----------
    const added = [c.a, c.b].filter((v) => v !== -1).map(name), carried = ins.length === 2 ? ', with maybe 1 carried in,' : ins[0] ? ' + 1 carried in' : ''
    const makes = count(outs) === 2 ? `ends in ${name(c.r)}` : outs === 2 ? `makes ${name(c.r)} and carries 1` : `makes ${name(c.r)} and carries nothing`
    const words = `In the ${c.name}, ${added.join(' + ')}${carried} ${k === cols.length - 1 ? `makes ${name(c.r)}` : makes}`
    // ---------- what each part could be ----------
    const seen = new Map<number, Mask>([...vars, c.in, c.out].map((v) => [v, 0]))
    const add = (v: number, d: number) => { if (v !== -1) seen.set(v, seen.get(v)! | (1 << d)) }
    for (const x of c.a === -1 ? [0] : digits(m[c.a])) for (const y of c.b === -1 ? [0] : digits(m[c.b])) {
      if (c.a !== -1 && c.b !== -1 && (c.a === c.b) !== (x === y)) continue
      for (const i of ins) {
        const s = x + y + i, d = s % 10, o = s >= 10 ? 1 : 0
        if (!(m[c.r] & (1 << d)) || !(outs & (1 << o))) continue
        if ([[c.a, x], [c.b, y]].some(([v, e]) => v !== -1 && (v === c.r) !== (e === d))) continue
        add(c.a, x); add(c.b, y); add(c.r, d); add(c.in, i); add(c.out, o)
      }
    }
    const uses = [...vars, c.in, c.out]
    // How many tries it takes: every digit of all but the freest letter, with and without a carry.
    const sizes = open.map((v) => count(m[v])).sort((x, y) => x - y), tries = sizes.slice(0, -1).reduce((x, y) => x * y, 1) * ins.length
    const put = (of: number, to: Mask, why: string, tries: number, grade: Grade) => { if (to !== m[of] && to && grade <= upTo) out.push({ s: { grade, of, to, uses: uses.filter((v) => v !== of || count(m[of]) < 9), col: k, why }, tries }) }
    const said = (of: number, to: Mask) => {
      if (of === c.in) return to === 1 ? `nothing was carried into the ${c.name}` : `1 was carried into the ${c.name}`
      if (of === c.out) return to === 1 ? `the ${c.name} carry nothing` : `the ${c.name} carry 1`
      return leaves(p.letters[of], m[of], to)
    }
    if (c.a === -1 && c.b === -1) { put(c.r, m[c.r] & 2, `The answer is longer than both words, so it starts with a 1 that was carried: two digits can’t carry more. So ${p.letters[c.r]} is 1.`, 0, 1); put(c.in, 2, `The answer is longer than both words, so 1 was carried into the ${c.name}.`, 0, 1); continue }
    if (c.b === -1 || c.a === -1) {
      const v = c.a === -1 ? c.b : c.a
      if (v !== c.r) put(c.in, m[c.in] & 2, `In the ${c.name} there’s only ${p.letters[v]}, and it turns into ${p.letters[c.r]}, so 1 was carried in.`, 0, 1)
      else put(c.in, m[c.in] & 1, `In the ${c.name} there’s only ${p.letters[v]}, and it stays ${p.letters[v]}, so nothing was carried in.`, 0, 1)
    }
    // A letter that comes out as itself had 0 added, or 9 and a 1.
    const other = c.a !== -1 && c.b !== -1 && c.a !== c.b ? (c.r === c.a ? c.b : c.r === c.b ? c.a : -1) : -1
    if (other !== -1) put(other, m[other] & ((ins.includes(0) ? 1 : 0) | (ins.includes(1) ? 1 << 9 : 0)), `In the ${c.name}, adding ${p.letters[other]} to ${p.letters[c.r]} ends in ${p.letters[c.r]} again. Only 0 does that, or 9 with 1 carried in. So ${said(other, m[other] & ((ins.includes(0) ? 1 : 0) | (ins.includes(1) ? 1 << 9 : 0)))}.`, 1, 2)
    for (const [of, to] of seen) put(of, to, `${words}. So ${said(of, to)}.`, tries, open.length <= 1 || tries <= 2 ? 1 : tries <= 12 ? 2 : tries <= 45 ? 3 : 4)
  }
  if (upTo >= 3) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    if (m[a] !== m[b] || count(m[a]) !== 2) continue
    for (let o = 0; o < n; o++) if (o !== a && o !== b && m[o] & m[a]) out.push({ s: { grade: 3, of: o, to: m[o] & ~m[a], uses: [a, b], col: null, why: `${p.letters[a]} and ${p.letters[b]} take ${digits(m[a]).join(' and ')} between them. So ${leaves(p.letters[o], m[o], m[o] & ~m[a])}.` }, tries: 99 })
  }
  // The plainest first, then the one with the least to try.
  return out.sort((x, y) => x.s.grade - y.s.grade || x.tries - y.tries).map((x) => x.s)
}

export interface Found { letter: number; digit: number; steps: SumStep[] }

/** The next letter whose digit can be worked out from the ones that are known, and only the steps it takes. */
export function nextLetter(p: SumOf, known: readonly (number | null)[], upTo: Grade = 3): Found | null {
  const n = p.letters.length, done: SumStep[] = []
  let st = begin(p, known)
  // Taken digits can leave a letter with one.
  const last = [...p.letters].findIndex((_, l) => known[l] === null && count(st.m[l]) === 1)
  if (last !== -1) return { letter: last, digit: lone(st.m[last]), steps: [] }
  for (;;) {
    const s = stepsFrom(p, st, upTo).at(0)
    if (!s) return null
    done.push(s)
    // The letter the step is about, and not another that its digit leaves with one.
    if (s.of < n && count(s.to) === 1) return { letter: s.of, digit: lone(s.to), steps: needed(done, s.of) }
    st = spread({ m: st.m.map((x, v) => (v === s.of ? s.to : x)) }, n)
  }
}
/** Backward from the letter: a step stays if a kept one rests on what it's about. */
function needed(done: readonly SumStep[], letter: number): SumStep[] {
  const want = new Set([letter]), keep: SumStep[] = []
  for (const s of [...done].reverse()) if (want.has(s.of)) { keep.unshift(s); for (const v of s.uses) want.add(v) }
  return keep
}

/** The whole sum, letter by letter, with the hardest step and the most steps to one letter; null when it gets stuck. */
export function solveSum(p: SumOf, givens: readonly number[], upTo: Grade = 3): { digits: number[]; grade: Grade; longest: number } | null {
  const known = givens.map((v) => (v ? v - 1 : null))
  let grade: Grade = 1, longest = 0
  while (known.includes(null)) {
    const f = nextLetter(p, known, upTo)
    if (!f) return null
    for (const s of f.steps) if (s.grade > grade) grade = s.grade
    longest = Math.max(longest, f.steps.length)
    known[f.letter] = f.digit
  }
  return { digits: known as number[], grade, longest }
}
