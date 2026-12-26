import { describe, expect, it } from 'vitest'
import { parseTyped, plain } from '../gen/dec.ts'
import { frac, parseFraction, parseMixed } from '../gen/frac.ts'
import { complete, display, fromKeyboard, MAX_DIGITS, press, type Key } from './keypad.ts'

const type = (keys: Key[], from = '') => keys.reduce(press, from)

describe('keypad', () => {
  it('types numbers, decimals and negatives, and reads back exactly', () => {
    const cases: [Key[], string][] = [
      [['1', '2', '3', '4'], '1234'],
      [['.', '5'], '0.5'],
      [['−', '3', '5'], '−35'],
      [['3', '5', '−'], '−35'],
      [['3', '.', '0', '6'], '3.06'],
    ]
    for (const [keys, raw] of cases) {
      expect(type(keys)).toBe(raw)
      expect(plain(parseTyped(type(keys))!)).toBe(raw.replace('−', '-').replace(/^(-?)\./, '$10.'))
    }
  })
  it('refuses a second point, leading zeros, and too many digits or places', () => {
    expect(type(['1', '.', '2', '.', '3'])).toBe('1.23')
    expect(type(['0', '0', '7'])).toBe('7')
    expect(type(['−', '0', '4'])).toBe('−4')
    expect(type(Array.from({ length: MAX_DIGITS + 3 }, () => '9' as Key)).length).toBe(MAX_DIGITS)
    expect(type(['0', '.', '3', '6', '3', '6', '3', '6'])).toBe('0.3636')
  })
  it('deletes and clears', () => {
    expect(type(['−', '5', 'del'])).toBe('−')
    expect(type(['−', '5', 'del', 'del'])).toBe('')
    expect(type(['4', '2', 'clear'])).toBe('')
  })
  it('shows thousands commas, keeping a trailing point while typing', () => {
    expect(display('1234567')).toBe('1,234,567')
    expect(display('−1234.5')).toBe('−1,234.5')
    expect(display('1000.')).toBe('1,000.')
    expect(display('')).toBe('')
  })
  it('types a fraction: a whole top, one bar, and a bottom that can’t start with zero', () => {
    expect(type(['3', '/', '4'])).toBe('3/4')
    expect(type(['−', '3', '/', '4'])).toBe('−3/4')
    expect(type(['3', '/', '4', '−'])).toBe('−3/4')
    expect(type(['1', '3', '/', '/', '2', '/', '4'])).toBe('13/24')
    expect(type(['3', '/', '0', '1', '0'])).toBe('3/10')
    expect(type(['/', '4'])).toBe('4') // nothing on top yet
    expect(type(['0', '/', '4'])).toBe('4')
    expect(type(['0', '.', '5', '/', '4'])).toBe('0.54') // no fraction of a decimal
    expect(type(['3', '/', '4', '.', '5'])).toBe('3/45')
    expect(type(Array.from({ length: 12 }, (_, i) => (i === 3 ? '/' : '1') as Key)).replace('/', '').length).toBe(MAX_DIGITS)
    expect(type(['3', '/', '4', 'del'])).toBe('3/')
    expect(type(['3', '/', 'del'])).toBe('3')
    expect(type(['3', '/', '4', 'clear'])).toBe('')
    expect(parseFraction(type(['−', '6', '/', '8']))).toEqual({ value: frac(-3, 4), lowest: false })
  })
  it('shows a fraction with commas in either part', () => {
    expect(display('3/4')).toBe('3/4')
    expect(display('3/')).toBe('3/')
    expect(display('−1234/5000')).toBe('−1,234/5,000')
  })
  it('types a mixed number: one space after the whole number, then a fraction', () => {
    expect(type(['2', ' ', '3', '/', '4'])).toBe('2 3/4')
    expect(type(['−', '2', ' ', ' ', '3', '/', '4'])).toBe('−2 3/4')
    expect(type([' ', '2'])).toBe('2') // nothing to put a space after yet
    expect(type(['2', ' ', '0', '3', '/', '0', '4'])).toBe('2 3/4')
    expect(type(['3', '/', ' ', '4'])).toBe('3/4')
    expect(type(['2', '.', '5', ' ', '1'])).toBe('2.51')
    expect(type(['2', ' ', '.', '5'])).toBe('2 5')
    expect(type(['2', ' ', '3', 'del', 'del'])).toBe('2')
    expect(parseMixed(type(['1', '1', ' ', '5', '/', '6']))?.value).toEqual(frac(71, 6))
    expect(display('−1234 3/4')).toBe('−1,234\u00a03/4')
  })
  it('knows when an answer is finished', () => {
    for (const raw of ['5', '−5', '0.5', '3/4', '2 3/4', '0']) expect(complete(raw), raw).toBe(true)
    for (const raw of ['', '−', '3.', '3/', '2 ', '2 3', '2 3/']) expect(complete(raw), raw).toBe(false)
  })
  it('maps hardware keys', () => {
    expect(fromKeyboard(' ')).toBe(' ')
    expect(fromKeyboard('/')).toBe('/')
    expect(fromKeyboard('/', 'NumpadDivide')).toBe('/')
    expect(['7', '.', ',', '-', 'Backspace', 'Delete', 'Enter', 'h'].map((k) => fromKeyboard(k))).toEqual(['7', '.', null, '−', 'del', 'clear', null, null])
    expect(fromKeyboard(',', 'NumpadDecimal')).toBe('.')
  })
  it('reads a typed thousands comma as grouping, not a point', () => {
    const typed = (s: string) => [...s].map((ch) => fromKeyboard(ch)).filter((k): k is Key => k !== null).reduce(press, '')
    expect(typed('1,017')).toBe('1017')
    expect(plain(parseTyped(typed('1,017'))!)).toBe('1017')
    expect(typed('1,000')).toBe('1000')
  })
  it('types a length of time: hours, one colon, and two digits of minutes', () => {
    expect(type(['4', ':', '3', '5'])).toBe('4:35')
    expect(type(['4', ':', '3', '5', '2', ':'])).toBe('4:35')
    expect(type(['4', ':', '0', '5'])).toBe('4:05')
    expect(type([':', '1', '2', ':', '0', '.', '/'])).toBe('12:0')
    expect(type(['del', 'del'], '4:35')).toBe('4:')
    expect(['4', '4:', '4:3', '4:35'].map(complete)).toEqual([true, false, false, true]) // a bare 4 waits for its colon on the screen (Session.tsx)
    expect(display('4:35')).toBe('4:35')
    expect(type([':'], '−4')).toBe('−4')
  })
})
