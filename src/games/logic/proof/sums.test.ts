import { describe, expect, it } from 'vitest'
import { rng } from '../../../engine/rng.ts'
import { puzzleById } from '../../catalog.ts'
import { hint, isDone, putDigit, type SumPlay } from '../clued.ts'
import { run } from '../count.ts'
import type { Grade } from '../grid.ts'
import { makingSum, trySum } from '../letters/make.ts'
import { nextLetter, solveSum } from '../letters/reason.ts'
import { digitsOf, lettersOf, shapeOf, solutions, type SumPuzzle } from '../letters/sum.ts'
import { TRIOS } from '../letters/trios.ts'
import { WORDS } from '../letters/words.ts'
import { newPlay, withHint } from '../play.ts'

const known = (p: SumPuzzle) => p.givens.map((v) => (v ? v - 1 : null))
/** The word as a number, with these digits. */
const read = (word: string, letters: string, digits: readonly number[]) => Number([...word].map((x) => digits[letters.indexOf(x)]).join(''))
const holds = (words: readonly string[], letters: string, digits: readonly number[]) => read(words[0], letters, digits) + read(words[1], letters, digits) === read(words[2], letters, digits)

function prove(p: SumPuzzle, size: number, grade: Grade, name: string) {
  expect([p.kind, p.n, p.grade], name).toEqual(['sums', size, grade])
  const digits = p.solution.map((v) => v - 1), { words, letters } = p
  expect(letters, name).toBe(lettersOf(words))
  expect(Math.max(words[0].length, words[1].length), name).toBe(size)
  expect(new Set(digits).size, `${name}: a digit each`).toBe(letters.length)
  for (const w of words) expect(digits[letters.indexOf(w[0])], `${name}: ${w}`).not.toBe(0)
  expect(holds(words, letters, digits), `${name}: ${words.join(' ')}`).toBe(true)
  expect(solutions(words, 3, known(p)), `${name}: one answer`).toEqual([digits])
  p.givens.forEach((v, l) => { if (v) expect(v, name).toBe(p.solution[l]) })
  const given = p.givens.filter(Boolean).length
  expect(given, name).toBeLessThanOrEqual(4 - grade)
  if (grade === 1) expect(given, name).toBeGreaterThan(0)
  // Each one is needed: without it there's another answer, or a step harder than the grade.
  p.givens.forEach((v, l) => { if (v) expect(solveSum(p, p.givens.map((x, i) => (i === l ? 0 : x)), grade), `${name}: ${letters[l]} is needed`).toBeNull() })
  expect(solveSum(p, p.givens), name).toMatchObject({ digits, grade })
  if (grade > 1) expect(solveSum(p, p.givens, (grade - 1) as Grade), `${name}: needs its grade`).toBeNull()
  // Words of the app's own, all three different.
  expect(new Set(words).size, name).toBe(3)
  for (const w of words) expect(WORDS[w.length as 3 | 4 | 5 | 6], w).toContain(w.toLowerCase())
}

const FRESH = 40
for (const { size, grades } of puzzleById.get('sums')!.sizes) for (const grade of grades) {
  const label = `sums ${size}, grade ${grade}`
  it(label, { timeout: 120_000 }, () => {
    const r = rng(label), seen = new Set<string>()
    for (let k = 0; k < FRESH; k++) {
      const p = run(makingSum(size, grade, r)), name = `${label}, ${k}`
      prove(p, size, grade, name)
      seen.add(p.words.join('+'))
      if (k >= 8) continue
      // The hints alone finish it, a letter at a time, each with its reason.
      let g: SumPlay = newPlay(p, 0)
      while (!isDone(g)) {
        const h = hint(g)!
        for (const line of h.say) { expect(line, name).toMatch(/^[A-Z].*\.$/); expect(line, name).not.toMatch(/undefined|null|-1|\s{2}/) }
        expect(h.say.at(-1), name).toContain(`${p.letters[h.at]} is ${p.solution[h.at] - 1}`)
        g = withHint(g, h, 0)
        g = putDigit(g, h.at, p.solution[h.at] - 1, 0)
      }
      expect(g.helped).toBe(true)
    }
    expect(seen.size, 'different sums').toBeGreaterThan(20)
  })
  it(`${label}: each three words kept for it make one`, { timeout: 120_000 }, () => {
    const all = TRIOS[`${size}:${grade}`].split(' '), r = rng(`each:${label}`)
    expect(all.length).toBeGreaterThanOrEqual(40)
    expect(new Set(all).size).toBe(all.length)
    // And no two that are one sum with its letters renamed.
    expect(new Set(all.map((t) => shapeOf(t.split('+') as [string, string, string]))).size, 'shapes').toBe(all.length)
    for (const t of all) {
      const words = t.split('+') as [string, string, string]
      let p: SumPuzzle | null = null
      for (let k = 0; k < 200 && !p; k++) p = run(trySum(size, grade, r, words))
      expect(p, `${t}. Run scripts/sum-trios.ts`).not.toBeNull()
      prove(p!, size, grade, t)
    }
  })
}

describe('the same sum again', () => {
  const sum = (a: string, b: string, c: string, digits: Record<string, number>) => { const letters = lettersOf([a, b, c]); return { words: [a, b, c] as [string, string, string], letters, solution: [...letters].map((x) => digits[x] + 1) } }
  it('is known by its digits and its shape, whatever its letters and whichever word is first', () => {
    const one = sum('PIN', 'SUN', 'SING', { P: 9, I: 0, N: 7, S: 1, U: 6, G: 4 }), two = sum('SON', 'PIN', 'POND', { S: 9, O: 0, N: 7, P: 1, I: 6, D: 4 })
    expect([digitsOf(one), digitsOf(two)]).toEqual(['167+907+1074', '167+907+1074'])
    expect(digitsOf(sum('SUN', 'PIN', 'SING', { P: 9, I: 0, N: 7, S: 1, U: 6, G: 4 }))).toBe('167+907+1074')
    expect(shapeOf(one.words)).toBe(shapeOf(two.words))
    expect(shapeOf(['SUN', 'PIN', 'SING'])).toBe(shapeOf(one.words))
    expect(shapeOf(['HAT', 'POT', 'WORK'])).not.toBe(shapeOf(one.words))
  })
})

describe('the full solver', () => {
  it('finds SEND + MORE = MONEY its one answer', () => {
    expect(solutions(['SEND', 'MORE', 'MONEY'], 5).map((d) => ['SEND', 'MORE', 'MONEY'].map((w) => read(w, 'SENDMORY', d)))).toEqual([[9567, 1085, 10652]])
  })
  it('agrees with trying every number there is for short words', () => {
    const r = rng('every number')
    for (let k = 0; k < 12; k++) {
      const words = [r.pick(WORDS[3]), r.pick(WORDS[3]), r.pick(r.bool() ? WORDS[3] : WORDS[4])] as [string, string, string], letters = lettersOf(words), want = new Set<string>()
      for (let a = 100; a < 1000; a++) for (let b = 100; b < 1000; b++) {
        const s = `${a}${b}${a + b}`, spelled = words.join('')
        if (s.length !== spelled.length) continue
        const of = new Map<string, string>()
        if ([...spelled].every((x, i) => { const had = of.get(x); of.set(x, s[i]); return had === undefined || had === s[i] }) && new Set(of.values()).size === of.size) want.add([...letters].map((x) => of.get(x)).join(''))
      }
      expect(new Set(solutions(words, 1e9).map((d) => d.join(''))), words.join('+')).toEqual(want)
    }
  }, 60_000)
  it('gives no answer to what can’t be one', () => {
    expect(solutions(['CAT', 'CAT', 'CAT'])).toEqual([])
    expect(solutions(['BREAD', 'BUTTER', 'TOAST'])).toEqual([])
  })
})

describe('the solver that reasons', () => {
  it('says what it did in one place at a time', () => {
    // 85 + 85 = 170: the answer's first letter is a 1 that was carried.
    const p = { words: ['TO', 'TO', 'ONE'] as [string, string, string], letters: 'TONE' }
    expect(nextLetter(p, [null, null, null, null])!.steps.map((s) => s.why).join(' ')).toContain('it starts with a 1 that was carried')
  })
})

describe('the words', () => {
  it('are used in the app already, each once, and spelled in small letters', () => {
    const text = Object.values(import.meta.glob<string>(['../../../gen/{words,reading,riddles,trivia,spelling,writing,hand}/**/*.ts', '!**/*.test.ts'], { query: '?raw', import: 'default', eager: true })).join('\n').toLowerCase()
    const used = new Set(text.match(/[a-z]+/g))
    for (const [n, words] of Object.entries(WORDS)) {
      expect(new Set(words).size, `${n} letters`).toBe(words.length)
      for (const w of words) { expect(w, w).toMatch(/^[a-z]+$/); expect(w.length, w).toBe(Number(n)); expect(used.has(w), `“${w}” is nowhere in the app`).toBe(true) }
    }
  })
})
