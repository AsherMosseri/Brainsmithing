import { describe, expect, it } from 'vitest'
import type { Stored } from '../sync/events.ts'
import { flaggedRow, markedRow } from './checks.ts'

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
  it('drops rows whose card or generator has moved on', () => {
    expect(flaggedRow('ftc.c.tip@0', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
    expect(flaggedRow('ftc.r3@0:2', { n: 4, wrong: 3, p: 3.6 })).toBeNull()
  })
})
