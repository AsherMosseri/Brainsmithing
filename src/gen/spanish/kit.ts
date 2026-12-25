// How a Spanish skill is written. Its sentences are strings a person can read
// down a page and check; make.ts turns them into questions.

import type { Person, Tense } from './conjugate.ts'

/** Choose what a form means, give a form in a sentence, put words in order, change a sentence, fix one, say one in Spanish. */
export type Kind = 'means' | 'form' | 'order' | 'change' | 'fix' | 'say'
export const KINDS: readonly Kind[] = ['means', 'form', 'order', 'change', 'fix', 'say']

/** Verbs that fit everyone, each with the rest of its sentence: every one of them goes with every person. */
export interface Drill {
  tense: Tense | 'have'
  /** "llegar | tarde a clase | got to class late". In English, "get|gets" where he and she differ, "was|were|was" for I, you and he. A verb in -se brings its pronoun, and ___ is where the verb goes when something stands before it. */
  verbs: readonly string[]
  /** Goes in front, or at the end: "ayer" with "yesterday". */
  when?: readonly [string, string]
  why?: string
  who?: readonly Person[]
}
export interface Skill {
  /** "es.g.gustar": it's in the log, so never renamed. */
  id: string
  title: string
  /** One short idea, 80 words at most. Spanish is between backticks. */
  idea: string
  /** The idea in a sentence, for the first hint. */
  hint: string
  /** "Spanish = English", two or three. */
  examples: readonly string[]
  /** "English = pattern # why" (pattern.ts), or "English = pattern ~ pattern # why", where what's after the ~ is right too but not what the lesson is after. Each one is a sentence to say, to put in order, and where it has a target, to fill in and to fix. */
  lines: readonly string[]
  /** "What to do | the sentence | pattern # why". */
  change?: readonly string[]
  /** "Question | sentence | right | wrong | wrong # why". */
  means?: readonly string[]
  drill?: Drill
  /** A missing accent always counts here. */
  accents?: true
}
export interface Unit { title: string; skills: readonly Skill[] }
