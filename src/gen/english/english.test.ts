import { describe, expect, it, vi } from 'vitest'
import type { Tier } from '../mental/types.ts'
import { disputed, verifyEnglish, verifyLesson } from './check/verify.ts'
import { ENGLISH_B, englishLesson, framesFor, makeEnglish, sentenceKey, sentenceParts, type EnglishProblem } from './english.ts'
import { FRAMES } from './frames/index.ts'
import './load-now.ts'
import { ENGLISH_SKILLS, englishSkill, englishVersion } from './map.ts'

const TIERS: Tier[] = [1, 2, 3]
const all = (id: string) => { const s = FRAMES.get(id)!; return [...(s.all ?? []), ...(s.low ?? []), ...(s.high ?? [])] }
const sample = (id: string, n = 120): EnglishProblem[] => TIERS.flatMap((t) => Array.from({ length: n }, (_, i) => makeEnglish(id, i * 7919, t)))

describe('English frames', () => {
  it('are there for every enabled skill and no other, at least 20 each and 10 at every tier, no two the same', () => {
    expect([...FRAMES.keys()].sort()).toEqual(ENGLISH_SKILLS.map((s) => s.id).sort())
    for (const id of FRAMES.keys()) {
      const f = all(id)
      expect(f.length, id).toBeGreaterThanOrEqual(20)
      expect(new Set(f).size, id).toBe(f.length)
      for (const t of TIERS) expect(framesFor(id, t).length, `${id} tier ${t}`).toBeGreaterThanOrEqual(10)
    }
  })

  it('have a lesson of 80 words at most, with two contrasting examples, about a choice and not a rule', () => {
    for (const [id, s] of FRAMES) expect(verifyLesson(id, s.lesson), id).toEqual([])
    // And of those, 60 for the idea.
    for (const [id, s] of FRAMES) expect(s.lesson.idea.split(/\s+/).length, `words in the idea of ${id}`).toBeLessThanOrEqual(60)
  })

  it('open in different ways: fewer than nine in ten of a skill’s sentences start with the same word', () => {
    for (const id of FRAMES.keys()) {
      const first = new Map<string, number>(), frames = new Map(sample(id).map((p) => [sentenceKey(p), (sentenceParts(p)!.text || p.answer.text).split(' ')[0]]))
      for (const w of frames.values()) first.set(w, (first.get(w) ?? 0) + 1)
      expect(Math.max(...first.values()) / frames.size, `${id} ${[...first]}`).toBeLessThan(0.9)
    }
  })

  it('call a person "they", or by name, unless the person is a real one from history', () => {
    // Whoever "he" or "she" is has to be named in the same sentence, and be on this list.
    const real = /Franklin|Lincoln|Einstein|Curie|Earhart|Anning|Goodall|Johnson|Lovelace|Shakespeare|Armstrong|Mozart|Beethoven|Bly|Tharp|Van Gogh|Newton|Galileo|Darwin|Kahlo|Austen|Jemison|Hopper|Quimby|Lamarr|Carver/
    for (const id of FRAMES.keys()) for (const f of all(id)) if (/\b(he|she|him|his|her|hers|himself|herself)\b/i.test(f) && !real.test(f)) expect.soft(CHOICES.test(f) || HIM.has(id), `${id}: ${f}`).toBe(true)
  })
})
/** Pronoun skills, where "him" or "her" is itself the choice. */
const HIM = new Set(['en.g.e01', 'en.g.e03', 'en.g.e04'])
const CHOICES = /\|[^|]*\b(he|she|him|her|his)\b[^|]*\|/i

describe('an English question', () => {
  it('is the same every time for a fixed seed, and stays so unless the version is bumped', () => {
    const snap = Object.fromEntries(ENGLISH_SKILLS.map((s) => [`${s.id}@${englishVersion(s.id)}`, TIERS.map((t) => {
      let h = 2166136261
      for (let seed = 0; seed < 40; seed++) { const p = makeEnglish(s.id, seed, t); for (const c of JSON.stringify([p.prompt, p.answer.text, p.answer.options.map((o) => o.text)])) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0 }
      return h.toString(16)
    }).join(' ')]))
    expect(snap).toMatchSnapshot()
    expect(makeEnglish('en.g.b06', 5, 2)).toEqual(makeEnglish('en.g.b06', 5, 2))
  })

  it('puts the answer in every place about as often, and it’s neither always the longest nor always the shortest', () => {
    for (const { id } of ENGLISH_SKILLS) {
      const ps = sample(id, 400), at = [0, 0, 0, 0]
      let longest = 0, shortest = 0
      for (const p of ps) {
        const len = p.answer.options.map((o) => o.text.length), k = p.answer.options.findIndex((o) => o.text === p.answer.text)
        at[k]++
        if (len[k] === Math.max(...len) && len.filter((x) => x === len[k]).length === 1) longest++
        if (len[k] === Math.min(...len) && len.filter((x) => x === len[k]).length === 1) shortest++
      }
      for (const n of at) { expect(n / ps.length, `${id} place`).toBeGreaterThan(0.18); expect(n / ps.length, `${id} place`).toBeLessThan(0.32) }
      expect(longest / ps.length, `${id} longest`).toBeLessThan(0.75)
      expect(shortest / ps.length, `${id} shortest`).toBeLessThan(0.75)
    }
  })

  it('says why each choice is right or wrong, and points to the other skill where a wrong one belongs to it', () => {
    const linked = new Set<string>()
    for (const { id } of ENGLISH_SKILLS) for (const p of sample(id, 60)) for (const o of p.answer.options) {
      expect(o.why.length, `${id} ${o.text}`).toBeGreaterThan(10)
      if (o.skill) { expect(englishSkill.has(o.skill), o.skill).toBe(true); expect(o.skill).not.toBe(id); linked.add(id) }
    }
    expect(linked.size).toBeGreaterThan(20)
  })

  it('doesn’t show the answer by the look of the choices: a verb that agrees is one of two in its number, and of two that are whole, and two dashes aren’t only in the right one', () => {
    const many = (t: string) => { const v = t.split(' ').at(/^\S+ ha(s|ve) |^ha(s|ve) /i.test(t) ? (/^ha/i.test(t) ? 0 : 1) : -1)!; return /^(are|were|have)$/.test(v) || !/[^s]s$/.test(v) }
    for (const id of ['en.g.d01', 'en.g.d02', 'en.g.d03', 'en.g.d04', 'en.g.d05', 'en.g.d06', 'en.g.d07', 'en.g.d08', 'en.g.d09']) for (const p of sample(id)) {
      const texts = p.answer.options.map((o) => o.text), whole = texts.filter((t) => !/\bha(s|ve) \S+ing\b/.test(t))
      // The nouns with a Latin or Greek plural (d08) change the noun as well as the verb.
      if (id === 'en.g.d08' && whole.length === 4) continue
      expect(texts.filter(many), `${id} ${texts}`).toHaveLength(2)
      expect(whole.map(many).sort(), `${id} ${texts}`).toEqual([false, true])
    }
    for (const p of sample('en.g.c11')) expect(p.answer.options.filter((o) => o.text.split('—').length === 3), p.prompt).toHaveLength(2)
  })

  it('gets harder by tier', () => {
    expect(ENGLISH_B[0]).toBeLessThan(ENGLISH_B[1])
    expect(ENGLISH_B[1]).toBeLessThan(ENGLISH_B[2])
    // Skills with two sets of frames ask the longer or less obvious ones at the top.
    for (const [id, s] of FRAMES) if (s.high) expect(framesFor(id, 1).some((f) => framesFor(id, 3).includes(f)), id).toBe(false)
  })

  it('comes apart into its sentence and one question, and knows its frame', () => {
    const p = makeEnglish('en.g.b06', 3, 1), parts = sentenceParts(p)!
    expect(`${parts.text} ${parts.ask}`).toBe(p.prompt)
    expect(sentenceKey(p)).toMatch(/^en\.g\.b06#\d+$/)
    expect(sentenceParts({ params: {}, prompt: '8 + 5' })).toBeNull()
    expect(sentenceKey({ tech: 'mm.a1', params: {} })).toBeNull()
  })
})

describe('the independent check', () => {
  const p = makeEnglish('en.g.b06', 3, 2)
  const fake = (f: (o: EnglishProblem['answer']) => EnglishProblem['answer']): EnglishProblem => ({ ...p, answer: f(structuredClone(p.answer)) })
  it('passes a good question, and catches a wrong key, a second right choice, a false reason and a repeat', () => {
    expect(verifyEnglish(p)).toEqual([])
    const wrong = p.answer.options.find((o) => o.fault === 'splice')!
    const swapped = fake((a) => ({ ...a, text: wrong.text, options: a.options.map((o) => (o.text === wrong.text ? { text: o.text, why: 'It works here.' } : o.text === a.text ? { ...o, fault: 'splice' } : o)) }))
    expect(verifyEnglish(swapped).join()).toMatch(/breaks a rule: splice/)
    expect(verifyEnglish(swapped).join()).toMatch(/is right too/)
    expect(verifyEnglish(fake((a) => ({ ...a, options: a.options.map((o) => (o.fault === 'splice' ? { ...o, fault: 'fused' } : o)) }))).join()).toMatch(/marked fused, but it's splice/)
    expect(verifyEnglish(fake((a) => ({ ...a, options: [a.options[0], a.options[0], ...a.options.slice(2)] }))).join()).toMatch(/two choices alike/)
  })
  it('catches words the house style leaves out', () => {
    const says = (text: string) => verifyEnglish({ ...p, prompt: p.prompt.replace(/^\S+/, text) }).join()
    expect(says('Hospital')).toMatch(/says "Hospital"/)
    expect(says('Colour')).toMatch(/British/)
    expect(says('Wow!')).toMatch(/character the fonts lack/)
  })
})

describe('usages careful writers differ on', () => {
  const p = makeEnglish('en.g.b06', 3, 2)
  const asking = (prompt: string, key: string, ...wrong: string[]): EnglishProblem => ({ ...p, prompt, answer: { kind: 'choice', text: key, options: [{ text: key, why: 'x' }, ...wrong.map((text) => ({ text, why: 'x', fault: 'x' }))] } })
  it('never decide a question', () => {
    expect(disputed(p)).toEqual([])
    expect(disputed(asking('None of the keys ____ lost. Which choice fits?', 'was', 'were')).join()).toMatch(/none/)
    expect(disputed(asking('The crew hopes ____. Which choice fits?', 'to finish quickly', 'to quickly finish')).join()).toMatch(/split infinitive/)
    expect(disputed(asking('We ran ____ rain won. Which choice fits?', 'fast, but the', 'fast. But the')).join()).toMatch(/joining word/)
    expect(disputed(asking('Everyone brought ____ lunch. Which choice fits?', 'his or her', 'their')).join()).toMatch(/one person/)
    expect(disputed(asking('Do you know ____ they asked? Which choice fits?', 'whom', 'who')).join()).toMatch(/whom/)
    expect(disputed(asking('____ did the guide ask? Which choice fits?', 'who', 'whom')).join()).toMatch(/whom/)
    expect(disputed(asking('To ____ did they write? Which choice fits?', 'whom', 'who'))).toEqual([])
  })
})

describe('before the frames have loaded', () => {
  it('a question can’t be made, and a failed load can be tried again', async () => {
    vi.resetModules()
    const m = await import('./english.ts')
    expect(() => m.makeEnglish('en.g.b06', 1, 1)).toThrow(/aren’t loaded/)
    vi.doMock('./frames/index.ts', () => { throw new Error('offline') })
    await expect(m.loadEnglish()).rejects.toThrow()
    vi.doUnmock('./frames/index.ts')
    await m.loadEnglish()
    expect(m.makeEnglish('en.g.b06', 1, 1).answer.options).toHaveLength(4)
    expect(englishLesson('en.g.b06').pair).toHaveLength(2)
  })
})
