// The Lessons page: each subject, a line on what it is, and what's next in it.
// Nothing here starts a lesson or counts anything. The subjects are fetched when
// they're opened, not for this.

import { useApp, useDerived } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { saysNext, SUBJECTS } from './subjects.ts'
import './lessons.css'

export default function LessonsList() {
  const { router } = useApp(), d = useDerived()
  const home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  return (
    <div className="screen jv-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="lessons">Lessons</Ask>
      <p className="lead">Open one when you feel like it. None of them is part of a daily session.</p>
      <ul className="jv-list jv-subjects">
        {SUBJECTS.map((s) => (
          <li key={s.screen}>
            <button type="button" onClick={() => router.go(s.screen)} aria-labelledby={`ls-${s.screen}`} aria-describedby={`ls-${s.screen}-is ls-${s.screen}-up`}>
              <span className="jv-subject" id={`ls-${s.screen}`}>{s.name}</span>
              <span id={`ls-${s.screen}-is`}>{s.line}</span>
              <span className="v" id={`ls-${s.screen}-up`}>{saysNext(d, s.screen)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="spacer" />
    </div>
  )
}
