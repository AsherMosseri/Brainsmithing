// "Go on with Java", on Today: which subject was used last, and what's next in
// it. The lessons' files are never fetched for this. The page's name and what
// its skills' ids start with are in the main file already, which one was used
// last and what's due come from the fold, and only the next lesson's name needs
// titles.ts, a small file fetched once a subject has been started.

import type { Screen } from '../../app/router.ts'
import { dayStart } from '../../engine/day.ts'
import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { JAVA } from '../../gen/java/java.ts'
import { EARS } from '../../gen/listening/listening.ts'
import { PLAIN } from '../../gen/plain/subjects.ts'
import { SPANISH } from '../../gen/spanish/spanish.ts'
import { nextOf } from '../../subjects/lessons/order.ts'
import type { TITLES } from './titles.ts'

export interface LessonPage { screen: Screen & keyof typeof TITLES; name: string; prefix: string }
/** Every page of lessons: the Lessons page's own list (subjects.ts), without its lines. next.test.tsx holds the two together. */
export const PAGES: readonly LessonPage[] = [{ screen: 'java', name: 'Java', prefix: JAVA }, { screen: 'spanish', name: 'Spanish', prefix: SPANISH }, ...PLAIN, ...EARS]
const FIRST = ['Java', 'Spanish', 'history']
/** "Java, Spanish, history and 19 more" */
export const LESSONS_LINE = `${FIRST.join(', ')} and ${PAGES.length - FIRST.length} more`

/** In a sentence: "Go on with clear thinking", and "with Spanish by ear". */
const spoken = (name: string) => (/^(Java|Spanish|Italian|SAT)\b/.test(name) ? name : name[0].toLowerCase() + name.slice(1))

let titles: typeof TITLES | null = null
export const titlesLoaded = (): boolean => titles !== null
export const loadTitles = async (): Promise<void> => { titles = (await import('./titles.ts')).TITLES }

export type To = 'lesson' | 'practice'
export interface GoOn {
  screen: LessonPage['screen']
  /** "Go on with Java" */
  label: string
  to: To
  /** The lesson's name, or "Practice". Null until the names are here. */
  line: string | null
}

/**
 * The lesson subject used last, and what's next there: a lesson that was left
 * part-way, then practice if any is due, then the next lesson. Null before any
 * has been started.
 */
export function goOn(d: Derived, today: number): GoOn | null {
  let page: LessonPage | null = null, last = 0
  const used = (id: string, at: number) => {
    if (at <= last) return
    const p = PAGES.find((x) => id.startsWith(x.prefix))
    if (p) { page = p; last = at }
  }
  for (const [id, s] of Object.entries(d.skills)) used(id, s.lastT)
  // Started, and nothing answered yet: a mark has its day and not its time.
  for (const [id, m] of Object.entries(d.marks)) if (m.started !== undefined) used(id, dayStart(m.started).getTime())
  if (!page) return null
  const { screen, name, prefix } = page as LessonPage
  const part = Object.keys(d.marks).some((id) => id.startsWith(prefix) && d.marks[id].started !== undefined && !d.cards[id])
  const due = Object.entries(d.cards).some(([id, c]) => id.startsWith(prefix) && isDue(c, today) && !reviewedToday(c, today))
  const up = titles && nextOf(titles[screen], d), to: To = (due && !part) || (titles && !up) ? 'practice' : 'lesson'
  return { screen, label: `Go on with ${spoken(name)}`, to, line: to === 'practice' ? 'Practice' : up ? up.title : null }
}

/** What Today asked a page to open with, until the page takes it. */
let asked: { screen: Screen; to: To } | null = null
export const askOn = (x: { screen: Screen; to: To } | null): void => { asked = x }
export function takeOn(screen: Screen): To | null {
  if (asked?.screen !== screen) return null
  const { to } = asked
  asked = null
  return to
}
