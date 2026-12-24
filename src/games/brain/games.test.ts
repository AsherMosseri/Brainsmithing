import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { GAMES, gameById, type GameId } from '../catalog.ts'
import { dealRound } from './deal.ts'
import { ASKED, BACK_LEVELS, isMatch, letters, MATCHES, matchesIn, nearIn } from './back.ts'
import { FEATURES, figureKey, sayFigure } from './figure.ts'
import { isNear, makeSpot, numberAt, placeOf } from './line.ts'
import { makeBoard, makeSequence, nextBy, readings, SHOWN } from './missing.ts'
import { digits, path, wanted } from './recall.ts'
import { card, featuresAt, nextRule, piles, place, RULE_LEVELS, wentWell } from './rule.ts'
import { mirror, sameTurned, sayShape, shapeKey, SIDE, turn, TURN_LEVELS, makeTurned } from './turned.ts'
import { deal, isTrio, TRIO_LEVELS, triosIn, whyTrio } from './trios.ts'

const steps = (skill: string) => GAMES.flatMap((g) => g.tracks).find((t) => t.skill === skill)!.steps
const SEEDS = 400

describe('each game has as many steps as the catalog names', () => {
  it('matches', () => {
    expect(BACK_LEVELS.length).toBe(steps('bg-back.n').length)
    expect(TRIO_LEVELS.length).toBe(steps('bg-trios.t').length)
    expect(TURN_LEVELS.length).toBe(steps('bg-turned.t').length)
    expect(RULE_LEVELS.length).toBe(steps('bg-rule.r').length)
    for (const g of GAMES) for (const t of g.tracks) { expect(t.start).toBeLessThan(t.steps.length); expect(t.skill.startsWith('bg-')).toBe(true) }
    expect(gameById.size).toBe(8)
  })
})

describe('a dealt round', () => {
  it('keeps what was asked and the answer in words, for every game and step', () => {
    const r = rng('deal')
    for (const g of GAMES) if (g.id !== 'rule') for (const t of g.tracks) t.steps.forEach((_, step) => {
      const { told } = dealRound(g.id as Exclude<GameId, 'rule'>, t, step, r)
      expect(told.prompt.length, `${t.skill} ${step}`).toBeGreaterThan(4)
      // Small enough for a log that's kept for good.
      expect(JSON.stringify(told).length, `${t.skill} ${step}`).toBeLessThan(700)
      expect(told.ans).not.toBe('')
    })
    const back = dealRound('recall', gameById.get('recall')!.tracks[1], 2, r)
    expect(back.told.ans).toBe([...back.told.prompt.replace(', backward', '')].reverse().join(''))
  })
})

describe('Number recall and Lit path', () => {
  it('never repeats a digit in a row or counts up three in a row', () => {
    const r = rng('digits')
    for (let k = 0; k < SEEDS; k++) {
      const xs = digits(r, 3 + (k % 10))
      expect(xs.length).toBe(3 + (k % 10))
      xs.forEach((x, i) => {
        if (i) expect(x).not.toBe(xs[i - 1])
        if (i > 1) expect(Math.abs(x - xs[i - 1]) === 1 && x - xs[i - 1] === xs[i - 1] - xs[i - 2]).toBe(false)
      })
    }
  })
  it('lights each square once, and backward is the other way round', () => {
    const p = path(rng('path'), 10)
    expect(new Set(p).size).toBe(10)
    expect(wanted([1, 2, 3], true)).toEqual([3, 2, 1])
    expect(wanted([1, 2, 3], false)).toEqual([1, 2, 3])
  })
})

describe('Look back', () => {
  it.each(BACK_LEVELS.map((l, i) => [i, l] as const))('step %i: 3 matches in 10, near misses only where they belong', (_, l) => {
    const r = rng(`back${l.back}${l.near}`)
    for (let k = 0; k < SEEDS; k++) {
      const xs = letters(r, l)
      expect(xs.length).toBe(l.back + ASKED)
      expect(matchesIn(xs, l.back).length).toBe(MATCHES)
      if (l.near) expect(nearIn(xs, l.back).length).toBeGreaterThan(0)
      else expect(nearIn(xs, l.back).filter((i) => !isMatch(xs, i, l.back)).length).toBeLessThanOrEqual(3)
      for (let i = 0; i < l.back; i++) expect(isMatch(xs, i, l.back)).toBe(false)
    }
  })
})

describe('Missing piece', () => {
  it.each(steps('bg-missing.s').map((_, i) => i))('figures, step %i: every rule that fits the eight shown gives the same ninth, and one option has it', (step) => {
    const r = rng(`board${step}`)
    for (let k = 0; k < SEEDS; k++) {
      const b = makeBoard(r, step), right = b.cells[8]
      for (const f of FEATURES) expect([...readings(b.cells.map((c) => c[f]), f === 'count')]).toEqual([right[f]])
      expect(new Set(b.options.map(figureKey)).size).toBe(4)
      expect(figureKey(b.options[b.right])).toBe(figureKey(right))
      expect(b.why.length).toBe([1, 2, 2, 3, 3, 4][step])
    }
  })
  it('reads a feature every way it can', () => {
    expect([...readings([0, 0, 0, 1, 1, 1, 2, 2, 2], false)]).toEqual([2])
    expect([...readings([0, 1, 2, 1, 2, 0, 2, 0, 1], false)]).toEqual([1])
    expect([...readings([0, 0, 1, 0, 1, 2, 1, 0, 2], true)]).toEqual([2])
    // One, two, then anything: nothing fits.
    expect(readings([0, 1, 0, 2, 2, 1, 0, 0, 1], false).size).toBe(0)
  })
  it.each(steps('bg-missing.n').map((_, i) => i))('numbers, step %i: every pattern that fits gives the same next number', (step) => {
    const r = rng(`seq${step}`)
    for (let k = 0; k < SEEDS; k++) {
      const s = makeSequence(r, step)
      expect(s.shown.length).toBe(SHOWN)
      expect([...nextBy(s.shown)]).toEqual([s.next])
      expect(s.next).toBeGreaterThanOrEqual(0)
    }
  })
  it('knows the patterns', () => {
    expect([...nextBy([2, 4, 6, 8, 10, 12])]).toEqual([14])
    expect([...nextBy([1, 1, 2, 3, 5, 8])]).toEqual([13])
    expect([...nextBy([3, 7, 15, 31, 63, 127])]).toEqual([255])
    expect(nextBy([3, 1, 4, 1, 5, 9]).size).toBe(0)
  })
})

describe('Trios', () => {
  it.each(TRIO_LEVELS.map((_, i) => i))('step %i: exactly one trio on the table', (step) => {
    const r = rng(`trios${step}`)
    for (let k = 0; k < 150; k++) {
      const d = deal(r, step)
      expect(d.cards.length).toBe(TRIO_LEVELS[step].cards)
      expect(new Set(d.cards.map(figureKey)).size).toBe(d.cards.length)
      expect(triosIn(d.cards)).toEqual([d.trio])
      if (d.features === 3) expect(d.cards.every((c) => c.frame === 0)).toBe(true)
    }
  })
  it('says why three go together, or what stops them', () => {
    const f = (shape: 0 | 1 | 2, count: 0 | 1 | 2, fill: 0 | 1 | 2) => ({ shape, count, fill, frame: 0 as const })
    expect(isTrio(f(0, 0, 0), f(0, 1, 1), f(0, 2, 2))).toBe(true)
    expect(whyTrio(f(0, 0, 0), f(0, 1, 1), f(0, 2, 2), 3)).toBe('All three have the same shape. The rest is different on each: number of shapes and filling.')
    expect(whyTrio(f(0, 0, 0), f(0, 1, 1), f(1, 2, 2), 3)).toBe('The shape is the same on two of those and different on the third.')
    expect(sayFigure({ shape: 1, count: 1, fill: 1, frame: 2 })).toBe('2 striped squares in a double frame')
    expect(sayFigure(f(2, 0, 2))).toBe('1 solid triangle')
  })
})

describe('Same shape, turned', () => {
  it.each(TURN_LEVELS.map((_, i) => i))('step %i: one option is the shape turned, and the others never are', (step) => {
    const r = rng(`turned${step}`)
    for (let k = 0; k < SEEDS; k++) {
      const t = makeTurned(r, step)
      expect(t.shape.length).toBe(TURN_LEVELS[step].squares)
      expect(t.options.map((o) => sameTurned(t.shape, o))).toEqual([0, 1, 2, 3].map((i) => i === t.right))
      expect(shapeKey(t.options[t.right])).not.toBe(shapeKey(t.shape))
      expect(new Set(t.options.map(shapeKey)).size).toBe(4)
      expect(t.options.filter((o) => sameTurned(mirror(t.shape), o)).length).toBe(TURN_LEVELS[step].mirrors)
      for (const o of [t.shape, ...t.options]) for (const [a, b] of o) { expect(Math.min(a, b)).toBeGreaterThanOrEqual(0); expect(Math.max(a, b)).toBeLessThan(SIDE) }
    }
  })
  it('turns clockwise, and says a shape by its rows', () => {
    const L = [[0, 0], [1, 0], [2, 0], [2, 1]] as const
    expect(sayShape(L)).toBe('row 1: column 1; row 2: column 1; row 3: columns 1 and 2')
    expect(sayShape(turn(L))).toBe('row 1: columns 1, 2 and 3; row 2: column 1')
    expect(shapeKey(turn(L, 4))).toBe(shapeKey(L))
  })
})

describe('Spot on the line', () => {
  it.each(steps('bg-line.p').map((_, i) => i))('step %i: the number is on the line, away from the ends and the middle', (step) => {
    const r = rng(`line${step}`)
    for (let k = 0; k < SEEDS; k++) {
      const s = makeSpot(r, step), at = placeOf(s)
      expect(at).toBeGreaterThan(5)
      expect(at).toBeLessThan(95)
      expect(isNear(s, at)).toBe(true)
      expect(isNear(s, at + s.near * 100 + 1)).toBe(false)
      expect(numberAt(s, at)).toBe(s.n)
    }
  })
})

describe('Find the rule', () => {
  it.each(RULE_LEVELS.map((_, i) => i))('step %i: someone who rules things out always finds it in time', (step) => {
    const r = rng(`rule${step}`), fs = featuresAt(step)
    expect(piles(step).length).toBe(3)
    for (let k = 0; k < 200; k++) {
      let s = nextRule(r, step), left = [...fs], c = card(r, step), over = false
      while (!over) {
        const pick = c[left[0]], got = place(s, c, pick)
        left = left.filter((f) => (c[f] === pick) === got.ok)
        ;({ s, over } = got)
        c = card(r, step, c)
      }
      expect(wentWell(s, step), JSON.stringify(s)).toBe(true)
    }
  })
  it('never keeps a rule when it says it changed, and lets a lost one go', () => {
    const r = rng('next')
    for (let k = 0; k < 100; k++) expect(nextRule(r, 1, 'fill').rule).not.toBe('fill')
    let s = nextRule(r, 1), over = false, n = 0
    while (!over) { const c = card(r, 1); ({ s, over } = place(s, c, ((c[s.rule] + 1) % 3) as 0)); n++ }
    expect(n).toBe(12)
    expect(wentWell(s, 1)).toBe(false)
  })
})
