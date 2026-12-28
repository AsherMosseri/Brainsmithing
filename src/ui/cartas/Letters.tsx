// "Write back", opened from the Spanish page: twelve emails and messages to
// answer. The answers are kept on this device (sync/cartas.ts). This file and
// everything only it needs is fetched when the page first opens. docs/cartas.md.

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { studyDay } from '../../engine/day.ts'
import { gamesOffered } from '../../games/catalog.ts'
import { LEVELS as ORDER, type Letter, type Level } from '../../gen/cartas/kit.ts'
import { LETTERS } from '../../gen/cartas/letters.ts'
import { begun, blankCarta, comesBack, lastDone, nextLetter, ratedEvent, type Rate } from '../../subjects/cartas/catalog.ts'
import { CartaStore, type KeptCarta } from '../../sync/cartas.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { useDropsSecond } from '../sayit/drops.ts'
import { Hint } from '../SessHead.tsx'
import { LetterView, LookView, ModelView, WriteView } from './Answer.tsx'
import { BY, JUDGE, KEPT, LATE, LETTERS_NAME, LEVELS, NOT_KEPT } from './words.ts'
import '../lessons/lessons.css'
import '../spanish/spanish.css'
import './cartas.css'

/** Opened once, the first time the page is. Where it won't open, everything works and lasts until the app is closed. */
let opening: Promise<CartaStore> | null = null
const openStore = () => (opening ??= CartaStore.open(undefined, undefined, 'brainsmithing-cartas').catch(() => CartaStore.memory()))

export default function Letters() {
  const [store, setStore] = useState<CartaStore | null>(null)
  useEffect(() => { let live = true; void openStore().then((s) => { if (live) setStore(s) }); return () => { live = false } }, [])
  return store ? <Shop store={store} /> : <div className="screen" aria-busy="true" />
}

type At = { k: 'page' } | { k: 'letter' | 'answer'; id: string } | { k: 'end'; rate: Rate }
export function Shop({ store: kept }: { store: CartaStore }) {
  const { router, booted: { store: log } } = useApp(), all = useSyncExternalStore(kept.subscribe, kept.read, kept.read), [at, setAt] = useState<At>({ k: 'page' })
  const letter = at.k === 'letter' || at.k === 'answer' ? LETTERS.find((l) => l.id === at.id) : undefined, x = letter && all.get(letter.id), today = studyDay(useNow()), stage = at.k === 'answer' ? x?.stage ?? 'write' : ''
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at.k, stage])
  // Another tab may have gone on with it, and a phone may have closed the database under the app.
  useEffect(() => {
    const back = () => { if (document.visibilityState === 'visible') void kept.back() }
    back()
    document.addEventListener('visibilitychange', back)
    window.addEventListener('focus', back)
    const again = setInterval(() => { if (kept.failing) void kept.back() }, 5000)
    return () => { clearInterval(again); document.removeEventListener('visibilitychange', back); window.removeEventListener('focus', back) }
  }, [kept])
  const page = () => setAt({ k: 'page' }), show = (l: Letter) => setAt({ k: 'letter', id: l.id })
  if (letter) {
    const { id } = letter
    /** From what's kept now, and not from what was drawn: a tick and a letter can come close together. */
    const change = (to: Partial<KeptCarta>) => { kept.keep({ ...kept.all.get(id) ?? blankCarta(id), ...to, id }) }
    /** An answer with nothing in it isn't worth a place on the device. */
    const leave = () => { if (kept.all.get(id)?.text.trim() === '') void kept.remove(id).catch(() => undefined); setAt({ k: 'letter', id }) }
    /** At once, from the tap itself: a phone opens its keyboard only straight after one. */
    const write = () => flushSync(() => change({ stage: 'write', done: false }))
    const shared = { letter, unkept: kept.failing, text: x?.text ?? '', onOut: leave }
    /** One that was missed is there to be written again, and not beside the model. */
    const again = comesBack(log.derived, id, today)
    if (at.k === 'letter') return <LetterView key={id} {...shared} kept={x} again={again} onOut={page} onWrite={() => flushSync(() => { if (x?.done) change(again ? { stage: 'write', done: false, ticks: [] } : { stage: 'model' }); setAt({ k: 'answer', id }) })} onClear={() => kept.remove(id).then(() => true, () => false)} />
    if (stage === 'look') return <LookView {...shared} ticks={x!.ticks} onTick={(i, on) => { const was = kept.all.get(id)?.ticks ?? []; change({ ticks: on ? [...was.filter((n) => n !== i), i] : was.filter((n) => n !== i) }) }} onBack={write} onNext={() => change({ stage: 'model' })} />
    if (stage === 'model') {
      return (
        <ModelView {...shared} onBack={write} onRate={(rate) => {
          change({ done: true })
          // It's been answered, whether or not the log could take it.
          void log.record(ratedEvent(log.derived, id, rate)).catch(() => undefined)
          setAt({ k: 'end', rate })
        }} />
      )
    }
    return <WriteView {...shared} onType={(text) => change({ text })} onNext={() => change({ stage: 'look' })} />
  }
  if (at.k === 'end') return <End missed={at.rate === 'missed'} onPage={page} onHome={() => router.go('home')} />
  return <Page all={all} failing={kept.failing} onOpen={show} onOut={() => router.go('spanish')} />
}

/** Left open into the evening, it says so, as Lessons does. */
const useLate = (): boolean => { const d = useDerived(), s = useSettings(), now = useNow(); return d.lastEnd !== null && !gamesOffered(d, now, s) }
/** The levels opened by hand, until the app is closed. */
const folds = new Map<Level, boolean>()
const NEXT = { begun: 'Go on with', back: 'Once more', new: 'Next' } as const

export function Page({ all, failing, onOpen, onOut }: { all: ReadonlyMap<string, KeptCarta>; failing: boolean; onOpen: (l: Letter) => void; onOut: () => void }) {
  const d = useDerived(), late = useLate(), off = late || undefined, up = nextLetter(d, LETTERS, all, studyDay(useNow()))
  useDropsSecond('page')
  useKeys((k) => { if (k === 'Escape') { onOut(); return true } })
  const how = (l: Letter) => (begun(all.get(l.id)) ? 'begun' : lastDone(d, l.id) !== undefined ? 'answered' : '')
  return (
    <div className="screen jv-page ct">
      <div className="sess-head"><button type="button" className="quiet" onClick={onOut}>Spanish<Hint k="Esc" /></button></div>
      <Ask on="letters">{LETTERS_NAME}</Ask>
      <p className="lead" role="status">{late ? LATE : 'Someone wrote to you in Spanish. Answer in your own words.'}</p>
      <p className="jv-under jv-note">{JUDGE}</p>
      <p className="jv-under">{failing ? NOT_KEPT : KEPT}</p>
      {up && (
        <section className="section" aria-labelledby="ct-next">
          <h2 id="ct-next">{NEXT[up.why]}</h2>
          <p className="jv-up">{up.letter.title}</p>
          <p className="lead">{BY[up.letter.by]}.</p>
          <div className="jv-go"><button type="button" className="primary" aria-disabled={off} onClick={() => { if (!late) onOpen(up.letter) }}>Open it</button></div>
        </section>
      )}
      <section className="section jv-units" aria-labelledby="ct-all">
        <h2 id="ct-all">{up ? 'Or pick your own' : 'All of them'}</h2>
        {ORDER.map((n) => (
          <details key={n} className="jv-unit" open={folds.get(n) ?? up?.letter.level === n} onToggle={(e) => folds.set(n, e.currentTarget.open)}>
            <summary><h3>{LEVELS[n]}</h3></summary>
            <ul className="jv-list al-list">
              {LETTERS.filter((l) => l.level === n).map((l) => { const says = how(l); return <li key={l.id}><button type="button" aria-disabled={off} onClick={() => { if (!late) onOpen(l) }}><span className="k">{l.title}<small>{BY[l.by]}</small></span>{says && <> <span className="v">{says}</span></>}</button></li> })}
            </ul>
          </details>
        ))}
      </section>
      <div className="spacer" />
    </div>
  )
}

export function End({ missed, onPage, onHome }: { missed: boolean; onPage: () => void; onHome: () => void }) {
  useDropsSecond('end')
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { onHome(); return true } })
  return (
    <div className="screen session jv-lesson ct">
      <div className="item">
        <Ask on="end">That one’s answered.</Ask>
        <p className="lead">{missed ? 'It comes back another day.' : 'Your answer is there if you want to read it again.'}</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button>
        <button type="button" className="secondary" onClick={onPage}>All the letters</button>
      </div>
    </div>
  )
}
