// The four number-grid puzzles: what each one adds to a square of numbers, the
// steps a person can take in it, and how one is made. All of it is written for
// this app. A puzzle is made from its answer: start with more clues than
// needed, then take away every one the solver can do without, at the grade
// asked for. Making one hands back control often, so it can run in slices.

import type { Rng } from '../../engine/rng.ts'
import { counting, run, type Fits } from './count.ts'
import {
  allBits, bit, crossed, either, hiddenPair, highest, list, lockedIn, lowest, nakedGroup, onlyNumber, onlyPlace, place, ruleOut, solve, topoOf,
  valuesIn, type Grade, type Rules, type State, type Step, type Technique,
} from './grid.ts'

export type SquareKind = 'sudoku' | 'futoshiki' | 'calcudoku' | 'skyscrapers'
export type CageOp = '+' | '−' | '×' | '÷' | ''
export interface Cage { cells: number[]; op: CageOp; target: number }
/** How many buildings are seen looking in from each side of each line; 0 where there's no clue. */
export interface Edges { top: number[]; bottom: number[]; left: number[]; right: number[] }

export interface SquarePuzzle {
  kind: SquareKind
  n: number
  grade: Grade
  /** Row by row; 0 for an empty square. */
  givens: number[]
  solution: number[]
  /** Sudoku: one box's height and width. */
  box?: [number, number]
  /** Futoshiki: neighbors, the smaller number's square first. */
  signs?: [number, number][]
  cages?: Cage[]
  edges?: Edges
}

export const BOX: Record<number, [number, number]> = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }

// ---------- steps of each kind ----------

/** The smaller of two squares can't be the top number, nor anything a placed neighbor rules out; with `far`, whatever the neighbor could still be counts too. */
const bySigns = (n: number, signs: readonly [number, number][], far: boolean, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const [a, b] of signs) {
      const top = st.vals[b] || (far ? highest(st.cand[b]) : n), low = st.vals[a] || (far ? lowest(st.cand[a]) : 1)
      // The smaller one keeps what's under `top`, the bigger one what's over `low`.
      const offA = ruleOut(st, [a], allBits(n) & ~allBits(top - 1))
      if (offA) return { grade, ...(st.vals[b] || top < n ? {} : { plain: ENDS(n) }), off: offA, cells: [a, b], uses: [a, b], why: () => `${Cap(place(n, a))} is smaller than ${place(n, b)}, which is ${st.vals[b] ? top : `${top} at most`}. So it can’t be ${either(valuesIn(offA[0][1]))}.` }
      const offB = ruleOut(st, [b], allBits(low))
      if (offB) return { grade, ...(st.vals[a] || low > 1 ? {} : { plain: ENDS(n) }), off: offB, cells: [a, b], uses: [a, b], why: () => `${Cap(place(n, b))} is bigger than ${place(n, a)}, which is ${st.vals[a] ? low : `${low} at least`}. So it can’t be ${either(valuesIn(offB[0][1]))}.` }
    }
    return null
  },
})
const ENDS = (n: number) => `The smaller side of a sign is never ${n}, and the bigger side is never 1.`
const Cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function cageHolds(op: CageOp, target: number, vs: readonly number[]): boolean {
  switch (op) {
    case '': return vs[0] === target
    case '+': return vs.reduce((a, b) => a + b, 0) === target
    case '×': return vs.reduce((a, b) => a * b, 1) === target
    case '−': return Math.abs(vs[0] - vs[1]) === target
    case '÷': return Math.max(...vs) === target * Math.min(...vs)
  }
}

/** Every way to fill a cage from the numbers each of its squares may take, with no number twice in a row or column. */
export function cageWays(n: number, cage: Cage, may: readonly number[]): number[][] {
  const out: number[][] = [], vs: number[] = []
  const { cells, op, target } = cage
  const go = (k: number, sum: number, product: number) => {
    if (k === cells.length) { if (cageHolds(op, target, vs)) out.push([...vs]); return }
    for (let m = may[k]; m; m &= m - 1) {
      const v = lowest(m)
      if (op === '+' && sum + v > target) break
      if (op === '×' && target % (product * v)) continue
      if (vs.some((x, j) => x === v && (Math.floor(cells[j] / n) === Math.floor(cells[k] / n) || cells[j] % n === cells[k] % n))) continue
      vs.push(v)
      go(k + 1, sum + v, product * v)
      vs.pop()
    }
  }
  go(0, 0, 1)
  return out
}

export const cageLabel = (c: Cage) => `${c.target}${c.op}`
const nameCage = (n: number, c: Cage) => `the ${cageLabel(c)} cage at ${place(n, c.cells[0])}`

/** What a cage's sums leave possible. Without `far`, only from the numbers already placed in it. */
const byCage = (n: number, cages: readonly Cage[], far: boolean, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const c of cages) {
      if (c.cells.every((i) => st.vals[i])) continue
      const may = c.cells.map((i) => (st.vals[i] ? bit(st.vals[i]) : far ? st.cand[i] : allBits(n)))
      const ways = cageWays(n, c, may)
      const off: [number, number][] = []
      for (const [k, i] of c.cells.entries()) {
        const keep = ways.reduce((m, w) => m | bit(w[k]), 0)
        off.push(...(ruleOut(st, [i], allBits(n) & ~keep) ?? []))
      }
      if (!off.length) continue
      return { grade, off, cells: c.cells, uses: c.cells, why: () => whyCage(n, c, ways, far) }
    }
    return null
  },
})
function whyCage(n: number, c: Cage, ways: number[][], far: boolean): string {
  if (c.op === '') return `${Cap(place(n, c.cells[0]))} is a cage of its own, so it’s ${c.target}.`
  const sets = [...new Set(ways.map((w) => list([...w].sort((a, b) => a - b))))]
  const it = nameCage(n, c), start = far ? `With what’s been ruled out, ${it}` : Cap(it)
  if (sets.length <= 3) return `${start} can only be ${sets.length === 1 ? sets[0] : `${sets.slice(0, -1).join(', or ')}, or ${sets.at(-1)}`}. That limits each of its squares.`
  return `${start} can’t use some numbers: no way of making ${c.target} has them there.`
}

/** A number that every way of filling a cage puts in the same line: the rest of the line can't have it. */
const cageLine = (n: number, cages: readonly Cage[], units: Rules['topo']['units'], grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const c of cages) {
      if (c.cells.length < 2 || c.cells.every((i) => st.vals[i])) continue
      const ways = cageWays(n, c, c.cells.map((i) => st.cand[i]))
      if (!ways.length) continue
      for (const u of units) {
        const inside = c.cells.map((i, k) => (u.cells.includes(i) ? k : -1)).filter((k) => k >= 0)
        if (inside.length < 2) continue
        const always = ways.reduce((m, w) => m & inside.reduce((x, k) => x | bit(w[k]), 0), allBits(n))
        if (!always) continue
        const off = ruleOut(st, u.cells.filter((i) => !c.cells.includes(i)), always)
        if (off) return { grade, off, cells: c.cells, uses: c.cells, why: () => `However ${nameCage(n, c)} is filled, it has ${list(valuesIn(always))} in ${u.name}. So no other square in ${u.name} is ${either(valuesIn(always))}.` }
      }
    }
    return null
  },
})

/** Buildings seen along a line of heights: one shows when it's taller than all before it. */
export function seen(heights: readonly number[]): number {
  let top = 0, k = 0
  for (const h of heights) if (h > top) { top = h; k++ }
  return k
}

interface Look { cells: number[]; clue: number; from: string; line: string }
/** Every clue, with the squares it looks along, nearest first. */
export function looks(n: number, e: Edges): Look[] {
  const ix = Array.from({ length: n }, (_, i) => i)
  return ix.flatMap((k): Look[] => [
    { cells: ix.map((r) => r * n + k), clue: e.top[k], from: 'the top', line: `column ${k + 1}` },
    { cells: ix.map((r) => (n - 1 - r) * n + k), clue: e.bottom[k], from: 'the bottom', line: `column ${k + 1}` },
    { cells: ix.map((c) => k * n + c), clue: e.left[k], from: 'the left', line: `row ${k + 1}` },
    { cells: ix.map((c) => k * n + n - 1 - c), clue: e.right[k], from: 'the right', line: `row ${k + 1}` },
  ]).filter((x) => x.clue > 0)
}
const buildings = (k: number) => (k === 1 ? '1 building' : `${k} buildings`)

/** What a clue says before anything is placed. */
const byClue = (n: number, e: Edges, grade: Grade): Technique => {
  const all = looks(n, e)
  return {
    grade,
    find: (st) => {
      for (const { cells, clue, from, line } of all) {
        const off: [number, number][] = []
        for (const [k, i] of cells.entries()) {
          const keep = clue === 1 ? (k === 0 ? bit(n) : allBits(n - 1)) : allBits(Math.min(n, n - clue + 1 + k))
          off.push(...(ruleOut(st, [i], allBits(n) & ~keep) ?? []))
        }
        if (!off.length) continue
        return {
          grade, off, cells, uses: [],
          why: () => (clue === 1 ? `Only 1 building shows from ${from} of ${line}, so the tallest, ${n}, comes first there.`
            : clue === n ? `All ${n} buildings show from ${from} of ${line}, so they go up one at a time: 1 to ${n}.`
            : `${buildings(clue)} show from ${from} of ${line}, so the first is ${n - clue + 1} at most, the second ${n - clue + 2} at most, and so on.`),
        }
      }
      return null
    },
  }
}

/** Each way a line can go, checked against its clues. */
const byLine = (n: number, e: Edges, grade: Grade): Technique => {
  const lines = [...new Set(looks(n, e).map((x) => x.line))].map((line) => {
    const both = looks(n, e).filter((x) => x.line === line)
    const cells = [...both[0].cells].sort((a, b) => a - b)
    const clue = (from: string[]) => both.find((x) => from.includes(x.from))?.clue ?? 0
    const words = both.map((x) => `${x.clue} showing from ${x.from}`).join(' and ')
    return { line, cells, words, near: clue(['the top', 'the left']), far: clue(['the bottom', 'the right']) }
  })
  return {
    grade,
    find: (st) => {
      for (const { line, cells, words, near, far } of lines) {
        if (cells.every((i) => st.vals[i])) continue
        const keep = cells.map(() => 0), hs: number[] = []
        const go = (k: number, used: number) => {
          if (k === n) {
            if ((!near || seen(hs) === near) && (!far || seen([...hs].reverse()) === far)) hs.forEach((h, j) => { keep[j] |= bit(h) })
            return
          }
          for (let m = st.cand[cells[k]] & ~used; m; m &= m - 1) { const v = lowest(m); hs.push(v); go(k + 1, used | bit(v)); hs.pop() }
        }
        go(0, 0)
        const off = cells.flatMap((i, k) => ruleOut(st, [i], allBits(n) & ~keep[k]) ?? [])
        if (!off.length) continue
        const [cell, mask] = off[0]
        return { grade, off, cells, uses: cells, why: () => `Try the ways ${line} can still go. With ${words}, ${place(n, cell)} can’t be ${either(valuesIn(mask))}${off.length > 1 ? ', and other squares there lose numbers too' : ''}.` }
      }
      return null
    },
  }
}

// ---------- a puzzle's rules, for each solver ----------

/** The puzzle as the reasoning solver sees it, plainest steps first. */
export function rulesOf(p: Pick<SquarePuzzle, 'kind' | 'n' | 'box' | 'signs' | 'cages' | 'edges'>): Rules {
  const { n } = p, topo = topoOf(n, p.box)
  const pairs = (g: Grade): Technique[] => [nakedGroup(topo, 2, g), hiddenPair(topo, g), crossed(topo, g)]
  switch (p.kind) {
    case 'sudoku': return { topo, techniques: [
      onlyPlace(topo, 1), onlyNumber(topo, 2), lockedIn(topo, 3), nakedGroup(topo, 2, 3), hiddenPair(topo, 4), nakedGroup(topo, 3, 4), crossed(topo, 4),
    ] }
    case 'futoshiki': return { topo, techniques: [
      onlyPlace(topo, 1), onlyNumber(topo, 1), bySigns(n, p.signs!, false, 1), bySigns(n, p.signs!, true, 2), ...pairs(3),
    ] }
    case 'calcudoku': return { topo, techniques: [
      onlyPlace(topo, 1), onlyNumber(topo, 1), byCage(n, p.cages!, false, 1), byCage(n, p.cages!, true, 2), cageLine(n, p.cages!, topo.units, 3), ...pairs(3),
    ] }
    case 'skyscrapers': return { topo, techniques: [
      onlyPlace(topo, 1), onlyNumber(topo, 1), byClue(n, p.edges!, 1), byLine(n, p.edges!, 2), ...pairs(3),
    ] }
  }
}

/** The rules as a yes or no for one number in one square, for counting solutions. Written apart from the steps above. */
export function fitsOf(p: SquarePuzzle): Fits {
  const { n, box, signs = [], cages = [], edges } = p
  const cageAt = new Map(cages.flatMap((c) => c.cells.map((i) => [i, c] as const)))
  // The longest run of smaller squares under each one, and of bigger ones over it.
  const chain = (of: 0 | 1) => {
    const deep = (i: number): number => Math.max(0, ...signs.filter((s) => s[of] === i).map((s) => 1 + deep(s[1 - of])))
    return Array.from({ length: n * n }, (_, i) => (signs.length ? deep(i) : 0))
  }
  const under = chain(1), over = chain(0)
  return (vals, cell, v) => {
    const r = Math.floor(cell / n), c = cell % n
    for (let k = 0; k < n; k++) if ((k !== c && vals[r * n + k] === v) || (k !== r && vals[k * n + c] === v)) return false
    if (box) {
      const [h, w] = box, r0 = r - (r % h), c0 = c - (c % w)
      for (let y = r0; y < r0 + h; y++) for (let x = c0; x < c0 + w; x++) if (y * n + x !== cell && vals[y * n + x] === v) return false
    }
    if (v <= under[cell] || v > n - over[cell]) return false
    for (const [a, b] of signs) {
      if (a === cell && vals[b] && vals[b] <= v) return false
      if (b === cell && vals[a] && vals[a] >= v) return false
    }
    const cage = cageAt.get(cell)
    if (cage) {
      const vs = cage.cells.map((i) => (i === cell ? v : vals[i]))
      const set = vs.filter((x) => x)
      if (set.length === vs.length) { if (!cageHolds(cage.op, cage.target, vs)) return false }
      else if (cage.op === '+' && set.reduce((a, b) => a + b, 0) >= cage.target) return false
      else if (cage.op === '×' && cage.target % set.reduce((a, b) => a * b, 1)) return false
    }
    if (edges) {
      const at = (i: number) => (i === cell ? v : vals[i])
      const col = Array.from({ length: n }, (_, k) => at(k * n + c)), row = Array.from({ length: n }, (_, k) => at(r * n + k))
      for (const [line, clue] of [[col, edges.top[c]], [[...col].reverse(), edges.bottom[c]], [row, edges.left[r]], [[...row].reverse(), edges.right[r]]] as const) {
        if (!clue) continue
        const gap = line.indexOf(0), known = gap === -1 ? line : line.slice(0, gap), k = seen(known)
        // Too many already, or too few even if every taller one left were to show.
        if (k > clue || k + n - Math.max(0, ...known) < clue) return false
      }
    }
    return true
  }
}

/** One solution exactly, by counting. */
export const isUnique = (p: SquarePuzzle) => run(counting(p.n, p.givens, fitsOf(p))) === 1

// ---------- making one ----------

/** A full square in which every unit has each number once, filled at random. */
function fill(n: number, box: [number, number] | undefined, r: Rng): number[] {
  const topo = topoOf(n, box)
  for (;;) {
    const vals = Array<number>(n * n).fill(0), cand = Array<number>(n * n).fill(allBits(n))
    let stuck = false
    for (let k = 0; k < n * n && !stuck; k++) {
      // The most limited square next; ties at random.
      let best = -1, size = 99, ties = 0
      for (let i = 0; i < n * n; i++) {
        if (vals[i]) continue
        let c = 0
        for (let m = cand[i]; m; m &= m - 1) c++
        if (c < size) { size = c; best = i; ties = 1 } else if (c === size && r.int(0, ties++) === 0) best = i
      }
      if (size === 0) { stuck = true; break }
      const v = r.pick(valuesIn(cand[best]))
      vals[best] = v
      for (const j of topo.peers[best]) cand[j] &= ~bit(v)
    }
    if (!stuck) return vals
  }
}

const COUNT_AT_MOST = 6000

/** Neighbors in the square, each pair once. */
const neighbors = (n: number): [number, number][] => Array.from({ length: n * n }, (_, i) => i)
  .flatMap((i): [number, number][] => [...(i % n < n - 1 ? [[i, i + 1] as [number, number]] : []), ...(i < n * (n - 1) ? [[i, i + n] as [number, number]] : [])])

function cut(n: number, solution: readonly number[], r: Rng, grade: Grade): Cage[] {
  const cageOf = Array<number>(n * n).fill(-1), cages: number[][] = []
  const big = n === 4 ? 3 : grade === 1 ? 3 : 4
  for (const i of r.shuffle(Array.from({ length: n * n }, (_, k) => k))) {
    if (cageOf[i] !== -1) continue
    const cells = [i]
    cageOf[i] = cages.length
    const want = r.pick(grade === 1 ? [1, 2, 2, 2, 3] : big === 3 ? [2, 2, 2, 3, 3] : [2, 2, 3, 3, 4])
    while (cells.length < want) {
      const next = cells.flatMap((c) => [c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1, c - n, c + n]).filter((c) => c >= 0 && c < n * n && cageOf[c] === -1)
      if (!next.length) break
      const c = r.pick(next)
      cells.push(c)
      cageOf[c] = cages.length
    }
    cages.push(cells)
  }
  return cages.map((cells): Cage => {
    cells.sort((a, b) => a - b)
    const vs = cells.map((i) => solution[i])
    if (vs.length === 1) return { cells, op: '', target: vs[0] }
    const sum = vs.reduce((a, b) => a + b, 0), product = vs.reduce((a, b) => a * b, 1)
    const ops: [CageOp, number][] = [['+', sum], ['×', product]]
    if (vs.length === 2) {
      const [lo, hi] = [Math.min(...vs), Math.max(...vs)]
      ops.push(['−', hi - lo], ['−', hi - lo])
      if (hi % lo === 0) ops.push(['÷', hi / lo], ['÷', hi / lo])
    }
    const [op, target] = r.pick(ops)
    return { cells, op, target }
  }).sort((a, b) => a.cells[0] - b.cells[0])
}

/**
 * One try at a puzzle of this size and grade: null when this answer doesn't
 * make one. It yields between checks, none longer than a few milliseconds.
 */
export function* trySquare(kind: SquareKind, n: number, grade: Grade, r: Rng): Generator<void, SquarePuzzle | null> {
  const box = kind === 'sudoku' ? BOX[n] : undefined
  const solution = fill(n, box, r)
  const p: SquarePuzzle = { kind, n, grade, givens: Array<number>(n * n).fill(0), solution, ...(box ? { box } : {}) }
  yield
  // Takes clues away one at a time, keeping each cut only if the puzzle can still be done.
  function* strip(cuts: readonly (() => () => void)[]): Generator<void, void> {
    for (const cutOne of cuts) {
      const back = cutOne()
      if (!solve(rulesOf(p), p.givens, grade)) back()
      yield
    }
  }
  const dropGiven = (i: number) => () => { const v = p.givens[i]; p.givens[i] = 0; return () => { p.givens[i] = v } }
  const cells = r.shuffle(Array.from({ length: n * n }, (_, i) => i))
  if (kind === 'sudoku') {
    p.givens = [...solution]
    // A gentle one keeps more numbers than it needs; stopping early also keeps every square quick to find.
    const keep = grade === 1 ? { 4: 6, 6: 14, 9: 36 }[n]! : 0
    yield* strip(cells.slice(0, n * n - keep).map(dropGiven))
  } else if (kind === 'futoshiki') {
    p.givens = [...solution]
    p.signs = neighbors(n).map(([a, b]) => (solution[a] < solution[b] ? [a, b] : [b, a]))
    // Numbers go first, so the signs do the work; then the signs it can do without.
    yield* strip(cells.map(dropGiven))
    const spare = r.shuffle(p.signs)
    yield* strip((grade === 1 ? spare.slice(0, spare.length >> 1) : spare).map((s) => () => { const old = p.signs!; p.signs = old.filter((x) => x !== s); return () => { p.signs = old } }))
  } else if (kind === 'skyscrapers') {
    const ix = Array.from({ length: n }, (_, i) => i)
    const col = (c: number) => ix.map((k) => solution[k * n + c]), row = (k: number) => ix.map((c) => solution[k * n + c])
    p.edges = { top: ix.map((c) => seen(col(c))), bottom: ix.map((c) => seen(col(c).reverse())), left: ix.map((k) => seen(row(k))), right: ix.map((k) => seen(row(k).reverse())) }
    p.givens = [...solution]
    yield* strip(cells.map(dropGiven))
    const spots = r.shuffle(ix.flatMap((k) => (['top', 'bottom', 'left', 'right'] as const).map((side) => ({ side, k }))))
    yield* strip((grade === 1 ? spots.slice(0, n) : spots).map(({ side, k }) => () => { const v = p.edges![side][k]; p.edges![side][k] = 0; return () => { p.edges![side][k] = v } }))
    // A number or two on the board is fine; more, and the clues around it have little left to do.
    if (p.givens.filter((v) => v).length > (grade === 1 ? 2 : 1)) return null
  } else {
    p.cages = cut(n, solution, r, grade)
    yield
  }
  const got = solve(rulesOf(p), p.givens, grade)
  if (!got || got.grade !== grade) return null
  yield
  // A board that takes very long to count is let go, and another tried: that's quicker.
  return (yield* counting(n, p.givens, fitsOf(p), 2, COUNT_AT_MOST)) === 1 ? p : null
}

// ---------- in words ----------

/** Clues that aren't in any square, in words. */
export function spokenClues(p: SquarePuzzle): string[] {
  const { edges, cages } = p
  if (edges) {
    const side = (name: string, xs: number[], line: string) => xs.flatMap((x, i) => (x ? [`${line} ${i + 1}, ${x} from ${name}`] : []))
    return [...side('the top', edges.top, 'column'), ...side('the bottom', edges.bottom, 'column'), ...side('the left', edges.left, 'row'), ...side('the right', edges.right, 'row')]
  }
  return cages ? cages.map((c) => `${cageLabel(c)}: ${c.cells.map((i) => place(p.n, i)).join('; ')}`) : []
}

export type { State, Step }
