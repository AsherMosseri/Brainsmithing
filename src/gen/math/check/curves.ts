// Reading curves from a picture's words, for the checkers of functions and
// exponentials: the places a curve goes through, where a smooth one turns, and
// whether a rule fits it. Test code only.

import { all, has } from './see.ts'
import { choices, placeIn, trails, bowl, type P } from './plane.ts'
import { close, type Fn } from './value.ts'

/** A smooth graph's places from left to right. */
export function wave(s: string): P[] {
  const [w] = all(s, /A smooth curve, its places counted in squares from the origin: ([^.]+)\./)[0] ?? []
  if (!w) throw new Error(`no smooth curve in "${s}"`)
  return w.split('; ').map((t) => { const [, x, side, y, up] = /(\d+) (right|left|across) and (\d+) (up|down)/.exec(t)!; return { x: Number(x) * (side === 'left' ? -1 : 1) + 0, y: Number(y) * (up === 'down' ? -1 : 1) + 0 } })
}
/** Every place a picture's one graph is said to go through, whatever kind it is. */
export function placesOf(s: string): P[] {
  if (/A smooth curve/.test(s)) return wave(s)
  const cup = bowl(s)
  if (cup) return [cup.turn, ...cup.on]
  const bits = [...all(s, /(?:A curve|Curve \d) ((?:comes|starts|in \d)[^.]+)\./), ...all(s, /Piece \d ((?:comes in past|starts at)[^.]+)\./)].flatMap(([w]) => w.split(/; |, and (?=leaves|ends)|, goes through /)).filter((x) => /square|at the origin/.test(x))
  if (bits.length) return bits.map(placeIn)
  return trails(s).flatMap((t) => t.at)
}
/** A graph with a gap in it or a start says so. */
export const inPieces = (s: string): boolean => has(s, /in 2 pieces/)
export const starts = (s: string): P | null => { const m = all(s, /A curve starts at a filled circle ([^,]+(?: and \d+ squares? (?:up|down))?)/)[0]; return m ? placeIn(m[0]) : null }
/** Whether a rule goes through every place, and has no value where the graph has none. */
export function fits(f: Fn, s: string): boolean {
  const on = placesOf(s), value = (x: number) => { try { return f(x) } catch (e) { if (e instanceof RangeError) return NaN; throw e } }
  if (on.length < 2) throw new Error(`too few places in "${s}"`)
  const first = starts(s)
  if (first && !Number.isNaN(value(first.x - 0.5)) && !Number.isNaN(value(first.x + 0.5))) return false
  if (!on.every((p) => close(value(p.x), p.y))) return false
  // A straight piece is straight, a gap is a gap, and each end leaves by the edge that's named.
  if (/straight line through the grid point/.test(s)) return trails(s).every((t) => t.at.slice(1).every((q, i) => close(value((q.x + t.at[i].x) / 2), (q.y + t.at[i].y) / 2)))
  const cup = bowl(s)
  if (cup) return close(value(cup.turn.x + 0.5) - cup.turn.y, (value(cup.turn.x + 1) - cup.turn.y) / 4)
  const xs = on.map((p) => p.x), inner = Array.from({ length: 4 * (Math.max(...xs) - Math.min(...xs)) + 1 }, (_, i) => Math.min(...xs) + i / 4), whole = inner.every((x) => !Number.isNaN(value(x)))
  if (inPieces(s) === whole) return false
  const edge = (y: number) => (y > 5 ? 'top' : y < -5 ? 'bottom' : 'side'), from = /comes in past the (\w+) edge/.exec(s)?.[1], last = [...s.matchAll(/leaves past the (\w+) edge/g)].at(-1)?.[1]
  return (!from || edge(value(-5)) === from.replace('left', 'side')) && (!last || edge(value(5)) === last.replace('right', 'side'))
}
export { choices }
export type { P }
/** How often a graph that only turns at its places crosses a height. */
export const crossings = (at: readonly P[], c: number): number => at.slice(1).filter((q, i) => (q.y > c) !== (at[i].y > c)).length
/** The runs of whole tenths of x where a test on the height holds, from places joined by straight lines: right wherever the graph only bends between them. */
export function where(at: readonly P[], test: (y: number) => boolean): [number, number][] {
  const out: [number, number][] = []
  for (let i = 1; i < at.length; i++) {
    const a = at[i - 1], b = at[i], mid = (a.y + b.y) / 2
    if (!test(mid)) continue
    const last = out.at(-1)
    if (last && last[1] === a.x) last[1] = b.x; else out.push([a.x, b.x])
  }
  return out
}
