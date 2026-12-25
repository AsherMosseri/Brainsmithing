// Answers typed by hand, right and wrong, each with the verdict it should get.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { amount, problem, skillOf } from '../src/gen/spanish/index.ts'
import { judge } from '../src/gen/spanish/judge.ts'
import type { Kind } from '../src/gen/spanish/kit.ts'
import type { Problem } from '../src/gen/spanish/make.ts'

const lines = readFileSync(new URL('./spanish-check/answers.txt', import.meta.url), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'))
function find(id: string, kind: Kind, en: string): Problem {
  const s = skillOf(id)
  if (!s) throw new Error(`no ${id}`)
  for (let i = 0; i < 2 * amount(s, kind) + 40; i++) { const p = problem(id, kind, i); if ((p.en || p.shown).startsWith(en)) return p }
  throw new Error(`${id} has no ${kind} that starts “${en}”`)
}
const asked: { title: string; p: Problem; tries: [string, string][] }[] = []
for (const l of lines) {
  if (/^[=+~] /.test(l)) { const [id, en] = l.slice(2).split(' | '), p = find(id, l[0] === '=' ? 'say' : l[0] === '+' ? 'form' : 'change', en); asked.push({ title: `${id}: ${p.en || p.shown}`, p, tries: [] }) } else { const i = l.indexOf(': '); asked.at(-1)!.tries.push([l.slice(0, i), l.slice(i + 2)]) }
}

describe('what’s said about answers typed by hand', () => {
  it('covers most skills', () => { expect(asked.length).toBeGreaterThanOrEqual(55); expect(asked.flatMap((a) => a.tries).length).toBeGreaterThanOrEqual(220) })
  for (const { title, p, tries } of asked) it(title, () => {
    expect(tries.map(([, typed]) => { const v = judge(p, { typed }); return `${v.v === 'right' ? (v.printed.length ? 'note' : 'right') : v.v}: ${typed}` })).toEqual(tries.map((t) => t.join(': ')))
    for (const [, typed] of tries) { const v = judge(p, { typed }); if (v.v !== 'right') { expect(v.say.length, typed).toBeGreaterThan(0); for (const s of v.say) { expect(s, typed).not.toMatch(/undefined|null|``/); expect(s.split('`').length % 2, s).toBe(1) } } }
  })
})
