// Made-up hands, for the tests: a model's own path, written bigger, leaned,
// moved, shaky or clumsy. Nothing in the app uses it.

import { rng } from '../../engine/rng.ts'
import { letterById, ways, type Letter } from '../../gen/hand/bank.ts'
import { cubics, knots, lean, trail, type Pt } from '../../gen/hand/curve.ts'

export interface Way { size?: number; wide?: number; lean?: number; dx?: number; dy?: number; /** How far it wanders, slowly, in units. */ wobble?: number; /** How far each point is off. */ shake?: number; seed?: string }
export function written(lines: readonly (readonly Pt[])[], h: Way = {}): Pt[][] {
  const r = rng(`hand ${h.seed ?? ''}`).next, turn = () => r() * 2 * Math.PI, w = h.wobble ?? 0, shake = () => (r() - 0.5) * (h.shake ?? 0)
  return lines.map((l) => {
    const a = turn(), b = turn(), c = turn(), d = turn(), ox = (r() - 0.5) * w, oy = (r() - 0.5) * w
    return l.map((p, i) => {
      const n = i * 4, x = p.x + w * 0.6 * Math.sin(n / 60 + a) + w * 0.4 * Math.sin(n / 28 + b) + ox + shake(), y = p.y + w * 0.6 * Math.sin(n / 66 + c) + w * 0.4 * Math.sin(n / 31 + d) + oy + shake()
      return { x: (x * (h.wide ?? 1) + (h.lean ?? 0) * y) * (h.size ?? 1) + (h.dx ?? 0), y: y * (h.size ?? 1) + (h.dy ?? 0) }
    })
  })
}
export const L = (id: string): Letter => letterById(`hand.${id}`)!
/** The model's own strokes, as a pen would have left them. */
export const model = (id: string, way = 0): Pt[][] => ways(L(id))[way].strokes.map((s) => trail(s.of, 4))
export const back = (l: readonly (readonly Pt[])[]): Pt[][] => l.map((s) => [...s].reverse())
export const mirrored = (l: readonly (readonly Pt[])[]): Pt[][] => l.map((s) => s.map((p) => ({ x: -p.x, y: p.y })))
/** Strokes written the way a model's are, leaned as print is or as cursive is. */
export const drawn = (by: 0.09 | 0.34, ...strokes: string[]): Pt[][] => strokes.map((s) => trail(cubics(knots(s)).map((c) => lean(c, by)), 4))

/** Three hands that are clumsy, each in its own way, and fine. */
export const CLUMSY: readonly Way[] = [
  { wobble: 6, shake: 2, size: 0.9, seed: 'a' },
  { wobble: 8, shake: 3, wide: 1.15, lean: 0.1, seed: 'b' },
  { wobble: 7, size: 1.12, lean: -0.1, dy: -6, seed: 'c' },
]
