// What you like, what you did, where you went, and reading what's on a wall, a
// phone or a door.

import { good, opt, type Unit } from '../../plain/kit.ts'
import { lesson, say, timed } from '../kit.ts'

/** What someone likes, what it means, and whether it's more than one thing. */
const LIKES: readonly (readonly [string, string, boolean])[] = [
  ['il gelato', 'ice cream', false], ['la musica', 'music', false], ['questa canzone', 'this song', false], ['il mare', 'the sea', false], ['leggere', 'to read', false], ['cucinare', 'to cook', false], ['nuotare', 'to swim', false],
  ['i gatti', 'cats', true], ['le olive', 'olives', true], ['gli spaghetti', 'spaghetti', true], ['i film italiani', 'Italian movies', true], ['le montagne', 'mountains', true], ['questi colori', 'these colors', true],
]
const TO: readonly (readonly [string, string, string])[] = [['I', 'mi', 'me'], ['You', 'ti', 'te'], ['We', 'ci', 'nos']]

/** Whole verb, second form, what the verb means, and a line for it. */
const DID: readonly (readonly [string, string, string, string])[] = [
  ['parlare', 'parlato', 'to speak', 'con tua madre'], ['mangiare', 'mangiato', 'to eat', 'una pizza'], ['comprare', 'comprato', 'to buy', 'il pane'], ['lavorare', 'lavorato', 'to work', 'tutto il giorno'], ['trovare', 'trovato', 'to find', 'le chiavi'], ['giocare', 'giocato', 'to play', 'a calcio'],
  ['vendere', 'venduto', 'to sell', 'la bici'], ['ricevere', 'ricevuto', 'to get', 'una lettera'], ['avere', 'avuto', 'to have', 'un’idea'], ['ripetere', 'ripetuto', 'to repeat', 'la domanda'],
  ['dormire', 'dormito', 'to sleep', 'bene'], ['finire', 'finito', 'to finish', 'i compiti'], ['capire', 'capito', 'to understand', 'tutto'], ['sentire', 'sentito', 'to hear', 'un rumore'], ['pulire', 'pulito', 'to clean', 'la cucina'],
]
/** The ones with a form of their own: the verb, that form, what it means, Spanish, an English cousin, a line. */
const OWN: readonly (readonly [string, string, string, string, string, string])[] = [
  ['fare', 'fatto', 'to do, to make', 'hecho', 'fact', 'una foto'], ['dire', 'detto', 'to say', 'dicho', 'edict', 'la verità'], ['scrivere', 'scritto', 'to write', 'escrito', 'script', 'un messaggio'], ['leggere', 'letto', 'to read', 'leído', 'lecture', 'il giornale'],
  ['vedere', 'visto', 'to see', 'visto', 'vista', 'un film'], ['aprire', 'aperto', 'to open', 'abierto', 'aperture', 'la porta'], ['rompere', 'rotto', 'to break', 'roto', 'rupture', 'un bicchiere'], ['cuocere', 'cotto', 'to cook', 'cocido', 'terra-cotta', 'il pesce'], ['coprire', 'coperto', 'to cover', 'cubierto', 'covert', 'la pentola'],
]
const ALSO: Readonly<Record<string, string>> = { vedere: 'veduto' }

/** Who, one or many, and which gender. */
const DOERS: readonly (readonly [string, string, 'm' | 'f', boolean])[] = [['mio padre', 'my father', 'm', false], ['mia sorella', 'my sister', 'f', false], ['i miei amici', 'my friends', 'm', true], ['le ragazze', 'the girls', 'f', true], ['il treno', 'the train', 'm', false], ['la barca', 'the boat', 'f', false], ['i turisti', 'the tourists', 'm', true], ['le mie cugine', 'my cousins, all girls', 'f', true]]
const WENT: readonly (readonly [string, string, string])[] = [['arrivare', 'arrivat', 'to arrive'], ['partire', 'partit', 'to leave'], ['tornare', 'tornat', 'to come back'], ['andare', 'andat', 'to go'], ['restare', 'restat', 'to stay'], ['venire', 'venut', 'to come']]
const END = { m: ['o', 'i'], f: ['a', 'e'] } as const
/** A second form in its sentence, what it means, and its helper. */
const HELPED: readonly (readonly [string, string, 'essere' | 'avere'])[] = [['arrivati tardi', 'got there late', 'essere'], ['andati al mare', 'went to the beach', 'essere'], ['tornati a casa', 'went back home', 'essere'], ['partiti ieri', 'left yesterday', 'essere'], ['mangiato una pizza', 'ate a pizza', 'avere'], ['dormito bene', 'slept well', 'avere'], ['comprato i biglietti', 'bought the tickets', 'avere'], ['visto un film', 'saw a movie', 'avere'], ['camminato molto', 'walked a lot', 'avere']]
const MANY = [['noi', 'we', 'siamo', 'abbiamo'], ['voi', 'you, two or more', 'siete', 'avete'], ['i miei amici', 'my friends', 'sono', 'hanno'], ['loro', 'they', 'sono', 'hanno']] as const

const cap = (s: string): string => `${s[0].toUpperCase()}${s.slice(1)}`
const at = (m: number): string => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
const WEEK = [['Monday', 'lunedì'], ['Tuesday', 'martedì'], ['Wednesday', 'mercoledì'], ['Thursday', 'giovedì'], ['Friday', 'venerdì'], ['Saturday', 'sabato'], ['Sunday', 'domenica']] as const
const LATE = [[10, 'dieci'], [15, 'quindici'], [20, 'venti'], [25, 'venticinque'], [35, 'trentacinque'], [40, 'quaranta']] as const

export const TELLING: Unit = { title: 'Telling and reading', skills: [
  lesson({
    id: 'it.like', title: 'Mi piace, mi piacciono', facts: 'piacere a-me own',
    idea: '«Mi piace» works like «me gusta». The thing you like sets the verb.\n- One thing: «mi piace il mare».\n- More than one: «mi piacciono i gatti».\n- A whole verb counts as one: «mi piace leggere».\nWith a name, put «a» in front: «a Marco piace il calcio».',
    hint: 'How many things are liked? One, or a verb: «piace». More: «piacciono».',
    example: `| me gusta el mar | «mi piace il mare»
| te gusta | «ti piace»
| nos gusta | «ci piace»
| me gustan los gatos | «mi piacciono i gatti»
| a Marco le gusta leer | «a Marco piace leggere»
> Look at the last row. Spanish has an extra «le», and Italian has nothing there.
> «Non mi piace» is “I don’t like it”. «Mi dispiace» is “I’m sorry”.
> People do say «a me mi piace», as in Spanish. In writing it’s «a me piace», or just «mi piace».`,
    make: {
      word: [
        say('one-many', (r) => { const [x, en, many] = r.pick(LIKES), [, it, es] = r.pick(TO), key = many ? 'piacciono' : 'piace', verb = /re$/.test(x) && !x.includes(' '); return { scene: { rows: [['Sentence', `«${cap(it)} ___ ${x}»`], ['It means', `«${es} ${many ? 'gustan' : 'gusta'}»: ${en}`]] }, ask: 'Is it «piace» or «piacciono»?', words: [key], near: [[many ? 'piace' : 'piacciono', many ? `More than one thing is liked: «${x}».` : verb ? 'A whole verb counts as one thing.' : 'Only one thing is liked.'], [many ? 'piaciono' : 'piacce', 'Watch the c’s. It’s «piace», and «piacciono».'], ['piaccio', 'That would be you that somebody likes.']], why: `«${cap(it)} ${key} ${x}». ${many ? 'More than one, so «piacciono», like «gustan».' : verb ? 'A verb counts as one, as with «gusta».' : 'One thing, so «piace», like «gusta».'}` } }),
        say('who', (r) => { const [en, it, es] = r.pick(TO), [x, xEn, many] = r.pick(LIKES.filter(([w]) => !w.endsWith('re') || w === 'il mare')); return { scene: { rows: [['English', en === 'You' ? `You like ${xEn}, to a friend` : `${en} like ${xEn}`], ['Italian', `«___ ${many ? 'piacciono' : 'piace'} ${x}.»`]] }, ask: 'Which small word goes in the gap? It has two letters.', words: [it], near: [...TO.filter(([, w]) => w !== it).map(([e, w]): [string, string] => [w, `That’s for “${e}”.`]), ...({ mi: [['io', 'That’s for someone who does the work. Here the thing you like does it.'], ['me', 'That’s the Spanish, or the end of «a me». In two letters, it’s «mi».']], ti: [['tu', 'That’s for someone who does the work. Here the thing you like does it.'], ['te', 'That’s the Spanish, or the end of «a te». In two letters, it’s «ti».']], ci: [['noi', 'That’s for someone who does the work, or the end of «a noi». In two letters, it’s «ci».'], ['nos', 'That’s the Spanish.']] } as Record<string, [string, string][]>)[it]], why: `«${cap(it)} ${many ? 'piacciono' : 'piace'} ${x}». «${cap(it)}» is Spanish «${es}».` } }),
      ],
    },
    items: `
@predict sorry piacere own
In a store you ask for stamps. The clerk smiles and says: «Mi dispiace!»
? What’s going on?
= They don’t have any
- They don’t like stamps ~ That would be «Non mi piacciono i francobolli».
- They like your question ~ That would be «Mi piace», without the «dis-».
< The clerk points to the post office across the street.
> «Mi dispiace» is “I’m sorry”. It isn’t the opposite of «mi piace», though it looks like it.
@sure a-me a-me
? In careful writing, it’s «a me piace» or «mi piace», and not the two together.
= true
> Out loud you’ll hear «a me mi piace», and people have said it for centuries. On paper, choose one.
@wrong ice-cream piacere
? Which line is off?
- «Mi piace nuotare.» ~ Right. A whole verb counts as one thing.
- «Ti piacciono i film?» ~ Right. «Film» doesn’t change, but «i» says there’s more than one.
- «Non ci piace la pioggia.» ~ Right: we don’t like rain.
= «Mi piacciono il gelato.»
> One thing: «Mi piace il gelato». Even three scoops of it.
@all after-piacciono own
? Which of these could come after «mi piacciono»?
= «le lingue»
- «ballare» ~ A whole verb takes «piace».
- «la neve» ~ That’s one thing, so it takes «piace».
= «gli animali»
- «viaggiare in treno» ~ It starts with a whole verb, so it takes «piace».
> Languages and animals. The articles «le» and «gli» give them away.
@order old-movies own
“My sister likes old movies.”
? Build it in Italian.
+ «A mia sorella»
+ «piacciono»
+ «i vecchi film.»
> No extra word for «le»: Spanish has «A mi hermana le gustan». The movies are many, so it’s «piacciono».`,
  }),
  lesson({
    id: 'it.past-have', title: 'Ho mangiato', facts: 'past odd-past own',
    idea: 'To say what happened, take «ho», «hai», «ha» and add a second form: «ho mangiato», I ate. It’s built like «he comido». The second form goes by family. «-are» gives «-ato», «-ere» gives «-uto», and «-ire» gives «-ito». Some everyday verbs have a form of their own, like «visto», seen, and «scritto», written.',
    hint: '«-ato», «-uto» or «-ito». If the verb is an odd one, think of Spanish or of English.',
    example: `| Verb | Second form | Spanish
| parlare | «parlato» | hablado
| vendere | «venduto» | vendido
| dormire | «dormito» | dormido
| scrivere | «scritto» | escrito
| fare | «fatto» | hecho
| dire | «detto» | dicho
> «Ieri ho mangiato» is fine for yesterday. In Mexico, «ayer he comido» would sound odd.
> Where Spanish has ch, there’s the tt you know from «notte».
> Novels, and many people in the South, have one more past: «mangiai», like «comí».`,
    make: {
      word: [
        say('regular', (r) => { const [v, form, en, rest] = r.pick(DID), stem = v.slice(0, -3), own = `${{ are: 'a', ere: 'u', ire: 'i' }[v.slice(-3) as 'are']}to`; return { scene: { rows: [['The verb', `«${v}», ${en}`], ['Sentence', `«Ho ___ ${rest}»`]] }, ask: 'Which form goes in the gap?', words: [form], near: [...['ato', 'uto', 'ito'].filter((e) => e !== own).map((e): [string, string] => [`${stem}${e}`, `That ending is for another family. This verb is in «-${v.slice(-3)}».`]), [`${stem}${own.replace('t', 'd')}`, 'Spanish has a d there. Italian has a t.'], [v, 'That’s the whole verb. After «ho» it has to change.']], why: `«Ho ${form} ${rest}». «-${v.slice(-3)}» gives «-${own}».` } }),
        say('own-form', (r) => { const [v, form, en, es, cousin, rest] = r.pick(OWN), stem = v.slice(0, -3); return { scene: { rows: [['The verb', `«${v}», ${en}`], ['Spanish', `«${es}»`], ['A cousin', `“${cousin}”`], ['Sentence', `«Ho ___ ${rest}»`]] }, ask: 'This verb has a form of its own. What goes in the gap?', words: [form, ...(ALSO[v] ? [ALSO[v]] : [])], near: [[`${stem}${{ are: 'ato', ere: 'uto', ire: 'ito' }[v.slice(-3) as 'are']}`, 'That would be the regular one, and people would get it. This verb goes its own way.'], [es, form === es ? '' : 'That’s the Spanish. Italian is close.'], [form.replace('tt', 't'), 'Nearly. The t is double.'], [v, 'That’s the whole verb. After «ho» it has to change.']].filter(([x]) => x !== form && x !== ALSO[v]) as [string, string][], why: `«Ho ${form} ${rest}». ${form.includes('tt') ? /ch|fact|edict|script|lect|rupt/.test(es + cousin) ? 'Where the cousin has ct or pt, Italian has tt.' : 'It has a double t.' : es === form ? 'It’s the same as in Spanish.' : `It’s close to «${es}».`}` } }),
      ],
    },
    items: `
@word i-ate past
The verb is «mangiare», to eat.
? Type “I ate” in Italian, in two words.
= ho mangiato
& io ho mangiato
- mangiai ~ That’s the past of novels, and of many people in the South. This one takes two words.
- mangiato ~ That’s the second half. It needs its helper in front.
- sono mangiato ~ Careful: that’s nearly “I’ve been eaten”. The helper here is «avere».
- ho mangiare ~ The helper is right. Now the second form.
> «Ho mangiato». It’s “I ate” and “I’ve eaten” in one.
@sure yesterday past
? «Ieri ho lavorato molto» is a normal way to say that you worked a lot yesterday.
= true
> Italian uses this past for what’s just happened and for long ago. You don’t have to choose as you do in Spanish between «he trabajado» and «trabajé».
@wrong window odd-past
? Which line is off?
- «Ho perso le chiavi.» ~ Right. «Perdere» has its own form, «perso», and also «perduto».
= «Ho aprito la finestra.»
- «Hai sentito?» ~ Right: did you hear?
- «Abbiamo capito.» ~ Right: we understood.
> «Ho aperto». It’s close to «abierto», and to “aperture” in a camera.
@predict breakfast own
You’re staying with a family in Bologna. In the morning, someone asks «Hai fatto colazione?»
? What’s the question?
- Whether you slept well ~ That would be «Hai dormito bene?»
- Whether you made your bed ~ That would be «Hai fatto il letto?»
= Whether you’ve had breakfast
< You say «Non ancora», not yet, and a cup of milk and coffee turns up.
> «Fare colazione» is to have breakfast. «Fatto» goes with it in the past.
@order repeat own
“I didn’t understand the question. Can you repeat it, please?” It’s said to a stranger.
? Build it in Italian.
+ «Non ho»
+ «capito la domanda.»
+ «Può ripeterla,»
+ «per favore?»
> A good one to know by heart. «-la» at the end is “it”, for «la domanda», as in Spanish «repetirla».`,
  }),
  lesson({
    id: 'it.past-be', title: 'È arrivata', facts: 'helper past own',
    idea: 'Some verbs take «essere» in the past. Many are about going, coming or staying: «sono andato», «siamo partiti», «è rimasto». Spanish has nothing like it, so it takes some getting used to. With «essere», the second form matches who did it: «mio padre è arrivato», and «mia madre è arrivata».',
    hint: 'Going, coming, staying, being born: «essere». Then the ending goes with who it was.',
    example: `| Who | «arrivare» | «dormire»
| mio padre | «è arrivato» | «ha dormito»
| mia madre | «è arrivata» | «ha dormito»
| i ragazzi | «sono arrivati» | «hanno dormito»
| le ragazze | «sono arrivate» | «hanno dormito»
> Look down the last column. Here, with «avere», the second form doesn’t move.
> Not every verb of moving is in the club: «ho camminato», «ho viaggiato».
> «Mi sono alzato», I got up. Verbs with «mi», «ti», «si» take «essere» too.`,
    make: {
      word: [
        say('ending', (r) => { const [who, whoEn, g, many] = r.pick(DOERS), [v, stem, en] = r.pick(WENT), key = `${stem}${END[g][many ? 1 : 0]}`; return { scene: { rows: [['The verb', `«${v}», ${en}`], ['Who', whoEn], ['Sentence', `«${cap(who)} ${many ? 'sono' : 'è'} ___»`]] }, ask: 'Which form goes in the gap?', words: [key], near: [...(['m', 'f'] as const).flatMap((x) => [0, 1].map((n): [string, string] => [`${stem}${END[x][n]}`, `It has to match «${who}»: ${g === 'f' ? 'feminine' : 'masculine'}, and ${many ? 'more than one' : 'just one'}.`])), [v, 'That’s the whole verb. After «essere» it has to change.'], ...(v === 'venire' ? [[`venit${END[g][many ? 1 : 0]}`, 'The ending is right. «Venire» has an odd middle: «venut-».'] as [string, string]] : [])], why: `«${cap(who)} ${many ? 'sono' : 'è'} ${key}». The ending is ${END[g][many ? 1 : 0]}: ${g === 'f' ? 'feminine' : 'masculine'}, and ${many ? 'more than one' : 'one'}.` } }),
        say('helper', (r) => { const [who, whoEn, be, have] = r.pick(MANY), [rest, en, v] = r.pick(HELPED), key = v === 'essere' ? be : have; return { scene: { rows: [['Who', `«${who}», ${whoEn}`], ['Sentence', `«___ ${rest}»`], ['It means', en]] }, ask: 'Which form of «essere» or «avere» goes in the gap?', words: [key], near: [[v === 'essere' ? have : be, v === 'essere' ? 'The person is right. But this verb takes «essere». The -i at the end of the second form shows it.' : 'The person is right. But this verb takes «avere». The -o at the end of the second form shows it.'], ...MANY.filter(([w]) => w !== who).map((m): [string, string] => [v === 'essere' ? m[2] : m[3], `That’s for «${m[0]}».`]).filter(([x]) => x !== key)], why: `«${cap(who)} ${key} ${rest}». ${v === 'essere' ? 'A verb of going and coming, so «essere».' : rest.startsWith('camminato') ? 'Walking is moving, and yet «camminare» takes «avere».' : 'Not a verb of going or staying, so «avere».'}` } }),
      ],
    },
    items: `
@predict postcard past own
A postcard ends: «Siamo andate al mare tutti i giorni!»
? Who wrote it?
- One man ~ «Siamo» is we, so there’s more than one.
- A man and a woman ~ One man in the group, and it would be «andati».
= Two women
< Two names are at the bottom: Lucia and Marta.
> «Andate» ends in e: more than one, and all of them women or girls.
@wrong went-out past helper
? Which line is off?
= «Mia sorella è uscito.»
- «Il treno è partito.» ~ Right. One train, and masculine.
- «Le mie zie sono arrivate.» ~ Right. More than one, and all feminine.
- «Mia sorella ha dormito.» ~ Right. With «avere», who did it doesn’t change the form.
> «È uscita». With «essere» it has to match «mia sorella».
@sure walked helper
? Walking is moving, so “I walked” is «sono camminato».
= false
> It’s «ho camminato». Going somewhere takes «essere», and the way you move often takes «avere». A dictionary tells you, and Italians look some of them up too.
@all with-essere helper
? Which of these take «essere» in the past?
= «nascere», to be born
- «mangiare», to eat ~ It’s «ho mangiato».
= «uscire», to go out
- «ballare», to dance ~ It’s «ho ballato», though your feet are moving.
= «venire», to come
= «restare», to stay
> Being born, going out, coming, staying: where you are has changed, or pointedly hasn’t.
@word born own
The verb is «nascere», to be born. Its second form is an odd one, close to “native” and to Spanish «nacido».
? What goes in the gap? «Mia nonna è ___ a Palermo.»
= nata
- nato ~ That’s for a man. It has to match «mia nonna».
- nasciuta ~ The ending is right. The word is shorter.
- nascita ~ That’s a word too: a birth.
> «È nata». For a grandfather, «è nato».`,
  }),
  lesson({
    id: 'it.read', title: 'Signs, messages, a menu', facts: 'signs own',
    idea: 'You can read more than you think. Read it all once and don’t stop at a hard word. Then look for what you know from Spanish, and for times, names and numbers. Many signs give an order with the whole verb: «spingere», push. «Vietato» tells you what isn’t allowed: «vietato entrare».',
    hint: 'Who wrote it, and what do they want you to do? The words you know will often tell you.',
    example: `| Spingere | push
| Tirare | pull
| Uscita | way out
| Vietato entrare | no entry
| Guasto | out of order
| Affittasi | for rent
| Saldi | sale: lower prices
> «Uscita» comes from «uscire», to go out. In Spanish it’s «salida».
> «Tirare» is a friend too: Spanish «tirar» can be to pull.`,
    make: {
      predict: [['open', (r) => {
        const start = r.pick([510, 540, 570]), noon = r.pick([750, 765, 780]), back = r.pick([900, 930, 960]), end = r.pick([1140, 1170, 1200]), day = r.int(0, 6)
        const t = r.pick([start - 25, start + 40, noon - 35, noon + 20, back - 40, back + 25, end - 30, end + 20]), open = day === 6 ? false : day === 5 ? t > start && t < noon : (t > start && t < noon) || (t > back && t < end)
        const why = day === 6 ? '«Domenica chiuso»: closed all day on Sunday.' : day === 5 ? `On Saturday it’s only from ${at(start)} to ${at(noon)}.` : open ? `${at(t)} is between ${t < noon ? `${at(start)} and ${at(noon)}` : `${at(back)} and ${at(end)}`}.` : t < start ? `It doesn’t open until ${at(start)}.` : t > end ? `It closes at ${at(end)}.` : `Between ${at(noon)} and ${at(back)} it’s closed for lunch.`
        const where = `«${cap(WEEK[day][1])}» is ${WEEK[day][0]}${day < 5 ? `, so go by the row for «lunedì – venerdì»` : ''}. ${day === 6 ? 'What does its row say?' : `Where does ${at(t)} fall?`}`
        return {
          scene: { text: [`A sign on a store. It’s ${WEEK[day][0]}, and it’s ${at(t)}.`], rows: [['lunedì – venerdì', `${at(start)}–${at(noon)}, ${at(back)}–${at(end)}`], ['sabato', `${at(start)}–${at(noon)}`], ['domenica', '«chiuso»']] }, ask: 'Can you go in?',
          options: open ? [good('Yes, it’s open'), opt('No, it’s closed', where)] : [opt('Yes, it’s open', where), good('No, it’s closed')],
          then: open ? 'The door opens, and a bell rings.' : 'The door is locked, and the lights are off.', why, look: day === 6 ? '«Domenica» is Sunday.' : 'Find the day first, then see if the time falls inside.',
        }
      }]],
      word: [say('late', (r) => { const [n, it] = r.pick(LATE), due = r.int(9, 20) * 60 + r.pick([5, 10, 25, 30, 40, 50]), t = at(due + n), more = (x: number) => [...timed(at(x), [x < 720 ? 'am' : 'pm']), ...(x < 780 ? [] : timed(at(x - 720), ['pm']))]; return { scene: { text: [`A message: «Sono sul treno. Dovevo arrivare alle ${at(due)}, ma siamo in ritardo di ${it} minuti. Mi aspetti alla stazione?»`] }, ask: 'When will the train get in? Type it like 14:05.', words: more(due + n), near: [...more(due).map((x): [string, string] => [x, 'That’s when it was due. «In ritardo» is late.']), ...more(due - n).map((x): [string, string] => [x, 'That would be early. «In ritardo» is late.'])], why: `It was due at ${at(due)}, and it’s ${n} minutes late: ${t}. «Mi aspetti» is “will you wait for me?”` } })],
    },
    items: `
@predict elevator own
On the elevator there’s a piece of paper: «Guasto».
? What do you do?
= Take the stairs
- Press harder ~ That won’t help. It isn’t working.
- Pay first ~ It looks like Spanish «gasto», something you spend. It isn’t.
< Four floors later, you’re there.
> «Guasto» is out of order. You’ll see it on ticket machines too.
@predict gate own
On a garden gate it says «Attenti al cane».
? What’s it about?
- A lost dog ~ That would be «cane smarrito», with a picture and a phone number.
- A place for dogs to play ~ That would be an «area cani».
= A dog behind the gate
< Something large says hello from the other side.
> «Attenti a» is “watch out for”. Whoever is in there has heard you by now.
@all tonight own
«Ciao! Stasera non posso venire, ho ancora molto da studiare. Ci vediamo sabato alle otto davanti al cinema? Porta l’ombrello, dicono che piove!»
? Which of these are true?
= They aren’t coming tonight
- They’ve finished studying ~ «Ho ancora molto da studiare»: there’s still a lot to do.
= You’d meet outside the movie theater ~ «Davanti al cinema» is in front of it.
- You’d meet on Sunday ~ «Sabato» is Saturday, as in Spanish.
= It may rain ~ «Dicono che piove», and you’re asked to bring an umbrella.
> «Ancora» is still, «davanti a» is in front of, and «ombrello» is an umbrella. If those were new, the words around them help: «studiare», «cinema», «piove».
@wrong apartment signs own
«Affittasi appartamento luminoso, terzo piano, due camere, vicino al mercato. No ascensore.»
? Someone sums it up in English. Which line is wrong?
- It’s near the market. ~ Right: «vicino al mercato».
= It’s for sale.
- It’s got two bedrooms. ~ Right: «due camere».
- You’ll have to use the stairs. ~ Right: «no ascensore», no elevator.
> «Affittasi» is for rent. For sale would be «vendesi».
@sure grass own
? «Vietato calpestare l’erba» asks you to stay off the grass.
= true
> «Erba» is «hierba», and «vietato» is not allowed. That’s enough to guess «calpestare», to step on.
@order pasta own
? These are from a recipe for pasta. Put them in order.
+ «Fai bollire l’acqua.»
+ «Aggiungi il sale e poi la pasta.»
+ «Dopo dieci minuti, scola la pasta.»
+ «Mescola con il sugo e servi subito.»
> Boil, add, drain, mix with the sauce. You can follow the water, even where a verb is new.`,
  }),
] }
