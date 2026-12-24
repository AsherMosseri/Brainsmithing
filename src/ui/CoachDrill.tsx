// The timed-calls drill on screen: a generated match on a real-time field
// timer. Each event plays a tone and shows its cue in a live region; tap mode
// takes one of four calls inside the event's 3-second window (1 to 4 on a
// keyboard), say-it mode has the learner say the call out loud and rate it
// after the window. Every response is an attempt event, recorded as it
// happens; a short results list closes the match.
//
// The match itself is plain data (drill.ts: advance, tapRun, rateRun). Here
// the clock runs on performance.now(), checked every 100 ms; Pause (Esc, or
// the app going to the background) stops it, so nothing is lost.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { actionFor, isHeld, isPhysicalKey } from '../app/shortcuts.ts'
import {
  advance, attemptFor, clockAt, isRight, markAway, openAt, planDrill, RATINGS, rateRun, startRun, stopRun, tapRun, timerOf,
  type DrillPlan, type Out, type Phase, type PlannedEvent, type Rating, type Result, type Run,
} from '../subjects/ftc/drill.ts'
import { useApp, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Miss, Right } from './icons.tsx'
import { watchAway } from './timing.ts'
import { primeTones, releaseTones, tone } from './tones.ts'

export type DrillMode = Run['mode']

const TICK_MS = 100

const PHASE_CUE: Record<Phase, string> = {
  auto: 'AUTO: hands off everything but stop.',
  transition: 'Transition: stop AUTO, select the TeleOp OpMode, INIT, start.',
  teleop: 'TELEOP: drive.',
  over: 'The match is over: press stop.',
}
const PHASE_NAME: Record<Phase, string> = { auto: 'AUTO', transition: 'Transition', teleop: 'TELEOP', over: 'Match over' }

const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]

type WakeLock = { release(): Promise<void> }

export function Drill({ mode, cycle, onAgain, onExit }: { mode: DrillMode; cycle: number; onAgain: () => void; onExit: () => void }) {
  const { booted } = useApp()
  const s = useSettings()
  const [plan] = useState(() => planDrill(newSeed(), cycle))
  const [run, setRun] = useState(() => startRun(plan, mode))
  const [paused, setPaused] = useState(false)
  // The latest run and the clock, for the timer, the keys and the handlers.
  const live = useRef(run)
  const clock = useRef<{ t0: number; pausedAt: number | null }>({ t0: 0, pausedAt: null })
  const wake = useRef<WakeLock | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const elapsed = useCallback(() => (clock.current.pausedAt ?? performance.now()) - clock.current.t0, [])
  const apply = useCallback(([next, out]: [Run, Out]) => {
    live.current = next
    setRun(next)
    for (const t of out.tones) tone(t)
    const vis = document.visibilityState === 'visible'
    for (const { i, result } of out.records) void booted.store.record(attemptFor(plan, i, result, vis && !next.away[i]))
  }, [booted, plan])
  const step = useCallback(() => {
    if (clock.current.pausedAt === null && !live.current.over) apply(advance(plan, live.current, elapsed()))
  }, [apply, elapsed, plan])

  const lock = useCallback(() => {
    const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<WakeLock> } }).wakeLock
    void wl?.request('screen').then((l) => { if (live.current.over) void l.release(); else wake.current = l }, () => undefined)
  }, [])

  useEffect(() => {
    clock.current = { t0: performance.now(), pausedAt: null }
    step()
    const id = setInterval(step, TICK_MS)
    return () => clearInterval(id)
  }, [step])
  useEffect(() => { arrive(heading.current) }, [])
  useEffect(() => {
    lock()
    return () => {
      void wake.current?.release().catch(() => undefined)
      wake.current = null
      // Left mid-match (the Back button): give the audio session back. After a match it already was, and by now "Run another match" has taken it again.
      if (!live.current.over) releaseTones()
    }
  }, [lock])
  useEffect(() => {
    if (!run.over) return
    void wake.current?.release().catch(() => undefined)
    wake.current = null
    releaseTones()
  }, [run.over])

  const pause = useCallback(() => {
    if (live.current.over || clock.current.pausedAt !== null) return
    clock.current.pausedAt = performance.now()
    setPaused(true)
  }, [])
  const resume = () => {
    const c = clock.current
    if (live.current.over || c.pausedAt === null) return
    primeTones()
    c.t0 += performance.now() - c.pausedAt
    c.pausedAt = null
    setPaused(false)
    lock()
    step()
  }
  // Time away doesn't count: the open window's timing is marked invalid, and a hidden page pauses the match.
  useEffect(() => watchAway(window, document, () => {
    live.current = markAway(plan, live.current, elapsed())
    setRun(live.current)
    if (document.visibilityState !== 'visible') pause()
  }), [plan, elapsed, pause])

  const tap = (i: number, id: string) => { if (clock.current.pausedAt === null) apply(tapRun(plan, live.current, i, id, elapsed())) }
  const rate = (r: Rating) => apply(rateRun(live.current, r))
  const stop = () => apply([stopRun(live.current, elapsed()), { tones: [], records: [] }])

  const cur = run.shown >= 0 ? plan.events[run.shown] : null
  const rating = mode === 'say' && run.queue.length ? plan.events[run.queue[0]] : null
  const choices = mode === 'tap' && cur && !run.over ? cur.choices : []
  const keyChoices = rating ? RATINGS.length : choices.length

  // Keys: 1 to 4 for a call, or 1 to 3 for a rating, when single-key shortcuts are on; Esc pauses and resumes.
  const keys = useRef({ keyChoices, single: s.shortcuts, choose: (n: number) => void n, esc: () => {} })
  useLayoutEffect(() => {
    keys.current = {
      keyChoices, single: s.shortcuts,
      choose: (n) => { if (rating) rate(RATINGS[n - 1].id); else if (cur) tap(run.shown, cur.choices[n - 1].id) },
      esc: () => (paused ? resume() : pause()),
    }
  })
  useLayoutEffect(() => {
    const fn = (ev: KeyboardEvent) => {
      if (isPhysicalKey(ev)) document.body.classList.add('kb')
      if (isHeld(ev)) return
      const k = keys.current
      const a = actionFor(ev, { single: k.single, input: k.keyChoices ? { choices: k.keyChoices } : null })
      if (a?.do === 'choose') { ev.preventDefault(); k.choose(a.n) }
      else if (a?.do === 'pause') { ev.preventDefault(); k.esc() }
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])

  if (run.over) return <Results plan={plan} run={run} rating={rating} onRate={rate} single={s.shortcuts} onAgain={onAgain} onExit={onExit} />

  const field = clockAt(run.ms)
  const open = openAt(plan, run.ms)
  const result = cur ? run.results[run.shown] : undefined
  const hint = (k: string) => (s.shortcuts ? <span className="kbd-hint" aria-hidden="true">{k}</span> : null)
  const cue = cur ? cur.cue : run.phase ? PHASE_CUE[run.phase] : ''
  let verdict = null
  if (run.last === 'no-window') verdict = <p className="drill-note">No call is due right now.</p>
  else if (cur && result?.by === 'tap') {
    verdict = result.ok
      ? <p className="verdict right"><Right /><span>Right: {cur.say}, {secs(result.ms)}.</span></p>
      : <p className="verdict wrong"><Miss /><span>{result.resp ? 'Not quite.' : `No call in ${cur.window} seconds.`} The call was {cur.say}.</span></p>
  }

  return (
    <div className="screen session drill" data-seed={plan.seed} data-cycle={plan.cycleS}>
      <header className="sess-head">
        <button type="button" className="quiet" onClick={paused ? resume : pause}>{paused ? 'Resume' : 'Pause'}{hint('Esc')}</button>
        <p className="block">Timed calls</p>
        <button type="button" className="quiet stop" onClick={stop}>Stop</button>
      </header>
      <div className="item">
        <p className="drill-phase">{PHASE_NAME[field.phase]}{field.phase === 'transition' ? `, ${field.transitionLeft} s` : ''}{paused ? ', paused' : ''}</p>
        <p className="drill-clock" role="timer" aria-label={`Field timer ${field.timer}`}>{field.timer}</p>
        {/* The cue is the screen's heading and its live region: each new cue is read out as it appears. */}
        <h1 ref={heading} className="prompt long drill-cue" tabIndex={-1} aria-live="assertive" aria-atomic="true">{cue}</h1>
        <div className="drill-feedback" aria-live="polite">{verdict}</div>
      </div>
      <div className="pad">
        {mode === 'tap' ? (
          cur ? (
            <div className="calls" role="group" aria-label="Calls">
              {choices.map((c, n) => (
                <button key={c.id} type="button" disabled={paused || open !== run.shown || !!result} aria-pressed={result?.by === 'tap' && result.resp === c.id}
                  onMouseDown={(ev) => ev.preventDefault()} onClick={() => tap(run.shown, c.id)}>
                  {c.label}{hint(String(n + 1))}
                </button>
              ))}
            </div>
          ) : <p className="drill-note">The calls show with the first event, in TELEOP.</p>
        ) : rating ? (
          <RatePanel ev={rating} left={run.queue.length} onRate={rate} single={s.shortcuts} />
        ) : (
          <p className="drill-note">{open >= 0 ? 'Say the call now.' : 'Say each call out loud when its event shows. You rate it after its 3 seconds.'}</p>
        )}
        {paused && (
          <div className="actionbar">
            <button type="button" className="primary" onClick={resume}>Resume</button>
          </div>
        )}
      </div>
    </div>
  )
}

function RatePanel({ ev, left, onRate, single }: { ev: PlannedEvent; left: number; onRate: (r: Rating) => void; single: boolean }) {
  return (
    <div className="rate-call">
      <p>At {timerOf(ev)} the call was <strong>{ev.say}</strong>. How did you do?{left > 1 ? ` (${left - 1} more to rate.)` : ''}</p>
      <div className="calls" role="group" aria-label="Rate your call">
        {RATINGS.map((r, n) => (
          <button key={r.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onRate(r.id)}>
            {r.label}{single && <span className="kbd-hint" aria-hidden="true">{n + 1}</span>}
          </button>
        ))}
      </div>
    </div>
  )
}

function Results({ plan, run, rating, onRate, single, onAgain, onExit }: {
  plan: DrillPlan; run: Run; rating: PlannedEvent | null; onRate: (r: Rating) => void; single: boolean; onAgain: () => void; onExit: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current, document.activeElement) }, [])
  const rows = plan.events.map((ev, i) => ({ ev, r: run.results[i], i })).filter(({ i }) => run.closed[i])
  const right = rows.filter(({ r }) => isRight(r)).length
  const rated = rows.filter(({ r }) => r).length
  const label = (id: string) => plan.events.flatMap((x) => x.choices).find((c) => c.id === id)?.label ?? id
  const outcome = (r: Result | undefined, say: string) => {
    if (!r) return 'Not rated yet'
    if (r.by === 'self') return RATINGS.find((x) => x.id === r.rating)!.label
    if (r.ok) return `Right, ${secs(r.ms)}`
    if (!r.resp) return 'No call'
    return `You tapped ${label(r.resp)}, not ${say}`
  }
  const title = run.over === 'stopped' ? `Stopped at ${clockAt(run.ms).timer}` : 'Match over'
  const summary = rows.length === 0
    ? 'No calls came due before the match was stopped.'
    : run.mode === 'tap'
      ? `${right} of ${rows.length} ${rows.length === 1 ? 'call' : 'calls'} right inside the window.`
      : `Called ${right} of ${rated} in time${rated < rows.length ? `, with ${rows.length - rated} still to rate` : ''}.`
  return (
    <div className="screen drill-done">
      <h1 ref={heading} className="page-title" tabIndex={-1}>{title}</h1>
      <p className="lead" role="status">{summary}</p>
      {rating && <RatePanel ev={rating} left={run.queue.length} onRate={onRate} single={single} />}
      {rows.length > 0 && (
        <section className="section" aria-labelledby="drill-calls">
          <h2 id="drill-calls">The calls</h2>
          <ul className="rows">
            {rows.map(({ ev, r, i }) => {
              const good = isRight(r)
              return (
                <li key={i}>
                  <span className="k">{timerOf(ev)}<strong>{ev.say}</strong><small>{ev.cue}</small></span>
                  <span className={`v${r ? (good ? ' right' : ' wrong') : ''}`}>{r ? (good ? <Right /> : <Miss />) : null}{outcome(r, ev.say)}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <div className="actionbar">
        <button type="button" className="primary" onClick={onAgain}>Run another match</button>
        <button type="button" className="secondary" onClick={onExit}>Back to Coach</button>
      </div>
    </div>
  )
}
