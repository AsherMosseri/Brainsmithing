// A passage and its questions, in a session or on "A longer read". Never timed,
// and nothing here says how long anything took.
//
// A short passage and its question share a page. A longer one on a phone has
// two pages, the passage and the question, one tap apart, and each keeps its
// place. On a wide screen they're always side by side, each scrolling by itself.
//
// The screen stays from one question to the next (its key is the passage), so the
// passage never jumps; only the question part starts afresh.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { keepPlace, placeIn } from '../app/reading-place.ts'
import type { Passage } from '../gen/reading/kit.ts'
import { numbered, type ReadingProblem } from '../gen/reading/reading.ts'
import type { Input } from '../sync/events.ts'
import { likelyInput, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Miss, Right } from './icons.tsx'
import { Italics, PassageText } from './Passage.tsx'
import { Hint, SessHead } from './SessHead.tsx'
import { watchAway } from './timing.ts'
import { useKeys } from './useKeys.ts'

const storage = (): Storage | null => { try { return localStorage } catch { return null } }

export interface Answered { ok: boolean; /** What's wrong with the choice made. */ slip?: string }
interface Props {
  passage: Passage; q: number; problem: ReadingProblem
  /** The first question shown of this passage, today: it opens on the passage. */
  opens: boolean
  /** The head's title, and the word on the way out. */
  label: string; out: string
  onOut: () => void; onNext: () => void
  /** "Not this one", before anything is answered. */
  onAside?: () => void
  onAnswer: (resp: string, ms: number, o: { visible: boolean; inp: Input }) => Promise<Answered>
  onRight: () => Promise<void>; onReport: () => Promise<void>
}

export function ReadingScreen(p: Props) {
  const { passage, q, problem } = p, x = passage.questions[q], options = problem.answer.options
  const s = useSettings()
  /** Too long for one page with its question, on a phone. */
  const paged = passage.size !== 's'
  const [show, setShow] = useState<'text' | 'ask'>(paged && p.opens ? 'text' : 'ask')
  const [raw, setRaw] = useState('')
  const [fb, setFb] = useState<(Answered & { sent: string }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [fixed, setFixed] = useState<'right' | 'report' | null>(null)
  const inflight = useRef(false), t0 = useRef(0), away = useRef(false)
  const title = useRef<HTMLHeadingElement>(null), ask = useRef<HTMLHeadingElement>(null), text = useRef<HTMLElement>(null), go = useRef<HTMLButtonElement>(null)
  const scrolled = useRef({ text: 0, ask: 0 }), asked = useRef<number | null>(null)

  // A new question: everything about the last one goes, and the passage stays as it was.
  const [at, setAt] = useState(q)
  if (at !== q) { setAt(q); setRaw(''); setFb(null); setFixed(null); if (paged) setShow('ask') }
  useLayoutEffect(() => {
    t0.current = performance.now()
    away.current = false
    if (asked.current === null || asked.current === q) {
      asked.current = q
      arrive(p.opens ? title.current : ask.current)
      return
    }
    asked.current = q
    scrolled.current.ask = 0
    if (paged) { if (!sideBySide()) window.scrollTo(0, 0) } else ask.current?.scrollIntoView({ block: 'start' })
    arrive(ask.current, go.current)
    // Whether it opens the passage only changes with the question.
  }, [q, paged, p.opens])
  // Closed part-way: back to the paragraph that was at the top, once the screen has started at its own.
  useEffect(() => {
    const n = placeIn(storage(), passage.id)
    if (p.opens && n > 1) text.current?.querySelector(`[data-n="${n}"]`)?.scrollIntoView({ block: 'start' })
  }, [passage.id, p.opens])
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  // The bookmark: the paragraph at the top of the page, as it moves.
  useEffect(() => {
    let due = 0
    const note = () => {
      due = 0
      const top = (sideBySide() ? text.current?.getBoundingClientRect().top ?? 0 : 0) + 8
      const n = [...(text.current?.querySelectorAll<HTMLElement>('[data-n]') ?? [])].find((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > top })?.dataset.n
      if (n) keepPlace(storage(), passage.id, Number(n))
    }
    const moved = () => { due ||= window.setTimeout(note, 250) }
    document.addEventListener('scroll', moved, { capture: true, passive: true })
    return () => { window.clearTimeout(due); document.removeEventListener('scroll', moved, { capture: true }) }
  }, [passage.id])

  /** Between the passage and the question, each where it was left. Focus moves with it, at once. */
  const turn = (to: 'text' | 'ask') => {
    if (to === show) return
    scrolled.current[show] = window.scrollY
    flushSync(() => setShow(to))
    if (sideBySide()) return
    window.scrollTo(0, scrolled.current[to]);
    (to === 'ask' ? ask.current : text.current)?.focus({ preventScroll: true })
  }
  const choose = (o: string) => { if (fb || inflight.current) return; flushSync(() => setRaw(o)); go.current?.focus({ preventScroll: true }) }
  const check = async (resp = raw) => {
    if (inflight.current) return
    if (fb) { p.onNext(); return }
    if (!options.some((o) => o.text === resp)) return
    inflight.current = true
    setBusy(true)
    const ms = Math.round(performance.now() - t0.current), visible = !away.current && document.visibilityState === 'visible'
    try { const a = await p.onAnswer(resp, ms, { visible, inp: likelyInput() }); setRaw(resp); setFb({ ...a, sent: resp }) } finally { inflight.current = false; setBusy(false) }
  }
  const fix = async (k: 'right' | 'report') => {
    if (fixed) return
    await (k === 'right' ? p.onRight() : p.onReport())
    setFixed(k)
    go.current?.focus({ preventScroll: true })
  }
  const showLine = () => {
    turn('text')
    const el = text.current?.querySelector<HTMLElement>('mark.line')
    el?.scrollIntoView({ block: 'center' })
    el?.focus({ preventScroll: true })
  }
  useKeys({ single: s.shortcuts, input: fb ? null : { choices: options.length }, scrolls: true }, (a) => {
    if (a.do === 'pause') p.onOut()
    else if (show === 'text' && !sideBySide()) { if (a.do === 'check') turn('ask') }
    else if (a.do === 'choose') choose(options[a.n - 1].text)
    else if (a.do === 'check') void check()
  })

  const aside = p.onAside && p.opens && !fb && <div className="hint-row"><button type="button" className="linkish" disabled={busy} onClick={p.onAside}>Not this one</button></div>
  const many = passage.questions.length
  return (
    <div className={`screen session reading${paged ? ` paged show-${show}` : ''}`}>
      <SessHead label={p.label} out={p.out} onPause={p.onOut} />
      <h1 ref={title} tabIndex={-1} className="page-title">{passage.title}</h1>
      <section ref={text} className="read-text" tabIndex={0} aria-label="The passage">
        <PassageText passage={passage} word={x.word} near={x.evidence} line={fb ? x.evidence : undefined} numbers={numbered(x, fb !== null)} />
        {paged && aside}
        {paged && (
          <div className="actionbar turn-page">
            <button type="button" className="primary" onClick={() => turn('ask')}>{p.opens && !fb ? 'On to the questions' : 'Back to the question'}<Hint k="Enter" /></button>
          </div>
        )}
      </section>
      <section className="read-ask" aria-label="The question">
        <p className="skill">{many > 1 ? `Question ${q + 1} of ${many}` : 'One question'}</p>
        <h2 ref={ask} tabIndex={-1} className="prompt story" data-prompt={problem.prompt}><Italics>{problem.prompt}</Italics></h2>
        <div className="choices stacked" role="group" aria-label="Your answer">
          {options.map((o, i) => (
            <button key={o.text} type="button" aria-pressed={raw === o.text} disabled={!!fb} className={fb && o.text === problem.answer.text ? 'right' : fb && o.text === fb.sent ? 'wrong' : undefined}
              onClick={() => choose(o.text)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) void check(o.text) } }}>
              <span><Italics>{o.text}</Italics></span>
              {fb && o.text === problem.answer.text ? <Right /> : fb && o.text === fb.sent ? <Miss /> : s.shortcuts && <Hint k={String(i + 1)} />}
            </button>
          ))}
        </div>
        {!paged && aside}
        <div className={`feedback${fb ? ' shown' : ''}`}>
          <div aria-live="polite">
            {fb && (
              <>
                <p className={`verdict ${fb.ok ? 'right' : 'wrong'}`}>{fb.ok ? <Right /> : <Miss />}<span>{fb.ok ? 'Right.' : 'Not quite. The answer is:'}</span></p>
                {!fb.ok && <p className="chosen"><Italics>{problem.answer.text}</Italics></p>}
                <p className="slip"><Italics>{x.why}</Italics></p>
                {fb.slip && <p className="slip">About the one you chose: <Italics>{fb.slip}</Italics></p>}
              </>
            )}
          </div>
          {fb && (
            <div className="fb-actions">
              <button type="button" className="linkish" onClick={showLine}>See the line</button>
              {!fb.ok && <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('right')}>{fixed === 'right' ? 'Counted as right' : 'I was right'}</button>}
              <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('report')}>{fixed === 'report' ? 'Reported' : 'Report a problem'}</button>
            </div>
          )}
        </div>
        <div className={`actionbar${paged ? ' with-text' : ''}`}>
          {paged && <button type="button" className="secondary to-text" onClick={() => turn('text')}>Passage</button>}
          <button ref={go} type="button" className="primary" disabled={busy || (!fb && !raw)} onClick={() => void check()}>{fb ? 'Next' : 'Check'}<Hint k="Enter" /></button>
        </div>
      </section>
    </div>
  )
}

/** Wide enough for the passage and its question side by side (the same width as in base.css). */
const sideBySide = () => matchMedia('(min-width: 900px)').matches
