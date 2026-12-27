// The small numbers and arrows beside a model: where each stroke starts, and
// which way it goes. They stand beside the line and not on it, always on the
// same side of the pen, so where a line goes back over itself there are two.

import { length, trail, type Pt } from './curve.ts'
import type { Shape } from './write.ts'

export interface Arrow { x: number; y: number; /** Which way, in degrees, up is up. */ to: number }
export interface Guide { numbers: { n: number; x: number; y: number }[]; arrows: Arrow[] }

const STEP = 5, AWAY = 16, EVERY = 135, NUMBER = 24
const far = (ps: readonly Pt[], x: number, y: number) => ps.reduce((n, p) => Math.min(n, Math.hypot(p.x - x, p.y - y)), Infinity)

export function guide(s: Shape): Guide {
  const lines = s.strokes.map((x) => trail(x.of, STEP)), ink = lines.flat()
  const numbers: Guide['numbers'] = [], arrows: Arrow[] = [], taken: Pt[] = []
  lines.forEach((ps, i) => {
    // Around the start, wherever there's the most room.
    let best = { x: 0, y: 0, room: -1 }
    for (let a = 0; a < 360; a += 15) {
      const x = ps[0].x + NUMBER * Math.cos((a * Math.PI) / 180), y = ps[0].y + NUMBER * Math.sin((a * Math.PI) / 180)
      // A little rather to the left of where it starts, and above, where the eye comes from.
      const room = Math.min(far(ink, x, y), NUMBER) + Math.min(taken.length ? far(taken, x, y) : 30, 30) + (a >= 90 && a <= 180 ? 2 : 0)
      if (room > best.room) best = { x, y, room }
    }
    numbers.push({ n: i + 1, x: best.x, y: best.y }); taken.push(best)
  })
  for (const ps of lines) {
    const len = length(ps)
    if (len < 30) continue
    const n = Math.max(1, Math.round(len / EVERY))
    for (let k = 0; k < n; k++) {
      // Near each place, the spot with the most room and the straightest line.
      const mid = Math.round(((k + 0.5) / n) * (ps.length - 1)), reach = Math.round((ps.length / n) * 0.35)
      let best: (Arrow & { cost: number }) | null = null
      for (let j = Math.max(2, mid - reach); j <= Math.min(ps.length - 3, mid + reach); j++) {
        const a = ps[j - 2], b = ps[j + 2], to = Math.atan2(b.y - a.y, b.x - a.x)
        for (const side of [-1, 1]) {
          const x = ps[j].x + AWAY * Math.cos(to + (side * Math.PI) / 2), y = ps[j].y + AWAY * Math.sin(to + (side * Math.PI) / 2)
          const room = Math.min(far(ink, x, y), far(taken, x, y) - 12), cost = Math.max(0, AWAY - room) * 3 + Math.abs(j - mid) * 0.3 + (side === 1 ? 0 : 3)
          if (!best || cost < best.cost) best = { x, y, to: (to * 180) / Math.PI, cost }
        }
      }
      if (best && best.cost < 26) { arrows.push({ x: best.x, y: best.y, to: best.to }); taken.push(best) }
    }
  }
  return { numbers, arrows }
}
