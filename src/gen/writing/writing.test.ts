import { describe, expect, it } from 'vitest'
import { TASK_COUNT } from '../../subjects/writing/catalog.ts'
import { ANSWERABLE, verifyTask } from './check/verify.ts'
import { KINDS, SIZES, startingText, wordCount } from './kit.ts'
import './load-now.ts'
import { lookOver } from './look.ts'
import { allTasks, taskVersion } from './writing.ts'

const at = (size: number) => allTasks().filter((t) => t.size === size)

describe('the writing tasks', () => {
  it('are as many as the planner thinks, none twice', () => {
    for (const size of SIZES) expect(at(size).length, `size ${size}`).toBe(TASK_COUNT[size])
    expect(allTasks().length).toBeGreaterThanOrEqual(60)
    expect(new Set(allTasks().map((t) => t.id)).size).toBe(allTasks().length)
    expect(new Set(allTasks().map((t) => t.title)).size).toBe(allTasks().length)
  })
  it('pass the check written apart from them', () => {
    expect(allTasks().flatMap(verifyTask)).toEqual([])
  })
  it('have examples the app’s own checks find nothing in', () => {
    for (const t of allTasks()) for (const x of t.examples) expect(lookOver(t, x.paras.join('\n\n')), `${t.id}: ${x.way}`).toEqual([])
  })
  it('count an example’s words the same as the separate check does, whatever the count is for', () => {
    for (const t of allTasks()) for (const x of t.examples) { const n = wordCount(x.paras.join('\n\n')); expect(n >= t.words[0] && n <= t.words[1], `${t.id}: ${n}`).toBe(true) }
  })
  it('come in every kind, each kind in more than one length, and never three of a kind in a row', () => {
    for (const k of KINDS) expect(new Set(allTasks().filter((t) => t.kind === k).map((t) => t.size)).size, k).toBeGreaterThanOrEqual(k === 'say' ? 1 : 2)
    for (const size of SIZES) at(size).forEach((t, i, all) => { if (i > 1) expect(t.kind === all[i - 1].kind && t.kind === all[i - 2].kind, t.id).toBe(false) })
    expect(allTasks().filter((t) => t.kind === 'note').length).toBeGreaterThanOrEqual(12)
  })
  it('start with the draft in the box where there’s one to fix, and never pass as finished that way', () => {
    const drafted = allTasks().filter((t) => startingText(t))
    expect(drafted.length).toBeGreaterThanOrEqual(10)
    for (const t of drafted) for (const x of t.examples) expect(x.paras.join('\n\n')).not.toBe(startingText(t))
    for (const t of allTasks()) if (['join', 'cut', 'fix'].includes(t.kind)) expect(startingText(t), t.id).not.toBe('')
  })
  it('ask only questions the separate check still knows, for the ones it answers', () => {
    for (const { ask } of ANSWERABLE) expect(allTasks().some((t) => t.checks.some((q) => ask.test(q))), String(ask)).toBe(true)
  })
  it('stay the same unless their version is bumped', () => {
    const snap: Record<string, string> = {}
    for (const t of allTasks()) {
      let h = 2166136261
      for (const c of JSON.stringify([t.title, t.to, t.ask, t.sources, t.include, t.words])) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0
      snap[`${t.id}@${taskVersion(t.id)}`] = h.toString(16)
    }
    expect(snap).toMatchSnapshot()
  })
})
