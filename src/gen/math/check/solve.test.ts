import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { giving, pieceFor, rightAnswer, type Kept } from '../../../../e2e/solve.ts'
import { complete, press } from '../../../app/keypad.ts'
import { complete as entryComplete, EMPTY, inFraction, press as pressMath, textOf } from '../../../app/mathpad.ts'
import { actionFor, type Context } from '../../../app/shortcuts.ts'
import { markable, moved, spotText, type Spot } from '../../../diagram/mark.ts'
import { wordsOf } from '../../../diagram/say.ts'
import { answerText, check } from '../../../subjects/items.ts'
import type { Served } from '../../../subjects/items.ts'
import { makeEnglish } from '../../english/english.ts'
import '../../english/load-now.ts'
import { ENGLISH_SKILLS } from '../../english/map.ts'
import { allParts, allWords, makePart, makeWord, partAsks, typedAsks, wordAsks } from '../../words/words.ts'
import '../../words/load-now.ts'
import { allFamilies, makeSpelling } from '../../spelling/spelling.ts'
import '../../spelling/load-now.ts'
import { allPassages, makeReading } from '../../reading/reading.ts'
import '../../reading/load-now.ts'
import { startingText } from '../../writing/kit.ts'
import { lookOver } from '../../writing/look.ts'
import { allTasks } from '../../writing/writing.ts'
import '../../writing/load-now.ts'
import { canGoOn } from '../../../subjects/writing/finish.ts'
import { allFacts, makeFact } from '../../trivia/trivia.ts'
import '../../trivia/load-now.ts'
import { dayFrom, storedAs } from '../../answers.ts'
import { makeItem, TECHNIQUES } from '../../mental/index.ts'
import type { Tier } from '../../mental/types.ts'
import { WORD_ANSWERS } from '../alg/expr.ts'
import { GENERATORS, makeMath } from '../index.ts'
import { solveMath } from './solve.ts'
import '../stories/load-now.ts'
import '../../mental/load-now.ts'

// A checker says it can't read a prompt by throwing, and each prompt is tried on many of them. Doing without their stack traces is much faster.
const errors = Error as typeof Error & { stackTraceLimit: number }, deep = errors.stackTraceLimit
beforeAll(() => { errors.stackTraceLimit = 0 })
afterAll(() => { errors.stackTraceLimit = deep })

describe('the browser tests’ solver', () => {
  it('answers every math prompt in the form it asks for', { timeout: 120_000 }, () => {
    for (const g of GENERATORS) for (const tier of [1, 2, 3] as Tier[]) for (let seed = 1; seed <= 150; seed++) {
      const p = makeMath(g, seed, tier)
      const a = solveMath(p.prompt, wordsOf(p), p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text) : undefined)
      // Most algebra answers can be tested from the prompt, not written out from it.
      if (p.answer.kind === 'math' && a === null) continue
      expect(a !== null && check(p, a), `${g.id} tier ${tier}: "${p.prompt}" gave ${a}, not ${answerText(p)}`).toBe(true)
    }
  })

  const body = { tagName: 'BODY', getAttribute: () => null, hasAttribute: () => false }
  /** What the screen would send after a run of keys, by the app's own rules; null when Check would still be off. */
  function typed(p: Served['problem'], keys: readonly string[]): string | null {
    const a = p.answer, board = a.kind === 'spot' && markable(p.diagram) ? p.diagram : null
    const options = a.kind === 'choice' ? a.options.map((o) => o.text) : null
    let raw = '', entry = EMPTY, spot: Spot | null = null
    for (const key of keys) {
      const input: Context['input'] = a.kind === 'math' ? { letters: a.letters, inFraction: inFraction(entry) } : options ? { choices: options.length } : board ? 'spot' : a.kind === 'word' || a.kind === 'spell' ? 'word' : a.kind === 'frac' ? 'fraction' : a.kind === 'mixed' || a.kind === 'span' || a.kind === 'day' ? a.kind : 'keypad'
      const act = actionFor({ key, target: body }, { single: true, input })
      if (act?.do === 'type') raw = press(raw, act.key)
      else if (act?.do === 'letter' && (a.kind === 'word' || a.kind === 'spell')) raw += act.key
      else if (act?.do === 'math' && a.kind === 'math') entry = pressMath(entry, act.key, a.letters)
      else if (act?.do === 'choose' && options) raw = options[act.n - 1]
      else if (act?.do === 'day') raw = dayFrom(raw, act.key) ?? raw
      else if (act?.do === 'move' && board) spot = moved(board, spot, act.dx, act.dy)
      else throw new Error(`${key} does nothing on "${p.prompt}"`)
    }
    if (a.kind === 'math') return entryComplete(entry) ? textOf(entry) : null
    if (a.kind === 'word' || a.kind === 'spell') return raw.trim() ? raw : null
    if (options) return options.includes(raw) ? raw : null
    if (board) return spot && spotText(board, spot)
    return complete(raw) && (a.kind !== 'span' || raw.includes(':')) ? raw : null
  }

  it('gives a right answer from the keyboard to every kind of question a day can ask: a word, a spelling, a fact, a passage, English, math or mental math', { timeout: 60_000 }, () => {
    const kinds = new Set<string>(), words = new Set<string>()
    const tried = (p: Served['problem'], where: string) => {
      const a = p.answer, kept: Kept = { kind: a.kind, ...(a.kind === 'math' || a.kind === 'word' || a.kind === 'spell' ? { text: a.text } : a.kind === 'near' || a.kind === 'span' ? { text: storedAs(a) } : a.kind === 'day' ? { text: String(a.value) } : {}), ...(a.kind === 'choice' ? { text: a.text, options: a.options.map((o) => o.text) } : {}), ...(a.kind === 'spot' && markable(p.diagram) ? { board: p.diagram } : {}) }
      const right = rightAnswer(p.prompt, wordsOf(p), kept)
      expect(right, `${where}: ${p.prompt}`).not.toBeNull()
      const how = giving(right!, kept)
      kinds.add(a.kind)
      if ('button' in how) {
        words.add(right!)
        expect(a.kind === 'yesno' || (a.kind === 'math' && WORD_ANSWERS.has(right!)), `${where}: ${right}`).toBe(true)
      }
      const resp = 'button' in how ? right! : typed(p, how.keys)
      expect(resp !== null && check(p, resp), `${where}: "${p.prompt}" got ${resp}, not ${answerText(p)}`).toBe(true)
    }
    for (const tier of [1, 2, 3] as Tier[]) for (let seed = 0; seed < 40; seed++) {
      for (const g of GENERATORS) tried(makeMath(g, seed, tier), `${g.id} tier ${tier}`)
      for (const s of ENGLISH_SKILLS) tried(makeEnglish(s.id, seed, tier), `${s.id} tier ${tier}`)
      for (const t of TECHNIQUES) for (const decoy of t.decoy ? [false, true] : [false]) tried(makeItem(t, seed, tier, decoy) as Served['problem'], `${t.id} tier ${tier}`)
    }
    for (const w of allWords()) for (const ask of [...typedAsks(), ...wordAsks(w.id)]) tried(makeWord(w.id, ask, 3), `${w.id} ${ask}`)
    for (const x of allParts()) for (const ask of partAsks(x.id)) tried(makePart(x.id, ask, 3), `${x.id} ${ask}`)
    for (const w of allFamilies().flatMap((f) => f.words)) tried(makeSpelling(w.id), w.id)
    for (const f of allFacts()) tried(makeFact(f.id, 3), f.id)
    for (const p of allPassages()) p.questions.forEach((_, q) => tried(makeReading(p.id, q, 3), `${p.id}#${q}`))
    expect([...kinds].sort()).toEqual(['choice', 'day', 'frac', 'math', 'mixed', 'near', 'num', 'span', 'spell', 'spot', 'word', 'yesno'])
    expect([...words].sort()).toEqual(['all real numbers', 'every point on the line', 'no', 'no solution', 'undefined', 'yes'])
  })

  it('has something to write for every writing task, found by the title on screen, that the page would take', async () => {
    expect(new Set(allTasks().map((t) => t.title)).size).toBe(allTasks().length)
    for (const t of allTasks()) {
      const text = await pieceFor(t.title)
      expect(canGoOn(t, text), t.id).toBe(true)
      expect(canGoOn(t, startingText(t)), t.id).toBe(false)
      expect(lookOver(t, text), t.id).toEqual([])
    }
    await expect(pieceFor('Not a task')).rejects.toThrow()
  })
})
