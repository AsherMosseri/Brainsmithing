import { describe, expect, it } from 'vitest'
import { BIOBUZZ as G } from './biobuzz.ts'
import { advance, attemptFor, attemptOf, clockAt, DRILL_CALLS, isRight, markAway, MATCH_MS, openAt, planDrill, rateRun, scoreTap, startRun, stopRun, tapRun, TELEOP_AT, timerOf } from './drill.ts'

describe('the timed-calls drill', () => {
  it('runs a whole match: AUTO, the transition, then TELEOP, as the config times them', () => {
    expect(TELEOP_AT).toBe((G.timing.auto + G.timing.transition) * 1000)
    expect(MATCH_MS).toBe(TELEOP_AT + G.timing.teleop * 1000)
    expect(clockAt(0)).toEqual({ phase: 'auto', timer: '2:30', transitionLeft: 0 })
    expect(clockAt(400)).toMatchObject({ phase: 'auto', timer: '2:30' })
    expect(clockAt(1000)).toMatchObject({ timer: '2:29' })
    expect(clockAt(G.timing.auto * 1000 - 1)).toMatchObject({ phase: 'auto', timer: '2:01' })
    expect(clockAt(G.timing.auto * 1000)).toEqual({ phase: 'transition', timer: '2:00', transitionLeft: G.timing.transition })
    expect(clockAt(TELEOP_AT - 500)).toMatchObject({ phase: 'transition', transitionLeft: 1 })
    expect(clockAt(TELEOP_AT)).toMatchObject({ phase: 'teleop', timer: '2:00' })
    expect(clockAt(TELEOP_AT + 60_000)).toMatchObject({ phase: 'teleop', timer: '1:00' })
    expect(clockAt(MATCH_MS - 1)).toMatchObject({ phase: 'teleop', timer: '0:01' })
    expect(clockAt(MATCH_MS)).toMatchObject({ phase: 'over', timer: '0:00' })
  })

  it('puts each event on the clock at its TELEOP time, with four choices that include the expected call', () => {
    for (let seed = 0; seed < 300; seed++) {
      const plan = planDrill(seed, 8 + (seed % 30))
      expect(plan.events.length).toBeGreaterThan(3)
      for (const e of plan.events) {
        expect(clockAt(e.startMs)).toMatchObject({ phase: 'teleop', timer: timerOf(e) })
        expect(e.endMs - e.startMs).toBe(e.window * 1000)
        expect(e.choices).toHaveLength(4)
        expect(new Set(e.choices.map((c) => c.id)).size).toBe(4)
        const right = e.choices.find((c) => c.id === e.call)
        expect(right?.label).toBe(e.say)
        // Buttons keep one order, so a call sits in the same place relative to the others.
        const order = e.choices.map((c) => DRILL_CALLS.indexOf(c.id))
        expect(order).toEqual([...order].sort((a, b) => a - b))
        if (e.call === 'nectar-in') expect(e.choices.some((c) => c.id === 'good-tip')).toBe(false)
        if (e.call === 'good-tip') expect(e.choices.some((c) => c.id === 'nectar-in')).toBe(false)
      }
      // Windows never overlap, so at most one is open at a time.
      for (let i = 1; i < plan.events.length; i++) expect(plan.events[i].startMs).toBeGreaterThanOrEqual(plan.events[i - 1].endMs)
    }
  })

  it('is the same match for the same seed and cycle', () => {
    expect(planDrill(42, 20)).toEqual(planDrill(42, 20))
    expect(planDrill(42, 20)).not.toEqual(planDrill(43, 20))
    // The settings' slowest cycle still makes a match (no full tip cycles, the time calls and a surprise).
    for (let seed = 0; seed < 50; seed++) expect(planDrill(seed, 60).events.length).toBeGreaterThanOrEqual(4)
  })

  it('counts a tap only inside the window, and right only for the expected call', () => {
    const plan = planDrill(7, 20)
    const e = plan.events[0]
    const wrong = e.choices.find((c) => c.id !== e.call)!.id
    expect(openAt(plan, e.startMs - 1)).toBe(-1)
    expect(openAt(plan, e.startMs)).toBe(0)
    expect(openAt(plan, e.endMs - 1)).toBe(0)
    expect(scoreTap(e, e.call, e.startMs + 1234)).toEqual({ counted: true, ok: true, ms: 1234 })
    expect(scoreTap(e, wrong, e.startMs + 800)).toEqual({ counted: true, ok: false, ms: 800 })
    expect(scoreTap(e, e.call, e.endMs)).toMatchObject({ counted: false, ok: false })
    expect(scoreTap(e, e.call, e.startMs - 10)).toMatchObject({ counted: false, ok: false })
  })

  it('runs a tap-mode match: tones at each period and event, a tap inside the window scores, a late one doesn’t, silence is a miss', () => {
    const plan = planDrill(11, 20)
    const [a, b] = plan.events
    let run = startRun(plan, 'tap')
    let out
    ;[run, out] = advance(plan, run, 0)
    expect(out.tones).toEqual(['phase'])
    expect(run).toMatchObject({ phase: 'auto', shown: -1 })
    ;[run, out] = advance(plan, run, TELEOP_AT)
    expect(out.tones).toEqual(['phase'])
    ;[run, out] = advance(plan, run, a.startMs + 100)
    expect(out.tones).toEqual(['event'])
    expect(run.shown).toBe(0)
    // Inside the window: counted and recorded once.
    ;[run, out] = tapRun(plan, run, 0, a.call, a.startMs + 900)
    expect(out.records).toEqual([{ i: 0, result: { by: 'tap', resp: a.call, ok: true, ms: 900 } }])
    expect(run.last).toBe('answered')
    ;[run, out] = tapRun(plan, run, 0, a.call, a.startMs + 1000)
    expect(out.records).toEqual([])
    // The second event: no tap in the window, so its close records a miss; a tap after that counts for nothing.
    ;[run, out] = advance(plan, run, b.startMs + 10)
    ;[run, out] = advance(plan, run, b.endMs)
    expect(out.records).toEqual([{ i: 1, result: { by: 'tap', resp: '', ok: false, ms: 3000 } }])
    ;[run, out] = tapRun(plan, run, 1, b.call, b.endMs + 200)
    expect(out.records).toEqual([])
    expect(run.last).toBe('no-window')
    expect(isRight(run.results[0])).toBe(true)
    expect(isRight(run.results[1])).toBe(false)
    ;[run, out] = advance(plan, run, MATCH_MS)
    expect(run.over).toBe('done')
    expect(out.tones).toContain('end')
    expect(run.closed.every(Boolean)).toBe(true)
    expect(run.results.every((r) => r !== undefined)).toBe(true)
  })

  it('runs a say-it match: each closed window waits for a rating, oldest first, and records it as self-rated', () => {
    const plan = planDrill(12, 20)
    let run = startRun(plan, 'say')
    let out
    ;[run, out] = advance(plan, run, plan.events[1].endMs)
    expect(run.queue).toEqual([0, 1])
    expect(out.records).toEqual([])
    ;[run, out] = rateRun(run, 'late')
    expect(out.records).toEqual([{ i: 0, result: { by: 'self', rating: 'late' } }])
    expect(run.queue).toEqual([1])
    ;[run] = rateRun(run, 'called')
    expect(isRight(run.results[1])).toBe(true)
    expect(attemptFor(plan, 0, run.results[0]!, true)).toMatchObject({ resp: 'late', ok: false, self: true, ms: 3000 })
    // Stopping leaves the rest out; rating still works after the end.
    ;[run] = advance(plan, run, plan.events[2].startMs + 500)
    run = stopRun(run, plan.events[2].startMs + 600)
    expect(run.over).toBe('stopped')
    expect(run.closed[2]).toBe(false)
    expect(advance(plan, run, MATCH_MS)[0]).toBe(run)
  })

  it('marks a window whose time was interrupted', () => {
    const plan = planDrill(13, 20)
    const e = plan.events[0]
    let run = startRun(plan, 'tap')
    run = markAway(plan, run, e.startMs - 5)
    expect(run.away.some(Boolean)).toBe(false)
    run = markAway(plan, run, e.startMs + 5)
    expect(run.away[0]).toBe(true)
  })

  it('records an attempt that moves only the ability estimate', () => {
    const plan = planDrill(7, 20)
    const e = plan.events[0]
    expect(attemptOf(plan, e, { resp: e.call, ok: true, ms: 1234.4, vis: true })).toEqual({
      k: 'at', skill: 'ftc.c2', gen: 'ftc.c2@1', seed: 7, tier: 1, prompt: e.cue, ans: e.say, resp: e.call, ok: true, ms: 1234, b: 0, g: null, vis: true, blk: 'drill',
    })
    expect(attemptOf(plan, e, { resp: 'late', ok: false, ms: 3000, vis: false, self: true })).toMatchObject({ resp: 'late', ok: false, self: true, vis: false })
  })
})
