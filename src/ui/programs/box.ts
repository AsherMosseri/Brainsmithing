// The editor's box, as the rest of the page sees it: where its cursor is, what can
// be asked of it, and the row of keys above a phone's keyboard.

import type { Key } from '../lessons/Keys.tsx'
import type { Held } from './edit.ts'

export const held = (el: HTMLTextAreaElement): Held => ({ value: el.value, from: el.selectionStart, to: el.selectionEnd })
/** The part of the screen that scrolls, brought to where the cursor is: all lines are as tall as each other here. */
export function caretIn(el: HTMLTextAreaElement): void {
  const room = el.closest('.jv-scroll')
  if (!room) return
  const n = el.value.slice(0, el.selectionEnd).split('\n').length, all = el.value.split('\n').length, tall = el.offsetHeight / Math.max(1, all)
  const y = el.getBoundingClientRect().top + n * tall, { top, bottom } = room.getBoundingClientRect()
  if (y > bottom - 8) room.scrollTop += y - bottom + 8
  else if (y - 2 * tall < top) room.scrollTop -= top - y + 2 * tall
}

/** What the page can ask of the box. */
export interface Editing {
  /** A key of the row above the phone's keyboard. */
  press: (key: string) => boolean
  /** Puts the cursor on a line, from 1. */
  go: (line: number) => void
  /** Another text in place of this one, which undo takes back. */
  put: (text: string) => void
  has: () => boolean
}
/** Those of the row that do something else than type themselves. */
export const IN = 'In', OUT = 'Out', UNDO = 'Undo', REDO = 'Redo'
export const KEYS: readonly Key[] = [
  [IN, 'Step in'], [OUT, 'Step out'], [';', 'semicolon'], ['(', 'open parenthesis'], [')', 'close parenthesis'], ['{', 'open brace'], ['}', 'close brace'], ['"', 'quotation mark'], ['.', 'period'], ['=', 'equals'],
  ['<', 'less than'], ['>', 'greater than'], ['[', 'open bracket'], [']', 'close bracket'], ['+', 'plus'], ['-', 'minus'], ['*', 'times'], ['/', 'slash'], ['%', 'percent'], ['!', 'exclamation mark'], ['&', 'and sign'], ['|', 'or sign'], ["'", 'single quote'], [UNDO, 'Undo'], [REDO, 'Redo'],
]
