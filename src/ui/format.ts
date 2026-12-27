// Words and numbers as the screens show them.

import { display } from '../app/keypad.ts'
import type { BlockKind } from '../engine/session.ts'
import { titleOf, type SelfRating } from '../subjects/items.ts'
import { ENGLISH } from '../subjects/english/catalog.ts'
import { MATH } from '../subjects/math/catalog.ts'
import { READING } from '../subjects/reading/catalog.ts'
import { SPELLING } from '../subjects/spelling/catalog.ts'
import { TRIVIA } from '../subjects/trivia/catalog.ts'
import { WRITING } from '../subjects/writing/catalog.ts'
import { VOCAB } from '../subjects/words/catalog.ts'

const yesNo = (a: string) => a === 'yes' || a === 'no'
/** An answer as typed or keyed ("-1234.5" or "−1234.5" -> "−1,234.5", "(3, -2)" -> "(3, −2)"); yes and no stay lower case, mid-sentence. */
export const shown = (a: string) => (yesNo(a) ? a : a.startsWith('(') ? a.replace(/-/g, '−') : display(a.replace('-', '−')))

/** The verdict after a miss, with the right answer. */
export const missText = (answer: string) => (yesNo(answer) ? `Not quite. The answer is ${answer}.` : `Not quite. It’s ${shown(answer)}.`)
/** What was answered, under a miss. */
export const yoursText = (resp: string, marked = false) => (yesNo(resp) ? `You chose ${resp}.` : `You ${marked ? 'marked' : 'wrote'} ${shown(resp)}.`)

/** Marks a screen reader may skip, said as words, for choices that differ in nothing else: "lights comma and the". Null when the letters alone tell the choices apart. */
export function marksAloud(options: readonly string[]): string[] | null {
  const bare = options.map((o) => o.toLowerCase().replace(/’/g, '').replace(/[^a-z0-9]+/g, ' ').trim())
  if (new Set(bare).size === options.length) return null
  // A capital is said only where it's the difference.
  const cased = new Set(options.map((o) => o.toLowerCase())).size < options.length
  return options.map((o) => o.replace(/[A-Z](?=[a-z])/g, (c) => (cased ? ` capital ${c}` : c))
    .replace(/[,;:.?“”’—()…]|(?<=[a-z])-(?=[a-z])/gi, (m) => ` ${SPOKEN[m]} `).replace(/ +/g, ' ').trim())
}
const SPOKEN: Record<string, string> = { ',': 'comma', ';': 'semicolon', ':': 'colon', '.': 'period', '?': 'question mark', '“': 'open quote', '”': 'close quote', '’': 'apostrophe', '—': 'dash', '(': 'open parenthesis', ')': 'close parenthesis', '…': 'dot dot dot', '-': 'hyphen' }

const WEEK = 7 * 86_400_000
/** The backup nudge: since this device's last backup, or that it has never saved one. */
export function backupText(lastBackup: number | null, now: number): string {
  if (lastBackup === null) return 'This device hasn’t saved a backup yet.'
  const weeks = Math.max(2, Math.floor((now - lastBackup) / WEEK))
  return `It’s been ${weeks} weeks since this device saved a backup.`
}

export const longDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export const minutesText = (m: number) => (m <= 1 ? 'About a minute' : `About ${m} minutes`)

export { titleOf }

export function blockLabel(kind: BlockKind, tech?: string, subject?: string): string {
  // Math names are longer than a phone's header has room for; the screen names the skill itself.
  if (subject === MATH && kind !== 'check') return kind === 'lesson' ? 'Math lesson' : kind === 'rebuild' ? 'Refresher' : 'Math practice'
  if (subject === ENGLISH) return kind === 'lesson' ? 'English lesson' : kind === 'rebuild' ? 'Refresher' : kind === 'check' ? 'English check' : 'English practice'
  if (subject === VOCAB) return kind === 'close' ? 'Word of the day' : 'Word parts'
  if (subject === SPELLING) return 'Spelling'
  if (subject === READING) return 'Reading'
  if (subject === WRITING) return 'Writing'
  if (subject === TRIVIA) return 'One quick fact'
  switch (kind) {
    case 'baseline': return 'Getting a baseline'
    case 'warmup': return 'Warm-up'
    case 'review': return 'Review'
    case 'lesson': return tech ? `New: ${titleOf(tech)}` : 'New trick'
    case 'practice': return 'Practice'
    case 'rebuild': return tech ? `Refresher: ${titleOf(tech)}` : 'Refresher'
    case 'new': return 'New FTC cards'
    case 'dive': return 'FTC practice'
    case 'recall': return 'Quick check'
    case 'check': return 'Math check'
    case 'close': return 'Word of the day'
  }
}

export const pct = (x: number) => `${Math.round(x * 100)}%`

/** What rating yourself says. */
export const RATING_LABEL: Record<SelfRating, string> = { got: 'Got it', close: 'Close', missed: 'Missed' }
/** Under a spelling pattern's idea. */
export const FAMILY_NOTE = 'A few words like this come next. Spell one right and it’s done for good; the ones you miss come back in reviews.'
/** A typed word nothing like the spelling word asked for. */
export const MISHEARD = 'That’s a different word from this one, so it isn’t counted. Go by the sentence and the meaning, then try again.'

/** A short explanation as its sentences, to set one to a line. A stop inside backticks is part of the math. */
export function sentences(text: string): string[] {
  const out: string[] = []
  let from = 0
  for (const m of text.matchAll(/(?<=[.?][”)]?)(?<!\b(?:[A-Z]\.[A-Z]|Mr|Mrs|Ms|Dr|St|Jr|No|vs)\.) (?=[A-Z`$(“¿¡\d])/g)) {
    if ((text.slice(0, m.index).split('`').length - 1) % 2) continue
    out.push(text.slice(from, m.index))
    from = m.index + 1
  }
  return [...out, text.slice(from)]
}

/** About this many words to a paragraph, four or five lines on a phone, and this many sentences: more short ones than that read as a list with no list. */
const PARAGRAPH = 28, SENTENCES = 3
/** What a line that's one of a list starts with. */
export const ITEM = '- '

/**
 * A longer explanation as short paragraphs, so that no lesson opens with a wall
 * of text. Sentences stay whole. A line of its own starting "- " is one of a
 * list, and stays as it is, mark and all.
 */
export function paragraphs(text: string): string[] {
  const words = (s: string) => s.split(' ').length
  return text.split('\n').flatMap((line) => {
    if (line.startsWith(ITEM)) return [line]
    const out: string[][] = []
    for (const s of sentences(line)) {
      const last = out.at(-1)
      if (last && last.length < SENTENCES && words(last.join(' ')) + words(s) <= PARAGRAPH) last.push(s)
      else out.push([s])
    }
    return out.map((p) => p.join(' '))
  })
}
