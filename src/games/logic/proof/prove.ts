// What every puzzle has to show, whatever its kind: one answer, by two solvers
// that share nothing; the grade it says, no more and no less; steps and hints
// that never rule out the truth. Run from the files beside this one, a few
// kinds each, so they go side by side. Test code only.

import { expect, it } from 'vitest'
import { rng } from '../../../engine/rng.ts'
import { puzzleById, type PuzzleId } from '../../catalog.ts'
import { run } from '../count.ts'
import { bit, finished, nextStep, solve, stateOf, take } from '../grid.ts'
import { attempt, makeNow, seedName, seedsFor, twist, type Making, type Puzzle } from '../index.ts'
import { solveKnights, waysToFit } from '../knights.ts'
import { countingPictures, FULL, linesOf, runsOf, solveLines } from '../nonogram.ts'
import { answerOf, hint, isDone, newPlay, put, withHint } from '../play.ts'
import { fitsOf, isUnique, rulesOf, type SquarePuzzle } from '../squares.ts'

function proveSquares(p: SquarePuzzle, name: string) {
  expect(isUnique(p), `${name}: one answer, by counting`).toBe(true)
  const rules = rulesOf(p), got = solve(rules, p.givens)
  expect(got?.vals, name).toEqual(p.solution)
  expect(got!.grade, `${name}: its grade`).toBe(p.grade)
  // The steps under its grade really aren't enough.
  if (p.grade > 1) expect(solve(rules, p.givens, (p.grade - 1) as 1), name).toBeNull()
  const fits = fitsOf(p)
  p.solution.forEach((v, i) => expect(fits(p.solution, i, v), `${name}: square ${i}`).toBe(true))
  // No step rules out the answer.
  const st = stateOf(rules.topo, p.givens)
  while (!finished(st)) {
    const s = nextStep(rules, st)!
    if (s.place) expect(s.place.v, `${name}: ${s.why()}`).toBe(p.solution[s.place.cell])
    for (const [c, m] of s.off ?? []) expect(m & bit(p.solution[c]), `${name}: ${s.why()}`).toBe(0)
    take(rules.topo, st, s)
  }
}

export function prove(p: Puzzle, m: Making, name: string) {
  expect([p.kind, p.n, p.grade], name).toEqual([m.id, m.size, m.grade])
  if (p.kind === 'nonogram') {
    expect(run(countingPictures(p)), `${name}: one picture`).toBe(1)
    expect(linesOf(p).map((l) => runsOf(l.cells.map((i) => p.solution[i]))), name).toEqual([...p.rows, ...p.cols])
    expect(solveLines(p), name).toEqual({ marks: p.solution, grade: p.grade })
    if (p.grade > 1) expect(solveLines(p, 1), name).toBeNull()
  } else if (p.kind === 'knights') {
    expect(waysToFit(p.claims), `${name}: one way`).toEqual([p.solution])
    expect(solveKnights(p), name).toEqual({ known: p.solution, grade: p.grade })
    if (p.grade > 1) expect(solveKnights(p, (p.grade - 1) as 1), name).toBeNull()
  } else proveSquares(p, name)
}

/** Following the hints alone finishes the puzzle, and each says why in plain words. */
export function followHints(p: Puzzle, name: string) {
  let g = newPlay(p, 0)
  const want = answerOf(p)
  for (let k = 0; !isDone(g); k++) {
    if (k > 100) throw new Error(`${name}: hints go round in circles`)
    const h = hint(g)!
    expect(h.say.length, name).toBeGreaterThan(0)
    for (const line of h.say) expect(line, name).toMatch(/^[A-Z0-9“].*[.”]$/)
    g = withHint(g, h, 0)
    if (p.kind === 'nonogram') { const line = h.look.filter((i) => g.vals[i] === 0 && want[i] === FULL); for (const i of line.length ? line : [h.at]) if (g.vals[i] === 0) g = put(g, i, want[i], 0) } else g = put(g, h.at, want[h.at], 0)
  }
  expect(g.helped).toBe(true)
}

/** Every size and grade of a kind: fresh ones, and each seed the app starts from. */
export function proveKind(id: PuzzleId, fresh: number) {
  for (const { size, grades } of puzzleById.get(id)!.sizes) for (const grade of grades) {
    const m: Making = { id, size, grade }, label = `${id} ${size}, grade ${grade}`
    it(label, { timeout: 120_000 }, () => {
      const r = rng(label)
      for (let k = 0; k < fresh; k++) {
        const p = makeNow(m, r)
        prove(p, m, `${label}, ${k}`)
        if (k < 6) followHints(p, `${label}, ${k}`)
      }
      for (const s of seedsFor(m) ?? []) {
        const p = run(attempt(m, rng(seedName(m, s))))
        expect(p, `${label}: seed ${s}. Run scripts/puzzle-seeds.ts`).not.toBeNull()
        prove(twist(p!, r), m, `${label}, seed ${s}`)
      }
    })
  }
}
