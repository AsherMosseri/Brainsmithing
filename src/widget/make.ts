// /widget.json, from the app's own content and a date. Nothing here reads the
// clock or the network, and nothing knows of anyone's progress.

import { pathOf, type Screen } from '../app/router.ts'
import { rng } from '../engine/rng.ts'
import { makeFact, type Fact } from '../gen/trivia/trivia.ts'
import type { Word } from '../gen/words/words.ts'
import type { NewsLine } from './news.ts'
import { APP_URL, dayNumber, dayOf, DAYS, faultsIn, MOST_BYTES, NEWS, ROOM, type Widget, type WidgetQuestion, type WidgetWord } from './shape.ts'
import type { SubjectLine } from './subjects.ts'

export interface Banks { words: readonly Word[]; facts: readonly Fact[]; subjects: readonly SubjectLine[]; news: readonly NewsLine[] }

const NOTE = 'After the last day, use days[(whole days since days[0].date) mod days.length].'
const urlOf = (s: Screen): string => APP_URL + pathOf(s)
const POS: Readonly<Record<Word['pos'], string>> = { v: 'verb', n: 'noun', adj: 'adjective' }

/** A word as it's shown when it's met: its first sense and its first example. */
function wordOf(w: Word): WidgetWord {
  const e = w.examples[0]
  return { word: w.word, pos: POS[w.pos], ...(w.say ? { say: w.say } : {}), meaning: w.means, example: e ? e.before + e.form + e.after : '', url: urlOf('home') }
}
/** A fact as a question, its choices in an order that's the date's own. */
function questionOf(f: Fact, day: number): WidgetQuestion {
  const { options, text } = makeFact(f.id, day).answer
  return { subject: 'Trivia', prompt: f.ask, choices: options.map((o) => o.text), answer: options.findIndex((o) => o.text === text), why: f.why, url: urlOf('games') }
}
/** Short enough for a small screen (ROOM). */
export const fits = (f: Fact): boolean => f.ask.length <= ROOM.prompt && f.why.length <= ROOM.why && [f.right, ...f.wrong].every((c) => c.length <= ROOM.choice)

export const wordFits = (w: Word): boolean => w.means.length <= ROOM.meaning

/**
 * The bank in one mixed order, the same at every build, so a date's place in it
 * depends on the date alone and nothing comes back until all the rest have come.
 * It's mixed because the app teaches in the bank's order: the learner's next word
 * is left for the app, but for a rare chance.
 */
function mixed<T>(what: string, all: readonly T[], order = rng(`widget:${what}`).shuffle(all), from = 0): (day: number) => T {
  if (all.length < DAYS) throw new Error(`widget.json: the bank has ${all.length} ${what} to show, and it takes ${DAYS}`)
  return (day) => order[(day - from) % order.length]
}
/**
 * The bank had 393 words when a phone was last given its days, up to February
 * 24, 2027. Those days keep their words. From then on the words added since are
 * mixed in with the old ones that hadn't had their turn.
 */
const FIRST_WORDS = 393, TURN = 20_590, GIVEN = 284
function wordOrder(words: readonly Word[]): Word[] {
  const given = rng('widget:words').shuffle(words.slice(0, FIRST_WORDS).filter(wordFits)).slice(0, GIVEN), had = new Set(given)
  return [...given, ...rng('widget:more words').shuffle(words.filter((w) => wordFits(w) && !had.has(w)))]
}

export function makeWidget({ words, facts, subjects, news }: Banks, built: Date): Widget {
  const word = mixed('words', words.filter(wordFits), wordOrder(words), TURN), fact = mixed('questions', facts.filter(fits)), first = dayNumber(built) - 1
  return {
    v: 1, app: 'Brainsmithing', url: APP_URL, built: built.toISOString(), note: NOTE,
    subjects: subjects.map(({ name, count, unit, line, screen }) => ({ name, count, unit, line, url: urlOf(screen) })),
    news: news.slice(0, NEWS).map(({ date, title, detail, screen }) => ({ date, title, detail, url: urlOf(screen) })),
    // From the day before, for whoever's day hasn't turned yet.
    days: Array.from({ length: DAYS }, (_, i) => first + i).map((n) => ({ date: dayOf(n), word: wordOf(word(n)), question: questionOf(fact(n), n) })),
  }
}

/** The file's text. Throws, and so fails the build, when anything is missing or too long. */
export function toJson(w: Widget): string {
  const faults = faultsIn(w), json = JSON.stringify(w), bytes = new TextEncoder().encode(json).length
  if (bytes > MOST_BYTES) faults.push(`it’s ${bytes} bytes, over ${MOST_BYTES}`)
  if (faults.length) throw new Error(`widget.json: ${faults.join('; ')}`)
  return json
}
