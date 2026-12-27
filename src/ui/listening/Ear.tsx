// The page each language by ear is made from: ui/lessons with its skills, a
// few sentences to hear beside their words, and questions that are heard. With
// no voice on the device there's nothing to hear, so it says that instead.

import { useState } from 'react'
import type { Kind, Skill } from '../../gen/listening/kit.ts'
import { EARS, type Ear } from '../../gen/listening/listening.ts'
import type { Answer, EarPage } from '../../subjects/listening/course.ts'
import type { Screen } from '../../app/router.ts'
import { useApp } from '../ctx.tsx'
import { LessonsPage } from '../lessons/Lessons.tsx'
import { pageOf, type LessonScreen } from '../lessons/page.ts'
import type { QuestionProps } from '../lessons/Question.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { AddVoice, LANGUAGE } from './Help.tsx'
import { Question } from './Question.tsx'
import { mixed } from './text.tsx'
import { SLOWER, usePlayer, useVoice } from './voice.ts'
import './listening.css'

export interface Other { screen: Screen; name: string }
export const questionFor = (page: EarPage) => function EarQuestion(props: QuestionProps<Kind, Answer>) { return <Question {...props} page={page} /> }
/** `others` are the pages to offer when nothing can be heard. */
export function earScreen(screen: Ear['screen'], lead: string, page: EarPage, others: readonly Other[]): LessonScreen {
  const { name } = EARS.find((s) => s.screen === screen)!, { lang } = page
  function Example({ skill }: { skill: Skill }) { return <Examples skill={skill} page={page} /> }
  function Extra() {
    const voice = useVoice(lang)
    return (
      <details className="hr-voice">
        <summary>About the voice</summary>
        <p>It speaks with {voice.name ? `“${voice.name},” a voice` : 'a voice'} on this device. If it’s hard to follow, another may be clearer.</p>
        <AddVoice lang={lang} />
      </details>
    )
  }
  const on = { screen, name, lead, units: page.bank.units, sitting: page.course.sitting, skillOf: page.bank.skillOf, cat: page.cat, sit: page.sit, Question: questionFor(page), Example, Extra, idea: mixed(lang), checks: 'Three questions to hear. Get them right and the lesson is done.' }
  return pageOf(function EarLessons() {
    const voice = useVoice(lang), [been, setBeen] = useState(false)
    // Once there's been one, the page stays as it is: a question says for itself when nothing comes out.
    if (voice.there && !been) setBeen(true)
    if (voice.there || been) return <LessonsPage on={on} />
    return voice.there === null ? <div className="screen session" aria-busy="true" /> : <NoVoice name={name} page={page} others={others} onLook={voice.look} />
  }, on)
}

/** A lesson's sentences, with their words, to hear at either speed. */
function Examples({ skill, page: { lang } }: { skill: Skill; page: EarPage }) {
  const player = usePlayer(lang)
  return (
    <div className="worked hr">
      <p className="skill">For instance</p>
      <ul className="hr-examples">
        {skill.examples.map(([say, en]) => (
          <li key={say}>
            <p lang={lang} className="hr-line">{say}</p>
            <p className="hr-means">{en}</p>
            <div className="hr-tools">
              <button type="button" className="linkish" onClick={() => player.play([say])}>Hear it<span className="visually-hidden">: <span lang={lang}>{say}</span></span></button>
              <button type="button" className="linkish" onClick={() => player.play([say], SLOWER)}>Slower<span className="visually-hidden">: <span lang={lang}>{say}</span></span></button>
            </div>
          </li>
        ))}
      </ul>
      {player.failed && <p role="status" className="hr-note">The voice on this device didn’t make a sound. Check the volume, and silent mode.</p>}
    </div>
  )
}

/** Nothing here could be heard, so nothing is asked: how to add a voice, and what there is to read instead. */
export function NoVoice({ name, page: { lang }, others, onLook }: { name: string; page: EarPage; others: readonly Other[]; onLook: () => boolean }) {
  const { router } = useApp(), [still, setStill] = useState(false)
  useKeys((k) => { if (k === 'Escape') { router.go('home'); return true } })
  return (
    <div className="screen jv-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={() => router.go('home')}>Today<Hint k="Esc" /></button></div>
      <Ask on={name}>{name}</Ask>
      <p className="lead">This device has no {LANGUAGE[lang]} voice, so nothing here could be heard. Adding one takes a few minutes.</p>
      <section className="section" aria-labelledby="hr-add">
        <h2 id="hr-add">Add a voice</h2>
        <AddVoice lang={lang} />
        <div className="jv-go"><button type="button" className="secondary" onClick={() => setStill(!onLook())}>Look again</button></div>
        <p role="status" className="hr-note">{still && `Still no ${LANGUAGE[lang]} voice.`}</p>
      </section>
      <section className="section" aria-labelledby="hr-read">
        <h2 id="hr-read">To read instead</h2>
        <ul className="jv-list">{others.map((o) => <li key={o.screen}><button type="button" onClick={() => router.go(o.screen)}><span className="k">{o.name}</span></button></li>)}</ul>
      </section>
      <div className="spacer" />
    </div>
  )
}
