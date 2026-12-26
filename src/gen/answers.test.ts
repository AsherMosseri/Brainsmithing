import { describe, expect, it } from 'vitest'
import { dayFrom, parseDay, parseSpan, plainSpan, rangeText, showSpan, zerosOut } from './answers.ts'
import { dec } from './dec.ts'
import type { NearAnswer } from './mental/types.ts'

describe('answers that aren’t one exact number', () => {
  it('reads a day from its name, a short form or its number, and nothing else', () => {
    expect(['Saturday', 'sat', 'SATUR', '6', ' Sun ', '0'].map(parseDay)).toEqual([6, 6, 6, 6, 0, 0])
    expect(['', 's', 'sa', '7', 'x', 'Saturdays', '-1'].map(parseDay)).toEqual([null, null, null, null, null, null, null])
  })
  it('moves on the seven days by a number, or to the next day with that letter', () => {
    expect([dayFrom('', '3'), dayFrom('', 's'), dayFrom('Sunday', 's'), dayFrom('Saturday', 'S'), dayFrom('', 't'), dayFrom('Tuesday', 't'), dayFrom('Thursday', 't')]).toEqual(['Wednesday', 'Sunday', 'Saturday', 'Sunday', 'Tuesday', 'Thursday', 'Tuesday'])
    expect([dayFrom('', '7'), dayFrom('', 'h'), dayFrom('Monday', 'Enter')]).toEqual([null, null, null])
  })
  it('writes a length of time for the log and for the screen', () => {
    expect([275, 60, 65, 5, 1439].map(plainSpan)).toEqual(['4:35', '1:00', '1:05', '0:05', '23:59'])
    expect([275, 60, 65, 5].map(showSpan)).toEqual(['4 h 35 min', '1 h', '1 h 5 min', '5 min'])
    for (let m = 1; m < 1440; m++) expect(parseSpan(plainSpan(m))).toEqual({ min: m, carried: true })
    expect(parseSpan('3:95')).toEqual({ min: 275, carried: false })
    for (const bad of ['', '4', '4:', '4:5', '435', ':35', '4:355', '4.35']) expect(parseSpan(bad), bad).toBeNull()
  })
  it('knows a zero too many or too few, and leaves zero itself alone', () => {
    const a: NearAnswer = { kind: 'near', value: dec(8169), places: 0, lo: dec(7352), hi: dec(8986), close: '' }
    expect(rangeText(a)).toBe('from 7,352 to 8,986')
    expect(zerosOut(a, '80000')).toMatch(/ten times too big/)
    expect(zerosOut(a, '80')).toMatch(/a hundred times too small/)
    expect([zerosOut(a, '8000'), zerosOut(a, '5000'), zerosOut(a, '0'), zerosOut(a, '')]).toEqual([null, null, null, null])
  })
})
