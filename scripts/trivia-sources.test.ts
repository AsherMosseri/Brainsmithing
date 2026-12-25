import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FACTS } from '../src/gen/trivia/bank/facts.ts'

describe('the facts', () => {
  it('each say where they were checked, in a file the app doesn’t ship', () => {
    const { pages } = JSON.parse(readFileSync(new URL('../data/trivia/sources.json', import.meta.url), 'utf8')) as { pages: { site: string; page: string; url: string; facts: string[] }[] }
    const cited = pages.flatMap((p) => p.facts)
    expect(FACTS.map((f) => f.id.slice(3)).filter((id) => !cited.includes(id))).toEqual([])
    expect(cited.filter((id) => !FACTS.some((f) => f.id === `tr.${id}`))).toEqual([])
    for (const p of pages) { expect(p.url).toMatch(/^https:\/\/[^ ]+$/); expect(p.page && p.site).toBeTruthy() }
    expect(new Set(pages.map((p) => p.url)).size).toBe(pages.length)
  })
})
