// "Write something": any task, of any length, whenever there's a wish to. One new
// piece a day, here and in sessions together; one already begun can always be
// gone on with.

import { useEffect, useLayoutEffect, useState } from 'react'
import { studyDay } from '../engine/day.ts'
import { wordCount, wordsAsked } from '../gen/writing/kit.ts'
import { findTask } from '../gen/writing/writing.ts'
import { KIND_TITLES, SIZE_TITLES, taskShelf, wroteToday } from '../subjects/writing/catalog.ts'
import { beganEvents, finishedEvent } from '../subjects/writing/finish.ts'
import { writeOffered } from '../subjects/writing/stats.ts'
import { useApp, useDerived, useDrafts, useNow, useSettings } from './ctx.tsx'
import { arrive } from './focus.ts'
import { Header } from './Header.tsx'
import { Hint } from './SessHead.tsx'
import { useKeys } from './useKeys.ts'
import { useAllWriting } from './useWords.ts'
import { WritePiece } from './Write.tsx'

type State = { at: 'list' } | { at: 'task'; id: string } | { at: 'end'; title: string; words: number }

export function WriteScreen() {
  const { booted, router } = useApp()
  const { store } = booted, { pieces } = store
  const d = useDerived(), s = useSettings(), now = useNow(), today = studyDay(now), bank = useAllWriting(), drafts = useDrafts()
  // Asked once, as it opens: a piece already open can be finished into the evening.
  const [open] = useState(() => writeOffered(d, now, s))
  const [st, setSt] = useState<State>({ at: 'list' })
  useEffect(() => { if (!open || !pieces) router.go('home', { replace: true }) }, [open, pieces, router])
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [st])
  useEffect(() => { if (st.at === 'list') arrive(document.querySelector<HTMLElement>('main h1')) }, [st])
  if (!open || !pieces) return null

  if (st.at === 'end') return <End title={st.title} words={st.words} onHome={() => router.go('home')} onList={() => router.go('mine')} />
  if (st.at === 'task') {
    const task = findTask(st.id)!
    return (
      <WritePiece key={task.id} task={task} store={pieces} writer={store.writer} out="Close" onOut={() => setSt({ at: 'list' })}
        onBegan={() => { for (const ev of beganEvents(store.derived, task.id)) void store.record(ev) }}
        onDone={async (piece) => { await store.record(finishedEvent(store.derived, task.id, piece)); setSt({ at: 'end', title: task.title, words: piece.words }) }} />
    )
  }
  const going = bank === 'here' ? [...drafts.values()].filter((x) => findTask(x.task)).sort((a, b) => b.at - a.at) : [], full = wroteToday(d, today)
  const shelf = bank === 'here' && !full ? taskShelf(d, today, going.map((x) => x.task)) : null
  const row = (id: string, note?: string) => {
    const t = findTask(id)!
    return <li key={id}><button type="button" onClick={() => setSt({ at: 'task', id })}><span className="k">{t.title}<small>{note ?? `${KIND_TITLES[t.kind]}. ${wordsAsked(t.words)}.`}</small></span></button></li>
  }
  return (
    <div className="screen">
      <Header at="write" />
      <h1 className="page-title" tabIndex={-1}>Write something</h1>
      <p className="lead">Pick anything. There’s no clock and no grade, and you can close a piece part-way and come back to it.</p>
      {bank === 'failed' ? <p className="prose">The tasks didn’t load. Check the connection, then open this page again.</p>
        : bank !== 'here' ? <p className="lead" aria-busy="true">Opening the list.</p>
        : (
          <>
            {going.length > 0 && <section className="section"><h2>Go on with</h2><ul className="words shelf">{going.map((x) => { const n = wordCount(x.text); return row(x.task, `${n} ${n === 1 ? 'word' : 'words'} so far, on this device.`) })}</ul></section>}
            {full && <p className="prose">You’ve finished a piece today, and one a day is plenty. New ones open again tomorrow.</p>}
            {shelf?.suggested && <section className="section"><h2>A good next one</h2><ul className="words shelf">{row(shelf.suggested)}</ul></section>}
            {shelf?.shelves.map(({ size, ids }) => { const rest = ids.filter((id) => id !== shelf.suggested); return rest.length > 0 && <section key={size} className="section"><h2>{SIZE_TITLES[size]}</h2><ul className="words shelf">{rest.map((id) => row(id))}</ul></section> })}
          </>
        )}
      <div className="hint-row"><button type="button" className="linkish" onClick={() => router.go('mine')}>My writing</button></div>
      <div className="spacer" />
    </div>
  )
}

function End({ title, words, onHome, onList }: { title: string; words: number; onHome: () => void; onList: () => void }) {
  const s = useSettings()
  useEffect(() => { arrive(document.querySelector<HTMLElement>('main h1')) }, [])
  useKeys({ single: s.shortcuts, input: null }, (a) => { if (a.do === 'check' || a.do === 'pause') onHome() })
  return (
    <div className="screen session">
      <div className="item">
        <h1 tabIndex={-1} className="page-title">That’s written, and it’s kept.</h1>
        <p className="prose">“{title}” is {words} {words === 1 ? 'word' : 'words'} long. It’s in My writing, where you can read it again, copy it or delete it.</p>
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button>
        <button type="button" className="quiet" onClick={onList}>My writing</button>
      </div>
    </div>
  )
}
