// The 24 game's solver: four numbers, + − × ÷ and brackets, each number used
// once, exact fractions throughout. It works in two independent ways, and the
// tests hold them to each other:
//   solve() builds every expression from the numbers up and keeps the
//   different ones that make 24, to grade a puzzle;
//   wayFrom() merges two tiles at a time, as the learner does, and finds the
//   plainest way on from any position, for hints and "Show a way".

import { fadd, fcmp, fdiv, feq, fmul, frac, fsub, plainFrac, showFrac, type Frac } from '../gen/frac.ts'

export const TARGET = 24
export const GOAL = frac(TARGET)
const ZERO = frac(0)
const ONE = frac(1)

export type Op = '+' | '−' | '×' | '÷'
export const OPS: readonly Op[] = ['+', '−', '×', '÷']

/** a op b, or null for a division by zero. */
export function apply(a: Frac, op: Op, b: Frac): Frac | null {
  switch (op) {
    case '+': return fadd(a, b)
    case '−': return fsub(a, b)
    case '×': return fmul(a, b)
    case '÷': return b.p === 0n ? null : fdiv(a, b)
  }
}

// ---------- every solution ----------

/**
 * An expression in one standard form, so that the same calculation written
 * another way round is one expression: a run of + and − is a flat list of
 * terms, a run of × and ÷ a flat list of factors, each in a fixed order.
 * Values are never negative. A difference is always the bigger take away the
 * smaller, which loses nothing: any way to 24 through a negative number is the
 * same calculation as one without.
 */
interface Expr {
  v: Frac
  text: string
  /** The parts of a sum (`up`: added) or product (`up`: multiplied); a plain number has neither. */
  sum?: Part[]
  product?: Part[]
  /** What the calculation uses, anywhere inside it. */
  sub: boolean
  div: boolean
  fraction: boolean
}
interface Part { up: boolean; e: Expr }

const number = (n: number): Expr => ({ v: frac(n), text: `${n}`, sub: false, div: false, fraction: false })

const inOrder = (parts: Part[]): Part[] =>
  parts.slice().sort((a, b) => Number(b.up) - Number(a.up) || fcmp(b.e.v, a.e.v) || (a.e.text < b.e.text ? -1 : a.e.text > b.e.text ? 1 : 0))

function build(kind: 'sum' | 'product', v: Frac, list: Part[]): Expr {
  const parts = inOrder(list)
  const [plus, minus] = kind === 'sum' ? [' + ', ' − '] : [' × ', ' ÷ ']
  const text = parts.map(({ up, e }, i) => (i ? (up ? plus : minus) : '') + (kind === 'product' && e.sum ? `(${e.text})` : e.text)).join('')
  const down = parts.some((p) => !p.up)
  return {
    v, text, [kind]: parts,
    sub: (kind === 'sum' && down) || parts.some((p) => p.e.sub),
    div: (kind === 'product' && down) || parts.some((p) => p.e.div),
    fraction: v.q !== 1n || parts.some((p) => p.e.fraction),
  }
}

const turned = (parts: Part[], keep: boolean) => (keep ? parts : parts.map((p) => ({ ...p, up: !p.up })))
/** Taking away nothing is adding it, and dividing by one is multiplying by it. */
const settle = (parts: Part[], same: Frac) => parts.map((p) => (!p.up && feq(p.e.v, same) ? { ...p, up: true } : p))
const terms = (e: Expr): Part[] => e.sum ?? [{ up: true, e }]
const factors = (e: Expr): Part[] => e.product ?? [{ up: true, e }]

const plus = (a: Expr, b: Expr) => build('sum', fadd(a.v, b.v), [...terms(a), ...terms(b)])
function apart(a: Expr, b: Expr): Expr {
  const [big, small] = fcmp(a.v, b.v) >= 0 ? [a, b] : [b, a]
  return build('sum', fsub(big.v, small.v), settle([...terms(big), ...turned(terms(small), false)], ZERO))
}
const times = (a: Expr, b: Expr) => build('product', fmul(a.v, b.v), [...factors(a), ...factors(b)])
const over = (a: Expr, b: Expr) => build('product', fdiv(a.v, b.v), settle([...factors(a), ...turned(factors(b), false)], ONE))

export interface Solution {
  /** The whole calculation, like "8 ÷ (3 − 8 ÷ 3)". */
  text: string
  sub: boolean
  div: boolean
  /** It passes through a number that isn't whole. */
  fraction: boolean
}

/** Every different way to make 24 from the numbers, each used once. */
export function solve(numbers: readonly number[]): Solution[] {
  const full = (1 << numbers.length) - 1
  const made: Map<string, Expr>[] = Array.from({ length: full + 1 }, () => new Map())
  numbers.forEach((n, i) => { const e = number(n); made[1 << i].set(e.text, e) })
  for (let set = 1; set <= full; set++) {
    // With every number in, only 24 is worth writing out.
    const wanted = set === full ? (v: Frac) => feq(v, GOAL) : () => true
    const keep = (e: Expr) => { made[set].set(e.text, e) }
    // Each split of the set in two, once.
    for (let left = (set - 1) & set; left > 0; left = (left - 1) & set) {
      const right = set ^ left
      if (left < right) continue
      for (const a of made[left].values()) for (const b of made[right].values()) {
        if (wanted(fadd(a.v, b.v))) keep(plus(a, b))
        if (wanted(fcmp(a.v, b.v) >= 0 ? fsub(a.v, b.v) : fsub(b.v, a.v))) keep(apart(a, b))
        if (wanted(fmul(a.v, b.v))) keep(times(a, b))
        if (b.v.p !== 0n && wanted(fdiv(a.v, b.v))) keep(over(a, b))
        if (a.v.p !== 0n && wanted(fdiv(b.v, a.v))) keep(over(b, a))
      }
    }
  }
  return [...made[full].values()].map(({ text, sub, div, fraction }) => ({ text, sub, div, fraction }))
}

// ---------- the plainest way on ----------

export interface Step { a: Frac; op: Op; b: Frac; out: Frac }

export const stepText = (s: Step) => `${showFrac(s.a)} ${s.op} ${showFrac(s.b)}`

const COST: Record<Op, number> = { '+': 1, '×': 1, '−': 2, '÷': 3 }
/** Fractions and negative numbers are a last resort, then big numbers. */
const costOf = (op: Op, out: Frac) => COST[op] + (out.q !== 1n ? 20 : 0) + (out.p < 0n ? 20 : 0) + (out.p > 100n ? 2 : 0)

interface Way { cost: number; steps: Step[] }

const DEAD: Way = { cost: Infinity, steps: [] }

function search(tiles: readonly Frac[], seen: Map<string, Way>): Way {
  if (tiles.length === 1) return feq(tiles[0], GOAL) ? { cost: 0, steps: [] } : DEAD
  const key = tiles.map(plainFrac).sort().join(' ')
  const known = seen.get(key)
  if (known) return known
  let best = DEAD
  tiles.forEach((a, i) => tiles.forEach((b, j) => {
    if (i === j) return
    const rest = tiles.filter((_, k) => k !== i && k !== j)
    for (const op of OPS) {
      if ((op === '+' || op === '×') && i > j) continue // the same either way round
      const out = apply(a, op, b)
      if (!out) continue
      const on = search([...rest, out], seen)
      const cost = on.cost + costOf(op, out)
      if (cost < best.cost) best = { cost, steps: [{ a, op, b, out }, ...on.steps] }
    }
  }))
  seen.set(key, best)
  return best
}

/** The plainest way from these tiles to 24, one merge at a time, or null when there's none. */
export function wayFrom(tiles: readonly Frac[]): Step[] | null {
  const way = search(tiles, new Map())
  return way.cost === Infinity ? null : way.steps
}

// ---------- how hard ----------

export interface Grade {
  /** Different ways to make 24. */
  ways: number
  /** Some way needs only + and ×. */
  plain: boolean
  /** Every way divides. */
  needsDiv: boolean
  /** Every way passes through a number that isn't whole. */
  needsFraction: boolean
}

export const gradeOf = (all: readonly Solution[]): Grade => ({
  ways: all.length,
  plain: all.some((x) => !x.sub && !x.div),
  needsDiv: all.length > 0 && all.every((x) => x.div),
  needsFraction: all.length > 0 && all.every((x) => x.fraction),
})

/** 1 is the gentlest. */
export type Level = 1 | 2 | 3 | 4 | 5
export const LEVELS: readonly Level[] = [1, 2, 3, 4, 5]

/** How hard a set is, or null when it can't make 24. */
export function levelOf(g: Grade): Level | null {
  if (g.ways === 0) return null
  if (g.needsDiv) return 5
  if (g.plain) return g.ways >= 4 ? 1 : 2
  return g.ways >= 3 ? 3 : 4
}
