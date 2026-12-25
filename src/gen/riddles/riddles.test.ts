import { describe, expect, it } from 'vitest'
import { plain } from '../words/check/verify.ts'
import { RIDDLES } from './bank/riddles.ts'
import { ACCEPTS } from './check/accepts.ts'

const EMPTY = new Set('a an the your you it its they to of in on and is are was be not no at one that both all with so for'.split(' '))
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => (w.length > 2 || /\d/.test(w)) && !EMPTY.has(w))
/** Beyond the words' own check: nothing dark, rude or about bodies. */
const DARK = /\b(die|dies|died|dead|death|kill\w*|murder\w*|blood|grave|coffin|funeral|drown\w*|poison\w*|hanged|naked|nude|toilet|butt|fat|ugly|stupid|dumb)\b/i

/** Trick questions, where the answer sits in plain sight on purpose. Each was read. */
const PLAIN_SIGHT = new Set(['match-first', 'incorrectly', 'take-apples', 'dirt', 'chess-five', 'ball-back', 'cup-coffee', 'race-second', 'photo-shoot', 'before-everest', 'eggs-boil'].map((x) => `rd.${x}`))

describe('the riddles', () => {
  it('are about 120, none twice, each with a hint and one answer', () => {
    expect(RIDDLES.length).toBeGreaterThanOrEqual(115)
    expect(RIDDLES.length).toBeLessThanOrEqual(130)
    expect(new Set(RIDDLES.map((x) => x.id)).size).toBe(RIDDLES.length)
    expect(new Set(RIDDLES.map((x) => words(x.ask).join(' '))).size).toBe(RIDDLES.length)
    for (const x of RIDDLES) {
      expect(x.id).toMatch(/^rd\.[a-z0-9-]+$/)
      expect(x.ask, x.id).toMatch(/\?$/)
      expect(x.hint, x.id).toMatch(/[.?”]$/)
    }
  })
  it('are short, plain, kind, and in American English', () => {
    const errs = RIDDLES.flatMap((x) => [...plain(x.ask, `${x.id}: the riddle`, 260), ...plain(x.hint, `${x.id}: the hint`, 120), ...plain(x.answer, `${x.id}: the answer`, 160), ...(x.more ? plain(x.more, `${x.id}: the note`, 200) : [])])
    expect(errs).toEqual([])
    expect(RIDDLES.filter((x) => DARK.test([x.ask, x.hint, x.answer, x.more].join(' '))).map((x) => `${x.id}: ${DARK.exec([x.ask, x.hint, x.answer, x.more].join(' '))![0]}`)).toEqual([])
  })
  it('never show the answer, in the riddle or in the hint', () => {
    const shown: string[] = []
    for (const x of RIDDLES) {
      const keys = ACCEPTS[x.id] === null ? [] : [...(ACCEPTS[x.id] ?? [])]
      for (const [where, s] of [['riddle', x.ask], ['hint', x.hint]] as const) for (const k of keys) {
        const ks = words(k), has = words(s)
        // A number may be in the riddle as one of the numbers given; a whole answer of words may not.
        if (ks.length && !/^\d+$/.test(k) && ks.every((w) => has.includes(w)) && !PLAIN_SIGHT.has(x.id)) shown.push(`${x.id}: the ${where} says “${k}”`)
      }
    }
    expect(shown).toEqual([])
  })
  it('have a list of answers to take, or say that a person has to read them', () => {
    expect(Object.keys(ACCEPTS).sort()).toEqual(RIDDLES.map((x) => x.id).sort())
    for (const x of RIDDLES) {
      const a = ACCEPTS[x.id]
      if (a) { expect(a.length, x.id).toBeGreaterThan(0); expect(new Set(a).size, x.id).toBe(a.length) }
    }
    expect(Object.values(ACCEPTS).filter((a) => a === null).length).toBeLessThan(10)
  })
  it('stay the same riddle for the same id, unless the version is bumped', () => {
    expect(RIDDLES.map((x) => [x.id, x.ask, x.answer])).toMatchSnapshot()
  })
})
