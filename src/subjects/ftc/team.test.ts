import { describe, expect, it } from 'vitest'
import { cleanCycle, cleanDate, cleanEvent, cleanTeam, coachSettings, CYCLE } from './team.ts'
import { checkCount, loadTicks, saveTicks, tickKey, TICKS_KEY } from './ticks.ts'

describe('team settings', () => {
  it('checks each field', () => {
    expect(cleanTeam(' 900123 ')).toBe('900123')
    expect(['', '0', '012', '1234567', '12a', '-5'].map(cleanTeam)).toEqual([null, null, null, null, null, null])
    expect(cleanEvent('xtestm2')).toBe('XTESTM2')
    expect(['', 'X', 'a b', 'x/y', 'x'.repeat(21)].map(cleanEvent)).toEqual([null, null, null, null, null])
    expect(cleanCycle('20')).toBe(20)
    expect(cleanCycle(CYCLE.min)).toBe(CYCLE.min)
    expect(['', '5', '61', '12.5', 'ten'].map(cleanCycle)).toEqual([null, null, null, null, null])
    expect(cleanDate('2030-02-28')).toBe('2030-02-28')
    expect(['2030-02-30', '2030-13-01', '30-01-01', '2030-1-1', ''].map(cleanDate)).toEqual([null, null, null, null, null])
  })

  it('reads the settings events, falling back to defaults for missing or bad values', () => {
    expect(coachSettings({})).toEqual({ team: null, event: null, cycle: CYCLE.def, next: null })
    expect(coachSettings({ 'ftc.team': { val: '900004' }, 'ftc.event': { val: 'xtest' }, 'ftc.cycle': { val: 14 }, 'ftc.next': { val: '2030-01-05' } }))
      .toEqual({ team: '900004', event: 'XTEST', cycle: 14, next: '2030-01-05' })
    expect(coachSettings({ 'ftc.team': { val: 900004 }, 'ftc.cycle': { val: 500 }, 'ftc.next': { val: 'soon' } }))
      .toEqual({ team: null, event: null, cycle: CYCLE.def, next: null })
  })
})

describe('checklist ticks', () => {
  const mem = () => {
    const m = new Map<string, string>()
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m }
  }

  it('keeps ticks on the device and drops ids the checklist no longer has', () => {
    const s = mem()
    saveTicks(s, new Set([tickKey('queue', 'signs'), tickKey('match', 'stop')]))
    expect(loadTicks(s)).toEqual(new Set(['queue.signs', 'match.stop']))
    s.setItem(TICKS_KEY, JSON.stringify(['queue.signs', 'queue.gone', 7]))
    expect(loadTicks(s)).toEqual(new Set(['queue.signs']))
    saveTicks(s, new Set())
    expect(s.m.has(TICKS_KEY)).toBe(false)
    expect(checkCount()).toBeGreaterThan(10)
  })

  it('survives missing or broken storage', () => {
    expect(loadTicks(null)).toEqual(new Set())
    const s = mem()
    s.setItem(TICKS_KEY, '{nope')
    expect(loadTicks(s)).toEqual(new Set())
    expect(() => saveTicks({ setItem: () => { throw new Error('quota') }, removeItem: () => {} }, new Set(['queue.signs']))).not.toThrow()
  })
})
