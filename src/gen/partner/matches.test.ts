import { describe, expect, it } from 'vitest'
import { BIOBUZZ as G } from '../../subjects/ftc/biobuzz.ts'
import { QUESTIONS } from '../../subjects/ftc/debrief.ts'
import { KINDS, MATCHES } from './matches.ts'

const NUMBER = /\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|half)\b/gi
const counts = (x: string) => (x.match(NUMBER) ?? []).map((n) => n.toLowerCase())

describe('the made-up matches', () => {
  it('each has a story and the four questions, with one plain answer, one that blames and one that says little', () => {
    expect(MATCHES.length).toBeGreaterThanOrEqual(4)
    expect(new Set(MATCHES.map((m) => m.id)).size).toBe(MATCHES.length)
    for (const m of MATCHES) {
      expect(m.asks).toHaveLength(QUESTIONS.length)
      for (const a of m.asks) expect(Object.keys(a).sort()).toEqual([...KINDS].sort())
    }
  })
  it('says nothing twice', () => {
    const all = MATCHES.flatMap((m) => [...m.story, ...m.asks.flatMap((a) => KINDS.flatMap((k) => a[k]))])
    expect(all.filter((x, i) => all.indexOf(x) !== i)).toEqual([])
  })
  it('the three are about as long as each other, and the plain one isn’t the longest every time', () => {
    let longest = 0
    const all = MATCHES.flatMap((m) => m.asks)
    for (const a of all) {
      const n = KINDS.map((k) => a[k][0].length)
      expect(Math.max(...n) / Math.min(...n), a.plain[0]).toBeLessThan(1.5)
      if (a.plain[0].length === Math.max(...n)) longest++
    }
    expect(longest / all.length).toBeLessThan(0.65)
  })
  it('every number is the team’s own or the dated config’s', () => {
    const game = [G.timing.endgameWhistle, G.pinSeconds].map(String)
    for (const m of MATCHES) {
      const text = [...m.story, ...m.asks.flatMap((a) => KINDS.flatMap((k) => a[k]))]
      // "Two words", "three plain facts": counting what's in front of you.
      for (const x of text.map((y) => y.replace(/two words|Three plain facts/g, ''))) for (const n of counts(x)) expect(/^\d+$/.test(n) ? game : m.own, `${n}: ${x}`).toContain(n)
    }
    const pin = MATCHES.find((m) => m.id === 'pin')!
    expect(pin.story.join(' ')).toContain(`A pin can last ${G.pinSeconds} seconds`)
    expect(G.fouls.major).toBeGreaterThan(G.fouls.minor)
  })
  it('names nobody, and tells nobody off', () => {
    for (const m of MATCHES) for (const x of [m.title, ...m.story, ...m.asks.flatMap((a) => KINDS.flatMap((k) => a[k]))]) {
      expect(x).not.toMatch(/['"]|—|\b(?:he|she|him|her|his|hers)\b|\bteam \d|\b[A-Z]\d{3}\b|your age/)
      expect(x).not.toMatch(/\b[A-Z]{2,}\b/)
    }
    for (const m of MATCHES) for (const a of m.asks) for (const k of KINDS) expect(a[k][1], a[k][1]).not.toMatch(/\b(?:you’re|that’s) wrong\b|\bcorrect\b|not quite|excuse|blam|\bshould\b|good job|well done|\blazy\b/i)
  })
})
