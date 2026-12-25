// Every lesson and every sentence: short enough, spelled right, made the way the
// conjugator makes it, and enough of them. That they sound like something a
// person would say was read by eye, every combination listed out.

import { describe, expect, it } from 'vitest'
import { amount, kindsOf, problem, SKILLS, UNITS } from './index.ts'
import { judge } from './judge.ts'
import { KINDS } from './kit.ts'
import { blankAnswer, keyAnswer } from './make.ts'
import { expand, targetOf, targets } from './pattern.ts'
import { canon, cells, isWord, meaning, normal, nounOf, perhaps, tokens, verbList } from './words.ts'
import { command, forms, gerund, participle, TENSES } from './conjugate.ts'

const body = (line: string): string => { const i = line.lastIndexOf(' # '); return i < 0 ? line : line.slice(0, i) }
const why = (line: string): string => { const i = line.lastIndexOf(' # '); return i < 0 ? '' : line.slice(i + 3) }
const spanish = (line: string): string => body(line).slice(body(line).indexOf(' = ') + 3)
const changed = (line: string): [string, string, string] => { const [ask, from] = body(line).split(' | '); return [ask, from, body(line).slice(ask.length + from.length + 6)] }
/** The marks of a machine, a cheer, or a slip of the keyboard. */
const OFF = /—|\bgreat (job|work)|\bawesome|\bwell done|\bdelve|\bsimply\b|\bjust remember\b| {2}|\p{Extended_Pictographic}|['"]/iu

describe('the units', () => {
  it('are 12, with 45 to 60 skills, each under its own name', () => {
    expect(UNITS).toHaveLength(12)
    expect(SKILLS).toHaveLength(56)
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(56); expect(new Set(SKILLS.map((s) => s.title)).size).toBe(56)
    for (const s of SKILLS) expect(s.id).toMatch(/^es\.g\.[a-z-]+$/)
  })
})

for (const u of UNITS) describe(u.title, () => {
  for (const s of u.skills) {
    it(`${s.id}: one short idea, a hint, and two or three examples`, () => {
      expect(s.idea.split(/\s+/).length).toBeLessThanOrEqual(80)
      expect(s.hint.split(/\s+/).length).toBeLessThanOrEqual(30)
      expect(s.examples.length).toBeGreaterThanOrEqual(2); expect(s.examples.length).toBeLessThanOrEqual(3)
      for (const t of [s.idea, s.hint, ...s.lines.map(why), ...(s.change ?? []).flatMap((c) => [why(c), changed(c)[0]])]) { expect(t.split('`').length % 2, t).toBe(1); expect(t, t).not.toMatch(OFF) }
      for (const x of s.examples) expect(x).toMatch(/^[¿¡\p{Lu}].*[.?!] = \p{Lu}.*[.?!]$/u)
    })
    it(`${s.id}: 20 problems or more over three kinds or more, and something to write in all of them`, () => {
      const kinds = kindsOf(s)
      expect(kinds.length).toBeGreaterThanOrEqual(3); expect(kinds).toContain('say'); expect(kinds).toContain('form'); expect(kinds).toContain('fix')
      const seen = new Set<string>()
      for (const k of kinds) for (let i = 0; i < 2 * amount(s, k) + 40; i++) { const p = problem(s.id, k, i); seen.add(JSON.stringify([k, p.shown, p.en, p.whole])) }
      expect(seen.size).toBeGreaterThanOrEqual(20)
      expect(amount(s, 'fix')).toBeGreaterThanOrEqual(4)
    })
    it(`${s.id}: every key is right, every mistake to fix is one, and a line says why`, () => {
      for (const k of kindsOf(s)) for (let i = 0; i < Math.max(24, amount(s, k)); i++) {
        const p = problem(s.id, k, i), where = `${s.id} ${k} ${i}: ${p.key}`
        expect(judge(p, keyAnswer(p)), where).toEqual({ v: 'right', printed: [] })
        expect(judge(p, blankAnswer(p)).v, where).not.toBe('right')
        if (k === 'fix') { expect(judge(p, { typed: p.shown }).v, where).toBe('miss'); expect(normal(p.shown), where).not.toBe(normal(p.key)) }
        if (k === 'order') expect(['miss', 'unsure'], where).toContain(judge(p, { typed: '', order: p.words.map((_, n) => n) }).v)
        if (k === 'form') expect(p.shown.split('___'), where).toHaveLength(2)
        if (k === 'means') { expect(p.choices.length).toBeGreaterThanOrEqual(2); expect(new Set(p.choices).size).toBe(p.choices.length); expect(p.why, where).not.toBe('') }
      }
      for (const l of [...s.lines, ...s.change ?? [], ...s.means ?? []]) if (!l.includes(' = ') || targetOf(spanish(l))) expect(why(l), l).not.toBe('')
    }, 60_000)
  }
})

describe('the Spanish itself', () => {
  /** Every sentence that's shown or taken as right, with where it's from. */
  const all: [string, string][] = SKILLS.flatMap((s) => [
    ...s.examples.map((x) => x.split(' = ')[0]), ...s.lines.flatMap((x) => spanish(x).split(' ~ ').flatMap(expand)), ...(s.change ?? []).flatMap((x) => [changed(x)[1], ...changed(x)[2].split(' ~ ').flatMap(expand)]), ...(s.means ?? []).map((x) => body(x).split(' | ')[1]),
    ...(s.drill ? Array.from({ length: 2 * amount(s, 'say') }, (_, i) => problem(s.id, 'say', i).answers).flat() : []),
  ].map((x): [string, string] => [x, s.id]))
  it('uses only words the page knows, so none is a typing slip and each has a meaning', () => {
    expect(all.length).toBeGreaterThan(2500)
    const strange = new Set(all.flatMap(([x, id]) => tokens(x).filter((w) => !isWord(w) || !meaning(w)).map((w) => `${id}: ${w}`)))
    expect([...strange]).toEqual([])
  })
  it('has no word twice in a row, no stray mark, and its question marks in pairs', () => {
    for (const [x, id] of all) {
      const ws = tokens(x)
      expect(ws.some((w, i) => w === ws[i + 1]), `${id}: ${x}`).toBe(false)
      expect(x, id).not.toMatch(/[[\]{}()<>«»|¦~#_]|\s,|\ba el\b|\bde el\b| {2}/)
      for (const [a, b] of ['¿?', '¡!']) expect(x.split(a).length, `${id}: ${x}`).toBe(x.split(b).length)
    }
  })
  it('crosses no two choices that don’t go together', () => {
    const G = new Map(Object.entries({ el: 'm', los: 'm', un: 'm', unos: 'm', al: 'm', del: 'm', este: 'm', mucho: 'm', la: 'f', las: 'f', una: 'f', unas: 'f', esta: 'f', mucha: 'f' }))
    let maybe = 0
    for (const [x, id] of all) {
      const ws = tokens(x), at = `${id}: ${x}`
      ws.forEach((w, i) => { const n = nounOf(ws[i + 1] ?? ''), g = G.get(w); if (n && g && ws[i + 1] !== 'agua') expect(n.g, at).toBe(g) })
      // Tal vez and quizás take either. A lo mejor takes the plain verb only.
      if (/^a lo mejor /.test(ws.join(' '))) { maybe++; expect(perhaps(ws), at).toBe(0) }
      expect(ws.filter((w) => w === 'siempre').length, at).toBeLessThan(2)
      expect(x, id).not.toMatch(/alegra de|\blo (hemos|he|ha|han|has) \p{L}+ de todo/u)
    }
    expect(maybe).toBeGreaterThan(3)
  })
  it('has no form of Spain’s vosotros and none of vos', () => {
    for (const [x, id] of all) for (const w of tokens(x)) expect(w, `${id}: ${x}`).not.toMatch(/^(vosotr[oa]s|os|vuestr[oa]s?|vos|sos|\p{L}+[áé]is)$/u)
  })
  it('agrees with the conjugator: where the cue is a verb, the target is one of its forms', () => {
    const made = (v: string) => new Set([...TENSES.flatMap((t) => [...forms(v, t)]), gerund(v), participle(v), v, ...(v === 'haber' ? ['hay'] : [command(v, 'tú')])])
    let n = 0
    for (const s of SKILLS) for (const l of s.lines) {
      const t = targetOf(spanish(l))
      if (!t || !verbList().includes(t.cue)) continue
      const set = made(t.cue)
      if (targets(spanish(l)).some((x) => x.includes(' ') || cells(x).every((c) => c.verb !== t.cue))) continue
      for (const x of targets(spanish(l))) expect(set.has(x) || cells(x).some((c) => c.verb !== t.cue), `${s.id}: ${x} (${t.cue})`).toBe(true)
      expect(set.has(t.right), `${s.id}: ${t.right} (${t.cue})`).toBe(true); n++
    }
    expect(n).toBeGreaterThan(180)
  })
  it('counts one way to say it once, and shows one that’s among them', () => {
    for (const s of SKILLS) for (const k of KINDS) for (let i = 0; i < Math.min(30, amount(s, k)); i++) { const p = problem(s.id, k, i); expect(new Set(p.answers).size).toBe(p.answers.length); expect(p.answers.length, `${s.id} ${k} ${i}`).toBeLessThanOrEqual(80); if (k !== 'means' && k !== 'form') expect(p.answers.some((a) => canon(a).join(' ') === canon(p.key).join(' '))).toBe(true) }
  })
  it('stays off what this app leaves out', () => {
    const text = SKILLS.map((s) => JSON.stringify(s)).join(' ')
    for (const w of ['diet', 'dieta', 'calor[ií]as', 'cerveza', 'beer', 'wine', 'vino tinto', 'apostar', 'bet', 'dios', 'iglesia', 'church', 'novi[oa]', 'girlfriend', 'boyfriend', 'enferm[oa]\\b', 'hospital', 'pistola', 'gun']) expect(text, w).not.toMatch(new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'iu'))
  })
})
