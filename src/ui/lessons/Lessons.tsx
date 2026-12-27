// A lesson page: what's next, practice, and every skill with where it stands,
// then a lesson, its questions, and how it went. Java, Spanish and the others hand it their
// own skills, example and question.

import { useLayoutEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import type { Screen } from '../../app/router.ts'
import { studyDay } from '../../engine/day.ts'
import { CHECKS, clean, standing, type Catalog, type Skilled, type Standing } from '../../subjects/lessons/catalog.ts'
import { askedCount, cleanCount, slotOf, type Sitting, type Sittings } from '../../subjects/lessons/sitting.ts'
import { useApp, useDerived, useNow } from '../ctx.tsx'
import { storage, useKeys } from '../play/keys.ts'
import { Ask, Head } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { Unkept, type QuestionProps } from './Question.tsx'
import { keepingPaused } from '../session.ts'
import { takeOn } from './next.ts'
import { steps } from './steps.ts'
import './lessons.css'
import { Paragraphs } from '../Paragraphs.tsx'

/** Everything about a page that's its own. */
export interface Lessons<K extends string, S extends Skilled, P, A> {
  screen: Screen
  /** "Java": the page's name, and what "Back to" goes back to. */
  name: string
  /** What the page is, in two sentences. */
  lead: string
  /** A line in small print under that. */
  note?: string
  units: readonly { title: string; skills: readonly S[] }[]
  sitting: number
  skillOf: (id: string) => S | undefined
  cat: Catalog<K, S, P>
  sit: Sittings<K, S, P, A>
  Question: ComponentType<QuestionProps<K, A>>
  /** A paragraph of the idea, with its code or its Spanish set apart. */
  idea: (text: string) => ReactNode
  Example: ComponentType<{ skill: S }>
  /** What "I know this" asks, where its questions aren't all typed. */
  checks?: string
  /** More to show under Practice. */
  Extra?: ComponentType
}

type Open<K extends string, A> = { k: 'page' } | { k: 'skill'; id: string } | { k: 'sit'; s: Sitting<K, A>; again: boolean } | { k: 'end'; s: Sitting<K, A> }
/** A lesson not started says nothing: a column of "not started" down the page is what it felt like to be behind. */
const SAYS: Record<Standing, string> = { new: '', learning: 'learning', known: 'known' }
/** The units folded or unfolded by hand on each page, until the app is closed. */
const folds = new Map<string, boolean>()
const some = (n: number, of: number) => (n === of ? `All ${of}` : `${n} of ${of}`)

export function LessonsPage<K extends string, S extends Skilled, P, A>({ on: x }: { on: Lessons<K, S, P, A> }) {
  const { router, booted: { store } } = useApp()
  const [open, setOpen] = useState<Open<K, A>>({ k: 'page' })
  // Two places to keep things: the log, and this device's half-done sittings.
  const [inLog, setInLog] = useState(true), [here, setHere] = useState(true)
  const [log] = useState(() => steps(setInLog))
  /** The question last gone on from: a second tap on Finish, before the end is up, is the same one. */
  const gone = useRef('')
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [open.k])
  const { sit, skillOf } = x
  type Mine = Sitting<K, A>
  const page = () => setOpen({ k: 'page' })
  const today = () => studyDay(new Date()), name = () => `${store.writer}:${Date.now()}`
  const hold = (s: Mine) => setHere(sit.keep(storage(), s))
  const change = (s: Mine) => { hold(s); setOpen({ k: 'sit', s, again: open.k === 'sit' && open.again }) }
  const begin = (s: Mine) => { hold(s); setOpen({ k: 'sit', s, again: false }) }

  const lesson = (id: string) => {
    const half = sit.resume(storage(), id)
    if (half) { setOpen({ k: 'sit', s: half, again: true }); return }
    if (standing(store.derived, id) === 'new') log.add(() => store.record({ k: 'mk', skill: id, mark: 'started' }))
    begin(sit.startLesson(id, name()))
  }
  const known = (id: string) => {
    const half = sit.resume(storage(), 'check')
    if (half?.skill === id) setOpen({ k: 'sit', s: half, again: true }); else begin(sit.startCheck(id, name()))
  }
  const practice = () => {
    const half = sit.resume(storage(), 'practice'), s = half ?? sit.startPractice(store.derived, today(), name())
    if (s) { if (half) setOpen({ k: 'sit', s, again: true }); else begin(s) }
  }
  // Opened by "Go on with" on Today: straight to what this page's own first button would open.
  useLayoutEffect(() => {
    const to = takeOn(x.screen)
    if (!to) return
    const up = x.cat.nextLesson(store.derived)
    if (to === 'practice' || !up) practice()
    else if (sit.halfDone(storage()).includes(up.id)) lesson(up.id)
    else setOpen({ k: 'skill', id: up.id })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const go = (s: Mine) => {
    const at = `${s.name} ${s.at}`
    if (gone.current === at) return
    gone.current = at
    const to = sit.next(s, store.derived, today()), { fix, events } = to
    hold(to.s)
    let ref = ''
    // The mark, if there is one, is on the first of them, the answer.
    log.add(...events.map((ev, i) => async () => { const { id } = await store.record(ev); if (i === 0) ref = id }), ...(fix ? [() => keepingPaused(store, () => store.record({ k: 'fx', ref, fix }))] : []))
    // The end waits for the log, so what the page says next is up to date.
    if (to.s.over) void log.tried().then(() => setOpen({ k: 'end', s: to.s }))
    else setOpen({ k: 'sit', s: to.s, again: false })
  }

  const unkept = !inLog || !here, { Question } = x
  switch (open.k) {
    case 'skill': return <SkillPage x={x} skill={skillOf(open.id)!} onStart={() => lesson(open.id)} onKnown={() => known(open.id)} onPage={page} />
    case 'sit': {
      const { s } = open, title = s.mode === 'practice' ? 'Practice' : skillOf(s.skill!)!.title
      return <Question key={`${slotOf(s)}${s.name}${s.at}`} s={s} title={title} again={open.again} unkept={unkept} onChange={change} onStop={page} onNext={() => go(s)} />
    }
    case 'end': return <End x={x} s={open.s} unkept={unkept} onPage={page} onLesson={(id) => setOpen({ k: 'skill', id })} onPractice={practice} onHome={() => router.go('home')} />
    default: return <Page x={x} unkept={unkept} onSkill={(id) => setOpen({ k: 'skill', id })} onLesson={lesson} onPractice={practice} onHome={() => router.go('home')} />
  }
}

type On<K extends string, S extends Skilled, P, A> = { x: Lessons<K, S, P, A> }
function Page<K extends string, S extends Skilled, P, A>({ x, unkept, onSkill, onLesson, onPractice, onHome }: On<K, S, P, A> & { unkept: boolean; onSkill: (id: string) => void; onLesson: (id: string) => void; onPractice: () => void; onHome: () => void }) {
  const d = useDerived(), today = studyDay(useNow())
  const [half] = useState(() => new Set(x.sit.halfDone(storage())))
  const up = x.cat.nextLesson(d), due = x.cat.due(d, today).length, shaky = x.cat.shaky(d, today).length, any = x.units.some((u) => u.skills.some((s) => d.cards[s.id]))
  useKeys((k) => { if (k === 'Escape') { onHome(); return true } })
  return (
    <div className="screen jv-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={onHome}>Today<Hint k="Esc" /></button></div>
      <Ask on={x.name}>{x.name}</Ask>
      <p className="lead">{x.lead}</p>
      {x.note && <p className="jv-under jv-note">{x.note}</p>}
      <Unkept on={unkept} />
      <section className="section" aria-labelledby="jv-next">
        <h2 id="jv-next">Next</h2>
        {up ? (
          <>
            <p className="jv-up">{up.title}</p>
            <div className="jv-go">
              <button type="button" className="primary" onClick={() => (half.has(up.id) ? onLesson(up.id) : onSkill(up.id))}>{half.has(up.id) ? 'Go on with the lesson' : 'Open the lesson'}</button>
            </div>
          </>
        ) : <p className="lead">You’ve been through every lesson here. Practice keeps them.</p>}
      </section>
      <section className="section" aria-labelledby="jv-practice">
        <h2 id="jv-practice">Practice</h2>
        <p className="lead">{!any ? 'This starts once a lesson is done.' : half.has('practice') ? 'You left a sitting part-way.' : due ? `${due} to go over${shaky ? `, and ${shaky} that ${shaky === 1 ? 'was' : 'were'} shaky last time` : ''}. A sitting is ${x.sitting} questions.` : shaky ? `Nothing is due. ${shaky} ${shaky === 1 ? 'was' : 'were'} shaky last time.` : 'Nothing is due. You can go over some anyway.'}</p>
        {any && <div className="jv-go"><button type="button" className="secondary" onClick={onPractice}>{half.has('practice') ? 'Go on with practice' : 'Practice'}</button></div>}
        {x.Extra && <x.Extra />}
      </section>
      <section className="section jv-units" aria-labelledby="jv-all">
        <h2 id="jv-all">All the lessons</h2>
        {x.units.map((u) => <Unit key={u.title} page={x.name} unit={u} up={up?.id} half={half} onSkill={onSkill} />)}
      </section>
      <div className="spacer" />
    </div>
  )
}

/** A unit's lessons, folded away but for the one the next lesson is in and any left half done. */
function Unit<S extends Skilled>({ page, unit: u, up, half, onSkill }: { page: string; unit: { title: string; skills: readonly S[] }; up: string | undefined; half: ReadonlySet<string>; onSkill: (id: string) => void }) {
  const d = useDerived(), key = `${page}/${u.title}`
  const [open] = useState(() => folds.get(key) ?? u.skills.some((s) => s.id === up || half.has(s.id)))
  const says = u.skills.every((s) => d.cards[s.id]) ? 'done' : u.skills.some((s) => half.has(s.id) || standing(d, s.id) !== 'new') ? 'started' : ''
  return (
    <details className="jv-unit" open={open} onToggle={(e) => { if (e.currentTarget.open !== (folds.get(key) ?? open)) folds.set(key, e.currentTarget.open) }}>
      <summary><h3>{u.title}</h3>{says && <span className="v">{says}</span>}</summary>
      <ul className="jv-list">
        {u.skills.map((s) => { const how = half.has(s.id) ? 'half done' : SAYS[standing(d, s.id)]; return <li key={s.id}><button type="button" onClick={() => onSkill(s.id)}><span className="k">{s.title}</span>{how && <> <span className="v">{how}</span></>}</button></li> })}
      </ul>
    </details>
  )
}

/** A lesson's first page: the idea, and its example. */
function SkillPage<K extends string, S extends Skilled, P, A>({ x, skill, onStart, onKnown, onPage }: On<K, S, P, A> & { skill: S; onStart: () => void; onKnown: () => void; onPage: () => void }) {
  const d = useDerived(), st = standing(d, skill.id), { Example } = x
  const [half] = useState(() => new Set(x.sit.halfDone(storage())))
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { onStart(); return true } })
  return (
    <div className="screen session jv-lesson">
      <Head title={x.name} onStop={onPage} />
      <div className="item">
        <Ask on={skill.id}>{skill.title}</Ask>
        <Paragraphs text={skill.idea} as={x.idea} />
        <Example skill={skill} />
        {st !== 'known' && <div className="hint-row"><button type="button" className="linkish" onClick={onKnown}>I know this</button></div>}
        {st !== 'known' && <p className="jv-under">{x.checks ?? `${CHECKS} questions to type. Get them right and the lesson is done.`}</p>}
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onStart}>{half.has(skill.id) ? 'Go on with the problems' : st === 'new' || st === 'learning' && !d.cards[skill.id] ? 'Start the problems' : 'Do the problems again'}<Hint k="Enter" /></button></div>
    </div>
  )
}

/** How it went, in a line, and a way on or out. */
function End<K extends string, S extends Skilled, P, A>({ x, s, unkept, onPage, onLesson, onPractice, onHome }: On<K, S, P, A> & { s: Sitting<K, A>; unkept: boolean; onPage: () => void; onLesson: (id: string) => void; onPractice: () => void; onHome: () => void }) {
  const d = useDerived(), up = x.cat.nextLesson(d), right = cleanCount(s), of = askedCount(s), stopped = s.stopped === true
  const today = studyDay(useNow()), names = (ids: string[]) => ids.map((id) => x.skillOf(id)!.title).join(', ')
  const missed = [...new Set(s.asks.flatMap((a, i) => (s.went[i] && !clean(s.went[i]) ? [a.skill] : [])))]
  // One that wasn't due and came right on the second try isn't back any sooner.
  const soon = new Set([...x.cat.due(d, today), ...x.cat.shaky(d, today)]), back = missed.filter((id) => soon.has(id))
  const main = stopped ? { label: 'See the lesson', go: () => onLesson(s.skill!) } : s.mode !== 'practice' && up ? { label: 'Next lesson', go: () => onLesson(up.id) } : { label: `Back to ${x.name}`, go: onPage }
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { main.go(); return true } })
  return (
    // The second half of a double tap on Finish can land here, and isn't meant for anything on this page.
    <div className="screen session jv-lesson" onClickCapture={(e) => { if (e.detail > 1) e.stopPropagation() }}>
      <div className="item">
        <Ask on={s.name}>{s.mode === 'practice' ? 'That’s the sitting done.' : s.mode === 'lesson' ? 'That’s the lesson done.' : stopped ? 'This one’s worth the lesson.' : 'Marked as known.'}</Ask>
        {!stopped && s.mode !== 'check' && <p className="lead">{some(right, of)} right the first time.</p>}
        {s.mode === 'lesson' && <p className="lead">It comes back in practice, on another day.</p>}
        {s.mode === 'check' && !stopped && <p className="lead">It still comes up in practice now and then.</p>}
        {stopped && <p className="lead">Nothing is marked against it. The lesson takes the same idea a step at a time.</p>}
        {s.mode === 'practice' && missed.length > 0 && <p className="lead">Missed: {names(missed)}.{back.length > 0 && ` ${back.length < missed.length ? `${names(back)} ${back.length === 1 ? 'comes' : 'come'}` : back.length === 1 ? 'It comes' : 'They come'} back in practice soon.`}</p>}
        <Unkept on={unkept} />
      </div>
      <div className="actionbar">
        <button type="button" className="primary" onClick={main.go}>{main.label}<Hint k="Enter" /></button>
        {main.go !== onPage && <button type="button" className="secondary" onClick={onPage}>Back to {x.name}</button>}
        {s.mode === 'practice' && <button type="button" className="secondary" onClick={onPractice}>Practice more</button>}
        <button type="button" className="quiet" onClick={onHome}>Back to today</button>
      </div>
    </div>
  )
}
