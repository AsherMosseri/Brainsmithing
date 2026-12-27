import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { isClued, PUZZLES } from '../../games/catalog.ts'
import { makeNow } from '../../games/logic/index.ts'
import { answerOf, newPlay, note, put } from '../../games/logic/play.ts'
import { spokenClues, type SquarePuzzle } from '../../games/logic/squares.ts'
import { NonogramBoard, People, SquareBoard } from './boards.tsx'
import { step } from './keys.ts'

const nothing = () => undefined
/** Each control's name, and the words that can be seen in it. */
function named(html: string): { name: string; seen: string[] }[] {
  return [...html.matchAll(/<(div|button)\b([^>]*(?:role="gridcell"|type="button")[^>]*)>(.*?)<\/\1>/gs)].map(([, , attrs, inside]) => ({
    name: /aria-label="([^"]*)"/.exec(attrs)?.[1] ?? '', seen: inside.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean),
  }))
}

describe('the boards', () => {
  for (const { id, sizes } of PUZZLES) for (const { size } of sizes) {
    // The two with a file of their own have their boards tested beside it: clued.test.tsx.
    if (isClued(id)) continue
    it(`${id} ${size}: every control says where it is and whatever can be seen in it`, () => {
      const p = makeNow({ id, size, grade: 1 }, rng(`board:${id}:${size}`)), want = answerOf(p)
      let g = newPlay(p, 0)
      const open = g.vals.flatMap((v, i) => (v ? [] : [i]))
      g = put(g, open[0], want[open[0]], 0)
      if (id !== 'knights' && id !== 'nonogram') g = note(note(g, open[1], 1, 0), open[1], 3, 0)
      const html = renderToStaticMarkup(id === 'nonogram' ? <NonogramBoard g={g} at={0} onAt={nothing} onPaint={nothing} /> : id === 'knights' ? <People g={g} onPut={nothing} /> : <SquareBoard g={g} at={0} onAt={nothing} />)
      const all = named(html)
      expect(all.length).toBe(id === 'knights' ? size * 2 : size * size)
      for (const { name, seen } of all) for (const word of seen) expect(name).toContain(word)
      if (id === 'knights') return
      // One square is in the tab order; the arrow keys reach the rest.
      expect([...html.matchAll(/role="gridcell"[^>]*tabindex="0"/gi)].length).toBe(1)
      expect(new Set(all.map((x) => x.name.split(',').slice(0, 2).join())).size).toBe(size * size)
    })
  }
  it('says the clues that sit outside the squares, and the signs from each side', () => {
    const p = makeNow({ id: 'skyscrapers', size: 4, grade: 1 }, rng('sky')) as SquarePuzzle
    const all = Object.values(p.edges!).flat().filter((x) => x)
    expect(spokenClues(p).length).toBe(all.length)
    expect(spokenClues(p)[0]).toMatch(/^(column|row) \d, \d from the (top|bottom|left|right)$/)
    const f: SquarePuzzle = { kind: 'futoshiki', n: 2, grade: 1, givens: [0, 0, 0, 0], solution: [1, 2, 2, 1], signs: [[0, 1], [3, 1]] }
    const names = named(renderToStaticMarkup(<SquareBoard g={newPlay(f, 0)} at={0} onAt={nothing} />)).map((x) => x.name)
    expect(names).toEqual([
      'Row 1, column 1, empty, smaller than the one to the right', 'Row 1, column 2, empty, bigger than the one to the left, bigger than the one below',
      'Row 2, column 1, empty', 'Row 2, column 2, empty, smaller than the one above',
    ])
  })
  it('moves by arrow and stops at the edge', () => {
    expect(step('ArrowRight', 0, 3, 9)).toBe(1)
    expect(step('ArrowRight', 2, 3, 9)).toBe(2)
    expect(step('ArrowUp', 1, 3, 9)).toBe(1)
    expect(step('ArrowDown', 7, 3, 8)).toBe(7)
    expect(step('ArrowDown', 4, 3, 9)).toBe(7)
    expect(step('a', 4, 3, 9)).toBeNull()
  })
})
