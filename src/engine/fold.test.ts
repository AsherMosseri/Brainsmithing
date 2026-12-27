import { beforeAll, describe, expect, it } from 'vitest'
import { rng } from './rng.ts'
import { createSchedulers, type Schedulers } from './fsrs.ts'
import { checkList, empty, fold, FOLD_VERSION, needsRefold } from './fold.ts'
import { Grade } from './grades.ts'
import { eventId } from '../sync/ids.ts'
import { NOT_LEARNED, type AttemptEv, type Stored } from '../sync/events.ts'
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

import { buildGraph, creditTargets, pullDays } from './graph.ts'

describe('skill graph', () => {
  const g = buildGraph([
    { id: 'mm.a', prereqs: [] },
    { id: 'mm.b', prereqs: [{ id: 'mm.a', w: 1 }] },
    { id: 'mm.c', prereqs: [{ id: 'mm.b', w: 1 }, { id: 'mm.a', w: 0.3 }] },
    { id: 'mm.d', prereqs: [{ id: 'mm.c', w: 0.35 }] },
  ])
  it('computes depth and dependents', () => {
    expect(g.depth.get('mm.a')).toBe(0)
    expect(g.depth.get('mm.d')).toBe(3)
    expect(g.dependents.get('mm.a')?.map((e) => e.id).sort()).toEqual(['mm.b', 'mm.c'])
  })
  it('credits prerequisites with 0.8 decay per extra hop, best path, dropping below 0.2', () => {
    expect(creditTargets(g, 'mm.c')).toEqual([{ id: 'mm.a', w: 0.8 }, { id: 'mm.b', w: 1 }])
    expect(creditTargets(g, 'mm.d')).toEqual([{ id: 'mm.a', w: 0.224 }, { id: 'mm.b', w: 0.28 }, { id: 'mm.c', w: 0.35 }])
    expect(creditTargets(buildGraph([{ id: 'x', prereqs: [] }, { id: 'y', prereqs: [{ id: 'x', w: 0.19 }] }]), 'y')).toEqual([])
  })
  it('rejects cycles and unknown prerequisites', () => {
    expect(() => buildGraph([{ id: 'x', prereqs: [{ id: 'y', w: 1 }] }, { id: 'y', prereqs: [{ id: 'x', w: 1 }] }])).toThrow(/cycle/)
    expect(() => buildGraph([{ id: 'x', prereqs: [{ id: 'z', w: 1 }] }])).toThrow(/unknown/)
  })
  it('pulls heavier edges forward sooner', () => {
    expect(pullDays(1)).toBe(1)
    expect(pullDays(0.35)).toBe(3)
  })
})

describe('fold rules on the graph', () => {
  const g = buildGraph([
    { id: 'mm.a', prereqs: [] },
    { id: 'mm.b', prereqs: [{ id: 'mm.a', w: 0.5 }] },
  ])
  const day = (d: number, h = 18) => new Date(2026, 11, 7 + d, h).getTime()
  let seq = 0
  const ev = (t: number, extra: Partial<AttemptEv>): Stored => at('waaaaa', seq++, t, extra)

  it('turns two half-weight credits into one Good review of the prerequisite, once a day', () => {
    seq = 0
    const base = [ev(day(0), { skill: 'mm.a', g: 3 }), ev(day(0, 19), { skill: 'mm.b', g: 3 })]
    const d0 = fold(sch, base, empty(), g)
    expect(d0.credit['mm.a']).toBe(0.5)
    expect(d0.cards['mm.a'].c7.reps).toBe(1)
    const d1 = fold(sch, [ev(day(9), { skill: 'mm.b', g: 3 })], d0, g)
    expect(d1.credit['mm.a']).toBe(0)
    expect(d1.cards['mm.a'].c7.reps).toBe(2)
    expect(d1.cards['mm.a'].lastDay).toBe(studyDay(new Date(day(9))))
    // Implicit reviews don't count as explicit history.
    expect(d1.hist['mm.a'].length).toBe(1)
  })

  it('gives no credit from retries or to a card that lapsed recently', () => {
    seq = 100
    const d0 = fold(sch, [
      ev(day(0), { skill: 'mm.a', g: 1, ok: false }),
      ev(day(0, 19), { skill: 'mm.b', g: 3 }),
      ev(day(0, 20), { skill: 'mm.b', g: 3, blk: 'retry' }),
    ], empty(), g)
    expect(d0.credit['mm.a']).toBe(0.5)
    const d1 = fold(sch, [ev(day(5), { skill: 'mm.b', g: 3 })], d0, g)
    expect(d1.credit['mm.a']).toBe(1) // lapse 5 days ago blocks the conversion; credit waits
    expect(d1.cards['mm.a'].c7.reps).toBe(1)
  })

  it('pulls dependents forward after an Again', () => {
    seq = 200
    const d0 = fold(sch, [ev(day(0), { skill: 'mm.a', g: 3 }), ev(day(0, 19), { skill: 'mm.b', g: 3 })], empty(), g)
    expect(d0.cards['mm.b'].dueDay).toBeGreaterThan(studyDay(new Date(day(3))))
    const d1 = fold(sch, [ev(day(1), { skill: 'mm.a', g: 1, ok: false })], d0, g)
    expect(d1.cards['mm.b'].dueDay).toBe(studyDay(new Date(day(1))) + 2)
    expect(d1.lastAgain['mm.a']).toBe(studyDay(new Date(day(1))))
  })

  it('re-scores a twin pair when the first miss is marked "I was right"', () => {
    seq = 300
    // A carded trick (the review twin path): an earlier Good made the card.
    const card = ev(day(0) - 9 * 86_400_000, { skill: 'mm.a', ok: true, g: 3 })
    const first = ev(day(0), { skill: 'mm.a', ok: false, g: null })
    const twin = ev(day(0) + 9000, { skill: 'mm.a', ok: true, g: 2, tw: first.id })
    const plain = fold(sch, [card, first, twin])
    const fx: Stored = { id: eventId('waaaaa', seq++), k: 'fx', t: day(0) + 60_000, ref: first.id, fix: 'right' }
    const fixed = fold(sch, [card, first, twin, fx])
    expect(plain.hist['mm.a'].at(-1)!.g).toBe(2)
    expect(fixed.hist['mm.a'].at(-1)!.g).toBe(3)
    expect(fixed.anomalies).toEqual([first.id])
  })

  it('grades a re-scored missed twin as a slip (Hard), and a placed trick gets no card from it', () => {
    seq = 350
    const card = ev(day(0) - 9 * 86_400_000, { skill: 'mm.a', ok: true, g: 3 })
    const first = ev(day(0), { skill: 'mm.a', ok: false, g: null })
    const twin = ev(day(0) + 9000, { skill: 'mm.a', ok: false, g: 1, tw: first.id })
    const fxTwin: Stored = { id: eventId('waaaaa', seq++), k: 'fx', t: day(0) + 60_000, ref: twin.id, fix: 'right' }
    const carded = fold(sch, [card, first, twin, fxTwin])
    expect(carded.hist['mm.a'].at(-1)!.g).toBe(2)
    expect(carded.lastAgain['mm.a']).toBeUndefined()
    // No card before: the placed path. A missed twin would card it; re-scored, it doesn't.
    const placed = fold(sch, [first, twin, fxTwin])
    expect(placed.cards['mm.a']).toBeUndefined()
    const fxFirst: Stored = { id: eventId('waaaaa', seq++), k: 'fx', t: day(0) + 61_000, ref: first.id, fix: 'right' }
    expect(fold(sch, [first, twin, fxFirst]).cards['mm.a']).toBeUndefined()
  })

  it("drops a retry's Good once the Again it followed is re-scored (no second review that day)", () => {
    seq = 380
    const card = ev(day(0) - 9 * 86_400_000, { skill: 'mm.a', ok: true, g: 3 })
    const first = ev(day(0), { skill: 'mm.a', ok: false, g: null })
    const twin = ev(day(0) + 9000, { skill: 'mm.a', ok: false, g: 1, tw: first.id })
    const retry = ev(day(0) + 90_000, { skill: 'mm.a', ok: true, g: 3, blk: 'retry' })
    const plain = fold(sch, [card, first, twin, retry])
    expect(plain.cards['mm.a'].c7.reps).toBe(3)
    const fx: Stored = { id: eventId('waaaaa', seq++), k: 'fx', t: day(0) + 95_000, ref: twin.id, fix: 'right' }
    const fixed = fold(sch, [card, first, twin, retry, fx])
    expect(fixed.cards['mm.a'].c7.reps).toBe(2)
  })

  it('counts lesson stops across days until the lesson passes', () => {
    seq = 390
    const mk = (t: number, mark: 'stopped' | 'passed'): Stored => ({ id: eventId('waaaaa', seq++), k: 'mk', t, skill: 'mm.a', mark })
    const d = fold(sch, [mk(day(0), 'stopped'), mk(day(1), 'stopped')])
    expect(d.marks['mm.a'].stops?.n).toBe(2)
    expect(fold(sch, [mk(day(2), 'passed')], d).marks['mm.a'].stops).toBeUndefined()
  })

  it('tracks surprise misses, marks and history', () => {
    seq = 400
    const evs: Stored[] = []
    // Build up a strong estimate, then miss an easy item twice.
    for (let i = 0; i < 30; i++) evs.push(ev(day(0) + i * 10_000, { skill: 'mm.a', b: -2.5 }))
    evs.push(ev(day(1), { skill: 'mm.a', b: -2.5, ok: false }), ev(day(1) + 5000, { skill: 'mm.a', b: -2.5, ok: false }))
    evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: day(1) + 6000, skill: 'mm.a', mark: 'gate-fail' })
    evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: day(1) + 7000, skill: 'mm.a', mark: 'gate-fail' })
    evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: day(1) + 8000, skill: 'mm.a', mark: 'placed' })
    evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: day(2), skill: 'mm.a', mark: 'placed' })
    const d = fold(sch, evs)
    expect(d.skills['mm.a'].last3.filter(Boolean).length).toBe(2)
    expect(d.marks['mm.a'].gateFails).toEqual({ day: studyDay(new Date(day(1))), n: 2 })
    expect(d.marks['mm.a'].placed).toBe(studyDay(new Date(day(1))))
  })

  it("doesn't re-fold for a report", () => {
    seq = 500
    const evs = [ev(day(0), {}), ev(day(0) + 1000, {})]
    const snap = fold(sch, evs)
    const report: Stored = { id: eventId('waaaaa', seq++), k: 'fx', t: day(0) + 5000, ref: evs[0].id, fix: 'report' }
    expect(needsRefold(snap, [report])).toBe(false)
    expect(fold(sch, [report], snap).anomalies).toEqual([evs[0].id])
  })
})

describe('check list', () => {
  it('flags a question missed twice in three tries when it was expected right, and not a hard one', async () => {
    let n = 0
    const at = (gen: string, b: number, ok: boolean) => ({
      k: 'at', skill: 'mm.a1', gen, seed: n, tier: 2, prompt: 'x', ans: '1', resp: ok ? '1' : '2', ok, ms: 3000, b, g: null,
      t: 1_000_000 + n * 1000, id: `waaaaa_${String(n++).padStart(6, '0')}`,
    }) as Stored
    const d = fold(sch, [at('mm.a1@1', -5, false), at('mm.a1@1', -5, true), at('mm.a1@1', -5, false), at('mm.a2@1', 0, false), at('mm.a2@1', 0, false), at('mm.a2@1', 0, true)])
    expect(d.items['mm.a1@1:2']).toMatchObject({ n: 3, wrong: 2 })
    expect(checkList(d)).toEqual(['mm.a1@1:2'])
  })
})

describe('fold inputs', () => {
  it('pins the skill graph to FOLD_VERSION (change an edge or weight: bump FOLD_VERSION and update this pin)', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { HOP_DECAY, MIN_CREDIT } = await import('./graph.ts')
    const first = (await import('../../data/math/first-edges.json')).default, second = (await import('../../data/math/edges-119.json')).default, third = (await import('../../data/math/edges-149.json')).default, fourth = (await import('../../data/math/edges-182.json')).default, fifth = (await import('../../data/math/edges-203.json')).default, sixth = (await import('../../data/math/edges-263.json')).default, live = (await import('../../data/math/live-edges.json')).default, english = (await import('../../data/english/live-edges.json')).default
    const pin = (of: (id: string) => boolean) => {
      const edges = [...GRAPH.prereqs].filter(([id]) => of(id)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, es]) => `${id}<${es.filter((e) => of(e.id)).map((e) => `${e.id}:${e.w}`).join(',')}`)
      const text = JSON.stringify({ edges, HOP_DECAY, MIN_CREDIT })
      let h = 2166136261
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0
      return h.toString(16)
    }
    expect([...GRAPH.prereqs].every(([id, es]) => es.every((e) => e.id.slice(0, 3) === id.slice(0, 3))), 'an edge between subjects').toBe(true)
    // The edges among mental math's first three strands are what they were in version 8, before math joined the graph. Version 15 added strands D and E.
    // The edges among the 37 math skills of version 9 are what they were then, and so are those among the 119 of version 11, the 149 of version 12, the 182 of version 13, the 203 of versions 14 and 15, the 263 of versions 16 and 17 and the 334 of version 18.
    // The edges among the 56 English skills of versions 11 to 16 are what they were, too.
    expect({ FOLD_VERSION, mental: pin((id) => /^mm\.[abc]/.test(id)), five: pin((id) => id.startsWith('mm.')), first: pin((id) => id in first), second: pin((id) => id in second), third: pin((id) => id in third), fourth: pin((id) => id in fourth), fifth: pin((id) => id in fifth), sixth: pin((id) => id in sixth), live: pin((id) => id in live), math: pin((id) => id.startsWith('ma.')), grammar: pin((id) => id in english), english: pin((id) => id.startsWith('en.')) })
      .toEqual({ FOLD_VERSION: 19, mental: '5a319e0e', five: '584c6a63', first: '41b332a5', second: 'd8a07548', third: '156dddcc', fourth: '77883bda', fifth: '5636303', sixth: 'bfa5f79a', live: 'a3e65839', math: '8ab11653', grammar: 'bfa7eda6', english: 'b9434b9a' })
  })
})

describe('math joining the log', () => {
  it('folds a log from before math to the same mental math and FTC state', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { digest } = await import('./golden.ts')
    // Seven sessions, FTC and a catch-up gap among them, and their state, both written by the app as it was before math.
    const before = (await import('./fixtures/before-math.json')).default as unknown as { events: Stored[]; state: unknown }
    expect(before.events.length).toBeGreaterThan(200)
    const d = fold(sch, before.events, undefined, GRAPH)
    expect(JSON.parse(JSON.stringify(digest(d)))).toEqual(before.state)
    expect(d.checks).toEqual({})
    expect(Object.keys(d.subjects).some((k) => k === 'ma')).toBe(false)
  })

  type Edges = Record<string, Record<string, number>>
  /** The math skills there were at an earlier version of the fold, with the edges they had among them: 37 in version 9, 119 in version 11, 149 in version 12, 182 in version 13, 203 in versions 14 and 15, 263 in versions 16 and 17, 334 in version 18. */
  const EARLIER = { 37: async () => (await import('../../data/math/first-edges.json')).default as unknown as Edges, 119: async () => (await import('../../data/math/edges-119.json')).default as unknown as Edges, 149: async () => (await import('../../data/math/edges-149.json')).default as unknown as Edges, 182: async () => (await import('../../data/math/edges-182.json')).default as unknown as Edges, 203: async () => (await import('../../data/math/edges-203.json')).default as unknown as Edges, 263: async () => (await import('../../data/math/edges-263.json')).default as unknown as Edges, 334: async () => (await import('../../data/math/live-edges.json')).default as unknown as Edges }
  const SIZES = [37, 119, 149, 182, 203, 263, 334] as const
  /** Those skills and mental math: the graph of that version. */
  const earlierGraph = async (size: (typeof SIZES)[number]) => {
    const { SKILLS } = await import('../subjects/mental/catalog.ts')
    const { buildGraph } = await import('./graph.ts')
    const first = Object.entries(await EARLIER[size]())
    expect(first).toHaveLength(size)
    return { ids: first.map(([id]) => id), old: buildGraph([...SKILLS, ...first.map(([id, es]) => ({ id, prereqs: Object.entries(es).map(([p, w]) => ({ id: p, w })) }))]) }
  }
  /** Two made-up logs of three months on those skills: a heavy one, and one with every kind of review, retry and mark. */
  const logs: Record<string, (ids: string[]) => Stored[]> = {
    'fourteen answers a day': (ids) => {
      const r = rng('before stories'), evs: Stored[] = []
      let t = T0, seq = 0
      for (const s of ['s1', 's2', 's4']) evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: ++t, skill: `ma.${s}`, mark: 'placed' })
      for (let day = 0; day < 90; day++) {
        t = T0 + day * 86_400_000
        const graded = new Set<string>()
        for (let i = 0; i < 14; i++) {
          const skill = r.pick(ids), ok = r.bool(0.8), blk = day < 3 ? 'placement' as const : undefined
          const g = blk || graded.has(skill) ? null : ok ? 3 as const : 1 as const
          graded.add(skill)
          evs.push(at('waaaaa', seq++, (t += r.int(2000, 40_000)), { skill, gen: `${skill}@1`, tier: r.int(1, 3), ok, g, ms: r.int(2000, 60_000), b: r.int(-15, 15) / 10, ...(blk ? { blk } : {}) }))
        }
        for (const mark of ['started', 'passed'] as const) evs.push({ id: eventId('waaaaa', seq++), k: 'mk', t: (t += 1000), skill: ids[day % ids.length], mark })
      }
      return evs
    },
    'lessons, reviews, misses and retries': (ids) => {
      const r = rng('before algebra'), evs: Stored[] = []
      let n = 0
      const next = (day: number) => ({ id: eventId('waaaaa', n), t: T0 + day * 86_400_000 + (n++ % 200) * 60_000 })
      for (const s of ['s1', 's2', 's4']) evs.push({ ...next(1), k: 'mk', skill: `ma.${s}`, mark: 'placed' })
      for (let day = 0; day < 90; day++) for (let i = 0; i < 8; i++) {
        const skill = r.pick(ids), ok = r.bool(0.8), blk = day === 0 ? 'placement' : r.pick(['review', 'review', 'practice', 'retry'] as const), { id, t } = next(day)
        if (day > 0 && i === 0) { evs.push({ id, t, k: 'mk', skill, mark: r.pick(['started', 'passed', 'placed'] as const) }); continue }
        evs.push({ ...at('waaaaa', n, t, { skill, gen: `${skill}@1`, tier: 2, blk, prompt: 'x', ans: '1', ok, resp: ok ? '1' : '2', b: r.int(-15, 10) / 10, g: blk === 'review' || blk === 'retry' ? (ok ? Grade.Good : Grade.Again) : null }), id, t })
      }
      return evs
    },
  }
  for (const size of SIZES) for (const [name, log] of Object.entries(logs)) it(`folds a log from the first ${size} math skills to the same state, whatever has joined the graph since: ${name}`, async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { ids, old } = await earlierGraph(size), evs = log(ids)
    const now = fold(sch, evs, undefined, GRAPH), then = fold(sch, evs, undefined, old)
    expect(Object.keys(now.cards).length).toBeGreaterThan(30)
    expect(Object.values(then.credit).some((x) => x > 0)).toBe(true)
    // A skill that's new to the app can hold credit from the ones above it already; nothing else may differ.
    expect({ ...now, credit: Object.fromEntries(Object.entries(now.credit).filter(([id]) => ids.includes(id))) }).toEqual(then)
  })

  it('folds a log from before diagrams to the same state, though skills now sit between the ones it holds', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { digest } = await import('./golden.ts')
    // Six weeks of a made-up learner's math (lessons, reviews, lapses, credit), and its state, both written by the app as it was with 37 math skills.
    const before = (await import('./fixtures/before-diagrams.json')).default as unknown as { events: Stored[]; state: { cards: object; credit: object; lastAgain: object } }
    expect(Object.keys(before.state.cards).length).toBeGreaterThan(8)
    expect(Object.keys(before.state.credit).length).toBeGreaterThan(5)
    expect(Object.keys(before.state.lastAgain).length).toBeGreaterThan(1)
    const d = fold(sch, before.events, undefined, GRAPH), first = (await import('../../data/math/first-edges.json')).default
    const now = JSON.parse(JSON.stringify({ ...digest(d), checks: d.checks })) as typeof before.state
    // A skill that's new to the app can hold credit from the ones above it already; nothing else may differ.
    expect(Object.keys(now.credit).filter((id) => !(id in first))).toEqual(['ma.s4.01'])
    expect({ ...now, credit: Object.fromEntries(Object.entries(now.credit).filter(([id]) => id in first)) }).toEqual(before.state)
  })

  it.each(SIZES)('passes the same credit and the same pull between the first %i math skills, whatever sits between them now', async (size) => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { buildGraph, creditTargets } = await import('./graph.ts')
    const first = await EARLIER[size]()
    const old = buildGraph(Object.entries(first).map(([id, es]) => ({ id, prereqs: Object.entries(es).map(([p, w]) => ({ id: p, w })) })))
    const among = (es: readonly { id: string; w: number }[]) => es.filter((e) => e.id in first).map((e) => `${e.id} ${e.w}`).sort()
    for (const id of Object.keys(first)) {
      expect(among(creditTargets(GRAPH, id)), id).toEqual(among(creditTargets(old, id)))
      expect(among(GRAPH.dependents.get(id) ?? []), id).toEqual(among(old.dependents.get(id) ?? []))
    }
  })

  const math = (seq: number, extra: Partial<AttemptEv>): Stored => at('waaaaa', seq, T0 + seq * 60_000, { skill: 'ma.s2.07', gen: 'ma.s2.07@1', tier: 2, blk: 'placement', prompt: 'x', ans: '1', resp: '1', ...extra })

  it('keeps each answer of a math check, as corrected, and counts "not learned" as a miss of its own kind', () => {
    const miss = math(1, { ok: false, resp: '2' })
    const evs = [math(0, {}), miss, math(2, { ok: false, resp: NOT_LEARNED })]
    expect(fold(sch, evs).checks.ma.map((a) => [a.ok, a.never ?? false])).toEqual([[true, false], [false, false], [false, true]])
    const fixed = fold(sch, [...evs, { id: eventId('waaaaa', 9), k: 'fx', t: T0 + 9 * 60_000, ref: miss.id, fix: 'right' }])
    expect(fixed.checks.ma.map((a) => a.ok)).toEqual([true, true, false])
    // Mental math's placement works as before: nothing is kept for it.
    expect(fold(sch, [at('waaaaa', 0, T0, { blk: 'placement' })]).checks).toEqual({})
  })

  it('moves no estimate on a check\'s extra problem, and still counts the time', () => {
    const d = fold(sch, [math(0, { blk: 'calib', ok: false, ms: 9000 })])
    expect(d.subjects.ma).toBeUndefined()
    expect(d.skills['ma.s2.07']).toBeUndefined()
    expect(d.checks).toEqual({})
    expect(d.days[studyDay(new Date(T0))].ms).toBe(9000)
  })
})

describe('English joining the log', () => {
  it('folds a log from before English to the same mental math, math and FTC state', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { digest } = await import('./golden.ts')
    // Twenty-odd sessions with all three subjects in them, and their state, both written by the app as it was before English.
    const before = (await import('./fixtures/before-english.json')).default as unknown as { events: Stored[]; state: { cards: object; checks: object } }
    expect(new Set(Object.keys(before.state.cards).map((id) => id.slice(0, 3)))).toEqual(new Set(['mm.', 'ma.', 'ftc']))
    expect(Object.keys(before.state.checks)).toEqual(['ma'])
    const d = fold(sch, before.events, undefined, GRAPH)
    expect(JSON.parse(JSON.stringify({ ...digest(d), checks: d.checks }))).toEqual(before.state)
  })

  const en = (seq: number, t: number, extra: Partial<AttemptEv>): Stored => at('wbbbbb', seq, t, { skill: 'en.g.b06', gen: 'en.g.b06@1', tier: 2, prompt: 'x', ans: '1', resp: '1', b: -0.5, c: 0.25, ...extra })

  it('moves nothing in the other subjects when English answers are mixed in with theirs', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const before = (await import('./fixtures/before-english.json')).default as unknown as { events: Stored[] }
    const answered = before.events.filter((e) => e.k === 'at'), r = rng('mixed in')
    const mixed = answered.filter((_, i) => i % 3 === 0).map((e, i) => en(i, e.t, { skill: r.pick(['en.g.b05', 'en.g.b06', 'en.g.b08']), ok: r.bool(0.7), g: i % 4 ? null : 3 }))
    const alone = fold(sch, before.events, undefined, GRAPH), both = fold(sch, [...before.events, ...mixed], undefined, GRAPH)
    expect(both.subjects.en.n).toBe(mixed.length)
    const others = <T,>(x: Record<string, T>) => Object.fromEntries(Object.entries(x).filter(([id]) => !id.startsWith('en')))
    for (const part of ['subjects', 'skills', 'cards', 'marks', 'credit', 'lastAgain', 'hist', 'firsts', 'checks', 'items'] as const) expect(others(both[part] as Record<string, unknown>), part).toEqual(alone[part])
  })

  type Edges = Record<string, Record<string, number>>
  /** The 56 English skills of fold versions 11 to 16, with the edges they had among them. */
  const first = async () => (await import('../../data/english/live-edges.json')).default as unknown as Edges
  const graphOf = async (es: Edges) => (await import('./graph.ts')).buildGraph(Object.entries(es).map(([id, ps]) => ({ id, prereqs: Object.entries(ps).map(([p, w]) => ({ id: p, w })) })))

  it('folds a log from the first 56 English skills to the same state, whatever has joined the graph since', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const edges = await first(), ids = Object.keys(edges), old = await graphOf(edges), r = rng('before the rest of grammar'), evs: Stored[] = []
    expect(ids).toHaveLength(56)
    // Three made-up months with every kind of answer and mark in them.
    for (const c of ['commas', 'sva', 'verbs']) evs.push({ id: eventId('wbbbbb', evs.length), k: 'mk', t: T0 + evs.length, skill: `en.${c}`, mark: 'placed' })
    for (let day = 0; day < 90; day++) for (let i = 0; i < 8; i++) {
      const n = evs.length, t = T0 + day * 86_400_000 + i * 60_000 + 1000, skill = r.pick(ids), ok = r.bool(0.8), blk = day < 3 ? 'placement' as const : r.pick(['review', 'review', 'practice', 'retry'] as const)
      if (day > 2 && i === 0) evs.push({ id: eventId('wbbbbb', n), k: 'mk', t, skill, mark: r.pick(['started', 'passed', 'placed'] as const) })
      else evs.push(en(n, t, { skill, gen: `${skill}@1`, blk, ok, resp: ok ? '1' : '2', b: r.int(-15, 5) / 10, g: blk === 'review' || blk === 'retry' ? (ok ? Grade.Good : Grade.Again) : null }))
    }
    const now = fold(sch, evs, undefined, GRAPH), then = fold(sch, evs, undefined, old)
    expect(Object.keys(now.cards).length).toBeGreaterThan(30)
    expect(Object.keys(now.checks.en).length).toBeGreaterThan(20)
    expect(Object.values(then.credit).some((x) => x > 0)).toBe(true)
    // A skill that's new to the app can hold credit from the ones above it already; nothing else may differ.
    expect({ ...now, credit: Object.fromEntries(Object.entries(now.credit).filter(([id]) => id in edges)) }).toEqual(then)
  })

  it('passes the same credit and the same pull between those 56, whatever sits between them now', async () => {
    const { GRAPH } = await import('../subjects/graph.ts')
    const { creditTargets } = await import('./graph.ts')
    const edges = await first(), old = await graphOf(edges)
    const among = (es: readonly { id: string; w: number }[]) => es.filter((e) => e.id in edges).map((e) => `${e.id} ${e.w}`).sort()
    for (const id of Object.keys(edges)) {
      expect(among(creditTargets(GRAPH, id)), id).toEqual(among(creditTargets(old, id)))
      expect(among(GRAPH.dependents.get(id) ?? []), id).toEqual(among(old.dependents.get(id) ?? []))
    }
  })

  it('counts a lucky choice for less than a typed answer, and a miss for more', () => {
    const v = (extra: Partial<AttemptEv>) => fold(sch, [en(0, T0, extra)]).skills['en.g.b06'].v
    expect(v({ ok: true })).toBeLessThan(v({ ok: true, c: undefined }))
    expect(v({ ok: false })).toBeLessThan(v({ ok: false, c: undefined }))
  })

  it('keeps each answer of the English check beside math’s', () => {
    const d = fold(sch, [en(0, T0, { blk: 'placement' }), en(1, T0 + 1000, { blk: 'placement', ok: false, resp: NOT_LEARNED })])
    expect(d.checks).toEqual({ en: [expect.objectContaining({ skill: 'en.g.b06', ok: true }), expect.objectContaining({ ok: false, never: true })] })
  })
})
