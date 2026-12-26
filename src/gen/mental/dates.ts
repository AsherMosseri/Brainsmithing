// The calendar tricks' own arithmetic (Conway's Doomsday rule, with Fong and
// Walters's "odd + 11" for the year). Nothing here asks the computer's clock or
// its calendar: verify.ts checks every date against Date.UTC.

import { isLeap } from '../answers.ts'

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
export const daysIn = (y: number, m: number): number => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]
/** The day of month m that falls on the year's anchor day. */
export const anchorDate = (y: number, m: number): number => [isLeap(y) ? 4 : 3, isLeap(y) ? 29 : 28, 7, 4, 9, 6, 11, 8, 5, 10, 7, 12][m - 1]
/** The day each hundred years counts from: Friday, Wednesday, Tuesday, Sunday. */
export const CENTURY: Record<number, number> = { 1800: 5, 1900: 3, 2000: 2, 2100: 0 }

/** "Odd + 11" on the last two digits: each number it goes through. */
export function yearWork(yy: number): { first: number; half: number; second: number; left: number; on: number } {
  const first = yy % 2 ? yy + 11 : yy, half = first / 2, second = half % 2 ? half + 11 : half, left = second % 7
  return { first, half, second, left, on: (7 - left) % 7 }
}
/** The weekday of a year's anchor dates, Sunday as 0. */
export const anchorDay = (y: number): number => (CENTURY[Math.floor(y / 100) * 100] + yearWork(y % 100).on) % 7
/** The weekday of a date, by the trick. */
export const weekday = (y: number, m: number, d: number): number => (((anchorDay(y) + d - anchorDate(y, m)) % 7) + 7) % 7
