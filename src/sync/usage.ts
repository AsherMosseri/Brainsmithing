// A dev-only guard on Firestore spend: per device and day, billed reads and
// writes, with an alert past 5,000 reads or 2,000 writes (the free tier is
// 50,000 and 20,000 a day; a heavy day should be about 150 and 425).

export const USAGE_ALERT = { reads: 5000, writes: 2000 } as const

export interface Usage { day: number; reads: number; writes: number }

export function addUsage(u: Usage | null, day: number, reads: number, writes: number): Usage {
  const base = u && u.day === day ? u : { day, reads: 0, writes: 0 }
  return { day, reads: base.reads + reads, writes: base.writes + writes }
}

export function overLimit(u: Usage): ('reads' | 'writes')[] {
  return (['reads', 'writes'] as const).filter((k) => u[k] > USAGE_ALERT[k])
}
