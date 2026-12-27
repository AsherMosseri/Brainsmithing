// The Spanish page: ui/lessons with Spanish's skills, example sentences, and
// questions to type. This file and everything only it needs is fetched when the
// page first opens.

import { skillOf, UNITS } from '../../gen/spanish/index.ts'
import type { Kind, Skill } from '../../gen/spanish/kit.ts'
import type { Answer, Problem } from '../../gen/spanish/make.ts'
import { SPANISH_COURSE, spanishCatalog, spanishSittings } from '../../subjects/spanish/course.ts'
import { LessonsPage, type Lessons } from '../lessons/Lessons.tsx'
import { pageOf } from '../lessons/page.ts'
import { wayToSay } from '../sayit/Way.tsx'
import { Question } from './Question.tsx'
import { mixed } from './mixed.tsx'
import { Sentence } from './Text.tsx'
import './spanish.css'

const SPANISH_PAGE: Lessons<Kind, Skill, Problem, Answer> = {
  screen: 'spanish', name: 'Spanish', units: UNITS, sitting: SPANISH_COURSE.sitting, skillOf, cat: spanishCatalog, sit: spanishSittings, Question, Example,
  lead: 'Short lessons, then sentences you write yourself. They come back in practice here.',
  idea: mixed, Extra: wayToSay('say-spanish', 'Say it in Spanish'),
}
const Spanish = pageOf(function SpanishLessons() { return <LessonsPage on={SPANISH_PAGE} /> }, SPANISH_PAGE)
export default Spanish

function Example({ skill }: { skill: Skill }) {
  return (
    <div className="worked es">
      <p className="skill">For instance</p>
      <ul className="es-examples">
        {skill.examples.map((x) => { const i = x.lastIndexOf(' = '); return <Sentence key={x} es={x.slice(0, i)} en={x.slice(i + 3)} /> })}
      </ul>
    </div>
  )
}
