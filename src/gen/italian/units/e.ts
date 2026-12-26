// Out and about: questions, the clock and the days, a café and a restaurant,
// and the way to the station.

import { count, type Unit } from '../../plain/kit.ts'
import { lesson, say, timed } from '../kit.ts'

/** The question with its gap, the answer, the English, the word, and others that fit as well. */
const ASK: readonly (readonly [string, string, string, string, readonly string[]])[] = [
  ['___ abiti?', 'A Bologna.', 'Where do you live?', 'dove', []], ['___ sono le chiavi?', 'Sul tavolo.', 'Where are the keys?', 'dove', []],
  ['___ parte il treno?', 'Alle nove.', 'When does the train leave?', 'quando', ['a che ora']], ['___ torni?', 'Domani sera.', 'When are you coming back?', 'quando', []],
  ['___ viene alla festa?', 'I miei cugini.', 'Who’s coming to the party?', 'chi', []], ['___ è quella signora?', 'La mia vicina.', 'Who’s that lady?', 'chi', []],
  ['___ mangi?', 'Un panino.', 'What are you eating?', 'che cosa', ['cosa', 'che']], ['___ leggi?', 'Un giornale.', 'What are you reading?', 'che cosa', ['cosa', 'che']],
  ['___ ridi?', 'Perché è buffo!', 'Why are you laughing?', 'perché', ['come mai']], ['___ non vieni?', 'Perché devo studiare.', 'Why aren’t you coming?', 'perché', ['come mai']],
  ['___ costa?', 'Tre euro.', 'How much is it?', 'quanto', []], ['___ sorelle hai?', 'Due.', 'How many sisters do you have?', 'quante', []], ['___ fratelli hai?', 'Uno.', 'How many brothers do you have?', 'quanti', []],
  ['___ stai?', 'Bene, grazie.', 'How are you?', 'come', []], ['___ ti chiami?', 'Sara.', 'What’s your name?', 'come', []],
  ['___ autobus va in centro?', 'Il 64.', 'Which bus goes downtown?', 'quale', ['che']],
]
const SPANISH: Readonly<Record<string, string>> = { dove: 'donde', quando: 'cuando', chi: 'quien', 'che cosa': 'que', perché: 'por que', quanto: 'cuanto', quanti: 'cuantos', quante: 'cuantas', come: 'como', quale: 'cual' }

const UNITS = ['', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove'], TEENS = ['dieci', 'undici', 'dodici', 'tredici', 'quattordici', 'quindici', 'sedici', 'diciassette', 'diciotto', 'diciannove'], TENS = ['', '', 'venti', 'trenta', 'quaranta', 'cinquanta', 'sessanta', 'settanta', 'ottanta', 'novanta']
/** 21 to 99 as they're written: the ten loses its vowel before uno and otto, and a tre at the end has an accent. */
const numeral = (n: number): string => {
  if (n < 10) return UNITS[n]
  if (n < 20) return TEENS[n - 10]
  const u = n % 10, t = TENS[Math.floor(n / 10)]
  return `${u === 1 || u === 8 ? t.slice(0, -1) : t}${u === 3 ? 'tré' : UNITS[u]}`
}
const hours = (h: number): string => (h === 1 ? 'l’una' : `le ${numeral(h)}`)
const clock = (h: number, m: number): string => `${h}:${String(m).padStart(2, '0')}`
const DAYS = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica']
const WHEN = [['Domani è', 1, 'tomorrow is'], ['Ieri era', -1, 'yesterday was'], ['Dopodomani è', 2, 'the day after tomorrow is']] as const

/** One, more, its gender, and the least and most it costs here, in tens of cents. */
const BAR = [['caffè', 'caffè', 'm', 11, 15], ['cappuccino', 'cappuccini', 'm', 15, 19], ['cornetto', 'cornetti', 'm', 13, 17], ['tè', 'tè', 'm', 18, 25], ['panino', 'panini', 'm', 35, 50], ['spremuta', 'spremute', 'f', 30, 40], ['pizzetta', 'pizzette', 'f', 25, 35]] as const
const DISHES = [['Spaghetti al pomodoro', 8], ['Pizza margherita', 7], ['Risotto ai funghi', 11], ['Pollo con patate', 12], ['Lasagne', 10], ['Insalata mista', 5]] as const
const euro = (cents: number): string => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')} €`
const HOW_MANY = ['', '', 'due', 'tre', 'quattro']

/** Some of it: the joined word, the thing, what it means, its gender and whether it's many. */
const SOME = [['del', 'pane', 'bread', 'masculine'], ['del', 'formaggio', 'cheese', 'masculine'], ['dello', 'zucchero', 'sugar', 'masculine'], ['della', 'frutta', 'fruit', 'feminine'], ['della', 'marmellata', 'jam', 'feminine'], ['dell’', 'acqua', 'water', 'feminine'], ['dell’', 'olio', 'oil', 'masculine'], ['dei', 'pomodori', 'tomatoes', 'masculine, more than one'], ['degli', 'spaghetti', 'spaghetti', 'masculine, more than one'], ['delle', 'patate', 'potatoes', 'feminine, more than one'], ['delle', 'olive', 'olives', 'feminine, more than one']] as const
const PARTS = ['del', 'dello', 'della', 'dell’', 'dei', 'degli', 'delle'] as const

const JOIN: Readonly<Record<'a' | 'da' | 'di' | 'in' | 'su', Readonly<Record<string, string>>>> = {
  a: { il: 'al', lo: 'allo', la: 'alla', 'l’': 'all’', i: 'ai', gli: 'agli', le: 'alle' }, da: { il: 'dal', lo: 'dallo', la: 'dalla', 'l’': 'dall’', i: 'dai', gli: 'dagli', le: 'dalle' }, di: { il: 'del', lo: 'dello', la: 'della', 'l’': 'dell’', i: 'dei', gli: 'degli', le: 'delle' },
  in: { il: 'nel', lo: 'nello', la: 'nella', 'l’': 'nell’', i: 'nei', gli: 'negli', le: 'nelle' }, su: { il: 'sul', lo: 'sullo', la: 'sulla', 'l’': 'sull’', i: 'sui', gli: 'sugli', le: 'sulle' },
}
type Small = keyof typeof JOIN
const PLACE: readonly (readonly [string, Small, string, string, string, string])[] = [
  ['Vado', 'a', 'il', 'mercato', 'I’m going', 'to the market'], ['Siamo', 'a', 'lo', 'stadio', 'We’re', 'at the stadium'], ['Gira', 'a', 'la', 'chiesa', 'Turn', 'at the church'], ['Arrivo', 'a', 'l’', 'aeroporto', 'I get', 'to the airport'],
  ['Vengo', 'da', 'la', 'stazione', 'I’m coming', 'from the station'], ['Esco', 'da', 'il', 'cinema', 'I’m coming out', 'of the movies'], ['Il treno arriva', 'da', 'le', 'montagne', 'The train comes', 'from the mountains'], ['Torno', 'da', 'l’', 'ufficio', 'I’m on my way back', 'from the office'],
  ['È la porta', 'di', 'il', 'museo', 'It’s the door', 'of the museum'], ['È il nome', 'di', 'la', 'via', 'It’s the name', 'of the street'], ['È il prezzo', 'di', 'i', 'biglietti', 'It’s the price', 'of the tickets'], ['È la fermata', 'di', 'gli', 'autobus', 'It’s the stop', 'for the buses'],
  ['Il gatto è', 'in', 'il', 'giardino', 'The cat is', 'in the yard'], ['Le chiavi sono', 'in', 'la', 'borsa', 'The keys are', 'in the bag'], ['Il libro è', 'in', 'lo', 'zaino', 'The book is', 'in the backpack'], ['C’è un pesce', 'in', 'l’', 'acqua', 'There’s a fish', 'in the water'],
  ['Il pane è', 'su', 'il', 'tavolo', 'The bread is', 'on the table'], ['Siamo', 'su', 'la', 'spiaggia', 'We’re', 'on the beach'], ['C’è la neve', 'su', 'gli', 'alberi', 'There’s snow', 'on the trees'], ['Un uccello è', 'su', 'l’', 'albero', 'A bird is', 'on the tree'],
]
const COMPASS = ['north', 'east', 'south', 'west']
const TURNS = [['gira a destra', 1], ['gira a sinistra', 3], ['vai dritto', 0], ['torna indietro', 2]] as const

export const OUT: Unit = { title: 'Out and about', skills: [
  lesson({
    id: 'it.ask', title: 'Asking', facts: 'yes-no what why own',
    idea: 'To ask a yes-or-no question, keep the words as they are. Only the voice changes, and the mark at the end. The question words look a lot like Spanish: «dove», «quando», «come», «quanto». Two of them can trip you: «chi» is who, and «che» is what. «Perché» is both why and because.',
    hint: 'Say the Spanish question word, and look for the Italian one that sounds like it. «Chi» is a person.',
    example: `| Spanish | Italian | English
| quién | «chi» | who
| qué | «che cosa» | what
| dónde | «dove» | where
| cuándo | «quando» | when
| por qué | «perché» | why
| cuál | «quale» | which
> For “what”, «che cosa», «cosa» and «che» are all good Italian.
> «Dove è» runs together: «Dov’è il bagno?»
> There’s no upside-down mark. You see that it’s a question when you get to the end.`,
    make: {
      word: [say('word', (r) => {
        const [q, a, en, key, also] = r.pick(ASK), fits = new Set([key, ...also])
        const near = ([['chi', '«Chi» is who.'], ['che', '«Che» is what.'], ['dove', '«Dove» is where.'], ['quando', '«Quando» is when.'], ['come', '«Come» is how.'], ['quanto', key.startsWith('quant') ? `It has to match: ${key === 'quante' ? '«sorelle» is feminine' : '«fratelli» is masculine'}, and more than one.` : '«Quanto» is how much.'], ['quanti', key === 'quante' ? '«Sorelle» is feminine.' : key === 'quanto' ? 'That’s how many. Here it’s how much.' : '«Quanti» is how many.'], ['quante', key === 'quanti' ? '«Fratelli» is masculine.' : key === 'quanto' ? 'That’s how many. Here it’s how much.' : '«Quante» is how many.'], ['quali', 'That’s for more than one.'], [SPANISH[key], 'That’s the Spanish.']] as [string, string][]).filter(([x]) => !fits.has(x))
        return { scene: { rows: [['English', en], ['Question', `«${q}»`], ['Answer', `«${a}»`]] }, ask: 'Which question word goes in the gap?', words: [key, ...also], near, why: `«${q.replace('___', key[0].toUpperCase() + key.slice(1))}» ${key === 'chi' ? '«Chi» asks for a person.' : key === 'che cosa' ? '«Cosa» or «che» would do as well.' : key === 'perché' ? 'The answer starts with the same word. There it means “because”.' : /^quant[ie]$/.test(key) ? 'It matches the thing you’re counting.' : `It’s Spanish «${{ dove: 'dónde', quando: 'cuándo', come: 'cómo', quanto: 'cuánto', quale: 'cuál' }[key]}».`}` }
      })],
    },
    items: `
@sure order yes-no
? «Marta è a casa» can be “Marta is home”. Said with another tune, it’s “Is Marta home?”
= true
> The words stay where they are, and the voice does the asking. «È a casa Marta?» works as well.
@predict who-what own
Somebody has just learned some Italian. They want to ask a friend “What do you want?” and say «Chi vuoi?»
? What did they ask?
- “What do you want?” ~ That would be «Che cosa vuoi?», or just «Cosa vuoi?»
= “Who do you want?”
- “Where are you going?” ~ That would be «Dove vai?»
< The friend looks around: “Who? There’s nobody here.”
> «Chi» sounds like “key”, and it’s Spanish «quién».
@wrong train own
Four questions, each with its answer.
? Which pair doesn’t go together?
- «Chi è?» «Sono io!» ~ They go together: “Who is it?” “It’s me!”
- «Quanto costa?» «Due euro.» ~ They go together: “How much is it?”
= «Quando vieni?» «In treno.»
- «Dove andate?» «Al mare.» ~ They go together: “Where are you going?”
> «In treno» says how, so the question would be «Come vieni?» «Quando» needs a time.
@order tomorrow own
“Why don’t you come with us tomorrow?”
? Build it in Italian.
+ «Perché non»
+ «vieni»
+ «con noi»
+ «domani?»
> Word for word, it’s the Spanish: «¿Por qué no vienes con nosotros mañana?»
@order museum own
“Excuse me, do you know what time the museum opens?” It’s said to a stranger.
? Build it in Italian.
+ «Scusi,»
+ «sa a che ora»
+ «apre»
+ «il museo?»
> «Sa» is for «Lei». «A che ora» is Spanish «a qué hora».`,
  }),
  lesson({
    id: 'it.clock', title: 'Numbers, time and days', facts: 'numbers time quarter one habit accents own',
    idea: 'Hours are plural, as in Spanish: «sono le tre». One o’clock is «è l’una». Add minutes with «e»: «le tre e venti». Take them off the next hour with «meno»: «le quattro meno dieci».',
    hint: '«E» adds minutes, and «meno» takes them away. Past twelve, take twelve off.',
    example: `| 3:15 | «le tre e un quarto»
| 3:30 | «le tre e mezza»
| 3:45 | «le quattro meno un quarto»
| 17:00 | «le diciassette»
| 21 | «ventuno»
| 28 | «ventotto»
| 33 | «trentatré»
> Half past is «e mezza» or «e mezzo».
> Noon is «è mezzogiorno», and midnight is «è mezzanotte».
> Trains and stores count to 24, so «le diciotto» is six in the evening.
> «Venti» and the other tens drop their last vowel before «uno» and «otto».
> The week is «lunedì», «martedì», «mercoledì», «giovedì», «venerdì», «sabato», «domenica». It starts on Monday.`,
    make: {
      word: [
        say('write', (r) => { const n = r.pick([17, 18, 19, r.int(2, 9) * 10 + r.int(1, 9), r.int(2, 9) * 10 + r.pick([1, 3, 8])]), w = numeral(n), t = TENS[Math.floor(n / 10)], u = n % 10; return { ask: `Write ${n} in Italian, as one word.`, words: [w, ...(n > 20 && u ? [`${n % 10 === 1 || n % 10 === 8 ? t.slice(0, -1) : t} ${UNITS[u]}`] : [])], near: [...(u === 1 || u === 8 ? [[`${t}${UNITS[u]}`, 'Two vowels meet there, and the first one goes.'] as [string, string]] : []), ...(n < 20 ? [[`dici${UNITS[u]}`, 'Nearly. There’s a little more in the middle.'] as [string, string], [`${UNITS[u]}dici`, 'That’s how 11 to 16 go. From 17 on, the ten comes first.'] as [string, string]] : []), ...(u && n > 20 ? [[`${t} e ${UNITS[u]}`, 'Spanish has a «y» there. Italian has nothing.'] as [string, string]] : [])], why: `«${w[0].toUpperCase()}${w.slice(1)}». ${n < 20 ? '17, 18 and 19 start with the ten. 11 to 16 end with it.' : u === 1 || u === 8 ? `«${t[0].toUpperCase()}${t.slice(1)}» drops its last vowel before «${UNITS[u]}».` : u === 3 ? '«Tre» gets an accent at the end of a longer number.' : 'The ten and then the one, with no «y» between them.'}` } }),
        say('time', (r) => {
          const h = r.int(1, 12), m = r.pick([5, 10, 15, 20, 25, 30, 40, 45, 50, 55]), less = m > 30, name = less ? (h % 12) + 1 : h, off = less ? 60 - m : m
          const part = ` ${less ? 'meno' : 'e'} ${off === 15 ? 'un quarto' : off === 30 ? 'mezza' : numeral(off)}`, t = clock(h, m), alt = clock(name, off), lower = clock(h === 1 ? 12 : h - 1, 60 - off)
          const near: [string, string][] = less ? [[alt, '«Meno» takes minutes away from the hour.'], [clock(name, m), 'The minutes are right. It’s the hour before that one.']] : [[lower, '«E» adds minutes to the hour.']]
          return { scene: { text: [`«${name === 1 ? 'È' : 'Sono'} ${hours(name)}${part}.»`] }, ask: 'What time is it? Type it like 4:05.', words: timed(t, ['am', 'pm'], true), near: near.flatMap(([x, why]) => timed(x, ['am', 'pm'], true).map((y): [string, string] => [y, why])), why: `It’s ${t}. ${less ? `«Meno» takes ${off} minutes away from ${name}.` : off === 15 ? '«Un quarto» is a quarter of an hour.' : off === 30 ? '«Mezza» is half, as in «media».' : `«E» adds the ${off} minutes.`}`.trim() }
        }),
        say('evening', (r) => {
          const h = r.int(1, 11), m = r.pick([0, 5, 10, 20, 25, 35, 40, 50]), t = clock(h, m), full = clock(h + 12, m)
          return { scene: { text: [`«Il treno parte alle ${numeral(h + 12)}${m ? ` e ${numeral(m)}` : ''}.»`] }, ask: 'When does it leave, on a clock that goes to 12? Type it like 4:05.', words: timed(t, ['pm']), near: [[full, 'That’s right on a clock that goes to 24. Take 12 off.'], [clock((h + 2) % 12 || 12, m), 'Take off 12, not 10.'], [`${t} am`, `The numbers are right. But ${h + 12} comes after noon, so it’s pm.`]].flatMap(([x, why]) => (x.endsWith('am') ? [x, x.replace(' am', 'am')] : timed(x)).map((y): [string, string] => [y, why])), why: `${full} is ${t} ${h < 6 ? 'in the afternoon' : 'in the evening'}: ${h + 12} − 12 = ${h}.` }
        }),
        say('day', (r) => {
          const today = r.int(0, 6), [it, by, en] = r.pick(WHEN), day = (n: number) => DAYS[(n + 14) % 7], key = day(today)
          return { scene: { text: [`«${it} ${day(today + by)}.»`] }, ask: 'What day is it today? Type it in Italian.', words: [key, `è ${key}`, `oggi è ${key}`], near: [[day(today + by), 'That’s the day in the sentence. Today is another one.'], [day(today + 2 * by), 'That’s the wrong direction.'], ...(Math.abs(by) === 2 ? [[day(today + 1), 'That’s tomorrow. «Dopodomani» is one day more.'] as [string, string]] : [])], why: `«${it}» is “${en}”, so today is «${key}».` }
        }),
      ],
      number: [['read', (r) => { const n = r.int(11, 99), u = n % 10, ten = Math.floor(n / 10); return { scene: { rows: [['The number', `«${numeral(n)}»`]] }, ask: 'What number is that? Type it in digits.', num: count(n), slips: [...(u && n > 20 && u !== ten ? [[u * 10 + ten, 'The ten comes first, as in English.'] as const] : []), ...(ten === 6 || ten === 7 ? [[(13 - ten) * 10 + u, '«Sessanta» is sixty, and «settanta» is seventy.'] as const] : [])], why: n < 20 ? `${n}: ${n < 17 ? 'the one and then the ten, «-dici».' : 'the ten, «dici-», and then the one.'}` : `«${TENS[ten][0].toUpperCase()}${TENS[ten].slice(1)}» is ${ten * 10}${u ? `, and «${UNITS[u]}» is ${u}` : ''}.` } }]],
    },
    items: `
@sure mondays habit
? «Il lunedì vado in piscina» means that you’re going to the pool this Monday.
= false
> It’s every Monday, like «los lunes». For this one, leave the article out: «Lunedì vado in piscina».
@wrong sixty numbers
? Which number isn’t written the Italian way?
- «diciotto» ~ That’s right: 18.
- «trentotto» ~ That’s right: 38, without the a of «trenta».
= «sessantauno»
- «novantanove» ~ That’s right: 99.
> «Sessantuno». The a of «sessanta» goes before «uno».
@all after-noon time
? Which of these are in the afternoon or the evening, on a clock that goes to 24?
= «alle diciannove»
- «alle nove e mezza» ~ That’s 9:30 in the morning.
= «alle quindici»
- «alle undici» ~ That’s 11 in the morning.
= «alle ventuno»
> 19, 15 and 21. Take off 12, and they’re 7, 3 and 9.
@predict lunch quarter
A friend writes: «Pranzo all’una meno un quarto. Vieni?»
? When do you have to be there?
= At 12:45
- At 1:15 ~ That would be «all’una e un quarto».
- At 1:00 ~ There’s a quarter to take off.
< You get there at 12:40, and the pasta’s already in the water.
> A quarter less than one. In the north and in Tuscany you may hear «un quarto all’una» for it.`,
  }),
  lesson({
    id: 'it.cafe', title: 'At the table', facts: 'coffee milk cover some polite own',
    idea: 'Ask with «vorrei», I’d like, and add «per favore». «Un caffè» is a small, strong espresso. With a drop of milk it’s «un caffè macchiato». For “some”, join «di» and the article: «del pane», «della frutta». At a restaurant, ask for the bill when you’re ready: «Il conto, per favore».',
    hint: '«Vorrei», then the thing, then «per favore». For some of it: «del», «della», «dei».',
    example: `| un caffè | an espresso
| un latte | a glass of milk
| acqua naturale | still water
| acqua frizzante | sparkling water
| il conto | the bill
| il coperto | a charge for your place at the table
> Prices have a comma where English has a point: «1,30 €» is one euro thirty.
> The «coperto» is per person, and it has to be shown before you order. Not every place has one.
> A dinner goes «antipasto», «primo», «secondo», «dolce». Nobody has to order all four.`,
    make: {
      number: [
        ['bar', (r) => {
          const [a, b, c] = r.shuffle(BAR), pa = r.int(a[3], a[4]) * 10, pb = r.int(b[3], b[4]) * 10, pc = r.int(c[3], c[4]) * 10, n = r.int(2, 4)
          return { scene: { rows: [[a[0], euro(pa)], [b[0], euro(pb)], [c[0], euro(pc)]], text: [`You say: «Vorrei ${HOW_MANY[n]} ${a[1]} e ${b[2] === 'f' ? 'una' : 'un'} ${b[0]}, per favore.»`] }, ask: 'What will it cost? Type it with a point, like 4.50.', num: count((n * pa + pb) / 100, 'euros', 2), slips: [[(pa + pb) / 100, `That’s one of each. «${HOW_MANY[n][0].toUpperCase()}${HOW_MANY[n].slice(1)}» is ${n}.`], [(n * pa + pb + pc) / 100, `Nobody asked for «${c[0]}».`], [(n * pb + pa) / 100, `It’s ${n} of the first one, and one of the other.`]], why: `«${HOW_MANY[n][0].toUpperCase()}${HOW_MANY[n].slice(1)} ${a[1]}» come to ${euro(n * pa)}, and «${b[2] === 'f' ? 'una' : 'un'} ${b[0]}» is ${euro(pb)}. That’s ${euro(n * pa + pb)}.` }
        }],
        ['table', (r) => {
          const n = r.int(2, 4), each = r.pick([150, 200, 250, 300]), [a, b] = r.shuffle(DISHES), x = r.int(1, n - 1), sum = a[1] * x + b[1] * (n - x)
          return { scene: { rows: [[a[0], euro(a[1] * 100)], [b[0], euro(b[1] * 100)], ['Coperto', `${euro(each)} a persona`], ['You order', `${x} of the first dish, ${n - x} of the second`]], text: [`A table for ${n}, with nothing to drink.`] }, ask: 'How much is the bill? Type it with a point, like 24.50.', num: count(sum + (n * each) / 100, 'euros', 2), slips: [[sum, 'There’s a «coperto» for each person.'], [sum + each / 100, `The «coperto» is per person, and there are ${n} of you.`]], why: `The food is ${euro(sum * 100)}. The «coperto» is ${n} times ${euro(each)}, which is ${euro(n * each)}.` }
        }],
      ],
      word: [say('some', (r) => { const [key, w, en, g] = r.pick(SOME); return { scene: { rows: [['Sentence', `«Vorrei ___ ${w}»`], ['It means', `I’d like some ${en}`], [`${w[0].toUpperCase()}${w.slice(1)} is`, g]] }, ask: 'Join «di» with the article, and fill the gap.', words: [key], near: [...PARTS.filter((x) => x !== key).map((x): [string, string] => [x, g.includes('more') !== /^(dei|degli|delle)$/.test(x) ? (g.includes('more') ? 'There’s more than one.' : 'That’s for more than one.') : g.startsWith('f') !== /^(della|delle)$/.test(x) && x !== 'dell’' && key !== 'dell’' ? `It’s ${g.split(',')[0]}.` : `Look at how «${w}» starts.`]), ['di', 'It has to join up with the article.'], ['de', 'That’s the Spanish.']], why: `«Vorrei ${key}${key.endsWith('’') ? '' : ' '}${w}». The article would be «${{ del: 'il', dello: 'lo', della: 'la', 'dell’': 'l’', dei: 'i', degli: 'gli', delle: 'le' }[key]}», and «di» joins up with it.` } })],
    },
    items: `
@predict latte coffee milk
On your first morning in Milan, you ask for «un latte, per favore».
? What comes?
- An espresso with steamed milk ~ That’s near a «cappuccino», or a «caffellatte».
= A glass of milk
- An iced coffee ~ That would be a «caffè freddo».
< You get plain milk, and a kind look.
> «Latte» is milk, like «leche». If you want coffee in it, the word «caffè» has to be there somewhere.
@sure peppers own
? A pizza «con peperoni» comes with slices of spicy sausage.
= false
> «Peperoni» are bell peppers. For the sausage, look for «salame piccante».
@sure blunt own
? «Voglio un caffè» is a mistake in Italian.
= false
> The grammar’s fine. It’s “I want a coffee”, and in a café it can sound short. «Vorrei un caffè» is softer.
@order courses own
Four people order everything there is.
? In what order does it come to the table?
+ «Antipasto»: olives and cheese
+ «Primo»: spaghetti with tomato
+ «Secondo»: chicken with potatoes
+ «Dolce»: tiramisù
> «Primo» is first and «secondo» is second, though the «antipasto» comes before them both.
@wrong dessert own
Under «Primi» on a menu, one thing is in the wrong place.
? Which one?
= «Tiramisù»
- «Risotto ai funghi» ~ It’s rice with mushrooms, and rice is a «primo».
- «Gnocchi al pomodoro» ~ They’re small dumplings with tomato, a «primo».
- «Lasagne» ~ It’s pasta, so it’s a «primo».
> It’s a dessert, so it goes under «Dolci». «Tirami su» is “pick me up”.
@all drinks own
? Which of these can you drink?
= «una spremuta d’arancia»
- «un cucchiaio» ~ That’s a spoon.
= «un’acqua frizzante»
= «un tè freddo»
- «un tovagliolo» ~ That’s a napkin.
= «un succo di mela»
> Fresh orange juice, sparkling water, iced tea and apple juice.`,
  }),
  lesson({
    id: 'it.way', title: 'Asking the way', facts: 'joined joined-list da-uses countries own',
    idea: 'Small words join up with the article after them. Spanish does it in «al» and «del». Italian does it with five of them: «al», «dal», «del», «nel», «sul». When you’ve asked the way, listen for three things. «Dritto» is straight on. «A destra» is right, and «a sinistra» is left.',
    hint: 'Write the small word, then the article, and double the l. «In» turns into «ne-».',
    example: `| | il museo | la piazza
| a, to | «al» | «alla»
| da, from | «dal» | «dalla»
| di, of | «del» | «della»
| in, in | «nel» | «nella»
| su, on | «sul» | «sulla»
> To ask: «Scusi, dov’è la stazione?»
> The rest go the same way: «allo stadio», «nell’acqua», «dai monti», «sugli alberi», «delle case».
> «Da» with a person is their place: «Vado da Marco», «Vado dal dentista».
> It’s «a» for a city and «in» for a country: «a Roma», «in Italia». The United States keeps its article: «negli Stati Uniti».`,
    make: {
      word: [
        say('join', (r) => {
          const [front, small, art, w, enFront, enRest] = r.pick(PLACE), key = JOIN[small][art], same = Object.entries(JOIN[small]).filter(([a]) => a !== art).map(([, x]): [string, string] => [x, `The small word is right. But it’s «${art}${art.endsWith('’') ? '' : ' '}${w}».`]), rest = (Object.keys(JOIN) as Small[]).filter((s) => s !== small).map((s): [string, string] => [JOIN[s][art], `That has «${s}» in it. Here it’s «${small}».`])
          return { scene: { rows: [['Sentence', `«${front} ___ ${w}»`], ['To join', `«${small} + ${art}»`], ['It means', `${enFront} ${enRest}`]] }, ask: 'What goes in the gap?', words: [key], near: [...same, ...rest, [`${small} ${art}`, 'They run together into one word.'], ...(small === 'in' ? [[`in${art}`, '«In» changes its shape: it starts with ne-.'] as [string, string]] : [])], why: `«${front} ${key}${key.endsWith('’') ? '' : ' '}${w}». ${small === 'in' ? `«In» turns into «ne-», and «${art}» joins on.` : `«${small[0].toUpperCase()}${small.slice(1)}» and «${art}» run together.`}` }
        }),
        say('turns', (r) => {
          const from = r.int(0, 3), steps = [r.pick(TURNS.slice(0, 2)), r.pick(TURNS), r.pick(TURNS.slice(0, 2))], end = steps.reduce((d, [, by]) => (d + by) % 4, from), right = COMPASS[end], flip = steps.reduce((d, [, by]) => (d + (by === 1 ? 3 : by === 3 ? 1 : by)) % 4, from)
          return { scene: { text: [`You’re walking ${COMPASS[from]}. Someone tells you: «${steps[0][0][0].toUpperCase()}${steps[0][0].slice(1)}, poi ${steps[1][0]}, poi ${steps[2][0]}.»`] }, ask: 'Which way are you walking at the end? Type north, south, east or west.', words: [right], near: [[COMPASS[flip], '«Destra» is right, and «sinistra» is left.'], ...COMPASS.map((c): [string, string] => [c, 'Take the turns one at a time, and turn the page as you go.'])].filter(([x], i, all) => x !== right && all.findIndex(([y]) => y === x) === i) as [string, string][], why: `${steps.map(([s, by], i) => `«${s}»: ${COMPASS[(steps.slice(0, i).reduce((d, [, b]) => (d + b) % 4, from) + by) % 4]}`).join('. ')}.`.replace(/(^|\. )«(.)/g, (_, a: string, b: string) => `${a}«${b.toUpperCase()}`), look: '«Destra» is right, «sinistra» is left, «dritto» is straight on, and «torna indietro» is turn around.' }
        }),
      ],
    },
    items: `
@word dentist da-uses own
Spanish says «Voy al dentista». In Italian, going to a person has a small word of its own.
? What goes in the gap? «Vado ___ dentista.»
= dal
- al ~ That works for a place: «al cinema». A dentist is a person, so it’s «da».
- da ~ Right word. It’s «il dentista», so join them.
- a ~ That’s for a place, and it would need the article too.
> «Dal dentista», and with a name, «da Paolo». It’s “at Paul’s” in one small word.
@word country countries own
It’s «a» for a city, and another small word for a country.
? What goes in the gap? «Abito a Parigi, ___ Francia.»
= in
- a ~ That’s for the city. A country has «in».
- nella ~ With the name of a country alone, it’s plain «in».
- en ~ That’s the Spanish.
> «A Parigi, in Francia». Spanish has «en» for both.
@sure straight own
? If someone tells you «sempre dritto», you take the next right.
= false
> Keep going straight. It’s the pair that trips people in Spanish too: «derecho» is straight on, and «derecha» is right. In Italian, right is «destra».
@wrong bag joined own
? Which line is off?
- «Il libro è sul tavolo.» ~ Right: «su» and «il».
- «Andiamo allo stadio.» ~ Right: «a» and «lo».
= «Le chiavi sono in la borsa.»
- «Vengo con la bici.» ~ Right. «Con» stays apart from «la».
> «Nella borsa». «In» and «la» have to join.
@order corner own
“Go straight to the traffic light, then turn left: the museum is in front of the church.”
? Build it in Italian.
+ «Vai dritto»
+ «fino al semaforo,»
+ «poi gira a sinistra:»
+ «il museo è»
+ «davanti alla chiesa.»
> Two joined words are in there: «al» and «alla».
@predict office da-uses own
You ask where Giulia is, and somebody says «È dal medico».
? Where’s Giulia?
- At work, as a doctor ~ That would be «fa il medico».
= At the doctor’s
- On the way back from the doctor ~ That would be «torna dal medico». Here the verb is «è».
< Giulia texts you an hour later: all fine.
> «Da» with a person is that person’s place, whether you’re there or on your way.`,
  }),
] }
