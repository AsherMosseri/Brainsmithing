import { describe, expect, it } from 'vitest'
import { inNarrowWebAppWindow } from './viewport.ts'

// iPad 11-inch: screen 820 x 1180 (CSS px, portrait numbers in either orientation).
const ipad = { screenWidth: 820, screenHeight: 1180 }

describe('inNarrowWebAppWindow', () => {
  it('is true for the Home Screen app in half of a landscape split', () => {
    expect(inNarrowWebAppWindow({ standalone: true, innerWidth: 590, ...ipad })).toBe(true)
  })
  it('is false full screen, in either orientation', () => {
    expect(inNarrowWebAppWindow({ standalone: true, innerWidth: 820, ...ipad })).toBe(false)
    expect(inNarrowWebAppWindow({ standalone: true, innerWidth: 1180, ...ipad })).toBe(false)
  })
  it('is false in a Safari tab, split or not', () => {
    expect(inNarrowWebAppWindow({ standalone: false, innerWidth: 590, ...ipad })).toBe(false)
  })
  it('is false on a phone, where the app always fills the screen', () => {
    expect(inNarrowWebAppWindow({ standalone: true, innerWidth: 393, screenWidth: 393, screenHeight: 852 })).toBe(false)
  })
})
