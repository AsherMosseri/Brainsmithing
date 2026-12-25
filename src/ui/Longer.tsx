// "A longer read": the passages a session has no room for, to pick from and
// read in any number of sittings. Each answer is kept as it's given, and the
// place on this device, so closing it part-way loses nothing.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { findPassage, makeReading, type ReadingProblem } from '../gen/reading/reading.ts'
import { proseOf, wordCount, type Form, type Size } from '../gen/reading/kit.ts'
import { studyDay } from '../engine/day.ts'
import { longerShelf, passageSlots, readingEvents, slowRead } from '../subjects/reading/catalog.ts'
import { longerOffered } from '../subjects/reading/stats.ts'
import type { Stored } from '../sync/events.ts'
import { useApp, useDerived, useNow, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Header } from './Header.tsx'
import { ReadingScreen } from './Reading.tsx'
import { Hint } from './SessHead.tsx'
import { useKeys } from './useKeys.ts'
import { useLonger } from './useWords.ts'

const SIZES: Record<Size, string> = { s: 'Short', m: 'Medium', l: 'Long', x: 'Extra long' }
const FORMS: Record<Form, string> = {
  explain: 'An explanation', history: 'History', how: 'How it works', works: 'How it works', nature: 'Nature', profile: 'A life', argument: 'An argument', letter: 'A letter', story: 'A story', pair: 'Two writers who disagree', data: 'With a table',
}
/** "About 1,900 words": to the nearest fifty. */
const length = (id: string) => `About ${(Math.round(wordCount(proseOf(findPassage(id)!)) / 50) * 50).toLocaleString('en-US')} words`

/** The order a question's choices come in, different each time it's opened. */
const freshSeed = () => Date.now()

interface Reading { id: string; left: number[]; at: number; problem: ReadingProblem; oks: boolean[]; ended?: true }

export function LongerScreen() {
  const { booted, router } = useApp()
  const { store } = booted
  const d = useDerived(), s = useSettings(), now = useNow(), today = studyDay(now), bank = useLonger()
  // Asked once, as it opens: a passage already open can be finished into the evening.
  const [open] = useState(() => longerOffered(d, now, s))
  const [st, setSt] = useState<Reading | null>(null)
  const last = useRef<Stored | null>(null)
  useEffect(() => { if (!open) router.go('home', { replace: true }) }, [open, router])
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st?.id, st?.ended])
  if (!open) return null

  const start = async (id: string) => {
    const left = passageSlots(store.derived, id, today).map((x) => x.q!)
    if (!left.length) return
    await store.record({ k: 'mk', skill: id, mark: 'started' })
    setSt({ id, left, at: 0, problem: makeReading(id, left[0], freshSeed()), oks: [] })
  }
  if (st?.ended) return <End st={st} onMore={() => setSt(null)} onHome={() => router.go('home')} />
  if (st) {
    const q = st.left[st.at], final = st.at === st.left.length - 1, page = findPassage(st.id)!
    return (
      <ReadingScreen key={st.id} passage={page} q={q} problem={st.problem} opens={st.at === 0} label="A longer read" out="Close" onOut={() => setSt(null)}
        onNext={() => setSt(final ? { ...st, ended: true } : { ...st, at: st.at + 1, problem: makeReading(st.id, st.left[st.at + 1], freshSeed()) })}
        onAnswer={async (resp, ms, { visible }) => {
          const evs = readingEvents(store.derived, st.problem, q, resp, ms, visible, final)
          if (st.at === 0 && visible && slowRead(wordCount(proseOf(page)), ms)) evs.push({ k: 'mk', skill: st.id, mark: 'setback' })
          for (const [i, ev] of evs.entries()) { const kept = await store.record(ev); if (i === 0) last.current = kept }
          const ok = resp === st.problem.answer.text, wrong = st.problem.answer.options.find((o) => o.text === resp)
          setSt((x) => x && { ...x, oks: [...x.oks, ok] })
          return { ok, slip: ok ? undefined : wrong?.why }
        }}
        onRight={async () => { if (last.current) await store.record({ k: 'fx', ref: last.current.id, fix: 'right' }); setSt((x) => x && { ...x, oks: [...x.oks.slice(0, -1), true] }) }}
        onReport={async () => { if (last.current) await store.record({ k: 'fx', ref: last.current.id, fix: 'report' }) }} />
    )
  }
  const shelf = bank === 'here' ? longerShelf(d, today) : null
  const row = (id: string, note?: string) => (
    <li key={id}><button type="button" onClick={() => void start(id)}><span className="k">{findPassage(id)!.title}<small>{FORMS[findPassage(id)!.form]}. {note ?? `${length(id)}.`}</small></span></button></li>
  )
  return (
    <div className="screen">
      <Header at="read" />
      <h1 className="page-title" tabIndex={-1}>A longer read</h1>
      <p className="lead">Pick anything. There’s no clock, and you can close one part-way and come back to it.</p>
      {bank === 'failed' ? <p className="prose">The passages didn’t load. Check the connection, then open this page again.</p>
        : !shelf ? <p className="lead" aria-busy="true">Opening the list.</p>
        : (
          <>
            {shelf.going.length > 0 && <section className="section"><h2>Go on with</h2><ul className="words shelf">{shelf.going.map((id) => { const n = passageSlots(d, id, today).length; return row(id, `${n} ${n === 1 ? 'question' : 'questions'} left.`) })}</ul></section>}
            {shelf.shelves.map(({ size, ids }) => ids.length > 0 && <section key={size} className="section"><h2>{SIZES[size]}</h2><ul className="words shelf">{ids.map((id) => row(id))}</ul></section>)}
            {shelf.read.length > 0 && (
              <section className="section">
                <h2>Read already</h2>
                <ul className="rows">{shelf.read.map((id) => <li key={id}><span className="k">{findPassage(id)!.title}</span></li>)}</ul>
              </section>
            )}
          </>
        )}
      <div className="spacer" />
    </div>
  )
}

function End({ st, onMore, onHome }: { st: Reading; onMore: () => void; onHome: () => void }) {
  const s = useSettings(), heading = useRef<HTMLHeadingElement>(null), right = st.oks.filter(Boolean).length
  useEffect(() => { arrive(heading.current) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => { if (a.do === 'check' || a.do === 'pause') onHome() })
  return (
    <div className="screen session">
      <div className="item">
        <h1 ref={heading} tabIndex={-1} className="page-title">That’s the end of “{findPassage(st.id)!.title}”.</h1>
        <p className="prose">{right} of {st.oks.length} right. It’s saved, and it won’t come up again until you’ve read the others.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button>
        <button type="button" className="quiet" onClick={onMore}>Another one</button>
      </div>
    </div>
  )
}
