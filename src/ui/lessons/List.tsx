// The Lessons page: each subject, a line on what it is, and what's next in it.
// Nothing here starts a lesson or counts anything. The subjects are fetched when
// they're opened, not for this.

import type { Screen } from '../../app/router.ts'
import type { Derived } from '../../engine/fold.ts'
import { nextOf } from '../../subjects/lessons/catalog.ts'
import { useApp, useDerived } from '../ctx.tsx'
import { useKeys } from '../play/keys.ts'
import { Ask } from '../play/kit.tsx'
import { Hint } from '../Session.tsx'
import { TITLES } from './titles.ts'
import './lessons.css'

/** A new subject is one more line here, and its titles in titles.ts. */
export const SUBJECTS: readonly { screen: Screen & keyof typeof TITLES; name: string; line: string }[] = [
  { screen: 'java', name: 'Java', line: 'Writing Java from the first line, with robot code at the end.' },
  { screen: 'spanish', name: 'Spanish', line: 'Grammar you use: whole sentences to type.' },
  { screen: 'money', name: 'Money', line: 'Paychecks, taxes, prices, saving, borrowing and scams.' },
  { screen: 'thinking', name: 'Clear thinking', line: 'Weighing claims, numbers, sources and choices.' },
  { screen: 'computers', name: 'How computers work', line: 'From ones and zeros to web pages, passwords and AI.' },
]

export function saysNext(d: Derived, screen: keyof typeof TITLES): string {
  const up = nextOf(TITLES[screen], d)
  if (!up) return 'You’ve been through every lesson.'
  return `${d.marks[up.id]?.started !== undefined ? 'Started' : 'Next'}: ${up.title}`
}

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
