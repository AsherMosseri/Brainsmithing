// Sprint: one opt-in minute of facts the learner already knows, against their
// own best. An intro, the minute itself, then a plain result with the right
// answers to anything missed. Nothing here is recorded except a new best
// (decision 97), so leaving at any point costs nothing.
//
// The minute runs on performance.now() and stops whenever the app isn't in
// front. The problem on screen is put away at a pause, so a pause can't buy
// time to think.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { display, press, type Key } from '../app/keypad.ts'
import { actionFor, isHeld, isPhysicalKey, type Action, type Context } from '../app/shortcuts.ts'
import { rng } from '../engine/rng.ts'
import type { Problem } from '../gen/mental/types.ts'
import { answerText, check } from '../subjects/items.ts'
import {
  bestKey, bestOf, dealer, isNewBest, pauseClock, readClock, resumeClock, rightCount, secondsLeft, sprintOffered, sprintPool, sprintTime,
  startClock, timeUp, versus, type SprintAnswer, type Versus,
} from '../subjects/mental/sprint.ts'
import type { Input } from '../sync/events.ts'
import { likelyInput, useApp, useDerived, useNow, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { yoursText } from './format.ts'
import { Hint, Keypad, SessHead } from './Session.tsx'
import { mostUsed, watchAway } from './timing.ts'

const TICK_MS = 250
/** Enter does nothing this long after the result shows: the learner may still be typing when the minute ends. */
const SETTLE_MS = 1000
/** One spoken note near the end; the countdown itself is never read out. */
const NOTE_S = 10

const BY: Record<Input, string> = { pad: 'with the keypad', kbd: 'with the keyboard' }

interface Result { answers: SprintAnswer[]; right: number; best: number | null; inp: Input }
type State = { k: 'intro' } | { k: 'run'; seed: string; pool: string[] } | { k: 'result'; result: Result }

/** Keys for a Sprint screen, by the app's shortcut rules. Layout effects, so a key pressed as a screen appears isn't lost. */
function useSprintKeys(input: Context['input'], on: (a: Action) => void) {
  const ref = useRef({ input, on })
  useLayoutEffect(() => { ref.current = { input, on } })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isPhysicalKey(e)) document.body.classList.add('kb')
      if (isHeld(e)) { e.preventDefault(); return }
      const a = actionFor(e, { single: false, input: ref.current.input })
      if (!a) return
      e.preventDefault()
      ref.current.on(a)
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
}

export function SprintScreen() {
  const { booted, router } = useApp()
  const { store } = booted
  const d = useDerived()
  const s = useSettings()
  const now = useNow()
  const offered = sprintOffered(d, now, s)
  const [st, setSt] = useState<State>({ k: 'intro' })
  const home = useCallback(() => router.go('home'), [router])

  // Opened by its address, or left open into the evening: Today shows what there is instead.
  useEffect(() => { if (st.k === 'intro' && !offered) router.go('home', { replace: true }) }, [st.k, offered, router])

  const start = () => {
    if (!sprintOffered(store.derived, new Date(), s)) { home(); return }
    setSt({ k: 'run', seed: `${store.writer}:sprint:${Date.now()}`, pool: sprintPool(store.derived) })
  }
  const finish = useCallback((answers: SprintAnswer[], inputs: Input[]) => {
    const inp = mostUsed(inputs, likelyInput())
    const right = rightCount(answers)
    const best = bestOf(store.derived, inp)
    if (isNewBest(right, best)) void store.record({ k: 'st', key: bestKey(inp, store.writer), val: right })
    setSt({ k: 'result', result: { answers, right, best, inp } })
  }, [store])

  // Each screen starts at its top.
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st])
  if (st.k === 'run') return <Round key={st.seed} seed={st.seed} pool={st.pool} onDone={finish} onLeave={home} />
  if (st.k === 'result') return <ResultScreen result={st.result} again={offered ? start : null} onLeave={home} />
  if (!offered) return <div className="screen session" aria-busy="true" />
  return <Intro bests={{ pad: bestOf(d, 'pad'), kbd: bestOf(d, 'kbd') }} onStart={start} onLeave={home} />
}

function Intro({ bests, onStart, onLeave }: { bests: Record<Input, number | null>; onStart: () => void; onLeave: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useSprintKeys(null, (a) => { if (a.do === 'check') onStart(); else if (a.do === 'pause') onLeave() })
  const known = (['pad', 'kbd'] as const).filter((i) => bests[i] !== null)
  return (
    <div className="screen session">
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">60-second sprint</h1>
        <div className="prose">
          <p>One minute of problems you already know, mostly times tables. Answer as many as you like, and skip any you want to.</p>
          <p>{known.length ? `Your best is ${known.map((i) => `${bests[i]} right ${BY[i]}`).join(', and ')}.` : 'There’s no best yet, so the first one sets it.'}</p>
          <p>The only thing it’s compared with is your own best. Nothing here changes your reviews or your stats.</p>
        </div>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onStart}>Start<Hint k="Enter" /></button>
        <button type="button" className="quiet" onClick={onLeave}>Back to today</button>
      </div>
    </div>
  )
}

function Round({ seed, pool, onDone, onLeave }: { seed: string; pool: string[]; onDone: (answers: SprintAnswer[], inputs: Input[]) => void; onLeave: () => void }) {
  const s = useSettings()
  const now = useNow()
  const [deal] = useState(() => dealer(pool, rng(seed)))
  // How many problems have been shown, for a fresh prompt (and focus) each time.
  const [cur, setCur] = useState<{ n: number; problem: Problem }>(() => ({ n: 0, problem: deal() }))
  const [raw, setRaw] = useState('')
  const [left, setLeft] = useState(() => secondsLeft(startClock(0), 0))
  const [paused, setPaused] = useState(false)
  const clock = useRef(startClock(0))
  const answers = useRef<SprintAnswer[]>([])
  const inputs = useRef<Input[]>([])
  const typedBy = useRef<Input | null>(null)
  const over = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)

  /** Reads the clock into the screen: ends the minute, or shows the pause if the device slept. False once it isn't running. */
  const read = useCallback((): boolean => {
    if (over.current) return false
    const t = performance.now()
    clock.current = readClock(clock.current, t)
    if (timeUp(clock.current, t)) {
      over.current = true
      onDone(answers.current, inputs.current)
      return false
    }
    setLeft(secondsLeft(clock.current, t))
    if (clock.current.since === null) { setPaused(true); return false }
    return true
  }, [onDone])

  useLayoutEffect(() => {
    clock.current = startClock(performance.now())
    const id = setInterval(read, TICK_MS)
    return () => clearInterval(id)
  }, [read])
  // Each problem takes focus, even from Check or Skip, so a screen reader reads it at once.
  useEffect(() => { arrive(heading.current, document.activeElement) }, [cur.n, paused])

  const next = () => { setCur({ n: cur.n + 1, problem: deal() }); setRaw(''); typedBy.current = null }
  const pause = useCallback(() => {
    if (over.current) return
    clock.current = pauseClock(clock.current, performance.now())
    read()
  }, [read])
  // Another app in front, or the screen off: the minute waits.
  useEffect(() => watchAway(window, document, pause), [pause])
  // Bedtime can come while it's paused; nothing timed starts again then.
  const [late, setLate] = useState(false)
  const calm = late || !sprintTime(now, s)
  const resume = () => {
    if (over.current) return
    if (!sprintTime(new Date(), s)) { setLate(true); return }
    clock.current = resumeClock(clock.current, performance.now())
    next()
    setPaused(false)
  }

  const ready = raw !== '' && raw !== '−' && !raw.endsWith('.')
  const answer = (resp: string | null) => {
    if (!read()) return
    answers.current.push({ problem: cur.problem, resp, ok: resp !== null && check(cur.problem, resp) })
    if (resp !== null) inputs.current.push(typedBy.current ?? likelyInput())
    next()
  }
  const submit = () => { if (ready) answer(raw) }
  const type = (k: Key, by: Input) => { typedBy.current = by; setRaw((r) => press(r, k)) }

  useSprintKeys(paused ? null : 'keypad', (a) => {
    if (paused) {
      if (calm) { if (a.do === 'check' || a.do === 'pause') onLeave() }
      else if (a.do === 'check' || a.do === 'pause') resume()
    } else if (a.do === 'type') type(a.key, 'kbd')
    else if (a.do === 'check') submit()
    else if (a.do === 'pause') pause()
  })

  if (paused) {
    return (
      <div className="screen session">
        <div className="item">
          <h1 ref={heading} tabIndex={-1} className="page-title">Paused with {left} s left</h1>
          <div className="prose">
            <p>{calm ? 'It’s late enough that timed rounds are done for today, so this one stops here. Nothing is lost.' : 'You’ll get a new problem when you resume. If you’d rather stop, that’s fine: an unfinished sprint isn’t kept.'}</p>
          </div>
        </div>
        <div className="actionbar">
          {!calm && <button type="button" className="primary" onClick={resume}>Resume<Hint k="Enter" /></button>}
          <button type="button" className={calm ? 'primary' : 'quiet'} onClick={onLeave}>Back to today</button>
        </div>
      </div>
    )
  }
  const { prompt } = cur.problem
  return (
    <div className="screen session sprint">
      <SessHead label="Sprint" onPause={pause} right={`${left} s`} />
      <div className="item">
        <h1 key={cur.n} ref={heading} tabIndex={-1} className={`prompt${prompt.length > 18 ? ' long' : ''}`}>{prompt}</h1>
        <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer" aria-live="off">
          <span>{display(raw)}</span><span className="caret" aria-hidden="true" />
        </output>
        <p className="visually-hidden" role="status">{left <= NOTE_S ? `${NOTE_S} seconds left` : ''}</p>
      </div>
      <div className="pad">
        <Keypad disabled={false} onKey={(k) => type(k, 'pad')} />
        <div className="actionbar sprint-bar">
          <button type="button" className="secondary" onClick={() => answer(null)}>Skip</button>
          <button type="button" className="primary" disabled={!ready} onClick={submit}>Check<Hint k="Enter" /></button>
        </div>
      </div>
    </div>
  )
}

/** The score beside the learner's own best, plainly. */
function besideBest(v: Versus, best: number | null, inp: Input): string {
  switch (v) {
    case 'none': return 'There’s no best to compare with yet, and that’s fine.'
    case 'first': return `That’s your first one ${BY[inp]}, so it’s your best so far.`
    case 'beat': return `That beats your best of ${best} ${BY[inp]}.`
    case 'met': return `That matches your best ${BY[inp]}.`
    case 'below': return `Your best ${BY[inp]} is still ${best}. Some minutes go slower than others.`
  }
}

function ResultScreen({ result, again, onLeave }: { result: Result; again: (() => void) | null; onLeave: () => void }) {
  const { answers, right, best, inp } = result
  const heading = useRef<HTMLHeadingElement>(null)
  const shownAt = useRef(0)
  useLayoutEffect(() => { shownAt.current = performance.now() }, [])
  useEffect(() => { arrive(heading.current, document.activeElement) }, [])
  // The minute ends mid-answer: an Enter or a tap meant for Check mustn't leave this screen before it's been seen.
  const settled = (f: () => void) => () => { if (performance.now() - shownAt.current >= SETTLE_MS) f() }
  const leave = settled(onLeave)
  useSprintKeys(null, (a) => { if (a.do === 'check' || a.do === 'pause') leave() })
  const missed = answers.filter((x) => !x.ok)
  return (
    <div className="screen session">
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{right > 0 ? `Time’s up. ${right} right.` : 'Time’s up. None right this time.'}</h1>
        <p className="lead">{besideBest(versus(right, best), best, inp)}</p>
        {missed.length > 0 && (
          <section className="section" aria-labelledby="sprint-missed">
            <h2 id="sprint-missed">The answers to the others</h2>
            <ul className="rows">
              {missed.map((x, i) => (
                <li key={i}>
                  <span className="k">{x.problem.prompt}<small>{x.resp === null ? 'Skipped.' : yoursText(x.resp)}</small></span>
                  <span className="v">{display(answerText(x.problem).replace('-', '−'))}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={leave}>Back to today<Hint k="Enter" /></button>
        {again && <button type="button" className="quiet" onClick={settled(again)}>Go again</button>}
      </div>
    </div>
  )
}
