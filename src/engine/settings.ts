// Settings live in the event log as `st` events (newest wins), so every device
// agrees. These are the defaults and the bedtime rule.

import type { Derived } from './fold.ts'

export type Length = 10 | 20 | 30
export type Theme = 'auto' | 'light' | 'dark'

export interface Settings {
  len: Length
  /** "HH:MM" 24-hour, stored only; shown as 12-hour times. Null until asked at first run. */
  bedtime: { school: string; weekend: string } | null
  wake: { school: string; weekend: string } | null
  /** Minutes before bedtime with calmer content; off by default. */
  windDown: number | null
  timer: boolean
  shortcuts: boolean
  theme: Theme
  paused: boolean
  /** FTC drive coaching in sessions (cards, dives). On in season; off retires it from sessions. */
  ftc: boolean
  /** Math in sessions (its check, lessons and reviews). */
  math: boolean
  /** English in sessions (its check, lessons and reviews). */
  english: boolean
  /** Word of the day: a new word at a session's end, and reviews of the ones met. */
  words: boolean
  /** Spelling: a few new words now and then where there's time, and reviews of the ones missed. */
  spelling: boolean
  /** Reading: short and medium passages in sessions, as part of English's share. */
  reading: boolean
  /** Writing: a short piece now and then in sessions, as part of English's share, and longer ones by choice. */
  writing: boolean
  /** A trivia fact at a session's end. */
  trivia: boolean
}

export const DEFAULTS: Settings = {
  len: 10, bedtime: null, wake: null, windDown: null, timer: false, shortcuts: true, theme: 'auto', paused: false, ftc: true, math: true, english: true, words: true, spelling: true, reading: true, writing: true, trivia: true,
}

const KEYS = Object.keys(DEFAULTS) as (keyof Settings)[]

export function settingsOf(d: Derived): Settings {
  const s = { ...DEFAULTS } as Record<string, unknown>
  for (const k of KEYS) if (d.settings[k] !== undefined) s[k] = d.settings[k].val
  return s as unknown as Settings
}

const minutes = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const NOON = 12 * 60
const minuteOfDay = (d: Date) => d.getHours() * 60 + d.getMinutes()
const dayBefore = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)

/** A school night is one followed by a school day: Sunday to Thursday nights. */
export const schoolNight = (eveningOf: Date) => eveningOf.getDay() <= 4

/**
 * After bedtime (until wake time) sessions are light review only. The hours
 * after midnight belong to last night: its bedtime (which may itself be after
 * midnight, like "00:30") and this morning's wake time.
 */
export function isLight(now: Date, s: Settings, isSchoolNight: (eveningOf: Date) => boolean = schoolNight): boolean {
  if (!s.bedtime || !s.wake) return false
  const t = minuteOfDay(now)
  const lastNight = isSchoolNight(dayBefore(now))
  const wake = minutes(lastNight ? s.wake.school : s.wake.weekend)
  if (t < wake) {
    const lastBed = minutes(lastNight ? s.bedtime.school : s.bedtime.weekend)
    return lastBed < NOON ? t >= lastBed : true
  }
  const bed = minutes(isSchoolNight(now) ? s.bedtime.school : s.bedtime.weekend)
  // A bedtime after midnight starts light mode tomorrow morning, not tonight.
  return bed >= NOON && t >= bed
}

/** Minutes until tonight's bedtime (negative once past it), or null; the wind-down window starts below the setting. */
export function minutesToBed(now: Date, s: Settings, isSchoolNight: (eveningOf: Date) => boolean = schoolNight): number | null {
  if (!s.bedtime) return null
  const t = minuteOfDay(now)
  if (t < NOON) {
    const last = minutes(isSchoolNight(dayBefore(now)) ? s.bedtime.school : s.bedtime.weekend)
    return last < NOON ? last - t : null
  }
  const bed = minutes(isSchoolNight(now) ? s.bedtime.school : s.bedtime.weekend)
  return (bed < NOON ? bed + 24 * 60 : bed) - t
}

/** "21:45" -> "9:45 pm" (the app always shows 12-hour times). */
export function twelveHour(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** In the wind-down window: the set number of minutes before tonight's bedtime (off when windDown is null). Calmer sessions then: no new tricks, no timer. */
export function isWindDown(now: Date, s: Settings, isSchoolNight: (eveningOf: Date) => boolean = schoolNight): boolean {
  if (s.windDown === null || isLight(now, s, isSchoolNight)) return false
  const m = minutesToBed(now, s, isSchoolNight)
  return m !== null && m > 0 && m <= s.windDown
}
