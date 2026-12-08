import { describe, expect, it } from 'vitest'
import { inNarrowWebAppWindow, isWindowedWebApp } from './viewport.ts'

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

describe('isWindowedWebApp', () => {
  const base = { standalone: true, touchPoints: 5, ...ipad }
  it('is true for half of a landscape split, and for Slide Over in portrait', () => {
    expect(isWindowedWebApp({ ...base, landscape: true, innerWidth: 590 })).toBe(true)
    expect(isWindowedWebApp({ ...base, landscape: false, innerWidth: 320 })).toBe(true)
  })
  it('is true for a wide window that still isn\'t the whole landscape screen', () => {
    expect(isWindowedWebApp({ ...base, landscape: true, innerWidth: 900 })).toBe(true)
  })
  it('is false full screen in either orientation', () => {
    expect(isWindowedWebApp({ ...base, landscape: true, innerWidth: 1180 })).toBe(false)
    expect(isWindowedWebApp({ ...base, landscape: false, innerWidth: 820 })).toBe(false)
  })
  it('is false in a Safari tab, and for a Mac web app (no touch)', () => {
    expect(isWindowedWebApp({ ...base, standalone: false, landscape: true, innerWidth: 590 })).toBe(false)
    expect(isWindowedWebApp({ ...base, touchPoints: 0, landscape: true, innerWidth: 590 })).toBe(false)
  })
  it('is false for the iPhone app', () => {
    expect(isWindowedWebApp({ standalone: true, touchPoints: 5, landscape: false, innerWidth: 393, screenWidth: 393, screenHeight: 852 })).toBe(false)
  })
})
