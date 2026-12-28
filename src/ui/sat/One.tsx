// A mixed set while it's going: one question at a time, in any order, and then
// all ten in a list. Nothing says whether an answer is right until the end.

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { isTextEntry } from '../../app/shortcuts.ts'
import type { Question } from '../../gen/sat/sets/kit.ts'
import { readTyped } from '../../gen/sat/sets/typed.ts'
import { answer, answered, goTo, isAnswered, later, spent, timeOf, type Sat } from '../../subjects/sat/sets.ts'
import { Blank } from '../lessons/box.tsx'
import { bringIn, useField } from '../lessons/field.ts'
import { Unkept } from '../lessons/Question.tsx'
import { ENTER_CHECKS, useKeys } from '../play/keys.ts'
import { Head } from '../play/kit.tsx'
import { desk, useScratch } from '../scratch/Scratch.tsx'
import { useDropsSecond } from '../sayit/drops.ts'
import { Hint } from '../SessHead.tsx'
import { TWICE_MS } from '../tap.ts'
import { watchAway } from '../timing.ts'
import { useRoom } from '../useRoom.ts'
import { About, Say } from './say.tsx'
import { NAMES } from './words.ts'

interface Props { s: Sat; questions: readonly Question[]; unkept: boolean; onChange: (s: Sat) => void; /** Kept as it stands, with nothing on the screen to change. */ onHold: (s: Sat) => void; onStop: () => void; onSee: (s: Sat) => void }

/** The set, and how long each question has been up. The clock stops while the page is out of sight. */
export function Sitting({ s, questions, unkept, onChange, onHold, onStop, onSee }: Props) {
  const now = useRef(s), since = useRef<number | null>(null), away = useRef(false), over = useRef(false), told = useRef({ onChange, onHold })
  useLayoutEffect(() => { told.current = { onChange, onHold } })
  /** Adds the time since the last look, then does what was asked. */
  const turn = (f: (s: Sat) => Sat): Sat => {
    const t = performance.now(), next = f(spent(now.current, since.current === null ? 0 : t - since.current, away.current))
    if (next.at !== now.current.at) away.current = document.visibilityState !== 'visible'
    if (since.current !== null) since.current = t
    now.current = next
    return next
  }
  const change = (f: (s: Sat) => Sat): void => { if (!over.current) told.current.onChange(turn(f)) }
  const keep = useRef(() => {})
  useLayoutEffect(() => { keep.current = () => { if (!over.current) told.current.onHold(turn((x) => x)) } })
  useEffect(() => {
    since.current = document.visibilityState === 'visible' ? performance.now() : null
    // Out of sight, it's kept as it stands: the page may never come back.
    const seen = () => { if (document.visibilityState === 'visible') since.current ??= performance.now(); else { keep.current(); since.current = null } }
    const gone = () => { keep.current() }
    document.addEventListener('visibilitychange', seen)
    window.addEventListener('pagehide', gone)
    const off = watchAway(window, document, () => { away.current = true })
    return () => { document.removeEventListener('visibilitychange', seen); window.removeEventListener('pagehide', gone); off(); keep.current() }
  }, [])
  const see = () => { if (over.current) return; const done = turn((x) => x); over.current = true; if (s.half === 'math') desk.clear(); onSee(done) }
  const clock = s.clock ? <Clock before={timeOf(s)} running={() => (since.current === null || now.current.at >= questions.length ? 0 : performance.now() - since.current)} /> : null
  return s.at < questions.length
    ? <One key={s.at} s={s} q={questions[s.at]} unkept={unkept} clock={clock} onDo={change} onStop={onStop} />
    : <All s={s} questions={questions} unkept={unkept} clock={clock} onDo={change} onStop={onStop} onSee={see} />
}

const minutes = (ms: number): string => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
/** Counts up, in the same gray as everything around it. */
function Clock({ before, running }: { before: number; running: () => number }) {
  const [shown, setShown] = useState(before)
  useEffect(() => {
    const tick = () => setShown(before + running())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [before]) // oxlint-disable-line react/exhaustive-deps -- `running` reads a ref
  return <p className="st-clock"><span className="visually-hidden">Time so far: </span>{minutes(shown)}</p>
}

/** The part of a number that's typed so far: nothing to say of it yet. */
const PART = /^\s*[-−–]?\s*\$?\s*[\d,]*\.?\d*\s*\/?\s*\d*\s*[%°]?\s*$/
type Do = (f: (s: Sat) => Sat) => void
/** The second click of a double one is never a press of its own. */
const once = (f: () => void) => (e: MouseEvent) => { if (e.detail < 2) f() }

export function One({ s, q, unkept, clock, onDo, onStop }: { s: Sat; q: Question; unkept: boolean; clock: ReactNode; onDo: Do; onStop: () => void }) {
  const screen = useRef<HTMLDivElement>(null), scroll = useRef<HTMLElement>(null), room = useRoom(screen), { into, onFocus } = useField(scroll), given = s.given[s.at], last = s.at + 1 === s.asks.length
  const scratch = useScratch(`${s.name}:${s.at}`, { offered: s.half === 'math', keys: false, set: s.name })
  useDropsSecond(String(s.at))
  // A keyboard that comes up can cover the box it came up for.
  useLayoutEffect(() => { const el = document.activeElement; if (el?.classList.contains('jv-blank')) bringIn(el) }, [room])
  const options = useRef<HTMLDivElement>(null), next = () => onDo((x) => goTo(x, x.at + 1)), before = () => onDo((x) => goTo(x, x.at - 1)), pick = (i: number) => onDo((x) => answer(x, q.options[i].text))
  useKeys((key, { single }) => {
    if (key === 'Escape') { onStop(); return true }
    if (key === 'Enter' || key === 'ArrowRight') { next(); return true }
    if (key === 'ArrowLeft') { if (s.at) before(); return true }
    if (q.options.length) {
      if (!single || !/^[1-4]$/.test(key)) return false
      const i = Number(key) - 1; pick(i)
      // Focus left on another choice would have Enter take that one.
      if (options.current?.contains(document.activeElement)) (options.current.children[i] as HTMLElement).focus({ preventScroll: true })
      return true
    }
    if (/^[!-~−–]$/.test(key)) return into(key)
  })
  const strange = !!q.typed && given.trim() !== '' && !PART.test(given) && !readTyped(given), unit = q.typed?.unit ?? '', money = unit === '$'
  const asked = (
    <>
      {clock}
      <About q={q} />
      <h2 className="prompt long story jv-ask" id="st-ask"><Say q={q}>{q.ask}</Say></h2>
      <div className="pn">
        {q.typed ? (
          <>
            <p className="pn-type">{money && <span aria-hidden="true">$</span>}<Blank label={`Your answer${unit ? `, in ${money ? 'dollars' : unit === '%' ? 'percent' : unit === '°' ? 'degrees' : unit}` : ''}`} value={given} onChange={(v) => onDo((x) => answer(x, v))} onEnter={next} most={20} />{unit && !money && <span aria-hidden="true">{unit}</span>}</p>
            <p className="pn-do">Type a whole number, a decimal or a fraction.</p>
            <p role="status" className={strange ? 'note' : 'visually-hidden'}>{strange ? 'That can’t be read yet. Type a number like 12, −3, 2.5 or 3/2.' : ''}</p>
          </>
        ) : (
          <div ref={options} className="pn-options" role="group" aria-labelledby="st-ask">
            {q.options.map((o, i) => <button key={i} type="button" className="secondary" aria-pressed={given === o.text} {...(given === o.text ? { [ENTER_CHECKS]: '' } : {})} onClick={() => pick(i)}><span className="pn-o"><Say q={q}>{o.text}</Say></span></button>)}
          </div>
        )}
      </div>
      <div className="hint-row st-row">
        <button type="button" className="st-later" aria-pressed={s.back[s.at]} onClick={() => onDo(later)}>Come back to this</button>
        <button type="button" className="linkish" onClick={() => onDo((x) => goTo(x, x.asks.length))}>See all ten</button>
      </div>
    </>
  )
  return (
    <div ref={screen} className={`screen session editing jv st${room}${scratch?.open ? ' padded' : ''}`} onFocus={onFocus} onKeyDown={(e) => { if (e.key === 'Escape' && !e.nativeEvent.isComposing && isTextEntry(e.target)) { e.preventDefault(); onStop() } }}>
      <Head title={NAMES[s.half]} says={`${NAMES[s.half]}, question ${s.at + 1} of ${s.asks.length}`} heading onStop={onStop} right={`${s.at + 1} of ${s.asks.length}`} tool={scratch?.tool} />
      <Unkept on={unkept} />
      <section ref={scroll} className="jv-scroll" tabIndex={0} aria-label="The question">
        {scratch ? <div className="jv-beside"><div>{asked}</div>{scratch.paper}</div> : asked}
      </section>
      <div className={`actionbar jv-bar${s.at ? ' two' : ''}`}>
        {s.at > 0 && <button type="button" className="secondary" onClick={once(before)}>Back</button>}
        <button type="button" className="primary" onMouseDown={(e) => e.preventDefault()} onClick={once(next)}>{last ? 'All ten' : 'Next'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** Every question and whether it has an answer, before any of them is looked at. */
export function All({ s, questions, unkept, clock, onDo, onStop, onSee }: { s: Sat; questions: readonly Question[]; unkept: boolean; clock: ReactNode; onDo: Do; onStop: () => void; onSee: () => void }) {
  const done = answered(s), open = questions.length - done, marked = s.back.filter(Boolean).length
  useDropsSecond('all')
  // The Enter that ends the set, pressed twice on the tenth question, would end it unseen.
  const since = useRef(0)
  useLayoutEffect(() => { since.current = performance.now() }, [])
  useKeys((key) => { if (key === 'Escape') { onStop(); return true } if (key === 'ArrowLeft') { onDo((x) => goTo(x, x.asks.length - 1)); return true } if (key === 'Enter') { if (done && performance.now() - since.current > TWICE_MS) onSee(); return true } })
  const state = (i: number) => [s.back[i] ? 'come back' : '', isAnswered(s, i) ? (questions[i].typed && !readTyped(s.given[i]) ? 'can’t be read' : 'answered') : 'no answer yet'].filter(Boolean).join(', ')
  return (
    <div className="screen session jv-lesson st">
      <Head title="All ten" heading onStop={onStop} />
      <div className="item">
        <Unkept on={unkept} />
        {clock}
        <p className="lead" role="status">{open ? `${open === 1 ? 'One has' : `${open} have`} no answer yet.` : 'Every one has an answer.'}{marked ? ` ${marked === 1 ? 'One is' : `${marked} are`} marked to come back to.` : ''}</p>
        <p className="jv-under">Open any of them. You can change an answer until you see how it went.</p>
        <ol className="jv-list st-all">
          {questions.map((q, i) => <li key={i}><button type="button" onClick={() => onDo((x) => goTo(x, i))}><span className="st-n">{i + 1}</span><span className="k"><Say q={q}>{q.ask}</Say></span> <span className="v">{state(i)}</span></button></li>)}
        </ol>
      </div>
      <div className="actionbar"><button type="button" className="primary" disabled={!done} onClick={once(onSee)}>See how it went{done > 0 && <Hint k="Enter" />}</button></div>
    </div>
  )
}
