// The subjects the Lessons page lists, and what it says is next in each.

import type { Screen } from '../../app/router.ts'
import type { Derived } from '../../engine/fold.ts'
import { nextOf } from '../../subjects/lessons/order.ts'
import { TITLES } from './titles.ts'

/** A row on the page. Nearly all of them are subjects with lessons; Small programs, Out loud and Handwriting have things to write or say, and nothing that's next. */
export interface Entry { screen: Screen; name: string; line: string }
export interface Subject extends Entry { screen: Screen & keyof typeof TITLES }
/** The list under its headings. A new subject is one more line here, and its titles in titles.ts. */
export const GROUPS: readonly { title: string; of: readonly Entry[] }[] = [
  {
    title: 'Languages', of: [
      { screen: 'spanish', name: 'Spanish', line: 'Grammar you use: whole sentences to type.' },
      { screen: 'spanish-reading', name: 'Spanish reading', line: 'Short texts in Spanish, and the words they’re made of.' },
      { screen: 'spanish-by-ear', name: 'Spanish by ear', line: 'Hear it, then write it: small words, numbers, short talks.' },
      { screen: 'italian', name: 'Italian', line: 'From hello to a menu, leaning on the Spanish you know.' },
      { screen: 'italian-by-ear', name: 'Italian by ear', line: 'How it sounds and how that’s spelled, then short talks.' },
    ],
  },
  {
    title: 'Computers', of: [
      { screen: 'java', name: 'Java', line: 'Writing Java, from the first line to whole methods and robot code.' },
      { screen: 'programs', name: 'Small programs', line: 'Whole Java programs to write, run and change: games, grids, robots.' },
      { screen: 'computers', name: 'How computers work', line: 'From ones and zeros to web pages, passwords and AI.' },
    ],
  },
  {
    title: 'Everyday life', of: [
      { screen: 'money', name: 'Money', line: 'Paychecks, taxes, prices, saving, borrowing and scams.' },
      { screen: 'business', name: 'Business', line: 'Find a problem, price it, pitch it, and make a fair deal.' },
      { screen: 'skills', name: 'Everyday skills', line: 'Cooking, fixing things, first aid, work and plans.' },
      { screen: 'speaking', name: 'Speaking and people', line: 'Say it so it lands: talks, questions, asking, apologizing.' },
      { screen: 'aloud', name: 'Out loud', line: 'Something to say, with or without recording it, to hear back.' },
      { screen: 'hand', name: 'Handwriting', line: 'Print and cursive, letter by letter, then joined and fast.' },
      { screen: 'thinking', name: 'Clear thinking', line: 'Weighing claims, numbers, sources and choices.' },
    ],
  },
  {
    title: 'The world', of: [
      { screen: 'geography', name: 'Geography', line: 'Why people, borders, cities and rain are where they are.' },
      { screen: 'maps', name: 'Maps and flags', line: 'Countries and states by who’s next to whom, and flags.' },
      { screen: 'history', name: 'History', line: 'Chains of cause, from the first farms to the web.' },
    ],
  },
  {
    title: 'Science and engineering', of: [
      { screen: 'biology', name: 'Biology', line: 'Why living things are as they are: cells, genes and you.' },
      { screen: 'chemistry', name: 'Chemistry', line: 'What things are made of, why they react, and how soap works.' },
      { screen: 'physics', name: 'Physics', line: 'Why things move, float, heat up, ring and light up.' },
      { screen: 'earth', name: 'Earth and space', line: 'Rocks that tell time, quakes, weather, seasons and stars.' },
      { screen: 'engineering', name: 'Engineering', line: 'Pick, measure, build and test, and why things break.' },
    ],
  },
  {
    title: 'Tests', of: [
      { screen: 'sat', name: 'SAT', line: 'Reading, writing and math for the test, a skill at a time.' },
      { screen: 'sources', name: 'Sources and short answers', line: 'Read a table, a map or a text, and answer so it counts.' },
    ],
  },
]
const isSubject = (s: Screen): s is Subject['screen'] => s in TITLES
/** The ones with lessons. */
export const SUBJECTS: readonly Subject[] = GROUPS.flatMap((g) => g.of).filter((e): e is Subject => isSubject(e.screen))

/** What's next in a subject that's been started. The rest say nothing. */
export function saysNext(d: Derived, screen: Screen): string | null {
  if (!isSubject(screen)) return null
  if (!TITLES[screen].some(({ id }) => d.marks[id] || d.cards[id])) return null
  const up = nextOf(TITLES[screen], d)
  if (!up) return 'You’ve been through every lesson.'
  return `${d.marks[up.id]?.started !== undefined ? 'Started' : 'Next'}: ${up.title}`
}
