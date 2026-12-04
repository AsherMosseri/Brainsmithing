// The app's day starts at 4:00 am local time, so a late-night session still
// counts as "today". Due-ness always compares these day numbers, never raw
// times (FSRS-7's fast trace can schedule an Again seconds later).

export const DAY_START_HOUR = 4

/** Whole local calendar day number of `d`, shifted so days start at 4:00 am. */
export function studyDay(d: Date): number {
  const n = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000
  return d.getHours() < DAY_START_HOUR ? n - 1 : n
}

/** The local 4:00 am that starts study day `day`. */
export function dayStart(day: number): Date {
  const u = new Date(day * 86_400_000)
  return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate(), DAY_START_HOUR)
}
