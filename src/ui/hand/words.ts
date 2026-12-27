// What "Handwriting" says about a letter: one thing that's right, and one to
// try. Only what the judge measured, in a plain sentence, and never a grade.

import type { Letter } from '../../gen/hand/bank.ts'
import type { Good, Try, Verdict } from '../../subjects/hand/judge.ts'
import type { LineGood, LineTry, LineVerdict } from '../../subjects/hand/line.ts'

/** One line on where writing goes. */
export const PRIVATE = 'What you write stays on this device: your newest try of each letter and your newest fast copy. It isn’t synced, and isn’t in the backups you save.'
export const NO_POINTER = 'Drawing here needs a pen, a finger or a mouse. Without one, you can look at each letter and read how it’s written.'
export const TABLET = 'A phone works, and a tablet with a pen is nicer: it has room for a whole word.'
export const BOTH = 'Here are both. Look for yourself: there’s nothing here it can tell for sure.'

const GOOD: Readonly<Record<Good, string>> = {
  closed: 'The oval closes.', way: 'The strokes go the usual way.', line: 'It sits right on the line.', height: 'The height is right.', lean: 'The lean is right.', dot: 'The dot is in its place.',
}
export const goodSays = (g: Good): string => GOOD[g]

const HIGH = /[bdfhkltA-Z0-9]/
/** The one thing to try, for this letter. The mark on the drawing is where it is. */
export function trySays(what: Try, l: Letter): string {
  const cursive = l.hand === 'cursive', oval = /[acdgoqCGOQ0689e]/.test(l.ch)
  switch (what) {
    case 'cross': return /[EFHAI5]/.test(l.ch) ? 'One bar isn’t there yet.' : l.ch === 'x' || l.ch === 'X' ? 'It still needs its other slant.' : 'It still needs its cross.'
    case 'dot': return 'It still needs its dot.'
    case 'flipped': return 'This one faces the other way. Look at the model once more.'
    case 'way': return oval ? 'Go left first, then around. Yours starts to the right.' : 'Yours goes around the other way. Follow the arrows once.'
    case 'stem': return cursive && l.ch === l.ch.toLowerCase() ? 'Yours goes the other way. Start where the 1 is.' : 'Start at the top and come down. Yours goes up.'
    case 'order': return 'Make the stem first, then what hangs on it.'
    case 'open': return 'Close the oval. Yours has a gap here.'
    case 'eye': return 'Leave some room in the eye of the e.'
    case 'floats': return 'Bring it down to the base line. Yours ends a little above.'
    case 'sinks': return 'Stop at the base line. Yours goes a little below.'
    case 'small': return HIGH.test(l.ch) ? 'Go all the way up to the top line.' : 'Go all the way up to the middle line.'
    case 'tall': return HIGH.test(l.ch) ? 'Stop at the top line. Yours goes past it.' : 'Stop at the middle line. Yours goes past it.'
    case 'lean': return cursive ? 'Lean it to the right, like the model.' : 'Try it a little straighter.'
  }
}
const LINE_GOOD: Readonly<Record<LineGood, string>> = { line: 'It stays on the line.', height: 'The letters keep their size.', lean: 'The lean stays even.' }
const LINE_TRY: Readonly<Record<LineTry, string>> = {
  climbs: 'It climbs toward the end. Come back down to the base line.',
  drops: 'It sinks toward the end. Keep to the base line.',
  floats: 'Bring it down to the base line. Yours sits a little above.',
  sinks: 'Stop at the base line. Yours goes a little below.',
  small: 'Bring the small letters all the way up to the middle line.',
  tall: 'Stop the small letters at the middle line.',
  shrinks: 'The letters get smaller toward the end. Keep reaching the middle line.',
  grows: 'The letters grow toward the end. Keep them under the middle line.',
  lean: 'Lean them all the same way. This one stands apart.',
}
export function says(v: Verdict | null, l: Letter): string[] { return v?.good || v?.look ? [...(v.good ? [goodSays(v.good)] : []), ...(v.look ? [trySays(v.look.what, l)] : [])] : [BOTH] }
export function lineSays(v: LineVerdict | null): string[] { return v?.good || v?.look ? [...(v.good ? [LINE_GOOD[v.good]] : []), ...(v.look ? [LINE_TRY[v.look.what]] : [])] : [BOTH] }

/** Letters and numerals, without the spaces and the stops. */
export const letterCount = (text: string): number => text.replace(/[^A-Za-z0-9]/g, '').length
/** "52 letters a minute", over the time there was a pen on the paper, from the first stroke to the last. */
export const pace = (letters: number, ms: number): number => Math.round(letters / (Math.max(ms, 1000) / 60_000))
export const paceSays = (letters: number, ms: number): string => { const n = pace(letters, ms); return `About ${n} letter${n === 1 ? '' : 's'} a minute` }

/** Its name out loud: "lowercase a, cursive". */
export const nameOf = (l: Letter): string => `${/[0-9]/.test(l.ch) ? '' : l.ch === l.ch.toLowerCase() ? 'lowercase ' : 'capital '}${l.ch}${/[0-9]/.test(l.ch) ? '' : `, ${l.hand}`}`
