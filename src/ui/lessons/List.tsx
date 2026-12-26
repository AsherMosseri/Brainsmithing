// The Lessons page: each subject under its heading, a line on what it is, and
// what's next in the ones that have been started.
// Nothing here starts a lesson or counts anything. The subjects are fetched when
// they're opened, not for this.

import { gamesOffered } from '../../games/catalog.ts'
import { useApp, useDerived, useNow, useSettings } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { GROUPS, saysNext } from './subjects.ts'
import './lessons.css'

export default function LessonsList() {
  const { router } = useApp(), d = useDerived(), s = useSettings(), now = useNow()
  // Left open into the evening, it says so. Pressing one would only lead back to Today.
  const late = d.lastEnd !== null && !gamesOffered(d, now, s)
  const home = () => router.go('home')
  useKeys((k) => { if (k === 'Escape') { home(); return true } })
  return (
    <div className="screen jv-page">
      <div className="sess-head"><button type="button" className="quiet" onClick={home}>Today<Hint k="Esc" /></button></div>
      <Ask on="lessons">Lessons</Ask>
      <p className="lead" role="status">{late ? 'It’s late enough that lessons are done for today. They keep until tomorrow.' : 'Open one when you feel like it. None of them is part of a daily session.'}</p>
      {GROUPS.map(({ title, of }, i) => (
        <section key={title} className="section" aria-labelledby={`ls-group-${i}`}>
          <h2 id={`ls-group-${i}`}>{title}</h2>
          <ul className="jv-list jv-subjects">
            {of.map(({ screen, name, line }) => {
              const next = saysNext(d, screen)
              // The button is its name, and takes a press anywhere in its row (lessons.css).
              return (
                <li key={screen}>
                  <button type="button" className="jv-subject" aria-disabled={late || undefined} onClick={() => { if (!late) router.go(screen) }} aria-describedby={`ls-${screen}-is${next ? ` ls-${screen}-up` : ''}`}>{name}</button>
                  <p id={`ls-${screen}-is`}>{line}</p>
                  {next && <p className="v" id={`ls-${screen}-up`}>{next}</p>}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <div className="spacer" />
    </div>
  )
}
