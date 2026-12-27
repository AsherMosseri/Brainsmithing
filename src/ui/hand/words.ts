// What "Handwriting" says about a letter: one thing that's right, and one to
// try. Only what the judge measured, in a plain sentence, and never a grade.

import { ways, type Letter } from '../../gen/hand/bank.ts'
import { trail } from '../../gen/hand/curve.ts'
import type { Good, Try, Verdict } from '../../subjects/hand/judge.ts'
import type { LineGood, LineTry, LineVerdict } from '../../subjects/hand/line.ts'

/** One line on where writing goes. */
export const PRIVATE = 'What you write stays on this device: your newest try of each letter and your newest fast copy. It isn’t synced, and isn’t in the backups you save.'
export const NO_POINTER = 'Drawing here needs a pen, a finger or a mouse. Without one, you can look at each letter and read how it’s written.'
export const TABLET = 'A phone works, and a tablet with a pen is nicer: it has room for a whole word.'
export const BOTH = 'Here are both. The app can’t tell with this one, so look for yourself.'

const GOOD: Readonly<Record<Good, string>> = {
  closed: 'The oval closes.', way: 'The strokes go the usual way.', line: 'It sits right on the line.', height: 'The height is right.', lean: 'The lean is right.', dot: 'The dot is in its place.',
}
/** What closes, in a letter that does: around to the left it's an oval, and off a stem or in two rounds it isn't. */
const ROUND = /[bpBDP689]/
export const goodSays = (g: Good, l?: Letter): string => (g === 'closed' && l && ROUND.test(l.ch) ? 'The round part closes.' : GOOD[g])

/** How far up and down the model goes, without its dot. What's said of a letter's height and its tail comes from here, so it can't be at odds with it. */
function reach(l: Letter): { top: number; foot: number } {
  const ys = ways(l)[0].strokes.filter((s) => s.kind !== 'dot').flatMap((s) => trail(s.of)).map((p) => p.y)
  return { top: Math.max(...ys), foot: Math.min(...ys) }
}
/** Where a stroke that comes down begins, as the letter's own steps have it. */
const startsAt = (y: number) => (y > 194 ? 'at the top line' : y > 170 ? 'near the top line' : y > 112 ? 'above the middle line' : 'at the middle line')
/** The one thing to try, for this letter. The mark on the drawing is where it is. Nothing it says may go against the letter's own steps. */
export function trySays(what: Try, l: Letter, from?: number): string {
  const cursive = l.hand === 'cursive', { top, foot } = reach(l), tail = foot < -60
  switch (what) {
    case 'cross':
      if (l.ch === 'Q') return cursive ? 'It still needs its small wave.' : 'It still needs its short slant.'
      if (cursive && l.ch === 'T') return 'It still needs the wave along the top.'
      if (cursive && l.ch === 'F') return 'One part isn’t there yet.'
      return /[EFHAI5]/.test(l.ch) ? 'One bar isn’t there yet.' : l.ch === 'x' || l.ch === 'X' ? 'It still needs its other slant.' : 'It still needs its cross.'
    case 'dot': return 'It still needs its dot.'
    case 'flipped': return 'This one faces the other way. Look at the model once more.'
    case 'way':
      if (l.ch === 'e') return 'Start across to the right, then go up and around.'
      return !/\bleft,?( and)?( all the way)? around/.test(l.steps) ? 'Yours goes the other way.' : cursive ? 'From the top, go left and around. Yours goes the other way.' : 'Go left first, then around. Yours goes the other way.'
    case 'stem': return `Start ${startsAt(from ?? top)} and come down. Yours goes up.`
    case 'order': return /\bcane\b/.test(l.steps) ? 'Make the cane first, then the rest.' : 'Make the stem first, then what hangs on it.'
    case 'open': return ROUND.test(l.ch) ? 'Close the round part. Yours has a gap here.' : 'Close the oval. Yours has a gap here.'
    case 'eye': return 'Leave some room in the eye of the e.'
    case 'floats': return tail ? 'The part above the tail sits a little high. Bring it down to the line.' : 'Bring it down to the base line. Yours sits a little above.'
    case 'sinks': return tail ? 'The part above the tail sits a little low. Bring it up to the line.' : 'Stop at the base line. Yours goes a little below.'
    case 'small': return top > 185 ? 'Go all the way up to the top line.' : top > 112 ? 'Go a little higher, partway to the top line.' : 'Go all the way up to the middle line.'
    case 'tall': return top > 185 ? 'Stop at the top line. Yours goes past it.' : top > 112 ? 'Stop before the top line.' : 'Stop at the middle line. Yours goes past it.'
    case 'lean': return cursive ? 'Lean it to the right, like the model.' : 'Try it a little straighter.'
    case 'over': return cursive ? 'Lean it a little less.' : 'Try it a little straighter.'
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
export function says(v: Verdict | null, l: Letter): string[] { return v?.good || v?.look ? [...(v.good ? [goodSays(v.good, l)] : []), ...(v.look ? [trySays(v.look.what, l, v.look.from)] : [])] : [BOTH] }
export function lineSays(v: LineVerdict | null): string[] { return v?.good || v?.look ? [...(v.good ? [LINE_GOOD[v.good]] : []), ...(v.look ? [LINE_TRY[v.look.what]] : [])] : [BOTH] }

/** Letters and numerals, without the spaces and the stops. */
export const letterCount = (text: string): number => text.replace(/[^A-Za-z0-9]/g, '').length
/** "52 letters a minute", over the time there was a pen on the paper, from the first stroke to the last. */
export const pace = (letters: number, ms: number): number => Math.round(letters / (Math.max(ms, 1000) / 60_000))
export const paceSays = (letters: number, ms: number): string => { const n = pace(letters, ms); return `About ${n} letter${n === 1 ? '' : 's'} a minute` }

/** Its name out loud: "lowercase a, cursive". */
export const nameOf = (l: Letter): string => `${/[0-9]/.test(l.ch) ? '' : l.ch === l.ch.toLowerCase() ? 'lowercase ' : 'capital '}${l.ch}${/[0-9]/.test(l.ch) ? '' : `, ${l.hand}`}`
