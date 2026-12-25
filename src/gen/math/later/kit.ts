// What the graph, line and system makers share: lines through grid points,
// points and equations as they're written, and picking three wrong graphs.

import { lookOf } from '../../../diagram/plane.ts'
import type { At, Diagram, Grid, PlaneLine } from '../../../diagram/types.ts'
import { end, N, neg, say, sum, type Frac, type Problem, type Step } from './parts.ts'

export type R = { int(lo: number, hi: number): number; pick<T>(xs: readonly T[]): T; bool(p?: number): boolean; shuffle<T>(xs: readonly T[]): T[] }

/** A coordinate grid, 5 squares each way from the origin. */
export const PLANE = { kind: 'grid', x: [-5, 5], y: [-5, 5] } as const satisfies Grid
/** The slopes a graph can show clearly. */
export const STEEP: readonly (readonly [number, number])[] = [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3]]

/** "(3, −2)". */
export const pt = (...xs: readonly (number | Frac)[]): string => `(${xs.map(N).join(', ')})`
/** "2x + 3", with a slope that can be a fraction. */
export const rise = (m: number | Frac, b: number | Frac): string => sum([[m, 'x'], [b, '']])
export const yIs = (m: number | Frac, b: number | Frac): string => `y = ${rise(m, b)}`
/** y − k = m(x − h), as it's usually written. */
export const pointSlope = (m: Frac, h: number, k: number): string => {
  const side = (v: string, c: number) => (c ? sum([[1, v], [-c, '']]) : v), front = m.q === 1n ? (m.p === 1n ? '' : m.p === -1n ? '−' : N(m)) : m.p < 0n ? `−(${N({ p: -m.p, q: m.q })})` : `(${N(m)})`
  return `${side('y', k)} = ${front}(${side('x', h)})`
}
/** "5 − (−2)": one number less another, as it's worked out. */
export const less = (a: number, b: number): string => `${N(a)} − ${neg(b)}`

/** The crossings a line y = (p/q)x + b goes through well inside a grid, left to right. */
export function crossings(p: number, q: number, b: number, reach = 4): At[] {
  const out: At[] = []
  for (let x = -reach; x <= reach; x++) { const y = (p * x) / q + b; if (Number.isInteger(y) && Math.abs(y) <= reach) out.push([x, y + 0]) }
  return out
}
/** The line as a picture's data, by two neighboring crossings: the y-intercept and the next one where it can. Null when the grid shows too little of it. */
export function lineAt(p: number, q: number, b: number, more: Omit<PlaneLine, 'a' | 'b'> = {}): PlaneLine | null {
  const at = crossings(p, q, b), i = Math.max(0, Math.min(at.length - 2, at.findIndex(([x]) => x === 0)))
  return at.length < 2 ? null : { a: at[i], b: at[i + 1], ...more }
}
export const graphOf = (lines: readonly PlaneLine[], more: Partial<Grid> = {}): Grid => ({ ...PLANE, x: [...PLANE.x], y: [...PLANE.y], lines: [...lines], ...more })
const looks = (d: Diagram): string => (d.kind === 'grid' ? lookOf(d) : JSON.stringify(d))
/** The first three wrong graphs that can be drawn and look different from the right one and each other. */
export function three<T extends { graph: Diagram | null; why: string }>(right: Diagram, wrong: readonly T[]): { graph: Diagram; why: string }[] | null {
  const seen = new Set([looks(right)]), out: { graph: Diagram; why: string }[] = []
  for (const { graph, why } of wrong) {
    if (!graph || out.length === 3) continue
    const key = looks(graph)
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ graph, why })
  }
  return out.length === 3 ? out : null
}
/** A number from lo to hi, negative about as often as `minus` says. */
export const signed = (r: R, lo: number, hi: number, minus = 0.5): number => r.int(lo, hi) * (r.bool(minus) ? -1 : 1)
export const count = (n: number, one: string): string => `${n} ${one}${n === 1 ? '' : 's'}`
/** "2x − 3y = 6". */
export const std = (a: number, b: number, c: number): string => `${sum([[a, 'x'], [b, 'y']])} = ${N(c)}`
/** Lines of working, the last one giving the answer. */
export const ends = (lines: readonly string[], p: Problem): Step[] => lines.map((t, i) => (i === lines.length - 1 ? end(t, p) : say(t)))
/** The name of the right choice: "Graph B". */
export const choice = (p: Problem): string => (p.answer.kind === 'choice' ? p.answer.text : '')
/** A slope as p over q, q positive. */
export const steep = (r: R, whole = false): [number, number] => { const [a, b] = r.pick(whole ? STEEP.filter(([, q]) => q === 1) : STEEP); return [a * (r.bool() ? 1 : -1), b] }
/** A number times what's in for a letter: "3(−2)"; once is "−2" alone, and −1 times 4 is "−4". With `kept`, a number that's just been put in keeps its parentheses. */
export const lots = (a: number, x: number, kept = false): string => (a === 1 && kept ? `(${N(x)})` : a === 1 ? N(x) : a === -1 && x > 0 ? `−${x}` : `${a === -1 ? '−' : N(a)}(${N(x)})`)
