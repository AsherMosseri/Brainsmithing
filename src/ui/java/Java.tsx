// The Java page: ui/lessons with Java's skills, a worked example with every
// line explained, and questions in code. This file and everything only it needs
// is fetched when the page first opens.

import { useState } from 'react'
import { shows, skillOf, UNITS } from '../../gen/java/index.ts'
import { usedBy } from '../../gen/java/program.ts'
import type { Kind, Skill } from '../../gen/java/kit.ts'
import type { Answer, Problem } from '../../gen/java/program.ts'
import { SITTING } from '../../subjects/java/catalog.ts'
import { JAVA_COURSE } from '../../subjects/java/course.ts'
import { javaShort, javaSittings } from '../../subjects/java/sitting.ts'
import { catalogOf } from '../../subjects/lessons/catalog.ts'
import { useApp } from '../ctx.tsx'
import { LessonsPage, type Lessons } from '../lessons/Lessons.tsx'
import { pageOf } from '../lessons/page.ts'
import { Lines, Marked, Plain, Printed } from './Code.tsx'
import { Question } from './Question.tsx'
import './java.css'

const JAVA_PAGE: Lessons<Kind, Skill, Problem, Answer> = {
  screen: 'java', name: 'Java', units: UNITS, sitting: SITTING, skillOf, cat: catalogOf(JAVA_COURSE), sit: javaSittings, Question, Example,
  lead: 'Short lessons, then code you type from memory: a line at first, whole methods later. It comes back in practice here.',
  idea: (text) => <Marked>{text}</Marked>, Extra: Whole,
}
/** The way to the page where whole programs are written. */
function Whole() {
  const { router } = useApp()
  return (
    <>
      <p className="lead jv-note">Or put it to use: write a whole program, a step at a time, and run it.</p>
      <button type="button" className="linkish" onClick={() => router.go('programs')}>Small programs</button>
    </>
  )
}
const Java = pageOf(function JavaLessons() { return <LessonsPage on={JAVA_PAGE} /> }, { ...JAVA_PAGE, sit: javaShort })
export default Java

function Example({ skill }: { skill: Skill }) {
  const x = skill.example, [runs] = useState(() => shows(x))
  return (
    <div className="worked">
      <p className="skill">An example</p>
      {x.given && (x.level ?? 'body') === 'body' && <p className="jv-given">Already there: <code>{x.given}</code></p>}
      <Lines label="An example" code={x.code.split('\n')} notes={x.notes} />
      {x.beside && <><p className="skill">Another class it uses</p><Lines label="Another class it uses" code={x.beside.split('\n')} /></>}
      {x.parts?.map((c) => <div key={c.title}><p className="skill">{c.title}</p><Lines label={c.title} code={c.code.split('\n')} /></div>)}
      {usedBy(x).length > 0 && <><p className="skill">Some code that uses it</p><Lines label="Some code that uses it" code={usedBy(x)} /></>}
      <div className="jv-runs">
        {runs.filter((r) => r.lines.length).map((r, i) => <div key={i}><p className="jv-label">{r.given ? <Plain>{`With ${r.given}`}</Plain> : usedBy(x).length ? 'It prints' : 'When it runs'}</p><Printed>{r.lines.join('\n')}</Printed></div>)}
      </div>
    </div>
  )
}
