// The page Money, Clear thinking and How computers work are each made from:
// ui/lessons with a subject's skills, its worked examples and its questions.

import type { ComponentType } from 'react'
import type { Kind, Skill } from '../../gen/plain/kit.ts'
import type { Answer } from '../../gen/plain/problem.ts'
import { PLAIN, type Plain } from '../../gen/plain/subjects.ts'
import type { PlainPage } from '../../subjects/plain/course.ts'
import { LessonsPage } from '../lessons/Lessons.tsx'
import type { QuestionProps } from '../lessons/Question.tsx'
import { coded } from './coded.tsx'
import { Example } from './Example.tsx'
import { Question } from './Question.tsx'
import './plain.css'

export const questionFor = (page: PlainPage) => function PlainQuestion(props: QuestionProps<Kind, Answer>) { return <Question {...props} page={page} /> }
export function plainScreen(screen: Plain['screen'], lead: string, page: PlainPage, Extra?: ComponentType): ComponentType {
  const { name } = PLAIN.find((s) => s.screen === screen)!
  const on = {
    screen, name, lead, units: page.bank.units, sitting: page.course.sitting, skillOf: page.bank.skillOf, cat: page.cat, sit: page.sit, Question: questionFor(page), Example,
    idea: (s: Skill) => coded(s.idea), checks: 'Three questions. Get them right and the lesson is done.', ...(Extra ? { Extra } : {}),
  }
  return function PlainLessons() { return <LessonsPage on={on} /> }
}
