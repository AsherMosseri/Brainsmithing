import { describe, expect, it } from 'vitest'
import { SPELLING_COUNT } from '../../subjects/spelling/catalog.ts'
import { check, formToFix, noteOn } from '../../subjects/items.ts'
import { MISTAKES, verifyFamily, verifySpelling } from './check/verify.ts'
import './load-now.ts'
import { allFamilies, firstLetter, judgeSpelling, makeSpelling, spellingVersion } from './spelling.ts'

const all = () => allFamilies().flatMap((f) => f.words)
const answer = (word: string) => makeSpelling(`sp.${word}`).answer

describe('the spelling bank', () => {
  it('is as big as the planner thinks, with no word twice', () => {
    expect(all()).toHaveLength(SPELLING_COUNT)
    expect(new Set(all().map((w) => w.word.toLowerCase())).size).toBe(all().length)
    expect(new Set(allFamilies().map((f) => f.id)).size).toBe(allFamilies().length)
  })
  it('passes the check written apart from it', () => {
    expect([...allFamilies().flatMap(verifyFamily), ...all().flatMap(verifySpelling)]).toEqual([])
  })
  it('gives each word a meaning and a sentence of its own', () => {
    // A meaning shared by two words would leave the gap open to both.
    for (const of of [(w: { means: string }) => w.means, (w: { before: string; after: string }) => w.before + w.after] as ((w: ReturnType<typeof all>[number]) => string)[]) {
      const seen = new Map<string, string>(), twice: string[] = []
      for (const w of all()) { const k = of(w).toLowerCase(); if (seen.has(k)) twice.push(`${w.word}, ${seen.get(k)}: ${k}`); seen.set(k, w.word) }
      expect(twice).toEqual([])
    }
  })
  it('never takes another word of the bank, or a common mistake, for the one asked', () => {
    const bad: string[] = []
    for (const w of all()) for (const o of all()) if (o.word !== w.word && ['right', 'also'].includes(judgeSpelling(answer(w.word), o.word))) bad.push(`${o.word} for ${w.word}`)
    for (const [word, slip] of Object.entries(MISTAKES)) if (judgeSpelling(answer(word), slip) !== 'wrong') bad.push(`${slip} for ${word}`)
    expect(bad).toEqual([])
  })
  it('stays the same question for the same word, unless its version is bumped', () => {
    expect(all().map((w) => { const p = makeSpelling(w.id); return [`${w.id}@${spellingVersion(w.id)}`, p.prompt, p.answer.text, ...p.answer.also].join(' | ') })).toMatchSnapshot()
  })
})

describe('a typed spelling', () => {
  it('counts whatever the case or spaces, and only when every letter is right', () => {
    for (const t of ['necessary', ' Necessary ', 'NECESSARY.', '“necessary”']) expect(judgeSpelling(answer('necessary'), t), t).toBe('right')
    for (const t of ['neccessary', 'necesary', 'necessery', '']) expect(judgeSpelling(answer('necessary'), t), t).toBe('wrong')
    expect(judgeSpelling(answer('February'), 'february')).toBe('right')
  })
  it('takes another standard spelling, and says which one is usual', () => {
    const p = makeSpelling('sp.judgment')
    expect(check(p, 'judgement')).toBe(true)
    expect(noteOn(p, 'judgement')).toBe('That spelling is right too. “judgment” is the usual one in American English.')
    expect(noteOn(p, 'judgment')).toBeNull()
  })
  it('isn’t counted when it’s another word altogether', () => {
    const p = makeSpelling('sp.available')
    expect(formToFix(p, 'free')).toBe('misheard')
    expect(formToFix(p, 'availible')).toBeNull()
    expect(formToFix(p, '')).toBeNull()
  })
  it('can be worked out with nothing to hear', () => {
    expect(firstLetter('necessary')).toBe('It starts with “n” and has 9 letters.')
    expect(answer('necessary').say).toBe('Is it necessary to bring a coat?')
  })
})
