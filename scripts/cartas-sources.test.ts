import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { flagsOf } from '../src/gen/cartas/flags.ts'
import { LETTERS } from '../src/gen/cartas/letters.ts'
import { READS } from '../src/gen/cartas/reads/index.ts'

it('each fact behind the Spanish texts, letters and checks says what it’s for, and where it was read', () => {
  const { read, facts } = JSON.parse(readFileSync(new URL('../data/lessons/cartas.json', import.meta.url), 'utf8')) as { read: string; facts: Record<string, { says: string; pages: string[]; for: string[] }> }
  const names = new Set([...[...READS, ...LETTERS].map((x) => x.id.split('.')[2]), ...flagsOf('Tambien tú y usted vienen?').map((f) => f.id)])
  expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
  for (const [id, f] of Object.entries(facts)) {
    expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0); expect(f.for.length, id).toBeGreaterThan(0)
    for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/)
    expect(f.for.filter((x) => !names.has(x)), id).toEqual([])
  }
  // Every check rests on something, and so do the texts that say how something works.
  const cited = new Set(Object.values(facts).flatMap((f) => f.for))
  for (const x of ['opens', 'you', 'accents', 'sopa', 'agua', 'buzo']) expect(cited, x).toContain(x)
})
