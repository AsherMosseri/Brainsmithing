// A session: one item at a time, feedback after each, a short explanation
// when a trick is new, and a check-in at each block's end. The runner decides
// everything about grading and order; this screen only shows and times.
//
// Focus follows the screen (focus.ts): each new item focuses its prompt (an
// h1), other session screens their heading, so a screen reader reads the new
// problem at once. Keys still reach the shortcuts from there.

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { complete, display, press, type Key } from '../app/keypad.ts'
import { DiagramView, MarkView, SmallView } from '../diagram/Diagram.tsx'
import { say } from '../diagram/say.ts'
import { markable, moved, spotAt, spotText, spotWords, type Spot } from '../diagram/mark.ts'
import { complete as entryComplete, EMPTY, inFraction, placeOf, press as pressMath, startFor, textOf, type Entry, type MathKey } from '../app/mathpad.ts'
import { isTextEntry } from '../app/shortcuts.ts'
import { copyTexts } from '../engine/copy.ts'
import { rng } from '../engine/rng.ts'
import { isLight, isWindDown } from '../engine/settings.ts'
import { EXPLANATIONS } from '../gen/mental/content.ts'
import { exampleOf } from '../gen/mental/examples.ts'
import type { TrickExample } from '../gen/mental/explain-lint.ts'
import { byId } from '../gen/mental/index.ts'
import { loadTricks, otherWays } from '../gen/mental/tricks.ts'
import type { ItemAnswer, Step } from '../gen/mental/types.ts'
import { plain } from '../gen/dec.ts'
import { DAYS, dayFrom, nearText, rangeText, showSpan, storedAs } from '../gen/answers.ts'
import { WORD_ANSWERS } from '../gen/math/alg/expr.ts'
import { FIX_NOTES } from '../gen/math/alg/judge.ts'
import type { MathAnswer as AlgebraAnswer } from '../gen/math/alg/types.ts'
import { showFrac, showMixed } from '../gen/frac.ts'
import { answerOf, cueOf, formToFix, SELF_RATINGS, stepsOf, type SelfRating, type Served } from '../subjects/items.ts'
import { NOT_LEARNED, type Input } from '../sync/events.ts'
import { mathById, skillById } from '../gen/math/index.ts'
import { loadStories, NUMBERED, storyParts } from '../gen/math/story.ts'
import { englishLesson, loadEnglish, sentenceParts } from '../gen/english/english.ts'
import { englishSkill } from '../gen/english/map.ts'
import { BLANK } from '../gen/english/blank.ts'
import { ENGLISH, isEnglish } from '../subjects/english/catalog.ts'
import { findPart, findWord, loadWords } from '../gen/words/words.ts'
import { isPart, isVocab } from '../subjects/words/catalog.ts'
import { findFamily, loadSpellings } from '../gen/spelling/spelling.ts'
import { isFamily, SPELLING } from '../subjects/spelling/catalog.ts'
import { loadFacts } from '../gen/trivia/trivia.ts'
import { isTrivia } from '../subjects/trivia/catalog.ts'
import { findPassage, loadReading, type ReadingProblem } from '../gen/reading/reading.ts'
import { isReading, READING } from '../subjects/reading/catalog.ts'
import { findTask, loadWriting } from '../gen/writing/writing.ts'
import { WRITING } from '../subjects/writing/catalog.ts'
import { courseNow, isMath, MATH } from '../subjects/math/catalog.ts'
import { checkIsLater as englishIsLater } from '../subjects/english/check.ts'
import { checkIsLater } from '../subjects/math/check.ts'
import type { Alternative } from '../subjects/mental/plan.ts'
import type { Feedback, MentalSession, View } from '../subjects/mental/runner.ts'
import { likelyInput, useApp, useDerived, useNow, useSettings } from './ctx.tsx'
import { clearOfPad, needsRoom, onKeypad } from './dock.ts'
import { arrive, focusIsFree } from './focus.ts'
import { blockLabel, FAMILY_NOTE, marksAloud, MISHEARD, missText, RATING_LABEL, sentences, shown, titleOf, yoursText } from './format.ts'
import { HearWord } from './Hear.tsx'
import { useHearing } from './hearing.ts'
import { Arrow, Backspace, Miss, Right } from './icons.tsx'
import { CourseChoice } from './CourseChoice.tsx'
import { capital } from './drawn.ts'
import { MathPad } from './MathPad.tsx'
import { WordDetails } from './WordCard.tsx'
import { MathAnswer, MathText } from './MathText.tsx'
import { ReadingScreen } from './Reading.tsx'
import { useScratch } from './scratch/Scratch.tsx'
import { Hint, SessHead } from './SessHead.tsx'
import { useKeys } from './useKeys.ts'
import { openSession, resumable } from './session.ts'
import { WritePiece } from './Write.tsx'
import { baselineInput, countdownShown, mostUsed, scratchOffered, watchAway } from './timing.ts'
import { medianMs } from '../engine/timing.ts'
import { Paragraphs } from './Paragraphs.tsx'

type State =
  | { k: 'loading' }
  | { k: 'copy' }
  /** The later tricks, the story problems, the English sentences, the words, the spelling words, the passages or the facts, files of their own, didn't load. */
  | { k: 'unloaded' }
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
      // Before anything is planned or resumed: any math in the session may be a story, and a swap can bring either subject in. The words are picked as it goes.
      try { await Promise.all([loadTricks(), loadStories(), loadEnglish(), loadWords(), loadSpellings(), loadFacts(), loadReading(), loadWriting()]) } catch { setSt({ k: 'unloaded' }); return }
      // Time against the input this device has a baseline for, if either has one.
      const usable = baselineInput(store.derived, store.writer, inp.current)
      if (usable) inp.current = usable
      const old = await resumable(store, sch, inp.current)
      if (old) { setSt({ k: 'run', run: old, view: await old.resume() }); return }
      if (!wantNewRef.current) { router.go('home', { replace: true }); return }
      wantNewRef.current = false
      if (!usable) { setSt({ k: 'copy' }); return }
      await open()
    })()
  }, [store, sch, router, wantNewRef, open])

  const pause = useCallback(() => router.go('home'), [router])

  // Only for a moment, and never seen; a screen reader arriving in that moment still finds a heading.
  if (st.k === 'loading') return <div className="screen session" aria-busy="true"><h1 className="visually-hidden">Opening your session</h1></div>
  if (st.k === 'unloaded') return <Unloaded onPause={pause} />
  if (st.k === 'copy') return <CopyCheck onDone={(used) => { inp.current = used; void open() }} onPause={pause} />
  return <Runner run={st.run} first={st.view} onPause={pause} />
}

/** Only on a first visit that lost its connection: later ones have every file saved on the device. */
function Unloaded({ onPause }: { onPause: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  return (
    <div className="screen session">
      <SessHead label="Session" onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">Part of the app didn’t load</h1>
        <p className="lead">Your answers are safe. Check the connection, then try again.</p>
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={() => location.reload()}>Try again</button></div>
    </div>
  )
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
  // Each new screen starts at its top: after a long answer or explanation the page would stay scrolled past the next question.
  // Not between two questions about one passage, which keeps its place (Reading.tsx).
  const page = view.type === 'item' && isReading(view.served.slot.tech) ? view.served.slot.tech : view
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [page])
  return <><Screen run={run} view={view} busy={busy} step={step} onPause={onPause} /><ShortcutSheet /></>
}

function Screen({ run, view, busy, step, onPause }: { run: MentalSession; view: View; busy: boolean; step: (f: () => Promise<View>) => Promise<void>; onPause: () => void }) {
  switch (view.type) {
    case 'item':
      if (isReading(view.served.slot.tech)) return <SessionReading key={view.served.slot.tech} run={run} view={view} step={step} onPause={onPause} />
      return <ItemScreen key={`${view.n}:${view.served.seed}`} run={run} view={view} onNext={() => void step(() => run.next())} onSkip={() => void step(() => run.skipFact())} onPause={onPause} />
    case 'write':
      return <SessionWriting key={view.task} run={run} task={view.task} step={step} onPause={onPause} />
    case 'explain':
      // Keyed: two new cards in a row are two screens, and the second takes focus like the first.
      return <ExplainScreen key={view.served.slot.tech} view={view} onNext={() => void step(() => run.next())} onPause={onPause} />
    case 'meet':
      return <MeetScreen key={view.word} view={view} busy={busy} onNext={() => void step(() => run.next())} onKnow={() => void step(() => run.knowWord())} onSkip={() => void step(() => run.skipWord())} onPause={onPause} />
    case 'intro':
      return <CheckIntro run={run} view={view} onNext={() => void step(() => run.next())} onPause={onPause} />
    case 'block-end':
      return <BlockEnd run={run} view={view} busy={busy} onNext={(c, alt) => void step(() => run.rate(c, alt))} onPause={onPause} />
    case 'done':
      return <Done view={view} />
  }
}

/** A passage and its questions, one at a time. */
function SessionReading({ run, view, step, onPause }: { run: MentalSession; view: Extract<View, { type: 'item' }>; step: (f: () => Promise<View>) => Promise<void>; onPause: () => void }) {
  const { slot, problem } = view.served, q = slot.q ?? 0
  return (
    <ReadingScreen passage={findPassage(slot.tech)!} q={q} problem={problem as ReadingProblem} opens={slot.opens === true} label={blockLabel(view.block, undefined, READING)} out="Pause"
      onOut={onPause} onNext={() => void step(() => run.next())} onAside={() => void step(() => run.skipPassage())}
      onAnswer={async (resp, ms, o) => { const fb = await run.answer(resp, ms, o); return { ok: fb.ok, slip: fb.slip } }}
      onRight={() => run.iWasRight()} onReport={() => run.report()} />
  )
}

/** A piece to write. Pausing keeps the draft and the place; "Finish it later" keeps the draft and goes on with the session. */
function SessionWriting({ run, task, step, onPause }: { run: MentalSession; task: string; step: (f: () => Promise<View>) => Promise<void>; onPause: () => void }) {
  const { store } = useApp().booted, t0 = useRef(0)
  useEffect(() => { t0.current = performance.now() }, [])
  return (
    <WritePiece task={findTask(task)!} store={store.pieces!} writer={store.writer} out="Pause" onOut={onPause}
      onBegan={() => void run.beganWriting()} onAside={() => void step(() => run.skipTask())} onLater={() => void step(() => run.leaveWriting())}
      onDone={(piece) => step(() => run.wrote(piece, Math.round(performance.now() - t0.current)))} />
  )
}

/** The list of keys, opened with ? (when single-key shortcuts are on) and closed with ? or Esc. Focus moves into it, and back on close. */
function ShortcutSheet() {
  const s = useSettings()
  const [open, setOpen] = useState(false)
  const sheet = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (open && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setOpen(false); return }
      if (e.key === '?' && !e.repeat && s.shortcuts && !e.metaKey && !e.ctrlKey && !e.altKey && !isTextEntry(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); setOpen((o) => !o) }
    }
    window.addEventListener('keydown', fn, true)
    return () => window.removeEventListener('keydown', fn, true)
  }, [open, s.shortcuts])
  useEffect(() => {
    if (open) {
      opener.current = document.activeElement
      sheet.current?.focus({ preventScroll: true })
    } else if (opener.current) {
      const back = opener.current
      opener.current = null
      if (back instanceof HTMLElement && back.isConnected && focusIsFree()) back.focus({ preventScroll: true })
    }
  }, [open])
  if (!open) return null
  const rows: [string, string][] = [
    ['0 to 9, minus, point', 'Type the answer'], ['/', 'The bar in a fraction, like 3/4'], ['Space', 'The gap in a mixed number, like 2 3/4; or hear a spelling word'], ['Backspace', 'Delete a digit'], ['Enter', 'Check, then go on'], ['1 to 4', 'Pick a choice: 1 is Yes and 2 is No'],
    ['^ and S', 'A power, or a square root, in algebra'], ['Arrows, Space', 'Move in algebra; Space leaves a box'], ['Arrow keys', 'Move the mark on a picture'],
    ['A to Z', 'Type a word; for a day, its first letter, or 0 to 6 from Sunday'], [':', 'Between hours and minutes'], ['H', 'Show steps (first lesson items)'], ['Esc', 'Pause'], ['?', 'This list'],
  ]
  return (
    <div ref={sheet} className="sheet" role="dialog" aria-label="Keyboard shortcuts" tabIndex={-1}>
      <h2>Keyboard shortcuts</h2>
      <ul className="rows">{rows.map(([k, v]) => <li key={k}><span className="k"><kbd>{k}</kbd></span><span className="v">{v}</span></li>)}</ul>
      <button type="button" className="linkish" onClick={() => setOpen(false)}>Close</button>
    </div>
  )
}

type Prompted = Parameters<typeof storyParts>[0] & { math?: string }
const promptClass = (p: Prompted) => `prompt${storyParts(p) || sentenceParts(p) ? ' long story' : p.prompt.length > 18 ? ' long' : ''}${p.math ? ' algebra' : ''}`
/** A prompt's words. A story's question gets a line of its own, and so does each numbered line in it; the text, and what a screen reader says, stays one piece. */
function PromptText({ problem, filled }: { problem: Prompted; filled?: string }) {
  const sentence = sentenceParts(problem)
  if (sentence) return <>{sentence.text && <><Sentence text={sentence.text} filled={filled} /> </>}<span className="ask">{sentence.ask}</span></>
  const parts = storyParts(problem)
  return parts ? <>{parts.story.split(NUMBERED).map((x, i) => (i ? <span key={i} className="numbered"> <MathText>{x}</MathText></span> : <MathText key={i}>{x}</MathText>))} <span className="ask"><MathText>{parts.ask}</MathText></span></> : <MathText>{problem.math ?? problem.prompt}</MathText>
}

/** A sentence with its blank drawn as one, and said as one; or with the right words in it, once it's been answered. */
function Sentence({ text, filled }: { text: string; filled?: string }) {
  const parts = text.split(BLANK), one = parts.length === 2 ? filled : undefined
  return parts.map((x, i) => (
    <Fragment key={i}>
      {i > 0 && (one !== undefined ? <span className="filled">{one}</span> : <><span className="blank" aria-hidden="true" /><span className="visually-hidden">blank</span></>)}
      {x}
    </Fragment>
  ))
}

type PadKind = 'keypad' | 'fraction' | 'mixed' | 'span' | 'count'
/** 'fraction' adds the fraction bar, for an item answered with one; 'mixed' has a space in place of the point too, for 2 3/4; 'span' has a colon, for 4:35, and no point or minus; 'count' has no minus, where nothing is below 0. */
function Keypad({ onKey, disabled, kind = 'keypad' }: { onKey: (k: Key) => void; disabled: boolean; kind?: PadKind }) {
  const keys: [Key, string, string?][] = [
    ['1', '1'], ['2', '2'], ['3', '3'], ['del', 'Delete', 'del'], ['4', '4'], ['5', '5'], ['6', '6'],
    ['7', '7'], ['8', '8'], ['9', '9'], kind === 'span' ? [':', 'Colon, between hours and minutes'] : kind === 'count' ? ['.', 'Point', 'point'] : ['−', 'Minus', 'minus'], ['0', '0', 'zero'],
    ...(kind === 'fraction' || kind === 'mixed' ? [['/', 'Fraction bar', 'bar'] as [Key, string, string]] : []),
    ...(kind === 'span' || kind === 'count' ? [] : [kind === 'mixed' ? [' ', 'Space, between the whole number and the fraction', 'gap'] : ['.', 'Point', 'point']] as [Key, string, string][]),
  ]
  return (
    <div className={kind === 'keypad' ? 'keypad' : kind === 'span' || kind === 'count' ? `keypad ${kind}` : 'keypad fraction'} role="group" aria-label="Number keypad">
      {keys.map(([k, label, cls]) => (
        <button key={k} type="button" className={cls} disabled={disabled} tabIndex={-1} aria-label={label.length > 1 ? label : undefined}
          onMouseDown={(e) => e.preventDefault()} onClick={() => onKey(k)}>
          {k === 'del' ? <Backspace /> : k === ' ' ? 'space' : k}
        </button>
      ))}
    </div>
  )
}

/** Moves the mark on a picture, for anyone not tapping it: across a line, or any way on a grid. */
function Arrows({ line, onMove, disabled }: { line: boolean; onMove: (dx: number, dy: number) => void; disabled: boolean }) {
  const ways: [string, number, number, number][] = [['Left', -1, 0, 180], ['Right', 1, 0, 0], ...(line ? [] : [['Down', 0, -1, 90], ['Up', 0, 1, -90]] as [string, number, number, number][])]
  return (
    <div className={line ? 'arrows two' : 'arrows'} role="group" aria-label="Move the mark">
      {ways.map(([label, dx, dy, turn]) => <button key={label} type="button" aria-label={label} disabled={disabled}
        onMouseDown={(e) => e.preventDefault()} onClick={() => onMove(dx, dy)}><Arrow turn={turn} /></button>)}
    </div>
  )
}

/** `cue`: the last line's first words, up to what's left to write. */
function StepList({ steps, hideLast = 0, cue = null, off, ref }: { steps: Step[]; hideLast?: number; cue?: string | null; off?: Feedback['misstep']; ref?: Ref<HTMLOListElement> }) {
  return (
    <ol className="steps" ref={ref} tabIndex={ref ? -1 : undefined}>
      {steps.slice(0, steps.length - hideLast).map((s, i) => (
        <li key={i} className={off?.step === i ? 'off' : undefined}>
          <MathText>{s.text}</MathText>
          {off?.step === i && (
            <span className="why-off">{off.kind === 'skipped' ? 'Your answer matches leaving out this step.' : 'Your answer matches going the wrong way at this step.'}</span>
          )}
        </li>
      ))}
      {hideLast > 0 && <li className="hidden-step">{cue !== null && <><span className="cue"><MathText>{cue}</MathText></span> </>}Your turn: finish it.</li>}
    </ol>
  )
}

function ItemScreen({ run, view, onNext, onSkip, onPause }: { run: MentalSession; view: Extract<View, { type: 'item' }>; onNext: () => void; onSkip: () => void; onPause: () => void }) {
  const s = useSettings()
  const d = useDerived()
  const now = useNow()
  // Wind-down and after bedtime are calm: no countdown, even in a session begun before bedtime.
  const calm = isWindDown(now, s) || isLight(now, s)
  const { served } = view
  const { problem, slot } = served
  const yesno = problem.answer.kind === 'yesno'
  // An English question: one of a few choices is right.
  const options = problem.answer.kind === 'choice' ? problem.answer.options.map((o) => o.text) : null
  const [aloud] = useState(() => options && marksAloud(options))
  // Four graphs to pick from: each one is drawn small, with its words kept beside it for a screen reader.
  const graphs = problem.answer.kind === 'choice' && problem.answer.options.every((o) => o.graph) ? problem.answer.options.map((o) => o.graph!) : null
  // A self-rated card: recall it, show the answer, then say how it went.
  const self = problem.answer.kind === 'self'
  // Algebra has a pad and an answer line of its own (mathpad.ts). `raw` holds a word answer ("no solution"), and what's typed is in `entry`.
  const algebra = problem.answer.kind === 'math' ? problem.answer : null
  const [entry, setEntry] = useState<Entry>(() => startFor(algebra))
  // Answered on the picture: the mark is a place on it, and the answer is what that place stands for.
  const board = problem.answer.kind === 'spot' && markable(problem.diagram) ? problem.diagram : null
  // A word, typed in a box of its own with the device's keyboard: the one answer the app's own keys can't give. A spelling word can be heard too.
  const word = problem.answer.kind === 'word' || problem.answer.kind === 'spell' ? problem.answer : null
  const spelling = problem.answer.kind === 'spell' ? problem.answer : null
  const fact = isTrivia(slot.tech)
  const box = useRef<HTMLInputElement>(null)
  const pad: PadKind = problem.answer.kind === 'frac' ? 'fraction' : problem.answer.kind === 'mixed' || problem.answer.kind === 'span' ? problem.answer.kind : 'keypad'
  // A guess, right anywhere in a range: how close it has to be is said before the answer.
  const near = problem.answer.kind === 'near' ? problem.answer : null
  // One of the seven days.
  const day = problem.answer.kind === 'day'
  const [revealed, setRevealed] = useState(false)
  const revealMs = useRef(0)
  const revealBox = useRef<HTMLDivElement>(null)
  const [raw, setRaw] = useState('')
  const [spot, setSpot] = useState<Spot | null>(null)
  const [hint, setHint] = useState(false)
  const [fb, setFb] = useState<Feedback | null>(null)
  const hearing = useHearing(spelling, fb !== null)
  // The right value, not yet in the form asked for (6/8 for 3/4): said, never scored, until it's typed again.
  const [form, setForm] = useState<ReturnType<typeof formToFix>>(null)
  // The answer as checked; keys pressed while it saves don't change it.
  const [sent, setSent] = useState('')
  const [busy, setBusy] = useState(false)
  const [fixed, setFixed] = useState<'right' | 'report' | null>(null)
  const t0 = useRef(0)
  const away = useRef(false)
  const typedBy = useRef<Input | null>(null)
  const inflight = useRef(false)
  const checkBtn = useRef<HTMLButtonElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const prompt = useRef<HTMLHeadingElement>(null)
  const hintSteps = useRef<HTMLOListElement>(null)

  useEffect(() => { t0.current = performance.now() }, [])
  // The time counts only while the page stays visible and focused.
  useEffect(() => watchAway(window, document, () => { away.current = true }), [])
  useEffect(() => { arrive(prompt.current) }, [])
  // Show steps removes its button; the steps take its place for focus.
  useEffect(() => { if (hint) { arrive(hintSteps.current); clearOfPad(hintSteps.current) } }, [hint])
  // The answer line, with the picture over it, and a note on its form, stay in view above a keypad that's docked over the page.
  const blank = useRef(entry)
  useEffect(() => { if (raw !== '' || entry !== blank.current) clearOfPad(screen.current?.querySelector('.answer'), screen.current?.querySelector('#picture')) }, [raw, entry])
  useEffect(() => { if (form) clearOfPad(screen.current?.querySelector('.feedback')) }, [form])

  // The optional timer counts down from twice this trick's median time; it never grades.
  const times = d.skills[served.skill]?.times ?? []
  const median = times.length >= 3 ? medianMs(times) : null
  // Math, English, words, spelling and facts are never timed: no countdown there.
  const math = isMath(served.skill), english = isEnglish(served.skill), vocab = isVocab(served.skill)
  const timed = !math && !english && !vocab && !spelling && !fact && countdownShown({ timer: s.timer, block: view.block, calm })
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!timed || median === null || fb) return
    const id = setInterval(() => setLeft(Math.max(0, Math.ceil((2 * median - (performance.now() - t0.current)) / 1000))), 250)
    return () => clearInterval(id)
  }, [timed, median, fb])

  // Paper to work it out on, for math and mental math. Not against a clock: the countdown, or the first check, which sets the times that later ones are held to.
  const scratch = useScratch(`${slot.tech}:${served.seed}:${view.n}`, { offered: scratchOffered({ worked: math || byId.has(slot.tech), timed, block: view.block }), keys: onKeypad(problem.answer) })

  // Checked from down at the paper, what came of it is above the top of the screen.
  const worked = scratch?.open === true
  useEffect(() => { if (fb && worked) screen.current?.querySelector('.verdict')?.scrollIntoView({ block: 'nearest' }) }, [fb]) // oxlint-disable-line react/exhaustive-deps -- as the answer comes, and not when the pad is opened

  // Feedback that shows the answer: "I haven’t learned this" doesn't.
  const seen = fb?.never ? null : fb
  const steps = stepsOf(served)
  const example = slot.role === 'example' && slot.fade ? slot.fade : 0
  // After a product in a mixed round: how else it could be done, with tricks they have. Not where one trick is being learned or checked.
  const ways = seen && !slot.blocked && ['practice', 'review', 'decoy'].includes(slot.role) && problem.answer.kind === 'num' && byId.has(slot.tech)
    ? otherWays(problem, (id) => byId.has(id) && (d.cards[id] !== undefined || d.marks[id]?.placed !== undefined)) : []
  const ready = self ? false : word ? raw.trim() !== '' : algebra ? raw !== '' || entryComplete(entry) : board ? spot !== null : yesno ? raw === 'yes' || raw === 'no' : options ? options.includes(raw) : day ? raw !== '' : complete(raw) && (pad !== 'span' || raw.includes(':'))

  const place = (s: Spot, by: Input) => { if (!board || fb || inflight.current) return; typedBy.current = by; setSpot(s); setRaw(spotText(board, s)) }
  const move = (dx: number, dy: number, by: Input) => { if (board) place(moved(board, spot, dx, dy), by) }
  const type = (k: Key, by: Input) => { if (fb || yesno || options || self || word || board || day || inflight.current) return; typedBy.current = by; setForm(null); setRaw((r) => press(r, k)) }
  const typeMath = (k: MathKey, by: Input) => { if (fb || !algebra || inflight.current) return; typedBy.current = by; setForm(null); setRaw(''); setEntry((e) => pressMath(e, k, algebra.letters)) }
  const spell = (text: string, by: Input) => { if (fb || !word || inflight.current) return; typedBy.current = by; setForm(null); setRaw(text) }
  // After a choice, focus moves to Check, so Enter checks rather than choosing again. At once, not a frame later: a quick Enter would land on the choice.
  const chosen = (set: () => void) => { flushSync(set); checkBtn.current?.focus({ preventScroll: true }) }
  const chooseWord = (w: string) => { if (fb || inflight.current) return; typedBy.current = likelyInput(); chosen(() => { setForm(null); setEntry(EMPTY); setRaw(w) }) }
  const choose = (a: string, by: Input) => { if (fb || inflight.current) return; typedBy.current = by; chosen(() => setRaw(a)) }
  const reveal = () => {
    if (!self || revealed || fb) return
    revealMs.current = Math.round(performance.now() - t0.current)
    setRevealed(true)
  }
  useEffect(() => { if (revealed) arrive(revealBox.current) }, [revealed])
  const check = async (resp = algebra && raw === '' ? textOf(entry) : raw) => {
    if (inflight.current) return
    if (fb) { scratch?.done(); onNext(); return }
    if (self && !revealed) { reveal(); return }
    const valid = resp === NOT_LEARNED ? view.canSkip === true : self ? (SELF_RATINGS as readonly string[]).includes(resp) : yesno ? resp === 'yes' || resp === 'no' : options ? options.includes(resp) : word ? true : ready
    if (!valid) return
    const fix = formToFix(problem, resp)
    setForm(fix)
    if (fix) { if (word) box.current?.focus({ preventScroll: true }); return }
    inflight.current = true
    setBusy(true)
    setSent(resp)
    // A self-rated card is timed to the reveal: rating takes no recall.
    const ms = self ? revealMs.current : Math.round(performance.now() - t0.current)
    const visible = !away.current && document.visibilityState === 'visible'
    try {
      setFb(await run.answer(resp, ms, { visible, hinted: hint, inp: typedBy.current ?? likelyInput() }))
    } finally { inflight.current = false; setBusy(false) }
  }
  // "I haven't learned this" goes away with its answer; focus moves to Next, so Enter carries on.
  useEffect(() => { if (fb?.never) checkBtn.current?.focus({ preventScroll: true }) }, [fb])
  // Once a word is answered its box is done with: focus on Next puts the phone's keyboard away, and Enter carries on.
  useEffect(() => { if (fb && word) checkBtn.current?.focus({ preventScroll: true }) }, [fb, word])
  const showHint = () => { if (slot.stepsHelp && !fb) setHint(true) }

  useKeys({ single: s.shortcuts, input: fb ? null : self ? (revealed ? { choices: 3 } : null) : yesno ? { choices: 2 } : options ? { choices: options.length } : algebra ? { letters: algebra.letters, inFraction: inFraction(entry) } : board ? 'spot' : word ? 'word' : day ? 'day' : pad }, (a) => {
    if (a.do === 'letter') { if (!fb && !inflight.current) { flushSync(() => spell(raw + a.key, 'kbd')); box.current?.focus({ preventScroll: true }) } return }
    if (a.do === 'day') { const to = dayFrom(raw, a.key); if (to) choose(to, 'kbd') }
    else if (a.do === 'type') type(a.key, 'kbd')
    else if (a.do === 'math') typeMath(a.key, 'kbd')
    else if (a.do === 'move') move(a.dx, a.dy, 'kbd')
    else if (a.do === 'choose' && self) void check(SELF_RATINGS[a.n - 1])
    else if (a.do === 'choose' && options) choose(options[a.n - 1], 'kbd')
    else if (a.do === 'choose') choose(a.n === 1 ? 'yes' : 'no', 'kbd')
    else if (a.do === 'reveal' && spelling) hearing.hear()
    else if (a.do === 'reveal') reveal()
    else if (a.do === 'check') void check()
    else if (a.do === 'hint') showHint()
    else if (a.do === 'pause') onPause()
  })

  const fix = async (k: 'right' | 'report') => {
    if (fixed) return
    if (k === 'right') await run.iWasRight(); else await run.report()
    setFixed(k)
    // The button turns disabled; focus goes to Next, so Enter (or a screen reader) carries on from there.
    checkBtn.current?.focus({ preventScroll: true })
  }

  // The trick's name shows only in blocks about one trick (lessons, refreshers, blocked practice). Mixed rounds are for picking the method, and a name would also give the decoys away.
  // A card's topic always shows: cards have no decoys to give away.
  const showSkill = (served.card !== undefined && !isPart(served.card) && !fact && view.subject !== SPELLING) || view.block === 'lesson' || view.block === 'rebuild' || ((view.block === 'practice' || view.block === 'dive') && slot.blocked === true)
  // A picture or a long question and a keypad together don’t fit on a phone: the keypad stays in reach at the bottom until there's an answer.
  // With the scratch pad open there, too, however long its paper gets.
  const docked = !fb && (needsRoom(problem) || (scratch?.open === true && onKeypad(problem.answer)))
  const answering = (
    <div className="pad">
      {board && <Arrows line={board.kind === 'line'} disabled={!!fb || busy} onMove={(dx, dy) => move(dx, dy, 'pad')} />}
      {algebra ? <MathPad answer={algebra} word={raw} disabled={!!fb || busy} onKey={(k) => typeMath(k, 'pad')} onWord={chooseWord} /> : !yesno && !options && !self && !word && !board && !day && <Keypad disabled={!!fb || busy} kind={pad} onKey={(k) => type(k, 'pad')} />}
      {!(self && revealed && !fb) && (
        <div className="actionbar">
          <button ref={checkBtn} type="button" className="primary" disabled={busy || (!fb && !ready && !(self && !revealed))} onClick={() => void check()}>
            {fb ? 'Next' : self ? 'Show answer' : 'Check'}<Hint k="Enter" />
          </button>
        </div>
      )}
    </div>
  )
  return (
    <div ref={screen} className={`screen session${fb ? ' answered-pad' : docked ? ' docked' : ''}${scratch?.open ? ' padded' : ''}`}>
      <SessHead label={blockLabel(view.block, slot.tech, view.subject)} onPause={onPause} right={left !== null && !fb && timed ? `${left} s` : undefined} tool={scratch?.tool} />
      <div className={`item${fb ? ' answered' : ''}${problem.diagram ? ' pictured' : ''}`}>
        {showSkill && !slot.decoy && <p className="skill">{titleOf(served.card !== undefined ? served.skill : slot.tech)}</p>}
        <h1 ref={prompt} tabIndex={-1} className={promptClass(problem)} data-prompt={problem.prompt} aria-describedby={[...(problem.diagram ? ['picture'] : []), ...(slot.fresh ? ['new-kind'] : []), ...(near ? ['close'] : [])].join(' ') || undefined}><PromptText problem={problem} filled={(options || word) && seen ? seen.answer : undefined} /></h1>
        {problem.diagram && (
          <div className="figure">
            {board ? <MarkView diagram={board} id="picture" mark={spot} right={fb ? spotAt(board, fb.answer) : null} onMark={fb || busy ? undefined : (s) => place(s, 'pad')} />
              : <DiagramView diagram={problem.diagram} id="picture" />}
          </div>
        )}
        {near && <p id="close" className="lead close-by">{near.close}</p>}
        {slot.fresh && <p id="new-kind" className="lead new-kind">A new kind of problem. Its steps are shown, and the last one is yours.</p>}
        {example > 0 && <StepList steps={steps} hideLast={example} cue={slot.kinds ? cueOf(steps.at(-1)!) : null} />}
        {self ? (
          revealed && (
            <div ref={revealBox} tabIndex={-1} className="reveal">
              <p className="skill">The answer</p>
              <AnswerText a={problem.answer} />
              {!fb && (
                <div className="choices three" role="group" aria-label="How did it go?">
                  {SELF_RATINGS.map((r, i) => (
                    <button key={r} type="button" disabled={busy} onClick={() => void check(r)}>
                      {RATING_LABEL[r]}{s.shortcuts && <Hint k={String(i + 1)} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        ) : yesno ? (
          <div className="choices" role="group" aria-label="Your answer">
            {(['yes', 'no'] as const).map((a, i) => (
              <button key={a} type="button" aria-pressed={raw === a} disabled={!!fb} onClick={() => choose(a, likelyInput())}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.repeat || inflight.current) return; typedBy.current = 'kbd'; setRaw(a); void check(a) } }}>
                {a === 'yes' ? 'Yes' : 'No'}{s.shortcuts && <Hint k={String(i + 1)} />}
              </button>
            ))}
          </div>
        ) : day ? (
          <div className="choices days" role="group" aria-label="Your answer">
            {DAYS.map((d) => (
              <button key={d} type="button" aria-pressed={raw === d} disabled={!!fb} className={d === seen?.answer ? 'right' : seen && d === sent ? 'wrong' : undefined} onClick={() => choose(d, likelyInput())}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.repeat || inflight.current) return; typedBy.current = 'kbd'; setRaw(d); void check(d) } }}>
                {d}
              </button>
            ))}
          </div>
        ) : options ? (
          <div className={`choices stacked${graphs ? ` graphs${graphs[0].kind === 'line' ? ' long' : ''}` : ''}`} role="group" aria-label="Your answer">
            {options.map((o, i) => (
              <button key={o} type="button" aria-pressed={raw === o} aria-describedby={aloud || graphs ? `aloud-${i}` : undefined} disabled={!!fb}
                className={o === seen?.answer ? 'right' : seen && o === sent ? 'wrong' : undefined} onClick={() => choose(o, likelyInput())}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (e.repeat || inflight.current) return; typedBy.current = 'kbd'; setRaw(o); void check(o) } }}>
                <span><MathText>{o}</MathText>{(aloud || graphs) && <span id={`aloud-${i}`} hidden>{aloud ? aloud[i] : say(graphs![i])}</span>}</span>
                {graphs && <SmallView diagram={graphs[i]} />}
                {o === seen?.answer ? <Right /> : seen && o === sent ? <Miss /> : s.shortcuts && <Hint k={String(i + 1)} />}
              </button>
            ))}
          </div>
        ) : word ? (
          <>
            {spelling && !fb && <HearWord answer={spelling} h={hearing} hint={<Hint k="Space" />} />}
            {/* A form of its own, so the keyboard's Go checks. Nothing here suggests, corrects or capitalizes. */}
            <form className="word-box" onSubmit={(e) => { e.preventDefault(); if (ready && !fb) void check() }}>
              <input ref={box} type="text" name="word" aria-label="Your answer" value={raw} readOnly={!!fb || busy} onChange={(e) => spell(e.target.value, likelyInput())}
                autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="go" maxLength={40} />
            </form>
          </>
        ) : algebra ? (
          <>
            <MathAnswer entry={entry} word={capital(raw)} done={!!fb} />
            {/* Says where the cursor went when it moves between parts; the keys themselves say what they type. */}
            <p className="visually-hidden" aria-live="polite">{entry.path.length ? placeOf(entry) : ''}</p>
          </>
        ) : board ? (
          <p className="mark-note" aria-live="polite">{spot ? spotWords(board, spot) : 'Tap the picture, or use the arrows.'}</p>
        ) : (
          <>
            <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer" aria-live="off">
              <span>{display(raw)}</span><span className="caret" aria-hidden="true" />
            </output>
            {pad === 'span' && !fb && <p className="lead">Hours, a colon, then minutes, like 2:05.</p>}
          </>
        )}
        {slot.stepsHelp && !fb && !hint && (
          <div className="hint-row"><button type="button" className="linkish" onClick={showHint}>Show steps{s.shortcuts && <Hint k="H" />}</button></div>
        )}
        {word && !fb && (
          <div className="hint-row"><button type="button" className="linkish" disabled={busy} onClick={() => void check('')}>{spelling ? 'I’m not sure' : 'I don’t remember it'}</button></div>
        )}
        {fact && !fb && (
          <div className="hint-row"><button type="button" className="linkish" disabled={busy} onClick={onSkip}>Not today</button></div>
        )}
        {view.canSkip && !fb && (
          <div className="hint-row"><button type="button" className="linkish" disabled={busy} onClick={() => void check(NOT_LEARNED)}>I haven’t learned this</button></div>
        )}
        {hint && !fb && <StepList ref={hintSteps} steps={steps} hideLast={1} />}
        <div className={`feedback${fb ? ' shown' : ''}`}>
          {/* Only the words are live: the buttons below would be read out as if part of the verdict. */}
          <div aria-live="polite">
            {form && !fb && <p className="gate-note">{FORM_NOTE[form]}</p>}
            {fb?.never && <p className="gate-note">{view.block === 'check' ? 'That’s fine. It goes on the list to learn.' : 'That’s fine. The explanation comes next.'}</p>}
            {fb && !fb.never && (
              <>
                <p className={`verdict ${fb.ok ? 'right' : 'wrong'}`}>
                  {fb.ok ? <Right /> : <Miss />}
                  <span>{self ? `${RATING_LABEL[sent as SelfRating]}.` : fb.ok ? 'Right.' : graphs ? `Not quite. It’s ${fb.answer}.` : options ? 'Not quite. The answer is:' : word ? `${sent ? 'Not quite. It’s' : 'The word is'} “${fb.answer}”.` : algebra ? <MathText>{algebraMiss(algebra)}</MathText> : near ? `Not quite. Anything ${rangeText(near)} counts.` : problem.answer.kind === 'span' ? `Not quite. It’s ${showSpan(problem.answer.value)}.` : missText(fb.answer)}</span>
                </p>
                {!fb.ok && options && !graphs && <p className="chosen">{aloud ? <><span aria-hidden="true">{fb.answer}</span><span className="visually-hidden">{aloud[options.indexOf(fb.answer)]}</span></> : <MathText>{fb.answer}</MathText>}</p>}
                {!fb.ok && !self && !options && sent && <p className="yours">{word ? `You wrote “${sent.trim()}”.` : algebra ? <MathText>{algebraYours(sent)}</MathText> : day ? `You chose ${sent}.` : yoursText(sent, board !== null)}</p>}
                {fb.slip && <p className="slip"><MathText>{fb.slip}</MathText></p>}
                {fb.note && <p className="slip">{fb.note}</p>}
                {near && !fb.ok && <p className="slip">{nearText(near)}</p>}
                {((options && !math) || (spelling && !fb.ok)) && fb.steps.map((x) => <p key={x.text} className="slip">{x.text}</p>)}
                {(!options || math) && !word && (!fb.ok || served.card !== undefined) && fb.steps.length > 0 && <StepList steps={fb.steps} off={fb.misstep} />}
                {fb.retry && <p className="gate-note">It comes back later in this session.</p>}
                {fb.again && <p className="gate-note">It’s asked once more in a few days, and then it’s done with.</p>}
                {fb.gate === 'passed' && <p className="gate-note">Lesson passed. {titleOf(slot.tech)} now comes back in reviews.</p>}
                {fb.gate === 'failed' && <p className="gate-note">Not passed yet. A fresh set of six comes next, with the explanation first.</p>}
                {fb.gate === 'setback' && <p className="gate-note">That’s enough of this {math || english ? 'skill' : 'trick'} for today. It comes back tomorrow.</p>}
                {fb.stopped && <p className="gate-note">Leaving this {math || english ? 'skill' : 'trick'} for now; it comes back later.</p>}
                {fb.placed && <p className="gate-note">You already know this one, so there’s no lesson to do.</p>}
                {fb.twin && <p className="gate-note">One more like it comes next.</p>}
              </>
            )}
          </div>
          {ways.length > 0 && (
            <details className="ways">
              <summary>{ways.length === 1 ? 'Another way' : `${ways.length === 2 ? 'Two' : 'Three'} other ways`}</summary>
              {ways.map((w) => <div key={w.tech}><h2 className="skill">{titleOf(w.tech)}</h2><StepList steps={w.steps} /></div>)}
            </details>
          )}
          {fb && !fb.never && (
            <div className="fb-actions">
              {!fb.ok && !self && !fact && sent && <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('right')}>{fixed === 'right' ? 'Counted as right' : 'I was right'}</button>}
              <button type="button" className="quiet" disabled={!!fixed} onClick={() => void fix('report')}>{fixed === 'report' ? 'Reported' : 'Report a problem'}</button>
            </div>
          )}
        </div>
      </div>
      {/* On a wide screen the paper and the keys are one column that stays put (scratch.css). Anywhere else the box isn't there at all. */}
      {scratch ? <div className="beside">{scratch.paper}{answering}</div> : answering}
    </div>
  )
}

const FORM_NOTE = {
  'carry-hour': 'Right length. Now carry: 60 minutes make another hour.',
  ...FIX_NOTES,
  simplify: 'Right value. Now simplify it: the top and bottom still share a factor.',
  fraction: 'Right value. Now write it as a fraction.',
  mixed: 'Right value. Now write it as a mixed number, like 2 3/4, with a fraction part less than 1.',
  'simplify-mixed': 'Right value. Now simplify the fraction part: its top and bottom still share a factor.',
  'other-word': 'That means nearly the same. The word here is a different one: try again from its first letter.',
  'other-form': 'That’s from the same word. This sentence takes another form of it.',
  misheard: MISHEARD,
  round: 'Right so far. Now round it as the question asks.',
  'round-last': 'Very close, so it’s the rounding. Keep every digit until the last step, then round once.',
} as const


/** Algebra in a sentence: what the answer was, and what was typed. */
const inFull = (a: AlgebraAnswer) => (a.form === 'solutions' ? a.text.split(', ').map((x) => `x = ${x}`).join(' or ') : a.text)
const algebraMiss = (a: AlgebraAnswer) => (WORD_ANSWERS.has(a.text) ? `Not quite. The answer is “${a.text}”.` : `Not quite. It’s \`${inFull(a)}\`.`)
const algebraYours = (typed: string) => (WORD_ANSWERS.has(typed) ? `You chose “${typed}”.` : `You wrote \`${typed}\`.`)

/** An answer as the screen shows it. */
const answerShown = (a: ItemAnswer): ReactNode => a.kind === 'math' ? (WORD_ANSWERS.has(a.text) ? a.text : <MathText>{`\`${inFull(a)}\``}</MathText>) : a.kind === 'num' ? display(plain(a.value, a.places).replace('-', '−')) : a.kind === 'frac' ? showFrac(a.value) : a.kind === 'mixed' ? showMixed(a.value) : a.kind === 'yesno' ? (a.value ? 'Yes' : 'No') : a.kind === 'spot' ? shown(answerOf(a)) : a.kind === 'near' ? `anything ${rangeText(a)}. ${nearText(a)}` : a.kind === 'day' ? storedAs(a) : a.kind === 'span' ? showSpan(a.value) : <MathText>{a.text}</MathText>

/** A card's answer, in short paragraphs or a list where it's in words. */
const AnswerText = ({ a }: { a: ItemAnswer }) => (a.kind === 'self' ? <Paragraphs text={a.text} /> : <p className="explain-text">{answerShown(a)}</p>)

function ExplainScreen({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  if (isPart(view.served.slot.tech)) return <PartExplain view={view} onNext={onNext} onPause={onPause} />
  if (isFamily(view.served.slot.tech)) return <FamilyExplain view={view} onNext={onNext} onPause={onPause} />
  if (view.block === 'new' || view.block === 'dive') return <FtcExplain view={view} onNext={onNext} onPause={onPause} />
  if (isEnglish(view.served.slot.tech)) return <EnglishExplain view={view} onNext={onNext} onPause={onPause} />
  return <TrickExplain view={view} onNext={onNext} onPause={onPause} />
}

/** A new FTC card (question, answer, why) or a new FTC skill's worked example. */
function FtcExplain({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const { served } = view
  const card = served.card !== undefined
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  const cites = served.source ? <p className="origin">{served.source}</p> : null
  return (
    <div className="screen session">
      <SessHead label={card ? 'New FTC card' : 'FTC practice'} onPause={onPause} />
      <div className="item">
        {card ? (
          <>
            <p className="skill">{titleOf(served.skill)}</p>
            <h1 ref={heading} tabIndex={-1} className="prompt long">{served.problem.prompt}</h1>
            <div className="worked">
              <p className="skill">The answer</p>
              <AnswerText a={served.problem.answer} />
              {(served.lines ?? []).map((l) => <p key={l} className="prose">{l}</p>)}
            </div>
            <p className="lead">It comes back at the end of this session, then on later days.</p>
          </>
        ) : (
          <>
            <h1 ref={heading} tabIndex={-1} className="page-title">{titleOf(served.skill)}</h1>
            <div className="worked">
              <p className="skill">Worked example</p>
              <p className="prompt long">{served.problem.prompt}</p>
              <StepList steps={stepsOf(served)} />
              <p className="yours">Answer: {answerShown(served.problem.answer)}</p>
            </div>
          </>
        )}
        {cites}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>{card ? 'Continue' : 'Try one'}<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

function TrickExplain({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const { served } = view
  const { slot } = served
  // A trick, or a math skill (its title is in the map, its explanation with its generator).
  const math = mathById.get(slot.tech)
  const trick = byId.get(slot.tech)
  const tech = math ? { title: skillById.get(slot.tech)!.title, when: math.when } : trick!
  const ex = EXPLANATIONS.get(slot.tech)
  // A trick's own examples need the trick; the one served could be as easy as double 15.
  const own = (e: TrickExample): Served => ({ ...served, lines: undefined, problem: exampleOf(trick!, e) })
  const examples: Served[] = trick && ex?.examples.length ? ex.examples.map(own) : [served]
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  const List = ex?.rules ? 'ul' : 'ol'
  return (
    <div className="screen session">
      <SessHead label={math ? blockLabel(view.block, slot.tech, MATH) : view.block === 'rebuild' ? `Refresher: ${tech.title}` : 'New trick'} onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{tech.title}</h1>
        <p className="lead"><MathText>{tech.when}</MathText></p>
        {math && <div className="explain-text lines">{sentences(math.idea).map((x) => <p key={x}><MathText>{x}</MathText></p>)}</div>}
        {ex && <List className="how-to">{ex.steps.map((x) => <li key={x}><MathText>{x}</MathText></li>)}</List>}
        {examples.map((e, i) => <WorkedExample key={i} served={e} label={examples.length > 1 ? `Example ${i + 1}` : 'Worked example'} />)}
        {ex?.later?.map((x) => (
          <details key={x.title} className="later">
            <summary><h2>{x.title}</h2></summary>
            <ul className="how-to">{x.lines.map((l) => <li key={l}><MathText>{l}</MathText></li>)}</ul>
            {x.example && <WorkedExample served={own(x.example)} label="Worked example" />}
          </details>
        ))}
        {ex && ex.notes.length > 0 && (
          <div className="worked">
            <h2 className="skill">Good to know</h2>
            <ul className="how-to notes">{ex.notes.map((x) => <li key={x}><MathText>{x}</MathText></li>)}</ul>
          </div>
        )}
        {ex?.origin && <p className="origin">{ex.origin}</p>}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>Try one<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

function WorkedExample({ served, label }: { served: Served; label: string }) {
  const { problem } = served
  return (
    <div className="worked">
      <h2 className="skill">{label}</h2>
      <p className={promptClass(problem)}><PromptText problem={problem} /></p>
      {problem.diagram && (
        <div className="figure">
          {problem.answer.kind === 'spot' && markable(problem.diagram) ? <MarkView diagram={problem.diagram} mark={spotAt(problem.diagram, answerOf(problem.answer))} /> : <DiagramView diagram={problem.diagram} />}
        </div>
      )}
      <StepList steps={stepsOf(served)} />
      <p className="yours">Answer: {answerShown(problem.answer)}</p>
    </div>
  )
}

/** An English skill: the choice a writer makes, and two sentences that differ in it. */
function EnglishExplain({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const { tech } = view.served.slot
  const { idea, pair } = englishLesson(tech)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label={blockLabel(view.block, tech, ENGLISH)} onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{englishSkill.get(tech)!.title}</h1>
        <Paragraphs text={idea} />
        <div className="worked">
          <p className="skill">Compare</p>
          <ul className="compare">
            {pair.map(([example, note]) => <li key={example}><p className="explain-text">{example}</p><p className="yours">{note}</p></li>)}
          </ul>
        </div>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>Try one<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** A word part: what it means, and words that have it. */
function PartExplain({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const part = findPart(view.served.slot.tech)!
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label="Word parts" onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{part.shown}</h1>
        <p className="lead">{KIND[part.kind]} from {part.from}</p>
        <p className="explain-text">It means “{part.means}”.</p>
        <div className="worked">
          <p className="skill">Words that have it</p>
          <ul className="rows">{part.family.map((f) => <li key={f.word}><span className="k">{f.word}<small>{f.means}</small></span></li>)}</ul>
        </div>
        {part.note && <p className="slip">{part.note}</p>}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>Try one<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** A spelling pattern, before a few words that have it. The words themselves come next, so none is shown. */
function FamilyExplain({ view, onNext, onPause }: { view: Extract<View, { type: 'explain' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const family = findFamily(view.served.slot.tech)!
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label="Spelling" onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{family.title}</h1>
        <Paragraphs text={family.idea} />
        <p className="lead">{FAMILY_NOTE}</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onNext}>Try a few<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

const KIND = { prefix: 'A prefix', suffix: 'A suffix', root: 'A root' } as const

/** The word of the day. Passing over it, for today or for good, is a plain link and costs nothing. */
function MeetScreen({ view, busy, onNext, onKnow, onSkip, onPause }: { view: Extract<View, { type: 'meet' }>; busy: boolean; onNext: () => void; onKnow: () => void; onSkip: () => void; onPause: () => void }) {
  const s = useSettings()
  const word = findWord(view.word)!
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label={blockLabel('close')} onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title word">{word.word}</h1>
        <WordDetails word={word} />
        <div className="hint-row">
          {view.canPass && <button type="button" className="linkish" disabled={busy} onClick={onKnow}>I know this one</button>}
          <button type="button" className="linkish" disabled={busy} onClick={onSkip}>Not today</button>
        </div>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" disabled={busy} onClick={onNext}>One quick question<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** What a block's end says: a part of the check and a lesson out of time both go on another day. */
function blockEnd({ block, rest, subject }: Extract<View, { type: 'block-end' }>, label: string): { title: string; says?: string } {
  if (block === 'baseline') return { title: 'That’s the baseline done.', says: 'It shows which tricks you already know, so lessons start where they’re useful.' }
  if (block === 'check') {
    if (subject === ENGLISH) {
      return rest ? { title: 'That’s this part of the English check done.', says: 'The next part comes another day. What you’ve answered so far is saved.' }
        : { title: 'That’s the English check done.', says: 'Skills you know won’t be taught again. English lessons come next, with gaps first.' }
    }
    return rest ? { title: 'That’s this part of the math check done.', says: 'The next part comes another day. What you’ve answered so far is saved.' }
      : { title: 'That’s the math check done.', says: 'Skills you know won’t be taught again. Math lessons come next time, with gaps first.' }
  }
  if (rest && subject === WRITING) return { title: 'Your draft is kept.', says: 'It’s on this device. Go on with it whenever you like, from “Write something” on Today.' }
  if (rest) return { title: 'That’s the time for this lesson.', says: 'It isn’t finished, so it comes back next time, starting from the explanation.' }
  return { title: `${label} done.` }
}

/** Before the first question of a check: what it is for, and in math, which class to start from. */
function CheckIntro({ run, view, onNext, onPause }: { run: MentalSession; view: Extract<View, { type: 'intro' }>; onNext: () => void; onPause: () => void }) {
  const s = useSettings()
  const d = useDerived()
  const heading = useRef<HTMLHeadingElement>(null)
  const cont = useRef<HTMLButtonElement>(null)
  // Asked once: it stays off a later part when it's been answered.
  const english = view.subject === ENGLISH
  const [ask] = useState(() => !english && courseNow(d) === null)
  const later = english ? englishIsLater(d) : checkIsLater(d), name = english ? 'English' : 'math'
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check' || a.do === 'reveal') onNext()
    else if (a.do === 'pause') onPause()
  })
  return (
    <div className="screen session">
      <SessHead label={blockLabel('check', undefined, view.subject)} onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{!view.first ? `More of the ${name} check` : later ? `A check of the new ${name} topics` : `A short ${name} check`}</h1>
        <div className="prose">
          <p>Up to {view.questions} questions, {later ? 'to find which of the new topics you already know' : `to find where ${name} lessons should start`}. It isn’t a test: nothing here is scored, and there’s no rush.</p>
          <p>If a question is about something you haven’t met, tap “I haven’t learned this” and go on. That’s as useful as an answer.</p>
          {!english && <p className="lead">One question only helps tune the check and isn’t used to place you.</p>}
        </div>
        {ask && <CourseChoice note="You can skip this." value={courseNow(d)} onPick={(c) => { void run.setCourse(c); cont.current?.focus({ preventScroll: true }) }} />}
      </div>
      <div className="actionbar">
        <button ref={cont} type="button" className="primary" onClick={onNext}>Start<Hint k="Enter" /></button>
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
  const heading = useRef<HTMLHeadingElement>(null)
  const cont = useRef<HTMLButtonElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  const go = () => onNext(rate ?? undefined, swap ?? undefined)
  // After a choice, focus moves to Continue (as Yes and No move it to Check), so
  // Enter goes on rather than pressing the choice again.
  const chose = () => cont.current?.focus({ preventScroll: true })
  useKeys({ single: s.shortcuts, input: null }, (a) => {
    if (a.do === 'check') go()
    else if (a.do === 'pause') onPause()
  })
  const done = blockLabel(view.block, undefined, view.subject)
  const end = blockEnd(view, done)
  return (
    <div className="screen session">
      <SessHead label={done} onPause={onPause} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{end.title}</h1>
        {end.says && <p className="prose">{end.says}</p>}
        {view.rate && (
          <div className="section">
            <h2>Next time, make it</h2>
            <div className="rate" role="radiogroup" aria-label="Next time, make it">
              {(['easier', 'same', 'harder'] as const).map((c) => (
                <button key={c} type="button" role="radio" aria-checked={rate === c} onClick={() => { setRate(c); chose() }}>
                  {c === 'easier' ? 'Easier' : c === 'same' ? 'Same' : 'Harder'}
                </button>
              ))}
            </div>
          </div>
        )}
        {alts.length > 0 && (
          <div className="swaps" role="radiogroup" aria-label="What comes next">
            <p className="lead">Next up is the plan’s pick. You can swap it:</p>
            <button type="button" role="radio" aria-checked={swap === null} onClick={() => { setSwap(null); chose() }}>Keep the plan</button>
            {alts.map((a) => (
              <button key={a.label} type="button" role="radio" aria-checked={swap === a} onClick={() => { setSwap(a); chose() }}>{a.label}</button>
            ))}
            {swap?.intro && <div className="prose">{swap.intro.map((x) => <p key={x}>{x}</p>)}</div>}
          </div>
        )}
      </div>
      <div className="actionbar">
        <button ref={cont} type="button" className="primary" disabled={busy} onClick={go}>Continue<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

/** A check's questions are only counted: how many were right would read as a grade. */
function doneText({ answered, right, checked = 0, checkOf, wrote = 0 }: Extract<View, { type: 'done' }>): string {
  const also = [checked ? `${checked} ${checkOf === ENGLISH ? 'English' : 'math'} check ${checked === 1 ? 'question' : 'questions'} answered.` : '', wrote ? 'One piece written.' : ''].filter(Boolean).join(' ')
  return answered ? `${right} of ${answered} right.${also ? ` ${also}` : ''}` : also || 'Nothing answered this time.'
}

function Done({ view }: { view: Extract<View, { type: 'done' }> }) {
  const { router } = useApp()
  const s = useSettings()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => { if (a.do === 'check' || a.do === 'pause') router.go('home') })
  return (
    <div className="screen session">
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">Done for today.</h1>
        <p className="prose">
          {doneText(view)} Everything is saved. What’s next is planned for tomorrow.
        </p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={() => router.go('home')}>Back to today</button>
      </div>
    </div>
  )
}

/** The copy-a-number check: this device's time just to type a number, the baseline for fluency timing. */
function CopyCheck({ onDone, onPause }: { onDone: (used: Input) => void; onPause: () => void }) {
  const { booted } = useApp()
  const s = useSettings()
  const [texts] = useState(() => copyTexts(rng(`${booted.store.writer}:copy:${Date.now()}`)))
  const [i, setI] = useState(-1)
  const [raw, setRaw] = useState('')
  const t0 = useRef(0)
  const typedBy = useRef<Input | null>(null)
  const used = useRef<Input[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  // Each number takes focus, even from the Start or Next button just used.
  useEffect(() => { arrive(heading.current, next.current) }, [i])
  const startItem = (n: number) => { setI(n); setRaw(''); t0.current = performance.now() }
  const saving = useRef<Promise<unknown>[]>([])
  const submit = async () => {
    if (i < 0) { startItem(0); return }
    if (!raw || i >= texts.length) return
    const ms = Math.round(performance.now() - t0.current)
    const inp = typedBy.current ?? likelyInput()
    used.current.push(inp)
    // Saved in the background so the next number shows at once; the session waits for all five.
    saving.current.push(booted.store.record({ k: 'cp', text: texts[i], resp: raw, ms, inp }))
    if (i + 1 < texts.length) { startItem(i + 1); return }
    setI(texts.length)
    await Promise.all(saving.current)
    onDone(mostUsed(used.current, likelyInput()))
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
            <h1 ref={heading} tabIndex={-1} className="page-title">First, a 20-second timing check</h1>
            <p className="prose">Copy {texts.length} numbers on this device, at a comfortable speed. It measures how long typing alone takes here, so a slower keypad never counts against you.</p>
          </>
        ) : (
          <>
            <p className="skill">Type this number</p>
            <h1 ref={heading} tabIndex={-1} className="prompt">{display(texts[i])}</h1>
            <output className={`answer${raw ? '' : ' empty'}`} aria-label="Your answer" aria-live="off"><span>{display(raw)}</span><span className="caret" aria-hidden="true" /></output>
          </>
        )}
      </div>
      <div className="pad">
        {i >= 0 && <Keypad disabled={i >= texts.length} onKey={(k) => type(k, 'pad')} />}
        <div className="actionbar">
          <button ref={next} type="button" className="primary" disabled={i >= 0 && !raw} onClick={() => void submit()}>{i < 0 ? 'Start' : 'Next'}<Hint k="Enter" /></button>
        </div>
      </div>
    </div>
  )
}

// Sprint (Sprint.tsx) answers on the same keypad under the same header.
export { Hint, Keypad, SessHead }
