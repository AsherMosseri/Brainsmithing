import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { answerText, canRead, check, hint, isAgain, isDone, isTicked, mark, noteDigit, putDigit, tap, tick, together, traceOf, type GridPlay, type SumPlay } from './clued.ts'
import { run } from './count.ts'
import { boardOf, cellOf, type GridPuzzle } from './grids/clue.ts'
import { NO, YES } from './grids/reason.ts'
import { sayClue } from './grids/say.ts'
import type { SumPuzzle } from './letters/sum.ts'
import { makingGrid } from './grids/make.ts'
import { inSlices } from './index.ts'
import { loadPlay, nameOf, newPlay, saveKey, savePlay, undo, withHint } from './play.ts'

// Ada: rabbit, Monday. Bo: cat, Wednesday. Cleo: dog, Tuesday.
const G: GridPuzzle = {
  kind: 'grids', n: 33, grade: 1, setting: 'shelter', people: ['Ada', 'Bo', 'Cleo'], lists: [{ of: 0, items: [0, 1, 2] }, { of: 2, items: [0, 1, 2] }], ordered: true,
  clues: [{ k: 'is', a: [0, 0], b: [1, 0], turn: 0 }, { k: 'not', a: [0, 1], b: [1, 2], turn: 0 }, { k: 'more', a: [1, 1], b: [0, 2], next: true, turn: 0 }, { k: 'is', a: [0, 0], b: [2, 0], turn: 0 }],
  solution: boardOf(33, [[0, 1, 2], [0, 1, 2], [0, 2, 1]]),
}
const grid = (): GridPlay => newPlay(G, 0)
const at = (a: [number, number], b: [number, number]) => cellOf(33, a, b)
const ADA_RABBIT = at([0, 0], [1, 0]), ADA_CAT = at([0, 0], [1, 1]), BO_RABBIT = at([0, 1], [1, 0]), BO_CAT = at([0, 1], [1, 1])

describe('a grid', () => {
  it('goes empty, no, yes and empty again with taps, and leaves the rest alone', () => {
    let g = grid()
    const seen = [1, 2, 3].map(() => { g = tap(g, ADA_RABBIT, false, 0); return g.vals[ADA_RABBIT] })
    expect(seen).toEqual([NO, YES, 0])
    expect(g.vals.every((v) => v === 0)).toBe(true)
    expect(tap(tap(grid(), ADA_RABBIT, false, 0), ADA_RABBIT, false, 0).vals.filter(Boolean)).toEqual([YES])
  })
  it('fills in a yes’s noes when it’s asked to, and takes back only those', () => {
    // One no the player marked first.
    let g = mark(grid(), ADA_CAT, NO, true, 0)
    g = mark(g, ADA_RABBIT, YES, true, 0)
    expect(g.vals.filter((v) => v === NO).length).toBe(4)
    expect(g.vals[BO_RABBIT]).toBe(NO)
    // Undo takes the yes and its noes together.
    expect(undo(g).vals.filter(Boolean)).toEqual([NO])
    const off = tap(g, ADA_RABBIT, true, 0)
    expect([off.vals[ADA_RABBIT], off.vals[ADA_CAT], off.vals[BO_RABBIT]]).toEqual([0, NO, 0])
    // A no that two yeses stand behind stays until both are gone.
    const both = mark(mark(grid(), ADA_RABBIT, YES, true, 0), BO_CAT, YES, true, 0)
    expect(mark(both, ADA_RABBIT, 0, true, 0).vals[ADA_CAT]).toBe(NO)
    expect(mark(mark(both, ADA_RABBIT, 0, true, 0), BO_CAT, 0, true, 0).vals.every((v) => v === 0)).toBe(true)
  })
  it('ticks clues off, beside the marks and in the way of none', () => {
    const g = tick(mark(grid(), 1, NO, false, 0), 1, 0)
    expect([isTicked(g, 0), isTicked(g, 1)]).toEqual([false, true])
    expect(g.vals[1]).toBe(NO)
    expect(isTicked(tick(g, 1, 0), 1)).toBe(false)
    expect(isTicked(undo(g), 1)).toBe(false)
    expect(isTicked(tap(g, 1, true, 0), 1)).toBe(true)
  })
  it('is done with the people’s yeses alone, and says so when everyone has something but it isn’t right', () => {
    const yes = [at([0, 0], [1, 0]), at([0, 1], [1, 1]), at([0, 2], [1, 2]), at([0, 0], [2, 0]), at([0, 1], [2, 2])]
    let g = yes.reduce((x, i) => mark(x, i, YES, false, 0), grid())
    expect(isDone(g)).toBe(false)
    expect(together(g).map((x) => x.map(String))).toEqual([['0,0', '1,0', '2,0'], ['0,1', '1,1', '2,2'], ['0,2', '1,2']])
    // By way of the dog: what follows from two yeses needn't be marked.
    g = mark(g, at([1, 2], [2, 1]), YES, false, 0)
    expect(isDone(g)).toBe(true)
    const off = [at([0, 0], [1, 0]), at([0, 1], [1, 1]), at([0, 2], [1, 2]), at([0, 0], [2, 0]), at([0, 1], [2, 1]), at([0, 2], [2, 2])].reduce((x, i) => mark(x, i, YES, false, 0), grid())
    expect(isDone(off)).toBe(false)
    expect(off.say[0]).toBe('That’s everyone, but not quite there. Something’s off: a mark doesn’t fit the clues.')
  })
  it('checks without saying where', () => {
    expect(check(grid(), 0).say).toEqual(['Nothing to check yet.'])
    expect(check(mark(grid(), ADA_RABBIT, YES, true, 0), 0).say).toEqual(['Everything so far fits.'])
    for (const [i, v] of [[ADA_RABBIT, NO], [ADA_CAT, YES]] as const) expect(check(mark(grid(), i, v, false, 0), 0)).toMatchObject({ say: ['Something’s off: a mark doesn’t fit the clues.'], look: [] })
    const two = check(mark(mark(grid(), ADA_RABBIT, YES, false, 0), ADA_CAT, YES, false, 0), 0)
    expect(two).toMatchObject({ say: ['Two yeses share a row or a column, and only one of them can be right.'], look: [] })
    expect(JSON.stringify(two.say)).not.toMatch(/Ada|rabbit|cat/)
  })
  it('hints at one step with its clue, and at what to put right first', () => {
    const h = hint(grid())!
    expect(h.say).toEqual(['Clue 1 says it outright: Ada adopted the rabbit.'])
    expect(h.look).toEqual([ADA_RABBIT, G.solution.length])
    const g = withHint(grid(), h, 0)
    expect(g.vals.every((v) => v === 0)).toBe(true)
    expect(g.helped).toBe(true)
    // Noes that a yes brings are never a hint of their own.
    const next = hint(mark(grid(), ADA_RABBIT, YES, false, 0))!
    expect(next.look).not.toContain(ADA_CAT)
    expect(hint(mark(grid(), ADA_CAT, YES, false, 0))!.say[0]).toMatch(/^A mark in People and animals doesn’t fit\. Put that right first/)
  })
  it('keeps a hint and its marks when a tap makes a no, so the board stays put for the second tap, and the yes clears them', () => {
    const g = withHint(grid(), hint(grid())!, 0), once = tap(g, ADA_RABBIT, false, 0)
    expect(once.vals[ADA_RABBIT]).toBe(NO)
    // The very same list, so it isn't read out or scrolled to again.
    expect(once.say).toBe(g.say)
    expect(once.look).toBe(g.look)
    expect(tap(once, ADA_RABBIT, false, 0)).toMatchObject({ say: [], look: [], helped: true })
    // A no is what some hints ask for, in more than one square.
    expect(mark(once, ADA_CAT, NO, false, 0).say).toBe(g.say)
    expect(undo(once)).toMatchObject({ say: [], look: [] })
  })
  it('keeps that something’s off when a tap makes a no, but not that all is well, which it might not be now', () => {
    const off = check(mark(grid(), ADA_CAT, YES, false, 0), 0), told = hint(off)!
    expect(tap(off, BO_RABBIT, false, 0).say).toEqual(['Something’s off: a mark doesn’t fit the clues.'])
    expect(tap(withHint(off, told, 0), BO_RABBIT, false, 0).say).toEqual(told.say)
    expect(tap(check(mark(grid(), ADA_CAT, NO, false, 0), 0), ADA_RABBIT, false, 0).say).toEqual([])
    expect(tap(check(grid(), 0), ADA_RABBIT, false, 0).say).toEqual([])
  })
  it('has a name, an answer for the log, and words that are still there', () => {
    expect(nameOf(G)).toBe('Logic grids, 3 by 3, gentle')
    expect(answerText(G)).toBe('Ada: rabbit, Mon; Bo: cat, Wed; Cleo: dog, Tue')
    expect(canRead(G)).toBe(true)
    expect(canRead({ ...G, setting: 'gone' })).toBe(false)
    expect(canRead({ ...G, lists: [{ of: 0, items: [0, 1, 99] }, G.lists[1]] })).toBe(false)
  })
})

// 81 + 81 = 162, with O given.
const S: SumPuzzle = { kind: 'sums', n: 2, grade: 1, words: ['TO', 'TO', 'ONE'], letters: 'TONE', givens: [0, 2, 0, 0], solution: [9, 2, 7, 3] }
const sum = (): SumPlay => newPlay(S, 0)
describe('a cryptarithm', () => {
  it('gives a letter a digit, takes the same one back, and keeps a given one', () => {
    const g = putDigit(sum(), 0, 8, 0)
    expect(g.vals).toEqual([9, 2, 0, 0])
    expect(putDigit(g, 0, 8, 0).vals[0]).toBe(0)
    // 0 is a digit like any other.
    expect(putDigit(sum(), 3, 0, 0).vals[3]).toBe(1)
    expect(putDigit(g, 1, 5, 0)).toMatchObject({ vals: g.vals, say: ['O came with the puzzle.'] })
    expect(putDigit(g, 0, null, 0).vals[0]).toBe(0)
  })
  it('keeps notes, and drops a digit from them once it’s used', () => {
    let g = noteDigit(noteDigit(sum(), 0, 8, 0), 0, 6, 0)
    g = putDigit(g, 2, 6, 0)
    expect(g.notes[0]).toBe(1 << 8)
    expect(undo(g).notes[0]).toBe((1 << 8) | (1 << 6))
    expect(noteDigit(g, 2, 1, 0).say[0]).toBe('N has a digit already. Clear it to make notes.')
  })
  it('checks without saying where, names what anyone could see, and is done when it’s right', () => {
    expect(check(sum(), 0).say).toEqual(['Nothing to check yet.'])
    expect(check(putDigit(sum(), 0, 8, 0), 0).say).toEqual(['Everything so far fits.'])
    expect(check(putDigit(sum(), 0, 7, 0), 0).say).toEqual(['Something’s off: a digit doesn’t work out.'])
    expect(check(putDigit(sum(), 0, 1, 0), 0).say).toEqual(['Two letters have the same digit, and each needs one of its own.'])
    expect(check(putDigit(sum(), 0, 0, 0), 0).say).toEqual(['A number starts with 0, and none can.'])
    const right = [8, 1, 6, 2].reduce((g, d, l) => (l === 1 ? g : putDigit(g, l, d, 0)), sum())
    expect(isDone(right)).toBe(true)
    expect(putDigit(undo(right), 3, 4, 0).say[0]).toMatch(/^That’s every letter, but not quite there\. Something’s off/)
    expect(hint(putDigit(sum(), 0, 7, 0))!.say[0]).toMatch(/^A digit in TO doesn’t fit\. Put that right first/)
    expect(nameOf({ ...S, n: 4 })).toBe('Cryptarithms, 4-letter words, gentle')
    expect(answerText({ ...S })).toBe('81 + 81 = 162')
  })
})

describe('the same sum again', () => {
  it('is known by its digits, whatever its letters, and by its words', () => {
    const at = (words: [string, string, string], letters: string, digits: number[]): SumPuzzle => ({ ...S, words, letters, givens: digits.map(() => 0), solution: digits.map((d) => d + 1) })
    const pin = at(['PIN', 'SUN', 'SING'], 'PINSUG', [9, 0, 7, 1, 6, 4]), son = at(['SON', 'PIN', 'POND'], 'SONPID', [9, 0, 7, 1, 6, 4])
    expect(isAgain(son, traceOf(pin))).toBe(true)
    expect(isAgain(at(['SUN', 'PIN', 'SING'], 'SUNPIG', [2, 5, 6, 8, 3, 9]), traceOf(pin))).toBe(true)
    expect(isAgain(S, traceOf(pin))).toBe(false)
    expect(isAgain(S, '')).toBe(false)
    expect(isAgain(G, traceOf(G))).toBe(false)
  })
})

describe('kept like the others', () => {
  const shelf = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) }, removeItem: (k: string) => { m.delete(k) }, m } }
  it('comes back with its marks, ticks and undo, in the shape the others have', () => {
    const s = shelf(), g = { ...tick(mark(grid(), ADA_RABBIT, YES, true, 10), 2, 20), seed: 7 }
    savePlay(s, g, 'grids')
    expect([...s.m.keys()]).toEqual([saveKey('grids')])
    expect(Object.keys((JSON.parse(s.m.get('puzzle.grids')!) as { g: object }).g).sort()).toEqual(['at', 'helped', 'look', 'ms', 'notes', 'p', 'past', 'say', 'seed', 'vals'])
    const back = loadPlay(s, 'grids', 99) as GridPlay
    expect(back).toEqual({ ...g, at: 99 })
    expect(isTicked(back, 2)).toBe(true)
    expect(undo(undo(back)).vals.every((v) => v === 0)).toBe(true)
    savePlay(s, putDigit(sum(), 0, 8, 0), 'sums')
    expect(loadPlay(s, 'sums')!.vals).toEqual([9, 2, 0, 0])
    s.m.set('puzzle.sums', s.m.get('puzzle.grids')!)
    expect(loadPlay(s, 'sums')).toBeNull()
  })
  it('stays small enough to keep, with the largest board and all of its undo', () => {
    let g: GridPlay = newPlay(run(makingGrid(44, 4, rng('large'))), 0)
    for (let k = 0; k < 60; k++) g = tap(g, k % 96, true, k)
    expect(g.past.length).toBe(60)
    expect(JSON.stringify(g).length).toBeLessThan(40_000)
    for (let k = 60; k < 260; k++) g = tap(g, k % 96, true, k)
    expect(g.past.length).toBe(200)
    expect(JSON.stringify(g).length).toBeLessThan(100_000)
  })
  it('undoes 200 moves, all of a 4 by 4 done by hand, and then says that’s as far as it goes', () => {
    const p = run(makingGrid(44, 1, rng('by hand')))
    let g: GridPlay = newPlay(p, 0), n = 0
    // A tap for every no, then two for every yes, until it's done.
    for (const [i, v] of [...p.solution.entries()].sort((a, b) => a[1] - b[1])) for (let t = 0; t < v && !isDone(g); t++) { g = tap(g, i, false, 0); n++ }
    expect(n).toBeGreaterThan(80)
    expect(n).toBeLessThan(200)
    const back = (x: GridPlay) => { while (x.past.length) x = undo(x); return undo(x) }
    expect(back(g).vals.every((v) => !v)).toBe(true)
    expect(back(g).say).toEqual(['Nothing to undo yet.'])
    g = newPlay(p, 0)
    for (let k = 0; k < 220; k++) g = tap(g, k % 96, false, 0)
    expect(back(g).vals.some(Boolean)).toBe(true)
    expect(back(g).say).toEqual(['That’s as far back as Undo goes.'])
  })
  it('opens one half done from before the settings changed, with the words it had', () => {
    // As it was kept then: a ramp to pick out, home at 8:00, and 60 moves at most.
    const was = { ...G, lists: [{ of: 0, items: [0, 1, 2] }, { of: 1, items: [4, 0, 1] }], ordered: false, clues: [{ k: 'is', a: [0, 0], b: [2, 0], turn: 0 }, { k: 'neither', a: [0, 1], b: [2, 0], c: [2, 1], turn: 0 }] } as unknown as GridPuzzle
    const stars = { ...G, setting: 'stars', lists: [{ of: 0, items: [0, 1, 2] }, { of: 2, items: [0, 1, 2] }], clues: [{ k: 'is', a: [0, 0], b: [2, 0], turn: 0 }] } as unknown as GridPuzzle
    for (const [p, says] of [[was, 'Ada picked out the ramp.'], [stars, 'Ada went home at 8:00.']] as const) {
      const s = shelf()
      s.setItem(saveKey('grids'), JSON.stringify({ v: 1, g: { p, vals: p.solution.map((_, i) => (i === ADA_RABBIT ? YES : 0)), notes: p.solution.map(() => 0), past: [{ vals: p.solution.map(() => 0), notes: p.solution.map(() => 0) }], say: [], look: [], helped: false, ms: 5, at: 1, seed: 3 } }))
      const g = loadPlay(s, 'grids', 9) as GridPlay
      expect(canRead(g.p)).toBe(true)
      expect(g.vals[ADA_RABBIT]).toBe(YES)
      expect(sayClue(g.p, g.p.clues[0])).toBe(says)
      expect(undo(g).vals.every((v) => !v)).toBe(true)
    }
  })
  it('is made the same in slices as straight through', async () => {
    let t = 0
    expect(await inSlices(makingGrid(44, 3, rng('slices')), () => (t += 3))).toEqual(run(makingGrid(44, 3, rng('slices'))))
  })
})
