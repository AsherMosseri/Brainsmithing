import { describe, expect, it } from 'vitest'
import raw from '../../../data/lessons/lectura.json?raw'
import { checkBank, spoken, written } from '../plain/check/checks.ts'
import { judge } from '../plain/judge.ts'
import type { Scene } from '../plain/kit.ts'
import { kindsOf, type Problem } from '../plain/problem.ts'
import { CHECK_LECTURA } from './check.ts'
import { plainly } from './help.ts'
import { LECTURA } from './index.ts'
import { isSpanish, tongue } from './tongue.ts'

checkBank(LECTURA, 'es.r.', CHECK_LECTURA, { choose: 43 })

const words = (s: string): number => s.split(/\s+/).filter((w) => w && w !== '-').length
/** A few dozen of every question. */
const some: Problem[] = LECTURA.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 40 }, (_, i) => LECTURA.problem(s.id, k, i))))
const scenes: { of: string; scene: Scene }[] = [...LECTURA.skills.map((s) => ({ of: s.id, scene: s.example.scene })), ...some.map((p) => ({ of: `${p.skill}/${p.maker}`, scene: p.scene }))]
const TOPICS = LECTURA.skills.filter((s) => s.bank.word?.some(([n]) => n === 'gap'))

describe('its lessons', () => {
  it('open with 60 words at most, one thing to a sentence', () => {
    for (const s of LECTURA.skills) {
      expect(words(s.idea), s.id).toBeLessThanOrEqual(60)
      for (const x of s.idea.split(/(?<=[.?!][”`]?) /)) expect(words(x), `${s.id}: ${x}`).toBeLessThanOrEqual(22)
    }
  })
  it('show a text in the example, and what to see in it', () => {
    for (const s of LECTURA.skills) { expect(s.example.scene.rows, s.id).toBeDefined(); expect(s.example.notes.length, s.id).toBeGreaterThanOrEqual(3) }
  })
})

describe('what a phone can show', () => {
  const longest = (cells: readonly string[]) => Math.max(...cells.flatMap((c) => c.replace(/`/g, '').split(/[\s-]+/)).map((w) => w.length))
  it('is a text in short lines, 110 words at most, and three narrow columns at most', () => {
    const off = new Set<string>()
    for (const { of, scene } of scenes) {
      if (scene.code || scene.chart) off.add(`${of}: draws`)
      const rows = scene.rows ?? [], wide = Math.max(0, ...rows.map((r) => r.length)), all = words(rows.flat().join(' '))
      if (all > 110) off.add(`${of}: ${all} words`)
      for (const r of rows) for (const c of r) if (words(c) > 40) off.add(`${of}: a line of ${words(c)}`)
      if (wide > 3 || (wide > 2 && rows.some((r) => r.length !== wide))) off.add(`${of}: ${wide} columns`)
      if (wide === 3 && rows[0].reduce((n, _, c) => n + 20 + 7.5 * longest(rows.map((r) => r[c])), 0) > 286) off.add(`${of}: too wide`)
      const two = rows.filter((r) => r.length === 2)
      if (wide === 2 && (20 + 7.5 * longest(two.map((r) => r[0])) > 286 * 0.42 || 20 + 7.5 * longest(two.map((r) => r[1])) > 286 * 0.58)) off.add(`${of}: a word too long for its column`)
      if (wide === 1 && longest(rows.flat()) > 24) off.add(`${of}: a word too long`)
    }
    expect([...off]).toEqual([])
  })
})

describe('its two languages', () => {
  it('stay apart: a text is Spanish, what’s said about it is English', () => {
    const off = new Set<string>()
    // Two English marks, "a" and "me", are Spanish words too, so a line of two words says nothing.
    for (const { of, scene } of scenes) if (scene.rows && words(scene.rows.flat().join(' ')) > 6 && !/^es\.r\.numbers/.test(of) && !isSpanish(scene.rows.flat().join(' '))) off.add(`${of}: ${scene.rows.flat().join(' ')}`)
    for (const s of LECTURA.skills) for (const t of [s.idea, s.hint, ...s.example.notes]) if (isSpanish(t)) off.add(`${s.id}: ${t}`)
    for (const p of some) for (const t of [p.why, p.then ?? '', p.look ?? '', ...(p.scene.text ?? []), ...p.options.map((o) => o.why ?? '')]) if (isSpanish(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('ask in English first and mostly in Spanish at the end', () => {
    const share = (n: number) => { const own = new Set(LECTURA.units[n].skills.map((s) => s.id)), ps = written(LECTURA).filter((p) => own.has(p.skill)); return ps.filter((p) => tongue(p).ask).length / ps.length }
    for (const n of [0, 1, 2, 3]) expect(share(n), `unit ${n + 1}`).toBe(0)
    expect(share(4)).toBeGreaterThan(0.5); expect(share(5)).toBeGreaterThan(0.8)
  })
  it('have their Spanish marks: ¿ with ? and ¡ with !', () => {
    const off = spoken(LECTURA).filter(({ text }) => { const n = (re: RegExp) => (text.match(re) ?? []).length; return n(/¿/g) > n(/\?/g) || n(/¡/g) > n(/!/g) }).map(({ where, text }) => `${where}: ${text}`)
    const rows = scenes.flatMap(({ of, scene }) => (scene.rows ?? []).flat().filter((c) => (c.match(/¿/g) ?? []).length !== (c.match(/\?/g) ?? []).length || (c.match(/¡/g) ?? []).length !== (c.match(/!/g) ?? []).length).map((c) => `${of}: ${c}`))
    expect([...new Set([...off, ...rows])]).toEqual([])
  })
  it('have their stops after a closing quotation mark, as Spanish has them, and also after “¿…?”', () => {
    const texts = [...scenes.flatMap(({ scene }) => (scene.rows ?? []).flat()), ...some.flatMap((p) => p.options.map((o) => o.text).filter((t) => isSpanish(t)))]
    expect([...new Set(texts)].filter((t) => /[.,]”|[?!…]”(?=$|\s+[¿¡“\p{Lu}])/u.test(t))).toEqual([])
  })
})

describe('its everyday words', () => {
  it('are about 300, each in a sentence that holds it', () => {
    expect(TOPICS).toHaveLength(9)
    const seen = new Set<string>()
    for (const s of TOPICS) { const i = s.bank.word!.findIndex(([n]) => n === 'gap'); for (let k = 0; k < 900; k++) { const p = LECTURA.problem(s.id, 'word', i + k * s.bank.word!.length); seen.add(`${s.id} ${p.words[0]}`); expect(p.scene.rows![0][0].split('___'), p.scene.rows![0][0]).toHaveLength(2) } }
    expect(seen.size).toBeGreaterThanOrEqual(300); expect(seen.size).toBeLessThanOrEqual(330)
  })
  it('can be typed with no accents and in capitals', () => {
    for (const p of some) if (p.kind === 'word') for (const w of p.words) for (const t of [plainly(w), w.toUpperCase(), ` ${w} `]) expect(judge(p, { typed: t, picks: [] }).v, `${p.skill}/${p.maker}: ${t}`).toBe('right')
  })
  it('never offer two meanings of the same word', () => {
    for (const p of some) if (p.maker === 'meaning') expect(new Set(p.options.map((o) => o.text)).size).toBe(4)
  })
})

describe('a right answer', () => {
  const ask = (id: string, kind: 'word', maker: string, holds: string): Problem => { const l = LECTURA.skillOf(id)!.bank[kind]!, i = l.findIndex(([n]) => n === maker); for (let k = 0; k < 2000; k++) { const p = LECTURA.problem(id, kind, i + k * l.length); if (`${p.scene.text?.[0] ?? ''} ${(p.scene.rows ?? []).flat().join(' ')} ${p.ask}`.includes(holds)) return p } throw new Error(holds) }
  const said = (p: Problem, typed: string) => judge(p, { typed, picks: [] }).v
  it('is taken in every way a teacher would take it', () => {
    for (const [id, maker, holds, ...ways] of [
      ['es.r.town', 'gap', 'to the island', 'barco', 'bote', 'barca'], ['es.r.town', 'gap', 'until you get to the river', 'derecho', 'directo'], ['es.r.money', 'gap', 'very expensive', 'caro', 'costoso'],
      ['es.r.weather', 'gap', 'the sunrise', 'amanecer', 'alba'], ['es.r.body', 'gap', 'old, but healthy', 'sano', 'saludable'], ['es.r.tech', 'gap', 'me an email', 'correo', 'correo electrónico'], ['es.r.work', 'gap', 'My boss', 'jefa', 'jefe'],
      ['es.r.food', 'gap', 'strawberries', 'fresas', 'frutillas'], ['es.r.feelings', 'gap', 'going to miss you', 'extrañar', 'echar de menos'], ['es.r.false-friends', 'real-one', 'for “fabric”', 'tela', 'la tela', 'tejido'],
      ['es.r.guess', 'shop', 'zapatería', 'zapatos', 'los zapatos', 'zapato'], ['es.r.guess', 'shop', 'florería', 'flores', 'las flores', 'la flor'], ['es.r.pasts', 'asleep', '___', 'dormían', 'dormian', 'estaban dormidos'],
    ] as const) { const p = ask(id, 'word', maker, holds); for (const w of ways) expect(said(p, w), `${holds}: ${w}`).toBe('right') }
  })
  it('is a time off either kind of clock, and never the wrong hour', () => {
    const p = ask('es.r.numbers', 'word', 'clock', 'Es un cuarto para las seis.')
    for (const w of ['5:45', '05:45', '5:45 pm', '5:45pm', '5:45 p.m.', '5:45 a. m.', '17:45', '5 45']) expect(said(p, w), w).toBe('right')
    for (const w of ['6:15', '6:45', '6:15 pm', '18:15', '16:45', '4:45']) expect(said(p, w), w).toBe('miss')
    const noon = ask('es.r.numbers', 'word', 'clock', 'Son diez para la una.')
    for (const w of ['12:50', '0:50', '00:50', '12:50 pm']) expect(said(noon, w), w).toBe('right')
    expect(said(noon, '1:10')).toBe('miss')
  })
  it('is never one of two: a word that’s too near isn’t offered as a wrong one', () => {
    const near: Readonly<Record<string, string>> = { vaso: 'cup', taza: 'glass', olla: 'pan', sartén: 'pot', cerca: 'next', próxima: 'near', carretera: 'street', calle: 'highway block', cuadra: 'street', parada: 'station', estación: 'stop', viaje: 'flight', vuelo: 'trip', cuenta: 'bill user', billete: 'check receipt', recibo: 'bill', cartera: 'bag', bolsa: 'wallet', tienda: 'market', mercado: 'store', descuento: 'savings', ahorros: 'discount', mareado: 'sick', enferma: 'dizzy', reunión: 'interview', entrevista: 'meeting', asustado: 'surprised nervous', nervioso: 'scared', sorprendido: 'scared', mensaje: 'email', correo: 'message', archivo: 'folder', carpeta: 'file', usuario: 'account', cargar: 'upload', subir: 'charge' }
    const met = new Set<string>()
    for (const s of TOPICS) for (const [kind, maker] of [['choose', 'meaning'], ['sure', 'is-it']] as const) {
      const l = s.bank[kind]!, i = l.findIndex(([n]) => n === maker)
      for (let k = 0; k < 1500; k++) {
        const p = LECTURA.problem(s.id, kind, i + k * l.length), es = /`([^`]+)`/.exec(p.ask)![1], bad = near[es]?.split(' ') ?? [], wrong = kind === 'choose' ? p.options.filter((o) => !o.right).map((o) => o.text) : p.options[0].right ? [] : [/“(.+)\.”$/.exec(p.ask)![1]]
        if (bad.length) met.add(es)
        for (const w of wrong) expect(bad, `${es}: ${w}`).not.toContain(w)
      }
    }
    expect([...met].sort()).toEqual(Object.keys(near).sort())
  })
})

describe('what’s said about an answer', () => {
  const PLACE = /\b(?:first|second|third|fourth|last|top|bottom|other|next|previous) (?:choices?|options?|answers?)\b|\bthe (?:former|latter)\b/i, LEANS = /^(?:same\b|so (?:is|are|do|does|did)\b|ditto\b|also\b)|\b(?:is|are|that’s) (?:right|good|true|fair) too\b/i
  it('never leans on where a choice is, or on another note', () => {
    const off = new Set<string>()
    for (const p of some) for (const t of [p.why, p.then ?? '', p.look ?? '', ...p.options.map((o) => o.why ?? '')]) if (PLACE.test(t) || LEANS.test(t)) off.add(`${p.skill}/${p.maker}: ${t}`)
    expect([...off]).toEqual([])
  })
  it('never calls the right answer a slip', () => {
    for (const p of some) for (const [x] of p.slips) if (p.num) expect(x).not.toBe(p.num.value); else expect(p.words.map(plainly), `${p.skill}/${p.maker} ${p.seed}`).not.toContain(plainly(String(x)))
  })
  it('never preaches', () => {
    const off = spoken(LECTURA).filter(({ text }) => /\b(?:remember to|make sure to|never forget|the moral|lesson here)\b/i.test(text)).map(({ where, text }) => `${where}: ${text}`)
    expect(off).toEqual([])
  })
})

describe('its made questions', () => {
  const all = (id: string, kind: 'choose' | 'predict' | 'sure' | 'all', maker: string) => { const l = LECTURA.skillOf(id)!.bank[kind]!, i = l.findIndex(([n]) => n === maker); return Array.from({ length: 300 }, (_, k) => LECTURA.problem(id, kind, i + k * l.length)) }
  it('go either way', () => {
    for (const [id, kind, maker] of [['es.r.food', 'sure', 'is-it'], ['es.r.false-friends', 'sure', 'friend-or-not'], ['es.r.pasts', 'predict', 'already']] as const) {
      const right = all(id, kind, maker).map((p) => p.options.find((o) => o.right)!.text), n = right.filter((t) => t === right[0]).length
      expect(new Set(right).size, id).toBe(2); expect(Math.max(n, 300 - n) / 300, id).toBeLessThan(0.7)
    }
  })
  it('have one to four that fit', () => {
    for (const [id, maker] of [['es.r.food', 'sort-them'], ['es.r.pasts', 'push'], ['es.r.opinion', 'sort']] as const) expect(new Set(all(id, 'all', maker).map((p) => p.options.filter((o) => o.right).length))).toEqual(new Set([1, 2, 3, 4]))
  })
})

describe('its facts', () => {
  const { read, facts } = JSON.parse(raw) as { read: string; facts: Record<string, { says: string; pages: string[] }> }
  it('each have a source, and none is left over', () => {
    const named = new Set<string>()
    for (const s of LECTURA.skills) {
      for (const f of s.facts) named.add(f)
      for (const [q, cites] of Object.entries(s.cites)) { expect(cites.length, `${s.id}/${q}`).toBeGreaterThan(0); for (const f of cites) if (f !== 'own') expect(s.facts, `${s.id}/${q}: ${f}`).toContain(f) }
    }
    named.delete('own')
    expect(read).toMatch(/^20\d\d-\d\d-\d\d$/); expect(Object.keys(facts).sort()).toEqual([...named].sort())
    for (const [id, f] of Object.entries(facts)) { expect(f.says.split(' ').length, id).toBeLessThanOrEqual(60); expect(f.pages.length, id).toBeGreaterThan(0); for (const url of f.pages) expect(url, id).toMatch(/^https:\/\/[a-z0-9.-]+\/[^ ]*$/) }
  })
  it('are 140 written questions and 50 made ones, or more', () => {
    expect(written(LECTURA).length).toBeGreaterThanOrEqual(140); expect(Object.keys(CHECK_LECTURA).length).toBeGreaterThanOrEqual(50)
  })
})
