// The copy-a-number baseline: how long this device and input method take just
// to type a number. Fluency timing and placement measure speed on top of it
// (the plan's "time to copy a number, plus about 1 s"). A short check of
// COPY_ITEMS numbers runs before a session whenever the device has fewer than
// COPY_MIN correct copies for the input method in use.

import type { Input } from '../sync/events.ts'
import type { Derived } from './fold.ts'
import type { Rng } from './rng.ts'

export const COPY_ITEMS = 5
export const COPY_MIN = 3
/** Used until a device has its own baseline. */
export const DEFAULT_COPY_MS = 2000

/** Numbers to copy: two 2-digit, two 3-digit and one 4-digit, no leading zeros, shuffled. */
export function copyTexts(r: Rng): string[] {
  const n = (digits: number) => String(r.int(10 ** (digits - 1), 10 ** digits - 1))
  return r.shuffle([n(2), n(2), n(3), n(3), n(4)])
}

export function needsCopyCheck(d: Derived, writer: string, inp: Input): boolean {
  return (d.copy[writer]?.[inp]?.length ?? 0) < COPY_MIN
}

/** Median correct copy time for this device and input, or the default before there are enough. */
export function copyMs(d: Derived, writer: string, inp: Input): number {
  const xs = d.copy[writer]?.[inp] ?? []
  if (xs.length < COPY_MIN) return DEFAULT_COPY_MS
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2)
}
