// Which words a screen reader is told are Italian or Spanish.

import { describe, expect, it } from 'vitest'
import { ITALIAN } from '../../gen/italian/index.ts'
import { LECTURA } from '../../gen/lectura/index.ts'
import { kindsOf, type Bank, type Problem } from '../../gen/plain/problem.ts'
import { ITALIAN_TONGUE as IT } from '../italian/tongue.ts'
import { LECTURA_TONGUE as ES } from '../lectura/tongue.ts'

const problems = (bank: Bank): Problem[] => bank.skills.flatMap((s) => kindsOf(s).flatMap((k) => Array.from({ length: s.bank[k]!.length * 20 }, (_, i) => bank.problem(s.id, k, i))))
const italian = problems(ITALIAN), spanish = problems(LECTURA)
/** Each marked word of a line, with what it's said as. */
const said = (s: string) => { const parts = s.split('`'); return parts.flatMap((x, i) => (i % 2 ? [`${x}: ${IT.marked(parts, i) ?? '?'}`] : [])) }

describe('the Italian page', () => {
  it('tells Italian from Spanish by what’s said around a word, by its letters, or by its list', () => {
    expect(said('`Ajo` is `aglio`, and `medalla` is `medaglia`.')).toEqual(['Ajo: es', 'aglio: it', 'medalla: es', 'medaglia: it'])
    expect(said('`Ci` is Spanish `nos`.')).toEqual(['Ci: it', 'nos: es'])
    expect(said('`Subir` in Spanish, `salire` in Italian. And Spanish `salir` is `uscire`.')).toEqual(['Subir: es', 'salire: it', 'salir: es', 'uscire: it'])
    expect(said('Whether Spanish has `ser` or `estar`, Italian has `essere`.')).toEqual(['ser: es', 'estar: es', 'essere: it'])
    expect(said('Spanish has the same trick with `sí` and `si`, and with `té` and `te`.')).toEqual(['sí: es', 'si: es', 'té: es', 'te: es'])
    expect(said('`Verdad` and `verità`')).toEqual(['Verdad: es', 'verità: it'])
    expect(said('Hours are plural, as in Spanish: `sono le tre`.')).toEqual(['sono le tre: it'])
    expect(said('What follows `ue`, at `1,30 €`')).toEqual(['ue: ?', '1,30 €: ?'])
  })
  it('goes by the head of a column or a row, and takes a bare cell only when it’s sure', () => {
    const table = [['Spanish', 'Italian', 'English'], ['hoja', '`foglia`', 'leaf']]
    expect([0, 1, 2].map((c) => IT.cell(table, 1, c))).toEqual(['es', undefined, undefined]); expect(IT.cell(table, 0, 0)).toBeUndefined()
    expect(IT.cell([['Spanish', '`planta`']], 0, 1)).toBe('es')
    const one = (c: string) => IT.cell([[c, 'x']], 0, 0)
    for (const c of ['io', 'lui, lei', 'il gatto nero', 'l’amico', 'Spingere', 'fare', 'Pizza margherita', 'caffè', 'sabato']) expect(one(c), c).toBe('it')
    for (const c of ['mi gato', 'me gusta el mar', 'a Marco le gusta leer']) expect(one(c), c).toBe('es')
    for (const c of ['where', 'When are you coming back?', 'I like cats', 'the bridge', 'nono, ninth', 'Olio is', 'It means', 'still water', '3:15']) expect(one(c), c).toBeUndefined()
  })
  it('never says Spanish of what’s to be typed in Italian, or Italian of a word with a letter Italian hasn’t got', () => {
    let typed = 0
    for (const p of italian) {
      const { typed: lang } = IT.whole(p)
      if (lang === 'it') { typed++; expect(said(`\`${p.words[0]}\``), p.ask).toEqual([`${p.words[0]}: it`]) }
      if (/English/.test(p.ask) || p.kind !== 'word') expect(lang, p.ask).toBeUndefined()
    }
    expect(typed).toBeGreaterThan(500)
    for (const p of italian) for (const line of [p.why, p.ask, ...p.options.map((o) => o.text), ...(p.scene.text ?? [])]) for (const x of said(line)) if (/[ñáíóú¿¡]/i.test(x)) expect(x, line).toMatch(/: es$/)
  })
  it('says Spanish of every Spanish cell', () => {
    let n = 0
    for (const { scene: { rows } } of [...italian, ...ITALIAN.skills.map((s) => s.example)]) rows?.forEach((r, i) => { if (r[0] === 'Spanish' && r.length === 2) { n++; expect(IT.cell(rows, i, 1)).toBe('es') } })
    expect(n).toBeGreaterThan(100)
  })
})

describe('the Spanish reading page', () => {
  it('says Spanish of a text and of what’s marked, and leaves English questions and choices alone', () => {
    expect(ES.cell([['Hola.']], 0, 0)).toBe('es'); expect(ES.marked(['', 'hola', ''], 1)).toBe('es')
    const of = (id: string) => spanish.filter((p) => p.skill === id)
    for (const p of of('es.r.gist')) expect(ES.whole(p)).toEqual({})
    expect(of('es.r.whole').some((p) => ES.whole(p).ask === 'es' && (p.kind === 'sure' || ES.whole(p).options === 'es'))).toBe(true)
    for (const p of spanish) {
      const { ask, options, typed } = ES.whole(p)
      if (/^¿/.test(p.ask)) expect(ask, p.ask).toBe('es')
      if (/^(What|Which|Who|How|Here|Type|It|The) /.test(p.ask)) expect(ask, p.ask).toBeUndefined()
      if (p.kind === 'sure') expect(options).toBeUndefined()
      if (/English|with numbers/.test(p.ask) || p.kind !== 'word') expect(typed, p.ask).toBeUndefined(); else expect(typed, p.ask).toBe('es')
    }
  })
})
