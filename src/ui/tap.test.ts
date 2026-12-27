import { describe, expect, it } from 'vitest'
import { isSecondHalf, oneAtATime, TWICE_MS } from './tap.ts'

describe('the second half of a double tap', () => {
  it('is one that comes right after, or a slower one the system still counts as a pair', () => {
    expect(isSecondHalf(null, 5)).toBe(false)
    expect(isSecondHalf(1000, 1000 + TWICE_MS - 1)).toBe(true)
    expect(isSecondHalf(1000, 1000 + TWICE_MS)).toBe(false)
    expect(isSecondHalf(1000, 1500, 2)).toBe(true)
    // A quick pair long after has nothing to do with it.
    expect(isSecondHalf(1000, 9000, 2)).toBe(false)
  })
})

describe('one at a time', () => {
  it('a second tap while the first is still saving, or right after it saved, does nothing', async () => {
    let now = 0, ran = 0, done = (_: boolean) => {}
    const once = oneAtATime(() => now), slow = () => { ran++; return new Promise<boolean>((r) => { done = r }) }
    const first = once(slow)
    await once(slow)
    expect(ran).toBe(1)
    done(true); await first
    now = TWICE_MS - 1; await once(slow)
    expect(ran).toBe(1)
    now = TWICE_MS; const next = once(slow)
    expect(ran).toBe(2)
    done(true); await next
  })
  it('one that didn’t work can be tried again at once, even if it threw', async () => {
    let ran = 0
    const once = oneAtATime(() => 0)
    await once(async () => { ran++; return false })
    await expect(once(async () => { ran++; throw new Error('full') })).rejects.toThrow('full')
    await once(async () => { ran++; return true })
    expect(ran).toBe(3)
  })
})
