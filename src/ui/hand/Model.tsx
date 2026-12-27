// A model on its lines, as an SVG: still or drawn stroke by stroke, with small
// numbers and arrows if they're wanted. Its picture is measured in the paper's
// units, upside down, since a screen counts from the top.

import type { CSSProperties } from 'react'
import { guide } from '../../gen/hand/guide.ts'
import type { Shape } from '../../gen/hand/write.ts'
import { ABOVE, baseOf, heightOf, n, pathOf, times } from './paper.ts'

/** The four lines, for each row. */
export function Lines({ rows, wide }: { rows: number; wide: number }) {
  return (
    <g className="hw-lines">
      {Array.from({ length: rows }, (_, r) => [200, 100, 0, -100].map((y) => <line key={`${r} ${y}`} className={y === 0 ? 'base' : y === 100 ? 'mid' : undefined} x1={0} x2={wide} y1={-baseOf(r) - y} y2={-baseOf(r) - y} />))}
    </g>
  )
}
/** A letter's strokes, its left edge at `x`. */
export function Glyph({ shape, x = 0, row = 0, className, moving = false }: { shape: Pick<Shape, 'strokes'>; x?: number; row?: number; className?: string; moving?: boolean }) {
  const when = moving ? times(shape.strokes) : []
  return (
    <g className={`hw-glyph${className ? ` ${className}` : ''}${moving ? ' moving' : ''}`} transform={`translate(${n(x)} ${n(-baseOf(row))})`}>
      {shape.strokes.map((s, i) => {
        const w = when[i], style: CSSProperties | undefined = w && { animationDelay: `${w.at.toFixed(2)}s`, animationDuration: `${w.long.toFixed(2)}s` }
        return s.kind === 'dot' ? <circle key={i} cx={n(s.of[0][0].x)} cy={n(-s.of[0][0].y)} r={6.5} style={style} /> : <path key={i} d={pathOf(s.of)} pathLength={1} style={style} />
      })}
    </g>
  )
}
export function Marks({ shape, x = 0 }: { shape: Shape; x?: number }) {
  const g = guide(shape)
  return (
    <g className="hw-marks" transform={`translate(${n(x)} 0)`}>
      {g.arrows.map((a, i) => <path key={i} d="M-12 0H12M5 -5L12 0L5 5" transform={`translate(${n(a.x)} ${n(-a.y)}) rotate(${n(-a.to)})`} />)}
      {g.numbers.map((m) => <text key={m.n} x={n(m.x)} y={n(-m.y + 9)} textAnchor="middle">{m.n}</text>)}
    </g>
  )
}
/** The whole picture. `again` starts it over. Its words are beside it, so it needs only a name, or none where a button has one. */
export function Picture({ shape, name, marks = false, moving = false, again = 0 }: { shape: Shape; name: string; marks?: boolean; moving?: boolean; again?: number }) {
  const side = 46, wide = shape.width + 2 * side
  return (
    <svg className="hw-picture" viewBox={`0 ${-ABOVE - 26} ${n(wide)} ${heightOf(1) + 34}`} {...(name ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })} style={{ aspectRatio: `${n(wide)} / ${heightOf(1) + 34}` }}>
      <Lines rows={1} wide={wide} />
      <Glyph key={again} shape={shape} x={side} moving={moving} />
      {marks && <Marks shape={shape} x={side} />}
    </svg>
  )
}
