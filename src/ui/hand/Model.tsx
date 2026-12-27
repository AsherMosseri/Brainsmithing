// A model on its lines, as an SVG: still or drawn stroke by stroke, with small
// numbers and arrows if they're wanted. Its picture is measured in the paper's
// units, upside down, since a screen counts from the top.

import type { CSSProperties } from 'react'
import { trail } from '../../gen/hand/curve.ts'
import { guide } from '../../gen/hand/guide.ts'
import type { Shape } from '../../gen/hand/write.ts'
import { ABOVE, baseOf, heightOf, n, pathOf, times } from './paper.ts'

/** The four lines, for each row. */
export function Lines({ rows, wide, from = 0 }: { rows: number; wide: number; from?: number }) {
  return (
    <g className="hw-lines">
      {Array.from({ length: rows }, (_, r) => [200, 100, 0, -100].map((y) => <line key={`${r} ${y}`} className={y === 0 ? 'base' : y === 100 ? 'mid' : undefined} x1={from} x2={wide} y1={-baseOf(r) - y} y2={-baseOf(r) - y} />))}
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
/** `size` is how big they are beside the letter: smaller where it's drawn large. */
export function Marks({ shape, x = 0, size }: { shape: Shape; x?: number; size: number }) {
  const g = guide(shape), scale = ` scale(${size.toFixed(2)})`
  return (
    <g className="hw-marks" transform={`translate(${n(x)} 0)`}>
      {g.arrows.map((a, i) => <path key={i} d="M-12 0H12M5 -5L12 0L5 5" transform={`translate(${n(a.x)} ${n(-a.y)}) rotate(${n(-a.to)})${scale}`} />)}
      {g.numbers.map((m) => <text key={m.n} x={n(m.x)} y={n(-m.y + 9 * size)} textAnchor="middle" style={{ fontSize: `${n(27 * size)}px` }}>{m.n}</text>)}
    </g>
  )
}
/** The whole picture, still. Its words are beside it, so it needs only a name, or none where a button has one. */
export function Picture({ shape, name }: { shape: Shape; name: string }) {
  const side = 46, wide = shape.width + 2 * side
  return (
    <svg className="hw-picture" viewBox={`0 ${-ABOVE - 26} ${n(wide)} ${heightOf(1) + 34}`} {...(name ? { role: 'img', 'aria-label': name } : { 'aria-hidden': true })} style={{ aspectRatio: `${n(wide)} / ${heightOf(1) + 34}` }}>
      <Lines rows={1} wide={wide} />
      <Glyph shape={shape} x={side} />
    </svg>
  )
}

/** Over and under a letter drawn large, in units. */
const ROOM = 28
/** How high and how low a letter goes, with its numbers and arrows, and never less than from the base line to the middle one. */
export function reachOf(shape: Shape): { top: number; bottom: number } {
  const g = guide(shape), ys = [...shape.strokes.flatMap((s) => trail(s.of, 12)), ...g.numbers, ...g.arrows].map((p) => p.y)
  return { top: Math.max(100, ...ys) + ROOM, bottom: Math.min(0, ...ys) - ROOM }
}
/** One letter as big as the page has room for, to watch, with its strokes drawn, numbered and pointed. `again` starts it over. It's only as high as it goes itself, on lines that run right across. */
export function Large({ shape, name, again = 0 }: { shape: Shape; name: string; again?: number }) {
  const side = 46, wide = shape.width + 2 * side, { top, bottom } = reachOf(shape), tall = top - bottom
  return (
    <svg className="hw-picture large" viewBox={`0 ${n(-top)} ${n(wide)} ${n(tall)}`} role="img" aria-label={name} style={{ aspectRatio: `${n(wide)} / ${n(tall)}` }}>
      <Lines rows={1} from={-4000} wide={4000} />
      <Glyph key={again} shape={shape} x={side} moving />
      <Marks shape={shape} x={side} size={tall / 420} />
    </svg>
  )
}
