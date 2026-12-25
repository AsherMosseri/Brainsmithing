import { describe, expect, it } from 'vitest'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { judge } from '../plain/judge.ts'
import { CHECK_MONEY } from './check.ts'
import { MONEY } from './index.ts'
import { SELF, taxOn } from './year.ts'

checkBank(MONEY, 'mo.', CHECK_MONEY, { choose: 10 })

describe('its notes', () => {
  // The choices are shuffled, so "the first three" means nothing on the page.
  const PLACE = /\b(?:the|these|those) (?:first|second|third|fourth|last|next|top|bottom) (?:one|two|three|four|ones|choice|option|answer|line)s?\b|\b(?:above|below) (?:one|choice|option|answer)s?\b/i
  it('never lean on where a choice stands', () => {
    const off = written(MONEY).filter((p) => p.kind === 'choose' || p.kind === 'all' || p.kind === 'predict').flatMap((p) => [p.why, p.then ?? '', p.look ?? '', ...p.options.flatMap((o) => [o.text, o.why ?? ''])].filter((t) => PLACE.test(t)).map((t) => `${p.skill}/${p.maker}: ${t}`))
    expect(off).toEqual([]); expect(PLACE.test('Scammers ask for the first three.')).toBe(true)
  })
  it('say “1 hour”, not “1 hours”, and “a refund of $840”, not “a $840 refund”', () => {
    const off = spoken(MONEY).filter(({ text }) => /(?<![\d.,$])1 (?!less|minus|plus|adds|is)[a-z]{2,}s\b/.test(text) || /\ba \$?(?:8\d*|11|18)\b/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect([...new Set(off)]).toEqual([])
  })
})

describe('to the cent', () => {
  const some = (id: string, maker: string) => { const all = MONEY.skillOf(id)!.bank.number!, i = all.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => MONEY.problem(id, 'number', i + k * all.length)) }
  const cents = (x: number) => (Math.floor(x * 100 + 0.5 + 1e-7) / 100).toFixed(2)
  it('payroll taxes come out the same however they’re rounded', () => {
    for (const maker of ['both', 'one', 'sent']) for (const p of some('mo.fica', maker)) {
      const pay = Number(/\$([\d,]+)/.exec(p.scene.text![0])![1].replace(',', '')), way = maker === 'one' ? [pay * (p.ask.includes('Medicare') ? 0.0145 : 0.062)] : maker === 'both' ? [pay * 0.0765, Number(cents(pay * 0.062)) + Number(cents(pay * 0.0145))] : [pay * 0.153, 2 * Number(cents(pay * 0.0765))]
      for (const x of way) expect(judge(p, { typed: cents(x), picks: [] }).v, `${p.scene.text![0]} ${x}`).toBe('right')
    }
  })
  it('the highest price tag is the highest: a cent more rings up past what’s in hand', () => {
    for (const p of some('mo.sales-tax', 'most')) {
      const [have, pct] = [...p.scene.text![0].matchAll(/\d+/g)].map(Number), rings = (tag: number) => Math.round(Math.round(tag * 100) * (100 + pct) / 100 + 1e-7) / 100
      expect(rings(p.num!.value)).toBeLessThanOrEqual(have); expect(rings(p.num!.value + 0.01)).toBeGreaterThan(have)
    }
  })
  it('a loan is one a lender could offer', () => {
    for (const maker of ['loan', 'longer']) for (const p of some('mo.score', maker)) { const [borrowed] = p.scene.rows!.find((r) => r[0] === 'Borrowed')!.slice(1).map((x) => Number(x.replace(/[$,]/g, ''))); expect(borrowed).toBeGreaterThan(0); expect(p.num!.value).toBeGreaterThan(0); if (maker === 'loan') expect(p.num!.value / borrowed).toBeLessThan(0.5) }
  })
})
it('the self-employment line falls where Schedule SE puts it, and tax climbs a slice at a time', () => {
  expect(433 * SELF.on / 100).toBeLessThan(SELF.from); expect(434 * SELF.on / 100).toBeGreaterThan(SELF.from); expect(taxOn(50_401) - taxOn(50_399)).toBeCloseTo(0.34, 6)
})
