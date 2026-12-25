// Spelling words: heard, or worked out from a sentence and a meaning, and
// typed. The bank is a file of its own, so nothing here works until
// loadSpellings() is done.

import { BLANK } from '../english/blank.ts'
import type { Problem, SpellAnswer, Tier } from '../mental/types.ts'
import { slips } from '../words/words.ts'
import type { Family, Spelling } from './kit.ts'

interface Loaded { families: readonly Family[]; words: ReadonlyMap<string, Spelling>; byId: ReadonlyMap<string, Family> }
let loaded: Loaded | null = null
let loading: Promise<void> | null = null
/** Fetches the bank once; a failed try can be made again. */
export function loadSpellings(): Promise<void> {
  loading ??= import('./bank/spellings.ts').then(
    ({ FAMILIES }) => { loaded = { families: FAMILIES, words: new Map(FAMILIES.flatMap((f) => f.words.map((w) => [w.id, w]))), byId: new Map(FAMILIES.map((f) => [f.id, f])) } },
    (e: unknown) => { loading = null; throw e },
  )
  return loading
}
export const spellingsLoaded = (): boolean => loaded !== null
function bank(): Loaded {
  if (!loaded) throw new Error('the spelling words aren’t loaded yet')
  return loaded
}
export const allFamilies = (): readonly Family[] => bank().families
export const findSpelling = (id: string): Spelling | undefined => bank().words.get(id)
export const findFamily = (id: string): Family | undefined => bank().byId.get(id)

/** Bump a word's version when its question changes. Anything not listed is at 1. */
const VERSIONS: Readonly<Record<string, number>> = {}
export const spellingVersion = (id: string): number => VERSIONS[id] ?? 1

export interface SpellProblem extends Omit<Problem, 'answer'> { answer: SpellAnswer }

/** The question for a word. For someone who can hear it, the voice says the word, the sentence, and the word again. */
export function makeSpelling(id: string): SpellProblem {
  const w = findSpelling(id)
  if (!w) throw new Error(`no spelling word ${id}`)
  const ask = `Spell the missing word. It means “${w.means}”.`
  return { tech: id, tier: 2 as Tier, decoy: false, params: { sentence: 0, ask }, prompt: `${w.before}${BLANK}${w.after} ${ask}`, expr: '', answer: { kind: 'spell', text: w.word, also: w.also, say: `${w.before}${w.word}${w.after}` }, b: 0 }
}

/** What to go by when there's nothing to hear: enough to know the word, without spelling it. */
export const firstLetter = (word: string): string => `It starts with “${word[0]}” and has ${word.length} letters.`

const tidy = (s: string) => s.trim().toLowerCase().replace(/^["'“]+|["'”.,]+$/g, '')
/** Right only when every letter is. A typed word nothing like the one asked for is a word misheard, not a misspelling, and isn't scored. */
export type SpellVerdict = 'right' | 'also' | 'wrong' | 'different'
export function judgeSpelling(a: SpellAnswer, typed: string): SpellVerdict {
  const t = tidy(typed), key = a.text.toLowerCase()
  if (t === key) return 'right'
  if (a.also.includes(t)) return 'also'
  return t && slips(t, key) > Math.ceil(key.length / 2) ? 'different' : 'wrong'
}

export type { Family, Spelling }
