// The subjects the Lessons page lists, and what it says is next in each.

import type { Screen } from '../../app/router.ts'
import type { Derived } from '../../engine/fold.ts'
import { nextOf } from '../../subjects/lessons/catalog.ts'
import { TITLES } from './titles.ts'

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
