import { beforeAll, describe, expect, it } from 'vitest'
import { evaluateFrac } from '../gen/expr.ts'
import { feq, frac, type Frac } from '../gen/frac.ts'
import { apply, GOAL, gradeOf, LEVELS, levelOf, solve, stepText, wayFrom, type Level, type Solution, type Step } from './solve24.ts'

/** Every set of four numbers from 1 to 13, smallest first: 1,820 of them. */
const SETS: number[][] = []
for (let a = 1; a <= 13; a++) for (let b = a; b <= 13; b++) for (let c = b; c <= 13; c++) for (let d = c; d <= 13; d++) SETS.push([a, b, c, d])

/**
 * Whether a set makes 24, found another way: every order of the numbers, every
 * choice of three operations and all five ways to bracket them, on plain
 * whole-number tops and bottoms. It shares nothing with the solver.
 */
function byBruteForce(set: readonly number[]): boolean {
  type Q = [number, number] // top and bottom; a bottom of 0 is a division by zero
  const go = (o: number, [a, b]: Q, [c, d]: Q): Q =>
    b === 0 || d === 0 ? [1, 0] : o === 0 ? [a * d + c * b, b * d] : o === 1 ? [a * d - c * b, b * d] : o === 2 ? [a * c, b * d] : [a * d, b * c]
  const hit = ([p, q]: Q) => q !== 0 && p === 24 * q
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
    if (i === j || i === k || j === k) continue
    const [w, x, y, z] = [i, j, k, 6 - i - j - k].map((n): Q => [set[n], 1])
    for (let ops = 0; ops < 64; ops++) {
      const [f, g, h] = [ops & 3, (ops >> 2) & 3, ops >> 4]
      if (hit(go(h, go(g, go(f, w, x), y), z)) || hit(go(h, go(f, w, go(g, x, y)), z)) || hit(go(g, go(f, w, x), go(h, y, z)))
        || hit(go(f, w, go(h, go(g, x, y), z))) || hit(go(f, w, go(g, x, go(h, y, z))))) return true
    }
  }
  return false
}

const numbersIn = (text: string) => [...text.matchAll(/\d+/g)].map((m) => Number(m[0])).sort((a, b) => a - b)

describe('every set of four numbers from 1 to 13', () => {
  let all: Solution[][]
  let ways: (Step[] | null)[]
  beforeAll(() => {
    all = SETS.map(solve)
    ways = SETS.map((s) => wayFrom(s.map((n) => frac(n))))
  }, 60_000)

  it('has the known 1,362 of 1,820 that make 24, and a separate search agrees on each', () => {
    expect(SETS).toHaveLength(1820)
    expect(all.filter((x) => x.length > 0)).toHaveLength(1362)
    const wrong = SETS.filter((s, i) => byBruteForce(s) !== all[i].length > 0)
    expect(wrong).toEqual([])
  }, 60_000)

  it('has only solutions that are exactly 24 and use each number once, none listed twice', () => {
    SETS.forEach((set, i) => {
      const texts = all[i].map((x) => x.text)
      expect(new Set(texts).size, set.join(' ')).toBe(texts.length)
      for (const x of all[i]) {
        if (!feq(evaluateFrac(x.text), GOAL)) expect.fail(`${x.text} isn't 24`)
        if (numbersIn(x.text).join(' ') !== set.join(' ')) expect.fail(`${x.text} doesn't use ${set.join(', ')}`)
        if (x.sub !== x.text.includes('−') || x.div !== x.text.includes('÷')) expect.fail(`${x.text} is described wrongly`)
      }
    })
  }, 60_000)

  it('has a plain way, merge by merge, exactly when it has a solution', () => {
    SETS.forEach((set, i) => {
      const way = ways[i]
      if ((way !== null) !== all[i].length > 0) expect.fail(set.join(' '))
      if (!way) return
      const left: Frac[] = set.map((n) => frac(n))
      const take = (v: Frac) => { const at = left.findIndex((x) => feq(x, v)); if (at < 0) expect.fail(`${set.join(' ')}: no tile for a step`); left.splice(at, 1) }
      for (const s of way) {
        take(s.a)
        take(s.b)
        const out = apply(s.a, s.op, s.b)
        if (!out || !feq(out, s.out)) expect.fail(`${stepText(s)} is wrong`)
        left.push(s.out)
      }
      expect(left).toHaveLength(1)
      expect(feq(left[0], GOAL)).toBe(true)
      // Never through a negative number, and through a fraction only when there's no other way.
      expect(way.every((s) => s.out.p >= 0n), set.join(' ')).toBe(true)
      expect(way.some((s) => s.out.q !== 1n), set.join(' ')).toBe(gradeOf(all[i]).needsFraction)
    })
  }, 60_000)

  it('spreads over the five levels, each with plenty of puzzles', () => {
    const count = new Map<Level, number>()
    for (const x of all) { const l = levelOf(gradeOf(x)); if (l) count.set(l, (count.get(l) ?? 0) + 1) }
    for (const l of LEVELS) expect(count.get(l), `level ${l}`).toBeGreaterThan(100)
    expect([...count.values()].reduce((a, b) => a + b)).toBe(1362)
    // The sets that only work through a fraction are few, and all at the top.
    const needy = all.map(gradeOf).filter((g) => g.needsFraction)
    expect(needy).toHaveLength(16)
    expect(needy.every((g) => levelOf(g) === 5)).toBe(true)
  })
})

describe('solutions', () => {
  const texts = (...set: number[]) => solve(set).map((x) => x.text)

  it('counts one calculation once, however it could be written', () => {
    // Every way by hand: the product, the sum times 4, and 4 × 6.
    expect(texts(1, 2, 3, 4).sort()).toEqual(['(3 + 2 + 1) × 4', '(4 + 2) × (3 + 1)', '4 × 3 × 2 × 1'])
    expect(texts(6, 6, 6, 6).sort()).toEqual(['6 + 6 + 6 + 6', '6 × 6 − 6 − 6'])
    expect(texts(4, 3, 2, 1).sort()).toEqual(texts(1, 2, 3, 4).sort())
  })

  it('finds the famous hard ones, through fractions', () => {
    expect(solve([3, 3, 8, 8])).toEqual([{ text: '8 ÷ (3 − 8 ÷ 3)', sub: true, div: true, fraction: true }])
    expect(solve([1, 5, 5, 5])).toEqual([{ text: '5 × (5 − 1 ÷ 5)', sub: true, div: true, fraction: true }])
    expect(texts(1, 3, 4, 6)).toEqual(['6 ÷ (1 − 3 ÷ 4)'])
    // This one divides, but never leaves the whole numbers.
    expect(solve([4, 4, 10, 10])).toEqual([{ text: '(10 × 10 − 4) ÷ 4', sub: true, div: true, fraction: false }])
  })

  it('finds nothing where there is nothing', () => {
    expect(solve([1, 1, 1, 1])).toEqual([])
    expect(solve([13, 13, 13, 13])).toEqual([])
    expect(wayFrom([frac(1), frac(1), frac(1), frac(1)])).toBeNull()
  })
})

describe('grading', () => {
  const level = (...set: number[]) => levelOf(gradeOf(solve(set)))
  it('goes from many ways with + and × to ones that must divide', () => {
    expect(level(2, 2, 4, 6)).toBe(1)
    expect(level(1, 1, 1, 8)).toBe(2)
    expect(level(1, 1, 12, 13)).toBe(3)
    expect(level(1, 1, 1, 13)).toBe(4)
    expect(level(4, 4, 10, 10)).toBe(5)
    expect(level(3, 3, 8, 8)).toBe(5)
    expect(level(1, 1, 1, 1)).toBeNull()
  })
  it('reads what every way needs from the solutions', () => {
    expect(gradeOf(solve([3, 3, 8, 8]))).toEqual({ ways: 1, plain: false, needsDiv: true, needsFraction: true })
    expect(gradeOf(solve([1, 2, 3, 4]))).toEqual({ ways: 3, plain: true, needsDiv: false, needsFraction: false })
    expect(gradeOf([])).toEqual({ ways: 0, plain: false, needsDiv: false, needsFraction: false })
  })
})

describe('the plainest way on', () => {
  it('works from any tiles, fractions and negatives included', () => {
    expect(wayFrom([frac(8), frac(1, 3)])!.map(stepText)).toEqual(['8 ÷ 1/3'])
    expect(wayFrom([frac(-3), frac(-8)])!.map(stepText)).toEqual(['−3 × −8'])
    expect(wayFrom([frac(24)])).toEqual([])
    expect(wayFrom([frac(23)])).toBeNull()
  })
  it('prefers adding and multiplying whole numbers', () => {
    expect(wayFrom([1, 2, 3, 4].map((n) => frac(n)))!.every((s) => s.op === '+' || s.op === '×')).toBe(true)
  })
  it('never divides by zero', () => {
    expect(apply(frac(3), '÷', frac(0))).toBeNull()
    expect(wayFrom([frac(0), frac(24)])!.map(stepText)).toEqual(['0 + 24'])
  })
})
