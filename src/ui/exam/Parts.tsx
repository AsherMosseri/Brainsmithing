// The longer questions in parts: one to go on with, the rest under their
// headings, and the answers kept on this device.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gamesOffered } from '../../games/catalog.ts'
import { TASK_GROUPS, taskOf } from '../../gen/exam/tasks/index.ts'
import type { Task } from '../../gen/exam/tasks/kit.ts'
import { blankAnswer, countSays, doneEvent, finished, halfDone, isDone, nextTask } from '../../subjects/exam/catalog.ts'
import { AnswerStore, type KeptAnswer } from '../../sync/answers.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { Mark, WriteParts, type Change } from './Answer.tsx'
import { KEPT, NOT_KEPT } from './words.ts'
import '../lessons/lessons.css'
import '../plain/plain.css'
import './exam.css'

/** Opened once, the first time the page is. Where it won't open, everything works and lasts until the app is closed. */
let opening: Promise<AnswerStore> | null = null
const openStore = () => (opening ??= AnswerStore.open(undefined, undefined, 'brainsmithing-answers').catch(() => AnswerStore.memory()))

export function Parts({ onOut }: { onOut: () => void }) {
  const [store, setStore] = useState<AnswerStore | null>(null)
  useEffect(() => { let live = true; void openStore().then((s) => { if (live) setStore(s) }); return () => { live = false } }, [])
  return store ? <Shop store={store} onOut={onOut} /> : <div className="screen" aria-busy="true" />
}

function Shop({ store: kept, onOut }: { store: AnswerStore; onOut: () => void }) {
  const { booted: { store: log } } = useApp(), all = useSyncExternalStore(kept.subscribe, kept.read, kept.read)
  const [open, setOpen] = useState<string | null>(null), [msg, setMsg] = useState(''), x = open === null ? undefined : all.get(open), stage = x?.stage
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [open, stage])
  // Another tab may have gone on with it, and a phone may have closed the database under the app.
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') void kept.back() }
    back()
    document.addEventListener('visibilitychange', back)
    window.addEventListener('focus', back)
    const again = setInterval(() => { if (kept.failing) void kept.back() }, 5000)
    return () => { clearInterval(again); document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back) }
  }, [kept])
  const page = (says = '') => { setMsg(says); setOpen(null) }
  const begin = (t: Task) => setOpen((halfDone(kept.all, t) ?? kept.keep(blankAnswer(t, Date.now()))).id)
  /** From what's kept now, and not from what was drawn: a mark and a letter can come close together. */
  const change = (c: Change) => { const was = open === null ? undefined : kept.all.get(open); if (was) kept.keep({ ...was, ...c(was) }) }
  /** One that was opened and never written in isn't worth a place in the list. */
  const leave = () => { const was = open === null ? undefined : kept.all.get(open); if (was && was.stage === 'write' && was.text.every((s) => s.trim() === '')) void kept.remove(was.id).catch(() => undefined); page() }
  if (x) {
    const task = taskOf(x.task), shared = { x, task, unkept: kept.failing, onChange: change }
    // A question that's gone from the app leaves only what was written.
    if (x.stage === 'write' && task) return <WriteParts key={x.id} {...shared} task={task} onOut={leave} onNext={() => change(() => ({ stage: 'mark' }))} />
    return (
      <Mark key={x.id} {...shared} onOut={() => page()} onBack={() => change(() => ({ stage: 'write' }))} onDelete={() => kept.remove(x.id).then(() => { page(`Your answer to “${x.title}” is deleted.`); return true }, () => false)}
        onDone={() => {
          change(() => ({ stage: 'done' }))
          if (task) void log.record(doneEvent(log.derived, task)).catch(() => undefined)
          page(`${countSays(x)}, by your own count. It’s kept under “Your answers”.`)
        }} />
    )
  }
  return <Page all={all} failing={kept.failing} msg={msg} onOpen={begin} onRead={(id) => setOpen(id)} onOut={onOut} />
}

/** The headings opened by hand, until the app is closed. */
const opened = new Set<string>()
const day = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function Page({ all, failing, msg, onOpen, onRead, onOut }: { all: ReadonlyMap<string, KeptAnswer>; failing: boolean; msg: string; onOpen: (t: Task) => void; onRead: (id: string) => void; onOut: () => void }) {
  const d = useDerived(), s = useSettings(), now = useNow(), go = useRef(false)
  // Left open into the evening, it says so, as Lessons does.
  const late = d.lastEnd !== null && !gamesOffered(d, now, s), off = late || undefined, up = nextTask(d, all), mine = finished(all)
  const open = (t: Task) => { if (!late && !go.current) { go.current = true; onOpen(t) } }
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  return (
    <div className="screen jv-page ex-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={onOut}>Lessons<Hint k="Esc" /></button></div>
      <Ask on="parts">Questions in parts</Ask>
      <p className="lead">{late ? 'It’s late enough that this is done for today. Your answers keep until tomorrow.' : 'Read, write a few words for each letter, then see what earns each point and mark your own. There’s no clock.'}</p>
      <p role="status" className={msg ? 'ex-told' : undefined}>{msg}</p>
      {up && (
        <section className="section" aria-labelledby="ex-next">
          <h2 id="ex-next">{up.half ? 'Go on with' : 'Here’s one'}</h2>
          <p className="jv-up">{up.t.title}</p>
          <div className="jv-go"><button type="button" className="primary" aria-disabled={off} onClick={() => open(up.t)}>{up.half ? 'Go on' : 'Open it'}</button></div>
        </section>
      )}
      <section className="section jv-units" aria-labelledby="ex-all">
        <h2 id="ex-all">{up ? 'Or pick your own' : 'All of them'}</h2>
        {TASK_GROUPS.map((g) => (
          <details key={g.title} className="jv-unit" open={opened.has(g.title)} onToggle={(e) => { if (e.currentTarget.open) opened.add(g.title); else opened.delete(g.title) }}>
            <summary><h3>{g.title}</h3></summary>
            <ul className="jv-list">
              {g.of.map((t) => { const how = halfDone(all, t) ? 'started' : isDone(d, t) ? 'done' : ''; return <li key={t.id}><button type="button" aria-disabled={off} onClick={() => open(t)}><span className="k">{t.title}</span> <span className="v">{how || `${t.parts.length} parts`}</span></button></li> })}
            </ul>
          </details>
        ))}
      </section>
      {mine.length > 0 && (
        <section className="section" aria-labelledby="ex-mine">
          <h2 id="ex-mine">Your answers</h2>
          <ul className="jv-list">{mine.map((x) => <li key={x.id}><button type="button" onClick={() => onRead(x.id)}><span className="k">{x.title}</span> <span className="v">{day(x.at)}</span></button></li>)}</ul>
        </section>
      )}
      <p className="jv-under ex-kept">{failing ? NOT_KEPT : KEPT}</p>
      <div className="spacer" />
    </div>
  )
}
