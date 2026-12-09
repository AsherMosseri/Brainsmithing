import { describe, expect, it } from 'vitest'
import { attemptOf, parseMatches, promptOf, question, result, shuffled, steps } from './real-matches.ts'

// Made-up teams and scores throughout.
const match = (id: number, red: number[], blue: number[], rs: number, bs: number, extra: Record<string, unknown> = {}) => ({
  eventCode: 'XTEST', id, hasBeenPlayed: true, tournamentLevel: 'Quals',
  scores: { red: { totalPointsNp: rs, totalPoints: rs + 10 }, blue: { totalPointsNp: bs, totalPoints: bs } },
  teams: [...red.map((t) => ({ alliance: 'Red', teamNumber: t })), ...blue.map((t) => ({ alliance: 'Blue', teamNumber: t }))],
  ...extra,
})

const oprs = new Map([['900001', 50.24], ['900002', 60.11], ['900003', 30], ['900004', 25.55], ['900005', 41], ['900006', 39]])

describe('real matches', () => {
  it('keeps played qualification matches with both sides and scores, in match order', () => {
    const ms = parseMatches([
      match(3, [900001, 900002], [900003, 900004], 112, 70),
      match(1, [900005, 900006], [900001, 900003], 80, 81),
      match(2, [900001], [900003], 0, 0, { hasBeenPlayed: false }),
      match(21001, [900001, 900002], [900003, 900004], 100, 90, { tournamentLevel: 'DoubleElim' }),
      match(4, [900001, 900002], [], 100, 90),
      { id: 5, hasBeenPlayed: true, tournamentLevel: 'Quals', teams: [], scores: null },
      null,
    ])
    expect(ms.map((m) => m.id)).toEqual([1, 3])
    expect(ms[1]).toEqual({ id: 3, red: ['900001', '900002'], blue: ['900003', '900004'], redScore: 112, blueScore: 70 })
    expect(parseMatches({ not: 'a list' })).toEqual([])
  })

  it('calls from Red’s side unless the learner’s team played, using the OPRs as shown', () => {
    const [m] = parseMatches([match(3, [900001, 900002], [900003, 900004], 112, 70)])
    const q = question(m, oprs, null)!
    expect([q.side, q.ours, q.usSum, q.themSum, q.margin, q.answer]).toEqual(['Red', false, 110.3, 55.6, 54.7, 'favoured'])
    const mine = question(m, oprs, '900004')!
    expect([mine.side, mine.ours, mine.margin, mine.answer]).toEqual(['Blue', true, -54.7, 'underdog'])
    expect(question(m, new Map([['900001', 1]]), null)).toBeNull()
  })

  it('a margin within 15 either way is a toss-up', () => {
    const [m] = parseMatches([match(1, [900005], [900006], 80, 81)])
    expect(question(m, oprs, null)!.answer).toBe('toss-up')
  })

  it('shows the working and the real result, upsets included', () => {
    const [a, b] = parseMatches([match(3, [900001, 900002], [900003, 900004], 112, 70), match(7, [900001, 900002], [900003, 900004], 60, 75)])
    const qa = question(a, oprs, null)!
    expect(steps(qa)).toEqual(['Red: 50.2 + 60.1 = 110.3. Blue: 30.0 + 25.6 = 55.6.', 'A predicted margin of +54.7 for Red, more than 15: favoured.'])
    expect(result(qa)).toBe('The real score before fouls: Red 112, Blue 70. Red won by 42, as OPR said.')
    expect(result(question(b, oprs, null)!)).toBe('The real score before fouls: Red 60, Blue 75. An upset: Red lost by 15.')
    expect(result(question(b, oprs, '900003')!)).toBe('The real score before fouls: Red 60, Blue 75. An upset: Blue won by 15.')
    const [t] = parseMatches([match(1, [900005], [900006], 80, 80)])
    expect(result(question(t, oprs, null)!)).toBe('The real score before fouls: Red 80, Blue 80. A tie.')
  })

  it('records an Elo-only attempt with the match as shown', () => {
    const [m] = parseMatches([match(3, [900001, 900002], [900003, 900004], 112, 70)])
    const q = question(m, oprs, null)!
    expect(promptOf(q)).toBe('Qualification match 3: Red 900001 (50.2) + 900002 (60.1) vs Blue 900003 (30.0) + 900004 (25.6). Going in, Red was')
    expect(attemptOf(q, 'toss-up', 4321.6, 'XTEST')).toMatchObject({ k: 'at', skill: 'ftc.s4', seed: 3, ans: 'favoured', resp: 'toss-up', ok: false, ms: 4322, g: null, blk: 'drill' })
  })

  it('shuffles each match in once', () => {
    let s = 1
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const out = shuffled([1, 2, 3, 4, 5, 6], rand)
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5, 6])
  })
})
