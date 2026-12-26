import { describe, expect, it } from 'vitest'
import { actionFor, holdTypes, isControl, isHeld, isPhysicalKey, type Context } from './shortcuts.ts'

const el = (tagName: string, attrs: Record<string, string> = {}, editable = false) => ({
  tagName, isContentEditable: editable,
  getAttribute: (n: string) => attrs[n] ?? null,
  hasAttribute: (n: string) => n in attrs,
})
const body = el('BODY')
const keypad: Context = { single: true, input: 'keypad' }
const choices: Context = { single: true, input: { choices: 3 } }
const off: Context = { single: false, input: { choices: 4 } }

describe('shortcuts', () => {
  it('types on the keypad, whether or not single-key shortcuts are on', () => {
    expect(actionFor({ key: '7', target: body }, keypad)).toEqual({ do: 'type', key: '7' })
    expect(actionFor({ key: 'Backspace', target: body }, keypad)).toEqual({ do: 'type', key: 'del' })
    expect(actionFor({ key: '-', target: body }, { ...keypad, single: false })).toEqual({ do: 'type', key: '−' })
  })
  it('answers 1-4 only within the choices shown, and only with single-key shortcuts on', () => {
    expect(actionFor({ key: '2', target: body }, choices)).toEqual({ do: 'choose', n: 2 })
    expect(actionFor({ key: '4', target: body }, choices)).toBeNull()
    expect(actionFor({ key: '2', target: body }, off)).toBeNull()
  })
  it('leaves Enter and Space to a focused control', () => {
    expect(actionFor({ key: 'Enter', target: body }, keypad)).toEqual({ do: 'check' })
    expect(actionFor({ key: 'Enter', target: el('BUTTON') }, keypad)).toBeNull()
    expect(actionFor({ key: ' ', target: el('DIV', { role: 'button' }) }, choices)).toBeNull()
    expect(actionFor({ key: ' ', target: el('A', { href: '/stats' }) }, choices)).toBeNull()
    expect(actionFor({ key: ' ', target: el('A') }, choices)).toEqual({ do: 'reveal' })
  })
  it('stays out of text fields except for Escape', () => {
    expect(actionFor({ key: 'h', target: el('INPUT') }, keypad)).toBeNull()
    expect(actionFor({ key: '5', target: el('DIV', {}, true) }, keypad)).toBeNull()
    expect(actionFor({ key: 'Escape', target: el('TEXTAREA') }, keypad)).toEqual({ do: 'pause' })
  })
  it('turns letter shortcuts off with the setting, and ignores modified keys', () => {
    expect(actionFor({ key: 'H', target: body }, keypad)).toEqual({ do: 'hint' })
    expect(actionFor({ key: 'r', target: body }, choices)).toEqual({ do: 'replay' })
    expect(actionFor({ key: '?', target: body }, choices)).toEqual({ do: 'help' })
    expect(actionFor({ key: 'h', target: body }, off)).toBeNull()
    expect(actionFor({ key: 'Escape', target: body }, off)).toEqual({ do: 'pause' })
    expect(actionFor({ key: 'r', metaKey: true, target: body }, choices)).toBeNull()
    expect(actionFor({ key: '1', isComposing: true, target: body }, choices)).toBeNull()
  })
  it('ignores a held Enter or Space, but lets Backspace and digits repeat', () => {
    expect(actionFor({ key: 'Enter', repeat: true, target: body }, keypad)).toBeNull()
    expect(actionFor({ key: ' ', repeat: true, target: body }, choices)).toBeNull()
    expect(isHeld({ key: 'Enter', repeat: true })).toBe(true)
    expect(isHeld({ key: 'Enter' })).toBe(false)
    expect(actionFor({ key: 'Backspace', repeat: true, target: body }, keypad)).toEqual({ do: 'type', key: 'del' })
    expect(actionFor({ key: '4', repeat: true, target: body }, keypad)).toEqual({ do: 'type', key: '4' })
  })
  it('lets a held Enter or Space type in a page of writing, but not when the press is what opened it', () => {
    const page = el('TEXTAREA')
    expect(holdTypes({ key: 'Enter', repeat: true, target: page }, page)).toBe(true)
    expect(holdTypes({ key: 'Enter', repeat: true, target: page }, null)).toBe(false)
    expect(holdTypes({ key: 'Enter', repeat: true, target: page }, el('BUTTON'))).toBe(false)
    expect(holdTypes({ key: ' ', repeat: true, target: body }, body)).toBe(false)
  })
  it('moves a mark with the arrow keys, wherever focus is, and only on a question answered that way', () => {
    const spot: Context = { single: false, input: 'spot' }
    expect(actionFor({ key: 'ArrowLeft', target: body }, spot)).toEqual({ do: 'move', dx: -1, dy: 0 })
    expect(actionFor({ key: 'ArrowUp', target: el('BUTTON') }, spot)).toEqual({ do: 'move', dx: 0, dy: 1 })
    expect(actionFor({ key: 'ArrowDown', repeat: true, target: body }, spot)).toEqual({ do: 'move', dx: 0, dy: -1 })
    expect(actionFor({ key: 'ArrowLeft', altKey: true, target: body }, spot)).toBeNull()
    expect(actionFor({ key: 'ArrowLeft', target: body }, keypad)).toBeNull()
    expect(actionFor({ key: '5', target: body }, spot)).toBeNull()
    expect(actionFor({ key: 'Enter', target: body }, spot)).toEqual({ do: 'check' })
  })
  it('sends a letter to a word’s box from anywhere on the screen, and leaves the box’s own typing alone', () => {
    const word: Context = { single: true, input: 'word' }
    expect(actionFor({ key: 'h', target: body }, word)).toEqual({ do: 'letter', key: 'h' })
    expect(actionFor({ key: 'M', target: el('BUTTON') }, { ...word, single: false })).toEqual({ do: 'letter', key: 'M' })
    expect(actionFor({ key: 'h', target: el('INPUT') }, word)).toBeNull()
    expect(actionFor({ key: 'Enter', target: el('INPUT') }, word)).toBeNull()
    expect(actionFor({ key: 'Escape', target: el('INPUT') }, word)).toEqual({ do: 'pause' })
    expect(actionFor({ key: '3', target: body }, word)).toBeNull()
    expect(actionFor({ key: 'c', metaKey: true, target: body }, word)).toBeNull()
  })
  it('types a numeric keypad decimal as a point, and skips a thousands comma', () => {
    expect(actionFor({ key: ',', target: body }, keypad)).toBeNull()
    expect(actionFor({ key: ',', code: 'NumpadDecimal', target: body }, keypad)).toEqual({ do: 'type', key: '.' })
  })
  it('types the fraction bar only where the answer can be a fraction', () => {
    expect(actionFor({ key: '/', target: body }, { ...keypad, input: 'fraction' })).toEqual({ do: 'type', key: '/' })
    expect(actionFor({ key: '4', target: body }, { ...keypad, input: 'fraction' })).toEqual({ do: 'type', key: '4' })
    expect(actionFor({ key: '/', target: body }, keypad)).toBeNull()
    // Shift and / is ?, which still opens the list of keys.
    expect(actionFor({ key: '?', target: body }, { ...keypad, input: 'fraction' })).toEqual({ do: 'help' })
  })
  it('types a space in a mixed number, unless a button has focus; elsewhere Space still reveals', () => {
    const mixed: Context = { ...keypad, input: 'mixed' }
    expect(actionFor({ key: ' ', target: body }, mixed)).toEqual({ do: 'type', key: ' ' })
    expect(actionFor({ key: '/', target: body }, mixed)).toEqual({ do: 'type', key: '/' })
    expect(actionFor({ key: ' ', target: { tagName: 'BUTTON' } }, mixed)).toBeNull()
    expect(actionFor({ key: ' ', repeat: true, target: body }, mixed)).toBeNull()
    expect(actionFor({ key: ' ', target: body }, keypad)).toEqual({ do: 'reveal' })
  })
  it('types algebra: its own letters and signs, and leaves the rest as shortcuts', () => {
    const algebra = (inFraction = false, single = true): Context => ({ single, input: { letters: 'x', inFraction } })
    for (const [key, to] of [['x', 'x'], ['X', 'x'], ['^', 'power'], ['/', 'fraction'], ['s', 'root'], ['-', '−'], [' ', 'out'], ['ArrowLeft', 'left'], ['Backspace', 'del'], ['7', '7']]) {
      expect(actionFor({ key, target: body }, algebra()), key).toEqual({ do: 'math', key: to })
      expect(actionFor({ key, target: body }, algebra(false, false)), key).toEqual({ do: 'math', key: to })
    }
    expect(actionFor({ key: 'h', target: body }, algebra())).toEqual({ do: 'hint' })
    expect(actionFor({ key: 'Enter', target: body }, algebra())).toEqual({ do: 'check' })
    expect(actionFor({ key: 'Escape', target: body }, algebra())).toEqual({ do: 'pause' })
    // The page still scrolls with up and down, unless the cursor is in a fraction.
    expect(actionFor({ key: 'ArrowUp', target: body }, algebra())).toBeNull()
    expect(actionFor({ key: 'ArrowUp', target: body }, algebra(true))).toEqual({ do: 'math', key: 'up' })
    expect(actionFor({ key: ' ', target: el('BUTTON') }, algebra())).toBeNull()
  })
  it('shows key hints after a real keypress, not a lone modifier', () => {
    expect(isPhysicalKey({ key: 'Shift' })).toBe(false)
    expect(isPhysicalKey({ key: 'Tab' })).toBe(true)
    expect(isControl(null)).toBe(false)
  })
  it('leaves Space to scroll beside a passage, and keeps the rest', () => {
    const ctx: Context = { single: true, input: { choices: 4 }, scrolls: true }
    expect(actionFor({ key: ' ' }, ctx)).toBeNull()
    expect(actionFor({ key: ' ' }, { ...ctx, scrolls: false })).toEqual({ do: 'reveal' })
    expect(actionFor({ key: '2' }, ctx)).toEqual({ do: 'choose', n: 2 })
    expect(actionFor({ key: 'Enter' }, ctx)).toEqual({ do: 'check' })
  })
  it('takes a length of time, and a day by its letter or number, even with single-key shortcuts off', () => {
    for (const single of [true, false]) {
      const at = (key: string, input: Context['input'], target: unknown = body) => actionFor({ key, target }, { single, input })
      expect([at('4', 'span'), at(':', 'span'), at(';', 'span'), at('Backspace', 'span')]).toEqual([{ do: 'type', key: '4' }, { do: 'type', key: ':' }, { do: 'type', key: ':' }, { do: 'type', key: 'del' }])
      expect([at('.', 'span'), at('-', 'span'), at('/', 'span'), at(':', 'keypad'), at(':', 'fraction'), at(':', 'mixed')]).toEqual([null, null, null, null, null, null])
      // From the Check button too, where focus goes after a choice.
      expect([at('s', 'day'), at('T', 'day', el('BUTTON')), at('6', 'day')]).toEqual([{ do: 'day', key: 's' }, { do: 'day', key: 'T' }, { do: 'day', key: '6' }])
      expect([at('7', 'day'), at('x', 'day'), at('s', 'day', el('INPUT'))]).toEqual([null, null, null])
      expect(at('Enter', 'day')).toEqual({ do: 'check' })
    }
  })
})
