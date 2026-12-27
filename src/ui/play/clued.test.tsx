import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { empty } from '../../engine/fold.ts'
import { rng } from '../../engine/rng.ts'
import { puzzleById } from '../../games/catalog.ts'
import { hint, mark, noteDigit, putDigit, tick, type GridPlay, type SumPlay } from '../../games/logic/clued.ts'
import { run } from '../../games/logic/count.ts'
import { blocksOf, listsIn, peopleIn } from '../../games/logic/grids/clue.ts'
import { makingGrid } from '../../games/logic/grids/make.ts'
import { YES } from '../../games/logic/grids/reason.ts'
import { makingSum } from '../../games/logic/letters/make.ts'
import type { SumPuzzle } from '../../games/logic/letters/sum.ts'
import { newPlay, withHint } from '../../games/logic/play.ts'
import type { Booted } from '../../app/boot.ts'
import { Ctx } from '../ctx.tsx'
import { another } from './another.ts'
import { KITS } from './Clued.tsx'
import { GridPlaying } from './GridBoard.tsx'
import { layOut, stepSum } from './places.ts'
import { PuzzleScreen } from './Puzzle.tsx'
import { SumPlaying } from './SumBoard.tsx'

vi.mock('react', async (load) => ({ ...await load<typeof import('react')>(), useSyncExternalStore: <T,>(_: unknown, read: () => T) => read() }))
vi.stubGlobal('window', { matchMedia: () => ({ matches: false }), scrollTo: () => undefined }); vi.stubGlobal('matchMedia', () => ({ matches: false }))

const nothing = () => undefined
const draw = (what: React.ReactNode) => renderToStaticMarkup(<Ctx.Provider value={{ booted: { store: { derived: empty(), writer: 'waaaaa', pieces: null, subscribe: () => nothing } } as unknown as Booted, router: { current: () => 'games', go: nothing, subscribe: () => nothing, stop: nothing }, wantNewRef: { current: false }, updateReady: null }}>{what}</Ctx.Provider>)
const plain = (html: string) => html.replace(/<svg.*?<\/svg>/gs, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ').trim()
/** Each square's name, and the words that can be seen in it. */
const squares = (html: string) => [...html.matchAll(/<div\b([^>]*role="gridcell"[^>]*)>(.*?)<\/div>/gs)].map(([, attrs, inside]) => ({ name: /aria-label="([^"]*)"/.exec(attrs)![1], attrs, seen: plain(inside).split(' ').filter(Boolean) }))

describe('a grid’s board', () => {
  for (const { size } of puzzleById.get('grids')!.sizes) {
    it(`${size}: a block for each two lists, and every square says whose it is, what it’s for and what’s in it`, () => {
      const p = run(makingGrid(size, 3, rng(`board:${size}`))), n = peopleIn(size), blocks = blocksOf(listsIn(size)).length
      let g: GridPlay = mark(newPlay(p, 0), p.solution.indexOf(YES), YES, true, 0)
      g = tick(g, 0, 0)
      const html = draw(<GridPlaying g={g} title="Logic grids" onChange={nothing} onStop={nothing} />), all = squares(html)
      expect(all.length).toBe(blocks * n * n)
      expect(new Set(all.map((x) => x.name)).size).toBe(all.length)
      for (const x of all) expect(x.name).toMatch(/^[^,]+, [^,]+, (empty|no|yes)$/)
      expect(all.filter((x) => x.name.endsWith(', yes')).length).toBe(1)
      expect(all.filter((x) => x.name.endsWith(', no')).length).toBe(2 * (n - 1))
      // Each block is a grid with a name of its own that Tab reaches once; the arrow keys reach the rest.
      expect((html.match(/role="grid"/g) ?? []).length).toBe(blocks)
      expect(all.filter((x) => /tabindex="0"/i.test(x.attrs)).length).toBe(blocks)
      expect(new Set([...html.matchAll(/role="grid" aria-label="([^"]*)"/g)].map((m) => m[1])).size).toBe(blocks)
      expect((html.match(/class="lg-block on"/g) ?? []).length).toBe(1)
      expect((html.match(/role="row"/g) ?? []).length).toBe(blocks * (n + 1))
      expect((html.match(/role="columnheader"/g) ?? []).length).toBe(blocks * n)
      // The clues are buttons, one of them ticked off, and there's somewhere to pick a block.
      const clues = /<ol class="lg-clues".*?<\/ol>/s.exec(html)![0]
      expect((clues.match(/<button/g) ?? []).length).toBe(p.clues.length)
      expect((clues.match(/aria-pressed="true"/g) ?? []).length).toBe(1)
      expect((/<div class="lg-pick".*?<\/div>/s.exec(html)![0].match(/<button/g) ?? []).length).toBe(blocks)
      expect(html).toMatch(/aria-pressed="false"[^>]*>Fill in noes</)
      expect(plain(html)).not.toMatch(/undefined|null|\bscore|streak|points? earned|clock/i)
    })
  }
  it('points at a hint’s squares and its clue', () => {
    const p = run(makingGrid(43, 2, rng('hinted'))), g: GridPlay = newPlay(p, 0), h = hint(g)!
    const html = draw(<GridPlaying g={withHint(g, h, 0)} title="Logic grids" onChange={nothing} onStop={nothing} />)
    expect((html.match(/class="lg-cell[^"]* look"/g) ?? []).length).toBe(h.look.filter((i) => i < p.solution.length).length)
    expect((html.match(/<li class="look"/g) ?? []).length).toBe(h.look.filter((i) => i >= p.solution.length).length)
    expect(html).toMatch(/<div class="pl-say" role="status">/)
  })
})

describe('a cryptarithm’s board', () => {
  for (const { size } of puzzleById.get('sums')!.sizes) {
    it(`${size}: every letter says its place, its word and what it holds`, () => {
      const p = run(makingSum(size, 1, rng(`board:${size}`)))
      let g: SumPlay = newPlay(p, 0)
      const [a, b] = g.vals.flatMap((v, l) => (v ? [] : [l]))
      g = noteDigit(noteDigit(putDigit(g, a, p.solution[a] - 1, 0), b, 0, 0), b, 9, 0)
      const html = draw(<SumPlaying g={g} title="Cryptarithms" onChange={nothing} onStop={nothing} />), all = squares(html)
      expect(all.length).toBe(p.words.join('').length)
      expect(new Set(all.map((x) => x.name.split(',').slice(0, 2).join())).size).toBe(all.length)
      for (const { name, seen } of all) for (const word of seen) expect(name.split(/,? /), name).toContain(word)
      expect(all.filter((x) => /tabindex="0"/i.test(x.attrs)).length).toBe(1)
      expect(html).toContain(`aria-label="${p.words[0]} + ${p.words[1]} = ${p.words[2]}"`)
      expect(all.some((x) => x.name.endsWith(', given'))).toBe(true)
      expect(all.some((x) => /^[A-Z] 0 9, .+, only notes$/.test(x.name))).toBe(true)
      // Ten digits and Clear; one that's used says so.
      const pad = /<div class="pl-pad sm-pad".*?<\/div>/s.exec(html)![0]
      expect((pad.match(/<button/g) ?? []).length).toBe(11)
      expect(pad).toContain(`aria-label="${p.solution[a] - 1}, used"`)
      expect((html.match(/>\+</g) ?? []).length).toBe(1)
    })
  }
  it('moves by arrow over the letters, past empty places, and stops at the edge', () => {
    //   T O
    //   T O
    // O N E
    const g = { p: { words: ['TO', 'TO', 'ONE'], letters: 'TONE' } } as unknown as SumPlay, at = layOut(g)
    expect(at).toEqual([null, 0, 1, null, 0, 1, 1, 2, 3])
    const go = (from: number, ...keys: string[]) => keys.reduce((x, k) => stepSum(k, x, at)!, from)
    expect(go(1, 'ArrowRight')).toBe(2)
    expect(go(1, 'ArrowLeft')).toBe(1)
    expect(go(2, 'ArrowRight')).toBe(2)
    expect(go(1, 'ArrowDown', 'ArrowDown', 'ArrowLeft')).toBe(6)
    expect(go(6, 'ArrowUp')).toBe(4)
    expect(go(1, 'ArrowUp')).toBe(1)
    expect(go(8, 'ArrowDown')).toBe(8)
    expect(stepSum('5', 1, at)).toBeNull()
  })
})

describe('another one', () => {
  const shelf = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v) }, m } }
  const digits = (p: SumPuzzle) => p.words.map((w) => [...w].map((x) => p.solution[p.letters.indexOf(x)] - 1).join('')).join()
  it('is never the same sum again, even from the same seed, and its seed is the one it came from', async () => {
    const store = shelf(), kit = KITS.sums, one = await another(kit, 'sums', 3, 3, () => 5, store)
    expect([...store.m.keys()]).toEqual(['puzzle.last.sums'])
    const two = await another(kit, 'sums', 3, 3, (k) => 5 + k, store)
    expect(digits(two.p as SumPuzzle)).not.toBe(digits(one.p as SumPuzzle))
    expect(two.seed).not.toBe(5)
    expect(await kit.make(3, 3, rng(two.seed))).toEqual(two.p)
    // Only the last one is kept.
    expect([...store.m.keys()]).toEqual(['puzzle.last.sums'])
    let last = digits(two.p as SumPuzzle)
    for (let i = 0; i < 150; i++) { const now = digits((await another(kit, 'sums', 3, 3, (k) => i * 100 + k, store)).p as SumPuzzle); expect(now).not.toBe(last); last = now }
  })
  it('is made as before for a grid, and where nothing can be kept', async () => {
    const store = shelf()
    expect((await another(KITS.grids, 'grids', 33, 1, () => 5, store)).seed).toBe(5)
    expect(store.m.size).toBe(0)
    const shut = { getItem: () => { throw new Error('no') }, setItem: () => { throw new Error('no') } }
    expect((await another(KITS.sums, 'sums', 3, 1, () => 5, shut)).seed).toBe(5)
  })
})

describe('before it starts', () => {
  for (const id of ['grids', 'sums'] as const) {
    it(`${id}: three short lines and a small example, sizes, grades, and nothing kept yet`, () => {
      const html = draw(<PuzzleScreen id={id} kit={KITS[id]} onList={nothing} />), rules = [...html.matchAll(/<li>(.*?)<\/li>/g)].map((m) => m[1])
      expect(rules.length).toBe(3)
      for (const r of rules) expect(r.split(' ').length, r).toBeLessThanOrEqual(14)
      const info = puzzleById.get(id)!
      expect((html.match(/role="radio"/g) ?? []).length).toBe(info.sizes.length + info.sizes[0].grades.length)
      for (const s of info.sizes) expect(html).toContain(`>${s.label}</button>`)
      expect(html).toContain('there’s no clock')
      expect(html).not.toContain('Carry on')
      // Its name can break, with a hyphen, where large text leaves no room for it.
      expect(html).toMatch(/<h1[^>]*class="page-title pl-name"/)
    })
  }
})
