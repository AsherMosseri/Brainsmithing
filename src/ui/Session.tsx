// A session: one item at a time, feedback after each, a short explanation
// when a trick is new, and a check-in at each block's end. The runner decides
// everything about grading and order; this screen only shows and times.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { display, press, type Key } from '../app/keypad.ts'
import { actionFor, isPhysicalKey, isTextEntry, type Action, type Context } from '../app/shortcuts.ts'
import { copyTexts, needsCopyCheck } from '../engine/copy.ts'
import { rng } from '../engine/rng.ts'
import { isWindDown } from '../engine/settings.ts'
import { EXPLANATIONS } from '../gen/mental/content.ts'
import { byId } from '../gen/mental/index.ts'
import type { Step } from '../gen/mental/types.ts'
import { plain } from '../gen/dec.ts'
import type { Input } from '../sync/events.ts'
import type { Alternative } from '../subjects/mental/plan.ts'
import type { Feedback, MentalSession, View } from '../subjects/mental/runner.ts'
import { likelyInput, useApp, useDerived, useNow, useSettings } from './ctx.tsx'
import { blockLabel, titleOf } from './format.ts'
import { Backspace, Miss, Right } from './icons.tsx'
import { openSession, resumable } from './session.ts'

type State =
  | { k: 'loading' }
  | { k: 'copy' }
  | { k: 'run'; run: MentalSession; view: View }

export function SessionScreen() {
  const { booted, router, wantNewRef } = useApp()
  const { store, sch } = booted
  const [st, setSt] = useState<State>({ k: 'loading' })
  const started = useRef(false)
  const inp = useRef<Input>(likelyInput())

  const open = useCallback(async () => {
    const o = await openSession(store, sch, inp.current)
    setSt({ k: 'run', run: o.run, view: o.view })
  }, [store, sch])

  useEffect(() => {
    if (started.current) return
    started.current = true
    void (async () => {
      const old = await resumable(store, sch, inp.current)
      if (old) { setSt({ k: 'run', run: old, view: await old.resume() }); return }
      if (!wantNewRef.current) { router.go('home', { replace: true }); return }
      wantNewRef.current = false
      if (needsCopyCheck(store.derived, store.writer, inp.current)) { setSt({ k: 'copy' }); return }
      await open()
    })()
  }, [store, sch, router, wantNewRef, open])

  const pause = useCallback(() => router.go('home'), [router])

  if (st.k === 'loading') return <div className="screen session" aria-busy="true" />
  if (st.k === 'copy') return <CopyCheck onDone={() => void open()} onPause={pause} />
  return <Runner run={st.run} first={st.view} onPause={pause} />
}

function Runner({ run, first, onPause }: { run: MentalSession; first: View; onPause: () => void }) {
  const [view, setView] = useState<View>(first)
  const [busy, setBusy] = useState(false)
  const inflight = useRef(false)
  const step = async (f: () => Promise<View>) => {
    if (inflight.current) return
    inflight.current = true
    setBusy(true)
    try { setView(await f()) } finally { inflight.current = false; setBusy(false) }
  }
  return <><Screen run={run} view={view} busy={busy} step={step} onPause={onPause} /><ShortcutSheet /></>
}

function Screen({ run, view, busy, step, onPause }: { run: MentalSession; view: View; busy: boolean; step: (f: () => Promise<View>) => Promise<void>; onPause: () => void }) {
  switch (view.type) {
    case 'item':
      return <ItemScreen key={`${view.n}:${view.served.seed}`} run={run} view={view} onNext={() => void step(() => run.next())} onPause={onPause} />
    case 'explain':
      return <ExplainScreen view={view} onNext={() => void step(() => run.next())} onPause={onPause} />
    case 'block-end':
      return <BlockEnd run={run} view={view} busy={busy} onNext={(c, alt) => void step(() => run.rate(c, alt))} onPause={onPause} />
    case 'done':
      return <Done view={view} />
  }
}

/** The list of keys, opened with ? (when single-key shortcuts are on) and closed with ? or Esc. */
function ShortcutSheet() {
  const s = useSettings()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); return }
      if (e.key === '?' && s.shortcuts && !e.metaKey && !e.ctrlKey && !e.altKey && !isTextEntry(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); setOpen((o) => !o) }
    }
    window.addEventListener('keydown', fn, true)
    return () => window.removeEventListener('keydown', fn, true)
  }, [open, s.shortcuts])
  if (!open) return null
  const rows: [string, string][] = [
    ['0 to 9, minus, point', 'Type the answer'], ['Backspace', 'Delete a digit'], ['Enter', 'Check, then go on'], ['1 and 2', 'Yes or No'],
    ['H', 'Show steps (first lesson items)'], ['Esc', 'Pause'], ['?', 'This list'],
  ]
  return (
    <div className="sheet" role="dialog" aria-label="Keyboard shortcuts">
      <h2>Keyboard shortcuts</h2>
      <ul className="rows">{rows.map(([k, v]) => <li key={k}><span className="k"><kbd>{k}</kbd></span><span className="v">{v}</span></li>)}</ul>
      <button type="button" className="linkish" onClick={() => setOpen(false)}>Close</button>
    </div>
  )
}

/** Global key handling for a session screen, by the shortcut rules. */
function useKeys(ctx: Context, on: (a: Action) => void) {
  const ref = useRef({ ctx, on })
  // Layout effects run before paint, so a key pressed the moment a screen appears is never lost or sent to the old one.
  useLayoutEffect(() => { ref.current = { ctx, on } })
  useLayoutEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (isPhysicalKey(e)) document.body.classList.add('kb')
      const a = actionFor(e, ref.current.ctx)
      if (!a) return
      e.preventDefault()
      ref.current.on(a)
    }
    document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [])
}

function SessHead({ label, onPause, right }: { label: string; onPause: () => void; right?: string }) {
  return (
    <header className="sess-head">
      <button type="button" className="quiet" onClick={onPause}>Pause<span className="kbd-hint">Esc</span></button>
      <p className="block">{label}</p>
      <p className="count" aria-live="off">{right ?? ''}</p>
    </header>
  )
}

const shownAnswer = (a: string) => (a === 'yes' ? 'Yes' : a === 'no' ? 'No' : display(a.replace('-', '−')))

function Keypad({ onKey, disabled }: { onKey: (k: Key) => void; disabled: boolean }) {
  const keys: [Key, string, string?][] = [
    ['1', '1'], ['2', '2'], ['3', '3'], ['del', 'Delete', 'del'], ['4', '4'], ['5', '5'], ['6', '6'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['−', 'Minus', 'minus'], ['0', '0', 'zero'], ['.', 'Point', 'point'],
  ]
  return (
    <div className="keypad" role="group" aria-label="Number keypad">
      {keys.map(([k, label, cls]) => (
        <button key={k} type="button" className={cls} disabled={disabled} tabIndex={-1} aria-label={label.length > 1 ? label : undefined}
          onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(k)}>
          {k === 'del' ? <Backspace /> : k === '.' ? '.' : k}
        </button>
      ))}
    </div>
  )
}

function StepList({ steps, hideLast = 0, off }: { steps: Step[]; hideLast?: number; off?: Feedback['misstep'] }) {
  return (
    <ol className="steps">
      {steps.slice(0, steps.length - hideLast).map((s, i) => (
        <li key={i} className={off?.step === i ? 'off' : undefined}>
          {s.text}
          {off?.step === i && (
            <span className="why-off">{off.kind === 'skipped' ? 'Your answer matches leaving out this step.' : 'Your answer matches going the wrong way at this step.'}</span>
          )}
        </li>
      ))}
      {hideLast > 0 && <li className="hidden-step">Your turn: finish it.</li>}
    </ol>
  )
}

function ItemScreen({ run, view, onNext, onPause }: { run: MentalSession; view: Extract<View, { type: 'item' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const d = useDerived()
  const calm = isWindDown(useNow(), s)
  const { served } = view
  const { problem, slot } = served
  const tech = byId.get(slot.tech)!
  const yesno = problem.answer.kind === 'yesno'
  const [raw, setRaw] = useState('')
  const [hint, setHint] = useState(false)
  const [fb, setFb] = useState<Feedback | null>(null)
  const [busy, setBusy] = useState(false)
  const [fixed, setFixed] = useState<'right' | 'report' | null>(null)
  const t0 = useRef(0)
  useEffect(() => { t0.current = performance.now() }, [])
  const hidden = useRef(false)
  const typedBy = useRef<Input | null>(null)
  const checkBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const fn = () => { if (document.visibilityState !== 'visible') hidden.current = true }
    document.addEventListener('visibilitychange', fn)
    return () => document.removeEventListener('visibilitychange', fn)
  }, [])

  // The optional timer counts down from twice this trick's median time; it never grades.
  const times = d.skills[served.skill]?.times ?? []
  const median = times.length >= 3 ? [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)] : null
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!s.timer || calm || median === null || fb) return
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((2 * median - (performance.now() - t0.current)) / 1000))), 250)
    return () => clearInterval(id)
  }, [s.timer, calm, median, fb])

  const steps = tech.steps(problem)
  const example = slot.role === 'example' && slot.fade ? slot.fade : 0
  const ready = yesno ? raw === 'yes' || raw === 'no' : raw !== '' && raw !== '−' && !raw.endsWith('.')

  const type = (k: Key, by: Input) => { if (fb || yesno) return; typedBy.current = by; setRaw((r) => press(r, k)) }
  // After a choice, focus moves to Check, so Enter checks rather than choosing again.
  const choose = (a: 'yes' | 'no', by: Input) => { if (fb) return; typedBy.current = by; setRaw(a); requestAnimationFrame(() => checkBtn.current?.focus({ preventScroll: true })) }
  const inflight = useRef(false)
  const check = async (resp = raw) => {
    if (inflight.current) return
    if (fb) { onNext(); return }
    if (!(yesno ? resp === 'yes' || resp === 'no' : ready)) return
    inflight.current = true
    setBusy(true)
    const ms = Math.round(performance.now() - t0.current)
    const visible = !hidden.current && document.visibilityState === 'visible'
    try {
      setFb(await run.answer(resp, ms, { visible, hinted: hint, inp: typedBy.current ?? likelyInput() }))
    } finally { inflight.current = false; setBusy(false) }
  }
  const showHint = () => { if (slot.stepsHelp && !fb) setHint(true) }

  useKeys({ single: s.shortcuts, input: fb ? null : yesno ? { choices: 2 } : 'keypad' }, (a) => {
    if (a.do === 'type') type(a.key, 'kbd')
    else if (a.do === 'choose') choose(a.n === 1 ? 'yes' : 'no', 'kbd')
    else if (a.do === 'check') void check()
    else if (a.do === 'hint') showHint()
    else if (a.do === 'pause') onPause()
  })

  const fix = async (k: 'right' | 'report') => {
    if (fixed) return
    if (k === 'right') await run.iWasRight(); else await run.report()
    setFixed(k)
    // The button turns disabled; let Enter go on to the next item rather than stall on it.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const showSkill = view.block === 'lesson' || view.block === 'rebuild' || view.block === 'practice'
  const long = problem.prompt.length > 18
  return (
    <div className={`screen session${fb ? ' answered-pad' : ''}`}>
      <SessHead label={blockLabel(view.block, slot.tech)} onPause={onPause} right={left !== null && !fb ? `${left} s` : undefined} />
      <div className={`item${fb ? ' answered' : ''}`}>
        {showSkill && !slot.decoy && <p className="skill">{tech.title}</p>}
        <p className={`prompt${long ? ' long' : ''}`}>{problem.prompt}</p>
        {example > 0 && <StepList steps={steps} hideLast={example} />}
        {yesno ? (
          <div className="choices" role="group" aria-label="Your answer">
            {(['yes', 'no'] as const).map((a, i) => (
              <button key={a} type="button" aria-pressed={raw === a} disabled={!!fb} onClick={() => choose(a, likelyInput())}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); typedBy.current = 'kbd'; setRaw(a); void check(a) } }}>
                {a === 'yes' ? 'Yes' : 'No'}<span className="kbd-hint">{i + 1}</span>
              </button>
            ))}
          </div>
        ) : (
          <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer" aria-live="off">
            <span>{display(raw)}</span><span className="caret" aria-hidden="true" />
          </output>
        )}
        {slot.stepsHelp && !fb && !hint && (
          <div className="hint-row"><button type="button" className="linkish" onClick={showHint}>Show steps<span className="kbd-hint">H</span></button></div>
        )}
        {hint && !fb && <StepList steps={steps} hideLast={1} />}
        <div className="feedback" aria-live="polite">
          {fb && (
            <>
              <p className={`verdict ${fb.ok ? 'right' : 'wrong'}`}>
                {fb.ok ? <Right /> : <Miss />}
                <span>{fb.ok ? 'Right.' : `Not quite. It’s ${shownAnswer(fb.answer)}.`}</span>
              </p>
              {!fb.ok && <p className="yours">You wrote {shownAnswer(raw)}.</p>}
              {!fb.ok && <StepList steps={fb.steps} off={fb.misstep} />}
              {fb.gate === 'passed' && <p className="gate-note">Lesson passed. {titleOf(slot.tech)} now comes back in reviews.</p>}
              {fb.gate === 'failed' && <p className="gate-note">Not passed yet. A fresh set of six comes next, with the explanation first.</p>}
              {fb.gate === 'setback' && <p className="gate-note">That’s enough of this trick for today. It comes back tomorrow.</p>}
              {fb.stopped && <p className="gate-note">Leaving this trick for now; it comes back later.</p>}
              {fb.twin && <p className="gate-note">One more like it comes next.</p>}
              <div className="fb-actions">
                {!fb.ok && <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('right')}>{fixed === 'right' ? 'Counted as right' : 'I was right'}</button>}
                <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('report')}>{fixed === 'report' ? 'Reported' : 'Report a problem'}</button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="pad">
        {!yesno && <Keypad disabled={!!fb} onKey={(k) => type(k, 'pad')} />}
        <div className="actionbar">
          <button ref={checkBtn} type="button" className="primary" disabled={busy || (!fb && !ready)} onClick={() => void check()}>
            {fb ? 'Next' : 'Check'}<span className="kbd-hint">Enter</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function ExplainScreen({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const { problem, slot } = view.served
  const tech = byId.get(slot.tech)!
  const ex = EXPLANATIONS.get(slot.tech)
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label={view.block === 'rebuild' ? `Refresher: ${tech.title}` : 'New trick'} onPause={onPause} />
      <div className="item">
        <h1 className="page-title">{tech.title}</h1>
        <p className="lead">{tech.when}</p>
        {ex && <p className="explain-text">{ex.explanation}</p>}
        {ex?.origin && <p className="origin">{ex.origin}</p>}
        <div className="worked">
          <p className="skill">Worked example</p>
          <p className="prompt">{problem.prompt}</p>
          <StepList steps={tech.steps(problem)} />
          <p className="yours">Answer: {problem.answer.kind === 'num' ? display(plain(problem.answer.value, problem.answer.places).replace('-', '−')) : problem.answer.value ? 'Yes' : 'No'}</p>
        </div>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>Try one<span className="kbd-hint">Enter</span></button>
      </div>
    </div>
  )
}

function BlockEnd({ run, view, busy, onNext, onPause }: {
  run: MentalSession; view: Extract<View, { type: 'block-end' }>; busy: boolean
  onNext: (c?: 'harder' | 'same' | 'easier', alt?: Alternative) => void; onPause: () => void
}) {
  const s = useSettings()
  const [rate, setRate] = useState<'harder' | 'same' | 'easier' | null>(null)
  const [alts] = useState(() => run.nextAlternatives())
  const [swap, setSwap] = useState<Alternative | null>(null)
  const go = () => onNext(rate ?? undefined, swap ?? undefined)
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check') go()
    else if (a.do === 'pause') onPause()
  })
  const done = blockLabel(view.block)
  return (
    <div className="screen session">
      <SessHead label={done} onPause={onPause} />
      <div className="item">
        <h1 className="page-title">{view.block === 'baseline' ? 'That’s the baseline done.' : `${done} done.`}</h1>
        {view.block === 'baseline' && <p className="prose">It shows which tricks you already know, so lessons start where they’re useful.</p>}
        {view.rate && (
          <div className="section">
            <h2>Next time, make it</h2>
            <div className="rate" role="radiogroup" aria-label="Next time, make it">
              {(['easier', 'same', 'harder'] as const).map((c) => (
                <button key={c} type="button" role="radio" aria-checked={rate === c} onClick={() => setRate(rate === c ? null : c)}>
                  {c === 'easier' ? 'Easier' : c === 'same' ? 'Same' : 'Harder'}
                </button>
              ))}
            </div>
          </div>
        )}
        {alts.length > 0 && (
          <div className="swaps" role="radiogroup" aria-label="What comes next">
            <p className="lead">Next up is the plan’s pick. You can swap it:</p>
            <button type="button" role="radio" aria-checked={swap === null} onClick={() => setSwap(null)}>Keep the plan</button>
            {alts.map((a) => (
              <button key={a.label} type="button" role="radio" aria-checked={swap === a} onClick={() => setSwap(a)}>{a.label}</button>
            ))}
            {swap?.intro && <p className="prose">{swap.intro}</p>}
          </div>
        )}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" disabled={busy} onClick={go}>Continue<span className="kbd-hint">Enter</span></button>
      </div>
    </div>
  )
}

function Done({ view }: { view: Extract<View, { type: 'done' }> }) {
  const { router } = useApp()
  const s = useSettings()
  useKeys({ single: s.shortcuts, input: null }, (a) => { if (a.do === 'check' || a.do === 'pause') router.go('home') })
  return (
    <div className="screen session">
      <div className="item">
        <h1 className="page-title">Done for today.</h1>
        <p className="prose">
          {view.answered === 0 ? 'Nothing answered this time.' : `${view.right} of ${view.answered} right.`} Everything is saved. What’s next is planned for tomorrow.
        </p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => router.go('home')}>Back to today</button>
      </div>
    </div>
  )
}

/** The copy-a-number check: this device's time just to type a number, the baseline for fluency timing. */
function CopyCheck({ onDone, onPause }: { onDone: () => void; onPause: () => void }) {
  const { booted } = useApp()
  const s = useSettings()
  const [texts] = useState(() => copyTexts(rng(`${booted.store.writer}:copy:${Date.now()}`)))
  const [i, setI] = useState(-1)
  const [raw, setRaw] = useState('')
  const t0 = useRef(0)
  const typedBy = useRef<Input | null>(null)
  const startItem = (n: number) => { setI(n); setRaw(''); t0.current = performance.now() }
  const saving = useRef<Promise<unknown>[]>([])
  const submit = async () => {
    if (i < 0) { startItem(0); return }
    if (!raw || i >= texts.length) return
    const ms = Math.round(performance.now() - t0.current)
    // Saved in the background so the next number shows at once; the session waits for all five.
    saving.current.push(booted.store.record({ k: 'cp', text: texts[i], resp: raw, ms, inp: typedBy.current ?? likelyInput() }))
    if (i + 1 < texts.length) { startItem(i + 1); return }
    setI(texts.length)
    await Promise.all(saving.current)
    onDone()
  }
  const type = (k: Key, by: Input) => { if (i < 0) return; typedBy.current = by; setRaw((r) => press(r, k)) }
  useKeys({ single: s.shortcuts, input: i < 0 ? null : 'keypad' }, (a) => {
    if (a.do === 'type') type(a.key, 'kbd')
    else if (a.do === 'check') void submit()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label="Timing check" onPause={onPause} right={i >= 0 && i < texts.length ? `${i + 1} of ${texts.length}` : undefined} />
      <div className="item">
        {i >= texts.length ? null : i < 0 ? (
          <>
            <h1 className="page-title">First, a 20-second timing check</h1>
            <p className="prose">Copy {texts.length} numbers on this device, at a comfortable speed. It measures how long typing alone takes here, so a slower keypad never counts against you.</p>
          </>
        ) : (
          <>
            <p className="skill">Type this number</p>
            <p className="prompt">{display(texts[i])}</p>
            <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer" aria-live="off"><span>{display(raw)}</span><span className="caret" aria-hidden="true" /></output>
          </>
        )}
      </div>
      <div className="pad">
        {i >= 0 && <Keypad disabled={i >= texts.length} onKey={(k) => type(k, 'pad')} />}
        <div className="actionbar">
          <button type="button" className="primary" disabled={i >= 0 && !raw} onClick={() => void submit()}>{i < 0 ? 'Start' : 'Next'}<span className="kbd-hint">Enter</span></button>
        </div>
      </div>
    </div>
  )
}
