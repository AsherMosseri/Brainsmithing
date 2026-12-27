// Writing one piece, in a session or from "Write something": the task, a quiet
// page to write on, a look over it, two examples, and a second version for
// anyone who'd like one. Never timed and never scored. Every word is kept on
// this device as it's typed, so any screen here can be left at any moment.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { startingText, wordCount, wordsAsked, type Source, type Task } from '../gen/writing/kit.ts'
import { lengthSays, lookOver } from '../gen/writing/look.ts'
import { taskVersion } from '../gen/writing/writing.ts'
import type { DraftKeeper } from '../sync/draft-keeper.ts'
import type { Draft, PieceStore } from '../sync/pieces.ts'
import { canGoOn, over } from '../subjects/writing/finish.ts'
import { useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Paragraphs } from './Paragraphs.tsx'
import { Hint, SessHead } from './SessHead.tsx'
import { useDraft } from './useDraft.ts'
import { useKeys } from './useKeys.ts'
import { useRoom } from './useRoom.ts'

interface Props {
  task: Task
  store: PieceStore
  writer: string
  /** The word on the way out. */
  out: string
  onOut: () => void
  /** "Finish it later", where there's something else to go on with. */
  onLater?: () => void
  /** "Not this one", before anything is written. */
  onAside?: () => void
  /** The first words. */
  onBegan: () => void
  /** The piece is kept: now the log can say so. */
  onDone: (piece: { of: string; words: number }) => Promise<void>
}
type Stage = 'task' | Draft['stage']

export const REAL_NOTE = 'This is practice, so made-up names and details are fine.'
const words = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'word' : 'words'}`

export function WritePiece(p: Props) {
  const { task, store } = p, start = startingText(task)
  const d = useDraft(store, task.id, start), { draft } = d
  // A draft opens where it was left; a new one, on the task.
  const [stage, setStage] = useState<Stage>(() => (store.drafts.has(task.id) ? draft.stage : 'task'))
  const [saving, setSaving] = useState(false), [missed, setMissed] = useState(false)
  const began = useRef(store.drafts.has(task.id)), page = useRef<HTMLTextAreaElement>(null)

  const go = (to: Stage) => {
    flushSync(() => setStage(to))
    if (to !== 'task') d.change({ stage: to })
    window.scrollTo(0, 0)
    // To the page itself, at the end of what's there, and at once: a phone opens its keyboard only straight after a tap.
    const box = page.current
    if (box) { box.focus({ preventScroll: true }); box.setSelectionRange(box.value.length, box.value.length); box.scrollTop = box.scrollHeight }
  }
  const type = (text: string) => {
    d.change({ text })
    if (!began.current && text.trim() && text !== start) { began.current = true; p.onBegan() }
  }
  const finish = async () => {
    if (saving) return
    setSaving(true); setMissed(false)
    const { first, text } = d.draft, versions = first === undefined || !text.trim() || text.trim() === first.trim() ? [first ?? text] : [first, text]
    try {
      // Kept once, even if it was the log that failed and this is a second try.
      await p.onDone(await d.finish(p.writer, { task: task.id, cv: taskVersion(task.id), title: task.title, prompt: task.ask.join('\n') }, versions.map((x) => ({ text: x.trim(), words: wordCount(x) }))))
    } catch { setMissed(true); setSaving(false) }
  }
  const shared = { ...p, d, go, page }
  const trouble = !missed ? null : (
    <p className="note" role="alert">{d.kept ? 'Your writing is kept, but the app couldn’t mark it as done. Try again, or close the app: it does that itself the next time it opens.'
      : 'This device didn’t keep that. Your draft is still here. Try again, or copy it somewhere safe.'}</p>
  )
  switch (stage) {
    case 'task': return <TaskPage {...shared} />
    case 'write': return <Editor key="write" {...shared} type={type} next="Look it over" onNext={() => go('look')} />
    case 'look': return <LookOver {...shared} />
    case 'examples': return <Examples {...shared} busy={saving} onFinish={() => void finish()} trouble={trouble} />
    case 'again': return <Editor key="again" {...shared} type={type} next="Done" busy={saving} onNext={() => void finish()} trouble={trouble} />
  }
}
type Shared = Props & { d: DraftKeeper; go: (to: Stage) => void; page: React.RefObject<HTMLTextAreaElement | null> }

/** Focus on the heading as a page opens, unless something still holds it. */
function useArrive() {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { arrive(heading.current) }, [])
  return heading
}
const Later = ({ onLater, busy }: { onLater?: () => void; busy?: boolean }) => onLater ? <div className="hint-row"><button type="button" className="linkish" disabled={busy} onClick={onLater}>Finish it later</button></div> : null

function SourceBox({ s }: { s: Source }) {
  const list = s.kind === 'facts' || s.kind === 'lines'
  return (
    <div className="source">
      <h2>{s.title}</h2>
      {list ? <ul className="bullets">{s.paras.map((x) => <li key={x}>{x}</li>)}</ul> : s.paras.map((x) => <p key={x}>{x}</p>)}
    </div>
  )
}
/** What to write, for whom, and from what. Shown before writing, and again beside it. */
function TaskBody({ task }: { task: Task }) {
  return (
    <>
      <Paragraphs text={task.ask.join('\n')} />
      <p className="explain-text"><b>Who it’s for:</b> {task.to}</p>
      {task.real && <p className="lead made-up">{REAL_NOTE}</p>}
      {task.sources.map((s) => <SourceBox key={s.title} s={s} />)}
      <div className="source">
        <h2>Include</h2>
        <ul className="bullets">{task.include.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <p className="lead">About {wordsAsked(task.words)}.</p>
    </>
  )
}

function TaskPage({ task, out, onOut, onAside, go }: Shared) {
  const s = useSettings(), heading = useArrive()
  useKeys({ single: s.shortcuts, input: null, scrolls: true }, (a) => { if (a.do === 'check') go('write'); else if (a.do === 'pause') onOut() })
  return (
    <div className="screen session writing">
      <SessHead label="Writing" out={out} onPause={onOut} />
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">{task.title}</h1>
        <TaskBody task={task} />
        <div className="worked">
          <p className="skill">One idea to try</p>
          <p className="explain-text">{task.teach.idea}</p>
          <ul className="compare before-after">
            <li><p className="yours">Before</p><p className="explain-text">{task.teach.before}</p></li>
            <li><p className="yours">After</p><p className="explain-text">{task.teach.after}</p></li>
          </ul>
        </div>
        <p className="lead">There’s no clock. What you write is kept on this device as you type, so you can stop part-way and come back.</p>
        {onAside && <div className="hint-row"><button type="button" className="linkish" onClick={onAside}>Not this one</button></div>}
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={() => go('write')}>Start writing<Hint k="Enter" /></button></div>
    </div>
  )
}

function Editor({ task, d, page, out, onOut, onLater, type, next, onNext, busy = false, trouble = null }: Shared & { type: (text: string) => void; next: string; onNext: () => void; busy?: boolean; trouble?: ReactNode }) {
  const s = useSettings(), heading = useArrive(), screen = useRef<HTMLDivElement>(null), room = useRoom(screen)
  const [peek, setPeek] = useState(false), body = useId(), note = useId()
  const { draft, failed } = d, { text, first } = draft, n = wordCount(text), again = first !== undefined, extra = over(text)
  useKeys({ single: s.shortcuts, input: null }, (a) => { if (a.do === 'pause') onOut() })
  // What a second version could go after: the questions left without a tick.
  const open = again ? task.checks.filter((_, i) => !draft.ticks.includes(i)) : []
  return (
    <div ref={screen} className={`screen session writing editing${room}`}>
      <SessHead label={again ? 'Second version' : 'Writing'} out={out} onPause={onOut} right={words(n)} />
      <h1 ref={heading} tabIndex={-1} className="page-title">{task.title}</h1>
      <div className="peek-row">
        <button type="button" className="linkish" aria-expanded={peek} aria-controls={peek ? body : undefined} onClick={() => setPeek(!peek)}>{again ? (peek ? 'Hide the first version' : 'See the first version') : peek ? 'Hide the task' : 'See the task'}</button>
        <span className="asked">{wordsAsked(task.words)}</span>
      </div>
      {peek && (
        <div id={body} className="peek" tabIndex={0} role="group" aria-label={again ? 'The first version and the task' : 'The task'}>
          {open.length > 0 && <div className="source"><h2>Questions you didn’t tick</h2><ul className="bullets">{open.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          {again && <div className="source"><h2>Your first version</h2><OwnText text={first} /></div>}
          <TaskBody task={task} />
        </div>
      )}
      <textarea ref={page} className="page" aria-label="Your writing" aria-describedby={note} value={text} readOnly={busy || d.kept} onChange={(e) => type(e.target.value)} placeholder="Start anywhere." />
      <p id={note} className={extra > 0 ? 'note' : 'lead kept'}>{extra > 0 ? `That’s ${extra.toLocaleString('en-US')} characters more than a piece here can hold. Nothing is lost, but some of it has to go before you can go on.` : failed ? '' : 'Kept on this device as you type.'}</p>
      <span role="status" className={failed ? 'note' : undefined}>{failed ? 'This device isn’t saving right now. Copy your writing somewhere safe before you close this.' : ''}</span>
      {trouble}
      <div className="actionbar write-bar">
        {onLater && <button type="button" className="secondary" disabled={busy || d.kept} onClick={onLater}>Finish it later</button>}
        <button type="button" className="primary" disabled={busy || !canGoOn(task, text, again)} onClick={onNext}>{next}</button>
      </div>
    </div>
  )
}

/** Writing as it was typed. */
export const OwnText = ({ text }: { text: string }) => <div className="own-text">{text}</div>

function LookOver({ task, d, go, out, onOut, onLater }: Shared) {
  const s = useSettings(), heading = useArrive(), { draft } = d, seen = lookOver(task, draft.text)
  useKeys({ single: s.shortcuts, input: null, scrolls: true }, (a) => { if (a.do === 'check') go('examples'); else if (a.do === 'pause') onOut() })
  const tick = (i: number, on: boolean) => d.change({ ticks: on ? [...draft.ticks, i].sort((a, b) => a - b) : draft.ticks.filter((x) => x !== i) })
  return (
    <div className="screen session writing looking">
      <SessHead label="Writing" out={out} onPause={onOut} />
      <h1 ref={heading} tabIndex={-1} className="page-title">Look it over</h1>
      <div className="look-cols">
        <section className="section" aria-labelledby="mine">
          <h2 id="mine">What you wrote</h2>
          <OwnText text={draft.text} />
        </section>
        <div>
          <section className="section" aria-labelledby="ask">
            <h2 id="ask">Ask yourself</h2>
            <p className="lead">Look for each one on your own page, and tick the ones you can point to. Nobody counts them.</p>
            {task.checks.map((q, i) => (
              <label key={q} className="toggle question">
                <input type="checkbox" checked={draft.ticks.includes(i)} onChange={(e) => tick(i, e.target.checked)} />
                <span>{q}</span>
              </label>
            ))}
          </section>
          <section className="section" aria-labelledby="found">
            <h2 id="found">What a quick check found</h2>
            <p className="prose">{lengthSays(task, draft.text)}</p>
            {seen.length > 0 ? (
              <>
                <ul className="found">{seen.map((x) => <li key={x.id + (x.quote ?? '')}>{x.quote && <q>{x.quote}</q>}<span>{x.says}</span></li>)}</ul>
                <p className="lead">These are hints from simple rules, not marks. Keep whatever you meant.</p>
              </>
            ) : <p className="lead">Nothing else stood out. This check follows simple rules, so it can’t tell how good a piece is.</p>}
          </section>
        </div>
      </div>
      <Later onLater={onLater} />
      <div className="actionbar two">
        <button type="button" className="secondary" onClick={() => go('write')}>Back to writing</button>
        <button type="button" className="primary" onClick={() => go('examples')}>See two examples<Hint k="Enter" /></button>
      </div>
    </div>
  )
}

function Examples({ task, d, go, out, onOut, onLater, busy, onFinish, trouble }: Shared & { busy: boolean; onFinish: () => void; trouble: ReactNode }) {
  const s = useSettings(), heading = useArrive(), { draft } = d, again = draft.first !== undefined
  useKeys({ single: s.shortcuts, input: null, scrolls: true }, (a) => { if (a.do === 'pause') onOut() })
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  const revise = () => { if (!again) d.change({ first: draft.text }); go('again') }
  return (
    <div className="screen session writing">
      <SessHead label="Writing" out={out} onPause={onOut} />
      <h1 ref={heading} tabIndex={-1} className="page-title">Two ways to do it</h1>
      <p className="lead">Neither is the right answer, and yours doesn’t have to be like them. Look for one thing you’d like to borrow.</p>
      <div className="look-cols">
        {task.examples.map((x) => (
          <section key={x.way} className="section example-piece" aria-label={x.way}>
            <h2>{x.way}</h2>
            <div className="own-text">{x.paras.join('\n\n')}</div>
            <ul className="found">{x.notes.map((m) => <li key={m.line}><q>{m.line}</q><span>{m.why}</span></li>)}</ul>
          </section>
        ))}
      </div>
      <p className="prose">{again ? 'You’ve begun a second version. Both are kept.' : 'Is there anything you’d change in yours now? If you write a second version, both are kept.'}</p>
      {trouble}
      <Later onLater={onLater} busy={busy || d.kept} />
      <div className="actionbar two">
        <button type="button" className="secondary" disabled={busy || d.kept} onClick={revise}>{again ? 'Go on revising' : 'Revise mine'}</button>
        <button type="button" className="primary" disabled={busy} onClick={onFinish}>I’m done</button>
      </div>
    </div>
  )
}
