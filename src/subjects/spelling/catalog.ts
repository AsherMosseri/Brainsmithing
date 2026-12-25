// Spelling as the planner sees it: which words have been tried, which are
// being learned, and which family is next. It reads the log alone, so a day can
// be planned before the bank has been fetched.
//
// A word's life: heard once. Spelled right, it's "placed" and never asked
// again. Missed, it gets a card (Again), comes back in the same session, and
// then whenever FSRS says.

import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { Grade } from '../../engine/grades.ts'
import type { Slot } from '../../engine/session.ts'
import type { NewEv } from '../../sync/events.ts'
import { allFamilies, findFamily, findSpelling, spellingsLoaded, spellingVersion } from '../../gen/spelling/spelling.ts'

export const SPELLING = 'sp'
/** The skill every spelling answer is logged under. */
export const SPELLING_SKILL = 'sp.words'
export const isSpelling = (id: string) => id.startsWith('sp.')
export const isFamily = (id: string) => id.startsWith('sp.f.')
export const isSpellingWord = (id: string) => isSpelling(id) && !isFamily(id) && id !== SPELLING_SKILL

/** How many words the bank has (checked by a test). */
export const SPELLING_COUNT = 293
/** Seconds to hear a word, type it and read what's said about it; and to read a family's idea. */
export const SPELL_S = 15, IDEA_S = 20
/** New words in a session's turn at spelling, and how long that takes. */
export const TURN_WORDS = 5, TURN_S = IDEA_S + TURN_WORDS * SPELL_S + 20
/** Days from one turn to the next. */
export const TURN_EVERY = 3
/** With this many missed words waiting, no new ones are tried. */
export const PILE = 4
/** Missed words that come ahead of other subjects in a review, by the session's length. Room the others leave goes to more. */
export const FIRST_IN_REVIEW = { 10: 1, 20: 2, 30: 3 } as const
/** Words in a sitting from the games list. */
export const SITTING_WORDS = 8

const tried = (d: Derived): string[] => Object.keys(d.marks).filter((id) => isSpellingWord(id) && (d.marks[id].started !== undefined || d.marks[id].placed !== undefined))
/** Words with a card: missed when they were tried. */
export const learningSpell = (d: Derived): string[] => Object.keys(d.cards).filter(isSpellingWord)

/** Missed words to review, the longest due first. */
export const dueSpell = (d: Derived, today: number): string[] => learningSpell(d)
  .filter((id) => isDue(d.cards[id], today) && !reviewedToday(d.cards[id], today))
  .sort((a, b) => d.cards[a].dueDay - d.cards[b].dueDay || (a < b ? -1 : 1))

/** Whether a session today would try new words, if there's time for it. */
export function spellToday(d: Derived, today: number): boolean {
  const last = d.marks[SPELLING]?.dives?.at(-1)
  return (last === undefined || today - last >= TURN_EVERY) && tried(d).length < SPELLING_COUNT && dueSpell(d, today).length <= PILE
}

/** The next family and up to `n` of its untried words: the family longest untouched, in the bank's order. Needs the bank. */
export function nextSpelling(d: Derived, n: number): { family: string; words: string[] } | null {
  const lastDay = (ids: string[]) => Math.max(-1, ...ids.map((id) => d.marks[id]?.started ?? d.marks[id]?.placed ?? -1))
  const open = allFamilies().map((f) => ({ family: f.id, last: lastDay(f.words.map((w) => w.id)), words: f.words.map((w) => w.id).filter((id) => d.marks[id] === undefined && d.cards[id] === undefined) })).filter((f) => f.words.length)
  const next = open.reduce<typeof open[number] | null>((best, f) => (best && best.last <= f.last ? best : f), null)
  return next && { family: next.family, words: next.words.slice(0, n) }
}

/** One place in a sitting from the games list: a missed word, a new one (with its family's idea first, where it changes), or one missed just now. */
export interface Sat { word: string; how: 'review' | 'try' | 'retry'; idea?: string }
/** A sitting: up to half on missed words that are due, then new ones. */
export function sittingWords(d: Derived, today: number): Sat[] {
  const due = dueSpell(d, today).filter((id) => findSpelling(id)), next = nextSpelling(d, SITTING_WORDS)
  const back = due.slice(0, next ? SITTING_WORDS / 2 : SITTING_WORDS)
  return [...back.map((word): Sat => ({ word, how: 'review' })), ...(next?.words.slice(0, SITTING_WORDS - back.length) ?? []).map((word, i): Sat => ({ word, how: 'try', ...(i ? {} : { idea: next!.family }) }))]
}
/** What an answer in a sitting leaves in the log: the same as in a session. */
export function sittingEvents(d: Derived, x: Sat, resp: string, ok: boolean, ms: number, vis: boolean, today: number): NewEv[] {
  const card = d.cards[x.word], fresh = card !== undefined && isDue(card, today) && !reviewedToday(card, today)
  const g = x.how === 'retry' ? (ok && d.lastAgain[x.word] === today ? Grade.Good : null) : x.how === 'review' ? (fresh ? (ok ? Grade.Good : Grade.Again) : null) : ok || card ? null : Grade.Again
  return [
    { k: 'rv', card: x.word, item: x.word, skill: SPELLING_SKILL, b: 0, cv: spellingVersion(x.word), g, ok, ms: Math.round(ms), vis, blk: x.how === 'retry' ? 'retry' : x.how === 'review' ? 'review' : 'dive', resp },
    ...(x.how === 'try' && !card ? [{ k: 'mk', skill: x.word, mark: ok ? 'placed' : 'started' } as const] : []),
  ]
}

/** A session's turn: the family's idea, then its words. */
export function turnSlots(d: Derived): Slot[] {
  const next = spellingsLoaded() ? nextSpelling(d, TURN_WORDS) : null
  return next ? [{ tech: next.family, role: 'explain' }, ...next.words.map((tech): Slot => ({ tech, role: 'try' }))] : []
}

/** Whether this version of the app has a word or family (always, while the bank isn't there to ask). */
export const knownSpelling = (id: string): boolean => id === SPELLING || id === SPELLING_SKILL || !spellingsLoaded() || (isFamily(id) ? findFamily(id) : findSpelling(id)) !== undefined

export const titleSpelling = (id: string): string | undefined => !isSpelling(id) ? undefined : id === SPELLING_SKILL ? 'Spelling' : isFamily(id) ? (spellingsLoaded() ? findFamily(id)?.title : undefined) ?? 'Spelling' : id.slice(3)
