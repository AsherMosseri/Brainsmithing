// How a mixed set went: how many of ten, which lessons to go over, and each
// question with what was answered and why. No percent, and nothing about what
// the test itself would say.

import { useState } from 'react'
import { SAT } from '../../gen/sat/index.ts'
import type { Question } from '../../gen/sat/sets/kit.ts'
import { cameOf, keyOf, paceLine, toGoOver, type Came, type Sat } from '../../subjects/sat/sets.ts'
import { Miss, Right } from '../icons.tsx'
import { Unkept } from '../lessons/Question.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { useDropsSecond } from '../sayit/drops.ts'
import { Hint } from '../SessHead.tsx'
import { About, Say } from './say.tsx'
import { NAMES } from './words.ts'

/** `late`: the lessons are closed for the day, so their names aren't links. */
export function End({ s, questions, late, unkept, onLesson, onReport, onMore, onPage }: { s: Sat; questions: readonly Question[]; late: boolean; unkept: boolean; onLesson: (id: string) => void; /** Null for one that was looked at another day. */ onReport: ((i: number) => void) | null; onMore: () => void; onPage: () => void }) {
  const came = questions.map((q, i) => cameOf(q, s.given[i])), right = came.filter((c) => c.right).length, over = toGoOver(questions, came), title = (id: string) => SAT.skillOf(id)?.title ?? id
  useDropsSecond('end')
  useKeys((k) => { if (k === 'Escape' || k === 'Enter') { onPage(); return true } })
  return (
    <div className="screen session jv-lesson st">
      <div className="item">
        <p className="skill">{NAMES[s.half]}</p>
        <Ask on="end">{right} of {questions.length}</Ask>
        {s.clock && <p className="lead">{paceLine(s)}</p>}
        <Unkept on={unkept} />
        <section className="section" aria-labelledby="st-over">
          <h2 id="st-over">To go over</h2>
          {over.length === 0 ? <p className="lead">Nothing from this one.</p> : late ? <p className="lead">{over.map(title).join(', ')}. The lessons are open again tomorrow.</p>
            : <ul className="jv-list">{over.map((id) => <li key={id}><button type="button" onClick={() => onLesson(id)}><span className="k">{title(id)}</span></button></li>)}</ul>}
        </section>
        <section className="section" aria-labelledby="st-ten">
          <h2 id="st-ten">The ten</h2>
          <p className="lead">Open one to see why.</p>
          {questions.map((q, i) => <Went key={i} n={i + 1} q={q} given={s.given[i]} came={came[i]} lesson={title(q.lesson)} onLesson={late ? null : () => onLesson(q.lesson)} onReport={onReport && (() => onReport(i))} />)}
        </section>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onPage}>Done<Hint k="Enter" /></button>
        {!late && <button type="button" className="quiet" onClick={onMore}>Another set</button>}
      </div>
    </div>
  )
}

const HOW = (c: Came): string => (c.right ? 'right' : c.blank ? 'left blank' : 'missed')
/** One question, folded until it's opened. */
function Went({ n, q, given, came, lesson, onLesson, onReport }: { n: number; q: Question; given: string; came: Came; lesson: string; onLesson: (() => void) | null; onReport: (() => void) | null }) {
  const [told, setTold] = useState(false)
  return (
    <details className="jv-unit st-went">
      <summary><span className="st-n">{n}</span><span className="st-asked"><Say q={q}>{q.ask}</Say></span><span className={`v ${came.right ? 'pn-right' : 'pn-wrong'}`}>{came.right ? <Right /> : <Miss />} {HOW(came)}</span></summary>
      <div className="st-open">
        <About q={q} />
        {q.typed ? (
          <>
            {given.trim() && !came.right && <p className="pn-key"><span className="jv-label">You typed</span> {given}</p>}
            <p className="pn-key"><span className="jv-label">Answer</span> <strong>{keyOf(q)}</strong></p>
          </>
        ) : (
          <ul className="st-choices" aria-label="Choices">
            {q.options.map((o, i) => (
              <li key={i} className={o.right ? 'is-right' : given === o.text ? 'is-mine' : undefined}>
                <span className="pn-o"><Say q={q}>{o.text}</Say></span>
                {o.right ? <span className="st-tag pn-right"><Right /> {given === o.text ? 'yours, and right' : 'right'}</span> : given === o.text ? <span className="st-tag pn-wrong"><Miss /> yours</span> : null}
              </li>
            ))}
          </ul>
        )}
        {came.note && <p className="slip"><Say q={q}>{came.note}</Say></p>}
        <p className="jv-label">Why</p>
        {q.why.map((w, i) => <p key={i} className="slip"><Say q={q}>{w}</Say></p>)}
        {q.steps && <ol className="st-steps">{q.steps.map((w, i) => <li key={i}><Say q={q}>{w}</Say></li>)}</ol>}
        <div className="fb-actions">
          {onLesson ? <button type="button" className="linkish" onClick={onLesson}>{lesson}</button> : <p className="jv-under">From “{lesson}”</p>}
          {onReport && <button type="button" className="quiet" disabled={told} onClick={() => { setTold(true); onReport() }}>{told ? 'Reported' : 'Report a problem'}</button>}
        </div>
      </div>
    </details>
  )
}
