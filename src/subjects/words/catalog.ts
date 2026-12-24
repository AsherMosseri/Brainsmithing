// Vocabulary as the planner sees it: which words are being learned, known or
// due, and which one is next. It reads the log alone, so a day can be planned
// before the word bank has been fetched; only choosing the next word needs it.
//
// A word's life: met at a session's close ("started"), typed from its meaning
// from the next day on (the first typed review makes its card), then whenever
// FSRS says. One its learner already knew is "placed" and never comes back
// unless they ask for it.

import type { Derived } from '../../engine/fold.ts'
import { isDue, reviewedToday } from '../../engine/fsrs.ts'
import { allParts, allWords, findPart, findWord } from '../../gen/words/words.ts'

/** The subject: its ability estimate is its own, apart from English's grammar. */
export const VOCAB = 'vo'
/** The skill every word's answers are logged under. Word parts each have their own. */
export const WORDS_SKILL = 'vo.words'
export const isVocab = (id: string) => id.startsWith('vo.')
export const isPart = (id: string) => id.startsWith('vo.p.')
export const isWord = (id: string) => isVocab(id) && !isPart(id) && id !== WORDS_SKILL

/** How many words the bank has (checked by a test), so the plan knows when they have run out without fetching it. */
export const WORD_COUNT = 393
/** Seconds to read a sentence, type its word and read what's said about it; to choose one; to read about a word part; and for the close. */
export const WORD_S = 20, CHOICE_S = 20, PART_S = 25, CLOSE_S = 45
/** Words a day that can be passed over as known already. */
export const KNOWN_A_DAY = 2

/** Its place in time: the day its first typed review comes, then its card's day. */
export const wordDue = (d: Derived, id: string): number => d.cards[id]?.dueDay ?? (d.marks[id]?.started ?? Infinity) + 1

/** Words ever met, or said to be known already, in no order. */
const marked = (d: Derived): string[] => Object.keys(d.marks).filter((id) => isWord(id) && (d.marks[id].started !== undefined || d.marks[id].placed !== undefined))
/** Words being learned or known through reviews: met, and not only passed over. */
export const metWords = (d: Derived): string[] => marked(d).filter((id) => d.marks[id].started !== undefined || d.cards[id] !== undefined)
export const passedOver = (d: Derived): string[] => marked(d).filter((id) => d.marks[id].started === undefined && d.cards[id] === undefined)

/** Words to review, the longest due first. */
export function dueVocab(d: Derived, today: number): string[] {
  return metWords(d).filter((id) => { const c = d.cards[id]; return c ? isDue(c, today) && !reviewedToday(c, today) : wordDue(d, id) <= today })
    .sort((a, b) => wordDue(d, a) - wordDue(d, b) || (a < b ? -1 : 1))
}

/** Whether a session today ends with a new word: one a day, while there are any. */
export const meetsToday = (d: Derived, today: number): boolean => marked(d).length < WORD_COUNT && !marked(d).some((id) => d.marks[id].started === today && d.marks[id].placed === undefined)

/** The next word to meet, in the bank's order; undefined once they've all been met. Needs the bank. */
export const nextWord = (d: Derived): string | undefined => allWords().find((w) => d.marks[w.id]?.started === undefined && d.marks[w.id]?.placed === undefined && d.cards[w.id] === undefined)?.id
/** Whether "I know this one" can still be used today. */
export const canPass = (d: Derived, today: number): boolean => passedOver(d).filter((id) => d.marks[id].placed === today).length < KNOWN_A_DAY

/** Word parts taught so far, and the next ones to teach. Need the bank. */
export const taughtParts = (d: Derived): string[] => allParts().map((p) => p.id).filter((id) => d.marks[id]?.started !== undefined)
export const newParts = (d: Derived): string[] => allParts().map((p) => p.id).filter((id) => d.marks[id]?.started === undefined)

/** Whether this version of the app has a word or part (always, while the bank isn't there to ask). */
export const known = (id: string): boolean => !isVocab(id) || (isPart(id) ? findPart(id) : findWord(id)) !== undefined

export const titleVocab = (id: string): string | undefined => !isVocab(id) ? undefined : id === WORDS_SKILL ? 'Vocabulary' : isPart(id) ? `The word part “${findPart(id)?.shown ?? id.slice(5)}”` : id.slice(3)
