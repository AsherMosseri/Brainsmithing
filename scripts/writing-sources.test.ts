import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { TASKS as LONGER } from '../src/gen/writing/bank/longer.ts'
import { TASKS as SESSION } from '../src/gen/writing/bank/session.ts'

describe('the writing tasks', () => {
  it('each say where their facts were checked, in a file the app doesn’t ship, or that there was nothing to check', () => {
    const { pages, own } = JSON.parse(readFileSync(new URL('../data/writing/sources.json', import.meta.url), 'utf8')) as { pages: { site: string; page: string; url: string; tasks: string[] }[]; own: string[] }
    const all = [...SESSION, ...LONGER], key = (id: string) => id.split('.')[3], cited = pages.flatMap((p) => p.tasks)
    expect(all.filter((t) => !cited.includes(key(t.id)) && !own.includes(key(t.id))).map((t) => t.id)).toEqual([])
    expect([...cited, ...own].filter((k) => !all.some((t) => key(t.id) === k))).toEqual([])
    expect(own.filter((k) => cited.includes(k))).toEqual([])
    // How something works always rests on a page.
    expect(all.filter((t) => t.kind === 'how' && own.includes(key(t.id))).map((t) => t.id)).toEqual([])
    for (const p of pages) { expect(p.url).toMatch(/^https:\/\/[^ ]+$/); expect(p.page && p.site).toBeTruthy() }
    expect(new Set(pages.map((p) => p.url)).size).toBe(pages.length)
  })
})
