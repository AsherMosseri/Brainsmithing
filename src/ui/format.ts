// Words and numbers as the screens show them.

import type { BlockKind } from '../engine/session.ts'
import { byId } from '../gen/mental/index.ts'

export const longDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

/** "22:30" -> "10:30 pm". */
export function time12(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  const ap = h < 12 ? 'am' : 'pm'
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${ap}`
}

export const minutesText = (m: number) => (m <= 1 ? 'About a minute' : `About ${m} minutes`)

export const titleOf = (tech: string) => byId.get(tech)?.title ?? tech

export function blockLabel(kind: BlockKind, tech?: string): string {
  switch (kind) {
    case 'baseline': return 'Getting a baseline'
    case 'warmup': return 'Warm-up'
    case 'review': return 'Review'
    case 'lesson': return tech ? `New: ${titleOf(tech)}` : 'New trick'
    case 'practice': return 'Practice'
    case 'rebuild': return tech ? `Refresher: ${titleOf(tech)}` : 'Refresher'
  }
}

export const pct = (x: number) => `${Math.round(x * 100)}%`
