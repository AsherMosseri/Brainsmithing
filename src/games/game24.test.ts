import { describe, expect, it } from 'vitest'
import type { KeyLike } from '../app/shortcuts.ts'
import { empty } from '../engine/fold.ts'
import { rng } from '../engine/rng.ts'
import { DEFAULTS, type Settings } from '../engine/settings.ts'
import { evaluateFrac } from '../gen/expr.ts'
import { feq, frac, showFrac } from '../gen/frac.ts'
import {
  BIGGEST, dealer24, FRESH, game24Offered, gameKey, hint, isSolved, levelAt, listed, loadStep, moveOn, newGame, saveStep, setKey, showWay, startOver,
  STEP_KEY, tapOp, tapSlot, tilesOf, undo, type Game,
} from './game24.ts'
import { GOAL, gradeOf, LEVELS, levelOf, OPS, solve, type Op } from './solve24.ts'

const shown = (g: Game) => g.slots.map((t) => (t ? showFrac(t.v) : null))
/** Taps in order: a place (0 to 3) or an operation. */
const taps = (g: Game, ...xs: (number | Op)[]) => xs.reduce<Game>((s, x) => (typeof x === 'number' ? tapSlot(s, x) : tapOp(s, x)), g)

describe('merging tiles', () => {
  it('puts the result where the second number was, picked and ready to go on', () => {
    const g = taps(newGame([3, 3, 8, 8]), 2, '÷', 0)
    expect(shown(g)).toEqual(['8/3', '3', null, '8'])
    expect(g).toMatchObject({ first: 0, op: null, note: '8 ÷ 3 = 8/3' })
  })

  it('goes all the way down to 24 through fractions, exactly', () => {
    const g = taps(newGame([3, 3, 8, 8]), 2, '÷', 0)
    // 3 − 8/3 takes the other 3 first, so it's picked instead of the result; then 8 ÷ 1/3.
    const h = taps(g, 1, '−', 0)
    expect(shown(h)).toEqual(['1/3', null, null, '8'])
    const done = taps(h, 3, '÷', 0)
    expect(shown(done)).toEqual(['24', null, null, null])
    expect(isSolved(done)).toBe(true)
    expect(tilesOf(done.slots)[0].text).toBe('8 ÷ (3 − 8 ÷ 3)')
    // It's over: another tap changes nothing.
    expect(tapSlot(done, 0)).toBe(done)
  })

  it('takes the first number tapped as the first in the sum, negative results included', () => {
    expect(shown(taps(newGame([3, 8, 1, 1]), 0, '−', 1))).toEqual([null, '−5', '1', '1'])
    expect(shown(taps(newGame([3, 8, 1, 1]), 1, '−', 0))).toEqual(['5', null, '1', '1'])
  })

  it('changes its mind: another number, another operation, or none', () => {
    const g = newGame([1, 2, 3, 4])
    expect(taps(g, 0, 1).first).toBe(1)
    expect(taps(g, 0, '+', '×').op).toBe('×')
    expect(taps(g, 0, '+', '+')).toMatchObject({ first: 0, op: null })
    // Tapping the picked number again keeps it and drops the operation.
    expect(taps(g, 0, 0)).toMatchObject({ first: 0, op: null })
    expect(taps(g, 0, '+', 0)).toMatchObject({ first: 0, op: null, past: [] })
    expect(taps(g, '+')).toMatchObject({ first: null, op: null, note: 'Pick a number first.' })
    expect(tapSlot(taps(g, 0, '+', 1), 0).past).toHaveLength(1) // an empty place does nothing
  })

  it('won’t divide by zero, and loses nothing trying', () => {
    const g = taps(newGame([5, 5, 7, 1]), 0, '−', 1, 1, 2, '÷', 1)
    expect(shown(g)).toEqual([null, '0', '7', '1'])
    expect(g).toMatchObject({ first: 2, op: null, note: 'Nothing can be divided by zero. Pick another operation.' })
    expect(shown(tapSlot(tapOp(g, '×'), 1))).toEqual([null, '0', null, '1'])
  })

  it('says plainly when the last tile isn’t 24', () => {
    const g = taps(newGame([1, 2, 3, 4]), 0, '+', 1, '+', 2, '+', 3)
    expect(shown(g)).toEqual([null, null, null, '10'])
    expect(isSolved(g)).toBe(false)
    expect(g).toMatchObject({ first: null, note: '6 + 4 = 10, not 24 this time. Undo goes back a step.' })
    expect(tapOp(tapSlot(g, 3), '+').op).toBeNull()
  })

  it('writes out what was done with the brackets it needs, and the right value', () => {
    const r = rng('texts')
    for (let i = 0; i < 400; i++) {
      let g = newGame(Array.from({ length: 4 }, () => r.int(1, 13)))
      for (let tries = 0; tilesOf(g.slots).length > 1 && tries < 50; tries++) {
        const [a, b] = r.shuffle([0, 1, 2, 3].filter((k) => g.slots[k]))
        g = taps({ ...g, first: null, op: null }, a, r.pick(OPS), b)
      }
      const t = tilesOf(g.slots)
      if (t.length > 1) continue // only divisions by zero were left to try
      if (!feq(evaluateFrac(t[0].text), t[0].v)) expect.fail(t[0].text)
    }
    expect(taps(newGame([1, 2, 3, 4]), 0, '+', 1, '×', 2).slots[2]!.text).toBe('(1 + 2) × 3')
    expect(taps(newGame([1, 2, 3, 4]), 0, '+', 1, '+', 2).slots[2]!.text).toBe('1 + 2 + 3')
  })
})

describe('undo and start over', () => {
  it('goes back one merge at a time, or all the way', () => {
    const start = newGame([1, 2, 3, 4])
    const one = taps(start, 0, '+', 1)
    const two = taps(one, '×', 2)
    expect(shown(two)).toEqual([null, null, '9', '4'])
    expect(shown(undo(two))).toEqual(shown(one))
    expect(undo(two)).toMatchObject({ first: null, op: null, note: 'Back to 3, 3 and 4.' })
    expect(shown(undo(undo(two)))).toEqual(shown(start))
    expect(startOver(two)).toMatchObject({ slots: start.slots, past: [], note: 'Back to 1, 2, 3 and 4.' })
  })
  it('does nothing at the start but say so', () => {
    const g = newGame([1, 2, 3, 4])
    expect(undo(g)).toMatchObject({ slots: g.slots, note: 'Nothing to undo yet.' })
    expect(startOver(g)).toMatchObject({ slots: g.slots, note: 'This is the start.' })
  })
  it('lists numbers as a sentence would', () => {
    expect(listed(['3', '3', '8', '8'])).toBe('3, 3, 8 and 8')
    expect(listed(['7'])).toBe('7')
  })
})

describe('help', () => {
  it('gives one step that keeps 24 in reach, wherever the puzzle stands', () => {
    expect(hint(newGame([3, 3, 8, 8])).note).toBe('Try 8 ÷ 3.')
    // Following hint after hint solves any puzzle.
    for (const numbers of [[1, 2, 3, 4], [3, 3, 8, 8], [4, 4, 10, 10], [1, 1, 12, 13], [5, 5, 5, 1]]) {
      let g = newGame(numbers)
      for (let i = 0; i < 3; i++) {
        const [, a, op, b] = /^Try (\S+) (\S) (\S+)\.$/.exec(hint(g).note)!
        const from = g.slots.findIndex((t) => t && showFrac(t.v) === a)
        const to = g.slots.findIndex((t, k) => t && k !== from && showFrac(t.v) === b)
        g = taps({ ...g, first: null, op: null }, from, op as Op, to)
      }
      expect(isSolved(g), numbers.join(' ')).toBe(true)
    }
  })

  it('says how far back to go once 24 is out of reach', () => {
    const one = taps(newGame([3, 3, 8, 8]), 0, '+', 1) // 6, 8, 8: no way on
    expect(hint(one).note).toBe('24 is out of reach from here. Undo once, and it’s possible again.')
    const two = taps(one, '+', 2)
    expect(hint(two).note).toBe('24 is out of reach from here. Undo twice, and it’s possible again.')
    expect(hint(taps(two, '+', 3)).note).toBe('24 is out of reach from here. Undo three times, and it’s possible again.')
    // The hint moves nothing.
    expect(hint(two).slots).toBe(two.slots)
  })

  it('shows one whole way, written out', () => {
    expect(showWay([3, 3, 8, 8]).text).toBe('8 ÷ (3 − 8 ÷ 3)')
    for (const numbers of [[1, 2, 3, 4], [6, 6, 6, 6], [1, 5, 5, 5], [2, 7, 10, 12]]) {
      const way = showWay(numbers)
      expect(way.steps).toHaveLength(3)
      expect(feq(evaluateFrac(way.text), GOAL), way.text).toBe(true)
      expect(setKey([...way.text.matchAll(/\d+/g)].map(Number))).toBe(setKey(numbers))
    }
    expect(() => showWay([1, 1, 1, 1])).toThrow()
  })
})

describe('dealing', () => {
  it('deals solvable sets from 1 to 13 at the level asked for, none again soon', () => {
    for (const level of LEVELS) {
      const deal = dealer24(rng(`deal${level}`))
      const sets = Array.from({ length: 40 }, () => deal(level))
      for (const s of sets) {
        expect(s).toHaveLength(4)
        expect(s.every((n) => Number.isInteger(n) && n >= 1 && n <= BIGGEST)).toBe(true)
        expect(levelOf(gradeOf(solve(s))), s.join(' ')).toBe(level)
      }
      const keys = sets.map(setKey)
      keys.forEach((k, i) => expect(keys.slice(Math.max(0, i - FRESH), i)).not.toContain(k))
    }
  }, 60_000)
  it('deals the same for the same seed', () => {
    const run = () => { const deal = dealer24(rng('same')); return LEVELS.map(deal) }
    expect(run()).toEqual(run())
  })
})

describe('how hard, quietly', () => {
  it('moves up after two solved alone, down after one shown or two passed over, and a hint leaves it', () => {
    expect(levelAt(0)).toBe(1)
    expect(levelAt(moveOn(0, 'solved'))).toBe(1)
    expect(levelAt(moveOn(moveOn(0, 'solved'), 'solved'))).toBe(2)
    expect(levelAt(moveOn(4, 'shown'))).toBe(2)
    expect(levelAt(moveOn(moveOn(4, 'passed'), 'passed'))).toBe(2)
    expect(moveOn(4, 'helped')).toBe(4)
  })
  it('stays inside the five levels', () => {
    let step = 0
    for (let i = 0; i < 20; i++) step = moveOn(step, 'solved')
    expect(levelAt(step)).toBe(5)
    for (let i = 0; i < 20; i++) step = moveOn(step, 'shown')
    expect(step).toBe(0)
  })
  it('is kept on the device, and starts gentle when it can’t be read', () => {
    const kept = new Map<string, string>()
    const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v) } }
    expect(loadStep(store)).toBe(0)
    saveStep(store, 7)
    expect(loadStep(store)).toBe(7)
    for (const bad of ['99', '-1', '2.5', 'x', '']) { kept.set(STEP_KEY, bad); expect(loadStep(store), bad).toBe(0) }
    const blocked = { getItem: () => { throw new Error('blocked') }, setItem: () => { throw new Error('blocked') } }
    expect(loadStep(blocked)).toBe(0)
    expect(() => saveStep(blocked, 3)).not.toThrow()
    expect(loadStep(null)).toBe(0)
  })
})

describe('when it’s offered', () => {
  // Dec 2026: Thu 3, Fri 4.
  const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m)
  const s: Settings = { ...DEFAULTS, bedtime: { school: '22:00', weekend: '23:00' }, wake: { school: '06:30', weekend: '09:00' } }
  const after = { ...empty(), lastEnd: { day: 1, left: 0 } }

  it('waits for a first session to end', () => {
    expect(game24Offered(empty(), at(3, 17), s)).toBe(false)
    expect(game24Offered(after, at(3, 17), s)).toBe(true)
  })
  it('isn’t there in wind-down or after bedtime, through midnight, until wake time', () => {
    const calm = { ...s, windDown: 45 }
    expect(game24Offered(after, at(3, 21, 14), calm)).toBe(true)
    expect(game24Offered(after, at(3, 21, 15), calm)).toBe(false)
    expect(game24Offered(after, at(3, 21, 59), s)).toBe(true)
    expect(game24Offered(after, at(3, 22), s)).toBe(false)
    expect(game24Offered(after, at(4, 0), s)).toBe(false)
    expect(game24Offered(after, at(4, 6, 29), s)).toBe(false)
    expect(game24Offered(after, at(4, 6, 30), s)).toBe(true)
  })
})

describe('keys', () => {
  const key = (k: string, more: Partial<KeyLike> = {}) => gameKey({ key: k, ...more }, true)
  it('pick places and operations, and reach every help', () => {
    expect(['1', '4'].map((k) => key(k))).toEqual([{ do: 'slot', i: 0 }, { do: 'slot', i: 3 }])
    expect(['+', '-', '*', 'x', '/'].map((k) => key(k))).toEqual((['+', '−', '×', '×', '÷'] as Op[]).map((op) => ({ do: 'op', op })))
    expect(key('Backspace')).toEqual({ do: 'undo' })
    expect(key('r')).toEqual({ do: 'over' })
    expect(key('h')).toEqual({ do: 'hint' })
    expect(key('Enter')).toEqual({ do: 'next' })
    expect(key('Escape')).toEqual({ do: 'stop' })
    for (const k of ['5', '0', 'a', 'Tab', 'toString']) expect(key(k), k).toBeNull()
  })
  it('leave browser shortcuts and focused buttons alone', () => {
    expect(key('+', { metaKey: true })).toBeNull()
    expect(key('Backspace', { ctrlKey: true })).toBeNull()
    expect(key('Enter', { target: { tagName: 'BUTTON' } })).toBeNull()
    // An operation key still works with a tile focused.
    expect(key('+', { target: { tagName: 'BUTTON' } })).toEqual({ do: 'op', op: '+' })
  })
  it('keep only Enter, Esc and Backspace with single-key shortcuts off', () => {
    for (const k of ['1', '+', '/', 'h', 'r']) expect(gameKey({ key: k }, false), k).toBeNull()
    expect(gameKey({ key: 'Enter' }, false)).toEqual({ do: 'next' })
    expect(gameKey({ key: 'Escape' }, false)).toEqual({ do: 'stop' })
    expect(gameKey({ key: 'Backspace' }, false)).toEqual({ do: 'undo' })
  })
})

it('the goal is 24', () => expect(feq(GOAL, frac(24))).toBe(true))
