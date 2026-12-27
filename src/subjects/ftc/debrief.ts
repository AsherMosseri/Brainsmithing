// After the match: four short answers, kept the way the evidence log is
// (evidence.ts). Each one is a settings event keyed by entry
// (`ftc.debrief.<id>`), so a deleted one is null, and they go where the
// learner's other settings go. They live only in the learner's own log.

import { dayText, newId } from './evidence.ts'
import { cleanDate } from './team.ts'

export { dayText, newId }

/** The four questions, in order, and what each starts with once it's copied. */
export const QUESTIONS = [
  { key: 'meant', ask: 'What did we mean to do?', help: 'The plan, before anything went wrong.', copied: 'Plan' },
  { key: 'happened', ask: 'What really happened?', help: 'What somebody watching would have seen.', copied: 'What happened' },
  { key: 'why', ask: 'Why?', help: 'The part that was ours.', copied: 'Why' },
  { key: 'change', ask: 'What’s the one thing to change?', help: 'Small enough for the next match.', copied: 'Next time' },
] as const
export type Key = (typeof QUESTIONS)[number]['key']

export const PREFIX = 'ftc.debrief.'
/** A few sentences. Four that are nearly this long are more than one evidence entry holds, and its form says so. */
export const MAX_ANSWER = 200

export type Answers = Record<Key, string>
export interface Entry extends Answers {
  /** YYYY-MM-DD: the day of the match. */
  day: string
}
export interface Debrief extends Entry {
  id: string
  /** When it was last saved, for ordering entries on the same day. */
  t: number
}

export const BLANK: Answers = { meant: '', happened: '', why: '', change: '' }

/** A stored or typed entry, checked and trimmed; null if it isn't one. One answer is enough: a match can be over before there's time for four. */
export function cleanDebrief(v: unknown): Entry | null {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const day = typeof o.day === 'string' ? cleanDate(o.day) : null
  if (!day) return null
  const out = { day, ...BLANK }
  for (const { key } of QUESTIONS) {
    const x = o[key]
    if (x === undefined) continue
    if (typeof x !== 'string' || x.trim().length > MAX_ANSWER) return null
    out[key] = x.trim()
  }
  return QUESTIONS.some(({ key }) => out[key]) ? out : null
}

type Folded = Readonly<Record<string, { val: unknown; t: number } | undefined>>
/** Every one, newest day first (then the latest saved). */
export function debriefsOf(settings: Folded): Debrief[] {
  const out: Debrief[] = []
  for (const [key, s] of Object.entries(settings)) {
    if (!key.startsWith(PREFIX) || !s) continue
    const e = cleanDebrief(s.val)
    if (e) out.push({ ...e, id: key.slice(PREFIX.length), t: s.t })
  }
  return out.sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1))
}

const ended = (x: string) => (/[.!?…”]$/.test(x) ? x : `${x}.`)
/** The answers that were given, as one evidence entry's text. */
export const forEvidence = (e: Answers): string => QUESTIONS.flatMap(({ key, copied }) => (e[key].trim() ? [`${copied}: ${ended(e[key].trim())}`] : [])).join(' ')
