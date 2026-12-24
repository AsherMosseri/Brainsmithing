// The number-grid puzzles (Sudoku, Futoshiki, Calcudoku, Skyscrapers) as one
// thing: a square where each row and column holds every number once, plus each
// kind's own rules. This file has the squares, the numbers still possible in
// each, and the solver that works like a person: it only ever takes a step it
// can explain, the plainest one there is. How hard a puzzle is comes from the
// hardest step that solver needs (decision 173). It never guesses, so a puzzle
// it finishes has exactly one solution; count.ts proves that a second way.

/** How hard a step is, and so a puzzle: 1 is the plainest. */
export type Grade = 1 | 2 | 3 | 4

export interface Unit { name: string; cells: readonly number[]; kind: 'row' | 'column' | 'box' }

export interface Topo {
  n: number
  units: readonly Unit[]
  /** Each square's units, and the squares that share one with it. */
  unitsOf: readonly (readonly Unit[])[]
  peers: readonly (readonly number[])[]
}

/** The numbers placed (0 for none), and the ones each square could still take, as bits. */
export interface State { vals: number[]; cand: number[] }

/** One step of reasoning: numbers ruled out, or one placed. */
export interface Step {
  grade: Grade
  place?: { cell: number; v: number }
  /** Numbers ruled out: a square and the bits it loses. */
  off?: [cell: number, mask: number][]
  /** The squares to point at. */
  cells: readonly number[]
  /** Every square whose numbers the reasoning rests on, and which numbers (all of them when it's not set). A hint uses them to leave out steps that don't matter. */
  uses: readonly number[]
  mask?: number
  why: () => string
  /** A shorter thing to say for all the steps like it at once, when each on its own is plain. */
  plain?: string
}

export interface Technique { grade: Grade; find: (st: State) => Step | null }

/** A puzzle's rules as the solver sees them: the squares, and the steps that can be taken, plainest first. */
export interface Rules { topo: Topo; techniques: readonly Technique[] }

export const bit = (v: number) => 1 << (v - 1)
export const allBits = (n: number) => (1 << n) - 1
export const bitCount = (m: number) => { let c = 0; for (; m; m &= m - 1) c++; return c }
export const valuesIn = (m: number): number[] => { const out: number[] = []; for (let v = 1; m; v++, m >>= 1) if (m & 1) out.push(v); return out }
export const lowest = (m: number) => 32 - Math.clz32(m & -m)
export const highest = (m: number) => 32 - Math.clz32(m)

/** "2", "2 and 5", "2, 3 and 5" */
export const list = (xs: readonly (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const either = (xs: readonly (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`)
export const place = (n: number, cell: number) => `row ${Math.floor(cell / n) + 1}, column ${(cell % n) + 1}`

const BOX_ROWS: Record<number, string[]> = { 2: ['top', 'bottom'], 3: ['top', 'middle', 'bottom'] }
const BOX_COLS: Record<number, string[]> = { 2: ['left', 'right'], 3: ['left', 'middle', 'right'] }
const boxName = (r: number, c: number, rows: number, cols: number) => {
  const a = BOX_ROWS[rows][r], b = BOX_COLS[cols][c]
  return a === b ? 'the middle box' : `the ${a} ${b} box`
}

const made = new Map<string, Topo>()
/** The square's rows and columns, and its boxes when it has them (`box` is one box's height and width). */
export function topoOf(n: number, box?: readonly [number, number]): Topo {
  const key = `${n}:${box?.join('x') ?? ''}`
  const old = made.get(key)
  if (old) return old
  const ix = Array.from({ length: n }, (_, i) => i)
  const units: Unit[] = [
    ...ix.map((r): Unit => ({ name: `row ${r + 1}`, kind: 'row', cells: ix.map((c) => r * n + c) })),
    ...ix.map((c): Unit => ({ name: `column ${c + 1}`, kind: 'column', cells: ix.map((r) => r * n + c) })),
  ]
  if (box) {
    const [h, w] = box, rows = n / h, cols = n / w
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      units.push({ name: boxName(r, c, rows, cols), kind: 'box', cells: ix.map((i) => (r * h + Math.floor(i / w)) * n + c * w + (i % w)) })
    }
  }
  const cells = Array.from({ length: n * n }, (_, i) => i)
  const unitsOf = cells.map((i) => units.filter((u) => u.cells.includes(i)))
  const peers = cells.map((i) => [...new Set(unitsOf[i].flatMap((u) => u.cells))].filter((j) => j !== i))
  const topo = { n, units, unitsOf, peers }
  made.set(key, topo)
  return topo
}

/** The state from the numbers on the board: each square's candidates are what its row, column and box leave. */
export function stateOf(topo: Topo, vals: readonly number[]): State {
  const all = allBits(topo.n)
  const cand = vals.map((v, i) => {
    if (v) return bit(v)
    let m = all
    for (const j of topo.peers[i]) if (vals[j]) m &= ~bit(vals[j])
    return m
  })
  return { vals: [...vals], cand }
}

/** Takes a step, changing the state. */
export function take(topo: Topo, st: State, s: Step): void {
  if (s.place) {
    const { cell, v } = s.place
    st.vals[cell] = v
    st.cand[cell] = bit(v)
    for (const j of topo.peers[cell]) if (!st.vals[j]) st.cand[j] &= ~bit(v)
  }
  for (const [cell, mask] of s.off ?? []) st.cand[cell] &= ~mask
}

export const finished = (st: State) => st.vals.every((v) => v !== 0)
const broken = (st: State) => st.cand.some((m) => m === 0)

/** The plainest step there is from here, up to a grade; null when there is none. */
export function nextStep(rules: Rules, st: State, upTo: Grade = 4): Step | null {
  for (const t of rules.techniques) {
    if (t.grade > upTo) break
    const s = t.find(st)
    if (s) return s
  }
  return null
}

/**
 * Solves by steps up to a grade. The grade that comes back is the hardest step
 * needed: a plainer step is always taken first, and ruling numbers out never
 * takes a step away, so a puzzle that needs a hard one can't be done without.
 * Null when it gets stuck or the numbers contradict each other.
 */
export function solve(rules: Rules, vals: readonly number[], upTo: Grade = 4): { vals: number[]; grade: Grade } | null {
  const st = stateOf(rules.topo, vals)
  let grade: Grade = 1
  while (!finished(st)) {
    const s = nextStep(rules, st, upTo)
    if (!s) return null
    if (s.grade > grade) grade = s.grade
    take(rules.topo, st, s)
    if (broken(st)) return null
  }
  return { vals: st.vals, grade }
}

// ---------- steps that work in any of these puzzles ----------

/** A number that has one place left in a row, column or box. */
export const onlyPlace = (topo: Topo, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    // Boxes first, then rows and columns: a box is the easiest to look over.
    for (let k = topo.units.length - 1; k >= 0; k--) {
      const u = topo.units[k]
      let once = 0, twice = 0
      for (const i of u.cells) { twice |= once & st.cand[i]; once |= st.cand[i] }
      const single = once & ~twice
      if (!single) continue
      for (const i of u.cells) {
        if (st.vals[i] || !(st.cand[i] & single)) continue
        const v = lowest(st.cand[i] & single)
        return { grade, place: { cell: i, v }, cells: u.cells, uses: u.cells, mask: bit(v), why: () => `In ${u.name}, ${v} has only one place left: ${place(topo.n, i)}.` }
      }
    }
    return null
  },
})

/** A square that only one number still fits. */
export const onlyNumber = (topo: Topo, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (let i = 0; i < st.cand.length; i++) {
      const m = st.cand[i]
      if (st.vals[i] || !m || m & (m - 1)) continue
      const v = lowest(m)
      return { grade, place: { cell: i, v }, cells: [i], uses: [i], why: () => `Only ${v} still fits in ${place(topo.n, i)}. Every other number is ruled out there.` }
    }
    return null
  },
})

/** Rules `mask` out of the cells given; null when it's gone from all of them already. */
const ruleOut = (st: State, cells: Iterable<number>, mask: number): [number, number][] | null => {
  const off: [number, number][] = []
  for (const i of cells) if (!st.vals[i] && st.cand[i] & mask) off.push([i, st.cand[i] & mask])
  return off.length ? off : null
}

/** In one unit, a number's places all lie in a second unit, so the rest of that one can't have it. */
export const lockedIn = (topo: Topo, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const u of topo.units) for (let v = 1; v <= topo.n; v++) {
      const at = u.cells.filter((i) => !st.vals[i] && st.cand[i] & bit(v))
      if (at.length < 2 || at.length > 3) continue
      for (const o of topo.unitsOf[at[0]]) {
        if (o === u || !at.every((i) => o.cells.includes(i))) continue
        const off = ruleOut(st, o.cells.filter((i) => !u.cells.includes(i)), bit(v))
        if (off) return { grade, off, cells: at, uses: u.cells, mask: bit(v), why: () => `In ${u.name}, ${v} can only go where it meets ${o.name}. So no other square in ${o.name} is ${v}.` }
      }
    }
    return null
  },
})

/** Groups of `k` from a list, in order. */
function* groups<T>(xs: readonly T[], k: number, from = 0): Generator<T[]> {
  if (k === 0) { yield []; return }
  for (let i = from; i <= xs.length - k; i++) for (const rest of groups(xs, k - 1, i + 1)) yield [xs[i], ...rest]
}

const COUNT = ['', '', 'two', 'three']

/** Two squares (or three) with only the same two numbers (or three) between them: the rest of the unit can't have those. */
export const nakedGroup = (topo: Topo, k: 2 | 3, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const u of topo.units) {
      const open = u.cells.filter((i) => !st.vals[i])
      if (open.length <= k) continue
      for (const g of groups(open.filter((i) => bitCount(st.cand[i]) <= k), k)) {
        const m = g.reduce((a, i) => a | st.cand[i], 0)
        if (bitCount(m) !== k) continue
        const off = ruleOut(st, open.filter((i) => !g.includes(i)), m)
        if (off) return { grade, off, cells: g, uses: g, why: () => `In ${u.name}, ${COUNT[k]} squares can only hold ${list(valuesIn(m))}, so those numbers are used up there. No other square in ${u.name} is ${either(valuesIn(m))}.` }
      }
    }
    return null
  },
})

/** Two numbers with only the same two places in a unit: those squares hold nothing else. */
export const hiddenPair = (topo: Topo, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    for (const u of topo.units) {
      const open = u.cells.filter((i) => !st.vals[i])
      if (open.length <= 2) continue
      const spots = new Map<number, number[]>()
      for (let v = 1; v <= topo.n; v++) { const at = open.filter((i) => st.cand[i] & bit(v)); if (at.length === 2) spots.set(v, at) }
      for (const [a, b] of groups([...spots.keys()], 2)) {
        const at = spots.get(a)!, bt = spots.get(b)!
        if (at[0] !== bt[0] || at[1] !== bt[1]) continue
        const off = ruleOut(st, at, allBits(topo.n) & ~(bit(a) | bit(b)))
        if (off) return { grade, off, cells: at, uses: u.cells, mask: bit(a) | bit(b), why: () => `In ${u.name}, ${a} and ${b} can only go in the same two squares, ${place(topo.n, at[0])} and ${place(topo.n, at[1])}. So nothing else goes in those two.` }
      }
    }
    return null
  },
})

/** A number with the same two places in two rows (or columns): it's used up in the two lines that cross them. */
export const crossed = (topo: Topo, grade: Grade): Technique => ({
  grade,
  find: (st) => {
    const { n } = topo
    for (const kind of ['row', 'column'] as const) {
      const lines = topo.units.filter((u) => u.kind === kind), others = topo.units.filter((u) => u.kind === (kind === 'row' ? 'column' : 'row'))
      const across = (i: number) => (kind === 'row' ? i % n : Math.floor(i / n))
      for (let v = 1; v <= n; v++) {
        const two = lines.map((u) => ({ u, at: u.cells.filter((i) => !st.vals[i] && st.cand[i] & bit(v)) })).filter((x) => x.at.length === 2)
        for (const [a, b] of groups(two, 2)) {
          if (across(a.at[0]) !== across(b.at[0]) || across(a.at[1]) !== across(b.at[1])) continue
          const x = others[across(a.at[0])], y = others[across(a.at[1])], corner = [...a.at, ...b.at]
          const off = ruleOut(st, [...x.cells, ...y.cells].filter((i) => !corner.includes(i)), bit(v))
          if (off) return { grade, off, cells: corner, uses: [...a.u.cells, ...b.u.cells], mask: bit(v), why: () => `In ${a.u.name} and ${b.u.name}, ${v} can only go in ${x.name} or ${y.name}. Each of those gets one of them, so no other square in ${x.name} or ${y.name} is ${v}.` }
        }
      }
    }
    return null
  },
})

export { groups, ruleOut }
