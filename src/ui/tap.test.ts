import { describe, expect, it } from 'vitest'
import { dropSamePlace, dropSecondHalf, isSecondHalf, oneAtATime, TWICE_MS } from './tap.ts'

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

describe('dropping the second half', () => {
  const press = (last: number | null, now: number, detail: number) => { const did: string[] = []; dropSecondHalf(last, { detail, preventDefault: () => { did.push('prevent') }, stopPropagation: () => { did.push('stop') } }, now); return did }
  it('keeps it from what has just come up, with its focus, and lets every other press through', () => {
    // Two fingers' taps in different places each say 1, and a double click says 2.
    expect(press(1000, 1100, 1)).toEqual(['prevent', 'stop']); expect(press(1000, 1600, 2)).toEqual(['prevent', 'stop'])
    expect(press(1000, 1000 + TWICE_MS, 1)).toEqual([]); expect(press(null, 1100, 1)).toEqual([]); expect(press(1000, 9000, 2)).toEqual([])
  })
  it('never drops a key’s click, however soon', () => { expect(press(1000, 1001, 0)).toEqual([]) })
})

it('where a tap moves what’s under it, only a press in the same place is its second half', () => {
  const press = (x: number, now: number, detail = 1) => { let dropped = false; dropSamePlace({ at: 1000, x: 300, y: 30 }, { detail, clientX: x, clientY: 30, preventDefault: () => { dropped = true }, stopPropagation: () => undefined }, now); return dropped }
  expect(press(305, 1100)).toBe(true); expect(press(305, 1500, 2)).toBe(true)
  expect(press(100, 1100)).toBe(false); expect(press(305, 1500)).toBe(false); expect(press(0, 1001, 0)).toBe(false)
  dropSamePlace(null, { detail: 1, clientX: 0, clientY: 0, preventDefault: () => { throw new Error('dropped') }, stopPropagation: () => undefined }, 5)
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
