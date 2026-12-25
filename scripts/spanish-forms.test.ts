// The conjugator against forms written by hand before there was one.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { command, forms, gerund, join, participle, TENSES } from '../src/gen/spanish/conjugate.ts'

const lines = readFileSync(new URL('./spanish-check/forms.txt', import.meta.url), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
const cells = (l: string) => l.replace(/^[>+] /, '').split('|').map((x) => x.trim())

describe('the forms written by hand', () => {
  const verbs = lines.filter((l) => !/^[>+]/.test(l)).map(cells)
  it('cover 60 verbs or more, in every tense', () => {
    expect(new Set(verbs.map((v) => v[0])).size).toBeGreaterThanOrEqual(60)
    for (const v of verbs) { expect(v, v[0]).toHaveLength(10); for (const t of v.slice(1, 7)) expect(t.split(' '), v[0]).toHaveLength(5) }
  })
  it('are the ones the conjugator makes', () => {
    const off: string[] = []
    let n = 0
    const same = (what: string, made: string, hand: string) => { n++; if (made !== hand) off.push(`${what}: made ${made}, by hand ${hand}`) }
    for (const [verb, ...rest] of verbs) {
      TENSES.forEach((t, i) => rest[i].split(' ').forEach((hand, p) => same(`${verb} ${t} ${p}`, forms(verb, t)[p], hand)))
      if (rest[6] !== '-') same(`${verb} tú`, command(verb, 'tú'), rest[6])
      same(`${verb} -ndo`, gerund(verb), rest[7]); same(`${verb} -do`, participle(verb), rest[8])
    }
    expect(off).toEqual([]); expect(n).toBeGreaterThan(2400)
  })
  it('are never guessed at: a verb that may be irregular, and that nobody has looked up, is refused', () => {
    for (const v of ['erguir', 'roer', 'huir', 'airar', 'hojear', 'bienquerer', 'entretejer']) expect(() => forms(v, 'pres'), v).toThrow(/doesn’t know|not a verb this knows/)
  })
  it('hold for commands, infinitives and -ndo forms with pronouns joined', () => {
    const off: string[] = []
    for (const [verb, p, ...told] of lines.filter((l) => l.startsWith('> ')).map(cells)) (['tú', 'usted', 'ustedes', 'nosotros'] as const).forEach((who, i) => {
      if (told[i] === '-') return
      const made = command(verb, who, p === '-' ? '' : p === 'te/se' ? { tú: 'te', usted: 'se', ustedes: 'se', nosotros: 'nos' }[who] : p)
      if (made !== told[i]) off.push(`${verb} ${p} ${who}: made ${made}, by hand ${told[i]}`)
    })
    for (const [base, p, hand] of lines.filter((l) => l.startsWith('+ ')).map(cells)) if (join(base, p) !== hand) off.push(`${base} ${p}: made ${join(base, p)}, by hand ${hand}`)
    expect(off).toEqual([])
  })
})
