// The Java page: what's next, practice, and every skill with where it stands.
// This file and everything only it needs is fetched when the page first opens.

import { useLayoutEffect, useRef, useState } from 'react'
import { studyDay } from '../../engine/day.ts'
import { shows, SKILLS, skillOf, UNITS } from '../../gen/java/index.ts'
import { usedBy } from '../../gen/java/program.ts'
import type { Skill } from '../../gen/java/kit.ts'
import { CHECKS, clean, dueJava, nextLesson, shakyJava, SITTING, standing, type Standing } from '../../subjects/java/catalog.ts'
import { askedCount, cleanCount, halfDone, keep, next, resume, slotOf, startCheck, startLesson, startPractice, type Sitting } from '../../subjects/java/sitting.ts'
import { useApp, useDerived, useNow } from '../ctx.tsx'
import { storage, useKeys } from '../play/keys.ts'
import { Ask, Head } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { Lines } from './Code.tsx'
import { Question, Unkept } from './Question.tsx'
import { steps } from './steps.ts'
import './java.css'

type Open = { k: 'page' } | { k: 'skill'; id: string } | { k: 'sit'; s: Sitting; again: boolean } | { k: 'end'; s: Sitting }
const SAYS: Record<Standing, string> = { new: 'not started', learning: 'learning', known: 'known' }
const some = (n: number, of: number) => (n === of ? `All ${of}` : `${n} of ${of}`)

export default function Java() {
  const { router, booted: { store } } = useApp()
  const [open, setOpen] = useState<Open>({ k: 'page' })
  // Two places to keep things: the log, and this device's half-done sittings.
  const [inLog, setInLog] = useState(true), [here, setHere] = useState(true)
  const [log] = useState(() => steps(setInLog))
  /** The question last gone on from: a second tap on Finish, before the end is up, is the same one. */
  const gone = useRef('')
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [open.k])
  const page = () => setOpen({ k: 'page' })
  const today = () => studyDay(new Date()), name = () => `${store.writer}:${Date.now()}`
  const hold = (s: Sitting) => setHere(keep(storage(), s))
  const change = (s: Sitting) => { hold(s); setOpen({ k: 'sit', s, again: open.k === 'sit' && open.again }) }
  const sit = (s: Sitting) => { hold(s); setOpen({ k: 'sit', s, again: false }) }

  const lesson = (id: string) => {
    const half = resume(storage(), id)
    if (half) { setOpen({ k: 'sit', s: half, again: true }); return }
    if (standing(store.derived, id) === 'new') log.add(() => store.record({ k: 'mk', skill: id, mark: 'started' }))
    sit(startLesson(id, name()))
  }
  const known = (id: string) => {
    const half = resume(storage(), 'check')
    if (half?.skill === id) setOpen({ k: 'sit', s: half, again: true }); else sit(startCheck(id, name()))
  }
  const practice = () => {
    const half = resume(storage(), 'practice'), s = half ?? startPractice(store.derived, today(), name())
    if (s) { if (half) setOpen({ k: 'sit', s, again: true }); else sit(s) }
  }
  const go = (s: Sitting) => {
    const at = `${s.name} ${s.at}`
    if (gone.current === at) return
    gone.current = at
    const to = next(s, store.derived, today()), { fix, events: [answer, ...rest] } = to
    hold(to.s)
    let ref = ''
    log.add(async () => { ref = (await store.record(answer)).id }, ...rest.map((ev) => () => store.record(ev)), ...(fix ? [() => store.record({ k: 'fx', ref, fix })] : []))
    // The end waits for the log, so what the page says next is up to date.
    if (to.s.over) void log.tried().then(() => setOpen({ k: 'end', s: to.s }))
    else setOpen({ k: 'sit', s: to.s, again: false })
  }

  const unkept = !inLog || !here
  switch (open.k) {
    case 'skill': return <SkillPage skill={skillOf(open.id)!} onStart={() => lesson(open.id)} onKnown={() => known(open.id)} onPage={page} />
    case 'sit': {
      const { s } = open, title = s.mode === 'practice' ? 'Practice' : skillOf(s.skill!)!.title
      return <Question key={`${slotOf(s)}${s.name}${s.at}`} s={s} title={title} again={open.again} unkept={unkept} onChange={change} onStop={page} onNext={() => go(s)} />
    }
    case 'end': return <End s={open.s} unkept={unkept} onPage={page} onLesson={(id) => setOpen({ k: 'skill', id })} onPractice={practice} onHome={() => router.go('home')} />
    default: return <Page unkept={unkept} onSkill={(id) => setOpen({ k: 'skill', id })} onLesson={lesson} onPractice={practice} onHome={() => router.go('home')} />
  }
}

function Page({ unkept, onSkill, onLesson, onPractice, onHome }: { unkept: boolean; onSkill: (id: string) => void; onLesson: (id: string) => void; onPractice: () => void; onHome: () => void }) {
  const d = useDerived(), today = studyDay(useNow())
  const [half] = useState(() => new Set(halfDone(storage())))
  const up = nextLesson(d), due = dueJava(d, today).length, shaky = shakyJava(d, today).length, any = SKILLS.some((s) => d.cards[s.id])
  useKeys((k) => { if (k === 'Escape') { onHome(); return true } })
  return (
    <div className="screen jv-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={onHome}>Today<Hint k="Esc" /></button></div>
      <Ask on="java">Java</Ask>
      <p className="lead">Short lessons, then lines you type from memory. What you’ve learned comes back in practice here, a little further apart each time.</p>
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
        <p className="lead">{!any ? 'This starts once a lesson is done.' : half.has('practice') ? 'You left a sitting part-way.' : due ? `${due} to go over${shaky ? `, and ${shaky} that ${shaky === 1 ? 'was' : 'were'} shaky last time` : ''}. A sitting is ${SITTING} questions.` : shaky ? `Nothing is due. ${shaky} ${shaky === 1 ? 'was' : 'were'} shaky last time.` : 'Nothing is due. You can go over some anyway.'}</p>
        {any && <div className="jv-go"><button type="button" className="secondary" onClick={onPractice}>{half.has('practice') ? 'Go on with practice' : 'Practice'}</button></div>}
      </section>
      {UNITS.map((u, i) => (
        <section key={u.title} className="section" aria-labelledby={`jv-unit-${i}`}>
          <h2 id={`jv-unit-${i}`}>{u.title}</h2>
          <ul className="jv-list">
            {u.skills.map((s) => <li key={s.id}><button type="button" onClick={() => onSkill(s.id)}><span className="k">{s.title}</span> <span className="v">{half.has(s.id) ? 'half done' : SAYS[standing(d, s.id)]}</span></button></li>)}
          </ul>
        </section>
      ))}
      <div className="spacer" />
    </div>
  )
}

/** A lesson's first page: the idea, and one example with every line explained. */
function SkillPage({ skill, onStart, onKnown, onPage }: { skill: Skill; onStart: () => void; onKnown: () => void; onPage: () => void }) {
  const d = useDerived(), st = standing(d, skill.id), x = skill.example
  const [runs] = useState(() => shows(x)), [half] = useState(() => new Set(halfDone(storage())))
  useKeys((k) => { if (k === 'Escape') { onPage(); return true } if (k === 'Enter') { onStart(); return true } })
  return (
    <div className="screen session jv-lesson">
      <Head title="Java" onStop={onPage} />
      <div className="item">
        <Ask on={skill.id}>{skill.title}</Ask>
        <p className="explain-text">{skill.idea}</p>
        <div className="worked">
          <p className="skill">An example</p>
          {x.given && (x.level ?? 'body') === 'body' && <p className="jv-given">Already there: <code>{x.given}</code></p>}
          <Lines label="An example" code={x.code.split('\n')} notes={x.notes} />
          {x.beside && <><p className="skill">Another class it uses</p><Lines label="Another class it uses" code={x.beside.split('\n')} /></>}
          {usedBy(x).length > 0 && <><p className="skill">Some code that uses it</p><Lines label="Some code that uses it" code={usedBy(x)} /></>}
          <div className="jv-runs">
            {runs.filter((r) => r.lines.length).map((r, i) => <div key={i}><p className="jv-label">{r.given ? `With ${r.given}` : usedBy(x).length ? 'It prints' : 'When it runs'}</p><p className="jv-out">{r.lines.join('\n')}</p></div>)}
          </div>
        </div>
        {st !== 'known' && <div className="hint-row"><button type="button" className="linkish" onClick={onKnown}>I know this</button></div>}
        {st !== 'known' && <p className="jv-under">{CHECKS} questions to type. Get them right and the lesson is done.</p>}
      </div>
      <div className="actionbar"><button type="button" className="primary" onClick={onStart}>{half.has(skill.id) ? 'Go on with the problems' : st === 'new' || st === 'learning' && !d.cards[skill.id] ? 'Start the problems' : 'Do the problems again'}<Hint k="Enter" /></button></div>
    </div>
  )
}

/** How it went, in a line, and a way on or out. */
function End({ s, unkept, onPage, onLesson, onPractice, onHome }: { s: Sitting; unkept: boolean; onPage: () => void; onLesson: (id: string) => void; onPractice: () => void; onHome: () => void }) {
  const d = useDerived(), up = nextLesson(d), right = cleanCount(s), of = askedCount(s), stopped = s.stopped === true
  const today = studyDay(useNow()), names = (ids: string[]) => ids.map((id) => skillOf(id)!.title).join(', ')
  const missed = [...new Set(s.asks.flatMap((a, i) => (s.went[i] && !clean(s.went[i]) ? [a.skill] : [])))]
  // One that wasn't due and came right on the second try isn't back any sooner.
  const soon = new Set([...dueJava(d, today), ...shakyJava(d, today)]), back = missed.filter((id) => soon.has(id))
  const main = stopped ? { label: 'See the lesson', go: () => onLesson(s.skill!) } : s.mode !== 'practice' && up ? { label: 'Next lesson', go: () => onLesson(up.id) } : { label: 'Back to Java', go: onPage }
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
        {main.go !== onPage && <button type="button" className="secondary" onClick={onPage}>Back to Java</button>}
        {s.mode === 'practice' && <button type="button" className="secondary" onClick={onPractice}>Practice more</button>}
        <button type="button" className="quiet" onClick={onHome}>Back to today</button>
      </div>
    </div>
  )
}
