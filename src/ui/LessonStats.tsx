// Stats' part on the lesson subjects: how many lessons are finished in each one
// that's been started. Nothing on how well, or on what's due.

import type { Going } from './lessons/next.ts'
import { Fold } from './Fold.tsx'

const lessons = (n: number) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`
/** "3 of 24 lessons finished", or without the 24 while the names aren't here. */
const says = ({ done, of }: Going) => (done === 0 ? 'First lesson started' : of === null ? `${lessons(done)} finished` : done === of ? `All ${of} lessons finished` : `${done} of ${of} lessons finished`)

export function LessonSection({ x }: { x: readonly Going[] }) {
  const done = x.reduce((n, s) => n + s.done, 0)
  return (
    <Fold id="st-lessons" title="Lessons" line={done ? `${done} finished` : 'Started'}>
      <section className="section">
        <ul className="rows">{x.map((s) => <li key={s.screen}><span className="k">{s.name}<small>{says(s)}</small></span></li>)}</ul>
      </section>
    </Fold>
  )
}
