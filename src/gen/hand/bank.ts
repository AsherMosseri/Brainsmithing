// What there is to write: every letter of both hands and the numerals, the pairs
// that trip people, words, and sentences of our own.

import { cubics, lean, shift, trail, type Cubic } from './curve.ts'
import { CAPITALS, LOWER } from './cursive.ts'
import { NUMERALS, PRINT, PRINT_CAPITALS } from './print.ts'
import { LEAN, printed, readStroke, write, type Hand, type Shape } from './write.ts'

export interface Letter { id: string; ch: string; hand: Hand; steps: string }
export interface LetterSet { title: string; hand: Hand; groups: readonly { title: string; of: readonly Letter[] }[] }

const steps = (ch: string, hand: Hand) => (hand === 'cursive' ? (LOWER[ch] ?? CAPITALS[ch]) : (PRINT[ch] ?? PRINT_CAPITALS[ch] ?? NUMERALS[ch])).steps
/** In the log for good, so never renamed: "hand.p.a", "hand.c.A", "hand.p.7". */
const letter = (hand: Hand) => (ch: string): Letter => ({ id: `hand.${hand === 'print' ? 'p' : 'c'}.${ch}`, ch, hand, steps: steps(ch, hand) })
const set = (title: string, hand: Hand, groups: readonly [string, string][]): LetterSet => ({ title, hand, groups: groups.map(([t, of]) => ({ title: t, of: [...of].map(letter(hand)) })) })

/** By how they start, so that one that's learned helps the next. */
export const SETS: readonly LetterSet[] = [
  set('Lowercase', 'print', [['Straight down', 'litj'], ['Around to the left', 'coadgqesf'], ['Down, up and over', 'rnmhbpuy'], ['Slants', 'vwxzk']]),
  set('Capitals', 'print', [['Straight lines', 'LTIEFH'], ['Slants', 'AVWXMNKYZ'], ['Curves', 'COQGSUJDPBR']]),
  set('Numerals', 'print', [['0 to 9', '0123456789']]),
  set('Lowercase', 'cursive', [['Up to a point', 'iutwrsjp'], ['Loops', 'elhbkf'], ['Ovals', 'cadgqo'], ['Humps', 'nmvxyz']]),
  set('Capitals', 'cursive', [['Ovals', 'ACEOQ'], ['Canes', 'NMHKUVWXYZ'], ['Down first', 'PRBDTF'], ['Up first', 'LSGIJ']]),
]
export const LETTERS: readonly Letter[] = SETS.flatMap((s) => s.groups.flatMap((g) => g.of))
export const letterById = (id: string): Letter | undefined => LETTERS.find((l) => l.id === id)

/** One way to make a letter. `soft` pieces, the leads in and out of a cursive one, may be left out. */
export interface Way { strokes: readonly { kind: 'stroke' | 'dot' | 'cross'; of: readonly Cubic[]; soft: readonly [first: number, last: number] }[]; width: number }
const hard = (s: Shape): Way => ({ ...s, strokes: s.strokes.map((x) => ({ ...x, soft: [0, 0] as const })) })
/** Every way to make it that's as right as the next, the model first. */
export function ways(l: Letter): Way[] {
  if (l.hand === 'print') return printed(l.ch).map(hard)
  const cap = CAPITALS[l.ch], all = [write(l.ch, 'cursive')]
  for (const w of cap?.or ?? []) {
    const strokes = w.map((s) => { const r = readStroke(s); return { kind: r.kind, of: cubics(r.at).map((c) => lean(c, LEAN.cursive)) } })
    const xs = strokes.flatMap((s) => trail(s.of)).map((p) => p.x), left = Math.min(...xs)
    all.push({ strokes: strokes.map((s) => ({ ...s, of: s.of.map((c) => shift(c, -left)) })), width: Math.max(...xs) - left })
  }
  // The way up into an e or an s is half of the letter, so it isn't only a lead.
  return all.map((s, i) => {
    const line = s.strokes.findLastIndex((x) => x.kind === 'stroke')
    return { ...s, strokes: s.strokes.map((x, n) => ({ ...x, soft: n !== line || i ? [0, 0] as const : cap ? [0, cap.out ? 1 : 0] as const : 'es'.includes(l.ch) ? [0, 1] as const : [1, 1] as const })) }
  })
}

export interface Sheet { id: string; text: string; tip?: string }
/** Pairs where the line between is the hard part, each with what to look out for. */
export const PAIRS: readonly Sheet[] = ([
  ['br', 'The b leaves high. Dip a little, and go straight to the top of the r.'],
  ['or', 'The o leaves high, so the r has no line from the base.'],
  ['os', 'Go across from the top of the o to the point of the s.'],
  ['oe', 'Dip about halfway down before the eye of the e.'],
  ['ve', 'Dip after the v, or the e has no room for its eye.'],
  ['we', 'Dip after the w, so the e has room.'],
  ['wr', 'Stay high from the w to the r.'],
  ['ow', 'Close the o, then stay high.'],
  ['bo', 'Stay high, and go over the top of the o.'],
  ['oa', 'Stay high, then go back over the top of the a.'],
  ['wh', 'From high up, go right into the tall loop.'],
  ['of', 'From high up, go right into the tall loop.'],
  ['on', 'From high up, go over into the first hump.'],
  ['ov', 'From high up, go over into the v.'],
  ['ga', 'Bring the loop up through the base line, and on over the a.'],
  ['yo', 'Bring the loop up through the base line, and on over the o.'],
  ['gh', 'Bring the loop up, and keep going into the tall one.'],
  ['ju', 'The loop comes up, crosses, and goes to a point.'],
  ['qu', 'The loop of the q turns right, and closes at the base line.'],
  ['fe', 'Close the loop of the f first, then swing low into the e.'],
  ['ss', 'Touch the upstroke before you swing up to the next one.'],
  ['tt', 'Write both, then cross them.'],
  ['mm', 'Count the humps: three, then three.'],
  ['ck', 'Swing wide from the c, so the loop has room.'],
] as const).map(([text, tip]) => ({ id: `hand.j.${text}`, text, tip }))
export const WORDS: readonly Sheet[] = [
  'nine', 'little', 'summer', 'cocoa', 'bread', 'over', 'boss', 'wrist', 'above', 'question', 'jumping', 'laugh', 'puzzle', 'fifty', 'blue whale', 'rowboat', 'explore', 'yellow kite', 'quick fox', 'because',
].map((text) => ({ id: `hand.w.${text.replace(' ', '-')}`, text }))
export const SENTENCES: readonly Sheet[] = [
  ['kite', 'The kite got stuck in our tree.'],
  ['soup', 'Nobody warned me about the soup.'],
  ['gears', 'Every gear turns the one beside it.'],
  ['owl', 'An owl looked back over its wing.'],
  ['jam', 'June and Max made plum jam.'],
  ['zebra', 'Five quiet zebras drank by the river.'],
  ['tide', 'Low tide left shells all over the sand.'],
  ['why', 'Write it by hand, and you may find out why.'],
].map(([k, text]) => ({ id: `hand.s.${k}`, text }))
/** Long enough that a minute runs out first, or nearly. Each is copied twice. */
export const COPIES: readonly Sheet[] = [
  ['bike', 'My bike has one good brake and a bell that works when it feels like it. I ride it to the lake most days, even when the wind has other plans.'],
  ['bread', 'Bread needs only four things, and the last of them is time. Mix it, leave it alone, and come back when it has grown to twice the size.'],
  ['radio', 'We found an old radio in the garage and took it apart on the kitchen floor. Two of the parts were never seen again, but it plays jazz now.'],
  ['moon', 'The same side of the moon always faces us. It turns once in just the time it takes to go around, so the far side stayed a secret for a very long time.'],
].map(([k, text]) => ({ id: `hand.f.${k}`, text }))
export const SHEETS: readonly Sheet[] = [...PAIRS, ...WORDS, ...SENTENCES, ...COPIES]
export const sheetById = (id: string): Sheet | undefined => SHEETS.find((s) => s.id === id)
