import { describe, expect, it } from 'vitest'
import { opr } from './opr.ts'
import { clearScoutCache, eventsPath, parseAllianceScores, parseEvents, parseTeams, scoutGet } from './scout.ts'

// Made-up data shaped like FTCScout's responses (real event data stays off the repo).
const team = (n: number, rank: number, o: number) => ({
  season: 2026, eventCode: 'XTEST', teamNumber: n,
  stats: { rank, rp: 2, wins: 2, losses: 1, ties: 0, qualMatchesPlayed: 3, opr: { totalPointsNp: o, tips: 1.2, autoLeavePoints: 3, autoParkPoints: 2, dcParkPoints: 4 }, avg: { totalPointsNp: o + 10 } },
})
const match = (id: number, red: number[], blue: number[], rs: number, bs: number, level = 'Quals') => ({
  eventCode: 'XTEST', id, hasBeenPlayed: true, tournamentLevel: level,
  scores: { red: { totalPointsNp: rs, totalPoints: rs + 5 }, blue: { totalPointsNp: bs, totalPoints: bs } },
  teams: [...red.map((t) => ({ alliance: 'Red', teamNumber: t, onField: true, noShow: false })), ...blue.map((t) => ({ alliance: 'Blue', teamNumber: t, onField: true, noShow: false }))],
})

describe('FTCScout client', () => {
  it('parses teams by rank and skips malformed rows', () => {
    const t = parseTeams([team(102, 2, 30), team(101, 1, 45), { teamNumber: 9 }, null, 'x'])
    expect(t.map((x) => [x.team, x.rank, x.opr, x.oprSwarm])).toEqual([['101', 1, 45, 9], ['102', 2, 30, 9]])
    expect(parseTeams({ nope: 1 })).toEqual([])
  })

  it('turns played qualification matches into foul-free alliance scores that OPR can fit', () => {
    const ms = [
      match(1, [1, 2], [3, 4], 50, 30), match(2, [1, 3], [2, 4], 45, 35),
      match(3, [1, 4], [2, 3], 40, 40), match(4, [1, 2], [3, 4], 0, 0, 'Playoff'),
      { ...match(5, [1, 2], [3, 4], 10, 10), hasBeenPlayed: false },
    ]
    const rows = parseAllianceScores(ms)
    expect(rows).toHaveLength(6)
    expect(rows[0]).toEqual({ teams: ['1', '2'], score: 50 })
    expect(opr(rows).size).toBe(4)
  })

  it('parses events in date order', () => {
    const e = parseEvents([{ code: 'B', name: 'Meet', type: 'LeagueMeet', start: '2030-03-02', end: '2030-03-02' }, { code: 'A', name: 'LT', start: '2030-01-05', end: '2030-01-05' }, { code: 1 }])
    expect(e.map((x) => x.code)).toEqual(['A', 'B'])
    expect(eventsPath(2026, 'USFL')).toBe('/events/search/2026?region=USFL')
  })

  it('caches a path for 2 minutes and reports HTTP errors', async () => {
    clearScoutCache()
    let calls = 0
    const get = async () => { calls++; return { ok: true, status: 200, json: async () => [1] } }
    await scoutGet('/x', 0, get); await scoutGet('/x', 60_000, get)
    expect(calls).toBe(1)
    await scoutGet('/x', 130_000, get)
    expect(calls).toBe(2)
    await expect(scoutGet('/y', 0, async () => ({ ok: false, status: 503, json: async () => null }))).rejects.toThrow(/503/)
  })
})
