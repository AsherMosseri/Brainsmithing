// Drawings for the games: figures and shapes made of squares, in the text's
// own color. The words for them come from src/games/brain.

import type { Figure } from '../../games/brain/figure.ts'
import { SIDE, type Shape } from '../../games/brain/turned.ts'

const R = 10
/** Half the width of a shape at height y from its middle. */
const half = (shape: number, y: number) => (shape === 0 ? Math.sqrt(R * R - y * y) : shape === 1 ? R - 1 : ((y + R) / (2 * R)) * (R + 1))

function One({ x, shape, fill }: { x: number; shape: number; fill: number }) {
  const body = { fill: fill === 2 ? 'currentColor' : 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' as const }
  return (
    <g transform={`translate(${x} 32)`}>
      {shape === 0 && <circle r={R} {...body} />}
      {shape === 1 && <rect x={1 - R} y={1 - R} width={2 * R - 2} height={2 * R - 2} {...body} />}
      {shape === 2 && <path d={`M0 ${-R}L${R + 1} ${R - 1}H${-R - 1}z`} {...body} />}
      {fill === 1 && [-5, 0, 5].map((y) => <path key={y} d={`M${-half(shape, y)} ${y}H${half(shape, y)}`} stroke="currentColor" strokeWidth="1.8" />)}
    </g>
  )
}
/** One to three of a shape. Its name goes on whatever holds it. */
export function FigureArt({ f }: { f: Figure }) {
  const n = f.count + 1
  return (
    <svg className="pl-figure" viewBox="0 0 96 64" aria-hidden="true">
      {f.frame > 0 && <rect x="3" y="3" width="90" height="58" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />}
      {f.frame > 1 && <rect x="8" y="8" width="80" height="48" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />}
      {Array.from({ length: n }, (_, i) => <One key={i} x={48 + (i - (n - 1) / 2) * 25} shape={f.shape} fill={f.fill} />)}
    </svg>
  )
}

/** A shape made of squares, in the middle of its space. */
export function ShapeArt({ s }: { s: Shape }) {
  const h = Math.max(...s.map(([r]) => r)) + 1, w = Math.max(...s.map(([, c]) => c)) + 1
  return (
    <svg className="pl-shape" viewBox={`0 0 ${SIDE} ${SIDE}`} aria-hidden="true">
      <g transform={`translate(${(SIDE - w) / 2} ${(SIDE - h) / 2})`} fill="currentColor">
        {s.map(([r, c]) => <rect key={`${r}${c}`} x={c + 0.04} y={r + 0.04} width="0.92" height="0.92" rx="0.08" />)}
      </g>
    </svg>
  )
}
