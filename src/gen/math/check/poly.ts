// For checking polynomials: every root of one, real or not, found by dividing
// it down in ordinary decimals; its numbers, read off by trying values; and
// curves read from a picture's words. Test code only.

import { exactly, valueAt } from './algebra.ts'
import { placeIn, type P } from './plane.ts'
import { all } from './see.ts'
import { frac } from '../../frac.ts'

const real = (v: bigint): number => Number(v / 10n ** 20n) / 1e20
/** What an expression comes to, as a decimal. */
export const at = (s: string, x: number, letter = 'x'): number => real(valueAt(s, { [letter]: frac(BigInt(Math.round(x * 1000)), 1000n) }))
/** The highest power, by how fast it grows. */
export const degreeOf = (s: string): number => { const [a, b] = [1e8, 1e9].map((x) => { const v = valueAt(s, { x: frac(BigInt(x)) }); return (v < 0n ? -v : v).toString().length }); return b - a }
/** Its numbers, highest power first, from its values at 0, 1, 2 and so on. */
export function numbersIn(s: string): number[] {
  const n = degreeOf(s), rows = Array.from({ length: n + 1 }, (_, x) => [...Array.from({ length: n + 1 }, (_, k) => frac(x).p ** BigInt(n - k)).map(Number), at(s, x)])
  for (let c = 0; c <= n; c++) {
    const p = rows.findIndex((r, i) => i >= c && Math.abs(r[c]) > 1e-9);
    [rows[c], rows[p]] = [rows[p], rows[c]]
    for (let i = 0; i <= n; i++) if (i !== c) { const k = rows[i][c] / rows[c][c]; for (let j = c; j <= n + 1; j++) rows[i][j] -= k * rows[c][j] }
  }
  return rows.map((r, i) => Math.round((r[n + 1] / r[i]) * 1e6) / 1e6)
}

/** "3 − 2i" or "1/2" as a real part and the part with i. */
export function parts(s: string): [number, number] {
  const m = /^(?:(−?\d+) ([+−]) |(−))?(\d*)i$/.exec(s)
  return m ? [m[1] ? Number(m[1].replace('−', '-')) : 0, Number(m[4] || 1) * (m[2] === '−' || m[3] ? -1 : 1)] : [real(valueAt(s)), 0]
}
/** Whether an answer lists every root of an equation, each once: dividing by them, as often as they go, leaves nothing. */
export const everyRoot = (equation: string) => (answer: string): boolean => {
  const [l, r] = equation.split(' = '), roots = answer.split(', ').map(parts)
  let p = numbersIn(`${l} − (${r})`).map((c): [number, number] => [c, 0])
  if (new Set(roots.map(String)).size !== roots.length) return false
  for (const [a, b] of roots) {
    let hits = 0
    for (;;) {
      const down: [number, number][] = [p[0]]
      for (const c of p.slice(1)) { const [u, v] = down.at(-1)!; down.push([c[0] + u * a - v * b, c[1] + u * b + v * a]) }
      const [u, v] = down.pop()!
      if (Math.abs(u) + Math.abs(v) > 1e-6 || p.length < 2) break
      p = down
      hits++
    }
    if (!hits) return false
  }
  return p.length === 1
}

/** The grid points a curve is said to go through, starting and ending ones too. */
export const curvePoints = (s: string): P[] => all(s, /(?:A curve|Curve \d|Piece \d) ((?:comes in|starts)[^.]+)\./).flatMap(([w]) => w.split(/; |, goes through |, and |starts at a filled circle /).filter((x) => /origin/.test(x)).map(placeIn))
/** Which edges each piece comes in and leaves by. */
export const curveEnds = (s: string): [string, string][] => all(s, /(?:A curve|Curve \d|Piece \d) ((?:comes in|starts)[^.]+)\./).map(([w]) => [/comes in past the (\w+) edge/.exec(w)?.[1] ?? 'dot', /leaves past the (\w+) edge/.exec(w)?.[1] ?? 'dot'])
/** Places where it touches the horizontal axis and turns back. */
export const touches = (s: string): number[] => all(s, /It touches the horizontal axis without crossing it ([^.]+)\./).flatMap(([w]) => w.split(' and ').map((x) => placeIn(x).x))
/** What a square is worth upward. */
export const up = (s: string): number => Number(/Each square is \d+ across and (\d+) up/.exec(s)![1])
export { exactly, valueAt }
