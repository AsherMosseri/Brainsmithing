import { describe, expect, it } from 'vitest'
import { steps } from './steps.ts'

const later = () => new Promise((r) => setTimeout(r, 1))

describe('what goes in the log', () => {
  it('goes in order, one at a time', async () => {
    const done: string[] = [], kept: boolean[] = [], s = steps((k) => kept.push(k))
    s.add(async () => { await later(); done.push('a') }, async () => { done.push('b') })
    s.add(async () => { done.push('c') })
    await s.tried()
    expect(done).toEqual(['a', 'b', 'c']); expect(kept.every(Boolean)).toBe(true)
  })
  it('waits when it can’t be kept, says so, and is there once it can, once and in order', async () => {
    const done: string[] = [], kept: boolean[] = [], s = steps((k) => kept.push(k))
    let full = true
    const put = (x: string) => async () => { await later(); if (full) throw new Error('full'); done.push(x) }
    s.add(put('a'), put('b'))
    await s.tried()
    expect(done).toEqual([]); expect(kept).toEqual([false])
    s.add(put('c'))
    await s.tried()
    expect(done).toEqual([]); expect(kept).toEqual([false, false])
    full = false
    s.add(put('d'))
    await s.tried()
    expect(done).toEqual(['a', 'b', 'c', 'd']); expect(kept.at(-1)).toBe(true)
  })
})
