import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { BIOBUZZ as G } from './biobuzz.ts'
import { CALLOUTS, drillTimeline, heard } from './calls.ts'

describe('callouts and the timed-calls drill', () => {
  it('keeps every callout to 1-3 words with no left or right', () => {
    for (const c of CALLOUTS) {
      expect(c.say.split(' ').length).toBeLessThanOrEqual(3)
      expect(c.say.toLowerCase()).not.toMatch(/\b(left|right)\b/)
      expect(c.keys.length).toBeGreaterThan(0)
    }
  })

  it('builds a TELEOP whose calls are all real callouts, in order, with room between them', () => {
    for (let s = 0; s < 500; s++) {
      const cycle = 10 + (s % 15)
      const ev = drillTimeline(rng(`drill:${s}`), cycle)
      const known = new Set(CALLOUTS.map((c) => c.id))
      for (const e of ev) {
        expect(known.has(e.call)).toBe(true)
        expect(e.at).toBeGreaterThan(0)
        expect(e.at).toBeLessThanOrEqual(G.timing.teleop)
      }
      for (let i = 1; i < ev.length; i++) expect(ev[i - 1].at - ev[i].at).toBeGreaterThanOrEqual(3)
      // Park is always called, and "last cycle" leaves time for a cycle and a park.
      expect(ev.some((e) => e.call === 'park-now')).toBe(true)
      const last = ev.find((e) => e.kind === 'lastCycle')
      if (last) expect(last.at).toBeGreaterThanOrEqual(cycle)
    }
  })

  it('keeps the tip calls: a full load and its tip are a window apart, so neither drops the other', () => {
    let nectar = 0, good = 0
    for (let s = 0; s < 500; s++) {
      const ev = drillTimeline(rng(`drill:${s}`), 10 + (s % 15))
      if (ev.some((e) => e.call === 'nectar-in')) nectar++
      if (ev.some((e) => e.call === 'good-tip')) good++
      for (let i = 1; i < ev.length; i++) expect(ev[i - 1].at - ev[i].at).toBeGreaterThanOrEqual(3)
      // Before 1:00 a tip lets the human player put one NECTAR in; from 1:00 it's just confirmed.
      for (const e of ev) if (e.call === 'nectar-in') expect(e.at).toBeGreaterThan(G.timing.nectarOpens)
    }
    expect(nectar).toBe(500)
    expect(good).toBe(500)
  })

  it('spots a call by its keywords in a transcript', () => {
    expect(heard('tip-now', 'tip now!')).toBe(true)
    expect(heard('park-now', 'go PARK')).toBe(true)
    expect(heard('back-off', 'hold')).toBe(false)
    expect(new Set(CALLOUTS.map((c) => c.id)).size).toBe(CALLOUTS.length)
  })
})
