import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { PASSAGES as LONGER } from '../src/gen/reading/bank/longer.ts'
import { PASSAGES as SESSION } from '../src/gen/reading/bank/session.ts'

describe('the passages', () => {
  it('each say where they were checked, in a file the app doesn’t ship, or that there was nothing to check', () => {
    const { pages, own } = JSON.parse(readFileSync(new URL('../data/reading/sources.json', import.meta.url), 'utf8')) as { pages: { site: string; page: string; url: string; passages: string[] }[]; own: string[] }
    const all = [...SESSION, ...LONGER], key = (id: string) => id.split('.')[2], cited = pages.flatMap((p) => p.passages)
    expect(all.filter((p) => !cited.includes(key(p.id)) && !own.includes(key(p.id))).map((p) => p.id)).toEqual([])
    expect([...cited, ...own].filter((k) => !all.some((p) => key(p.id) === k))).toEqual([])
    expect(own.filter((k) => cited.includes(k))).toEqual([])
    // Explanations, history, nature and real people's lives always rest on something.
    expect(all.filter((p) => ['explain', 'history', 'nature', 'works', 'profile'].includes(p.form) && own.includes(key(p.id))).map((p) => p.id)).toEqual([])
    for (const p of pages) { expect(p.url).toMatch(/^https:\/\/[^ ]+$/); expect(p.page && p.site).toBeTruthy() }
    expect(new Set(pages.map((p) => p.url)).size).toBe(pages.length)
  })
})
