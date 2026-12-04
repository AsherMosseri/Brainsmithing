import { beforeAll, describe, expect, it } from 'vitest'
import { rng } from './rng.ts'
import { createSchedulers, type Schedulers } from './fsrs.ts'
import { empty, fold, needsRefold } from './fold.ts'
import { eventId } from '../sync/ids.ts'
import type { AttemptEv, Stored } from '../sync/events.ts'
import { studyDay } from './day.ts'

let sch: Schedulers
beforeAll(async () => { sch = await createSchedulers() })

const T0 = new Date(2026, 11, 7, 18).getTime()
const at = (w: string, seq: number, t: number, extra: Partial<AttemptEv> = {}): Stored => ({
  id: eventId(w, seq), k: 'at', t, skill: 'mm.a1', gen: 'mm.a1@1', seed: seq, tier: 1,
  prompt: '8 + 5', ans: '13', resp: '13', ok: true, ms: 1500, b: -1.5, g: null, vis: true, ...extra,
})

/** A plausible history from one writer: daily sessions, some graded first reviews. */
function history(w: string, seed: number, days: number): Stored[] {
  const r = rng(seed), out: Stored[] = []
  let seq = 0, t = T0
  const skills = ['mm.a1', 'mm.a2', 'mm.a4', 'mm.a6']
  for (let d = 0; d < days; d++) {
    t = T0 + d * 86_400_000 + r.int(0, 3) * 3_600_000
    const graded = new Set<string>()
    for (let i = 0; i < 12; i++) {
      const skill = r.pick(skills), ok = r.bool(0.8)
      const g = graded.has(skill) ? (ok ? 3 : null) : ok ? 3 : 1
      graded.add(skill)
      out.push(at(w, seq++, (t += r.int(2000, 20000)), { skill, ok, g: g as 1 | 3 | null, ms: r.int(800, 9000), b: r.int(-25, 5) / 10 }))
    }
    if (d % 3 === 0) out.push({ id: eventId(w, seq++), k: 'st', t: (t += 1000), key: 'sessionLen', val: r.pick([10, 20, 30]) })
  }
  return out
}

describe('fold', () => {
  it('updates ability, skill and cards from attempts', () => {
    const d = fold(sch, [
      at('waaaaa', 0, T0, { g: 3 }),
      at('waaaaa', 1, T0 + 5000, { ok: false }),
    ])
    expect(d.subjects.mm.n).toBe(2)
    expect(d.skills['mm.a1'].attempts).toBe(2)
    expect(d.skills['mm.a1'].times).toEqual([1500])
    expect(d.cards['mm.a1'].c7.reps).toBe(1)
    expect(d.cards['mm.a1'].dueDay).toBeGreaterThan(studyDay(new Date(T0)))
    expect(d.last?.id).toBe(eventId('waaaaa', 1))
  })

  it('resolves settings newest-wins, ties broken by writer', () => {
    const d = fold(sch, [
      { id: eventId('wbbbbb', 0), k: 'st', t: 10, key: 'theme', val: 'dark' },
      { id: eventId('waaaaa', 0), k: 'st', t: 10, key: 'theme', val: 'light' },
      { id: eventId('waaaaa', 1), k: 'st', t: 5, key: 'len', val: 20 },
      { id: eventId('wbbbbb', 1), k: 'st', t: 9, key: 'len', val: 30 },
    ])
    expect(d.settings.theme.val).toBe('dark')
    expect(d.settings.len.val).toBe(30)
  })

  it('applies corrections first: "I was right" re-scores, void drops', () => {
    const miss = at('waaaaa', 0, T0, { ok: false, g: 1 })
    const base = fold(sch, [miss])
    const fixed = fold(sch, [miss, { id: eventId('waaaaa', 1), k: 'fx', t: T0 + 60_000, ref: miss.id, fix: 'right' }])
    expect(fixed.skills['mm.a1'].v).toBeGreaterThan(base.skills['mm.a1'].v)
    expect(fixed.cards['mm.a1'].c7.lapses).toBe(0)
    const voided = fold(sch, [miss, { id: eventId('waaaaa', 1), k: 'fx', t: T0 + 60_000, ref: miss.id, fix: 'void' }])
    expect(voided.skills['mm.a1']).toBeUndefined()
  })

  it('gives the same state from a snapshot plus the rest as from scratch', () => {
    const all = [...history('waaaaa', 1, 20), ...history('wbbbbb', 2, 20)]
    const full = fold(sch, all)
    const r = rng(99)
    const sorted = [...all].sort((a, b) => (a.t - b.t) || (a.id < b.id ? -1 : 1))
    for (let k = 0; k < 15; k++) {
      const cut = r.int(0, sorted.length)
      const snap = fold(sch, sorted.slice(0, cut))
      expect(needsRefold(snap, sorted.slice(cut))).toBe(false)
      expect(fold(sch, sorted.slice(cut), snap)).toEqual(full)
    }
  })

  it('merges two offline devices the same way in any read order', () => {
    const a = history('waaaaa', 3, 10), b = history('wbbbbb', 4, 10)
    expect(fold(sch, [...a, ...b])).toEqual(fold(sch, [...b, ...a]))
  })

  it('asks for a re-fold when an older event or a back-reaching correction arrives', () => {
    const evs = history('waaaaa', 5, 5)
    const snap = fold(sch, evs)
    const late = at('wbbbbb', 0, evs[3].t - 1)
    expect(needsRefold(snap, [late])).toBe(true)
    expect(() => fold(sch, [late], snap)).toThrow()
    const fx: Stored = { id: eventId('waaaaa', 999), k: 'fx', t: snap.last!.t + 1000, ref: evs[2].id, fix: 'right' }
    expect(needsRefold(snap, [fx])).toBe(true)
    expect(needsRefold({ ...snap, fv: 0 }, [])).toBe(true)
    expect(needsRefold(snap, [at('waaaaa', 1000, snap.last!.t + 5)])).toBe(false)
    expect(needsRefold(empty(), evs)).toBe(false)
  })
})
