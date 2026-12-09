// The pre-match checklist's ticks, kept on this device only (localStorage),
// so they work in airplane mode at the field. One match at a time: "New
// match" clears them. Ids no longer in the checklist are dropped on load.

import { CHECKLIST } from './checklist.ts'

export const TICKS_KEY = 'coach.checks'

const KNOWN = new Set(CHECKLIST.flatMap((g) => g.checks.map((c) => `${g.id}.${c.id}`)))

/** A check's key: its group and id ("queue.signs"), since ids only need to be unique within a group. */
export const tickKey = (group: string, check: string) => `${group}.${check}`

export function loadTicks(store: Pick<Storage, 'getItem'> | null): Set<string> {
  try {
    const raw: unknown = JSON.parse(store?.getItem(TICKS_KEY) ?? '[]')
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && KNOWN.has(x)) : [])
  } catch {
    return new Set()
  }
}

export function saveTicks(store: Pick<Storage, 'setItem' | 'removeItem'> | null, ticks: ReadonlySet<string>): void {
  try {
    if (ticks.size === 0) store?.removeItem(TICKS_KEY)
    else store?.setItem(TICKS_KEY, JSON.stringify([...ticks].sort()))
  } catch {
    // Private mode or blocked storage: the ticks still work until the page closes.
  }
}

export const checkCount = () => KNOWN.size
