// The page each plain subject, Money and the rest, is made from:
// ui/lessons with a subject's skills, its worked examples and its questions.

import type { ComponentType } from 'react'
import type { Kind, Skill } from '../../gen/plain/kit.ts'
import type { Answer } from '../../gen/plain/problem.ts'
import { PLAIN, type Plain } from '../../gen/plain/subjects.ts'
import type { PlainPage } from '../../subjects/plain/course.ts'
import { LessonsPage } from '../lessons/Lessons.tsx'
import { pageOf, type LessonScreen } from '../lessons/page.ts'
import type { QuestionProps } from '../lessons/Question.tsx'
import { coded } from './coded.tsx'
import { Example } from './Example.tsx'
import { Question } from './Question.tsx'
import { Tongues, type Tongue } from './tongue.ts'
import './plain.css'

export const questionFor = (page: PlainPage, scratch?: (skill: string) => boolean) => function PlainQuestion(props: QuestionProps<Kind, Answer>) { return <Question {...props} page={page} scratch={scratch} /> }
/** What a page may have besides: more under Practice, a line in small print, which of its words are in another language, and which of its skills have a scratch pad. */
interface More { Extra?: ComponentType; note?: string; tongue?: Tongue; scratch?: (skill: string) => boolean }
export function plainScreen(screen: Plain['screen'], lead: string, page: PlainPage, { Extra, note, tongue, scratch }: More = {}): LessonScreen {
  const { name } = PLAIN.find((s) => s.screen === screen)!
  const Asks = questionFor(page, scratch), told = tongue ?? null
  const on = {
    screen, name, lead, units: page.bank.units, sitting: page.course.sitting, skillOf: page.bank.skillOf, cat: page.cat, sit: page.sit,
    // The words' languages go with each, since a question can be asked away from its page (lessons/Over.tsx).
    Question: function Asked(props: QuestionProps<Kind, Answer>) { return <Tongues.Provider value={told}><Asks {...props} /></Tongues.Provider> },
    Example: function Shown(props: { skill: Skill }) { return <Tongues.Provider value={told}><Example {...props} /></Tongues.Provider> },
    idea: (x: string) => coded(x, tongue), checks: 'Three questions. Get them right and the lesson is done.', ...(Extra ? { Extra } : {}), ...(note ? { note } : {}),
  }
  return pageOf(function PlainLessons() { return <LessonsPage on={on} /> }, on)
}
