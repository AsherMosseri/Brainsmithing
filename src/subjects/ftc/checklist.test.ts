import { describe, expect, it } from 'vitest'
import { CHECKLIST, TIMING } from './checklist.ts'

describe('pre-match checklist and timing card', () => {
  it('has unique ids, short lines, and no stray values', () => {
    const ids = CHECKLIST.flatMap((g) => g.checks.map((c) => `${g.id}.${c.id}`))
    expect(new Set(ids).size).toBe(ids.length)
    for (const g of CHECKLIST) for (const c of g.checks) {
      expect(c.text.length).toBeLessThan(130)
      expect(c.text).not.toMatch(/undefined|NaN/)
    }
    for (const t of TIMING) expect(t.value).not.toMatch(/undefined|NaN/)
  })

  it('reads its clock from the config', () => {
    expect(TIMING.slice(0, 5).map((t) => t.value)).toEqual(['30 s', '8 s', '2:00', 'from 1:00 left', '0:20 left'])
  })
})
