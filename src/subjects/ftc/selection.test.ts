import { describe, expect, it } from 'vitest'
import { allianceCount, runSelection, type SelectionPolicy, type Team } from './selection.ts'

const teams = (n: number): Team[] => Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, rank: i + 1 }))

describe('alliance selection', () => {
  it('sizes the playoffs by Table 13-2', () => {
    expect([3, 4, 10, 11, 20, 21, 40, 41, 64].map(allianceCount)).toEqual([0, 2, 2, 4, 4, 6, 6, 8, 8])
  })

  it('promotes leads when a lead is picked, and the best unselected team becomes the newest lead', () => {
    // 12 teams: 4 alliances. Lead 1 picks lead 2 (t2); t3, t4 move up and t5 becomes the 4th lead.
    const policy: SelectionPolicy = {
      invite: (_lead, _no, options) => options[0].id,
      accept: () => true,
    }
    const { alliances } = runSelection(teams(12), policy)
    expect(alliances).toEqual([
      { lead: 't1', pick: 't2' }, { lead: 't3', pick: 't4' }, { lead: 't5', pick: 't6' }, { lead: 't7', pick: 't8' },
    ])
  })

  it("won't let a decliner be invited again, but a declining lead still leads", () => {
    const policy: SelectionPolicy = {
      invite: (_lead, _no, options) => options[0].id,
      // The 2nd-ranked lead declines alliance 1; everyone else accepts.
      accept: (team, lead) => !(team === 't2' && lead === 't1'),
    }
    const { alliances, log } = runSelection(teams(8), policy)
    expect(log[0]).toMatchObject({ lead: 't1', invited: 't2', accepted: false })
    expect(alliances[0]).toEqual({ lead: 't1', pick: 't3' })
    expect(alliances[1]).toEqual({ lead: 't2', pick: 't4' })
    expect(() => runSelection(teams(8), { invite: (lead) => (lead === 't1' ? 't2' : 't5'), accept: (t) => t !== 't2' })).toThrow(/may not invite t2/)
  })
})

describe('computer captains', () => {
  it('invite the strongest team left, and a lead declines when leading its own alliance is better', async () => {
    const { strongestFirst } = await import('./selection.ts')
    const ts = teams(8)
    // t6 is strongest; t2 (a lead) is weak, so it accepts t1; t1's pick is t6 first.
    const strength = new Map([['t1', 50], ['t2', 30], ['t3', 40], ['t4', 20], ['t5', 25], ['t6', 70], ['t7', 10], ['t8', 5]])
    const { alliances } = runSelection(ts, strongestFirst(strength, ts))
    expect(alliances[0]).toEqual({ lead: 't1', pick: 't6' })
    // Alliance 2's lead t2 invites the strongest left, t3 (40).
    expect(alliances[1]).toEqual({ lead: 't2', pick: 't3' })
  })
})
