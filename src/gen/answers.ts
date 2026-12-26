// Three kinds of answer that aren't one exact number: a number close enough, a
// day of the week, and a length of time. Here is how each is read, compared and
// said. All three are stored as plain text, like every other answer: "8169",
// "Saturday", "4:35".

import { cmp, div, eq, mul, dec, parseTyped, plain, show, type Dec } from './dec.ts'
import type { DayAnswer, NearAnswer, SpanAnswer } from './mental/types.ts'

// ---------- a number that's close enough ----------

export const closeEnough = (a: NearAnswer, x: Dec): boolean => cmp(x, a.lo) >= 0 && cmp(x, a.hi) <= 0
/** "from 7,352 to 8,986": every answer that counts. */
export const rangeText = (a: NearAnswer): string => `from ${show(a.lo)} to ${show(a.hi)}`
/** What it really comes to, said after the answer. */
export const nearText = (a: NearAnswer): string => (a.exact ? `Exactly, it’s ${show(a.value, a.places)}.` : `More closely, it’s ${show(a.value, a.places)}.`)

/** The right digits with a zero too many or too few, or null. */
export function zerosOut(a: NearAnswer, typed: string): string | null {
  const x = parseTyped(typed)
  if (!x || eq(x, dec(0)) || closeEnough(a, x)) return null
  for (const [k, words] of [[10, 'ten'], [100, 'a hundred'], [1000, 'a thousand']] as const) {
    if (closeEnough(a, div(x, dec(k)))) return `That’s about ${words} times too big, so look at the zeros.`
    if (closeEnough(a, mul(x, dec(k)))) return `That’s about ${words} times too small, so look at the zeros.`
  }
  return null
}

// ---------- a day of the week ----------

/** Sunday is 0, as in the calendar tricks and in Date.UTC. */
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
/** "saturday", "Sat" or "6" -> 6; null for anything else. */
export function parseDay(raw: string): number | null {
  const s = raw.trim().toLowerCase()
  if (/^[0-6]$/.test(s)) return Number(s)
  const i = s.length < 3 ? -1 : DAYS.findIndex((d) => d.toLowerCase().startsWith(s))
  return i === -1 ? null : i
}
export const isLeap = (y: number): boolean => y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)
/** A key on the seven days: a digit is its number, and a letter goes to the next day that starts with it. Null for any other key. */
export function dayFrom(now: string, key: string): string | null {
  if (/^[0-6]$/.test(key)) return DAYS[Number(key)]
  const from = parseDay(now) ?? 6
  for (let i = 1; i <= 7; i++) { const d = DAYS[(from + i) % 7]; if (d[0].toLowerCase() === key.toLowerCase()) return d }
  return null
}

// ---------- a length of time ----------

/** Minutes as they're typed and stored: 275 -> "4:35". */
export const plainSpan = (min: number): string => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`
/** Minutes in words: 275 -> "4 h 35 min". */
export const showSpan = (min: number): string => [...(min >= 60 ? [`${Math.floor(min / 60)} h`] : []), ...(min % 60 || min < 60 ? [`${min % 60} min`] : [])].join(' ')
/** "4:35" as minutes, and whether its minutes are under 60; null when it isn't hours and minutes. */
export function parseSpan(raw: string): { min: number; carried: boolean } | null {
  const m = /^(\d{1,3}):(\d\d)$/.exec(raw.trim())
  return m && { min: Number(m[1]) * 60 + Number(m[2]), carried: Number(m[2]) < 60 }
}

/** What went wrong with a length of time, where its size says so. */
export function spanSlip(a: SpanAnswer, typed: string): string | null {
  const x = parseSpan(typed)
  if (!x) return null
  const off = x.min - a.value
  if (Math.abs(off) === 60) return `The minutes are right and the hours are one ${off > 0 ? 'over' : 'short'}. The part before the first full hour isn’t an hour.`
  if (Math.abs(off) === 720) return 'That’s twelve hours out, so check am and pm.'
  return null
}

/** How an answer of one of these kinds is stored. */
export const storedAs = (a: NearAnswer | DayAnswer | SpanAnswer): string =>
  a.kind === 'near' ? plain(a.value, a.places) : a.kind === 'day' ? DAYS[a.value] : plainSpan(a.value)
