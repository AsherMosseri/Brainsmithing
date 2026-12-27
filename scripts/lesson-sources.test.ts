import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BIOLOGY } from '../src/gen/biology/index.ts'
import { BUSINESS } from '../src/gen/business/index.ts'
import { CHEMISTRY } from '../src/gen/chemistry/index.ts'
import { COMPUTERS } from '../src/gen/computers/index.ts'
import { EARTH_SPACE } from '../src/gen/earth/index.ts'
import { ENGINEERING } from '../src/gen/engineering/index.ts'
import { EXAM } from '../src/gen/exam/index.ts'
import { PART_TASKS } from '../src/gen/exam/tasks/index.ts'
import { GEOGRAPHY } from '../src/gen/geography/index.ts'
import { HISTORY } from '../src/gen/history/index.ts'
import { ITALIAN } from '../src/gen/italian/index.ts'
import { LECTURA } from '../src/gen/lectura/index.ts'
import { MAPS } from '../src/gen/maps/index.ts'
import { MONEY } from '../src/gen/money/index.ts'
import { PHYSICS } from '../src/gen/physics/index.ts'
import { SAT } from '../src/gen/sat/index.ts'
import { SKILLS } from '../src/gen/skills/index.ts'
import { SPEAKING } from '../src/gen/speaking/index.ts'
import { THINKING } from '../src/gen/thinking/index.ts'

interface Facts { read: string; facts: Record<string, { says: string; pages: string[] }> }
const factsOf = (name: string) => JSON.parse(readFileSync(new URL(`../data/lessons/${name}.json`, import.meta.url), 'utf8')) as Facts

describe.each([['money', MONEY], ['thinking', THINKING], ['computers', COMPUTERS], ['biology', BIOLOGY], ['chemistry', CHEMISTRY], ['physics', PHYSICS], ['business', BUSINESS], ['skills', SKILLS], ['speaking', SPEAKING], ['geography', GEOGRAPHY], ['history', HISTORY], ['engineering', ENGINEERING], ['sat', SAT], ['exam', EXAM], ['italian', ITALIAN], ['lectura', LECTURA], ['maps', MAPS], ['earth', EARTH_SPACE]] as const)('%s', (name, bank) => {
  const { read, facts } = factsOf(name)
  it('has a source for every fact a lesson or a question names, and none that nothing names', () => {
    const named = new Set<string>()
    for (const s of bank.skills) {
      for (const f of s.facts) named.add(f)
      for (const [q, cites] of Object.entries(s.cites)) {
        expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0)
        // A question stands on what its lesson stands on.
        for (const f of cites) { named.add(f); if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
      }
    }
    // Its longer questions in parts name facts of their own.
    if (name === 'exam') for (const t of PART_TASKS) for (const f of t.facts) named.add(f)
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
  })
  it('says what each page says in a line, and where, in whole addresses', () => {
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/)
    for (const [id, f] of Object.entries(facts)) {
      expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0)
      for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/)
    }
  })
})
