import { describe, expect, it } from 'vitest'
import sources from '../../../data/words/sources.json'
import { EXTRA } from './bank/extra.ts'
import { TYPOS } from './bank/typos.ts'
import { bare, isForm, verifyEntry, verifyPart, verifyWord, type Lexicon } from './check/verify.ts'
import { formsOf } from './kit.ts'
import './load-now.ts'
import { allParts, allWords, judgeWord, makePart, makeWord, partAsks, typedAsks, wordAsks, wordKey, wordNote, wordVersion, type WordProblem } from './words.ts'

const pos = new Map<string, string[]>(), mass = new Set<string>()
for (const w of [...allWords(), ...EXTRA]) { pos.set(w.word, [...(pos.get(w.word) ?? []), w.pos]); if (w.mass) mass.add(w.word) }
const lex: Lexicon = { words: new Map(allWords().map((w) => [w.id, w])), pos: (w) => pos.get(w) ?? [], mass: (w) => mass.has(w) }
const typed = () => allWords().flatMap((w) => typedAsks().map((a) => makeWord(w.id, a, 1)))
const chosen = (seed = 1) => [...allWords().flatMap((w) => wordAsks(w.id).map((a) => makeWord(w.id, a, seed))), ...allParts().flatMap((p) => partAsks(p.id).map((a) => makePart(p.id, a, seed)))]
const answer = (id: string, text: string, n = 0) => { const a = makeWord(id, `t${n}`, 1).answer; if (a.kind !== 'word') throw new Error(id); return { verdict: judgeWord(a, text), note: wordNote(a, text) } }

describe('the word bank', () => {
  it('has 693 words and 150 word parts, none twice', () => {
    expect(allWords()).toHaveLength(693)
    expect(new Set(allWords().map((w) => w.word)).size).toBe(allWords().length)
    expect(allParts()).toHaveLength(150)
    expect(new Set(allParts().map((p) => p.id)).size).toBe(150)
    expect(EXTRA.filter((x) => allWords().some((w) => w.word === x.word && w.pos === x.pos)), 'a word both taught and only a wrong choice').toEqual([])
  })

  it('passes the check written apart from it: every word, part and question', () => {
    const errs = [...allWords().flatMap(verifyEntry), ...allParts().flatMap(verifyPart), ...[...typed(), ...chosen()].flatMap((p) => verifyWord(p, lex))]
    expect([...new Set(errs)]).toEqual([])
  })

  it('catches a right choice that gives itself away by its look, and a second form that fits', () => {
    const ask = (word: string, text: string, right: string, wrong: string[], q = `What does “${word}” most likely mean?`): string[] => verifyWord({ ...makePart('vo.p.trans', 'q0', 1), prompt: `${text} ${q}`, params: { sentence: 0, ask: q }, answer: { kind: 'choice', text: right, options: [{ text: right, why: '' }, ...wrong.map((t) => ({ text: t, why: '', fault: 'word' }))] } }, lex)
    const rail = 'The transcontinental railroad is old.', rest = ['running underground', 'built by hand']
    expect(ask('transcontinental', rail, 'crossing a continent', ['for goods only', ...rest]).join()).toMatch(/only the right choice.*: continent$/)
    expect(ask('transcontinental', rail, 'crossing a continent', ['joining two continents', ...rest])).toEqual([])
    expect(ask('circumpolar', 'We watched the circumpolar stars.', 'going around the pole', ['falling to Earth', 'too faint to see', 'newly found']).join()).toMatch(/: pole$/)
    expect(ask('postgame', 'The postgame talk was long.', 'after the game', ['on the radio', 'private', 'very short']).join()).toMatch(/: game$/)
    const form = (text: string, wrong: string) => ask('', text, 'postponement', ['postpone', 'postponed', wrong], 'Which form fits?')
    expect(form('Rain led to the ____ of the match.', 'postponing').join()).toMatch(/fits too/)
    expect(form('Rain led to the ____ of the match.', 'postpones')).toEqual([])
    const part = allParts().find((x) => x.id === 'vo.p.morph')!
    expect(verifyPart({ ...part, family: [...part.family, { word: 'morph', means: 'change shape bit by bit' }] })).toEqual(['morph: morph is an example of itself'])
  })

  it('names the page where each word’s history was checked, from the 394th word and the 61st part on', () => {
    const words = new Set([...Object.keys(sources.etymonline.words), ...sources.roots.flatMap((r) => r.words)]), parts = new Set([...Object.keys(sources.etymonline.parts), ...sources.roots.flatMap((r) => r.parts)])
    expect(allWords().slice(393).filter((w) => (w.parts.length > 0 || w.origin) && !words.has(w.word)).map((w) => w.word)).toEqual([])
    expect(allParts().slice(60).filter((p) => !parts.has(p.id.slice(5))).map((p) => p.id)).toEqual([])
    const known = new Set([...allWords().map((w) => w.word), ...allParts().map((p) => p.id.slice(5))])
    expect([...words, ...parts, ...sources.facts.flatMap((f) => f.entries)].filter((x) => !known.has(x))).toEqual([])
  })

  // A word stands as the right choice in four sentences. Twelve as a wrong one is three for each,
  // which is what any choice among four faces, so crossing out the familiar ones gains nothing.
  it('gives no taught word more than twelve sentences as a wrong choice, and no untaught one more than six', () => {
    const taught = new Set(allWords().map((w) => `${w.word}, ${w.pos}`))
    const words = new Map([...allWords(), ...EXTRA].flatMap((w) => formsOf(w.word, w.pos, w.mass).map((f) => [`${f} ${w.pos}`, `${w.word}, ${w.pos}`] as const))), n = new Map<string, number>()
    for (const w of allWords()) for (const c of w.clozes) for (const x of c.wrong) { const k = words.get(`${x} ${w.pos}`) ?? x; n.set(k, (n.get(k) ?? 0) + 1) }
    expect([...n].filter(([k, uses]) => uses > (taught.has(k) ? 12 : 6))).toEqual([])
  })

  it('gives no meaning more than three questions as a wrong choice, for words or for word parts', () => {
    const over = (wrong: readonly string[]) => { const n = new Map<string, number>(); for (const x of wrong) n.set(x, (n.get(x) ?? 0) + 1); return [...n].filter(([, uses]) => uses > 3) }
    expect(over(allWords().flatMap((w) => w.closest.wrong))).toEqual([])
    expect(over([...allParts().flatMap((p) => p.infer), ...allWords().flatMap((w) => w.senses)].flatMap((q) => q.wrong))).toEqual([])
  })

  it('never uses a sentence twice', () => {
    const at = new Map<string, string>(), twice: string[] = []
    const add = (s: string, who: string) => { const k = bare(s); if (at.has(k)) twice.push(`${who}, ${at.get(k)}: ${s}`); at.set(k, who) }
    for (const w of allWords()) for (const g of [...w.examples, ...w.clozes]) add(g.before + g.form + g.after, w.word)
    for (const p of allParts()) { for (const q of p.infer) add(q.text, p.id); for (const f of p.forms) add(f.before + f.form + f.after, p.id) }
    expect(twice).toEqual([])
  })

  it('stays the same question for the same id, unless its version is bumped', () => {
    const snap: Record<string, string> = {}
    for (const [id, ps] of [...allWords().map((w) => [w.id, [...typedAsks(), ...wordAsks(w.id)].map((a) => makeWord(w.id, a, 7))] as const), ...allParts().map((p) => [p.id, partAsks(p.id).map((a) => makePart(p.id, a, 7))] as const)]) {
      let h = 2166136261
      for (const c of JSON.stringify(ps.map((p) => [p.prompt, p.answer.text, p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text) : 0]))) h = Math.imul(h ^ c.codePointAt(0)!, 16777619) >>> 0
      snap[`${id}@${wordVersion(id)}`] = h.toString(16)
    }
    expect(snap).toMatchSnapshot()
  })

  it('asks what a part means beside the meaning of its look-alike, and never beside one that’s as good', () => {
    const shown = (part: string, seed: number) => { const a = makePart(`vo.p.${part}`, 'm0', seed).answer; return a.kind === 'choice' ? a.options.map((o) => o.text) : [] }
    const means = (part: string) => allParts().find((p) => p.id === `vo.p.${part}`)!.means
    for (let seed = 1; seed <= 40; seed++) {
      for (const [a, b] of [['into', 'in'], ['hyper', 'hypo'], ['hypo', 'hyper'], ['ante', 'anti'], ['intra', 'inter'], ['ped', 'paed'], ['paed', 'ped'], ['bi', 'bio']]) expect(shown(a, seed), a).toContain(means(b))
      for (const [a, b] of [['extra', 'ex'], ['extra', 'in'], ['ab', 'ex'], ['intra', 'into'], ['tort', 'volv'], ['anim', 'spir'], ['fus', 'flu']]) expect(shown(a, seed), a).not.toContain(means(b))
    }
  })

  it('puts the right choice in every place about as often, and it isn’t the longest much more than chance', () => {
    const at = [0, 0, 0, 0]
    let longest = 0, n = 0
    for (const p of [1, 2, 3].flatMap(chosen)) {
      if (p.answer.kind !== 'choice') continue
      const len = p.answer.options.map((o) => o.text.length), k = p.answer.options.findIndex((o) => o.text === p.answer.text)
      at[k]++; n++
      if (len.every((x, i) => i === k || x < len[k])) longest++
    }
    for (const x of at) expect(x / n).toBeGreaterThan(0.22)
    expect(longest / n).toBeLessThan(0.3)
  })

  it('doesn’t give the answer away by its length, in any kind of question: not the longest or the shortest more than one time in four', () => {
    const n: Record<string, [number, number, number]> = {}
    const add = (kind: string, p: WordProblem) => {
      if (p.answer.kind !== 'choice') return
      const key = p.answer.text, others = p.answer.options.filter((o) => o.text !== key).map((o) => o.text.length), x = (n[kind] ??= [0, 0, 0])
      x[0]++
      if (key.length > Math.max(...others)) x[1]++
      if (key.length < Math.min(...others)) x[2]++
    }
    for (const w of allWords()) for (const a of wordAsks(w.id)) add(a[0], makeWord(w.id, a, 1))
    // What a part means ("m") draws on other parts' meanings, which are what they are.
    for (const p of allParts()) for (const a of partAsks(p.id)) if (a[0] !== 'm') add(a[0], makePart(p.id, a, 1))
    // Eighteen questions about a second sense are too few for a quarter to mean much.
    for (const [kind, [all, longest, shortest]] of Object.entries(n)) { expect(longest / all, `${kind}: longest`).toBeLessThan(kind === 's' ? 0.34 : 0.25); expect(shortest / all, `${kind}: shortest`).toBeLessThan(0.25) }
  })

  it('asks a word’s sentences under different keys, so none comes back the same day', () => {
    const keys = (id: string, asks: readonly Parameters<typeof makeWord>[1][]) => asks.map((a) => wordKey(makeWord(id, a, 1) as WordProblem))
    const all = keys(allWords().find((w) => w.senses.length)!.id, [...typedAsks(), 'n0', 's0'])
    expect(new Set(all).size).toBe(all.length)
    expect(keys('vo.novel', ['t1'])).toEqual(keys('vo.novel', ['c1']))
  })
})

describe('a typed word', () => {
  it('counts whatever the case, spaces, or a period after it', () => {
    for (const t of ['mitigate', ' Mitigate', 'MITIGATE.', '“mitigate”']) expect(answer('vo.mitigate', t, typedAsks().findIndex((a) => makeWord('vo.mitigate', a, 1).answer.text === 'mitigate')).verdict, t).toBe('right')
  })

  it('counts in another of its forms, and in a small typo, and says so', () => {
    const p = makeWord('vo.mitigate', 't0', 1).answer.text
    const other = p === 'mitigates' ? 'mitigated' : 'mitigates'
    expect(answer('vo.mitigate', other)).toEqual({ verdict: 'form', note: `This sentence takes “${p}”.` })
    expect(answer('vo.mitigate', p.replace('miti', 'mitti'))).toEqual({ verdict: 'spelling', note: `It’s spelled “${p}”.` })
    expect(answer('vo.mitigate', 'mitgiate').verdict).toBe('spelling')
    expect(answer('vo.mitigate', 'mtgate').verdict).toBe('wrong')
  })

  it('isn’t scored for a word that means nearly the same', () => {
    expect(answer('vo.mitigate', 'lessen').verdict).toBe('near')
    // A relative isn't a miss; a look-alike is.
    expect(answer('vo.mitigate', 'mitigation').verdict).toBe('kin')
    expect(answer('vo.mitigate', 'litigate').verdict).toBe('wrong')
  })

  it('is wrong when it’s another real word, however close, and says what a taught one means', () => {
    expect(answer('vo.precedent', 'president').verdict).toBe('wrong')
    expect(answer('vo.adverse', 'averse').verdict).toBe('wrong')
    const o = answer('vo.implicit', 'explicit')
    expect(o.verdict).toBe('wrong')
    expect(o.note).toMatch(/^“Explicit” means /)
    expect(answer('vo.implicit', '').verdict).toBe('wrong')
  })

  it('is never judged a typo of a word when it’s another the bank teaches, in any form, or a listed look-alike', () => {
    const forms = allWords().flatMap((w) => formsOf(w.word, w.pos, w.mass).map((f) => ({ w, f }))), bad: string[] = []
    for (const w of allWords()) {
      const a = makeWord(w.id, 't0', 1).answer
      if (a.kind !== 'word') continue
      for (const { w: o, f } of forms) if (o.id !== w.id && !a.forms.includes(f) && f[0] === w.word[0] && ['right', 'form', 'spelling'].includes(judgeWord(a, f))) bad.push(`${f} for ${w.word}`)
      for (const t of TYPOS[w.word] ?? []) if (!['wrong', 'kin'].includes(judgeWord(a, t))) bad.push(`${t} for ${w.word}: ${judgeWord(a, t)}`)
      for (const f of a.forms) if (!isForm(f, w.word)) bad.push(`${f} isn’t ${w.word}`)
    }
    expect(bad).toEqual([])
    expect(Object.keys(TYPOS).filter((k) => !lex.words.has(`vo.${k}`))).toEqual([])
  })
})
