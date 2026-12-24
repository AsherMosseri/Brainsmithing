// Order of operations as a small tree of whole numbers: written the way the
// learner reads it, and worked out one operation at a time in the right order
// (inside brackets first, then powers, then × and ÷, then + and −).

import { S } from './build.ts'

export type Op = '+' | '−' | '×' | '÷'
export type Tree =
  | number
  | { op: Op; a: Tree; b: Tree }
  | { pow: 2 | 3; of: Tree }
  /** A minus sign in front, taken after any power: −3² is −9. */
  | { neg: Tree }

export const op = (a: Tree, o: Op, b: Tree): Tree => ({ op: o, a, b })
export const pow = (of: Tree, p: 2 | 3 = 2): Tree => ({ pow: p, of })
export const neg = (of: Tree): Tree => ({ neg: of })

const LEVEL: Record<Op, number> = { '+': 1, '−': 1, '×': 2, '÷': 2 }
const level = (t: Tree): number => (typeof t === 'number' ? 9 : 'op' in t ? LEVEL[t.op] : 'pow' in t ? 4 : 3)

/** Written out, with brackets only where they're needed. */
export function write(t: Tree): string { return put(t, true) }

function put(t: Tree, first: boolean): string {
  if (typeof t === 'number') return t < 0 && !first ? `(${S(t)})` : S(t)
  if ('neg' in t) { const x = `−${put(t.neg, false)}`; return first ? x : `(${x})` }
  if ('pow' in t) return `${typeof t.of === 'number' && t.of >= 0 ? S(t.of) : `(${put(t.of, true)})`}${t.pow === 2 ? '²' : '³'}`
  const bracketed = (x: Tree, right: boolean) => typeof x === 'object' && 'op' in x && (level(x) < level(t) || (right && level(x) === level(t)))
  const a = bracketed(t.a, false) ? `(${put(t.a, true)})` : put(t.a, first)
  const b = bracketed(t.b, true) ? `(${put(t.b, true)})` : put(t.b, false)
  return `${a} ${t.op} ${b}`
}

export function apply(o: Op, a: number, b: number): number {
  return o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b
}

/** The value, or NaN when a division on the way isn't whole. */
export function value(t: Tree): number {
  if (typeof t === 'number') return t
  if ('neg' in t) return -value(t.neg)
  if ('pow' in t) return value(t.of) ** t.pow
  const v = apply(t.op, value(t.a), value(t.b))
  return Number.isInteger(v) ? v + 0 : NaN
}

interface Spot { depth: number; level: number; at: number; done: Tree; path: number }

/** Every whole number the working passes through. */
export function passing(t: Tree): number[] {
  const out: number[] = []
  for (let x = t; typeof x !== 'number';) { x = reduceOnce(x); if (typeof x === 'number') out.push(x) }
  const walk = (x: Tree) => { if (typeof x === 'number') return; if ('op' in x) { walk(x.a); walk(x.b) } else walk('neg' in x ? x.neg : x.of); out.push(value(x)) }
  walk(t)
  return out
}

/** Do the one operation that comes next. */
export function reduceOnce(t: Tree): Tree {
  let at = 0
  let best: Spot | null = null
  const spots: Tree[] = []
  const consider = (x: Tree, depth: number, lv: number) => {
    const s: Spot = { depth, level: lv, at: at++, done: value(x), path: spots.push(x) - 1 }
    if (!best || s.depth > best.depth || (s.depth === best.depth && s.level > best.level)) best = s
  }
  const walk = (x: Tree, depth: number) => {
    if (typeof x === 'number') return
    if ('neg' in x) { walk(x.neg, depth); if (typeof x.neg === 'number') consider(x, depth, 3) } else if ('pow' in x) {
      walk(x.of, typeof x.of === 'number' ? depth : depth + 1)
      if (typeof x.of === 'number') consider(x, depth, 4)
    } else {
      const inner = (y: Tree, right: boolean) => (typeof y === 'object' && 'op' in y && (level(y) < level(x) || (right && level(y) === level(x))) ? depth + 1 : depth)
      walk(x.a, inner(x.a, false))
      if (typeof x.a === 'number' && typeof x.b === 'number') consider(x, depth, level(x))
      walk(x.b, inner(x.b, true))
    }
  }
  walk(t, 0)
  const target = spots[best!.path], done = best!.done
  const swap = (x: Tree): Tree => {
    if (x === target) return done
    if (typeof x === 'number') return x
    if ('neg' in x) return { neg: swap(x.neg) }
    if ('pow' in x) return { pow: x.pow, of: swap(x.of) }
    return { op: x.op, a: swap(x.a), b: swap(x.b) }
  }
  return swap(t)
}

/** One line per operation: "3 + 4 × 5 = 3 + 20", then "3 + 20 = 23". */
export function working(t: Tree): string[] {
  const out: string[] = []
  let x = t
  while (typeof x !== 'number') {
    const y = reduceOnce(x)
    // Turning −(9) into −9 changes nothing on screen, so it isn't a line.
    if (write(x) !== write(y)) out.push(`${write(x)} = ${write(y)}`)
    x = y
  }
  return out
}

/** What going straight from left to right gives, ignoring brackets and levels; NaN when it isn't whole. */
export function leftToRight(t: Tree): number {
  const nums: number[] = [], ops: Op[] = []
  const flat = (x: Tree) => {
    if (typeof x === 'object' && 'op' in x) { flat(x.a); ops.push(x.op); flat(x.b) } else nums.push(value(x))
  }
  flat(t)
  let v = nums[0]
  ops.forEach((o, i) => { v = apply(o, v, nums[i + 1]) })
  return Number.isInteger(v) ? v : NaN
}

/** Whether brackets show when it's written. */
export const hasBrackets = (t: Tree): boolean => /\((?!−\d+\))/.test(write(t))

/** Trees travel in an item's params as JSON text. */
export const pack = (t: Tree): string => JSON.stringify(t)
export const unpack = (s: string): Tree => JSON.parse(s) as Tree
