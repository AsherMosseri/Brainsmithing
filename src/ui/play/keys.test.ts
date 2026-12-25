import { expect, it } from 'vitest'
import { ENTER_CHECKS, staysThere } from './keys.ts'

/** As much of an element as the rule looks at. */
const el = (tagName: string, attrs: Record<string, string> = {}) => ({ tagName, getAttribute: (n: string) => attrs[n] ?? null, hasAttribute: (n: string) => n in attrs })

it('Enter and Space are a focused control’s own, on every page as they were', () => {
  for (const key of ['Enter', ' ']) {
    for (const x of [el('BUTTON'), el('BUTTON', { 'aria-pressed': 'true' }), el('SUMMARY'), el('A', { href: '/' }), el('DIV', { role: 'button' })]) expect(staysThere({ key, target: x }), `${key} on ${x.tagName}`).toBe(true)
    expect(staysThere({ key, target: el('DIV', { role: 'slider' }) })).toBe(false)
    for (const x of [el('BODY'), el('H1'), el('A'), null]) expect(staysThere({ key, target: x })).toBe(false)
  }
  for (const key of ['1', 'Escape', 'Backspace', 'a']) expect(staysThere({ key, target: el('BUTTON') })).toBe(false)
})
it('on a choice that’s picked and ready, Enter is the screen’s and Space is still the choice’s', () => {
  const picked = el('BUTTON', { [ENTER_CHECKS]: '' })
  expect(staysThere({ key: 'Enter', target: picked })).toBe(false); expect(staysThere({ key: ' ', target: picked })).toBe(true)
})
