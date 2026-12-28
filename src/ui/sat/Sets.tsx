// "Mixed sets", opened from the SAT page: ten questions of one half of the
// test, mixed. Its questions are fetched once a set is opened. docs/sat.md.

import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { gamesOffered } from '../../games/catalog.ts'
import { HALVES, TEN, type Half, type Question } from '../../gen/sat/sets/kit.ts'
import { loadHalf } from '../../gen/sat/sets/index.ts'
import { begin, drop, elsewhere, eventsOf, finish, hold, load, owe, owed, pickSet, questionsOf, showTime, stepOf, type Sat } from '../../subjects/sat/sets.ts'
import { likelyInput, useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { wayTo } from '../lessons/next.ts'
import { Unkept } from '../lessons/Question.tsx'
import { steps } from '../lessons/steps.ts'
import { storage, useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { useDropsSecond } from '../sayit/drops.ts'
import { keepingPaused } from '../session.ts'
import { Hint } from '../SessHead.tsx'
import { End } from './End.tsx'
import { Sitting } from './One.tsx'
import { NAMES, NOTE, WHAT } from './words.ts'
import '../lessons/lessons.css'
import '../plain/plain.css'
import './sets.css'

type Open = { k: 'page' } | { k: 'sit' | 'end'; s: Sat; questions: readonly Question[]; /** Just answered, so its answers' places in the log are known. */ fresh?: boolean }
/** Whose answers this page has begun to put in the log. What another visit left undone is gone on with, and what's under way isn't. */
const begun = new Set<string>()
const OLD = 'This version of the app can’t open that one any more.', FAILED = 'It didn’t load. Check the connection, then try again. After the first time, it works without one.'

export default function Sets() {
  const { router, booted: { store } } = useApp(), [open, setOpen] = useState<Open>({ k: 'page' }), [said, setSaid] = useState(''), [busy, setBusy] = useState(false)
  const [inLog, setInLog] = useState(true), [here, setHere] = useState(true), [log] = useState(() => steps(setInLog)), late = useLate()
  /** Where each answer is in the log, for a report. */
  const ids = useRef<string[]>([]), live = useRef(true)
  useLayoutEffect(() => { live.current = true; return () => { live.current = false } }, [])
  const at = open.k === 'sit' ? `${open.s.at}` : open.k
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [at])
  const page = () => { setSaid(''); setOpen({ k: 'page' }) }
  /** A half's questions, then what was asked for. Pressed twice, it's once. */
  const withHalf = (half: Half, then: (shelf: Awaited<ReturnType<typeof loadHalf>>) => void) => {
    if (busy) return
    setBusy(true); setSaid('')
    // The last set's answers are in the log first, since they say how hard the next one is.
    Promise.all([loadHalf(half), log.tried()]).then(([shelf]) => { if (live.current) { setBusy(false); then(shelf) } }, () => { if (live.current) { setBusy(false); setSaid(FAILED) } })
  }
  /** Puts a set's answers in the log, from this one on, and keeps count: the app may be closed before they're all in. */
  const write = (s: Sat, questions: readonly Question[], from: number) => {
    begun.add(s.name); owe(storage(), s, from)
    const all = eventsOf(s, questions, likelyInput())
    log.add(...all.slice(from).map((ev, k) => async () => { const i = from + k, { id } = await store.record(ev); if (i < TEN) ids.current[i] = id; owe(storage(), s, i + 1 < all.length ? i + 1 : null) }))
  }
  useEffect(() => {
    for (const { s, from } of owed(storage())) if (!begun.has(s.name)) {
      begun.add(s.name)
      loadHalf(s.half).then((shelf) => { const questions = questionsOf(s, shelf); if (questions) write(s, questions, from); else owe(storage(), s, null) }, () => { begun.delete(s.name) })
    }
  }, []) // oxlint-disable-line react/exhaustive-deps -- once, as the page opens
  /** `quiet`: nothing was changed, so a set that was begun since in another window stays. */
  const keep = (s: Sat, quiet: boolean) => { const there = elsewhere(storage(), s); if (there !== 'done' && !(quiet && there === 'other')) setHere(hold(storage(), s)) }
  const start = (half: Half) => withHalf(half, (shelf) => {
    const kept = load(storage()), before = [...kept.going[half]?.asks ?? [], ...kept.last[half]?.asks ?? []]
    const name = `${store.writer}:${Date.now()}`, step = stepOf(store.derived, half), questions = pickSet(shelf, half, step, name, store.derived, before), s = begin(half, step, name, questions, kept.clock)
    setHere(hold(storage(), s)); setOpen({ k: 'sit', s, questions })
  })
  const back = (half: Half, k: 'going' | 'last') => withHalf(half, (shelf) => {
    const kept = load(storage()), s = kept[k][half], questions = s && questionsOf(s, shelf)
    if (!s || !questions) { drop(storage(), k, half); setSaid(OLD); return }
    setOpen({ k: k === 'going' ? 'sit' : 'end', s: k === 'going' ? { ...s, clock: kept.clock } : s, questions })
  })
  const see = (s: Sat, questions: readonly Question[]) => {
    // Finished in another window already: it's in the log from there.
    if (elsewhere(storage(), s) === 'done') { setOpen({ k: 'end', s, questions }); return }
    // Off the device's going ones first: a reload from here on can't answer it twice.
    setHere(finish(storage(), s)); ids.current = []
    write(s, questions, 0)
    setOpen({ k: 'end', s, questions, fresh: true })
  }
  const report = (i: number) => log.add(async () => { const ref = ids.current[i]; if (ref) await keepingPaused(store, () => store.record({ k: 'fx', ref, fix: 'report' })) })
  const unkept = !inLog || !here
  if (open.k === 'sit') {
    const { s, questions } = open
    return <Sitting key={s.name} s={s} questions={questions} unkept={unkept} onChange={(to) => { keep(to, false); setOpen({ k: 'sit', s: to, questions }) }} onHold={(to) => keep(to, true)} onStop={page} onSee={(done) => see(done, questions)} />
  }
  if (open.k === 'end') return <End s={open.s} questions={open.questions} late={late} unkept={unkept} onLesson={(id) => router.go(wayTo({ screen: 'sat', id }, store.derived, new Date()))} onReport={open.fresh ? report : null} onMore={() => start(open.s.half)} onPage={page} />
  return <Page late={late} said={said} busy={busy} unkept={unkept} onStart={start} onBack={back} onOut={() => router.go('sat')} />
}
/** Left open into the evening, it starts nothing new, as Lessons does. One that's going can be finished. */
const useLate = (): boolean => { const d = useDerived(), s = useSettings(), now = useNow(); return !gamesOffered(d, now, s) }

export function Page({ late, said, busy, unkept, onStart, onBack, onOut }: { late: boolean; said: string; busy: boolean; unkept: boolean; onStart: (h: Half) => void; onBack: (h: Half, k: 'going' | 'last') => void; onOut: () => void }) {
  const [kept, setKept] = useState(() => load(storage())), [was, setWas] = useState(said)
  /** The half that's asked about: ten new ones would drop the answers in the one that's going. */
  const [sure, setSure] = useState<Half | null>(null), ask = useRef<HTMLParagraphElement>(null), others = useRef<Partial<Record<Half, HTMLButtonElement | null>>>({})
  useEffect(() => { if (sure) ask.current?.focus() }, [sure])
  const leave = () => { const h = sure; flushSync(() => setSure(null)); if (h) others.current[h]?.focus() }
  // One that couldn't be opened is gone from here too.
  if (was !== said) { setWas(said); setKept(load(storage())) }
  useDropsSecond('page')
  useKeys((k) => { if (k === 'Escape') { if (sure) leave(); else onOut(); return true } })
  return (
    <div className="screen jv-page st" aria-busy={busy || undefined}>
      <div className="sess-head"><button type="button" className="quiet" onClick={onOut}>SAT<Hint k="Esc" /></button></div>
      <Ask on="sets">Mixed sets</Ask>
      <p className="lead">Ten questions, mixed the way the test mixes them. Working out what each one wants is part of it.</p>
      <p className="jv-under jv-note">{late ? 'It’s late enough that no new one starts today.' : 'Answer in any order. Nothing is marked right or wrong until you say you’re done.'}</p>
      <Unkept on={unkept} />
      <p role="status" className={said ? 'note st-said' : 'visually-hidden'}>{said}</p>
      {HALVES.map((h) => {
        const going = kept.going[h], last = kept.last[h], done = going ? going.given.filter((g) => g.trim()).length : 0
        return (
          <section key={h} className="section" aria-labelledby={`st-${h}`}>
            <h2 id={`st-${h}`}>{NAMES[h]}</h2>
            <p className="lead">{going ? `You left one part-way, with ${done} of ten answered.` : WHAT[h]}</p>
            <div className="hint-row st-go">
              {going ? <button type="button" className="secondary" aria-describedby={`st-${h}`} onClick={() => onBack(h, 'going')}>Go on with it</button> : <button type="button" className="secondary" aria-describedby={`st-${h}`} disabled={late} onClick={() => onStart(h)}>Start a set</button>}
              {going && !late && sure !== h && <button ref={(el) => { others.current[h] = el }} type="button" className="linkish" aria-describedby={`st-${h}`} onClick={() => { if (done) setSure(h); else onStart(h) }}>Ten new ones instead</button>}
              {last && <button type="button" className="linkish" aria-describedby={`st-${h}`} onClick={() => onBack(h, 'last')}>See the last one</button>}
            </div>
            {going && !late && sure === h && <Instead done={done} at={ask} onStart={() => onStart(h)} onKeep={leave} />}
          </section>
        )
      })}
      <section className="section" aria-labelledby="st-time">
        <h2 id="st-time">The time</h2>
        <button type="button" className="st-later" aria-pressed={kept.clock} aria-describedby="st-time-what" onClick={() => { showTime(storage(), !kept.clock); setKept({ ...kept, clock: !kept.clock }) }}>Show the time</button>
        <p id="st-time-what" className="jv-under">It counts up. Nothing runs out.</p>
      </section>
      <p className="jv-under st-note">{NOTE}</p>
      <div className="spacer" />
    </div>
  )
}

/** Asked once, before answers are dropped. */
export function Instead({ done, at, onStart, onKeep }: { done: number; at: Ref<HTMLParagraphElement>; onStart: () => void; onKeep: () => void }) {
  return (
    <div className="sure" role="group" aria-label="Start ten new ones?">
      <p ref={at} tabIndex={-1}><b>Start ten new ones?</b> The set you left goes for good, with the {done === 1 ? 'answer' : `${done} answers`} in it.</p>
      <div className="fb-actions">
        <button type="button" className="secondary" onClick={onStart}>Start new ones</button>
        <button type="button" className="quiet" onClick={onKeep}>Keep it</button>
      </div>
    </div>
  )
}
