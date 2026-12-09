import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { runSelection, strongestFirst, type SelectionPolicy, type Team } from './selection.ts'
import { runSteps, selectionSteps, strengthPlace, withLearner } from './selection-steps.ts'

const teams = (n: number): Team[] => Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, rank: i + 1 }))

/** Invites a random allowed team (or, now and then, no one) and accepts at random: the same seed makes the same calls. */
function randomPolicy(seed: string): SelectionPolicy {
  const r = rng(seed)
  return {
    invite: (_lead, _no, options) => (r.bool(0.05) ? null : r.pick(options).id),
    accept: () => r.bool(0.7),
  }
}

describe('alliance selection, one step at a time', () => {
  it('gives the same alliances and log as runSelection under random policies', () => {
    for (let s = 0; s < 400; s++) {
      const ts = rng(`shuffle:${s}`).shuffle(teams(s % 50))
      expect(runSteps(ts, randomPolicy(`p:${s}`))).toEqual(runSelection(ts, randomPolicy(`p:${s}`)))
    }
  })

  it('gives the same result under the computer captains, whatever the strengths', () => {
    for (let s = 0; s < 300; s++) {
      const r = rng(`strength:${s}`)
      const ts = teams(4 + (s % 45))
      const strength = new Map(ts.map((t) => [t.id, r.int(-5, 90)]))
      expect(runSteps(ts, strongestFirst(strength, ts))).toEqual(runSelection(ts, strongestFirst(strength, ts)))
    }
  })

  it('asks for each decision in order, and a decliner still leads', () => {
    const s = selectionSteps(teams(8))
    expect(s.need()).toMatchObject({ kind: 'invite', allianceNo: 1, lead: 't1' })
    s.invite('t2')
    expect(s.need()).toEqual({ kind: 'accept', allianceNo: 1, lead: 't1', team: 't2' })
    s.answer(false)
    const again = s.need()
    expect(again.kind === 'invite' && again.options.map((t) => t.id)).toEqual(['t3', 't4', 't5', 't6', 't7', 't8'])
    s.invite('t3')
    s.answer(true)
    expect(s.need()).toMatchObject({ kind: 'invite', allianceNo: 2, lead: 't2' })
    expect(() => s.answer(true)).toThrow(/no answer is due/)
    expect(() => s.invite('t3')).toThrow(/may not invite t3/)
    s.invite('t4')
    s.answer(true)
    expect(s.need()).toEqual({ kind: 'done' })
    expect(s.alliances).toEqual([{ lead: 't1', pick: 't3' }, { lead: 't2', pick: 't4' }])
    expect(() => s.invite('t5')).toThrow(/no invitation is due/)
  })

  it('promotes the leads below a picked lead, and the best unselected team becomes the newest lead', () => {
    const s = selectionSteps(teams(12))
    s.invite('t2')
    s.answer(true)
    expect(s.leads()).toEqual(['t1', 't3', 't4', 't5'])
    expect(s.need()).toMatchObject({ kind: 'invite', allianceNo: 2, lead: 't3' })
  })

  it('with too few teams there is nothing to decide', () => {
    expect(selectionSteps(teams(3)).need()).toEqual({ kind: 'done' })
  })
})

describe('the mock selection with a learner', () => {
  it('with no learner, the computer captains make every choice, as in runSelection', () => {
    for (let s = 0; s < 100; s++) {
      const r = rng(`learner:${s}`)
      const ts = teams(4 + (s % 40))
      const strength = new Map(ts.map((t) => [t.id, r.int(0, 90)]))
      const m = withLearner(ts, strongestFirst(strength, ts), null)
      expect(m.need()).toEqual({ kind: 'done' })
      expect({ alliances: [...m.alliances], log: [...m.log] }).toEqual(runSelection(ts, strongestFirst(strength, ts)))
    }
  })

  it('stops only at the learner’s decisions; a learner who chooses as the policy would gets the same alliances', () => {
    const stateless: SelectionPolicy = { invite: (_l, _n, o) => o[o.length - 1].id, accept: (team, lead) => team !== 't3' || lead !== 't1' }
    for (const me of ['t1', 't3', 't5', 't9']) {
      const m = withLearner(teams(12), stateless, me)
      for (let n = m.need(); n.kind !== 'done'; n = m.need()) {
        if (n.kind === 'invite') { expect(n.lead).toBe(me); m.invite(stateless.invite(n.lead, n.allianceNo, n.options)!) }
        else { expect(n.team).toBe(me); m.answer(stateless.accept(n.team, n.lead, n.allianceNo)) }
      }
      expect([...m.alliances]).toEqual(runSelection(teams(12), stateless).alliances)
    }
  })

  it('plays the e2e case: the learner, ranked 2nd and strongest, declines alliance 1 and then picks for alliance 2', () => {
    const ts = teams(12)
    const strength = new Map([[1, 50], [2, 80], [3, 30], [4, 25], [5, 60], [6, 40], [7, 35], [8, 20], [9, 15], [10, 10], [11, 12], [12, 8]].map(([i, v]) => [`t${i}`, v]))
    const m = withLearner(ts, strongestFirst(strength, ts), 't2')
    expect(m.need()).toEqual({ kind: 'accept', allianceNo: 1, lead: 't1', team: 't2' })
    m.answer(false)
    const inv = m.need()
    expect(inv).toMatchObject({ kind: 'invite', allianceNo: 2, lead: 't2' })
    const options = inv.kind === 'invite' ? inv.options : []
    expect(options).toHaveLength(9)
    expect(strengthPlace('t7', options, strength)).toBe(2)
    m.invite('t7')
    expect(m.need()).toEqual({ kind: 'done' })
    expect([...m.alliances]).toEqual([{ lead: 't1', pick: 't5' }, { lead: 't2', pick: 't7' }, { lead: 't3', pick: 't6' }, { lead: 't4', pick: 't8' }])
    expect(() => m.invite('t9')).toThrow(/no invitation is due/)
  })
})

describe('where a pick ranked by strength', () => {
  it('counts the stronger teams among the options; ties share the better place', () => {
    const opts = teams(5)
    const strength = new Map([['t1', 10], ['t2', 40], ['t3', 25], ['t4', 40], ['t5', 5]])
    expect(strengthPlace('t2', opts, strength)).toBe(1)
    expect(strengthPlace('t4', opts, strength)).toBe(1)
    expect(strengthPlace('t3', opts, strength)).toBe(3)
    expect(strengthPlace('t5', opts, strength)).toBe(5)
  })
})
