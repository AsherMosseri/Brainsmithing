import { describe, expect, it } from 'vitest'
import { COPY_KEPT, empty, fold } from './fold.ts'
import { createSchedulers } from './fsrs.ts'
import { rng } from './rng.ts'
import { copyMs, copyTexts, DEFAULT_COPY_MS, needsCopyCheck } from './copy.ts'
import type { Stored } from '../sync/events.ts'

let n = 0
const cp = (writer: string, ms: number, ok = true, inp: 'pad' | 'kbd' = 'pad'): Stored =>
  ({ k: 'cp', text: '482', resp: ok ? '482' : '428', ms, inp, t: 1000 + n, id: `${writer}_${String(n++).padStart(6, '0')}` }) as Stored

describe('copy-a-number baseline', () => {
  it('draws five numbers of 2 to 4 digits', () => {
    const xs = copyTexts(rng('c'))
    expect(xs).toHaveLength(5)
    expect(xs.map((x) => x.length).sort()).toEqual([2, 2, 3, 3, 4])
    expect(xs.every((x) => x[0] !== '0')).toBe(true)
  })

  it('keeps correct copy times per device and input, never touching ability', async () => {
    const sch = await createSchedulers()
    const evs = [cp('waaaaa', 1800), cp('waaaaa', 2200, false), cp('waaaaa', 2000), cp('wbbbbb', 900, true, 'kbd'), cp('waaaaa', 2600)]
    const d = fold(sch, evs)
    expect(d.copy.waaaaa.pad).toEqual([1800, 2000, 2600])
    expect(d.copy.wbbbbb.kbd).toEqual([900])
    expect(d.subjects).toEqual({})
    expect(d.skills).toEqual({})
    expect(needsCopyCheck(d, 'waaaaa', 'pad')).toBe(false)
    expect(needsCopyCheck(d, 'waaaaa', 'kbd')).toBe(true)
    expect(needsCopyCheck(d, 'wccccc', 'pad')).toBe(true)
    expect(copyMs(d, 'waaaaa', 'pad')).toBe(2000)
    expect(copyMs(d, 'wbbbbb', 'kbd')).toBe(DEFAULT_COPY_MS)
    expect(copyMs(empty(), 'waaaaa', 'pad')).toBe(DEFAULT_COPY_MS)
  })

  it('keeps only the newest times', async () => {
    const sch = await createSchedulers()
    const d = fold(sch, Array.from({ length: COPY_KEPT + 4 }, (_, i) => cp('wddddd', 1000 + i)))
    expect(d.copy.wddddd.pad).toHaveLength(COPY_KEPT)
    expect(d.copy.wddddd.pad![0]).toBe(1004)
  })
})
