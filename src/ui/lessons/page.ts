// A subject's page with what it's made of beside it, so that "Go over a few" can
// ask the same questions on the same screens.

import type { ComponentType } from 'react'
import type { Skilled } from '../../subjects/lessons/catalog.ts'
import type { Lessons } from './Lessons.tsx'

/** What a sitting across subjects needs of one, whatever its questions and answers are. */
export type Borrowed = Pick<Lessons<string, Skilled, unknown, unknown>, 'name' | 'skillOf' | 'sit' | 'Question' | 'idea' | 'Example'>
export type LessonScreen = ComponentType & { on: Borrowed }
export const pageOf = <K extends string, S extends Skilled, P, A>(Page: ComponentType, on: Pick<Lessons<K, S, P, A>, keyof Borrowed>): LessonScreen =>
  // Each subject's answers go only to its own questions, so its types can be let go of here.
  Object.assign(Page, { on: on as unknown as Borrowed })
