// Every reported question becomes a case here (from Checks › Copy for a
// report). A case on the current generator version must regenerate the same
// prompt and grade the response as the case expects; a case on an older
// version records a fix that shipped (the version went up), so its generator
// must have moved on.

import { describe, expect, it } from 'vitest'
import { check } from '../../subjects/mental/items.ts'
import { byId, makeItem } from './index.ts'
import { genParts } from './report.ts'
import cases from './regressions.json'
import type { Tier } from './types.ts'
import './load-now.ts'

interface Case { gen: string; tier: number; seed: number; prompt?: string; resp: string; expect: 'right' | 'wrong'; note: string }

describe('regressions from reported questions', () => {
  for (const c of cases as Case[]) {
    it(`${c.gen} tier ${c.tier} seed ${c.seed}: ${c.note}`, () => {
      const { tech, v, decoy } = genParts(c.gen)
      const t = byId.get(tech)
      expect(t, `unknown generator ${tech}`).toBeDefined()
      if (t!.v > v) return // fixed in a later version
      expect(t!.v).toBe(v)
      const p = makeItem(t!, c.seed, c.tier as Tier, decoy)
      if (c.prompt) expect(p.prompt).toBe(c.prompt)
      expect(check(p, c.resp)).toBe(c.expect === 'right')
    })
  }
})
