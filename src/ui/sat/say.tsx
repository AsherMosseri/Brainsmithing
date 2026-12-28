// How a mixed set's question is set: its text, its table, its picture, and its algebra drawn.

import type { Question } from '../../gen/sat/sets/kit.ts'
import { plainText } from '../../gen/math/alg/expr.ts'
import { MathText } from '../MathText.tsx'
import { coded } from '../plain/coded.tsx'
import { SceneView } from '../plain/Scene.tsx'

/** A line of it. What's between stars is a title, or a word that's leaned on. */
export function Say({ q, children: s }: { q: Pick<Question, 'drawn'>; children: string }) {
  if (q.drawn) return <MathText>{s}</MathText>
  return <>{s.split(/\*([^*]+)\*/).map((x, i) => (i % 2 ? <em key={i}>{x}</em> : <span key={i}>{coded(x)}</span>))}</>
}
/** One to pick, inside its button. Drawn algebra is in words as well: a button can't be named by math alone. */
export function Choice({ q, children: s }: { q: Pick<Question, 'drawn'>; children: string }) {
  if (!q.drawn) return <span className="pn-o"><Say q={q}>{s}</Say></span>
  return <span className="pn-o"><span aria-hidden="true"><Say q={q}>{s}</Say></span><span className="visually-hidden">{plainText(s)}</span></span>
}
/** What the question is about: everything on the screen but what's asked. */
export function About({ q }: { q: Question }) {
  const { rows, code, chart } = q
  return (
    <div className="pn st-about">
      {q.text.map((x, i) => (x.startsWith('% ') ? <p key={i} className="st-title">{x.slice(2)}</p> : <p key={i} className="pn-text"><Say q={q}>{x}</Say></p>))}
      {(rows || code || chart) && <SceneView scene={{ ...(rows ? { rows } : {}), ...(code ? { code } : {}), ...(chart ? { chart } : {}) }} label="What the question is about" of="sat.sets" />}
    </div>
  )
}
