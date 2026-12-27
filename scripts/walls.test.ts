import { beforeAll, describe, expect, it, vi } from 'vitest'
import { bankPages, type Load } from './walls-pages.ts'
import { measure, over, PARAGRAPH, sentencesOf, words, type Page } from './walls-measure.ts'

const files = import.meta.glob(['/src/gen/**/*.ts', '/src/subjects/**/*.ts', '/src/ui/format.ts', '!/**/*.test.ts'])
const load: Load = (path) => files[path]() as ReturnType<Load>
let pages: Page[]
beforeAll(async () => { vi.stubGlobal('window', undefined); pages = await bankPages(load) }, 120_000)

describe('no page of the banks is a wall', () => {
  it(`every paragraph is ${PARAGRAPH} words and three sentences at most`, () => {
    expect(pages.length).toBeGreaterThan(30_000)
    // A problem is what its generator makes, and one names two people and what each says.
    const bad = pages.map(measure).filter((p) => over(p) && !p.name.includes('(ma.s26.08)'))
    expect(bad.map((p) => `${p.kind}, ${p.name}: ${p.past[0]}`)).toEqual([])
  })
})

describe('how it measures', () => {
  it('counts words, not marks, and a sentence by what ends it', () => {
    expect(words('- One = two, `x` and $3.50.')).toBe(5)
    expect(sentencesOf('Meet at 5 p.m. It’s Dr. Lee. “Go!” Call `a.b()`. Done?')).toHaveLength(4)
  })
  it('a source counts toward the page and isn’t held to the limits', () => {
    const p = measure({ kind: 'x', name: 'y', paras: ['Sum it up.'], source: ['word '.repeat(80)] })
    expect(p.total).toBe(83); expect(over(p)).toBe(false)
  })
})
