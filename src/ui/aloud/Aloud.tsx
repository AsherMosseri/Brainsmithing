// The Out loud page: a task to try, the rest under their headings, and the
// recordings on this device, each with a way to delete it. This file and
// everything only it needs is fetched when the page first opens, and that's also
// when the recordings' own database is.

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { gamesOffered } from '../../games/catalog.ts'
import { SAY_UNITS, sayTask } from '../../gen/aloud/bank.ts'
import { timesOf, type SayTask } from '../../gen/aloud/kit.ts'
import { isDone, nextSay, saidEvent } from '../../subjects/aloud/catalog.ts'
import { KEEP, TakeStore, type KeptTake } from '../../sync/takes.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { NoSound, Player } from './Player.tsx'
import { Say } from './Say.tsx'
import { lengthSays, PRIVATE } from './words.ts'
import '../lessons/lessons.css'
import './aloud.css'

/** Opened once, the first time the page is. Where it won't open, everything works and nothing is kept; the next visit tries again. */
let opening: Promise<TakeStore | null> | null = null
const openTakes = () => (opening ??= TakeStore.open(undefined, undefined, 'brainsmithing-takes').catch(() => { opening = null; return null }))

type At = { k: 'page' } | { k: 'say'; task: SayTask } | { k: 'end'; task: SayTask; recorded: boolean; told: boolean }

export default function Aloud() {
  const { booted: { store } } = useApp()
  const [at, setAt] = useState<At>({ k: 'page' }), [kept] = useState(openTakes), [takes, setTakes] = useState<TakeStore | null>(null)
  useEffect(() => { let live = true; void kept.then((s) => { if (live) setTakes(s) }); return () => { live = false } }, [kept])
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at.k])
  /** Being marked as done: a second press before the end is up is the same one. */
  const marking = useRef(false)
  const page = () => setAt({ k: 'page' })
  const finish = (task: SayTask, recorded: boolean) => {
    if (marking.current) return
    marking.current = true
    // It's been said, whether or not the log could take it.
    void store.record(saidEvent(store.derived, task.id)).then(() => true, () => false).then((told) => { marking.current = false; setAt({ k: 'end', task, recorded, told }) })
  }
  switch (at.k) {
    case 'say': return <Say key={at.task.id} task={at.task} store={kept} onOut={page} onDone={(recorded) => finish(at.task, recorded)} />
    case 'end': return <End task={at.task} recorded={at.recorded} told={at.told} onPage={page} />
    default: return <Page takes={takes} onOpen={(task) => setAt({ k: 'say', task })} />
  }
}

/** The units opened by hand, until the app is closed. */
const opened = new Set<string>()

export function Page({ takes, onOpen }: { takes: TakeStore | null; onOpen: (t: SayTask) => void }) {
  const { router } = useApp(), d = useDerived(), s = useSettings(), now = useNow()
  // Left open into the evening, it says so, as Lessons does.
  const late = d.lastEnd !== null && !gamesOffered(d, now, s), up = nextSay(d), home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  return (
    <div className="screen jv-page al">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="aloud">Out loud</Ask>
      <p className="lead" role="status">{late ? 'It’s late enough that this is done for today. It keeps until tomorrow.' : 'Pick something, say it, and hear it back. Nothing is scored, and you can do it without recording.'}</p>
      <p className="jv-under jv-note">{PRIVATE}</p>
      <section className="section" aria-labelledby="al-next">
        <h2 id="al-next">Something to say</h2>
        <p className="jv-up">{up.title}</p>
        <p className="lead">{timesOf(up)}.</p>
        <div className="jv-go"><button type="button" className="primary" aria-disabled={late || undefined} onClick={() => { if (!late) onOpen(up) }}>Say it</button></div>
      </section>
      <section className="section jv-units" aria-labelledby="al-all">
        <h2 id="al-all">Or pick your own</h2>
        {SAY_UNITS.map((u) => (
          <details key={u.title} className="jv-unit" open={opened.has(u.title)} onToggle={(e) => { if (e.currentTarget.open) opened.add(u.title); else opened.delete(u.title) }}>
            <summary><h3>{u.title}</h3></summary>
            <ul className="jv-list al-list">
              {u.tasks.map((t) => <li key={t.id}><button type="button" aria-disabled={late || undefined} onClick={() => { if (!late) onOpen(t) }}><span className="k">{t.title}<small>{timesOf(t)}.</small></span>{isDone(d, t.id) && <> <span className="v">done</span></>}</button></li>)}
            </ul>
          </details>
        ))}
      </section>
      {takes && <Recordings store={takes} />}
      <div className="spacer" />
    </div>
  )
}

const when = (t: number) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** What's on this device, newest first. Deleting is at once, and only all of them together is asked about. */
export function Recordings({ store }: { store: TakeStore }) {
  const takes = useSyncExternalStore(store.subscribe, store.read, store.read)
  const [sure, setSure] = useState(false), [msg, setMsg] = useState('')
  const heading = useRef<HTMLHeadingElement>(null), ask = useRef<HTMLParagraphElement>(null)
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  const remove = async (what: () => Promise<void>, said: string) => {
    try { await what() } catch { setMsg('That didn’t delete. Try again.'); return }
    flushSync(() => { setSure(false); setMsg(said) })
    heading.current?.focus({ preventScroll: true })
  }
  return (
    <section className="section" aria-labelledby="al-kept">
      <h2 id="al-kept" ref={heading} tabIndex={-1}>Your recordings</h2>
      <p className="lead">{takes.length ? `The newest ${WORDS[KEEP]} are kept, and a new one takes the place of the oldest.` : `Nothing here. The newest ${WORDS[KEEP]} you make are kept on this device.`}</p>
      <p role="status" className="al-note">{msg}</p>
      {takes.length > 0 && (
        <>
          <ul className="al-kept">
            {takes.map((x, i) => <Row key={x.id} x={x} n={i + 1} store={store} onDelete={() => void remove(() => store.remove(x.id), 'That recording is deleted.')} />)}
          </ul>
          <NoSound />
          {sure ? (
            <div className="sure" role="group" aria-label="Delete all recordings?">
              <p ref={ask} tabIndex={-1}><b>Delete all recordings?</b> They go for good, and the app has no other copy.</p>
              <div className="fb-actions">
                <button type="button" className="secondary" onClick={() => void remove(() => store.clear(), 'All recordings are deleted.')}>Delete them all</button>
                <button type="button" className="quiet" onClick={() => setSure(false)}>Keep them</button>
              </div>
            </div>
          ) : <button type="button" className="quiet" onClick={() => { setMsg(''); setSure(true) }}>Delete all recordings</button>}
        </>
      )}
    </section>
  )
}
const WORDS: Readonly<Record<number, string>> = { 6: 'six' }

function Row({ x, n, store, onDelete }: { x: KeptTake; n: number; store: TakeStore; onDelete: () => void }) {
  // Fetched before it's asked for, since a phone plays only what starts with the press itself.
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null)
  useEffect(() => { let live = true; void store.bytes(x.id).then((b) => { if (live) setBytes(b) }, () => undefined); return () => { live = false } }, [store, x.id])
  return (
    <li>
      <p>{sayTask(x.task)?.title ?? x.title}<small>{when(x.t)}. {lengthSays(x.ms)}.</small></p>
      <Player bytes={bytes} type={x.type} ms={x.ms} name={`recording ${n}, ${sayTask(x.task)?.title ?? x.title}`} onDelete={onDelete} />
    </li>
  )
}

export function End({ task, recorded, told, onPage }: { task: SayTask; recorded: boolean; told: boolean; onPage: () => void }) {
  const { router } = useApp(), home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { home(); return true } })
  return (
    <div className="screen session jv-lesson al" onClickCapture={(e) => { if (e.detail > 1) e.stopPropagation() }}>
      <div className="item">
        <Ask on={task.id}>Said, and done.</Ask>
        <p className="lead">{told ? `“${task.title}” is marked as done, and nothing else about it is kept in your answers.` : `This device couldn’t mark “${task.title}” as done. You did it all the same.`}</p>
        {recorded && <p className="lead">Your recording is on the Out loud page, under Your recordings.</p>}
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={home}>Back to today<Hint k="Enter" /></button>
        <button type="button" className="secondary" onClick={onPage}>Back to Out loud</button>
      </div>
    </div>
  )
}
