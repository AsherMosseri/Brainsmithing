// What the longer reads and the letters to answer say about themselves.

import type { Channel, Level, ReadKind, You } from '../../gen/cartas/kit.ts'

export const READS_NAME = 'Longer reads', LETTERS_NAME = 'Write back'
export const KINDS: Readonly<Record<ReadKind, string>> = {
  sign: 'A sign', notice: 'A notice', recipe: 'A recipe', messages: 'Messages', label: 'A museum label', review: 'A review', news: 'A news story', match: 'A match report',
  instructions: 'An instruction sheet', interview: 'An interview', story: 'A very short story', column: 'An advice column', notes: 'Notes on a wall',
}
export const BY: Readonly<Record<Channel, string>> = { email: 'An email', message: 'A message', note: 'A note' }
export const LEVELS: Readonly<Record<Level, string>> = { 1: 'In the present', 2: 'With the past', 3: 'With wishes and doubts' }
export const YOU: Readonly<Record<You, string>> = { tú: '`tú`', usted: '`usted`', ustedes: '`ustedes`' }

export const LATE = 'It’s late enough that this is done for today. It keeps until tomorrow.'
/** Said once, on the page and nowhere else. */
export const JUDGE = 'You’re the judge. The app gives no grade here.'
export const KEPT = 'What you write stays on this device until you clear it. It isn’t sent anywhere.'
export const NOT_KEPT = 'This device isn’t saving right now. Copy your answer somewhere safe before you leave.'
