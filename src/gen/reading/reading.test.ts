import { describe, expect, it } from 'vitest'
import { PASSAGE_COUNT } from '../../subjects/reading/catalog.ts'
import { BAND_SCORES, common, grade, readingScore, syllables, TALKED } from './check/score.ts'
import { verifyPassage } from './check/verify.ts'
import { proseOf, type Band, type Size } from './kit.ts'
import './load-now.ts'
import { allPassages, makeReading, numbered, passageVersion } from './reading.ts'

const every = allPassages().flatMap((p) => p.questions.map((q, n) => ({ p, q, n })))
const at = (size: Size, band?: Band) => allPassages().filter((p) => p.size === size && (band === undefined || p.band === band))

describe('the passages', () => {
  it('are as many as the planner thinks, none twice', () => {
    for (const size of ['s', 'm', 'l', 'x'] as const) for (const band of [1, 2, 3] as const) expect(at(size, band).length, size + band).toBe(PASSAGE_COUNT[size][band - 1])
    expect(at('s').length).toBeGreaterThanOrEqual(60)
    expect(at('m').length).toBeGreaterThanOrEqual(30)
    expect(at('l').length).toBeGreaterThanOrEqual(10)
    expect(at('x').length).toBeGreaterThanOrEqual(3)
    expect(new Set(allPassages().map((p) => p.id)).size).toBe(allPassages().length)
    expect(new Set(allPassages().map((p) => p.title)).size).toBe(allPassages().length)
  })
  it('pass the check written apart from them', () => {
    expect(allPassages().flatMap(verifyPassage)).toEqual([])
  })
  it('vary: at least eight forms, and never three of one form in a row', () => {
    expect(new Set(allPassages().map((p) => p.form)).size).toBeGreaterThanOrEqual(8)
    for (const size of ['s', 'm'] as const) for (const band of [1, 2, 3] as const) {
      const forms = at(size, band).map((p) => p.form)
      forms.forEach((f, i) => { if (i > 1) expect(f === forms[i - 1] && f === forms[i - 2], `${size}${band} at ${i}: ${f}`).toBe(false) })
    }
  })
  it('read as hard as the band each is filed under, and each band harder than the one before', () => {
    const seen = common(allPassages().map(proseOf)), score = new Map(allPassages().map((p) => [p.id, readingScore(proseOf(p), seen)]))
    for (const p of allPassages()) {
      const [lo, hi] = BAND_SCORES[p.band], s = score.get(p.id)!
      expect(s, `${p.id}: ${s.toFixed(1)}`).toBeLessThanOrEqual(hi)
      if (!TALKED.includes(p.form)) expect(s, `${p.id}: ${s.toFixed(1)}`).toBeGreaterThanOrEqual(lo)
    }
    for (const size of ['s', 'm'] as const) {
      const mean = ([1, 2, 3] as const).map((b) => { const xs = at(size, b).map((p) => score.get(p.id)!); return xs.reduce((a, x) => a + x, 0) / xs.length })
      expect(mean[0], size).toBeLessThan(mean[1] - 0.3)
      expect(mean[1], size).toBeLessThan(mean[2] - 0.3)
    }
  })
})

describe('the questions', () => {
  it('cover every kind, none of them most of the bank', () => {
    const n: Record<string, number> = {}
    for (const { q } of every) n[q.kind] = (n[q.kind] ?? 0) + 1
    expect(Object.keys(n).sort()).toEqual(['central', 'compare', 'data', 'detail', 'evidence', 'infer', 'structure', 'word'])
    expect(Math.max(...Object.values(n)) / every.length).toBeLessThan(0.35)
  })
  it('have the right choice in every place about as often, and not told apart by its length', () => {
    const place = [0, 0, 0, 0]
    let longest = 0, shortest = 0
    for (const { p, q, n } of every) {
      for (const seed of [1, 2, 3, 4]) place[makeReading(p.id, n, seed).answer.options.findIndex((o) => o.text === q.right)]++
      if (q.wrong.every((w) => w.text.length < q.right.length)) longest++
      if (q.wrong.every((w) => w.text.length > q.right.length)) shortest++
    }
    for (const x of place) expect(x / every.length / 4).toBeGreaterThan(0.2)
    expect(longest / every.length).toBeLessThan(0.36)
    expect(shortest / every.length).toBeLessThan(0.36)
  })
  it('say why each wrong choice is wrong, for more than one reason in a question', () => {
    for (const { p, q, n } of every) if (q.kind !== 'evidence') expect(new Set(q.wrong.map((w) => w.why)).size, `${p.id}#${n}`).toBe(3)
    const faults = new Set(every.flatMap(({ q }) => q.wrong.map((w) => w.fault)))
    expect(faults.size).toBeGreaterThanOrEqual(6)
  })
  it('ask for paragraph numbers only where a question, or a reason once it’s answered, names one', () => {
    for (const { p, q, n } of every) expect(numbered(q, false), `${p.id}#${n}`).toBe(/paragraphs? \d/i.test([q.ask, q.right, ...q.wrong.map((w) => w.text)].join(' ')))
    expect(every.some(({ q }) => numbered(q, false))).toBe(true)
    expect(every.some(({ q }) => !numbered(q, true))).toBe(true)
  })
  it('stay the same for the same passage, unless its version is bumped', () => {
    const snap: Record<string, string> = {}
    for (const p of allPassages()) {
      let h = 2166136261
      for (const c of JSON.stringify([p.title, p.parts, p.questions])) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0
      snap[`${p.id}@${passageVersion(p.id)}`] = h.toString(16)
    }
    expect(snap).toMatchSnapshot()
  })
})

describe('the score', () => {
  it('counts syllables as a dictionary does, for words of every shape', () => {
    // Each checked by hand; the whole bank was compared with a pronouncing dictionary once (docs/reading.md).
    const said: Record<string, number> = { make: 1, makes: 1, table: 2, boxes: 2, jumped: 1, wanted: 2, careful: 2, movement: 2, being: 2, radio: 3, quiet: 2, poet: 2, violin: 3, earlier: 3, ocean: 2, special: 2, question: 2, 'isn’t': 2, 'don’t': 1, language: 2, beautiful: 3, rhythm: 2, science: 2, people: 2, area: 3, geologist: 4, century: 3, telescope: 3 }
    const off = Object.entries(said).filter(([w, n]) => syllables(w) !== n).map(([w, n]) => `${w}: ${syllables(w)}, not ${n}`)
    expect(off.length, off.join(', ')).toBeLessThanOrEqual(2)
  })
  it('rises with longer sentences and longer words', () => {
    expect(grade('The cat sat. The dog ran. It was hot.')).toBeLessThan(1)
    expect(grade('Notwithstanding considerable meteorological uncertainty, the expedition proceeded toward unfamiliar territory.')).toBeGreaterThan(14)
  })
})
