// Reading a picture's words, for the checkers: the numbers a diagram shows, as
// someone listening to it would take them in. Nothing here looks at the
// diagram's data. Test code only.

import { fadd, fcmp, fdiv, feq, fmul, frac, fsub, type Frac } from '../../frac.ts'
import { calc, tidy } from './read.ts'

/** Everything the pattern finds, as its groups. Throws when it isn't there. */
export function find(s: string, re: RegExp): string[] {
  const m = re.exec(tidy(s))
  if (!m) throw new Error(`${re} isn't in "${s}"`)
  return m.slice(1)
}
export const has = (s: string, re: RegExp): boolean => re.test(tidy(s))
export const all = (s: string, re: RegExp): string[][] => [...tidy(s).matchAll(new RegExp(re.source, 'g'))].map((m) => m.slice(1))
/** The one number in a label: "12 cm" is 12, "50°" is 50. */
export const amount = (label: string): Frac => calc(find(label, /^(−?[\d./]+)\s?(?:°|[a-z]+)?$/)[0])

/** A number line's scale: what one space is worth, and where its numbers are. */
export interface Scale { each: Frac; first: Frac }
export function scale(s: string): Scale {
  const even = /The numbers on it are (.+?), with (\d+) equal spaces? from each/.exec(tidy(s))
  if (even) { const xs = even[1].replace(' and ', ', ').split(', ').map(calc); return { first: xs[0], each: fdiv(fsub(xs[1], xs[0]), frac(Number(even[2]))) } }
  const [a, b, k] = find(s, /From (\S+) to (\S+) is (\d+) equal spaces?\./)
  return { first: calc(a), each: fdiv(fsub(calc(b), calc(a)), frac(Number(k))) }
}
/** The number at a point: "Point A is 3 spaces to the left of −5." */
export function pointAt(s: string, name?: string): Frac {
  const who = name ? `Point ${name}` : 'The point', { each } = scale(s)
  const on = new RegExp(`${who} is on (\\S+)\\.(?: |$)`).exec(tidy(s))
  if (on) return calc(on[1])
  const [k, way, from] = find(s, new RegExp(`${who} is (\\d+) spaces? to the (right|left) of (\\S+?)\\.(?: |$)`))
  return fadd(calc(from), fmul(each, frac(Number(k) * (way === 'right' ? 1 : -1))))
}

/** A point on a grid, in the grid's own numbers. */
export function gridPoint(s: string, name: string): { x: Frac; y: Frac } {
  const [wx, wy] = find(s, /Each square is (\d+) across and (\d+) up/).map(calc)
  const [words] = find(s, new RegExp(`Point ${name} is (?:on the line, )?([^.]+)\\.`))
  const x = /(\d+) squares? (right|left)/.exec(words), y = /(\d+) squares? (up|down)/.exec(words)
  return { x: x ? fmul(wx, frac(Number(x[1]) * (x[2] === 'right' ? 1 : -1))) : frac(0), y: y ? fmul(wy, frac(Number(y[1]) * (y[2] === 'up' ? 1 : -1))) : frac(0) }
}

const PARTS = new Map<string, readonly [number, number]>()
/** A label like "2x + 10" as how many x's and what's added; a plain number has no x's. */
function parts(label: string): readonly [number, number] {
  const known = PARTS.get(label)
  if (known) return known
  const m = /^(\d*)x(?: ([+−]) (\d+))?$/.exec(label.replace('°', '')), v: readonly [number, number] = m ? [Number(m[1] || 1), m[2] ? Number(m[3]) * (m[2] === '+' ? 1 : -1) : 0] : [0, Number(amount(label).p)]
  PARTS.set(label, v)
  return v
}
/** The value of a label for an x. */
export const withX = (label: string, x: number): number => { const [a, b] = parts(label); return a * x + b }
/** The only whole x from 1 to 360 that makes something true, found by trying them all. */
export function solveX(ok: (x: number) => boolean): Frac {
  const hits = Array.from({ length: 360 }, (_, i) => i + 1).filter(ok)
  if (hits.length !== 1) throw new Error(`${hits.length} answers fit`)
  return frac(hits[0])
}
export const total = (xs: readonly Frac[]): Frac => xs.reduce(fadd, frac(0))
export { fadd, fcmp, fdiv, feq, fmul, frac, fsub }
export type { Frac }
