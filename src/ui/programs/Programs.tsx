// The Small programs page: one to go on with, the rest under their headings, and
// the blank page. This file and everything only it needs is fetched when the page
// first opens; the reader that runs a program is a worker's file of its own
// (app/java-worker.ts).

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gamesOffered } from '../../games/catalog.ts'
import { GROUPS } from '../../gen/programs/bank.ts'
import { programAt, type Program } from '../../gen/programs/kit.ts'
import { doneEvent, isDone, keptAs, nextProgram } from '../../subjects/programs/catalog.ts'
import { ProgramStore, type KeptProgram } from '../../sync/programs.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../SessHead.tsx'
import { BLANK, freshName, isOwn, nameOf, OWN } from './own.ts'
import { Own } from './Own.tsx'
import { Out } from './Said.tsx'
import { KEPT, NO_TYPING, NOT_KEPT } from './words.ts'
import { Write } from './Write.tsx'
import '../lessons/lessons.css'
import '../java/java.css'
import './programs.css'

/** Opened once, the first time the page is. Where it won't open, everything works and lasts until the app is closed. */
let opening: Promise<ProgramStore> | null = null
const openStore = () => (opening ??= ProgramStore.open(undefined, undefined, 'brainsmithing-programs').catch(() => ProgramStore.memory()))

type At = { k: 'page' } | { k: 'about'; p: Program } | { k: 'write'; p: Program } | { k: 'own'; id: string }

export default function Programs() {
  const [store, setStore] = useState<ProgramStore | null>(null)
  useEffect(() => { let live = true; void openStore().then((s) => { if (live) setStore(s) }); return () => { live = false } }, [])
  return store ? <Shop store={store} /> : <div className="screen" aria-busy="true" />
}

function Shop({ store: kept }: { store: ProgramStore }) {
  const { booted: { store: log } } = useApp(), all = useSyncExternalStore(kept.subscribe, kept.read, kept.read)
  const [at, setAt] = useState<At>({ k: 'page' }), page = () => setAt({ k: 'page' })
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at.k])
  // Another tab may have gone on with it, and a phone may have closed the database under the app.
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') void kept.back() }
    back()
    document.addEventListener('visibilitychange', back)
    window.addEventListener('focus', back)
    const again = setInterval(() => { if (kept.failing) void kept.back() }, 5000)
    return () => { clearInterval(again); document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back) }
  }, [kept])
  const begin = (p: Program) => { if (!kept.all.has(keptAs(p))) kept.keep({ id: keptAs(p), text: programAt(p, 0), step: 0, far: 0 }); setAt({ k: 'write', p }) }
  const blank = () => { const x = kept.keep({ id: `${OWN}${Date.now().toString(36)}`, name: freshName(kept.all.values()), text: BLANK, step: 0, far: 0 }); setAt({ k: 'own', id: x.id }) }
  /** From what's kept now, and not from what was drawn: a hint and a letter can come close together. */
  const keep = (id: string) => (x: Partial<KeptProgram>) => { const was = kept.all.get(id); if (was) kept.keep({ ...was, ...x, id }) }
  const x = at.k === 'write' ? all.get(keptAs(at.p)) : at.k === 'own' ? all.get(at.id) : undefined
  if (at.k === 'write' && x) return <Write key={x.id} p={at.p} kept={x} unkept={kept.failing} onKeep={keep(x.id)} onOut={page} onDone={() => { void log.record(doneEvent(log.derived, at.p)).catch(() => undefined) }} />
  if (at.k === 'own' && x) return <Own key={x.id} kept={x} unkept={kept.failing} onKeep={keep(x.id)} onOut={page} onDelete={() => kept.remove(x.id).then(() => { page(); return true }, () => false)} />
  if (at.k === 'about') return <About p={at.p} kept={all.get(keptAs(at.p))} onStart={() => begin(at.p)} onOut={page} />
  return <Page all={all} failing={kept.failing} onOpen={(p) => setAt({ k: 'about', p })} onGo={begin} onOwn={(id) => setAt({ k: 'own', id })} onBlank={blank} />
}

/** The groups opened by hand, until the app is closed. */
const opened = new Set<string>()
const stepSays = (p: Program, x: KeptProgram) => `step ${Math.min(x.step, p.steps.length - 1) + 1} of ${p.steps.length}`
const day = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export function Page({ all, failing, onOpen, onGo, onOwn, onBlank }: { all: ReadonlyMap<string, KeptProgram>; failing: boolean; onOpen: (p: Program) => void; onGo: (p: Program) => void; onOwn: (id: string) => void; onBlank: () => void }) {
  const { router } = useApp(), d = useDerived(), s = useSettings(), now = useNow()
  // Left open into the evening, it says so, as Lessons does.
  const late = d.lastEnd !== null && !gamesOffered(d, now, s), up = nextProgram(d, all), home = () => router.go('home')
  const own = [...all.values()].filter(isOwn).sort((a, b) => b.at - a.at), off = late || undefined
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  return (
    <div className="screen jv-page pg-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="programs">Small programs</Ask>
      <p className="lead" role="status">{late ? 'It’s late enough that this is done for today. Your code keeps until tomorrow.' : 'Write a whole program in Java, a step at a time. Run it whenever you like, and make it yours.'}</p>
      <p className="jv-under jv-note">{NO_TYPING}</p>
      {up && (
        <section className="section" aria-labelledby="pg-next">
          <h2 id="pg-next">{up.begun ? 'Go on with' : 'Start with this program'}</h2>
          <p className="jv-up">{up.p.title}</p>
          <p className="lead">{up.begun ? `You’re at ${stepSays(up.p, all.get(keptAs(up.p))!)}.` : up.p.does}</p>
          <div className="jv-go"><button type="button" className="primary" aria-disabled={off} onClick={() => { if (!late) { if (up.begun) onGo(up.p); else onOpen(up.p) } }}>{up.begun ? 'Go on' : 'Write it'}</button></div>
        </section>
      )}
      <section className="section jv-units" aria-labelledby="pg-all">
        <h2 id="pg-all">{up ? 'Or pick your own' : 'All of them'}</h2>
        {GROUPS.map((g) => (
          <details key={g.title} className="jv-unit" open={opened.has(g.title)} onToggle={(e) => { if (e.currentTarget.open) opened.add(g.title); else opened.delete(g.title) }}>
            <summary><h3>{g.title}</h3></summary>
            <ul className="jv-list">
              {g.of.map((p) => { const x = all.get(keptAs(p)), how = isDone(d, p) ? 'done' : x ? stepSays(p, x) : ''; return <li key={p.id}><button type="button" aria-disabled={off} onClick={() => { if (!late) onOpen(p) }}><span className="k">{p.title}</span>{how && <> <span className="v">{how}</span></>}</button></li> })}
            </ul>
          </details>
        ))}
      </section>
      <section className="section" aria-labelledby="pg-own">
        <h2 id="pg-own">Your own</h2>
        <p className="lead">A blank page to write anything on. Keep as many as you like.</p>
        {own.length > 0 && <ul className="jv-list">{own.map((x) => <li key={x.id}><button type="button" aria-disabled={off} onClick={() => { if (!late) onOwn(x.id) }}><span className="k">{nameOf(x)}</span> <span className="v">{day(x.at)}</span></button></li>)}</ul>}
        <div className="jv-go"><button type="button" className="secondary" aria-disabled={off} onClick={() => { if (!late) onBlank() }}>Start a blank page</button></div>
      </section>
      <p className="jv-under pg-kept">{failing ? NOT_KEPT : KEPT}</p>
      <div className="spacer" />
    </div>
  )
}

/** What a program will do, before the first line of it. */
export function About({ p, kept, onStart, onOut }: { p: Program; kept: KeptProgram | undefined; onStart: () => void; onOut: () => void }) {
  const d = useDerived(), go = useRef(false)
  const start = () => { if (!go.current) { go.current = true; onStart() } }
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } if (k === 'Enter') { start(); return true } })
  return (
    <div className="screen session jv-lesson pg">
      <header className="sess-head"><button type="button" className="quiet" onClick={onOut}>Programs<Hint k="Esc" /></button></header>
      <div className="item">
        <Ask on={p.id}>{p.title}</Ask>
        <p className="lead">{p.does}</p>
        <h2 className="skill pg-shows">What it prints when it’s done</h2>
        <Out text={p.prints} label="What it prints when it’s done" />
        <p className="jv-under pg-steps">{p.steps.length} steps: {p.steps.map((s) => s.title.toLowerCase()).join(', ')}.</p>
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={start}>{!kept ? 'Start' : isDone(d, p) || kept.step === p.steps.length ? 'Open it' : `Go on with ${stepSays(p, kept).replace(/ of .*/, '')}`}<Hint k="Enter" /></button></div>
    </div>
  )
}
