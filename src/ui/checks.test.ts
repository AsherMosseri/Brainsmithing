import { describe, expect, it } from 'vitest'
import { spotAt } from '../diagram/mark.ts'
import type { Grid } from '../diagram/types.ts'
import { makeMath, mathById } from '../gen/math/index.ts'
import { answerText } from '../subjects/items.ts'
import type { Stored } from '../sync/events.ts'
import '../gen/words/load-now.ts'
import '../gen/spelling/load-now.ts'
import '../gen/reading/load-now.ts'
import { findPassage } from '../gen/reading/reading.ts'
import '../gen/trivia/load-now.ts'
import '../gen/math/stories/load-now.ts'
import { flaggedRow, markedRow, wantsMaker } from './checks.ts'

describe('questions to check', () => {
  it('lists a reported FTC card, with its question and answer', () => {
    const e = { k: 'rv', id: 'waaaaa_000001', t: 1, card: 'ftc.c.tip', item: 'ftc.c.tip', skill: 'ftc.r2', b: 0, cv: 1, g: 1, ok: false, ms: 900, resp: '10' } as Stored
    const row = markedRow(e)
    expect(row).toMatchObject({ prompt: 'Points for one HIVE tip, in AUTO or TELEOP?', ans: '20', resp: '10', from: 'card ftc.c.tip, version 1' })
    expect(JSON.parse(row!.report('reported'))).toMatchObject({ gen: 'ftc.c.tip@1', note: 'reported' })
  })
  it('lists a fraction answer as it was typed', () => {
    const e = { k: 'at', id: 'waaaaa_000002', t: 2, skill: 'mm.c14', gen: 'mm.c14@1', seed: 7, tier: 1, prompt: '3/4 ÷ 2/5 as a fraction', ans: '15/8', resp: '6/20', b: 0, g: null, ok: false, ms: 900 } as Stored
    const row = markedRow(e)
    expect(row).toMatchObject({ prompt: '3/4 ÷ 2/5 as a fraction', ans: '15/8', resp: '6/20' })
    expect(JSON.parse(row!.report('reported'))).toMatchObject({ gen: 'mm.c14@1', ans: '15/8', resp: '6/20' })
  })
  it('names a card missed more than expected by its question, with no tier', () => {
    const row = flaggedRow('ftc.c.tip@1', { n: 4, wrong: 3, p: 3.6 })
    expect(row?.title).toBe('Points for one HIVE tip, in AUTO or TELEOP?')
    expect(row?.detail).toBe('Missed 3 of 4 though expected right. From card ftc.c.tip, version 1.')
    expect(row?.report).not.toContain('null')
  })
  it('shows a picture question with its picture, and a marked one with both marks', () => {
    const at = (skill: string, seed: number, tier: 1 | 2 | 3, resp: string) => {
      const g = mathById.get(skill)!, p = makeMath(g, seed, tier)
      return { p, e: { k: 'at', id: 'waaaaa_000003', t: 3, skill, gen: `${skill}@${g.v}`, seed, tier, prompt: p.prompt, ans: answerText(p), resp, b: 0, g: null, ok: false, ms: 900 } as Stored & { k: 'at' } }
    }
    const angle = at('ma.s17.05', 4, 2, '181')
    expect(markedRow(angle.e)).toMatchObject({ prompt: angle.p.prompt, picture: { diagram: angle.p.diagram } })
    expect(markedRow(angle.e)!.picture).not.toHaveProperty('mark')
    let seed = 0
    while (makeMath(mathById.get('ma.s4.06')!, seed, 1).answer.kind !== 'spot') seed++
    const point = at('ma.s4.06', seed, 1, '(1, -1)')
    expect(markedRow(point.e)!.picture).toEqual({ diagram: point.p.diagram, mark: { x: 1, y: -1 }, right: spotAt(point.p.diagram as Grid, answerText(point.p)) })
    // Not for a question the log can't make again, nor for one without a picture.
    expect(markedRow({ ...angle.e, prompt: 'Something else' })).not.toHaveProperty('picture')
    expect(markedRow(at('ma.s2.07', 1, 2, '1/2').e)).not.toHaveProperty('picture')
    // A newer generator has replaced the one that went wrong.
    expect(markedRow({ ...angle.e, gen: 'ma.s17.05@0' })).toBeNull()
  })
  it('shows a question that had graphs to pick from with the right one and the one chosen, by name', () => {
    const g = mathById.get('ma.s9.06')!, p = makeMath(g, 5, 3)
    if (p.answer.kind !== 'choice') throw new Error('not four graphs')
    const { text, options } = p.answer, other = options.find((o) => o.text !== text)!
    const e = { k: 'at', id: 'waaaaa_000006', t: 3, skill: g.id, gen: `${g.id}@${g.v}`, seed: 5, tier: 3, prompt: p.prompt, ans: text, resp: other.text, b: 0, g: null, ok: false, ms: 900 } as Stored
    expect(wantsMaker(e)).toBe(true)
    const row = markedRow(e)!
    expect(row.graphs).toEqual([options.find((o) => o.text === text)!, other].map((o) => ({ name: o.text, diagram: o.graph })))
    expect(row).not.toHaveProperty('picture')
    expect(markedRow({ ...e, prompt: 'Something else' } as Stored)).not.toHaveProperty('graphs')
  })
  it('calls four patterns to fold Picture A to D wherever they’re named', () => {
    const g = mathById.get('ma.s17.11')!, seed = Array.from({ length: 200 }, (_, i) => i).find((i) => g.kindOf!(makeMath(g, i, 3)) === 'which one closes up')!, p = makeMath(g, seed, 3)
    if (p.answer.kind !== 'choice') throw new Error('not four pictures')
    const { text, options } = p.answer, other = options.find((o) => o.text !== text)!
    expect(options.map((o) => o.text)).toEqual(['Picture A', 'Picture B', 'Picture C', 'Picture D'])
    expect(p.prompt).toMatch(/Which picture folds into a closed cube\?$/)
    expect(answerText(p)).toBe(text); expect(g.steps(p).at(-1)!.text).toBe(`So: ${text}`)
    const e = { k: 'at', id: 'waaaaa_000007', t: 3, skill: g.id, gen: `${g.id}@${g.v}`, seed, tier: 3, prompt: p.prompt, ans: text, resp: other.text, b: 0, g: null, ok: false, ms: 900 } as Stored
    expect(markedRow(e)!.graphs!.map((x) => x.name)).toEqual([text, other.text])
  })
  it('asks a word’s question again from the bank, by its item id', () => {
    const e = { k: 'rv', id: 'waaaaa_000004', t: 4, card: 'vo.mitigate', item: 'vo.mitigate#t2', skill: 'vo.words', b: 0, cv: 2, g: 1, ok: false, ms: 900, resp: 'fix' } as Stored
    expect(markedRow(e)).toMatchObject({ ans: 'mitigated', resp: 'fix', from: 'vo.mitigate#t2, version 2', prompt: expect.stringMatching(/^Nothing could undo the spill/) })
    // From before its wrong choices changed.
    expect(markedRow({ ...e, cv: 1 } as Stored)).toBeNull()
    expect(markedRow({ ...e, item: 'vo.zyzzyva#t2', card: 'vo.zyzzyva' } as Stored)).toBeNull()
    expect(flaggedRow('vo.p.re#q0@2', { n: 4, wrong: 3, p: 3.6 })).toMatchObject({ title: expect.stringContaining('recede'), detail: 'Missed 3 of 4 though expected right. From vo.p.re#q0, version 2.' })
    expect(flaggedRow('vo.mitigate#t2@0', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
  })
  it('asks a spelling word’s and a fact’s question again from its bank', () => {
    const sp = { k: 'rv', id: 'waaaaa_000005', t: 5, card: 'sp.necessary', item: 'sp.necessary', skill: 'sp.words', b: 0, cv: 1, g: 1, ok: false, ms: 900, resp: 'neccessary' } as Stored
    expect(markedRow(sp)).toMatchObject({ ans: 'necessary', resp: 'neccessary', from: 'sp.necessary, version 1', prompt: expect.stringMatching(/It means “needed”\.$/) })
    const tr = { ...sp, card: 'tr.venus-sunrise', item: 'tr.venus-sunrise', skill: 'tr.facts', g: null, resp: 'In the east' } as Stored
    expect(markedRow(tr)).toMatchObject({ prompt: 'If you could stand on Venus, where would the Sun come up?', ans: 'In the west', resp: 'In the east' })
    expect(markedRow({ ...tr, card: 'tr.zyzzyva', item: 'tr.zyzzyva' } as Stored)).toBeNull()
    expect(flaggedRow('sp.necessary@1', { n: 4, wrong: 3, p: 3.6 })).toMatchObject({ title: expect.stringContaining('Spell the missing word.'), detail: 'Missed 3 of 4 though expected right. From sp.necessary, version 1.' })
    expect(flaggedRow('sp.necessary@0', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
    // A passage's question, by its place in the passage.
    const page = findPassage('rg.m2.anning')!, x = page.questions[1], rg = { ...sp, card: page.id, item: `${page.id}#1`, skill: 'rg.detail', g: null, resp: x.wrong[0].text } as Stored
    expect(markedRow(rg)).toMatchObject({ prompt: `${page.title}: ${x.ask}`, ans: x.right, resp: x.wrong[0].text, from: 'rg.m2.anning#1, version 1' })
    expect(flaggedRow('rg.m2.anning#1@1', { n: 3, wrong: 3, p: 2.7 })?.title).toBe(`${page.title}: ${x.ask}`)
    expect(flaggedRow('rg.m2.anning#1@0', { n: 3, wrong: 3, p: 2.7 })).toBeNull()
  })
  it('drops rows whose card or generator has moved on', () => {
    expect(flaggedRow('ftc.c.tip@0', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
    expect(flaggedRow('ftc.r3@0:2', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
  })
})
