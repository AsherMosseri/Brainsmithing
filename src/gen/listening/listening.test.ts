// What every lesson by ear is held to: enough of each kind, nothing that gives
// itself away, keys that are judged right however they're written, wrong
// choices that can be told apart by ear, and Spanish verbs as the app's own
// conjugator makes them.

import { describe, expect, it } from 'vitest'
import { earPage } from '../../subjects/listening/course.ts'
import { ITALIAN } from '../italian/index.ts'
import { LECTURA } from '../lectura/index.ts'
import { command, form, gerund, participle, type Person, type Tense } from '../spanish/conjugate.ts'
import { SKILLS as SPANISH } from '../spanish/index.ts'
import { isWord } from '../spanish/words.ts'
import { OIDO } from './es/index.ts'
import { ORECCHIO } from './it/index.ts'
import { kindsOf, shapes, TALK, type Skill } from './kit.ts'
import { EARS } from './listening.ts'
import { apart } from './judge.ts'
import { bare, TONGUES, toks } from './tongues.ts'

const PAGES = [earPage('spanish-by-ear', OIDO, 'es'), earPage('italian-by-ear', ORECCHIO, 'it')] as const
const [ES, IT] = PAGES
const count = (s: string) => s.replace(/`/g, '').split(/\s+/).filter((w) => w && w !== '-').length
const plainly = (s: string) => bare(s.toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trim()
/** Everything the voice may say or a choice may show in the language. */
const spoken = (s: Skill): string[] => [...s.examples.map((x) => x[0]), ...s.lines.flatMap((l) => [l.say, ...l.which]), ...s.talks.flatMap((t) => t.say)]

describe.each(PAGES.map((p) => [p.course.name, p] as const))('%s', (_, page) => {
  const { bank, course, lang } = page
  it('has its skills under its own prefix, each with a short idea, a hint and two examples', () => {
    const { prefix } = EARS.find((e) => e.screen === course.name)!
    expect(new Set(bank.skills.map((s) => s.id)).size).toBe(bank.skills.length)
    for (const s of bank.skills) {
      expect(s.id.startsWith(prefix), s.id).toBe(true); expect(count(s.idea), s.id).toBeLessThanOrEqual(60); expect(s.title.length, s.title).toBeLessThanOrEqual(32)
      expect(s.hint, s.id).toMatch(/[.?]”?$/); expect(s.examples).toHaveLength(2)
      for (const x of [s.idea, s.hint, ...s.lines.map((l) => l.why), ...s.talks.flatMap((t) => t.asks.map((a) => a.why))]) { expect((x.split('`').length - 1) % 2, x).toBe(0); expect(x, s.id).not.toMatch(/[‹›«»#|]| — |streak|points\b|great job/) }
    }
  })
  it('has eight things or more to hear in each, and a mix of kinds in every lesson', () => {
    for (const s of bank.skills) {
      const n = Object.fromEntries(kindsOf(s).map((k) => [k, shapes(s, k)]))
      if (s.talks.length) { expect(s.talks, s.id).toHaveLength(3); expect(s.lines, s.id).toHaveLength(3); expect(s.talks.length * 3 + s.lines.length).toBeGreaterThanOrEqual(8) }
      else { expect(s.lines.length, s.id).toBeGreaterThanOrEqual(8); expect(n.which, s.id).toBeGreaterThanOrEqual(4); expect(n.means, s.id).toBeGreaterThanOrEqual(3) }
      for (const name of ['a', 'b', 'c', 'd']) expect(new Set(page.cat.lessonAsks(s.id, name).map((a) => a.kind)).size, s.id).toBeGreaterThanOrEqual(4)
    }
  })
  it('gives every choice question one right answer, three or four choices, all different', () => {
    for (const s of bank.skills) for (const k of kindsOf(s)) for (let i = 0; i < shapes(s, k); i++) {
      const p = bank.problem(s.id, k, i)
      if (k === 'gap' || k === 'type') { expect(p.options).toEqual([]); continue }
      expect(p.options.filter((o) => o.right).map((o) => o.text), p.key).toEqual([p.key])
      expect(p.options.length, `${s.id}: ${p.key}`).toBeGreaterThanOrEqual(3); expect(p.options.length).toBeLessThanOrEqual(4)
      expect(new Set(p.options.map((o) => o.text.toLowerCase())).size, p.key).toBe(p.options.length)
    }
  })
  it('doesn’t give the right one away by how long it is', () => {
    for (const kinds of [['means'], [...TALK]] as const) {
      let longest = 0, all = 0
      for (const s of bank.skills) for (const k of kindsOf(s).filter((x) => (kinds as readonly string[]).includes(x))) for (let i = 0; i < shapes(s, k); i++) {
        const { options } = bank.problem(s.id, k, i), right = options.find((o) => o.right)!.text.length
        all++; if (options.every((o) => o.right || o.text.length < right)) longest++
      }
      expect(longest / all, `${kinds[0]}: ${longest} of ${all}`).toBeLessThan(0.42)
    }
  })
  it('judges every key right as it’s written, without capitals, marks or accents, and with the words around a gap', () => {
    for (const s of bank.skills) s.lines.forEach((l, i) => {
      for (const kind of ['gap', 'type'] as const) {
        const p = bank.problem(s.id, kind, i), say = (typed: string) => course.judge(p, { typed })
        for (const x of [p.key, ...p.also, l.say]) expect(say(x), `${s.id}: ${x}`).toEqual({ v: 'right', printed: [] })
        expect(say(p.key.toUpperCase().replace(/[^\p{L}\p{N}’ ]/gu, ' ')).v, p.key).toBe('right')
        // Without its accent a verb may be another word: that's asked about, and never counted.
        expect(['right', 'form'], p.key).toContain(say(bare(p.key)).v)
        if (lang === 'it') expect(['right', 'form'], p.key).toContain(say(p.key.replace(/([a-z])\1/g, '$1')).v)
        else expect(say(p.key.replace(/v/g, 'b').replace(/ll/g, 'y').replace(/z/g, 's')).v, p.key).toBe('right')
      }
    })
  }, 60_000)
  it('only offers what can be told apart by ear', () => {
    const near: string[] = []
    for (const s of bank.skills) s.lines.forEach((l, i) => {
      const p = bank.problem(s.id, 'type', i)
      for (const w of l.which) {
        const v = course.judge(p, { typed: w }).v
        // An accent left out is asked about when it's typed. By ear, the weight of the word tells the two apart.
        if (v !== 'miss' && !(v === 'form' && lang === 'es')) near.push(`${l.say} | ${w}: ${v}`)
      }
    })
    expect(near).toEqual([])
  })
  it('has no two choices that run together into the same sounds: somos tres en, somos trece en', () => {
    const { sound } = TONGUES[lang], by = (s: string) => sound(s.toLowerCase().replace(/[^\p{L}]/gu, '')).replace(/n+(?=m)/g, '').replace(/(.)\1+/g, '$1'), near: string[] = []
    for (const s of bank.skills) for (const l of s.lines) for (const w of l.which) if (by(w) === by(l.say) && bare(w) === w && bare(l.say) === l.say) near.push(`${l.say} | ${w}`)
    expect(by('Somos tres en el salón')).toBe(by(lang === 'es' ? 'Somos trece en el salón' : 'Somos tres enel salón')); expect(near).toEqual([])
    // An n before m can’t be told from the m: hablen más.
    expect(by('Hablen más')).toBe(by('Hable más'))
  })
  it('can’t be answered without listening, by taking the sentence most like the other two, or the one least like them', () => {
    const words = (s: string) => s.toLowerCase().match(/\p{L}+/gu) ?? []
    /** How far each sentence is from the others, counted in words or in letters, and how often taking the nearest or the farthest is right. */
    const guess = (lines: readonly Skill['lines'][number][], by: 'words' | 'letters') => {
      let near = 0, far = 0
      for (const l of lines) {
        const all = [l.say, ...l.which], known = [...new Set(all.flatMap(words))], short = all.map((s) => (by === 'words' ? words(s).map((w) => String.fromCharCode(97 + known.indexOf(w))).join('') : s.toLowerCase()))
        const off = short.map((x) => short.reduce((n, y) => n + apart(x, y), 0)), least = Math.min(...off), most = Math.max(...off)
        if (off[0] === least) near += 1 / off.filter((x) => x === least).length
        if (off[0] === most) far += 1 / off.filter((x) => x === most).length
      }
      return { near: near / lines.length, far: far / lines.length }
    }
    const asked = (s: Skill) => s.lines.filter((l) => l.which.length), { near, far } = guess(bank.skills.flatMap(asked), 'words')
    for (const x of [near, far]) { expect(x, `${near} and ${far}`).toBeGreaterThan(0.25); expect(x, `${near} and ${far}`).toBeLessThan(0.45) }
    expect(guess(bank.skills.flatMap(asked), 'letters').near).toBeLessThan(0.45)
    // Nor more than half the time in any one lesson.
    for (const s of bank.skills) if (asked(s).length >= 7) { const g = guess(asked(s), 'words'); expect(Math.max(g.near, g.far), s.id).toBeLessThanOrEqual(0.5) }
  })
  it('takes a talk of a fair length, a sentence at a time, with the point asked first', () => {
    const [least, most] = lang === 'es' ? [40, 90] : [30, 70]
    for (const s of bank.skills) for (const t of s.talks) {
      const n = count(t.say.join(' '))
      expect(n, t.say[0]).toBeGreaterThanOrEqual(least); expect(n, t.say[0]).toBeLessThanOrEqual(most)
      for (const line of t.say) expect(count(line), line).toBeLessThanOrEqual(20)
      for (const a of t.asks) { expect(a.ask, a.ask).toMatch(/\?$/); expect(a.wrong, a.ask).toHaveLength(3); expect(a.why, a.ask).not.toBe('') }
    }
  })
  it('says why in every line, and nothing twice, here or anywhere else in the app', () => {
    const mine = bank.skills.flatMap((s) => [...s.examples.map((x) => x[0]), ...s.lines.map((l) => l.say), ...s.talks.flatMap((t) => t.say)]), all = mine.map(plainly).filter((x) => x.split(' ').length > 2)
    expect(mine.filter((x, i) => mine.indexOf(x) !== i)).toEqual([])
    const theirs = ` ${plainly(JSON.stringify([SPANISH, LECTURA.skills, ITALIAN.skills]).replace(/[«»¦~()[\]{}<>|]|\\n/g, ' '))} `
    expect(all.filter((x) => theirs.includes(` ${x} `))).toEqual([])
    for (const s of bank.skills) for (const l of s.lines) expect(l.why, l.say).not.toBe('')
  })
  it('writes numbers as words, so every voice reads them alike', () => {
    for (const s of bank.skills) for (const x of spoken(s)) expect(x).not.toMatch(/\d/)
  })
})

// ---------- the Spanish verbs ----------

/** Words here that the Spanish page hasn't got, each with what it is. A verb is `form=infinitive tense person`, and has to come out of the conjugator. */
const VERBS = `acampar=acampar inf; ajustamos=ajustar pret nosotros; alcanza=alcanzar pres él; anota=anotar do; aparece=aparecer pres él; asomó=asomar pret él; caben=caber pres ellos; calló=callar pret él; cancelamos=cancelar pret nosotros
canceló=cancelar pret él; cansó=cansar pret él; cargar=cargar inf; cobraron=cobrar pret ellos; despedir=despedir inf; dura=durar pres él; empacado=empacar part; entregado=entregar part; equivocado=equivocar part; evitó=evitar pret él; firmar=firmar inf; firmaron=firmar pret ellos
firme=firmar subj él; firmé=firmar pret yo; firmó=firmar pret él; funciona=funcionar pres él; imagina=imaginar pres él; imagino=imaginar pres yo; informa=informar pres él; jala=jalar do; lloró=llorar pret él; mover=mover inf; programado=programar part; resulta=resultar pres él; saludó=saludar pret él`
const OTHERS = `abrigo abril adentro aeropuerto agosto ah ajedrez andén apenas asiento asientos atención avenida bar barrio bebé boda bolsas botón cadena calculadora campaña campo cancha capucha centavos ciento cita clave clientes club clínica consulta costo cuarenta cuatrocientos curso
dental departamento desastre destino diario diecinueve diecisiete directora doscientas doscientos dueña edificio elevador encárgate enfrente escaleras estaciones estación estimados excursión experiencia extensión exámenes familia febrero fecha festivo firma frenos fuerte
garaje gasolinera gris herramientas hola horarios horno hospital hotel humo iglesia italiano jefe letrero letreros linterna llantas mayo metro mitad molestias nevaba nevar normales noventa nueces número ochenta oferta oficina oso osos panadería papeles paraguas pasajeros pasos patio
pesos piezas pluma portugués precio principal propia puente puntos queso quinientas quinientos renta retraso reúnen rodilla seiscientas seiscientos selección sesenta setecientos setenta siguiente sillón siquiera sombrero taller taquilla tardo teatro tobillo tono torcí trescientos
vaca veintidós veintisiete veintiséis veintitrés viento volcán volumen vuelo árbol`

const table = VERBS.trim().split(/\s*[;\n]\s*/).map((x) => { const [w, as] = x.split('='); return [w, as.split(' ')] as const })
/** Regular -ar verbs that the conjugator won't guess at, since their o or e might change. These don't: the Real Academia's dictionary conjugates each like amar. */
const LIKE_AMAR = /^(anot|asom|cancel|cobr|equivoc|funcion|inform|llor)ar$/
const AMAR: Readonly<Record<string, string>> = { 'do ': 'a', 'pret él': 'ó', 'pret nosotros': 'amos', 'pret ellos': 'aron', 'pres él': 'a', 'part ': 'ado' }
const made = ([verb, tense, who]: readonly string[]): string => (LIKE_AMAR.test(verb) ? verb.slice(0, -2) + AMAR[`${tense} ${who ?? ''}`] : tense === 'inf' ? verb : tense === 'ger' ? gerund(verb) : tense === 'part' ? participle(verb) : tense === 'do' ? command(verb, 'tú', who ?? '') : form(verb, tense as Tense, who as Person))

it('conjugates every verb it says as the app’s own conjugator does', () => {
  for (const [w, as] of table) expect(made(as), w).toBe(w)
})
it('says no Spanish word that isn’t on the Spanish page or on the list here', () => {
  const listed = new Set([...table.map((x) => x[0]), ...OTHERS.trim().split(/\s+/)]), used = new Set<string>(), off = new Set<string>()
  for (const s of OIDO.skills) for (const x of spoken(s)) for (const [i, w] of [...x.matchAll(/\p{L}+/gu)].map((m) => [m.index, m[0]] as const)) {
    const low = w.toLowerCase()
    // A name, in the middle of a sentence.
    if (low !== w && i > 2 && !/[.!?:]\s*[¿¡]?$/.test(x.slice(0, i))) continue
    if (listed.has(low)) used.add(low); else if (!isWord(low)) off.add(low)
  }
  expect([...off].sort()).toEqual([]); expect([...listed].filter((w) => !used.has(w))).toEqual([])
})
it('asks about every verb that an accent alone tells from another word', () => {
  const off = new Set<string>()
  for (const s of OIDO.skills) for (const x of spoken(s)) for (const t of toks(x, TONGUES.es)) if (/[óé]$/.test(t.k) && t.k.length > 2 && isWord(bare(t.k)) && !TONGUES.es.pairs.has(bare(t.k)) && !/^(qué|sólo)$/.test(t.k)) off.add(t.k)
  expect([...off]).toEqual([])
})
it('never offers “you” for a verb that ends in n: that’s all of you, as well as they', () => {
  const off = OIDO.skills.flatMap((s) => s.lines.flatMap((l) => (/^They\b/.test(l.en) ? l.means.filter((m) => /^You\b/.test(m)).map((m) => `${l.say} | ${m}`) : [])))
  expect(off).toEqual([])
})
it('counts what’s there', () => {
  const of = (p: typeof ES) => [p.bank.units.length, p.bank.skills.length, p.bank.skills.reduce((n, s) => n + s.lines.length, 0), p.bank.skills.reduce((n, s) => n + s.talks.length, 0), p.bank.skills.reduce((n, s) => n + kindsOf(s).reduce((m, k) => m + shapes(s, k), 0), 0)]
  expect([of(ES), of(IT)]).toMatchInlineSnapshot(`
    [
      [
        6,
        30,
        240,
        15,
        898,
      ],
      [
        4,
        18,
        144,
        9,
        541,
      ],
    ]
  `)
})
