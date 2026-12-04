import { describe, expect, it } from 'vitest'
import { installAdvice } from './install.ts'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15'

describe('install advice', () => {
  it('guides iPhone and iPad (which reports as a Mac with touch) until installed', () => {
    expect(installAdvice({ userAgent: IPHONE, maxTouchPoints: 5, standalone: false })).toBe('ios')
    expect(installAdvice({ userAgent: IPAD, maxTouchPoints: 5, standalone: false })).toBe('ios')
    expect(installAdvice({ userAgent: IPHONE, maxTouchPoints: 5, standalone: true })).toBe('installed')
  })
  it('leaves the Mac alone', () => {
    expect(installAdvice({ userAgent: IPAD, maxTouchPoints: 0, standalone: false })).toBe('optional')
  })
})
