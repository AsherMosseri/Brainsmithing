// Accents from any keyboard: a then ' makes á, n then ~ makes ñ, and u then :
// makes ü. Only where the letter is right before the cursor, and undo takes it back.

import type { KeyboardEvent } from 'react'
import { typeInto, type Field } from '../lessons/field.ts'

const WITH: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "'": { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' },
  '~': { n: 'ñ', N: 'Ñ' }, ':': { u: 'ü', U: 'Ü' },
}
/** The letter this key makes with the one before it, if any. A curly or an acute mark counts as the plain one. */
export const accented = (before: string, key: string): string | undefined => WITH[key === '’' || key === '´' ? "'" : key]?.[before]

export function accents(e: KeyboardEvent<Field>): void {
  const el = e.currentTarget, at = el.selectionStart
  if (e.metaKey || e.ctrlKey || e.nativeEvent.isComposing || el.readOnly || !at || at !== el.selectionEnd) return
  const letter = accented(el.value[at - 1], e.key)
  if (!letter) return
  e.preventDefault()
  el.setSelectionRange(at - 1, at)
  typeInto(el, letter)
}
