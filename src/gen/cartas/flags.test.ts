// The flags on an answer: right Spanish is never flagged, and what they do say
// is true. The sentences below were written for this, with every trap in them
// that came to mind: words that lose their accent and stay words, two spellings
// that are both right, a tú inside a quotation, questions that begin a line up.

import { describe, expect, it } from 'vitest'
import { cells } from '../spanish/words.ts'
import { WORDS } from '../spanish/lexicon.ts'
import { ACCENTED, flagsOf, mixes, unmarked, unopened } from './flags.ts'
import { plainOf } from './kit.ts'
import { LETTERS } from './letters.ts'
import { READS } from './reads/index.ts'

/** Right, each of them, on its own and as part of an answer. */
export const RIGHT = `
Hola, Lucía: gracias por tu mensaje.
¿Cómo estás?
¿A qué hora llega el autobús, y dónde te espero?
Si no te importa, ¿puedo llegar un poco tarde?
Oye, ¿tienes mi libro? ¿Me lo traes mañana?
¿¡Qué me estás diciendo!?
¡Qué me dices?
¿Vienes hoy?, ¿o prefieres mañana?
¿De verdad???
Dice que tiene ochenta años (?), pero corre más que yo.
La página es www.ejemplo.com/buscar?libro=3 y funciona bien.
Me preguntó si quería ir. Le dije que sí.
No sé qué hacer ni a quién llamar.
Solo quiero saber cómo se llama el perro.
Yo practico todos los días, y ella practica los martes.
Yo numero las cajas y mi hermano las carga.
Él publica fotos y yo publico recetas.
Este domingo ultimo los detalles del viaje.
El médico dice que ella está bien.
Esta semana el club está cerrado.
Mi papa preferida es la frita, y mi papá hace la mejor.
El bebe agua y el bebé duerme.
Aun así, voy a ir.
Mi tío es un hombre serio y sabio.
Voy hacia la estación con una seria duda.
Ella hacía la comida mientras yo ponía la mesa.
Perdí el tren por un minuto.
El río crece cuando llueve, y ayer nadie se rio.
Me gusta el futbol, y a mi prima el fútbol le aburre.
Vi un video muy bueno sobre ese periodo.
El chofer me dejó en la esquina.
Solo tengo una hora libre.
Este es mi cuaderno, y ese es el tuyo.
Mas no pudo ser.
Tomé un té con mi abuela.
No me dé las gracias.
Quiero que él esté contento.
El examen es el jueves. Los exámenes son largos.
Los jóvenes y la joven del segundo piso son amigos.
El orden es importante, y las órdenes también.
La lluvia es continua, y por eso no salimos.
La canción se llama Corazon Station y es de un grupo de Texas.
Mi maestra se llama Asuncion Leon y es de Texas.
Vivimos en San Jose, California.
La reunion.pdf no abre.
Mande el archivo a reunion@ejemplo.com, por favor.
Usted tiene razón, y le doy las gracias por su ayuda.
¿Usted podría decirme cuánto cuesta?
Dígame a qué hora puede venir. Yo lo espero.
Le escribo porque su perro es muy simpático.
Avíseme si usted y su esposa van a venir.
Le dije a la señora: “¿Usted me puede ayudar?”, y te juro que se rio.
“Tú no sabes nada”, le dijo. Usted no va a creerlo.
Mi abuela me habla de usted, y tú siempre te ríes.
Si quieres, hablamos de tú, y no de usted.
Tu hermana y sus amigos me saludaron.
¿Ustedes vienen también? Tú avísales a los demás.
Hola a todos: ¿ustedes tienen cámara? Ana, ¿tú usas el teléfono?
Le mando un saludo a su mamá.
Pásame la sal, por favor. Gracias, eres muy amable.
Quisiera saber si todavía tienen la mochila verde.
No cabía en el buzón, así que la dejé en la entrada.
¿Qué le parece si hablamos el sábado por la mañana?
Me dormí en el autobús y desperté en la última parada.
Lo siento mucho. No volverá a pasar.
Prefiero el jueves, si es posible.
Tengo dos preguntas. ¿Cuántas fotos puedo usar? ¿Y puedo llevar música?
Nunca he trabajado con animales, pero me gustaría aprender.
Son las tres y media. Llego en diez minutos.
Mi número es el 4471.
Tenía que devolverlo el día 3, y lo devolví el día 2.
El pingüino y la cigüeña no son amigos.
¿Vos tenés tiempo? Avisame, dale.
Vos sabés que te quiero mucho.
Un abrazo muy fuerte para ti y para tu familia.
Atentamente, Sam Rey
`.trim().split('\n')

describe('right Spanish', () => {
  it('is never flagged, in a long list of sentences', () => {
    expect(RIGHT.length).toBeGreaterThanOrEqual(60)
    expect(RIGHT.flatMap((s) => flagsOf(s).map((f) => `${f.id}: ${s} (${f.quotes.join()})`))).toEqual([])
  })
  it('nor in any letter, answer or text on these pages', () => {
    const all = [...LETTERS.flatMap((l) => [[l.id, plainOf(l.parts)], [`${l.id}, answered`, plainOf(l.model)]]), ...READS.map((r) => [r.id, plainOf(r.parts)])]
    // Two people who say tú to one and usted to another are a story, and not an answer.
    expect(all.flatMap(([id, s]) => flagsOf(s).filter((f) => !(f.id === 'you' && id.startsWith('cartas.lee'))).map((f) => `${id}: ${f.id} ${f.quotes.join()}`))).toEqual([])
  })
})

describe('a question that doesn’t open', () => {
  it('is shown by its last few words', () => {
    expect(unopened('Hola, Dani. A qué hora vienes?')).toEqual(['A qué hora vienes?'])
    expect(unopened('¿Vienes hoy? y tu hermano?')).toEqual(['y tu hermano?'])
    expect(unopened('Muchas gracias por el libro que me diste ayer por la tarde, lo necesitas pronto?')).toEqual(['por la tarde, lo necesitas pronto?'])
    expect(unopened('Vienes??? Sí?!')).toEqual(['Vienes?', 'Sí?'])
  })
  it('and one that opens a line up is left alone', () => {
    expect(unopened('¿Puedes traer\nlos globos\ny el pastel?')).toEqual([]); expect(unopened('?')).toEqual([])
  })
})

describe('tú and usted', () => {
  it('are shown when both are there, a word of each', () => {
    expect(mixes('Estimada profesora: gracias por su mensaje. ¿Puedes decirme si usted tiene las fotos?')).toEqual(['Puedes', 'usted'])
    expect(mixes('Dígame cuándo te queda bien.')).toEqual(['te', 'Dígame'])
  })
  it('and su, le and a verb that could be somebody else’s never count as usted', () => {
    for (const s of ['Tú y su hermano llegan juntos.', 'Le dije que te espero.', '¿Puedes decirle que venga?', 'Eres muy amable, y ella espera aquí.']) expect(mixes(s), s).toBeNull()
  })
})

describe('an accent that’s missing', () => {
  it('is shown with how it’s written, once for each word', () => {
    expect(unmarked('Tambien vivo aqui. Aqui tambien llueve.')).toEqual([['Tambien', 'También'], ['aqui', 'aquí']])
    expect(unmarked('La informacion de la habitacion, y la decision')).toEqual([['informacion', 'información'], ['habitacion', 'habitación'], ['decision', 'decisión']])
    expect(flagsOf('Hasta manana, senora.')).toEqual([{ id: 'accents', quotes: ['manana', 'senora'], says: 'They’re written `mañana` and `señora`.' }])
  })
  it('only for words that are nothing else without it', () => {
    const own = new Set(WORDS.split(/[;\n]/).map((x) => x.trim().replace(/^\*/, '').split('=')[0]))
    expect(new Set(ACCENTED).size).toBe(ACCENTED.length)
    for (const w of ACCENTED) {
      const bare = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      expect(bare, w).not.toBe(w); expect(cells(bare), `${bare} is a form of a verb`).toEqual([]); expect(own.has(bare), bare).toBe(false)
    }
    expect(own.has('también')).toBe(true)
    // Words and forms that a list like this gets wrong: each is a word, or one of two right spellings.
    for (const w of 'numero practico practica publico medico critica ultimo ultima pagina linea articulo titulo circulo calculo ingles frio rio lio seria hacia sabia tenia esta estas este mas aun solo si tu el mi se te de que como cuando donde quien cual papa mama bebe musica continua continuo ordenes futbol periodo video chofer icono cardiaco ojala examen joven'.split(' ')) expect(unmarked(`y ${w} y`), w).toEqual([])
  })
})

it('says it as a second look, and never as a mistake', () => {
  const said = flagsOf('Hola profesora, usted tiene mi tarea? Te la di aqui.')
  expect(said.map((f) => f.id)).toEqual(['opens', 'you', 'accents'])
  for (const f of said) { expect(f.says).not.toMatch(/wrong|mistake|error|incorrect|must|should|never/i); expect(f.says).toMatch(/[.]$/); expect(f.says.split('`').length % 2).toBe(1) }
  expect(flagsOf('')).toEqual([])
})
