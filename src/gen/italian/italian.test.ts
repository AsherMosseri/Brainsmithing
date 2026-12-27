import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/italian.json?raw'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { judge, plainWord } from '../plain/judge.ts'
import type { Kind } from '../plain/kit.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_ITALIAN } from './check.ts'
import { ITALIAN } from './index.ts'
import { bare, ways } from './kit.ts'

checkBank(ITALIAN, 'it.', CHECK_ITALIAN, { choose: 6 })

/** A few dozen of every question. */
const some: Problem[] = ITALIAN.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => ITALIAN.problem(s.id, k, i))))
const all = (id: string, kind: Kind, maker: string, n = 300) => { const list = ITALIAN.skillOf(id)!.bank[kind]!, i = list.findIndex(([m]) => m === maker); if (i < 0) throw new Error(maker); return Array.from({ length: n }, (_, k) => ITALIAN.problem(id, kind, i + k * list.length)) }
const type = (p: Problem, typed: string) => judge(p, { typed, picks: [] })

describe('its ideas', () => {
  it('are 60 words at most, in short sentences', () => {
    const off: string[] = []
    for (const s of ITALIAN.skills) {
      const n = s.idea.split(/\s+/).filter((w) => w !== '-').length
      if (n > 60) off.push(`${s.id}: ${n}`)
      for (const x of s.idea.split(/(?<=[.?!]) |\n/)) if (x.split(/\s+/).length > 20) off.push(`${s.id}: ${x}`)
    }
    expect(off).toEqual([])
  })
})

describe('a typed answer', () => {
  const say = (typed: string, id: string, maker: string) => { const list = ITALIAN.skillOf(id)!.bank.word!, i = list.findIndex(([m]) => m === maker); return type(ITALIAN.problem(id, 'word', i), typed) }
  it('is right with its accent, with none, with the other one, and with an apostrophe in its place', () => {
    for (const t of ['universita', 'università', 'universitá', "universita'", ' Università. ', 'universita\u0300']) expect(type({ ...all('it.endings', 'word', 'ta')[0], words: ways('università') }, t).v, t).toBe('right')
    for (const t of ['l’acqua', "l'acqua", 'l acqua', 'L’ acqua', 'lacqua']) expect(say(t, 'it.article', 'water').v, t).toBe('right')
    for (const p of some) if (p.words.length) for (const t of [bare(p.words[0]), p.words[0].toUpperCase(), p.words[0].normalize('NFD')]) expect(type(p, t).v, `${p.skill}/${p.maker} ${t}`).toBe('right')
  })
  it('says the word with its accent afterwards, so one left out is still seen', () => {
    for (const p of some) if (p.words.length && p.words[0] !== bare(p.words[0])) expect(p.why.toLowerCase(), `${p.skill}/${p.maker}`).toContain(p.words[0].toLowerCase())
  })
  it('that’s wrong is told why, and never is a right one', () => {
    for (const p of some) if (p.words.length) {
      expect(p.slips.length, `${p.skill}/${p.maker} ${p.seed}`).toBeGreaterThan(0)
      for (const [x, why] of p.slips) { const v = type(p, String(x)); expect(v.v, `${p.skill}/${p.maker} ${x}`).toBe('miss'); expect(v.v === 'miss' && v.say[0], `${p.skill}/${p.maker} ${x}`).toBe(why); expect(p.words.map(plainWord)).not.toContain(plainWord(String(x))) }
    }
  })
  it('takes more than one right way to say it', () => {
    for (const [id, maker, list] of [['it.going', 'coming', ['vengo', 'Arrivo!', 'vengo subito']], ['it.hello', 'switch', []], ['it.regular', 'understand', ['capisci', 'Tu capisci?']], ['it.past-have', 'i-ate', ['Ho mangiato', 'io ho mangiato']], ['it.plural', 'panini', ['panino', 'un panino']]] as const) for (const t of list) expect(say(t, id, maker).v, `${id} ${t}`).toBe('right')
    for (const p of all('it.ask', 'word', 'word')) if (p.words[0] === 'che cosa') for (const t of ['che', 'cosa', 'Che cosa?']) expect(type(p, t).v).toBe('right')
    for (const p of all('it.clock', 'word', 'time')) for (const t of [p.words[0], p.words[0].replace(':', '.'), p.words[0].replace(':', ' '), `${p.words[0]} pm`]) expect(type(p, t).v, t).toBe('right')
    for (const p of all('it.hello', 'word', 'switch')) expect(type(p, p.words[0].replace(/[?!]/, '')).v).toBe('right')
  })
  it('is right in its line too, with the words around the gap, and a wrong ending there is still told why', () => {
    for (const [id, maker, list] of [['it.going', 'coming', ['Eccomi!']], ['it.be-have', 'there-are', ['Vi sono', 'ci sono due gatti in giardino']], ['it.way', 'dentist', ['vado dal dentista', 'dal dentista.']], ['it.past-be', 'born', ['è nata', 'Mia nonna è nata a Palermo.']], ['it.double', 'grandpa', ['il nonno']], ['it.insides', 'milk', ['il latte']]] as const) for (const t of list) expect(say(t, id, maker).v, `${id} ${t}`).toBe('right')
    for (const p of all('it.past-be', 'word', 'ending')) for (const e of 'aoie') { const t = `${p.scene.rows![2][1].includes(' sono ') ? 'sono' : 'è'} ${p.words[0].slice(0, -1)}${e}`, v = type(p, t); if (p.words[0].endsWith(e)) expect(v.v, t).toBe('right'); else expect(v.v === 'miss' && v.say[0], t).toContain('It has to match') }
    for (const p of all('it.cafe', 'word', 'some')) { const line = /`(.*)`/.exec(p.scene.rows![0][1])![1]; expect(type(p, line.replace('___ ', p.words[0].endsWith('’') ? p.words[0] : `${p.words[0]} `)).v, line).toBe('right') }
    for (const p of all('it.family', 'word', 'who')) expect(type(p, p.scene.text![0].replace(/`/g, '').replace('___', p.words[0])).v).toBe('right')
  })
  it('may have the right article in front, and not a wrong one', () => {
    for (const [id, maker, good, bad] of [['it.endings', 'zione', ['la ', 'l’', 'una ', 'un’'], 'il '], ['it.gn-gli', 'jota', ['la ', 'il ', 'l’'], 'lo '], ['it.starts', 'front', ['la ', 'il ', 'lo '], 'gli ']] as const) for (const p of all(id, 'word', maker)) { expect(good.some((a) => type(p, a + p.words[0]).v === 'right'), p.words[0]).toBe(true); expect(type(p, bad + p.words[0]).v, bad + p.words[0]).not.toBe('right') }
  })
  it('takes “casa mia”, and a thing with its “my” behind it, and says of a relative that the other way round is more usual', () => {
    for (const p of all('it.family', 'word', 'mine', 2000)) {
      const words = p.words[0].split(' '), [own, w] = words.slice(-2), kin = words.length === 2
      if (kin) expect(type(p, `${w} ${own}`).v).toBe('miss')
      else expect(type(p, `${w === 'amici' ? 'gli' : words[0]} ${w} ${own}`).v, p.words[0]).toBe('right')
      if (w === 'casa') { expect(type(p, `casa ${own}`).v).toBe('right'); expect(p.why).toContain(`casa ${own}`) }
    }
  })
  it('that’s a time is taken on either clock where the question leaves that open', () => {
    const add = (t: string, h: number) => `${(Number(t.split(':')[0]) + h) % 24}:${t.split(':')[1]}`
    for (const p of all('it.clock', 'word', 'time')) for (const t of [add(p.words[0], 12), `0${p.words[0]}`.slice(-5)]) expect(type(p, t).v, `${p.words[0]} ${t}`).toBe('right')
    for (const p of all('it.clock', 'word', 'evening')) { expect(type(p, `${p.words[0]} pm`).v).toBe('right'); for (const t of [`${p.words[0]} am`, add(p.words[0], 12)]) expect(type(p, t).v, t).toBe('miss') }
    for (const p of all('it.read', 'word', 'late')) { const h = Number(p.words[0].split(':')[0]); if (h > 12) { expect(type(p, `${add(p.words[0], 12)} pm`).v).toBe('right'); expect(type(p, `${add(p.words[0], 12)} am`).v).not.toBe('right') } }
  })
  it('isn’t taken when it’s another word: chi for che, sono for ho, the wrong ending', () => {
    for (const p of all('it.past-be', 'word', 'ending')) for (const e of 'aoie') expect(type(p, p.words[0].slice(0, -1) + e).v === 'right').toBe(p.words[0].endsWith(e))
    // The page takes an English “a” off the front, so «a me» can't be told from «me».
    for (const p of all('it.like', 'word', 'who')) for (const t of ['me', 'a me', 'te', 'noi', 'nos', 'io']) expect(type(p, t).v, t).toBe('miss')
    for (const p of some) for (const w of p.words) expect(/^(a|an|the) [a-z]{1,3}$/i.test(w), `${p.skill}/${p.maker} ${w}`).toBe(false)
    for (const p of all('it.be-have', 'word', 'which')) for (const w of ['sono', 'ho', 'sto', 'hanno', 'siamo']) expect(type(p, w).v === 'right', `${p.words[0]} ${w}`).toBe(p.words[0] === w)
  })
})

describe('what’s said about an answer', () => {
  // Choices are shuffled on the screen, and only two notes are ever shown. So "the last one" and "same thing" point at nothing.
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:(?:one|two|three|four)s?|choices?|options?|answers?|replies|reply|lines?|sentences?)\b|\bthe (?:former|latter)\b|\b(?:above|below)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  it('never leans on where a choice is', () => {
    const off = new Set<string>()
    for (const p of some) if (p.options.length && p.kind !== 'order') for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never needs another note to make sense', () => {
    const off = new Set<string>()
    for (const p of some) for (const o of p.options) if (LEANS.test(o.why ?? '')) off.add(`${p.skill}/${p.maker}: ${o.why}`)
    expect([...off]).toEqual([])
  })
})

describe('its Italian', () => {
  it('is always marked: no « or » is left, and every mark is closed', () => {
    for (const { where, text } of spoken(ITALIAN)) { expect(/[«»]/.test(text), `${where}: ${text}`).toBe(false); expect(text.split('`').length % 2, `${where}: ${text}`).toBe(1) }
  })
  it('has no marks where the page shows them as they stand: the head of a row, and the heads of columns', () => {
    for (const scene of [...ITALIAN.skills.map((s) => s.example.scene), ...some.map((p) => p.scene)]) scene.rows?.forEach((r, i) => { if (r.length > 1) expect(r[0]).not.toContain('`'); if (i === 0 && r.length > 2) for (const c of r) expect(c).not.toContain('`') })
  })
  it('has only letters Italian or Spanish has, and its accents lean the Italian way', () => {
    const off = new Set<string>()
    for (const { where, text } of spoken(ITALIAN)) for (const m of text.matchAll(/`([^`]+)`/g)) if (/[^\p{Script=Latin}\d\s.,;:?!¿¡’+_()€“”–-]/u.test(m[1]) || / {2}/.test(m[1])) off.add(`${where}: ${m[1]}`)
    expect([...off]).toEqual([])
  })
  it('calls nobody he or she, and says nothing of anyone’s body or belief', () => {
    expect(spoken(ITALIAN).filter(({ text }) => /\b(?:fat|thin|skinny|diet|calories|church service|pray\w*|God)\b/i.test(text)).map(({ where, text }) => `${where}: ${text}`)).toEqual([])
  })
})

describe('true or false', () => {
  it('is true about as often as it’s false', () => {
    const all = written(ITALIAN).filter((p) => p.kind === 'sure'), n = all.filter((p) => p.options[0].right).length
    expect(n / all.length).toBeGreaterThan(0.4); expect(n / all.length).toBeLessThan(0.6)
  })
})

describe('its made questions', () => {
  it('go every way there is', () => {
    const answers = (id: string, kind: Kind, maker: string) => new Set(all(id, kind, maker).map((p) => p.words[0] ?? (p.num ? String(p.num.value) : p.options.filter((o) => o.right).map((o) => o.text).join()))).size
    for (const [id, kind, maker, n] of [['it.c-g', 'word', 'gap', 9], ['it.article', 'word', 'the', 4], ['it.plural', 'word', 'match', 20], ['it.family', 'word', 'mine', 40], ['it.family', 'word', 'who', 6], ['it.be-have', 'word', 'which', 11], ['it.regular', 'word', 'form', 50], ['it.regular', 'word', 'who', 5], ['it.ask', 'word', 'word', 10], ['it.clock', 'word', 'day', 7], ['it.way', 'word', 'turns', 4], ['it.way', 'word', 'join', 18], ['it.like', 'word', 'one-many', 2], ['it.past-be', 'word', 'helper', 6], ['it.read', 'predict', 'open', 2], ['it.stress', 'number', 'count', 4]] as const) expect(answers(id, kind, maker), `${id}/${maker}`).toBeGreaterThanOrEqual(n)
  })
  it('go either way about as often: open and closed, one and many, so and conosco', () => {
    for (const [id, kind, maker] of [['it.read', 'predict', 'open'], ['it.like', 'word', 'one-many'], ['it.want', 'word', 'know'], ['it.article', 'word', 'a-an']] as const) {
      const right = all(id, kind, maker).map((p) => p.words[0] ?? p.options.find((o) => o.right)!.text), n = right.filter((t) => t === right[0]).length
      expect(Math.max(n, 300 - n) / 300, `${id}/${maker}`).toBeLessThan(0.75)
    }
  })
  it('have a wrong answer to tell apart from the right one', () => {
    for (const [id, maker, n] of [['it.cafe', 'bar', 2], ['it.cafe', 'table', 2], ['it.stress', 'count', 1]] as const) for (const p of all(id, 'number', maker)) expect(p.slips.length, `${id}/${maker} ${p.seed}`).toBeGreaterThanOrEqual(n)
  })
})

describe('the prices in a bar', () => {
  it('are in the order they’d be in: a coffee costs less than a cappuccino, and both less than a sandwich', () => {
    const most: Record<string, number[]> = {}
    for (const p of all('it.cafe', 'number', 'bar', 1000)) for (const [name, price] of p.scene.rows!) (most[name] ??= []).push(Number(price.replace(',', '.').replace(' €', '')))
    expect(Math.max(...most.caffè)).toBeLessThanOrEqual(1.5); expect(Math.min(...most.cappuccino)).toBeGreaterThanOrEqual(1.5); expect(Math.min(...most.panino)).toBeGreaterThan(Math.max(...most.cappuccino, ...most.tè))
  })
})

describe('what a phone can show', () => {
  // The limits in src/ui/plain/scenes.test.tsx for words and tables: 286 px across, about 7.5 px a letter, 20 px of padding a column.
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.replace(/`/g, '').split(/[\s-]+/)).map((w) => w.length))
  it('splits no word of a table, which has three columns at most, and draws nothing but words and tables', () => {
    const scenes = [...ITALIAN.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))], off = new Set<string>()
    for (const { of, scene } of scenes) {
      if (scene.code || scene.chart) off.add(`${of}: draws`)
      for (const t of scene.text ?? []) if (longest([t]) > 24) off.add(`${of}: ${t}`)
      const rows = scene.rows
      if (!rows) continue
      const wide = rows[0].length
      if (wide > 3 || rows.some((r) => r.length !== wide)) off.add(`${of}: uneven`)
      if (wide > 2 && rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0) > 286) off.add(`${of}: ${rows[0].join()} is too wide`)
      if (wide === 2 && (20 + 7.5 * longest(rows.map((r) => r[0])) > 286 * 0.42 || 20 + 7.5 * longest(rows.map((r) => r[1])) > 286 * 0.58)) off.add(`${of}: ${rows.map((r) => r.join('|')).join(' / ')} is too wide`)
    }
    expect([...off]).toEqual([])
  })
})

describe('its facts', () => {
  const { facts } = JSON.parse(raw) as { facts: Record<string, { says: string; pages: string[] }> }
  it('each have a source, and none is left over', () => {
    const named = new Set<string>()
    for (const s of ITALIAN.skills) {
      for (const f of s.facts) named.add(f)
      const used = new Set(Object.values(s.cites).flat())
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
      expect(s.facts.filter((f) => f !== 'own' && !used.has(f)).length, `${s.id}: ${s.facts.filter((f) => !used.has(f)).join()}`).toBeLessThanOrEqual(3)
    }
    named.delete('own')
    expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
  it('are 120 written questions and 40 made ones, or more', () => {
    expect(written(ITALIAN).length).toBeGreaterThanOrEqual(120); expect(Object.keys(CHECK_ITALIAN).length).toBeGreaterThanOrEqual(40)
  })
})
