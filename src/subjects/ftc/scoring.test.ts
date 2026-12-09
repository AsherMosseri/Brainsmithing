import { describe, expect, it } from 'vitest'
import { rng, type Rng } from '../../engine/rng.ts'
import { BIOBUZZ } from './biobuzz.ts'
import { recount, recountPin } from './check.ts'
import { flowerPoints, nectarAllowed, pinMajors, rankingPoints, score, type AllianceState, type Element, type MatchState, type Robot } from './scoring.ts'

const bot = (leave: boolean, autoPark: boolean, park: boolean): Robot => ({ leave, autoPark, park })
const side = (x: Partial<AllianceState> = {}): AllianceState => ({
  robots: [bot(false, false, false), bot(false, false, false)], autoTips: 0, teleTips: 0, cell: 0, garden: 0, minor: 0, major: 0, ...x,
})

function randomMatch(r: Rng): MatchState {
  const al = (): AllianceState => ({
    robots: [bot(r.bool(0.8), r.bool(0.3), r.bool(0.7)), bot(r.bool(0.8), r.bool(0.3), r.bool(0.7))],
    autoTips: r.int(0, 2), teleTips: r.int(0, 7), cell: r.int(0, 6), garden: r.int(0, 8), minor: r.int(0, 2), major: r.int(0, 2),
  })
  const flower = (): Element[] => Array.from({ length: r.int(0, 6) }, () => r.pick(['P', 'P', 'R', 'B'] as const))
  return { red: al(), blue: al(), flowers: [flower(), flower(), flower(), flower()] }
}

describe('match scoring', () => {
  it('scores a hand-worked match', () => {
    // Red: both robots leave, one parks in AUTO, 1 AUTO tip, 3 TELEOP tips,
    // 2 in the CELL, 3 in the GARDEN, both park; blue commits a MINOR.
    const m: MatchState = {
      red: side({ robots: [bot(true, true, true), bot(true, false, true)], autoTips: 1, teleTips: 3, cell: 2, garden: 3 }),
      blue: side({ robots: [bot(true, false, false), bot(false, false, true)], teleTips: 2, minor: 1 }),
      flowers: [['P', 'R', 'P'], ['B', 'P', 'R'], [], ['P']],
    }
    const red = score(m, 'red')
    // AUTO 6 + 5 + 20 = 31; TELEOP 60 + 4 + flowers + 3 + 10; fouls 5.
    // FLOWER 1: red lowest and highest: 5 + 2*3 = 11. FLOWER 2: blue lowest, red highest: 2*3 = 6.
    expect(red).toMatchObject({ auto: 31, flower: 17, teleop: 94, foul: 5, total: 130 })
    expect(score(m, 'blue').flower).toBe(5)
    expect(rankingPoints(m, 'red')).toEqual({ swarm: true, pollinator1: true, pollinator2: false, result: 3, total: 5 })
  })

  it('gives the bonus to the lowest NECTAR and the whole FLOWER to the highest', () => {
    expect(flowerPoints(['P', 'P'], 'red')).toBe(0)
    expect(flowerPoints(['R'], 'red')).toBe(7)
    expect(flowerPoints(['R', 'B'], 'red')).toBe(5)
    expect(flowerPoints(['R', 'B'], 'blue')).toBe(4)
    expect(flowerPoints(['P', 'B', 'P', 'R', 'P'], 'red')).toBe(10)
  })

  it('agrees with the independent recount on 20,000 random matches', () => {
    const r = rng(2026)
    for (let i = 0; i < 20_000; i++) {
      const m = randomMatch(r)
      for (const c of ['red', 'blue'] as const) expect(score(m, c).total).toBe(recount(m, c))
    }
  })

  it('counts pins by the 3-count and agrees with a second-by-second count', () => {
    expect([2, 3, 4, 5, 7, 8, 10, 11, 14].map((s) => pinMajors(s))).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4])
    for (let s = 0; s <= 60; s++) expect(pinMajors(s)).toBe(recountPin(s))
  })

  it('lets the human player enter one NECTAR per tip until 1:00, then the rest', () => {
    expect(nectarAllowed(84, 3, 1)).toBe(2)
    expect(nectarAllowed(84, 0, 0)).toBe(0)
    expect(nectarAllowed(61, 9, 2)).toBe(3) // only 5 in the supply
    expect(nectarAllowed(60, 0, 0)).toBe(BIOBUZZ.nectar.inArea)
    expect(nectarAllowed(30, 2, 4)).toBe(1)
  })

  it('is checked against this manual version', () => {
    // A Team Update that changes any number here must change this pin too, after re-checking every item.
    expect({ ver: BIOBUZZ.ver, points: BIOBUZZ.points, rp: BIOBUZZ.rp, fouls: BIOBUZZ.fouls }).toMatchInlineSnapshot(`
      {
        "fouls": {
          "major": 20,
          "minor": 5,
        },
        "points": {
          "autoPark": 5,
          "cell": 2,
          "flowerBonus": 5,
          "flowerOwned": 2,
          "garden": 1,
          "leave": 3,
          "park": 5,
          "tip": 20,
        },
        "rp": {
          "pollinator1": 4,
          "pollinator2": 7,
          "swarm": 16,
          "tie": 1,
          "win": 3,
        },
        "ver": "TU12",
      }
    `)
  })
})
