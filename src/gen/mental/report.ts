// Reported questions: which generator and version an item came from, whether
// a newer version has replaced it, and the line Checks copies for a report.

import { byId } from './index.ts'

/** "mm.a1@1" or "mm.a1@1/d" → the technique and the version the item came from. */
export function genParts(gen: string): { tech: string; v: number; decoy: boolean } {
  const [id, rest = ''] = gen.split('@')
  return { tech: id, v: Number.parseInt(rest, 10), decoy: rest.endsWith('/d') }
}

/** A newer generator version exists, so the item that went wrong can't be served again. */
export function superseded(gen: string): boolean {
  const { tech, v } = genParts(gen)
  const t = byId.get(tech)
  return t !== undefined && Number.isFinite(v) && t.v > v
}

/** One line to paste into a report; it becomes a regression case. */
export function reportLine(c: { gen: string; tier: number; seed?: number; prompt?: string; ans?: string; resp?: string; note: string }): string {
  return JSON.stringify(c)
}

export const hideKey = (id: string) => `check.hidden.${id}`
