// Small helps for Spanish reading: the everyday words by topic and the four
// questions made from each list, and a few shapes that units share.
//
// In this subject everything in a scene's rows is Spanish and its text is
// English. A choice or a question is one or the other (tongue.ts). Spanish
// inside an English sentence is between backticks.

import { count, good, opt, type Draft, type Kind, type Maker, type Option } from '../plain/kit.ts'
import type { Rng } from '../../engine/rng.ts'

/** Without its accents, as someone types who has no key for them. ñ goes too: no word here turns into another one without it. */
export const plainly = (s: string): string => s.normalize('NFD').replace(/[\u0300\u0301\u0303\u0308]/g, '')
/** Every way to type a word: with its accents and without. */
export const typed = (...words: readonly string[]): string[] => [...new Set(words.flatMap((w) => [w, plainly(w)]))]
/** "It’s written `sartén`.", for a word that has an accent. */
export const written = (w: string): string => (plainly(w) === w ? '' : ` It’s written \`${w}\`.`)

/** `group` is the words it's told apart from: the wrong meanings beside it come from there. `base` is the word on its own, as a dictionary has it. */
export interface Word { group: number; es: string; base: string; en: string; line: string; said: string; also: readonly string[] }

/**
 * One word a line, in groups of things that could stand in for each other. A line with a dash starts a group:
 *
 *   spoon | Necesito una [cuchara] para la sopa. | I need a spoon for the soup. | another way to say it
 *
 * What's in brackets is the word as it stands in its sentence. Where a dictionary has it another way, that goes after a "=": [nuevos=nuevo].
 */
export function words(list: string): Word[] {
  let group = 0
  return list.split('\n').map((l) => l.trim()).filter(Boolean).flatMap((l): Word[] => {
    if (l === '-') { group++; return [] }
    const [en, line, said, also = ''] = l.split('|').map((x) => x.trim()), [es, base = es] = /\[(.+?)\]/.exec(line)?.[1].split('=') ?? []
    if (!es || !said) throw new Error(`can’t read: ${l}`)
    return [{ group, es, base, en, line, said, also: also.split(',').map((x) => x.trim()).filter(Boolean) }]
  })
}

/** Two groups that don't overlap, and how to ask for each. */
export interface Split { ask: readonly [string, string]; in: readonly (readonly [es: string, en: string])[]; out: readonly (readonly [es: string, en: string])[] }
/** "cama, bed; silla, chair" */
export const pairs = (s: string): (readonly [string, string])[] => s.split(';').map((x) => { const [es, en] = x.split(',').map((y) => y.trim()); return [es, en] as const })

/** Words of one group whose meanings are too near each other: a `vaso` of paper is a cup, and `la cuenta` is the check or the bill. Neither is ever offered as a wrong meaning of the other. */
const CLOSE: readonly string[] = [
  'glass/cup', 'pot/pan', 'near/next', 'highway/street', 'block/street', 'station/stop', 'trip/flight', 'check/bill', 'bill/receipt', 'wallet/bag', 'store/market', 'discount/savings', 'sick/dizzy',
  'meeting/interview', 'scared/surprised', 'scared/nervous', 'message/email', 'file/folder', 'user/account', 'upload/charge',
]
const near = (a: string, b: string): boolean => CLOSE.includes(`${a}/${b}`) || CLOSE.includes(`${b}/${a}`)
/** A line that names the Spanish for a meaning. The word stands on its own, so it never has to agree with anything in the text. */
export const inSpanish = (en: string, es: string): string => `In Spanish, “${en}” is \`${es}\`.`

const shown = (w: Word, as: string): string => w.line.replace(/\[.+?\]/, as)
/** The four questions a list of words makes. */
export function drill(list: readonly Word[], split: Split): Partial<Record<Kind, readonly Maker[]>> {
  const others = (r: Rng, w: Word, n: number) => r.shuffle(list.filter((x) => x.group === w.group && x.en !== w.en && x.es !== w.es && !near(x.en, w.en))).slice(0, n)
  return {
    choose: [['meaning', (r): Draft => {
      const w = r.pick(list)
      return {
        scene: { rows: [[shown(w, `\`${w.es}\``)]] }, ask: `What does \`${w.es}\` mean here?`,
        options: [good(w.en), ...others(r, w, 3).map((x) => opt(x.en, inSpanish(x.en, x.base)))], why: `“${w.said}”`,
      }
    }]],
    sure: [['is-it', (r): Draft => {
      const w = r.pick(list), truth = r.bool(), say = truth ? w : others(r, w, 1)[0]
      return { scene: { rows: [[shown(w, `\`${w.es}\``)]] }, ask: `Here, \`${w.es}\` means “${say.en}.”`, truth, why: `“${w.said}”${truth ? '' : ` ${inSpanish(say.en, say.base)}`}` }
    }]],
    all: [['sort-them', (r): Draft => {
      const flip = r.bool(), [yes, no] = flip ? [split.out, split.in] : [split.in, split.out], n = r.int(1, 4)
      const say = ([es, en]: readonly [string, string], right: boolean): Option => ({ text: es, right, why: `It’s “${en}.”` })
      const picked = r.shuffle(yes).slice(0, n), rest = r.shuffle(no).slice(0, 5 - n)
      return { ask: split.ask[flip ? 1 : 0], options: [...picked.map((x) => say(x, true)), ...rest.map((x) => say(x, false))], why: `${picked.map(([es, en]) => `\`${es}\` is “${en}`).join(',” ')}.”` }
    }]],
    word: [['gap', (r): Draft => {
      const w = r.pick(list)
      return { scene: { text: [w.said], rows: [[shown(w, '___')]] }, ask: `Type the missing word. It starts with \`${plainly(w.es[0]).toLowerCase()}\`.`, words: typed(w.es, ...w.also), why: `\`${shown(w, w.es)}\`${written(w.es)}`, look: `In this sentence it means “${w.en}.”` }
    }]],
  }
}

// ---------- numbers and times in words ----------

const ONES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve']
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos']
/** 1 to 999 in words. Not for one that ends in 1 before a noun. */
export function inWords(n: number): string {
  if (n < 30) return ONES[n]
  if (n < 100) return n % 10 ? `${TENS[Math.floor(n / 10)]} y ${ONES[n % 10]}` : TENS[n / 10]
  if (n === 100) return 'cien'
  return n % 100 ? `${HUNDREDS[Math.floor(n / 100)]} ${inWords(n % 100)}` : HUNDREDS[n / 100]
}
/** "9:05" from minutes. */
export const clock = (m: number): string => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
/** Every way to type a time off a clock with hands: "5:45", "05:45", "5:45 pm", "5:45pm", "5:45 p. m.", "17:45". */
export function timed(t: string): string[] {
  const [h, m] = t.split(':'), twelve = Number(h) % 12
  const faces = [t, `${h} ${m}`, `${h.padStart(2, '0')}:${m}`], day = twelve === 0 ? [`0:${m}`, `00:${m}`] : [`${twelve + 12}:${m}`]
  return [...new Set([...faces.flatMap((x) => [x, ...['pm', 'am', 'p m', 'a m'].map((half) => `${x} ${half}`), `${x}pm`, `${x}am`]), ...day])]
}
/** Whole numbers to type, with the wrong ones that aren't the right one. */
export const whole = (value: number, unit: string, slips: readonly (readonly [number, string])[]): Pick<Draft, 'num' | 'slips'> => ({ num: count(value, unit), slips: slips.filter(([x], i) => x !== value && x > 0 && slips.findIndex(([y]) => y === x) === i) })
/** Choices, the right one said first. */
export const oneOf = (right: string, wrong: readonly (readonly [string, string])[]): Option[] => [good(right), ...wrong.map(([t, why]) => opt(t, why))]
