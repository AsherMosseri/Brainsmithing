import { describe, expect, it } from 'vitest'
import { empty, fold } from './fold.ts'
import { createSchedulers } from './fsrs.ts'
import { DEFAULTS, isLight, isWindDown, minutesToBed, settingsOf, twelveHour, type Settings } from './settings.ts'
import type { Stored } from '../sync/events.ts'

const s: Settings = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '09:00' } }
// Dec 2026: Thu 3, Fri 4, Sat 5, Sun 6, Mon 7.
const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m)

describe('settings', () => {
  it('starts from the defaults and takes the newest value of each key', async () => {
    expect(settingsOf(empty())).toEqual(DEFAULTS)
    const sch = await createSchedulers()
    const ev = (t: number, key: string, val: unknown, id: string) => ({ k: 'st', key, val, t, id }) as Stored
    const d = fold(sch, [ev(1, 'len', 20, 'waaaaa_000001'), ev(2, 'theme', 'dark', 'waaaaa_000002'), ev(3, 'len', 30, 'waaaaa_000003')])
    expect(settingsOf(d)).toMatchObject({ len: 30, theme: 'dark', timer: false })
  })

  it('uses school-night bedtimes Sunday to Thursday and weekend ones Friday and Saturday', () => {
    expect(isLight(at(3, 21, 59), s)).toBe(false)
    expect(isLight(at(3, 22, 0), s)).toBe(true) // Thursday
    expect(isLight(at(4, 22, 30), s)).toBe(false) // Friday: 11:00 pm
    expect(isLight(at(4, 23, 0), s)).toBe(true)
    expect(isLight(at(6, 22, 15), s)).toBe(true) // Sunday is a school night
  })

  it('counts the early morning as last night, until that morning’s wake time', () => {
    expect(isLight(at(4, 6, 0), s)).toBe(true) // Friday morning after a school night: wake 6:30
    expect(isLight(at(4, 6, 45), s)).toBe(false)
    expect(isLight(at(5, 8, 0), s)).toBe(true) // Saturday: weekend wake 9:00
    expect(isLight(at(5, 9, 5), s)).toBe(false)
    expect(isLight(at(7, 6, 0), s)).toBe(true) // Monday after Sunday's school night
  })

  it('handles a bedtime after midnight', () => {
    const late: Settings = { ...s, bedtime: { school: '22:00', weekend: '00:30' } }
    expect(isLight(at(4, 23, 30), late)).toBe(false) // Friday night, before 12:30 am
    expect(isLight(at(5, 0, 15), late)).toBe(false)
    expect(isLight(at(5, 0, 45), late)).toBe(true)
    expect(minutesToBed(at(4, 23, 30), late)).toBe(60)
    expect(minutesToBed(at(5, 0, 15), late)).toBe(15)
  })

  it('is never light without bedtimes, and counts minutes to bed', () => {
    expect(isLight(at(3, 23, 0), DEFAULTS)).toBe(false)
    expect(minutesToBed(at(3, 21, 15), s)).toBe(45)
    expect(minutesToBed(at(3, 22, 10), s)).toBe(-10)
    expect(minutesToBed(at(3, 9, 0), s)).toBeNull()
  })

  it('shows 12-hour times', () => {
    expect(['21:45', '00:30', '12:00', '07:05'].map(twelveHour)).toEqual(['9:45 pm', '12:30 am', '12:00 pm', '7:05 am'])
  })

  it('winds down in the set minutes before bedtime, and not once light review starts', () => {
    const w: Settings = { ...s, windDown: 30 }
    expect(isWindDown(at(3, 21, 29), w)).toBe(false) // Thursday, bed 10:00 pm
    expect(isWindDown(at(3, 21, 30), w)).toBe(true)
    expect(isWindDown(at(3, 21, 59), w)).toBe(true)
    expect(isWindDown(at(3, 22, 0), w)).toBe(false) // light review from here
    expect(isWindDown(at(4, 22, 40), w)).toBe(true) // Friday, bed 11:00 pm
    expect(isWindDown(at(3, 21, 45), s)).toBe(false) // off
    const late: Settings = { ...w, bedtime: { school: '00:30', weekend: '00:30' } }
    expect(isWindDown(at(4, 0, 10), late)).toBe(true) // the evening of Thursday, after midnight
    expect(isWindDown(at(3, 23, 50), late)).toBe(false)
  })
})

