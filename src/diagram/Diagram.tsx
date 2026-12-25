// Shows a diagram: the drawing from draw.ts as SVG, with its words (say.ts) for
// a screen reader. It scales up to the space it has and never below the size
// it was laid out for, so labels stay readable on the narrowest phone.

import { useMemo, type MouseEvent } from 'react'
import { picture, smallWidth, TALL, TALLEST } from './draw.ts'
import { nearest, type Spot } from './mark.ts'
import { say } from './say.ts'
import { arcPoints, textBox, type Mark, type XY } from './sketch.ts'
import type { Diagram, Markable } from './types.ts'

const r1 = (n: number) => Math.round(n * 100) / 100
const d = (pts: readonly XY[], close?: boolean) => `M${pts.map((p) => `${r1(p[0])} ${r1(p[1])}`).join('L')}${close ? 'Z' : ''}`

function Piece({ m }: { m: Mark }) {
  if (m.t === 'text') return <text x={r1(m.start ? textBox(m).x0 : m.at[0])} y={r1(m.at[1] + m.size * 0.32)} fontSize={m.size} className={m.italic ? 'dg-name' : m.start ? 'dg-start' : undefined}>{m.text}</text>
  if (m.t === 'dot') return <circle cx={r1(m.at[0])} cy={r1(m.at[1])} r={m.r} className={m.open ? 'dg-dot dg-open' : 'dg-dot'} {...(m.open ? { vectorEffect: 'non-scaling-stroke' } : {})} />
  const cls = `${m.ink ? `dg-${m.ink}` : 'dg-none'}${m.fill ? ` dg-${m.fill}` : ''}`
  const pts = m.t === 'path' ? m.pts : [...(m.pie ? [m.c] : []), ...arcPoints(m.c, m.rx, m.ry, m.from, m.to, 3)]
  return <path d={d(pts, m.t === 'path' ? m.close : m.pie)} className={cls} vectorEffect="non-scaling-stroke" />
}

/** The picture alone. `mark` is where the learner's answer sits and `right` where it belongs, on a line or a grid. */
export function DiagramView({ diagram, id, mark, right }: { diagram: Diagram; id?: string; mark?: Spot | null; right?: Spot | null }) {
  const high = mark === undefined ? TALL : TALLEST, p = useMemo(() => picture(diagram, high), [diagram, high])
  const at = (s: Spot): XY => [p.place!.origin[0] + s.x * p.place!.step[0], p.place!.origin[1] + s.y * p.place!.step[1]]
  const [mx, my] = mark ? at(mark) : [0, 0], [rx, ry] = right ? at(right) : [0, 0]
  return (
    <svg id={id} className="diagram" viewBox={`0 0 ${r1(p.w)} ${r1(p.h)}`} role="img" aria-label={say(diagram)}>
      {p.marks.map((m, i) => <Piece key={i} m={m} />)}
      {mark && <circle cx={r1(mx)} cy={r1(my)} r={7.5} className="dg-yours" vectorEffect="non-scaling-stroke" />}
      {right && <circle cx={r1(rx)} cy={r1(ry)} r={12} className="dg-right" vectorEffect="non-scaling-stroke" />}
    </svg>
  )
}

/** One of a question's choices, at the size it has there. Its words are given beside it (Session.tsx), so the drawing itself says nothing. */
export function SmallView({ diagram }: { diagram: Diagram }) {
  const p = useMemo(() => picture(diagram, TALL, smallWidth(diagram)), [diagram])
  return <svg className="diagram" viewBox={`0 0 ${r1(p.w)} ${r1(p.h)}`} aria-hidden="true">{p.marks.map((m, i) => <Piece key={i} m={m} />)}</svg>
}

/** A picture the learner taps to answer. A tap goes to the nearest tick or crossing; the arrow buttons and keys in Session.tsx move it from there. */
export function MarkView({ diagram, id, mark, right, onMark }: { diagram: Markable; id?: string; mark: Spot | null; right?: Spot | null; onMark?: (s: Spot) => void }) {
  const tap = (e: MouseEvent<HTMLDivElement>) => {
    const svg = e.currentTarget.querySelector('svg')
    if (!onMark || !svg) return
    const box = svg.getBoundingClientRect(), p = picture(diagram, TALLEST), k = p.w / box.width
    onMark(nearest(p.place!, [(e.clientX - box.left) * k, (e.clientY - box.top) * k]))
  }
  return <div className={onMark ? 'markable' : undefined} onClick={onMark ? tap : undefined}><DiagramView diagram={diagram} id={id} mark={mark} right={right} /></div>
}
