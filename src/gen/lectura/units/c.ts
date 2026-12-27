// Small words, big jobs: who does the verb, what a pronoun stands for, numbers
// and hours, and the little words that turn a sentence around.

import { opt, good, skill, type Unit } from '../../plain/kit.ts'
import { clock, inWords, oneOf, timed, whole } from '../help.ts'

// ---------- who ----------

/** What was done in the past, by me, you, someone else, us and others, with what's asked. None of them reads as the present, but for "we". */
const DID: readonly (readonly [yo: string, tu: string, el: string, nos: string, ellos: string, rest: string, ask: string])[] = [
  ['Compré', 'Compraste', 'Compró', 'Compramos', 'Compraron', 'el pan ayer.', 'Who bought the bread?'],
  ['Cerré', 'Cerraste', 'Cerró', 'Cerramos', 'Cerraron', 'la puerta anoche.', 'Who closed the door?'],
  ['Encontré', 'Encontraste', 'Encontró', 'Encontramos', 'Encontraron', 'las llaves ayer.', 'Who found the keys?'],
  ['Perdí', 'Perdiste', 'Perdió', 'Perdimos', 'Perdieron', 'el partido el sábado.', 'Who lost the game?'],
  ['Rompí', 'Rompiste', 'Rompió', 'Rompimos', 'Rompieron', 'la lámpara anoche.', 'Who broke the lamp?'],
  ['Escribí', 'Escribiste', 'Escribió', 'Escribimos', 'Escribieron', 'la carta el lunes.', 'Who wrote the letter?'],
  ['Pagué', 'Pagaste', 'Pagó', 'Pagamos', 'Pagaron', 'la cena ayer.', 'Who paid for dinner?'],
  ['Lavé', 'Lavaste', 'Lavó', 'Lavamos', 'Lavaron', 'el carro el domingo.', 'Who washed the car?'],
  ['Abrí', 'Abriste', 'Abrió', 'Abrimos', 'Abrieron', 'la carta ayer.', 'Who opened the letter?'],
  ['Preparé', 'Preparaste', 'Preparó', 'Preparamos', 'Prepararon', 'la sopa anoche.', 'Who made the soup?'],
]
const WHO: readonly (readonly [string, string])[] = [
  ['The writer', '`-é` or `-í`, with its accent, is “I.”'], ['The friend who’s reading this', '`-ste` is “you,” one friend.'], ['One person who isn’t named here', '`-ó` is one other person.'], ['The writer and somebody else', '`-mos` is “we.”'], ['Two or more other people', '`-ron` is “they.”'],
]
const NOT: readonly string[] = ['For “I” it would end in `-é` or `-í`.', 'For “you” it would end in `-ste`.', 'For one other person it would end in `-ó`.', 'For “we” it would end in `-mos`.', 'For “they” it would end in `-ron`.']

const ABUELA = `| Ayer llamó mi abuela. Quería saber si vamos a ir en julio.
| Le dije que sí, pero mis papás todavía no compran los boletos.
| Dice mi hermana que están esperando una oferta.`
const TIMBRE = `| A Tomás lo despertó el perro.
| Al perro lo despertó el timbre.
| Y al vecino que tocó el timbre lo había mandado Tomás, el día anterior: “Ven temprano. Nunca oigo la alarma”.`
const NOCHE = `| Cenamos a las siete. Lavé los platos mientras los demás veían una película.
| Luego sacamos al perro. Cuando volvimos, alguien se había comido mi postre.`

// ---------- pronouns ----------

type Gender = 'lo' | 'la' | 'los' | 'las'
const A: Readonly<Record<Gender, string>> = { lo: 'un', la: 'una', los: 'unos', las: 'unas' }, THE: Readonly<Record<Gender, string>> = { lo: 'el', la: 'la', los: 'los', las: 'las' }
const FITS: Readonly<Record<Gender, string>> = { lo: 'one thing with `el`', la: 'one thing with `la`', los: 'several with `los`', las: 'several with `las`' }
const THINGS: Readonly<Record<Gender, readonly (readonly [string, string])[]>> = {
  lo: [['reloj', 'The watch'], ['libro', 'The book'], ['cuaderno', 'The notebook'], ['sombrero', 'The hat'], ['suéter', 'The sweater']],
  la: [['taza', 'The cup'], ['lámpara', 'The lamp'], ['camisa', 'The shirt'], ['mochila', 'The backpack'], ['gorra', 'The cap']],
  los: [['guantes', 'The gloves'], ['lentes', 'The glasses'], ['lápices', 'The pencils'], ['zapatos', 'The shoes'], ['calcetines', 'The socks']],
  las: [['flores', 'The flowers'], ['botas', 'The boots'], ['tijeras', 'The scissors'], ['galletas', 'The cookies'], ['velas', 'The candles']],
}
const PLACES: readonly (readonly [string, string])[] = [['dejé en el carro', 'What got left in the car?'], ['puse en la mesa', 'What went on the table?'], ['perdí en el autobús', 'What got lost on the bus?'], ['guardé en el clóset', 'What went into the closet?'], ['olvidé en la tienda', 'What was forgotten at the store?']]
const FOUR: readonly Gender[] = ['lo', 'la', 'los', 'las']

const NOTA = `| Te dejé la sopa en la estufa. Caliéntala antes de comer.
| El pan está en la bolsa. Cómelo hoy, porque mañana va a estar duro.
| Las llaves se las di a Julián. Él te las lleva a las cinco.`
const LIBRO = `| Marcos le compró un libro a su hermana. Ella se lo prestó a una amiga.
| La amiga lo dejó en el autobús.
| Hoy lo está leyendo el chofer, y le encanta.`

// ---------- numbers, times, prices ----------

const HOURS = ['', 'la una', 'las dos', 'las tres', 'las cuatro', 'las cinco', 'las seis', 'las siete', 'las ocho', 'las nueve', 'las diez', 'las once', 'las doce'] as const
/** Made up, so that no ride can be checked against a map. */
const TOWNS = ['San Telmo', 'Río Verde', 'Las Palmas', 'El Mirador', 'Santa Rita', 'Los Pinos', 'La Loma'] as const
const at = (m: number): string => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const PANADERIA = `| PANADERÍA LA ESPIGA
| Lunes a viernes: de 7:00 a 20:00
| Sábados: de 8:00 a 14:00
| Domingos: cerrado
| El pan dulce sale del horno a las cinco de la tarde.`

// ---------- little words ----------

/** What someone does, and the same thing in English. */
const LIVES: readonly (readonly [string, string])[] = [
  ['Marta vive en Lima.', 'living in Lima'], ['Diego trabaja en el hospital.', 'working at the hospital'], ['Rosa toca el piano.', 'playing the piano'], ['Ana estudia japonés.', 'studying Japanese'], ['El tío Beto maneja un taxi.', 'driving a taxi'], ['Iván juega con nosotros.', 'playing with us'], ['Sofía vende pan.', 'selling bread'],
]
const PHASE: readonly (readonly [say: string, means: string, why: string])[] = [
  ['ya no', 'It was so before, and it isn’t now', '`Ya no` is “not anymore.”'], ['todavía', 'It was so before, and it still is', '`Todavía` is “still.”'], ['ya', 'It’s so now, and not long ago it wasn’t', '`Ya` is “already” or “now.”'], ['todavía no', 'It isn’t so now, and it may be later', '`Todavía no` is “not yet.”'],
]
const HOTEL = `| El hotel es viejo y el elevador ya no funciona.
| Sin embargo, el desayuno es buenísimo y la dueña trata a todos como si fueran familia.
| Aunque pedimos un cuarto tranquilo, nos dieron uno sobre la avenida.
| Todavía no decidimos si volver. Mis hijos dicen que sí. Yo, casi.`
const PLANTA = `| Mi planta casi no tenía hojas. La regaba, le ponía música y hasta le hablaba.
| El lunes mi vecina me dijo que no era falta de agua, sino de sol.
| Ayer la puse junto a la ventana. Hoy salió una hoja nueva, aunque muy chiquita.`

export const SMALL: Unit = { title: 'Small words, big jobs', skills: [
  skill({
    id: 'es.r.who', title: 'Who does it?', facts: 'tacito sujeto own',
    idea: 'Spanish often leaves out `yo` and `ella`. The end of the verb says who. `Compré` is me. `Compraste` is you, one friend. `Compró` is someone else. `-mos` is us, and `-n` is more than one. If the doer is named, look after the verb too. `Llamó tu tía` is your aunt calling.',
    hint: 'Look at the end of the verb. Then look on both sides of it for someone who fits.',
    example: `| A Lucía la invitó Daniel.
| Fueron al cine. Llegaron tarde porque perdió las llaves.
| “Fui yo”, dijo Daniel.
> \`La invitó Daniel\`: Daniel comes after the verb, and did the inviting. The \`a\` in \`a Lucía\` marks the one it’s done to.
> \`Fueron\` and \`llegaron\` end in \`-n\`, so both of them went.
> \`Perdió\` is one person. Which one? Only the last line tells you.`,
    make: {
      choose: [['ending', (r) => {
        const v = r.pick(DID), n = r.int(0, 4), rest = r.shuffle([0, 1, 2, 3, 4].filter((i) => i !== n)).slice(0, 3)
        return { scene: { text: ['A text to one friend:'], rows: [[`${v[n]} ${v[5]}`]] }, ask: v[6], options: [good(WHO[n][0]), ...rest.map((i) => opt(WHO[i][0], NOT[i]))], why: WHO[n][1] }
      }]],
    },
    items: `
@choose july own
${ABUELA}
? Who wanted to know about July?
= The grandmother
- The sister ~ The sister only talks about waiting for an offer.
- The parents ~ \`Quería\` is one person.
- The person writing ~ The writer gave the answer.
> \`Llamó mi abuela\`, and \`quería\` goes on with the same person.
@wrong matched own
${ABUELA}
? Which verb is matched with the wrong person?
- \`Llamó\`: the grandmother. ~ That’s right. The verb comes first, and then who.
- \`Le dije\`: the writer. ~ That’s right. \`Dije\` is “I said.”
= \`Están esperando\`: the sister.
- \`Vamos a ir\`: the writer’s family. ~ That’s right. It’s “we.”
> \`Están\` is more than one. The sister says it, and the parents are the ones waiting.
@order chain sujeto
${TIMBRE}
? What happened first? Put it in order.
+ Tomás asks the neighbor to come early
+ The neighbor rings the bell
+ The bell wakes the dog
+ The dog wakes Tomás
> Each line starts with the one it’s done to: \`a Tomás\`, \`al perro\`, \`al vecino\`. The doer comes after the verb.
@sure woke sujeto
${TIMBRE}
? In the first line, Tomás wakes the dog.
= false
> \`A Tomás lo despertó el perro\`: the \`a\` marks the one it happens to. The dog did the waking.
@all evening tacito
${NOCHE}
? What did the writer do that evening?
= Had dinner
= Washed the dishes
- Watched the movie ~ \`Los demás\` are the others. They watched it.
= Walked the dog
- Ate dessert ~ Somebody else ate it. \`Se había comido\` is one other person.
> \`Cenamos\` and \`sacamos\` are “we,” so the writer is in there. \`Lavé\` is the writer alone.
@predict principal sujeto
| A la maestra la llamó el director.
? Who made the phone call?
= The principal
- The teacher ~ \`A la maestra\` has an \`a\` in front. The call came to the teacher.
< The teacher’s phone rang, and it was the principal.
> Whoever is named first in a Spanish sentence isn’t always the one doing it.
@sure two-friends tacito
| Mis amigos llegaron tarde porque no oí el timbre.
? The friends didn’t hear the bell.
= false
> \`Oí\` is “I heard.” The writer was inside, and they were waiting at the door.`,
  }),
  skill({
    id: 'es.r.pronouns', title: 'What does “lo” stand for?', facts: 'atonos lo own',
    idea: '`Lo`, `la`, `los` and `las` stand for something already named. They match it: `la` needs one thing that takes `la`. So go back for what fits, even if another word is nearer. `Le` is usually the one who gets something. Before `lo` or `la`, `le` turns into `se`. And `lo` can stand for a whole idea: `ya lo sé`.',
    hint: 'Is it one or more, and does it go with `el` or `la`? Go back and find what fits. It can also hang on a verb: `cómelo`.',
    example: `| Compré una lámpara y unos libros en el mercado.
| La puse junto a la cama y los guardé en una caja.
| Mi hermano dice que pagué demasiado. Yo no lo creo.
> \`La\` can only be \`la lámpara\`.
> \`Los\` can only be \`los libros\`, even though \`la cama\` is nearer.
> \`Lo\` doesn’t match any one thing here. It’s the whole idea: that the price was too high.`,
    make: {
      choose: [['stands-for', (r) => {
        const it = r.pick(FOUR), had = r.shuffle(FOUR).map((g) => [g, ...r.pick(THINGS[g])] as const), [place, ask] = r.pick(PLACES), names = had.map(([g, es]) => `${A[g]} ${es}`)
        const right = had.find(([g]) => g === it)!
        return {
          scene: { rows: [[`Compré ${names.slice(0, 3).join(', ')} y ${names[3]}.`], [`Después \`${it}\` ${place}.`]] }, ask,
          options: [good(right[2]), ...had.filter(([g]) => g !== it).map(([g, es, en]) => opt(en, `\`${es}\` would be \`${g}\`.`))], why: `\`${it}\` is ${FITS[it]}: \`${THE[it]} ${right[1]}\`.`,
        }
      }]],
      word: [['which-one', (r) => {
        const it = r.pick(FOUR), [es] = r.pick(THINGS[it]), [place] = r.pick(PLACES)
        return {
          scene: { rows: [[`Encontré ${A[it]} ${es}, pero luego ___ ${place}.`]] }, ask: `Type the small word that stands for \`${THE[it]} ${es}\`.`, words: [it],
          slips: [...FOUR.filter((g) => g !== it).map((g) => [g, `\`${g}\` is for ${FITS[g]}.`] as const), ['le', '`Le` is for the one who gets something. This is the thing itself.'], [THE[it], 'That’s the word for “the.” It needs its thing after it.']].filter(([x], i, all) => x !== it && all.findIndex(([y]) => y === x) === i) as [string, string][],
          why: `\`${es[0].toUpperCase()}${es.slice(1)}\` takes \`${THE[it]}\`, so it’s \`${it}\`.`,
        }
      }]],
    },
    items: `
@choose at-five own
${NOTA}
? What is Julián bringing at five?
= The keys
- The soup ~ That’s one thing with \`la\`. \`Las\` is more than one.
- The bread ~ That would be \`lo\`.
- The bag ~ That would be \`la\`.
> \`Te las lleva\` is “takes them to you.” \`Las\` goes back to \`las llaves\`.
@wrong note-read own
${NOTA}
? Which one is read wrong?
- \`Caliéntala\`: heat the soup. ~ That’s right. It’s \`la sopa\`.
- \`Cómelo hoy\`: eat the bread today. ~ That’s right. It’s \`el pan\`.
- \`Te las lleva\`: Julián takes you the keys. ~ That’s right.
= \`Se las di\`: Julián gave me the keys.
> \`Di\` is “I gave.” The writer gave them to Julián. \`Se\` stands for Julián here.
@order who-had own
${LIBRO}
? Who had the book? Put them in order.
+ Marcos
+ Marcos’s sister
+ The sister’s friend
+ The bus driver
> Follow \`lo\` from line to line. It’s the same book all the way.
@sure driver atonos
${LIBRO}
? The one who loves the book now is the driver.
= true
> \`Le encanta\` belongs to \`el chofer\`, the last one named.
@predict know own
| Vera: La panadería cerró hace un año.
| Hugo: Ya lo sé. Era de mi abuelo.
? What does Hugo know?
= That the bakery closed
- The bakery’s address ~ Nobody has talked about where it was.
- Vera’s grandfather ~ A person you know is \`conocer\`. And the grandfather is Hugo’s.
< Vera thought it was news. For Hugo’s family it wasn’t.
> \`Lo\` stands for all of what Vera said. For the shop alone it would be \`la\`.
@all sister atonos
${LIBRO}
? In the first line, which small words stand for a person?
= \`le\`
= \`se\`
- \`lo\` ~ It’s the book, each time.
- \`un\` ~ It’s only “a.”
> \`Le compró\` is “bought for the sister.” \`Se lo prestó\` is “lent it to a friend.” Before \`lo\`, \`le\` turns into \`se\`.`,
  }),
  skill({
    id: 'es.r.numbers', title: 'Numbers, times and prices', facts: 'hora fecha decimal own',
    idea: '`Las tres y media` is 3:30. For 2:45, some say `las tres menos cuarto`. Much of Latin America says `un cuarto para las tres`. Timetables often run to 24, so 16:40 is 4:40 in the afternoon. A date usually has the day first: 3/4 is April 3. Much of South America writes prices with a comma: 2,50.',
    hint: 'Say the hour first. Then ask if the minutes are added, or taken away.',
    example: `| El autobús sale a las 18:15.
| Son las cinco y media.
| Mi hermano dice que llega a un cuarto para las seis.
> 18:15 is 6:15 in the evening. It’s 5:30 now.
> \`Un cuarto para las seis\` is a quarter of an hour before six: 5:45.
> That leaves half an hour. No need to run.`,
    make: {
      word: [['clock', (r) => {
        const h = r.int(1, 12), way = r.pick(['y', 'menos', 'para'] as const), m = way === 'y' ? r.pick([5, 10, 15, 20, 25, 30]) : r.pick([5, 10, 15, 20]), be = h === 1 ? 'Es' : 'Son'
        const mins = m === 15 ? 'cuarto' : m === 30 ? 'media' : inWords(m)
        const line = way === 'y' ? `${be} ${HOURS[h]} y ${mins}.` : way === 'menos' ? `${be} ${HOURS[h]} menos ${mins}.` : m === 15 ? `Es un cuarto para ${HOURS[h]}.` : `Son ${mins} para ${HOURS[h]}.`
        const on = clock(h * 60 + m), before = clock((h === 1 ? 12 : h - 1) * 60 + 60 - m), t = way === 'y' ? on : before, all = (x: string) => [x, `${x} pm`, `${x} am`]
        return {
          scene: { rows: [[line]] }, ask: 'What time is it? Type it with numbers, like 4:20.', words: timed(t),
          slips: way === 'y' ? [] : [...all(on).map((x) => [x, `It isn’t ${h} yet. There are ${m} minutes to go.`] as const), ...all(clock(h * 60 + 60 - m)).map((x) => [x, `It isn’t ${h} yet, so the hour is the one before.`] as const)],
          why: way === 'y' ? `\`y\` adds the minutes: ${t}.` : `It’s ${m} minutes before ${h}, so it’s ${t}.`,
        }
      }]],
      number: [
        ['price', (r) => {
          const n = r.int(1, 9) * 100 + r.int(2, 9) * 10 + r.int(2, 9), thing = r.pick(['El boleto', 'La lámpara', 'La cena', 'El suéter', 'La mochila']), tens = Math.floor(n / 10) % 10, hundreds = Math.floor(n / 100)
          return {
            scene: { rows: [[`${thing} cuesta ${inWords(n)} pesos.`]] }, ask: 'How many pesos is that? Type it with numbers.',
            ...whole(n, 'pesos', [...(tens === 6 || tens === 7 ? [[n + (tens === 6 ? 10 : -10), '`Sesenta` has the s of `seis`, and `setenta` has the t of `siete`.'] as const] : []), ...(hundreds === 6 || hundreds === 7 ? [[n + (hundreds === 6 ? 100 : -100), '`Seiscientos` comes from `seis`, and `setecientos` from `siete`.'] as const] : []), ...(hundreds === 5 ? [[n + 400, '`Quinientos` is 500. `Novecientos` is 900.'] as const] : [])]),
            why: `\`${inWords(hundreds * 100)}\` is ${hundreds * 100}, and \`${inWords(n % 100)}\` is ${n % 100}.`,
          }
        }],
        ['ride', (r) => {
          const towns = r.shuffle(TOWNS).slice(0, 4), start = r.int(12, 15) * 60 + r.int(0, 11) * 5, rows = towns.map((c, i) => { const from = start + i * 60 + r.int(0, 6) * 5; return [c, at(from), at(from + r.int(14, 30) * 5)] as const }), k = r.int(0, 3), mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)), [town, out, back] = rows[k], long = mins(back) - mins(out)
          return {
            scene: { rows: [['Destino', 'Sale', 'Llega'], ...rows] }, ask: `How many minutes is the ride to ${town}?`,
            ...whole(long, 'minutes', [[Number(back.replace(':', '')) - Number(out.replace(':', '')), 'That takes one from the other as if they were plain numbers. An hour has 60 minutes.']]),
            why: `\`Sale\` is when it leaves, ${out}. \`Llega\` is when it gets there, ${back}. That’s ${long} minutes.`, look: 'Find the row. Then count from `sale` to `llega`.',
          }
        }],
      ],
    },
    items: `
@all warm-bread own
${PANADERIA}
? When could you buy sweet bread fresh from the oven?
= Tuesday at 5:15 in the afternoon
- Saturday at 5:15 in the afternoon ~ On Saturdays it closes at two.
- Sunday at 5:15 in the afternoon ~ \`Cerrado\`: closed.
= Friday at 5:05 in the afternoon
- Thursday at 9 in the morning ~ It’s open, but the sweet bread comes out at five.
> It comes out at five in the afternoon. On weekdays the bakery is open until 20:00, which is eight.
@number open-saturday own
${PANADERIA}
? How many hours is it open on a Saturday?
= 6 hours
- 22 ~ That adds the two times.
- 13 ~ That’s a weekday.
> From 8:00 to 14:00, which is two in the afternoon.
@sure ticket-date fecha
? On a ticket from Bogotá, 3/4 is the third of April.
= true
> The day comes first, then the month. In the United States the same 3/4 is March 4.
@wrong matched-times hora
? Which time is wrong?
- \`Las nueve y media de la noche\`: 9:30 in the evening. ~ That’s right.
= \`Un cuarto para las ocho\`: 8:15.
- \`La una en punto\`: one o’clock exactly. ~ That’s right. \`En punto\` is “sharp.”
- \`Las seis menos diez\`: 5:50. ~ That’s right: ten minutes before six.
> \`Un cuarto para las ocho\` is a quarter to eight: 7:45. 8:15 is \`las ocho y cuarto\`.
@predict comma decimal
| Manzanas: 89,50 el kilo
? This is a sign at a market in Uruguay. What does a kilo of apples cost?
= Eighty-nine and a half pesos
- Eight thousand nine hundred and fifty pesos ~ In Uruguay the comma goes where the United States puts the point.
< Two kilos come to 179 pesos.
> Argentina, Chile, Colombia and Uruguay write decimals with a comma. Mexico writes them with a point.`,
  }),
  skill({
    id: 'es.r.little-words', title: 'Words that turn it around', facts: 'fase aunque embargo sino casi own',
    idea: 'Some small words turn a sentence around. `Ya no` is “not anymore,” and `todavía no` is “not yet.” `Aunque` names something that should have made a difference, and didn’t. After `sin embargo` the writer turns the other way. `Casi` is “almost.” With `no`, it’s “hardly.” `Sino` is the “but” that swaps one thing for another.',
    hint: 'Is it so now? Was it so before? Then ask what `aunque`, `sin embargo` or `casi` does to it.',
    example: `| Mi tía ya no maneja. Sin embargo, todavía tiene su carro.
| Aunque está viejo, casi lo vende dos veces.
| Las dos veces dijo: “Todavía no”.
> \`Ya no maneja\`: the driving has stopped. \`Todavía tiene\`: the car is still there.
> \`Casi lo vende\` is “almost sold it,” though the verb is in the present. So it never got sold.
> \`Todavía no\` is “not yet.” It leaves the door open.`,
    make: {
      choose: [['phase', (r) => {
        const [line, en] = r.pick(LIVES), n = r.int(0, 3), [say, means, why] = PHASE[n], verb = / (?=(vive|trabaja|toca|estudia|maneja|juega|vende))/, said = line.replace(verb, ` \`${say}\` `)
        return { scene: { rows: [[said]] }, ask: `${en[0].toUpperCase()}${en.slice(1)}: what does this tell you?`, options: oneOf(means, PHASE.filter((_, i) => i !== n).map(([x, m]) => [m, `That would be \`${x}\`.`])), why }
      }]],
    },
    items: `
@all bad-hotel aunque embargo
${HOTEL}
? What went badly at the hotel?
= The elevator
- The breakfast ~ \`Buenísimo\` is very good.
= Where their room was
- The owner ~ Everyone is treated like family.
> The room was on the avenue, and they had asked for a quiet one. \`Ya no funciona\`: the elevator doesn’t work anymore.
@choose aunque aunque
${HOTEL}
? What do you learn from the sentence with \`aunque\`?
= They asked for quiet and got a room on the street
- They asked for the street and got a quiet room ~ That’s turned around.
- They asked for quiet, and that’s what they got ~ Then there would be no \`aunque\`.
- They forgot to ask, and slept badly ~ \`Pedimos\` is “we asked.”
> What follows \`aunque\` was no help: they asked, and it didn’t change a thing.
@wrong hotel-notes fase embargo
${HOTEL}
? Which one is read wrong?
- \`Ya no funciona\`: it worked once, and it doesn’t now. ~ That’s right.
- \`Sin embargo\`: something better is coming. ~ That’s right. The part before it was bad news.
= \`Todavía no decidimos\`: they aren’t going back.
- \`Yo, casi\`: the writer leans toward yes. ~ That’s right. “Almost” a yes.
> \`Todavía no\` is “not yet.” They haven’t made up their minds.
@predict birthday casi
| ¡Casi se me olvida tu cumpleaños!
? Did the writer forget the birthday?
= No, they remembered in time
- Yes, and they’re sorry ~ \`Casi\` is “almost.” It came close, and it didn’t happen.
< The message got there on the day, at ten at night.
> \`Casi\` stops things just before they happen.
@word instead sino
| No es mi hermano, ___ mi primo.
? “Not my brother, but my cousin.” Type the missing word, the one for “but.”
= sino
- pero ~ \`Pero\` adds something. When the second thing takes the place of the first, it’s \`sino\`.
- es ~ That makes a good sentence. It just isn’t the word for “but.”
- si no ~ In two words that’s “if not.”
- sin ~ That’s “without.”
> After a \`no\`, when one thing takes the place of another, it’s \`sino\`.
@sure plant sino casi
${PLANTA}
? The neighbor thinks that the plant needs more water.
= false
> \`No era falta de agua, sino de sol\`: it’s missing sun, not water.
@order plant-story own
${PLANTA}
? Put it in order.
+ The plant has almost no leaves left
+ The neighbor says that it needs sun
+ The plant goes next to the window
+ A tiny leaf comes out
> \`El lunes\`, \`ayer\` and \`hoy\` put the last three in their places. \`Tenía\` and \`regaba\` tell how things were before.`,
  }),
] }
