// Accents from any keyboard: a then ' makes á, n then ~ makes ñ, and u then :
// makes ü. Only where the letter is right before the cursor, and undo takes it back.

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

export function accents(e: KeyboardEvent<Field>, inLetter = false): void {
  const el = e.currentTarget, at = el.selectionStart
  if (e.metaKey || e.ctrlKey || e.nativeEvent.isComposing || el.readOnly || !at || at !== el.selectionEnd) return
  const letter = accentedAfter(el.value.slice(Math.max(0, at - 2), at), e.key, inLetter)
  if (!letter) return
  e.preventDefault()
  el.setSelectionRange(at - 1, at)
  typeInto(el, letter)
}
