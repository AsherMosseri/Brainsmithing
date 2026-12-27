import { describe, expect, it } from 'vitest'
import { empty } from '../engine/fold.ts'
import { baselineInput, countdownShown, mostUsed, scratchOffered, watchAway } from './timing.ts'

const withCopies = (writer: string, inp: 'pad' | 'kbd', n: number) => {
  const d = empty()
  d.copy[writer] = { [inp]: Array.from({ length: n }, () => 1500) }
  return d
}

describe('session timing rules', () => {
  it('times against whichever input has the copy baseline, so the check runs once per device', () => {
    // A Mac (likely the keyboard) whose check was done by clicking the keypad.
    const clicked = withCopies('w1', 'pad', 3)
    expect(baselineInput(clicked, 'w1', 'kbd')).toBe('pad')
    expect(baselineInput(clicked, 'w1', 'pad')).toBe('pad')
    expect(baselineInput(withCopies('w1', 'kbd', 3), 'w1', 'kbd')).toBe('kbd')
    expect(baselineInput(withCopies('w1', 'pad', 2), 'w1', 'kbd')).toBeNull()
    expect(baselineInput(empty(), 'w1', 'pad')).toBeNull()
  })

  it('takes the input most of the check was typed with', () => {
    expect(mostUsed(['pad', 'pad', 'kbd', 'pad', 'kbd'], 'kbd')).toBe('pad')
    expect(mostUsed(['kbd', 'pad'], 'pad')).toBe('kbd')
    expect(mostUsed([], 'pad')).toBe('pad')
  })

  it('stops counting an answer’s time when the page hides or the window loses focus', () => {
    const win = new EventTarget()
    const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' })
    let away = 0
    const stop = watchAway(win, doc, () => { away++ })
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(away).toBe(0)
    win.dispatchEvent(new Event('blur'))
    expect(away).toBe(1)
    doc.visibilityState = 'hidden'
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(away).toBe(2)
    stop()
    win.dispatchEvent(new Event('blur'))
    expect(away).toBe(2)
  })

  it('shows the countdown only on timed blocks, and never in wind-down or after bedtime', () => {
    expect(countdownShown({ timer: true, block: 'review', calm: false })).toBe(true)
    expect(countdownShown({ timer: true, block: 'warmup', calm: false })).toBe(true)
    expect(countdownShown({ timer: true, block: 'practice', calm: false })).toBe(true)
    expect(countdownShown({ timer: false, block: 'review', calm: false })).toBe(false)
    expect(countdownShown({ timer: true, block: 'review', calm: true })).toBe(false)
    for (const block of ['lesson', 'rebuild', 'baseline'] as const) expect(countdownShown({ timer: true, block, calm: false })).toBe(false)
  })

  it('offers the scratch pad where a problem is worked out, and never against a clock', () => {
    for (const block of ['warmup', 'review', 'lesson', 'practice', 'rebuild', 'check', 'close'] as const) expect(scratchOffered({ worked: true, timed: false, block })).toBe(true)
    expect(scratchOffered({ worked: true, timed: true, block: 'warmup' })).toBe(false)
    expect(scratchOffered({ worked: true, timed: false, block: 'baseline' })).toBe(false)
    expect(scratchOffered({ worked: false, timed: false, block: 'practice' })).toBe(false)
  })
})
