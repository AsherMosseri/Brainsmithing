import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { makeNow, makeSoon, type Puzzle } from './index.ts'
import { sayClaim } from './knights.ts'
import { BLANK, FULL, holdsHooked, type NonogramPuzzle } from './nonogram.ts'
import { answerOf, check, hint, isDone, loadPlay, newPlay, note, put, savePlay, saveKey, undo, withHint, type Play } from './play.ts'
import type { SquarePuzzle } from './squares.ts'

// A 4 by 4 with its answer in plain sight, so every message can be read off it.
const P: SquarePuzzle = {
  kind: 'sudoku', n: 4, grade: 1, box: [2, 2],
  givens: [1, 0, 0, 0, 3, 0, 1, 2, 0, 1, 0, 3, 2, 0, 0, 1],
  solution: [1, 2, 3, 4, 3, 4, 1, 2, 4, 1, 2, 3, 2, 3, 4, 1],
}
const start = () => newPlay(P, 0)
const fill = (g: Play, but: number[] = []) => answerOf(g.p).reduce((a, v, i) => (but.includes(i) || a.vals[i] ? a : put(a, i, v, 0)), g)

describe('moves', () => {
  it('puts a number in, and takes it out when it’s put in again; given ones stay', () => {
    const g = put(start(), 1, 2, 0)
    expect(g.vals[1]).toBe(2)
    expect(put(g, 1, 2, 0).vals[1]).toBe(0)
    expect(put(g, 1, 3, 0).vals[1]).toBe(3)
    const given = put(g, 0, 3, 0)
    expect(given.vals[0]).toBe(1)
    expect(given.say).toEqual(['That number came with the puzzle.'])
  })
  it('keeps notes, drops them where a new number rules them out, and brings all of it back on undo', () => {
    let g = note(note(note(start(), 2, 2, 0), 2, 3, 0), 5, 2, 0)
    expect([g.notes[2], g.notes[5]]).toEqual([0b110, 0b10])
    g = note(g, 2, 3, 0)
    expect(g.notes[2]).toBe(0b10)
    // A 2 in row 1, column 2 rules out the 2s in its row, column and box.
    const after = put(g, 1, 2, 0)
    expect([after.notes[2], after.notes[5]]).toEqual([0, 0])
    expect(undo(after)).toMatchObject({ vals: g.vals, notes: g.notes })
    expect(note(after, 1, 3, 0).say[0]).toMatch(/number there already/)
    expect(undo(start()).say).toEqual(['Nothing to undo yet.'])
    // Past what's kept, there was something to undo once.
    for (let k = 0; k < 71; k++) g = note(g, 2, 3, 0)
    expect(g.past.length).toBe(60)
    while (g.past.length) g = undo(g)
    expect(undo(g).say).toEqual(['That’s as far back as Undo goes.'])
  })
  it('is done when every number matches, and says so when they’re all in but don’t', () => {
    expect(isDone(fill(start()))).toBe(true)
    const wrong = put(put(fill(start(), [1, 2]), 1, 3, 0), 2, 2, 0)
    expect(isDone(wrong)).toBe(false)
    expect(wrong.say[0]).toMatch(/^That’s every square, but not quite there\. /)
  })
  it('counts time, but not a long time away', () => {
    const g = put(put(start(), 1, 2, 5_000), 2, 3, 4_000_000)
    expect(g.ms).toBe(65_000)
  })
})

describe('the gentle check', () => {
  it('says all is well, or points at a line and never at the square', () => {
    expect(check(start(), 0).say).toEqual(['Nothing to check yet.'])
    expect(check(put(start(), 1, 2, 0), 0).say).toEqual(['Everything so far fits.'])
    // A 4 is wrong here, though nothing clashes yet.
    const quiet = check(put(start(), 1, 4, 0), 0)
    expect(quiet.say).toEqual(['Something in row 1 doesn’t fit.'])
    expect(quiet.look).toEqual([0, 1, 2, 3])
    expect(check(put(start(), 1, 1, 0), 0).say).toEqual(['Row 1 has more than one 1.'])
  })
  it('names a sign, a cage or a view that plainly doesn’t fit', () => {
    const base = { n: 2, grade: 1 as const, givens: [0, 0, 0, 0], solution: [1, 2, 2, 1] }
    const swapped = (p: SquarePuzzle) => check({ ...newPlay(p, 0), vals: [2, 1, 1, 2] }, 0).say[0]
    expect(swapped({ ...base, kind: 'futoshiki', signs: [[0, 1]] })).toBe('A sign in row 1, column 1 doesn’t fit its two numbers.')
    expect(swapped({ ...base, kind: 'calcudoku', cages: [{ cells: [0], op: '', target: 1 }, { cells: [1, 3], op: '+', target: 3 }, { cells: [2], op: '', target: 2 }] })).toBe('The 1 cage at row 1, column 1 doesn’t make 1 yet.')
    expect(swapped({ ...base, kind: 'skyscrapers', edges: { top: [2, 0], bottom: [0, 0], left: [0, 0], right: [0, 0] } })).toBe('From the top of column 1, 1 would show, not 2.')
  })
  it('works for people and pictures too', () => {
    const k = makeNow({ id: 'knights', size: 3, grade: 1 }, rng('people')), want = answerOf(k)
    const g = check(want.reduce((a, v, i) => put(a, i, 3 - v, 0), newPlay(k, 0)), 0)
    expect(g.say[0]).toMatch(/^What [A-Z][a-z]+ says doesn’t fit with these\.$/)
    const n = makeNow({ id: 'nonogram', size: 5, grade: 1 }, rng('picture')) as NonogramPuzzle, i = n.solution.indexOf(BLANK)
    expect(check(put(newPlay(n, 0), i, FULL, 0), 0).say[0]).toMatch(/^Something in (row|column) \d doesn’t fit\.$/)
    // Filled squares are enough: the empty ones needn't be marked.
    expect(isDone(n.solution.reduce((a, m, j) => (m === FULL ? put(a, j, FULL, 0) : a), newPlay(n, 0)))).toBe(true)
  })
})

describe('hints', () => {
  it('gives one number with its reason, and leaves it to the learner', () => {
    const h = hint(start())!
    expect(h.say[0]).toMatch(/has only one place left: row \d, column \d\.$/)
    const g = withHint(start(), h, 0)
    expect(g.vals).toEqual(start().vals)
    expect(g.helped).toBe(true)
  })
  it('asks for a wrong number to be put right first', () => {
    expect(hint(put(start(), 1, 4, 0))!.say[0]).toMatch(/^Something in row 1 doesn’t fit\. Put that right first/)
  })
  it('says “me” and “I” when people speak of themselves', () => {
    const names = ['Ada', 'Bo', 'Cleo']
    expect(sayClaim({ say: 'some', a: 0, b: 2 }, 0, names)).toBe('At least one of Cleo and me is a knave.')
    expect(sayClaim({ say: 'same', a: 1, b: 0, same: false }, 0, names)).toBe('Bo and I are different kinds.')
    expect(sayClaim({ say: 'both', a: 1, b: 2, knight: true }, 0, names)).toBe('Bo and Cleo are both knights.')
    expect(sayClaim({ say: 'count', k: 1 }, 0, names)).toBe('Exactly 1 of us is a knight.')
  })
})

describe('kept on the device', () => {
  const shelf = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) }, removeItem: (k: string) => { m.delete(k) }, m } }
  it('comes back just as it was, undo and all', () => {
    const s = shelf(), g = { ...note(put(start(), 1, 2, 10), 2, 3, 20), seed: 7 }
    savePlay(s, g, 'sudoku')
    const back = loadPlay(s, 'sudoku', 99)!
    expect(back).toEqual({ ...g, at: 99 })
    expect(undo(undo(back)).vals).toEqual(P.givens)
    savePlay(s, null, 'sudoku')
    expect(loadPlay(s, 'sudoku', 0)).toBeNull()
  })
  it('ignores what it can’t read, another kind, or no storage', () => {
    const s = shelf()
    s.m.set(saveKey('sudoku'), '{oops')
    expect(loadPlay(s, 'sudoku', 0)).toBeNull()
    s.m.set(saveKey('sudoku'), JSON.stringify({ v: 1, g: { ...start(), vals: [1] } }))
    expect(loadPlay(s, 'sudoku', 0)).toBeNull()
    s.m.set(saveKey('futoshiki'), JSON.stringify({ v: 1, g: start() }))
    expect(loadPlay(s, 'futoshiki', 0)).toBeNull()
    expect(loadPlay(null, 'sudoku', 0)).toBeNull()
    expect(() => savePlay({ ...s, setItem: () => { throw new Error('full') } }, start(), 'sudoku')).not.toThrow()
  })
})

describe('making one', () => {
  it('gives the same puzzle in slices as straight through, and hands the page back in between', async () => {
    let t = 0, turns = 0
    const slow = () => { turns++; return (t += 3) }
    const m = { id: 'sudoku', size: 9, grade: 3 } as const
    expect(await makeSoon(m, rng('slices'), slow)).toEqual(makeNow(m, rng('slices')))
    expect(turns).toBeGreaterThan(20)
  })
  it('gives a different one each time', () => {
    const r = rng('variety'), key = (p: Puzzle) => JSON.stringify(p)
    expect(new Set(Array.from({ length: 30 }, () => key(makeNow({ id: 'sudoku', size: 9, grade: 4 }, r)))).size).toBe(30)
  })
  it('never makes a picture with a hooked cross in it', () => {
    const cross = [1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1].map((x) => x === 1)
    expect(holdsHooked(5, cross)).toBe(true)
    const wide = Array.from({ length: 64 }, (_, i) => { const r = Math.floor(i / 8) - 2, c = (i % 8) - 3; return r >= 0 && r < 5 && c >= 0 && c < 5 && cross[r * 5 + c] })
    expect(holdsHooked(8, wide)).toBe(true)
    expect(holdsHooked(5, cross.map((x) => !x))).toBe(false)
  })
})
