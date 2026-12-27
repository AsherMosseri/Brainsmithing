import { describe, expect, it } from 'vitest'
import { empty } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { U27 } from '../../gen/java/units/u27.ts'
import { BIOBUZZ as G } from './biobuzz.ts'
import { CARDS } from './cards.ts'
import { cardById, diveSlots, dueCards, GENERATORS, genById, INTRO_ORDER, newCards } from './catalog.ts'
import { CHECKLIST, TIMING } from './checklist.ts'
import { STALE } from './stale.ts'
import { citing, generatorSources, refsFrom, refsIn, staleFile } from './team-update.ts'

// Made-up update text: no Team Update wording goes in the repo.
const TEXT = `Changes this week.
Section 11.4.3, rule G403: wording made clearer. See also
Table 10-2 (point values) and Section 6.1 of the guide.`

const gens = generatorSources(60)

describe('Team Updates', () => {
  it('finds rule numbers, tables and sections in an update’s text', () => {
    const r = refsIn(TEXT)
    expect([...r.rules]).toEqual(['G403'])
    expect([...r.tables]).toEqual(['10-2'])
    expect([...r.sections].sort()).toEqual(['11.4.3', '6.1'])
  })

  it('takes a heading’s bare number as a section, and not a size, a price or a score', () => {
    expect([...refsIn('10.5.4 ROBOT Scoring Things\nsome words\n13.4 General Things').sections].sort()).toEqual(['10.5.4', '13.4'])
    expect(refsIn('about 0.5 In all, 6.5 in. wide, $2.50 Each, a 1.2.3-4 Thing, Table 10-2 Values').sections.size).toBe(0)
  })

  it('reads refs typed on the command line, and refuses anything else', () => {
    const r = refsFrom(['G410', 'table:10-2', 'section:11.4'])
    expect([[...r.rules], [...r.tables], [...r.sections]]).toEqual([['G410'], ['10-2'], ['11.4']])
    expect(() => refsFrom(['G41'])).toThrow()
  })

  it('finds every card, generator, checklist and timing line citing a changed rule, and only those', () => {
    const found = citing(refsFrom(['G403']), 'CM', gens).map((f) => f.id)
    expect(found).toContain('timing.Transition')
    expect(found.some((id) => id.startsWith('check.'))).toBe(true)
    for (const id of found) {
      if (cardById.has(id)) expect(cardById.get(id)!.src.rules).toContain('G403')
      else if (genById.has(id)) expect(gens.get(id)!.some((s) => s.rules?.includes('G403'))).toBe(true)
      else if (id.startsWith('check.')) expect(CHECKLIST.flatMap((g) => g.checks).find((c) => `check.${c.id}` === id)!.rules).toContain('G403')
      else expect(TIMING.find((t) => `timing.${t.label}` === id)!.rules).toContain('G403')
    }
    const cited = CARDS.filter((c) => c.src.rules?.includes('G403') && !c.src.doc).map((c) => c.id)
    for (const id of cited) expect(found).toContain(id)
  })

  it('a changed table or section catches what cites it, a section the ones inside it, and only in its own document', () => {
    expect(citing(refsFrom(['table:10-2']), 'CM', gens).map((f) => f.id)).toContain('ftc.c.leave')
    expect(citing(refsFrom(['section:6']), 'CM', gens).map((f) => f.id)).toContain('ftc.c.j.ignore')
    expect(citing(refsFrom(['section:6.2']), 'CM', gens).map((f) => f.id)).not.toContain('ftc.c.j.ignore')
    // The judging guide is cited by page, so any update to it holds back everything citing it, and nothing else.
    const jpg = [...CARDS.filter((c) => c.src.doc === 'JPG').map((c) => c.id), ...GENERATORS.filter((g) => gens.get(g.id)!.some((x) => x.doc === 'JPG')).map((g) => g.id)]
    expect(jpg.length).toBeGreaterThan(0)
    expect(citing(refsFrom(['section:3']), 'JPG', gens).map((f) => f.id).sort()).toEqual(jpg.sort())
  })

  it('keeps rules, tables and sections in their own lists, so a change to one finds it', () => {
    const all = [...CARDS.map((c) => c.src), ...[...gens.values()].flat(), ...CHECKLIST.flatMap((g) => g.checks), ...TIMING]
    for (const x of all) {
      for (const r of x.rules ?? []) expect(r).toMatch(/^[A-Z]\d{3}$/)
      for (const t of x.tables ?? []) expect(t).toMatch(/^\d+-\d+$/)
    }
  })

  it('a change to what counts as a PARK, or to the match clock, finds everything resting on it', () => {
    const park = citing(refsFrom(['section:10.5.4']), 'CM', gens).map((f) => f.id)
    for (const id of ['ftc.c.leave', 'ftc.c.autopark', 'ftc.c.park', 'ftc.c.swarm', 'ftc.r1', 'ftc.r3', 'ftc.r5', 'ftc.r6', 'ftc.s5']) expect(park).toContain(id)
    const clock = citing(refsFrom(['table:9-1']), 'CM', gens).map((f) => f.id)
    for (const id of ['ftc.c.autolen', 'ftc.c.transition', 'ftc.c.whistle', 'check.opmode', 'check.transition', 'check.whistle', 'timing.AUTO', 'timing.Transition', 'timing.TELEOP', 'timing.Train whistle']) expect(clock).toContain(id)
  })

  it('the Java lesson on time left gives AUTO the length the config does', () => {
    const left = U27.skills.find((x) => x.id === 'cs.java.time-left')!
    expect(left.idea).toContain(`Autonomous is ${G.timing.auto} seconds`)
  })

  it('writes stale.ts sorted and without repeats', () => {
    const f = staleFile(['ftc.r2', 'check.signs', 'ftc.r2'], 'TU13')
    expect(f).toContain("export const STALE_SINCE: string | null = 'TU13'")
    expect(f).toContain("new Set<string>([\n  'check.signs',\n  'ftc.r2',\n])")
    expect(staleFile([], null)).toContain('new Set<string>()')
  })

  it('every id held back now names a real item', () => {
    const known = new Set([...CARDS.map((c) => c.id), ...GENERATORS.map((g) => g.id), ...CHECKLIST.flatMap((g) => g.checks.map((c) => `check.${c.id}`)), ...TIMING.map((t) => `timing.${t.label}`)])
    for (const id of STALE) expect(known.has(id), id).toBe(true)
  })
})

describe('sessions skip held-back items', () => {
  it('a held-back card isn’t taught, and a held-back due card waits', () => {
    const d = empty()
    const first = INTRO_ORDER[0].id
    expect(newCards(d, 0).map((c) => c.id)[0]).toBe(first)
    expect(newCards(d, 0, new Set([first])).map((c) => c.id)).not.toContain(first)
    d.cards[first] = { dueDay: 5 } as never
    expect(dueCards({ ...d, cards: { [first]: { ...(d.cards[first] as object), dueDay: 5, lastDay: 1 } as never } }, 9, new Set([first]))).toEqual([])
  })

  it('a dive leaves out held-back skills, and is empty when every one is held back', () => {
    const d = empty()
    const keep = GENERATORS[2].id
    const slots = diveSlots(d, rng(1), 12, new Set(GENERATORS.filter((g) => g.id !== keep).map((g) => g.id)))
    expect(slots.length).toBeGreaterThan(0)
    expect(new Set(slots.map((s) => s.tech))).toEqual(new Set([keep]))
    expect(diveSlots(d, rng(1), 12, new Set(GENERATORS.map((g) => g.id)))).toEqual([])
  })
})
