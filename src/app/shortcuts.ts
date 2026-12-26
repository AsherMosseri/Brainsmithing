// Keyboard shortcuts, as pure rules so they can be tested without a page.
//   1-4 answer a choice, Enter check or continue, Space play or reveal,
//   R replay, H hint, Esc pause, ? the shortcut sheet.
// Enter and Space act globally only when focus isn't on a control, so a
// focused button still does its own thing. Settings can turn the
// single-character shortcuts off (WCAG 2.1.4). Typing an answer on the number
// keypad is input, not a shortcut, so it stays on.

import { fromKeyboard, type Key } from './keypad.ts'
import { mathKey, type MathKey } from './mathpad.ts'

export type Action =
  | { do: 'type'; key: Key }
  /** A key of the algebra pad. */
  | { do: 'math'; key: MathKey }
  /** A letter typed anywhere on a screen whose answer is a word: it goes to the answer's box. */
  | { do: 'letter'; key: string }
  | { do: 'choose'; n: number }
  /** A day of the week: its number from Sunday, 0, or its first letter. */
  | { do: 'day'; key: string }
  /** Move the mark on a picture one place: right and up are 1, left and down -1. */
  | { do: 'move'; dx: number; dy: number }
  | { do: 'check' }
  | { do: 'reveal' }
  | { do: 'replay' }
  | { do: 'hint' }
  | { do: 'pause' }
  | { do: 'help' }

export interface Context {
  /** Single-character shortcuts (letters, ?, and 1-4 for choices). Off in Settings turns them off. */
  single: boolean
  /** What the screen takes as an answer; "fraction" is the keypad with its fraction bar, "mixed" also has a space for mixed numbers; "span" has a colon in place of the point and the minus; "day" is one of the seven days; "spot" is a place marked on a picture; "word" is a word typed in a box. */
  input: 'keypad' | 'fraction' | 'mixed' | 'span' | 'day' | 'spot' | 'word' | { choices: number } | AlgebraInput | null
  /** There's a passage to read, so Space scrolls it, as on any page. */
  scrolls?: boolean
}

/** The algebra pad: the letters the item uses, and whether the cursor is in a fraction, where up and down mean something. */
export interface AlgebraInput { letters: string; inFraction: boolean }

export interface KeyLike {
  key: string
  /** The physical key (KeyboardEvent.code), to tell a numeric keypad's decimal key from a comma. */
  code?: string
  /** An auto-repeat from holding the key down. */
  repeat?: boolean
  metaKey?: boolean
  ctrlKey?: boolean
  altKey?: boolean
  isComposing?: boolean
  target?: unknown
}

interface ElLike { tagName?: string; isContentEditable?: boolean; getAttribute?: (n: string) => string | null; hasAttribute?: (n: string) => boolean }

const TEXT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT'])
const CONTROL_TAGS = new Set(['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'SUMMARY'])
const CONTROL_ROLES = new Set(['button', 'link', 'checkbox', 'radio', 'switch', 'tab', 'menuitem', 'option', 'slider', 'textbox', 'combobox'])

/** Focus is somewhere that takes typed text (a form field or an editable area). */
export function isTextEntry(target: unknown): boolean {
  const el = target as ElLike | null
  if (!el || typeof el !== 'object') return false
  return el.isContentEditable === true || TEXT_TAGS.has(el.tagName ?? '')
}

/** Focus is on something with its own Enter or Space behaviour. */
export function isControl(target: unknown): boolean {
  const el = target as ElLike | null
  if (!el || typeof el !== 'object') return false
  if (isTextEntry(el) || CONTROL_TAGS.has(el.tagName ?? '')) return true
  if (el.tagName === 'A' && el.hasAttribute?.('href')) return true
  const role = el.getAttribute?.('role')
  return role !== null && role !== undefined && CONTROL_ROLES.has(role)
}

/**
 * Enter or Space held down. A repeat never checks, continues or presses a
 * focused button, so holding Enter can't skip past feedback before it's read.
 */
export const isHeld = (e: KeyLike) => e.repeat === true && (e.key === 'Enter' || e.key === ' ')

/** Except in a page of writing, where they're only blank lines and spaces: unless the press began before the page opened (`from` is what it began on). */
export const holdTypes = (e: KeyLike, from: unknown): boolean => (e.target as ElLike | null | undefined)?.tagName === 'TEXTAREA' && e.target === from

export function actionFor(e: KeyLike, ctx: Context): Action | null {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing || isHeld(e)) return null
  if (e.key === 'Escape') return { do: 'pause' }
  if (isTextEntry(e.target)) return null
  // Arrows move a mark wherever focus is: no control on that screen uses them.
  if (ctx.input === 'spot' && Object.hasOwn(ARROWS, e.key)) { const [dx, dy] = ARROWS[e.key]; return { do: 'move', dx, dy } }
  // A word's box takes the letters itself once it has focus; before that, the first one brings focus there.
  if (ctx.input === 'word' && /^[a-z]$/i.test(e.key)) return { do: 'letter', key: e.key }
  if (e.key === 'Enter') return isControl(e.target) ? null : { do: 'check' }
  if (e.key === ' ' && ctx.scrolls) return null
  if (typeof ctx.input === 'object' && ctx.input && 'letters' in ctx.input) {
    if (e.key === ' ' && isControl(e.target)) return null
    const k = mathKey(e.key, ctx.input.letters)
    // Letters the item doesn't use are still shortcuts, and up and down still scroll outside a fraction.
    if (k !== null && (ctx.input.inFraction || (k !== 'up' && k !== 'down'))) return { do: 'math', key: k }
  } else if (e.key === ' ' && ctx.input !== 'mixed') return isControl(e.target) ? null : { do: 'reveal' }
  // On a mixed number, Space goes between the whole number and its fraction (a focused button still gets it).
  if (e.key === ' ' && isControl(e.target)) return null
  if (ctx.input === 'day' && /^[0-6mtwfs]$/i.test(e.key)) return { do: 'day', key: e.key }
  if (ctx.input === 'keypad' || ctx.input === 'fraction' || ctx.input === 'mixed' || ctx.input === 'span') {
    const k = fromKeyboard(e.key, e.code)
    // The bar, the colon, and a span's missing point and minus: each only where the keypad has them.
    if (k && (ctx.input === 'span' ? !['/', '.', '−'].includes(k) : k !== ':' && (k !== '/' || ctx.input !== 'keypad'))) return { do: 'type', key: k }
  } else if (typeof ctx.input === 'object' && ctx.input && 'choices' in ctx.input && ctx.single && /^[1-9]$/.test(e.key) && Number(e.key) <= Math.min(4, ctx.input.choices)) {
    return { do: 'choose', n: Number(e.key) }
  }
  if (!ctx.single) return null
  switch (e.key.toLowerCase()) {
    case 'h': return { do: 'hint' }
    case 'r': return { do: 'replay' }
    case '?': return { do: 'help' }
    default: return null
  }
}

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn'])

/** Key hints appear only after the first real keypress (a lone modifier doesn't count). */
export const isPhysicalKey = (e: KeyLike) => !MODIFIERS.has(e.key)
