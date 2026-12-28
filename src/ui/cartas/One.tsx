// One longer read: the text, and then its four questions for anyone who wants
// them. Just reading is a whole way through. On a phone the text and a question
// are a tap apart, and each keeps its place; on a wide screen they stand side by
// side, as in "A longer read" (Reading.tsx), whose styles these are.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Choice, Read } from '../../gen/cartas/kit.ts'
import { choicesOf } from '../../subjects/cartas/catalog.ts'
import { arrive } from '../focus.ts'
import { Miss, Right } from '../icons.tsx'
import { Unkept } from '../lessons/Question.tsx'
import { useKeys } from '../play/keys.ts'
import { useDropsSecond } from '../sayit/drops.ts'
import { Hint, SessHead } from '../SessHead.tsx'
import { mixed } from '../spanish/mixed.tsx'
import { watchAway } from '../timing.ts'
import { TextView } from './Text.tsx'

/** Wide enough for both, at the width in base.css. */
const sideBySide = () => matchMedia('(min-width: 900px)').matches
const now = () => performance.now()

/** Where a text was left: the question, what was answered to it, and how the ones so far went. */
export interface Place { q: number; sent: string | null; fixed: 'right' | 'report' | null; oks: readonly boolean[] }

export function One({ read, seed, from, unkept, onAnswer, onFix, onPlace, onOut, onRead }: {
  read: Read
  /** For the order of the choices. */
  seed: number
  /** Where it was left, if it was left part-way. */
  from?: Place
  unkept: boolean
  onAnswer: (q: number, resp: string, ms: number, vis: boolean) => void
  onFix: (q: number, fix: 'right' | 'report') => void
  /** Once there's a place to go back to, and whenever it moves. */
  onPlace: (at: Place) => void
  onOut: () => void
  /** Read to the end: with how many were right, or null for just reading. */
  onRead: (right: number | null) => void
}) {
  const [show, setShow] = useState<'text' | 'ask'>('text'), [q, setQ] = useState(from?.q ?? 0), [picked, setPicked] = useState<string | null>(from?.sent ?? null), [sent, setSent] = useState<string | null>(from?.sent ?? null)
  const [fixed, setFixed] = useState<'right' | 'report' | null>(from?.fixed ?? null), [oks, setOks] = useState<readonly boolean[]>(from?.oks ?? [])
  const x = read.questions[q], choices = choicesOf(read.id, q, x, seed), last = q === read.questions.length - 1, over = sent !== null, mine = choices.find((c) => c.text === sent), right = choices.find((c) => c.ok)!
  const ask = useRef<HTMLHeadingElement>(null), text = useRef<HTMLElement>(null), title = useRef<HTMLHeadingElement>(null), go = useRef<HTMLButtonElement>(null)
  const scrolled = useRef({ text: 0, ask: 0 }), t0 = useRef<number | null>(null), away = useRef(false)
  useDropsSecond(`${show} ${q} ${over}`)
  useEffect(() => { arrive(title.current) }, [])
  const moved = useRef(onPlace)
  useEffect(() => { moved.current = onPlace })
  useEffect(() => { if (oks.length) moved.current({ q, sent, fixed, oks }) }, [q, sent, fixed, oks])
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  // A question's time begins when it's first on the screen.
  useLayoutEffect(() => { t0.current = null; away.current = false }, [q])
  useLayoutEffect(() => { if (show === 'ask' || sideBySide()) t0.current ??= now() }, [q, show])

  /** Between the text and the question, each where it was left. Focus moves with it. */
  const turn = (to: 'text' | 'ask') => {
    if (to === show) return
    scrolled.current[show] = window.scrollY
    flushSync(() => setShow(to))
    if (sideBySide()) return
    window.scrollTo(0, scrolled.current[to]);
    (to === 'ask' ? ask.current : text.current)?.focus({ preventScroll: true })
  }
  const pick = (c: Choice) => { if (over) return; flushSync(() => setPicked(c.text)); go.current?.focus({ preventScroll: true }) }
  const check = (resp = picked) => {
    if (over || resp === null) return
    onAnswer(q, resp, t0.current === null ? 0 : Math.round(now() - t0.current), !away.current && document.visibilityState === 'visible')
    flushSync(() => { setPicked(resp); setSent(resp); setOks([...oks, resp === right.text]) })
    go.current?.focus({ preventScroll: true })
  }
  const next = () => {
    if (!over) return
    if (last) { onRead(oks.filter(Boolean).length); return }
    flushSync(() => { setQ(q + 1); setPicked(null); setSent(null); setFixed(null); setShow('ask') })
    scrolled.current.ask = 0
    if (!sideBySide()) window.scrollTo(0, 0)
    ask.current?.focus({ preventScroll: true })
  }
  const seeLine = () => {
    turn('text')
    const el = text.current?.querySelector<HTMLElement>('mark.line')
    el?.scrollIntoView({ block: 'center' })
    el?.focus({ preventScroll: true })
  }
  const fix = (how: 'right' | 'report') => { if (fixed) return; setFixed(how); if (how === 'right') setOks([...oks.slice(0, -1), true]); onFix(q, how); go.current?.focus({ preventScroll: true }) }
  useKeys((k, { single }) => {
    if (k === 'Escape') { onOut(); return true }
    if (show === 'text' && !sideBySide()) { if (k === 'Enter') { turn('ask'); return true } return }
    if (single && !over && /^[1-9]$/.test(k) && Number(k) <= choices.length) { pick(choices[Number(k) - 1]); return true }
    if (k === 'Enter') { if (over) next(); else check(); return true }
  })
  const first = q === 0 && !over
  return (
    <div className={`screen session reading paged ct show-${show}`}>
      <SessHead label="Longer reads" out="Back" onPause={onOut} />
      <h1 ref={title} tabIndex={-1} lang="es" className="page-title">{read.title}</h1>
      <section ref={text} className="read-text" tabIndex={0} aria-label="The text">
        <p className="lead">{mixed(read.from)}</p>
        <TextView parts={read.parts} line={over ? x.line : undefined} />
        <div className="actionbar ct-turn">
          <button type="button" className="primary ct-to-ask" onClick={() => turn('ask')}>{first ? 'Four questions on it' : 'Back to the question'}<Hint k="Enter" /></button>
          {first && <button type="button" className="secondary" onClick={() => onRead(null)}>Just reading, all done</button>}
        </div>
      </section>
      <section className="read-ask" aria-label="The question">
        <p className="skill">Question {q + 1} of {read.questions.length}</p>
        <h2 ref={ask} tabIndex={-1} lang={x.lang} className="prompt long story">{mixed(x.ask)}</h2>
        <div className="choices stacked" role="group" aria-label="Your answer">
          {choices.map((c, i) => (
            <button key={c.text} type="button" aria-pressed={picked === c.text} disabled={over} className={over && c.ok ? 'right' : over && c.text === sent ? 'wrong' : undefined}
              onClick={() => pick(c)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) check(c.text) } }}>
              <span lang={x.lang}>{c.text}</span>{over && c.ok ? <Right /> : over && c.text === sent ? <Miss /> : <Hint k={`${i + 1}`} />}
            </button>
          ))}
        </div>
        <div className={`feedback${over ? ' shown' : ''}`}>
          <div aria-live="polite">
            {mine && (
              <>
                <p className={`verdict ${mine.ok ? 'right' : 'wrong'}`}>{mine.ok ? <Right /> : <Miss />}<span>{mine.ok ? 'Right.' : 'Not quite.'}</span></p>
                <p className="slip">{mixed(mine.why)}</p>
                {!mine.ok && <p className="slip"><b lang={x.lang}>{right.text}</b>{/[.?!]$/.test(right.text) ? '' : '.'} {mixed(right.why)}</p>}
              </>
            )}
          </div>
          {over && (
            <div className="fb-actions">
              <button type="button" className="linkish" onClick={seeLine}>See the line</button>
              {mine?.ok === false && <button type="button" className="quiet" disabled={!!fixed} onClick={() => fix('right')}>{fixed === 'right' ? 'Counted as right' : 'I was right'}</button>}
              <button type="button" className="quiet" disabled={!!fixed} onClick={() => fix('report')}>{fixed === 'report' ? 'Reported' : 'Report a problem'}</button>
            </div>
          )}
        </div>
        <Unkept on={unkept} />
        <div className="actionbar with-text">
          <button type="button" className="secondary to-text" onClick={() => turn('text')}>The text</button>
          <button ref={go} type="button" className="primary" disabled={!over && picked === null} onClick={() => { if (over) next(); else check() }}>{!over ? 'Check' : last ? 'Finish' : 'Next'}<Hint k="Enter" /></button>
        </div>
      </section>
    </div>
  )
}
