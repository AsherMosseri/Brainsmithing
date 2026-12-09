// The coach's team settings, read from the `st` events (the values live only
// there, never in the repo): team number, event code, the robot's tip cycle
// and the next event's date. Plus the checks the settings form uses.

/** FTCScout numbers a season by the year it starts: 2026 is 2026-27 (checked against the API: 2027 has no events yet, and 2026's run from September 2026). */
export const SEASON = 2026

export const KEYS = { team: 'ftc.team', event: 'ftc.event', cycle: 'ftc.cycle', next: 'ftc.next' } as const

export const CYCLE = { def: 20, min: 6, max: 60 } as const

export interface CoachSettings {
  team: string | null
  event: string | null
  /** Seconds for one tip cycle (load, drive, launch). */
  cycle: number
  /** YYYY-MM-DD. */
  next: string | null
}

type Folded = Readonly<Record<string, { val: unknown } | undefined>>

/** A team number: 1 to 6 digits, no leading zero. */
export const cleanTeam = (s: string): string | null => (/^[1-9]\d{0,5}$/.test(s.trim()) ? s.trim() : null)
/** An event code as FTCScout writes it: letters and digits, upper case. */
export const cleanEvent = (s: string): string | null => (/^[A-Za-z0-9]{2,20}$/.test(s.trim()) ? s.trim().toUpperCase() : null)
/** Whole seconds in range. */
export function cleanCycle(s: string | number): number | null {
  const n = typeof s === 'number' ? s : Number(s.trim())
  return Number.isInteger(n) && n >= CYCLE.min && n <= CYCLE.max ? n : null
}
/** A real calendar date as YYYY-MM-DD. */
export function cleanDate(s: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim())
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const dt = new Date(Date.UTC(y, mo - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? s.trim() : null
}

const str = (v: unknown, clean: (s: string) => string | null) => (typeof v === 'string' ? clean(v) : null)

export function coachSettings(settings: Folded): CoachSettings {
  const cycle = settings[KEYS.cycle]?.val
  return {
    team: str(settings[KEYS.team]?.val, cleanTeam),
    event: str(settings[KEYS.event]?.val, cleanEvent),
    cycle: (typeof cycle === 'number' || typeof cycle === 'string' ? cleanCycle(cycle) : null) ?? CYCLE.def,
    next: str(settings[KEYS.next]?.val, cleanDate),
  }
}
