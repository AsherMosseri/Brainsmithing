// Same shape, turned: a shape made of squares, and four others. One is the
// same shape turned; the rest are its mirror image or a square out of place.

import type { Rng } from '../../engine/rng.ts'

/** Squares as [row, column], moved up against the top left. */
export type Shape = readonly (readonly [number, number])[]
/** Squares in the shape, and how many of the three wrong ones are mirror images. The catalog's steps, in the same order. */
export const TURN_LEVELS: readonly { squares: number; mirrors: number }[] = [
  { squares: 4, mirrors: 0 }, { squares: 5, mirrors: 0 }, { squares: 5, mirrors: 2 }, { squares: 6, mirrors: 2 }, { squares: 7, mirrors: 2 }, { squares: 8, mirrors: 3 }, { squares: 9, mirrors: 3 },
]
/** The widest and tallest a shape may be. */
export const SIDE = 4

export function settle(s: Shape): Shape {
  const r0 = Math.min(...s.map(([r]) => r)), c0 = Math.min(...s.map(([, c]) => c))
  return s.map(([r, c]) => [r - r0, c - c0] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1])
}
export const shapeKey = (s: Shape) => settle(s).map((x) => x.join('')).join(' ')
/** A quarter turn clockwise, `k` times. */
export const turn = (s: Shape, k = 1): Shape => { let t = s; for (let i = 0; i < k; i++) t = t.map(([r, c]) => [c, -r] as const); return settle(t) }
export const mirror = (s: Shape): Shape => settle(s.map(([r, c]) => [r, -c] as const))
export const turns = (s: Shape): string[] => [0, 1, 2, 3].map((k) => shapeKey(turn(s, k)))
export const sameTurned = (a: Shape, b: Shape) => turns(a).includes(shapeKey(b))
const beside = ([r, c]: readonly [number, number]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as const
const size = (s: Shape) => [Math.max(...s.map(([r]) => r)) + 1, Math.max(...s.map(([, c]) => c)) + 1]
const inOnePiece = (s: Shape) => {
  const left = new Set(s.map((x) => x.join())), go = [s[0]]
  left.delete(s[0].join())
  for (let x = go.pop(); x; x = go.pop()) for (const y of beside(x)) if (left.delete(y.join())) go.push(y)
  return left.size === 0
}

function draw(r: Rng, squares: number): Shape {
  for (;;) {
    let s: [number, number][] = [[0, 0]]
    while (s.length < squares) {
      const near = s.flatMap((x) => beside(x)).filter((x) => !s.some((y) => y[0] === x[0] && y[1] === x[1]))
      s = [...s, [...r.pick(near)] as [number, number]]
    }
    const t = settle(s), [h, w] = size(t)
    // Every turn has to look different, and the mirror image can't be a turn of it.
    if (h <= SIDE && w <= SIDE && !sameTurned(t, mirror(t)) && new Set(turns(t)).size === 4) return t
  }
}
/** The shape with one square moved, still in one piece, and neither the same nor its mirror image. */
function moved(r: Rng, s: Shape): Shape | null {
  for (const out of r.shuffle(s)) {
    const rest = s.filter((x) => x !== out)
    for (const x of r.shuffle(rest.flatMap((y) => [...beside(y)]))) {
      if (s.some((y) => y[0] === x[0] && y[1] === x[1])) continue
      const t = settle([...rest, x]), [h, w] = size(t)
      if (h <= SIDE && w <= SIDE && inOnePiece(t) && !sameTurned(s, t) && !sameTurned(mirror(s), t)) return t
    }
  }
  return null
}

export interface Turned { shape: Shape; options: Shape[]; right: number }
export function makeTurned(r: Rng, step: number): Turned {
  const { squares, mirrors } = TURN_LEVELS[step]
  for (;;) {
    const shape = squares === 4 ? fourSquares(r) : draw(r, squares)
    const same = turn(shape, r.int(1, 3)), flip = mirror(shape)
    const wrong: Shape[] = r.shuffle([0, 1, 2, 3]).slice(0, mirrors).map((k) => turn(flip, k))
    for (let tries = 0; wrong.length < 3 && tries < 30; tries++) {
      const t = moved(r, shape), u = t && turn(t, r.int(0, 3))
      if (u && !wrong.some((x) => sameTurned(x, u))) wrong.push(u)
    }
    if (wrong.length < 3) continue
    const options = r.shuffle(wrong), right = r.int(0, 3)
    options.splice(right, 0, same)
    return { shape, options, right }
  }
}
/** The only four-square shapes that look different every way up and aren't their own mirror image are the two Ls. */
const fourSquares = (r: Rng): Shape => { const l = settle([[0, 0], [1, 0], [2, 0], [2, 1]]); return turn(r.bool() ? l : mirror(l), r.int(0, 3)) }

const list = (xs: readonly number[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
/** "row 1: column 1; row 2: columns 1 and 2", for a screen reader. */
export const sayShape = (s: Shape): string => Array.from({ length: size(s)[0] }, (_, r) => {
  const cs = s.filter((x) => x[0] === r).map((x) => x[1] + 1)
  return `row ${r + 1}: column${cs.length === 1 ? '' : 's'} ${list(cs)}`
}).join('; ')
