// What Today says of the plan: a short heading, a line or two under it, and the
// parts of the plan for the fold. Words only: the planner decides what there is.

import { cardById } from '../subjects/ftc/catalog.ts'
import type { Block, Plan } from '../engine/session.ts'
import { ENGLISH, isEnglish } from '../subjects/english/catalog.ts'
import { isMath, MATH } from '../subjects/math/catalog.ts'
import { READING } from '../subjects/reading/catalog.ts'
import { isSpelling, SPELLING } from '../subjects/spelling/catalog.ts'
import { TRIVIA } from '../subjects/trivia/catalog.ts'
import { isVocab, VOCAB } from '../subjects/words/catalog.ts'
import { WRITING } from '../subjects/writing/catalog.ts'
import { minutesText } from './format.ts'

const NAMES: Partial<Record<string, string>> = { [MATH]: 'math', [ENGLISH]: 'English', [VOCAB]: 'word parts', [SPELLING]: 'spelling', [READING]: 'reading', [WRITING]: 'writing' }
const reviewed = (id: string) => (isMath(id) ? 'math' : isEnglish(id) ? 'English' : isVocab(id) ? 'words' : isSpelling(id) ? 'spelling' : cardById.has(id) ? 'FTC' : 'mental math')

function nameOf(b: Block): string {
  // A review of one subject is that subject. One of several is only "reviews", so the line stays a line.
  if (b.kind === 'review') { const of = new Set(b.slots.map((x) => reviewed(x.tech))); return of.size === 1 ? [...of][0] : 'reviews' }
  return NAMES[b.subject ?? ''] ?? (b.kind === 'new' || b.kind === 'recall' || b.kind === 'dive' ? 'FTC' : 'mental math')
}

/** The plan's subjects in order, each once: "mental math, math, spelling, then a word and a fact". */
export function subjectsLine(blocks: readonly Block[]): string {
  const ends = blocks.filter((b) => b.kind === 'close').map((b) => (b.subject === TRIVIA ? 'a fact' : 'a word')).join(' and ')
  const all = [...new Set(blocks.filter((b) => b.kind !== 'close').map(nameOf)), ...(ends ? [ends] : [])]
  return all.length > 1 ? `${all.slice(0, -1).join(', ')}, then ${all.at(-1)}` : all.join()
}

const BED = 'It’s past your bedtime, so everything else keeps until tomorrow.'
const cap = (x: string) => x[0].toUpperCase() + x.slice(1)

export interface TodayWords {
  title: string
  /** The heading is only a length of time, so it's read out with "today" after it. */
  timed?: true
  /** Lines under the heading. */
  says: string[]
  /** "What's in it", a line each. */
  parts: string[]
}

export function todayWords({ plan, answered, done, paused }: {
  plan: Plan
  /** A session is waiting, with this many answers in. */
  answered?: number
  /** A session has ended today. */
  done: boolean
  /** "Pause new material" is on. */
  paused: boolean
}): TodayWords {
  if (answered !== undefined) {
    return { title: answered ? `Paused, ${answered === 1 ? '1 answer' : `${answered} answers`} in.` : 'Paused before the first answer.', says: ['It picks up exactly where you stopped, any time today.', ...(plan.mode === 'light' ? [BED] : [])], parts: [] }
  }
  const nothing = plan.blocks.length === 0, about = minutesText(plan.minutes), parts = (plan.parts ?? []).map(cap)
  if (plan.mode === 'light') {
    // Three kinds of card or more would be a list to read at bedtime, so they're only "reviews", with the list in the fold.
    const kinds = parts.join().split(/, | and /), many = kinds.length > 2, some = `${many ? 'reviews' : parts.join()}, then done for today.`, list = many ? kinds : []
    if (done) return { title: 'Done for today.', says: ['It’s past your bedtime, so this keeps until tomorrow.', ...(nothing ? [] : [`There’s a light review if you want it. ${about}: ${some}`])], parts: list }
    if (nothing) return { title: 'Done for today.', says: ['Nothing is due, and it’s past your bedtime. This keeps until tomorrow.'], parts: [] }
    return { title: 'Light review', says: [`${about}: ${some}`, BED], parts: list }
  }
  const also = [...(plan.calm ? ['Nothing new tonight.'] : []), ...(paused ? ['New material is paused in Settings. Reviews still come due.'] : [])]
  if (nothing) return { title: done ? 'Done for today.' : 'Nothing to do today.', says: ['This keeps until tomorrow.', ...also], parts: [] }
  if (plan.mode === 'first') {
    return { title: 'First, what you already know', says: [`${about}: a quick mental-math check${plan.blocks.length > 1 ? ', then your first trick' : ''}.`, ...also], parts: [] }
  }
  const subjects = subjectsLine(plan.blocks), left = plan.left ? [`Catching up takes about ${plan.left} sessions, this one included.`] : []
  if (done) return { title: 'Done for today.', says: ['Anything more is extra.', `Another is ${about[0].toLowerCase()}${about.slice(1)}: ${subjects}.`, ...also], parts }
  if (plan.calm || plan.left) return { title: plan.calm ? 'Winding down' : 'Catching up', says: [`${about}: ${subjects}.`, ...left, ...also], parts }
  return { title: about, timed: true, says: [cap(subjects), ...(plan.solid ? ['Everything else is solid, so that’s all for today.'] : []), ...also], parts }
}
