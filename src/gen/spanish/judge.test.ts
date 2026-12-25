// What the judge says, and what it never says. Which answers are right is for
// scripts/spanish-answers.test.ts, with answers people typed.

import { describe, expect, it } from 'vitest'
import { rng } from '../../engine/rng.ts'
import { kindsOf, problem, SKILLS, skillOf } from './index.ts'
import { judge, LONGEST } from './judge.ts'
import type { Kind } from './kit.ts'
import { amount, keyAnswer, type Problem } from './make.ts'
import { glossary, isThing, rareIn, readings, tokens } from './words.ts'

function ask(id: string, kind: Kind, en: string): Problem {
  for (let i = 0; i < 4 * amount(skillOf(`es.g.${id}`)!, kind); i++) { const p = problem(`es.g.${id}`, kind, i); if ((p.en || p.shown).startsWith(en)) return p }
  throw new Error(`${id} ${kind} ${en}`)
}
const say = (p: Problem, typed: string) => { const v = judge(p, { typed }); return v.v === 'right' ? { v: v.printed.length ? 'note' : 'right', say: v.printed.join(' ') } : { v: v.v, say: v.say.join(' ') } }

describe('what’s typed around an answer', () => {
  const p = ask('present', 'say', 'We eat together')
  it('spaces, periods, capitals, dashes, pictures and what can’t be seen say nothing', () => {
    for (const x of ['  comemos juntos los domingos ', 'COMEMOS JUNTOS LOS DOMINGOS.', '¡Comemos juntos los domingos!!!', 'Comemos juntos los domingos 🙂', 'Comemos juntos los domingos 👨‍👩‍👧', 'Comemos\u200b juntos\u00a0los domingos', 'Comemos juntos — los domingos', '- Comemos juntos los domingos', 'Comemos juntos, los domingos…']) expect(say(p, x).v, x).toBe('right')
  })
  it('nothing but marks is nothing, and isn’t counted', () => {
    for (const x of ['.', '...', '¿?', '🙂', '—', '\u200b']) for (const kind of ['say', 'form', 'change', 'fix'] as const) expect(say(problem('es.g.preterite', kind, 0), x), x).toEqual({ v: 'form', say: 'There’s nothing to read there yet.' })
  })
  it('names every object has are words like any other, in every kind of question', () => {
    for (const x of ['constructor', '__proto__', 'toString', 'hasOwnProperty valueOf', 'watch __defineGetter__']) for (const kind of ['say', 'form', 'change', 'fix'] as const) for (const s of [SKILLS[0], SKILLS[9], SKILLS[30]]) if (kindsOf(s).includes(kind)) expect(['miss', 'unsure', 'form'], `${s.id} ${kind} ${x}`).toContain(say(problem(s.id, kind, 0), x).v)
    expect(glossary('constructor toString')).toEqual([]); expect(isThing('constructor')).toBe(false)
  })
  it('reads the first 200 letters of anything, and soon', () => {
    const long = 'comemos juntos los domingos y '.repeat(2000), from = performance.now()
    expect(LONGEST).toBe(200); expect(say(p, long).v).toBe('unsure')
    expect(performance.now() - from).toBeLessThan(1500)
  })
})

describe('a gap', () => {
  it('never counts a form of vos or vosotros', () => {
    for (const [id, en, forms] of [['stems', 'I always order', ['pedís']], ['stems', 'Can you help', ['podés', 'podéis']], ['stems', 'Do you remember', ['recordás', 'recordáis']], ['ser', 'Where are you', ['sos', 'sois']], ['routine', 'What time', ['te despertás', 'os despertáis']], ['would', 'What would you', ['haríais']]] as const) for (const x of forms) expect(say(ask(id, 'form', en), x), x).toMatchObject({ v: 'form', say: expect.stringMatching(/`vos`|Spain/) })
  })
  it('takes a name for what it is: Tomás isn’t a form of vos', () => {
    expect(say(ask('personal-a', 'say', 'Do you know my cousin'), 'conoces a mi primo tomás').v).toBe('right')
  })
  it('takes the whole sentence too, and another verb isn’t counted', () => {
    const p = ask('preterite', 'form', 'Did you see')
    expect(say(p, 'viste').v).toBe('right'); expect(say(p, '¿Viste mi mensaje?').v).toBe('right'); expect(say(p, 'leíste').v).toBe('form'); expect(say(p, 'vistes').v).toBe('miss')
    expect(say(ask('ordering', 'form', 'To go'), 'aquí').say).not.toContain('`to go`')
  })
})

describe('the reason', () => {
  const why = (id: string, en: string, typed: string) => { const { v, say: s } = say(ask(id, 'say', en), typed); expect(v, typed).toBe('miss'); return s }
  it('reads a form as the line’s own verb, tense and person', () => {
    expect(why('yo', 'I don’t know where', 'no sabo dónde está')).toMatch(/`saber`.*`sé`/); expect(why('yo', 'I don’t know where', 'no sabo dónde está')).not.toMatch(/`ser`/)
    expect(why('command-tu', 'Come here', 'vene aquí')).toMatch(/`venir`/); expect(why('command-tu', 'Come here', 'vene aquí')).not.toMatch(/`ver`/)
    expect(why('two-pasts', 'It was raining when', 'llovía cuando salíamos')).toMatch(/imperfect.*preterite: `salimos`/)
    expect(why('imperfect', 'We used to live', 'vivábamos cerca del mar')).toMatch(/-er and -ir take -ía/)
    expect(why('ordering', 'The check', 'la cuento, por favor')).toMatch(/story/)
    expect(why('preterite-spelling', 'I got home', 'llege a casa a las nueve')).toMatch(/spelled `llegué`/)
  })
  it('calls the usted and tú forms commands where commands are the lesson', () => {
    expect(why('command-usted', 'Turn left', 'dobla a la izquierda en el semáforo')).toMatch(/`dobla` is the tú command\. Here it’s the usted command/)
    expect(why('command-usted', 'Open your', 'abre sus libros')).toMatch(/the tú command.*command for a group/)
    expect(why('command-not', 'Don’t do that', 'no haz eso')).toMatch(/can’t follow `no`/)
  })
  it('says what a form really is, and nothing about gender where it’s a verb', () => {
    const change = (id: string, from: string, typed: string) => say(ask(id, 'change', from), typed).say
    expect(change('directions', 'Siga derecho', 'sigues derecho')).toMatch(/`sigues` is tú in the present\. Here it’s the tú command: `sigue`/)
    expect(change('directions', 'Siga derecho', 'sigas derecho')).toMatch(/what you tell a friend after `no`/)
    expect(change('directions', 'Siga derecho', 'siguas derecho')).toMatch(/`siguas` isn’t a form of `seguir`/)
    for (const [id, en, typed] of [['compare', 'My brother is taller', 'mi hermano es más alto que mí'], ['compare', 'He reads more', 'lee más que mí']]) { expect(why(id, en, typed)).toMatch(/after `que` it’s `yo`/); expect(why(id, en, typed)).not.toMatch(/preposition/) }
    expect(why('preterite-strong', 'They refused', 'no querían venir')).toMatch(/`No querían` is they didn’t want to/)
    expect(why('preterite-strong', 'They brought', 'traeron a su perro')).toMatch(/`traer` is irregular here: `trajeron`, not `traeron`/)
    expect(why('feelings', 'I’m glad', 'me alegra de que estés aquí')).toMatch(/with no `de`/)
  })
  it('says that “can I have” copies English, and counts nothing', () => {
    for (const [en, typed] of [['Can I have a glass', '¿puedo tener un vaso de agua, por favor?'], ['The check', '¿podemos tener la cuenta, por favor?']]) expect(say(ask('ordering', 'say', en), typed)).toMatchObject({ v: 'form', say: expect.stringMatching(/copies English/) })
  })
  it('never lets a lo mejor take the subjunctive, which tal vez and quizás may', () => {
    expect(why('doubt', 'It might rain', 'a lo mejor llueva mañana')).toMatch(/never takes the subjunctive: `a lo mejor llueve`/)
    for (const x of ['tal vez', 'quizás', 'quizá']) for (const y of ['llueva', 'llueve']) expect(say(ask('doubt', 'say', 'It might rain'), `${x} ${y} mañana`).v).toBe('right')
    expect(say(ask('doubt', 'say', 'It might rain'), 'a lo mejor llueve mañana').v).toBe('right')
  })
  it('is about a pronoun only when one has moved: la, los and las are mostly articles', () => {
    const r = rng('orders')
    let seen = 0, pronoun = 0
    for (const s of SKILLS) if (kindsOf(s).includes('order')) for (let i = 0; i < amount(s, 'order'); i++) {
      const p = problem(s.id, 'order', i)
      for (let k = 0; k < 8; k++) {
        const order = r.shuffle(p.words.map((_, n) => n)), v = judge(p, { typed: '', order }), t = order.map((n) => p.words[n]).join(' ')
        seen++
        expect(['right', 'unsure', 'miss'], t).toContain(v.v)
        if (v.v !== 'miss') continue
        const [first] = v.say
        // The words are all there: nothing is missing, extra, or another word.
        expect(first, t).toMatch(/^(The words are right\. The pronoun|With two pronouns|`No` goes|`Hace` goes|Nothing goes between|Most descriptions)/)
        if (!/The pronoun goes|two pronouns/.test(first)) continue
        pronoun++
        const right = tokens(p.whole)
        expect(right.some((w, n) => /^(me|te|se|nos|lo|le|les)$/.test(w) || (/^(la|los|las)$/.test(w) && !isThing(right[n + 1] ?? '')) || /.(me|te|se|nos|l[aeo]s?)$/.test(w)), `${t} [${p.whole}]`).toBe(true)
      }
    }
    expect(seen).toBeGreaterThan(2000); expect(pronoun).toBeGreaterThan(20)
    for (const [id, en, t] of [['present', 'My sister works', 'los mi hermana trabaja sábados'], ['ser', 'It’s already ten', 'ya son diez las y media'], ['gustar', 'I like dogs', 'me gustan perros los']]) { const x = say(ask(id, 'say', en), t); expect(x.v, t).toBe('unsure') }
    expect(why('direct', 'I don’t believe', 'no creo lo')).toMatch(/pronoun goes/)
  })
})

describe('one that may be right', () => {
  it('has the model beside it, with what differs marked in both, and no reason', () => {
    for (const s of SKILLS) for (const kind of kindsOf(s)) if (kind === 'say' || kind === 'change' || kind === 'fix') {
      const p = problem(s.id, kind, 1), v = judge(p, { typed: 'algo que nadie sabe leer' })
      expect(v, `${s.id} ${kind}`).toMatchObject({ v: 'unsure', say: [] })
      if (v.v === 'unsure') { expect(v.diff!.typed.some(([, off]) => off)).toBe(true); expect(v.diff!.right.length).toBeGreaterThan(0) }
    }
  })
  it('never is a sentence to fix that hasn’t changed: that’s a miss', () => {
    for (const s of SKILLS) if (kindsOf(s).includes('fix')) for (let i = 0; i < amount(s, 'fix'); i++) { const p = problem(s.id, 'fix', i); expect(judge(p, { typed: p.shown }).v, p.shown).toBe('miss'); expect(judge(p, keyAnswer(p)).v, p.key).toBe('right') }
  })
})

describe('what a word means in its sentence', () => {
  const at = (s: string, w: string) => glossary(s).find(([x]) => x === w)?.[1]
  it('is the verb or the noun it is there', () => {
    expect(at('Mañana sal temprano.', 'sal')).toMatch(/^salir/); expect(at('¿Me pasas la sal?', 'sal')).toBe('salt')
    expect(at('Como en la escuela todos los días.', 'como')).toMatch(/^comer/); expect(at('Ana es tan alta como Elena.', 'como')).toMatch(/^like/)
    expect(at('Trabajo los sábados.', 'trabajo')).toMatch(/^trabajar/); expect(at('¿Hay un baño aquí?', 'baño')).toBe('bathroom'); expect(at('Me baño en la noche.', 'baño')).toMatch(/^bañar/)
    expect(at('Fuimos al lago el domingo.', 'fuimos')).toMatch(/^ir/); expect(at('Fue un buen partido.', 'fue')).toMatch(/^ser/); expect(at('No lo sé.', 'sé')).toMatch(/^saber/)
    expect(at('Ven aquí y haz la tarea.', 'ven')).toMatch(/^venir/); expect(at('Chicos, siéntense.', 'siéntense')).toMatch(/^sentar/); expect(at('Lo vi hace cinco minutos.', 'hace')).toMatch(/^ago/)
  })
  it('leaves names alone, and what’s rare is the word that’s there', () => {
    expect(rareIn('He estado en Puerto Rico.')).toEqual([]); expect(rareIn('El pollo está rico.')).toEqual(['rico: tasty, rich'])
    expect(rareIn('Mañana sal temprano.')).toEqual([]); expect(rareIn('Avísame cuando esté listo.')).toEqual(['avisar: to let know'])
    for (const s of SKILLS) for (const x of s.examples) for (const r of readings(x.split(' = ')[0])) expect(r.en, x).toBeTruthy()
  })
})
