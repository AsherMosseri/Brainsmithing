// "Go over a few", opened from Today: a few due questions from finished lessons,
// one subject after another. The questions, their help and what they leave in the
// log are each subject's own (page.ts), and only the subjects in this sitting are
// fetched. Which ones, and in what order, is subjects/lessons/over.ts's.

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { studyDay } from '../../engine/day.ts'
import type { Skilled } from '../../subjects/lessons/catalog.ts'
import { begin, change, comesBack, FEW, isLast, isOver, missed, next, onlyKnown, pageNow, pickFew, sitNow, without, type Chosen, type Mixed, type Sits } from '../../subjects/lessons/over.ts'
import { useApp, useDerived, useNow } from '../ctx.tsx'
import { Paragraphs } from '../Paragraphs.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { HEARD, useAskable } from './askable.ts'
import { Failed } from './Door.tsx'
import { keepAnswer } from './keep.ts'
import { fetchPages, type Pages } from './load.ts'
import { hasLesson, lessonsOpen, wayTo, type LessonPage } from './next.ts'
import type { Borrowed } from './page.ts'
import { steps } from './steps.ts'
import './lessons.css'

const TITLE = 'Go over a few'
type Name = LessonPage['screen']

/** Picks the questions as it opens, then fetches the subjects they need. */
export default function Over() {
  const { router, booted: { store } } = useApp(), askable = useAskable()
  const [name] = useState(() => `${store.writer}:${Date.now()}`)
  const [few] = useState(() => pickFew(store.derived, studyDay(new Date()), askable, name, FEW, hasLesson))
  const [pages, setPages] = useState<Pages | null>(null)
  useEffect(() => {
    if (!few.length) { router.go('home', { replace: true }); return }
    let live = true
    void fetchPages(few.map((x) => x.page)).then((got) => { if (live) setPages(got) })
    return () => { live = false }
  }, [few, router])
  if (!pages) return <div className="screen session" aria-busy="true" />
  if (!few.some((x) => pages[x.page])) return <Failed name="The questions" />
  return <Few few={onlyKnown(few, (page, id) => !!pages[page]?.skillOf(id))} pages={pages} name={name} />
}

/** The sitting, with its subjects here. With nothing to ask, it's back to Today. */
export function Few({ few, pages, name }: { few: readonly Chosen<Name>[]; pages: Pages; name: string }) {
  const { router, booted: { store } } = useApp()
  const [sits] = useState<Sits<Name>>(() => Object.fromEntries(few.map(({ page }) => [page, pages[page]!.sit])))
  const [m, setM] = useState<Mixed<Name>>(() => begin(few, sits, name))
  /** The lesson a missed question is from, open over it. */
  const [look, setLook] = useState(false)
  const [inLog, setInLog] = useState(true), [log] = useState(() => steps(setInLog))
  /** The last turn that was gone on from: a second tap on Next is the same one. */
  const gone = useRef(-1)
  const home = () => router.go('home')
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [look, m.at])

  /** Keeps the answer on screen, once. What comes after it, or null when it's been kept already. */
  const keep = (): Mixed<Name> | null => {
    if (gone.current >= m.at) return null
    gone.current = m.at
    const to = next(m, sits, store.derived, studyDay(new Date()))
    keepAnswer(log, store, to)
    return to.m
  }
  const go = () => { const to = keep(); if (to) setM(to) }
  // Left by Stop, by Back or any other way: an answer that's in is kept, and the rest is still due.
  const leave = useRef(() => {})
  useLayoutEffect(() => { leave.current = () => { if (!isOver(m) && sitNow(m).now.done) keep() } })
  useEffect(() => () => leave.current(), [])

  const over = isOver(m), none = over && m.at === 0
  // Nothing could be heard and there was nothing else, or this version of the app has none of the lessons.
  useEffect(() => { if (none) router.go('home', { replace: true }) }, [none, router])
  if (none) return null
  if (over) {
    const again = missed(m).map(({ page, skill }): Missed => ({ screen: page, from: pages[page]!.name, id: skill, title: pages[page]!.skillOf(skill)!.title }))
    return <End missed={again} unkept={!inLog} onHome={home} onLesson={(x) => router.go(wayTo(x, store.derived, new Date()))} />
  }
  const page = pageNow(m), s = sitNow(m), x = pages[page]!, { Question } = x
  if (look) return <Look x={x} skill={x.skillOf(s.asks[s.at].skill)!} onBack={() => setLook(false)} />
  return (
    <Question key={`${m.at} ${page}`} s={s} title={TITLE} again={false} unkept={!inLog} onChange={(to) => setM(change(m, to))} onStop={home} onNext={go}
      among={{ from: x.name, place: [m.at + 1, m.order.length], last: isLast(m, sits), back: comesBack(m, sits), onLesson: () => setLook(true), onSkip: () => setM(without(m, HEARD)) }} />
  )
}

export interface Missed { screen: Name; from: string; id: string; title: string }
/** A lesson's idea and example, to read and come back from. */
export function Look({ x, skill, onBack }: { x: Pick<Borrowed, 'name' | 'idea' | 'Example'>; skill: Skilled; onBack: () => void }) {
  const { Example } = x
  useKeys((k) => { if (k === 'Escape' || k === 'Enter') { onBack(); return true } })
  return (
    <div className="screen session jv-lesson">
      <div className="item">
        <p className="skill">{x.name}</p>
        <Ask on={skill.id}>{skill.title}</Ask>
        <Paragraphs text={skill.idea} as={x.idea} />
        <Example skill={skill} />
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onBack}>Back to the question<Hint k="Enter" /></button></div>
    </div>
  )
}

/** The end: which lessons to open, if they want to, and the way out. No score. In the evening the lessons are closed, so none is offered. */
export function End({ missed, unkept, onLesson, onHome }: { missed: readonly Missed[]; unkept: boolean; onLesson: (x: Missed) => void; onHome: () => void }) {
  const d = useDerived(), list = lessonsOpen(d, useNow()) ? missed : []
  useKeys((k) => { if (k === 'Escape' || k === 'Enter') { onHome(); return true } })
  return (
    // The second half of a double tap on Finish can land here, and isn't meant for anything on this page.
    <div className="screen session jv-lesson" onClickCapture={(e) => { if (e.detail > 1) e.stopPropagation() }}>
      <div className="item">
        <Ask on="end">That’s a few gone over.</Ask>
        <p className="lead">{list.length ? 'These come back another day. Open one if you like.' : 'They come back another day.'}</p>
        {unkept && <p role="status" className="note">This device isn’t saving right now, so some of this may not be kept.</p>}
        {list.length > 0 && (
          <ul className="jv-list jv-subjects">
            {list.map((x) => <li key={x.id}><button type="button" className="jv-subject" aria-describedby={`ov-${x.id}`} onClick={() => onLesson(x)}>{x.title}</button><p id={`ov-${x.id}`}>{x.from}</p></li>)}
          </ul>
        )}
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onHome}>Back to today<Hint k="Enter" /></button></div>
    </div>
  )
}
