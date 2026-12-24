import { describe, expect, it } from 'vitest'
import { backupText, missText, yoursText } from './format.ts'

const DAY = 86_400_000

describe('words on screen', () => {
  it('words a miss with the answer in sentence case', () => {
    expect(missText('-1234.5')).toBe('Not quite. It’s −1,234.5.')
    expect(yoursText('−17')).toBe('You wrote −17.')
    expect(missText('3/4')).toBe('Not quite. It’s 3/4.')
    expect(yoursText('1234/5')).toBe('You wrote 1,234/5.')
    expect(missText('yes')).toBe('Not quite. The answer is yes.')
    expect(yoursText('no')).toBe('You chose no.')
    expect(missText('(3, -2)')).toBe('Not quite. It’s (3, −2).')
    expect(yoursText('(-3, -2)', true)).toBe('You marked (−3, −2).')
    expect(yoursText('7/4', true)).toBe('You marked 7/4.')
  })

  it('says how long since the last backup, or that there has never been one', () => {
    const now = 100 * DAY
    expect(backupText(null, now)).toBe('This device hasn’t saved a backup yet.')
    expect(backupText(now - 14 * DAY, now)).toBe('It’s been 2 weeks since this device saved a backup.')
    expect(backupText(now - 36 * DAY, now)).toBe('It’s been 5 weeks since this device saved a backup.')
  })
})
