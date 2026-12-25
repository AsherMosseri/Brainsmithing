// The page Money, Clear thinking and How computers work are each made from:
// ui/lessons with a subject's skills, its worked examples and its questions.

import type { ComponentType } from 'react'
import type { Skill } from '../../gen/plain/kit.ts'
import { PLAIN, type Plain } from '../../gen/plain/subjects.ts'
import type { PlainPage } from '../../subjects/plain/course.ts'
import { LessonsPage } from '../lessons/Lessons.tsx'
import { questionFor } from './Question.tsx'
import { coded, SceneView } from './Scene.tsx'
import './plain.css'

export function plainScreen(screen: Plain['screen'], lead: string, page: PlainPage, Extra?: ComponentType): ComponentType {
  const { name } = PLAIN.find((s) => s.screen === screen)!
  const on = {
    screen, name, lead, units: page.bank.units, sitting: page.course.sitting, skillOf: page.bank.skillOf, cat: page.cat, sit: page.sit, Question: questionFor(page), Example,
    idea: (s: Skill) => coded(s.idea), checks: 'Three questions. Get them right and the lesson is done.', ...(Extra ? { Extra } : {}),
  }
  return function PlainLessons() { return <LessonsPage on={on} /> }
}

function Example({ skill }: { skill: Skill }) {
  const { scene, notes } = skill.example
  return (
    <div className="worked pn">
      <p className="skill">For instance</p>
      <SceneView scene={scene} label="An example" />
      {notes.length > 0 && <ul className="pn-notes">{notes.map((n) => <li key={n}>{coded(n)}</li>)}</ul>}
    </div>
  )
}
