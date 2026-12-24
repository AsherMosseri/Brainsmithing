// "Which math class are you in now?": asked before the first math check, and
// changeable in Settings. It sets where the check starts and what counts as a gap.

import { COURSES, type Course } from '../subjects/math/catalog.ts'

const NAMES: Record<Course, string> = { 'pre-alg': 'Pre-algebra', alg1: 'Algebra 1', geo: 'Geometry', alg2: 'Algebra 2', precalc: 'Precalculus' }

export function CourseChoice({ value, onPick, note }: { value: Course | null; onPick: (c: Course) => void; note?: string }) {
  return (
    <div className="field">
      <span>Math class now{note && <small> {note}</small>}</span>
      <div className="lengths" role="radiogroup" aria-label="Math class now">
        {COURSES.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={value === c} onClick={() => { if (c !== value) onPick(c) }}>{NAMES[c]}</button>
        ))}
      </div>
    </div>
  )
}
