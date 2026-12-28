// Accents from any keyboard: a then ' makes á, n then ~ makes ñ, and u then :
// makes ü. Only where the letter is right before the cursor, and undo takes it back.
// So does the rest of a name like O'Neal. A closing ' after a vowel stays an
// accent: in 'mamá y papá', nothing that's typed next tells which it was.

import type { KeyboardEvent } from 'react'
import { typeInto, type Field } from '../lessons/field.ts'
import type { Key } from '../lessons/Keys.tsx'

/** The letters and signs an English keyboard keeps out of reach, for the row above a phone's. */
export const KEYS: readonly Key[] = [['ñ', 'eñe'], ['á', 'a with an accent'], ['é', 'e with an accent'], ['í', 'i with an accent'], ['ó', 'o with an accent'], ['ú', 'u with an accent'], ['ü', 'u with two dots'], ['¿', 'opening question mark'], ['¡', 'opening exclamation mark']]

const WITH: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "'": { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' },
  '~': { n: 'ñ', N: 'Ñ' }, ':': { u: 'ü', U: 'Ü' },
}
/** The letter this key makes with the one before it, if any. A curly or an acute mark counts as the plain one. */
export const accented = (before: string, key: string): string | undefined => WITH[key === '’' || key === '´' ? "'" : key]?.[before]

/** The same, from everything before the cursor. In a letter ü comes only after a g, as in all of Spanish, since one opens with "Hola, Manu:". */
export const accentedAfter = (before: string, key: string, letter = false): string | undefined => (letter && key === ':' && !/gu$/i.test(before) ? undefined : accented(before.slice(-1), key))

/** O'Neal comes out as "ÓNe": what stands for its last two letters and this key. No Spanish word has a capital Ó, another capital and then a small letter. */
export const nameAfter = (before: string, key: string): string | undefined => (/^\p{Ll}$/u.test(key) && /(?<!\p{L})Ó\p{Lu}$/u.test(before) ? `O'${before.slice(-1)}${key}` : undefined)

export function accents(e: KeyboardEvent<Field>, inLetter = false): void {
  const el = e.currentTarget, at = el.selectionStart
  if (e.metaKey || e.ctrlKey || e.nativeEvent.isComposing || el.readOnly || !at || at !== el.selectionEnd) return
  const before = el.value.slice(Math.max(0, at - 3), at), letter = accentedAfter(before, e.key, inLetter), name = letter ? undefined : nameAfter(before, e.key)
  if (!letter && !name) return
  e.preventDefault()
  el.setSelectionRange(at - (letter ? 1 : 2), at)
  typeInto(el, (letter ?? name)!)
}
