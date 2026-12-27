import { describe, expect, it } from 'vitest'
import { rng } from '../../../engine/rng.ts'
import { puzzleById } from '../../catalog.ts'
import { hint, isDone, mark, type GridPlay } from '../clued.ts'
import { run } from '../count.ts'
import type { Grade } from '../grid.ts'
import { allWorlds, answers, boardOf, cellOf, cellsIn, familyOf, isTrue, listsIn, peopleIn, refsOf, type Clue, type GridPuzzle, type Ref } from '../grids/clue.ts'
import { makingGrid, nearly } from '../grids/make.ts'
import { besides, nextStep, solveGrid, withNoes, YES } from '../grids/reason.ts'
import { fact, sayClue, sayIntro, settingOf } from '../grids/say.ts'
import { NAMES, SETTINGS } from '../grids/settings.ts'
import { newPlay, withHint } from '../play.ts'

/** One sentence that reads as English: no "a apple", no word or name twice in a row, no name said twice. */
function reads(s: string, people: readonly string[], where: string) {
  expect(s, where).toMatch(/^[A-Z][^.!?]*\.$/)
  expect(s, where).not.toMatch(/\s{2}|\ba [aeiou]|\ban [^aeiou]|\b(\w+) \1\b|undefined|null|\bnot\b.*\bnot\b|'/i)
  for (const n of people) expect(s.split(new RegExp(`\\b${n}\\b`)).length, `${where}: ${s}`).toBeLessThan(3)
  // Long enough to be exact, short enough to read once.
  expect(s.split(' ').length, `${where}: ${s}`).toBeLessThan(24)
}

/** What a grid has to show: one answer, no clue to spare, its grade and no other, and no step that rules out the truth. */
function prove(p: GridPuzzle, size: number, grade: Grade, name: string) {
  const { clues } = p, n = peopleIn(size)
  expect([p.kind, p.n, p.grade], name).toEqual(['grids', size, grade])
  const all = answers(size, clues, 3)
  expect(all.length, `${name}: one answer`).toBe(1)
  expect(boardOf(size, all[0]), name).toEqual(p.solution)
  for (const c of clues) expect(answers(size, clues.filter((x) => x !== c)).length, `${name}: “${sayClue(p, c)}” is needed`).toBe(2)
  // Both halves of a double no are needed, and no clue settles an either/or outright.
  for (const c of clues) if (c.k === 'neither') for (const b of [c.b, c.c]) expect(answers(size, [...clues.filter((x) => x !== c), { k: 'not', a: c.a, b, turn: 0 }]).length, `${name}: “${sayClue(p, c)}”`).toBe(2)
  for (const c of clues) if (c.k === 'or' || c.k === 'one') for (const b of [c.b, c.c]) for (const d of clues) if (d.k === 'is' || d.k === 'not') expect([[d.a, d.b].map(String).sort().join()], `${name}: “${sayClue(p, c)}” and “${sayClue(p, d)}”`).not.toEqual([[c.a, b].map(String).sort().join()])
  // Two either/ors never come to one plain yes between them, which would be one clue said in two.
  const either = clues.filter((c) => c.k === 'or' || c.k === 'one')
  for (const [i, c] of either.entries()) for (const d of either.slice(i + 1)) {
    const both = answers(size, [c, d], Infinity), yes = p.solution.flatMap((v, cell) => (v === YES ? [refsOf(size, cell)] : []))
    const plain = yes.find(([a, b]) => (c.k === 'one' && d.k === 'one' ? String(c.a) === String(d.a) : both.length === allWorlds(size).length / n) && both.every((w) => w[a[0]][a[1]] === w[b[0]][b[1]]))
    expect(plain, `${name}: “${sayClue(p, c)}” and “${sayClue(p, d)}”`).toBeUndefined()
  }
  // Few of the long ones, and the largest board isn't nearly all noes.
  const many = (...ks: Clue['k'][]) => clues.filter((c) => ks.includes(c.k)).length
  expect(many('apart'), name).toBeLessThanOrEqual(2)
  expect(many('pair'), name).toBeLessThanOrEqual(2)
  if (size === 44) expect(many('is', 'or', 'one', 'more', 'pair'), name).toBeGreaterThanOrEqual(3)
  const got = solveGrid(p)
  expect(got?.marks, name).toEqual(p.solution)
  expect(got!.grade, `${name}: its grade`).toBe(grade)
  if (grade > 1) expect(solveGrid(p, (grade - 1) as Grade), `${name}: needs its grade`).toBeNull()
  // The hardest kind of clue on it is its grade's own, or the reasoning between clues is.
  expect(Math.max(...clues.map(familyOf)), name).toBeLessThanOrEqual(grade)
  let marks = p.solution.map(() => 0)
  while (marks.includes(0)) {
    marks = withNoes(size, marks)
    const s = nextStep(p, marks)
    if (!s) break
    expect(s.set.length, name).toBeGreaterThan(0)
    for (const [c, m] of s.set) { expect(m, `${name}: ${s.why().join(' ')}`).toBe(p.solution[c]); marks[c] = m }
    for (const line of s.why()) for (const one of line.replace(/^Clue \d+( says it outright)?: /, '').split(/(?<=\.) /)) reads(one, [], name)
  }
  // In words.
  const said = clues.map((c) => sayClue(p, c))
  for (const s of said) reads(s, p.people, name)
  expect(new Set(said).size, `${name}: no clue twice`).toBe(said.length)
  for (const [i, a] of said.entries()) for (const b of said.slice(i + 1)) expect(nearly(a, b), `${name}: “${a}” and “${b}”`).toBe(false)
  // Nothing that's only kept for older ones.
  for (const l of p.lists) for (const i of l.items) expect([...settingOf(p).things, settingOf(p).order][l.of].old ?? [], name).not.toContain(i)
  expect(sayIntro(p), name).toMatch(/^(At|On) an? [a-z- ]+, (three|four) people each .+\.$/)
  expect(new Set(p.people.map((x) => x[0])).size, name).toBe(n)
  for (const l of p.lists) expect(new Set(l.items).size, name).toBe(n)
  expect(clues.length, name).toBeLessThanOrEqual(size === 33 ? 6 : size === 43 ? 8 : 10)
}

const FRESH = 60
for (const { size, grades } of puzzleById.get('grids')!.sizes) for (const grade of grades) {
  it(`grids ${size}, grade ${grade}`, { timeout: 120_000 }, () => {
    const r = rng(`grids:${size}:${grade}`), settings = new Set<string>(), kinds = new Set<string>()
    for (let k = 0; k < FRESH; k++) {
      const p = run(makingGrid(size, grade, r)), name = `grids ${size}, grade ${grade}, ${k}`
      prove(p, size, grade, name)
      settings.add(p.setting)
      for (const c of p.clues) kinds.add(c.k)
      if (k >= 6) continue
      // The hints alone finish it, one step at a time.
      let g: GridPlay = newPlay(p, 0)
      for (let t = 0; !isDone(g); t++) {
        if (t > 100) throw new Error(`${name}: hints go round in circles`)
        const h = hint(g)!
        for (const line of h.say) expect(line, name).toMatch(/^[A-Z].*\.$/)
        g = withHint(g, h, 0)
        for (const i of h.look) if (i < g.vals.length) g = mark(g, i, p.solution[i], false, 0)
      }
      expect(g.helped).toBe(true)
    }
    expect(settings.size, 'many settings').toBeGreaterThan(10)
    // Of its own kinds and the plainer ones, all that these can have.
    expect(kinds.size).toBeGreaterThanOrEqual([4, 5, 5, 5][grade - 1])
  })
}

describe('two clues that differ by one word', () => {
  it('are found, however whoever is said', () => {
    expect(nearly('Nadia, whoever picked out the bell, and whoever adopted the rabbit are three different people.', 'Nadia, whoever picked out the bell, and whoever adopted the hamster are three different people.')).toBe(true)
    expect(nearly('The person who had the red table didn’t sell out at 1:00.', 'Whoever had the blue table didn’t sell out at 1:00.')).toBe(true)
    expect(nearly('Bao went second.', 'Bao went sometime second.')).toBe(true)
    expect(nearly('Bao didn’t go second.', 'Bao didn’t go second.')).toBe(true)
    expect(nearly('Bao didn’t go second.', 'Kofi didn’t go third.')).toBe(false)
    expect(nearly('Bao went right after Kofi.', 'Kofi went right after Bao.')).toBe(false)
  })
})

describe('the full solver', () => {
  it('counts every answer there is', () => {
    expect([33, 43, 44].map((size) => answers(size, [], 1e9).length)).toEqual([36, 576, 13_824])
  })
  it('agrees with what each kind of clue says, read plainly off the board', () => {
    const r = rng('plainly'), size = 44, any = answers(size, [], 1e9)
    for (let k = 0; k < 400; k++) {
      const w = r.pick(any), board = boardOf(size, w), on = r.shuffle([0, 1, 2, 3]), ref = (l: number): Ref => [l, r.int(0, 3)]
      const goes = (x: Ref, y: Ref) => (x[0] === y[0] ? x[1] === y[1] : board[cellOf(size, x, y)] === YES)
      const a = ref(on[0]), b = ref(on[1]), c = ref(on[2]), [i, j] = r.shuffle([0, 1, 2, 3]), x: Ref = [on[1], i], y: Ref = [on[1], j]
      const at = (z: Ref) => [0, 1, 2, 3].find((t) => goes(z, [3, t]))!
      const truths: [Clue, boolean][] = [
        [{ k: 'is', a, b, turn: 0 }, goes(a, b)], [{ k: 'not', a, b, turn: 0 }, !goes(a, b)], [{ k: 'neither', a, b: x, c: y, turn: 0 }, !goes(a, x) && !goes(a, y)],
        [{ k: 'apart', a, b, c, turn: 0 }, !goes(a, b) && !goes(b, c) && !goes(a, c)], [{ k: 'or', a, b: x, c: y, turn: 0 }, goes(a, x) || goes(a, y)],
        [{ k: 'one', a, b, c, turn: 0 }, goes(a, b) ? !goes(a, c) : goes(a, c)], [{ k: 'pair', a, b: c, x, y, turn: 0 }, (goes(a, x) && goes(c, y)) || (goes(a, y) && goes(c, x))],
        ...(a[0] !== 3 && b[0] !== 3 ? [[{ k: 'more', a, b, next: false, turn: 0 }, at(a) > at(b)], [{ k: 'more', a, b, next: true, turn: 0 }, at(a) === at(b) + 1]] as [Clue, boolean][] : []),
      ]
      for (const [clue, want] of truths) expect(isTrue(clue, w), JSON.stringify([clue, w])).toBe(want)
    }
  })
  it('knows where each square is', () => {
    for (const size of [33, 43, 44]) for (let i = 0; i < cellsIn(size); i++) {
      const [a, b] = refsOf(size, i)
      expect(cellOf(size, a, b)).toBe(i)
      expect(cellOf(size, b, a)).toBe(i)
      expect(besides(size, i).length).toBe(2 * (peopleIn(size) - 1))
      expect(Math.max(a[0], b[0])).toBeLessThan(listsIn(size))
    }
  })
})

describe('the settings', () => {
  it('are many, and each has lists long enough, with names short enough for a phone', () => {
    expect(SETTINGS.length).toBeGreaterThanOrEqual(12)
    expect(new Set(SETTINGS.map((s) => s.id)).size).toBe(SETTINGS.length)
    for (const s of SETTINGS) for (const l of [...s.things, s.order]) {
      expect(l.items.length, `${s.id}, ${l.title}`).toBeGreaterThanOrEqual(l === s.order && s.order.first ? 4 : 5)
      for (const x of l.items) expect(x.label.length, `${s.id}: ${x.label}`).toBeLessThanOrEqual(7)
      expect(new Set(l.items.map((x) => x.label)).size).toBe(l.items.length)
      expect(l.title.length, l.title).toBeLessThanOrEqual(7)
    }
    // Nothing is on two lists of one setting, so a word is only ever one thing.
    for (const s of SETTINGS) { const all = [...s.things, s.order].flatMap((l) => l.items.map((x) => x.label)); expect(new Set(all).size, s.id).toBe(all.length) }
  })
  it('say every thing, done and not done, in good English', () => {
    for (const s of SETTINGS) for (const [of, l] of [...s.things, s.order].entries()) for (const [i, x] of l.items.entries()) {
      const p = { setting: s.id, people: ['Ada', 'Bo', 'Cleo'], lists: [{ of, items: [i, (i + 1) % l.items.length, (i + 2) % l.items.length] }], ordered: false }
      expect(settingOf(p)).toBe(s)
      expect(fact(p, [0, 0], [1, 0], true)).toBe(`Ada ${l.did} ${x.say}.`)
      expect(fact(p, [1, 0], [0, 1], false)).toBe(`Bo ${l.didnt} ${x.say}.`)
      for (const yes of [true, false]) reads(fact(p, [0, 0], [1, 0], yes), p.people, s.id)
    }
  })
  it('keep what an older grid half done was made with, in its place', () => {
    const at = (id: string, of: number) => { const s = SETTINGS.find((x) => x.id === id)!, l = [...s.things, s.order][of]; return l.items.map((x, i) => (l.old?.includes(i) ? `(${x.label})` : x.label)).join(' ') }
    expect(at('shelter', 1)).toBe('ball rope bell tunnel (ramp) wheel')
    expect(at('stars', 2)).toBe('(8:00) 9:00 10:00 11:00 12:00')
    // Enough is left for a new one of four people.
    for (const s of SETTINGS) for (const l of [...s.things, s.order]) expect(l.items.length - (l.old?.length ?? 0), `${s.id}, ${l.title}`).toBeGreaterThanOrEqual(4)
  })
  it('have names from many places, all different, short, and none that’s also a word on a list', () => {
    expect(new Set(NAMES).size).toBe(NAMES.length)
    const words = new Set(SETTINGS.flatMap((s) => [...s.things, s.order].flatMap((l) => l.items.flatMap((x) => x.say.toLowerCase().split(' ')))))
    for (const n of NAMES) { expect(n.length, n).toBeLessThanOrEqual(7); expect(words.has(n.toLowerCase()), n).toBe(false) }
  })
})
