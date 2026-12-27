// Verbs for every day: to be and to have, the regular ones, the odd ones, and
// want, can, must and know. Each form is written by hand here; check.ts makes
// them again by rule, or has them typed a second time.

import type { Unit } from '../../plain/kit.ts'
import type { Rng } from '../../../engine/rng.ts'
import { lesson, say } from '../kit.ts'

/** io, tu, lui or lei, noi, voi, loro. */
type Six = readonly [string, string, string, string, string, string]
const six = (s: string): Six => s.split(' ') as unknown as Six
const V = {
  essere: six('sono sei è siamo siete sono'), avere: six('ho hai ha abbiamo avete hanno'), stare: six('sto stai sta stiamo state stanno'),
  parlare: six('parlo parli parla parliamo parlate parlano'), lavorare: six('lavoro lavori lavora lavoriamo lavorate lavorano'), abitare: six('abito abiti abita abitiamo abitate abitano'), ascoltare: six('ascolto ascolti ascolta ascoltiamo ascoltate ascoltano'),
  prendere: six('prendo prendi prende prendiamo prendete prendono'), scrivere: six('scrivo scrivi scrive scriviamo scrivete scrivono'), vedere: six('vedo vedi vede vediamo vedete vedono'), leggere: six('leggo leggi legge leggiamo leggete leggono'),
  dormire: six('dormo dormi dorme dormiamo dormite dormono'), partire: six('parto parti parte partiamo partite partono'), aprire: six('apro apri apre apriamo aprite aprono'),
  capire: six('capisco capisci capisce capiamo capite capiscono'), finire: six('finisco finisci finisce finiamo finite finiscono'), preferire: six('preferisco preferisci preferisce preferiamo preferite preferiscono'),
  andare: six('vado vai va andiamo andate vanno'), fare: six('faccio fai fa facciamo fate fanno'), venire: six('vengo vieni viene veniamo venite vengono'),
  volere: six('voglio vuoi vuole vogliamo volete vogliono'), potere: six('posso puoi può possiamo potete possono'), dovere: six('devo devi deve dobbiamo dovete devono'), sapere: six('so sai sa sappiamo sapete sanno'),
} as const
type Verb = keyof typeof V
const WHO: readonly (readonly [string, string, number])[] = [['io', 'I', 0], ['tu', 'you, one friend', 1], ['mia sorella', 'my sister', 2], ['il treno', 'the train', 2], ['noi', 'we', 3], ['voi', 'you, two or more', 4], ['i miei amici', 'my friends', 5], ['loro', 'they', 5]]
const PERSON = ['io', 'tu', 'one person or thing', 'noi', 'voi', 'they, or more than one']
const people = (r: Rng) => r.pick(WHO.filter(([w]) => w !== 'il treno'))
/** The other forms of the verb, each with whom it's for. */
const others = (v: Verb, i: number): [string, string][] => V[v].flatMap((f, n): [string, string][] => (f === V[v][i] ? [] : [[f, f === 'sono' ? 'The verb is right. «Sono» is for «io», and for they.' : `The verb is right. «${f[0].toUpperCase()}${f.slice(1)}» is for ${n === 2 || n === 5 ? PERSON[n] : `«${PERSON[n]}»`}.`]]))
const said = (who: string, form: string): string => `${who[0].toUpperCase()}${who.slice(1)} ${form}`

/** What follows, what it means, and which verb it asks for. */
const BE_HAVE: readonly (readonly [string, string, 'essere' | 'avere'])[] = [
  ['a casa', 'to be at home', 'essere'], ['di Roma', 'to be from Rome', 'essere'], ['in ritardo', 'to be late', 'essere'], ['in vacanza', 'to be on vacation', 'essere'], ['al mare', 'to be at the beach', 'essere'],
  ['fame', 'to be hungry', 'avere'], ['sete', 'to be thirsty', 'avere'], ['sonno', 'to be sleepy', 'avere'], ['fretta', 'to be in a hurry', 'avere'], ['ragione', 'to be right', 'avere'], ['sedici anni', 'to be 16', 'avere'], ['un cane', 'to have a dog', 'avere'],
]
const REGULAR: readonly (readonly [Verb, string, string])[] = [['parlare', 'to speak', ''], ['lavorare', 'to work', ''], ['abitare', 'to live somewhere', ''], ['ascoltare', 'to listen', ''], ['prendere', 'to take', ''], ['scrivere', 'to write', ''], ['vedere', 'to see', ''], ['leggere', 'to read', ''], ['dormire', 'to sleep', ''], ['partire', 'to leave', ''], ['aprire', 'to open', ''], ['capire', 'to understand', ', with «-isc-»'], ['finire', 'to finish', ', with «-isc-»'], ['preferire', 'to prefer', ', with «-isc-»']]
const ODD: readonly (readonly [Verb, string, string])[] = [['andare', 'a scuola', 'to go to school'], ['andare', 'al cinema', 'to go to the movies'], ['fare', 'colazione', 'to have breakfast'], ['fare', 'una foto', 'to take a picture'], ['fare', 'una domanda', 'to ask a question'], ['venire', 'dalla Spagna', 'to come from Spain'], ['venire', 'alla festa', 'to come to the party']]
const WANT: readonly (readonly [Verb, string, string])[] = [['volere', 'un gelato', 'to want an ice cream'], ['volere', 'dormire', 'to want to sleep'], ['potere', 'entrare', 'can go in, or may'], ['potere', 'aspettare', 'can wait'], ['dovere', 'studiare', 'to have to study'], ['dovere', 'partire', 'to have to leave'], ['sapere', 'nuotare', 'to know how to swim'], ['sapere', 'cucinare', 'to know how to cook']]
const KNOW: readonly (readonly [string, string, 'so' | 'conosco'])[] = [['Non ___ dove abita.', 'where someone lives', 'so'], ['Non ___ che ore sono.', 'what time it is', 'so'], ['___ suonare la chitarra.', 'how to play the guitar', 'so'], ['___ che il museo è chiuso.', 'that the museum is closed', 'so'], ['___ bene tua sorella.', 'your sister', 'conosco'], ['___ un buon ristorante.', 'a good restaurant', 'conosco'], ['Non ___ Napoli.', 'Naples', 'conosco'], ['___ questo quartiere.', 'this neighborhood', 'conosco'], ['Non ___ nessuno qui.', 'anyone here', 'conosco']]

const WHO_IS = [['io', 0], ['tu', 1], ['noi', 3], ['voi', 4], ['loro', 5]] as const

export const VERBS: Unit = { title: 'Verbs for every day', skills: [
  lesson({
    id: 'it.be-have', title: 'Essere and avere', facts: 'be-have there stare own',
    idea: '«Essere» does nearly all the work of both «ser» and «estar»: «sono alto», «sono stanco», «sono a Roma». Its cousin «stare» is mostly for how you’re doing: «sto bene». «Avere» does the work of «tener»: «ho un cane», «ho fame», «ho sedici anni». The h is silent, as in Spanish.',
    hint: 'Where Spanish has «tener», it’s «avere». Where it has «ser» or «estar», it’s «essere».',
    example: `| Who | essere | avere
| io | «sono» | «ho»
| tu | «sei» | «hai»
| lui, lei | «è» | «ha»
| noi | «siamo» | «abbiamo»
| voi | «siete» | «avete»
| loro | «sono» | «hanno»
> «Sono stanca» is «estoy cansada». «Ho sonno» is «tengo sueño».
> «Sono» is “I am” and “they are”. The rest of the sentence tells you which.
> Spanish «hay» is «c’è» for one thing, and «ci sono» for more.`,
    make: {
      word: [say('which', (r) => {
        const [who, whoEn, i] = people(r), [rest, en, v] = r.pick(BE_HAVE), key = V[v][i], wrong: Verb = v === 'essere' ? 'avere' : 'essere'
        return { scene: { rows: [['Who', `«${who}», ${whoEn}`], ['Sentence', `«___ ${rest}»`], ['It means', en]] }, ask: 'Which form of «essere» or «avere» goes in the gap?', words: [key, `${who} ${key}`], near: [[V[wrong][i], v === 'avere' ? 'The person is right. But Spanish says this with «tener», and Italian with «avere».' : 'The person is right. But Spanish says this with «ser» or «estar», and Italian with «essere».'], [V.stare[i], v === 'essere' ? 'That’s «stare», which is mostly for how you’re doing. Here it’s «essere».' : 'That’s «stare», which is mostly for how you’re doing. Here it’s «avere».'], ...others(v, i)], why: `«${said(who, key)} ${rest}». ${v === 'avere' ? 'Spanish says it with «tener», and Italian with «avere».' : 'Whether Spanish has «ser» or «estar», Italian has «essere».'}` }
      })],
    },
    items: `
@word there-are there own
Spanish says «Hay dos gatos en el jardín». In Italian, “there is” and “there are” aren’t the same.
? What goes in the gap? «___ due gatti in giardino.»
= ci sono
& vi sono
- c’è ~ That’s for one thing. There are two cats.
- hanno ~ That’s “they have”. Spanish «hay» comes from «haber», and Italian goes with «essere».
- sono ~ Nearly. There’s a little word in front.
> «Ci sono due gatti». For one it’s «c’è un gatto».
@sure home stare be-have
? «Estoy en casa» is «sono a casa» in Italian.
= true
> Italian says where things are with «essere». In parts of the South you’ll hear «sto a casa». Elsewhere, «sto a casa» is closer to “I’m staying home”.
@sure h-sound own
? You say the h in «ho» and «hanno», with a puff of air as in English “home”.
= false
> It’s silent. It’s there for the eye: «ho» is “I have”, and «o» is “or”. «Hanno» is “they have”, and «anno» is a year.
@wrong hungry own
Someone who has just started Italian writes four lines.
? Which one is off?
- «Ho freddo.» ~ Right. “I’m cold”, with «avere», like «tengo frío».
- «Sono di Napoli.» ~ Right. “I’m from Naples”.
- «Ho sedici anni.» ~ Right. You have your years, as in Spanish.
= «Sono fame.»
> «Ho fame». “I am hungry” makes sense in English. Italian and Spanish say that you have hunger.
@predict age own
You’ve just met someone at a party in Turin, and the first question is «Quanti anni hai?»
? What do they want to know?
- How long you’ve been here ~ That would be «Da quanto tempo sei qui?»
= Your age
- What year it is ~ That would be «Che anno è?»
< You say «Sedici», and they say «Anch’io!», me too.
> “How many years do you have?” It’s «¿Cuántos años tienes?», nearly word for word.`,
  }),
  lesson({
    id: 'it.regular', title: 'Parlo, prendo, dormo', facts: 'isc own',
    idea: 'There are three families, as in Spanish: «-are», «-ere» and «-ire». In all three, the form for I ends in «-o», for you in «-i», and for we in «-iamo». Some «-ire» verbs put «-isc-» before the ending: «capisco», I understand. With «noi» and «voi» they don’t.',
    hint: 'For I it’s «-o», for you «-i», and for we «-iamo». Then look at the family for the rest.',
    example: `| Who | parlare | prendere
| io | «parlo» | «prendo»
| tu | «parli» | «prendi»
| lui, lei | «parla» | «prende»
| noi | «parliamo» | «prendiamo»
| voi | «parlate» | «prendete»
| loro | «parlano» | «prendono»
> The ending says who, so «io» and «tu» can stay out.
> «Dormire» goes like «prendere», except that voi is «dormite».
> With «-isc-»: «capisco, capisci, capisce, capiamo, capite, capiscono».
> For they, the beat stays early: “PAR-la-no”, “PREN-do-no”.`,
    make: {
      word: [
        say('form', (r) => { const [v, en, tag] = r.pick(REGULAR), [who, whoEn, i] = r.pick(WHO.filter(([w]) => w !== 'il treno' || v === 'partire')), key = V[v][i]; return { scene: { rows: [['The verb', `«${v}», ${en}${tag}`], ['Who', `«${who}», ${whoEn}`]] }, ask: 'Which form goes with that? Type only the verb.', words: [key, `${who} ${key}`], near: [...others(v, i), [v, 'That’s the whole verb. Change its ending.'], ...(tag && i !== 3 && i !== 4 ? [[`${v.slice(0, -3)}${['o', 'i', 'e', '', '', 'ono'][i]}`, 'The ending is right. This verb puts «-isc-» in front of it.'] as [string, string]] : []), ...(tag && i === 3 ? [[`${v.slice(0, -3)}isciamo`, 'With «noi» and «voi» there’s no «-isc-».'] as [string, string]] : []), ...(tag && i === 4 ? [[`${v.slice(0, -3)}iscite`, 'With «noi» and «voi» there’s no «-isc-».'] as [string, string]] : []), ...(v.endsWith('are') && i === 5 ? [[key.replace(/ano$/, 'ono'), 'Verbs in «-are» keep the a here.'] as [string, string]] : []), ...(!v.endsWith('are') && i === 5 ? [[key.replace(/ono$/, 'ano'), 'Only verbs in «-are» have an a here.'] as [string, string]] : [])], why: `«${said(who, key)}». ${i === 0 ? '«Io» ends in o in every family.' : i === 1 ? '«Tu» ends in i in every family.' : i === 3 ? '«Noi» ends in «-iamo» in every family.' : i === 2 ? `One person or thing: ${v.endsWith('are') ? 'an a for «-are»' : `an e for «${v.slice(-3) === 'ere' ? '-ere' : '-ire'}»`}.` : i === 4 ? `«Voi» keeps the vowel of the family: «-${v.slice(-3, -2)}te».` : `More than one: «-${v.endsWith('are') ? 'ano' : 'ono'}».`}` } }),
        say('who', (r) => { const [v, en] = r.pick(REGULAR), [who, i] = r.pick(WHO_IS); return { scene: { rows: [['Someone says', `«${V[v][i]}»`], ['The verb', `«${v}», ${en}`]] }, ask: 'Who is it about? Type «io», «tu», «noi», «voi» or «loro».', words: [who], near: WHO_IS.filter(([w]) => w !== who).map(([w, n]) => [w, `With «${w}» it would be «${V[v][n]}».`]), why: `«${V[v][i][0].toUpperCase()}${V[v][i].slice(1)}» is «${who}»: ${['it ends in o', 'it ends in i', '', 'it ends in «-iamo»', `it ends in «-${v.slice(-3, -2)}te»`, `it ends in «-${v.endsWith('are') ? 'ano' : 'ono'}»`][i]}.` } }),
      ],
    },
    items: `
@word understand isc own
The verb is «capire», to understand, one of those with «-isc-». You’re asking a friend.
? “Do you understand?” is one word in Italian. Type it in the present.
= capisci
& tu capisci
- capisce ~ That’s for «Lei», a stranger. English borrowed it as “capeesh”.
- capito ~ You’ll hear that a lot. It’s “Got it?”, short for «Hai capito?», and it’s the past.
- capi ~ The ending is right. This verb puts «-isc-» in front of it.
- capisco ~ That’s “I understand”, which would be the answer.
> «Capisci?» There’s no word for “do”, and no «tu» needed.
@all isc-who isc
«Finire», to finish, is one of the verbs with «-isc-».
? With whom does the «-isc-» show up?
= «io»
- «noi» ~ It’s «finiamo», with nothing added.
= «tu»
= «loro»
- «voi» ~ It’s «finite», with nothing added.
> «Finisco, finisci, finisce, finiscono», but «finiamo, finite». Think of a verb like «pido» and «pedimos»: Spanish leaves «nosotros» alone too.
@wrong they own
? Which line is off?
- «Noi dormiamo.» ~ Right. We is «-iamo» in every family.
- «Voi leggete.» ~ Right. «Leggere» keeps its e.
= «Loro parlono italiano.»
- «Loro prendono il treno.» ~ Right. «-ere» gives «-ono».
> «Loro parlano». Verbs in «-are» keep their a.
@sure family own
? If you hear «partiamo», the ending tells you that the verb is in «-ire».
= false
> We is «-iamo» in all three families: «parliamo», «prendiamo», «partiamo». You have to know the verb.
@sure now own
A friend calls and asks «Cosa fai?» You say «Leggo.»
? That can mean “I’m reading right now”.
= true
> It’s “I read” and “I’m reading”, as in Spanish. There’s «sto leggendo» too, for right this minute, and you’re free to leave it out.
@predict they-verb own
A note on a neighbor’s door: «I ragazzi dormono».
? What’s the note asking you, without saying so?
= Not to ring the bell
- To wake the kids ~ It says that they’re asleep, and nobody hangs up a note for that.
- To come back with a key ~ There’s nothing here about a key.
< You knock very softly, or come back later.
> «Dormono»: more than one is sleeping. «Ragazzi» are boys, or boys and girls together.`,
  }),
  lesson({
    id: 'it.going', title: 'Vado, faccio, vengo', facts: 'go-odd coming own',
    idea: 'The verbs you need most are the odd ones, as in Spanish.\n- «Andare», to go, has two roots: «vado», but «andiamo».\n- «Fare» is to do and to make: «faccio».\n- «Venire» looks like «venir»: «vengo».\nWhen somebody calls you, Spanish says «ya voy». Italian says «vengo» or «arrivo»: I’m coming.',
    hint: '«Vad-», «facc-» and «veng-» for I. For we, look at the whole verb again.',
    example: `| Who | andare | fare
| io | «vado» | «faccio»
| tu | «vai» | «fai»
| lui, lei | «va» | «fa»
| noi | «andiamo» | «facciamo»
| voi | «andate» | «fate»
| loro | «vanno» | «fanno»
> «Venire»: «vengo, vieni, viene, veniamo, venite, vengono».
> «Fare» turns up where English has take, have or ask: «fare una foto», «fare colazione», «fare una domanda».`,
    make: {
      word: [say('form', (r) => { const [v, rest, en] = r.pick(ODD), [who, whoEn, i] = people(r), key = V[v][i]; return { scene: { rows: [['Who', `«${who}», ${whoEn}`], ['Sentence', `«___ ${rest}»`], ['It means', en]] }, ask: `Which form of «${v}» goes in the gap?`, words: [key, `${who} ${key}`], near: [...others(v, i), ...(v === 'andare' ? [[`${['ando', 'andi', 'anda', '', '', 'andano'][i]}`, 'That would be right for a regular verb. This one has another root here.'] as [string, string]] : v === 'fare' ? [[`${['fo', '', '', 'famo', 'facete', 'faccono'][i]}`, 'That would be too regular, or too local. It’s an odd verb.'] as [string, string]] : [[`${['veno', 'veni', 'vene', '', '', 'venono'][i]}`, 'The ending is right. The middle changes, as in Spanish.'] as [string, string]])].filter((x): x is [string, string] => x[0] !== ''), why: `«${said(who, key)} ${rest}». ${v === 'andare' ? (i === 3 || i === 4 ? 'With «noi» and «voi» the «and-» is back.' : 'The root is «va-» here, as in Spanish.') : v === 'fare' ? 'It goes back to Latin «facere», and with «io» and «noi» you can still see the c.' : i === 0 || i === 5 ? 'It has a g, like «vengo» in Spanish.' : 'It’s close to Spanish «venir».'}` } })],
    },
    items: `
@word coming coming own
Dinner’s ready, and somebody calls you from the kitchen. Spanish would have «¡Ya voy!»
? Type one Italian word for “Coming!”
= vengo
& arrivo
& eccomi
& vengo subito
& arrivo subito
& sto arrivando
& eccomi qua
- vado ~ That’s “I’m off”, away from the person who called. They’d wonder where you were going.
- voy ~ That’s the Spanish.
- subito ~ That’s “right away”, and people do answer so. Here, say that you’re coming.
- venendo ~ Nearly. Italian just says “I come”.
> «Vengo!» or «Arrivo!» Like English, Italian comes toward the one who’s calling.
@sure plan own
? «Vado a mangiare» is the everyday way to say that you’ll eat later on, just as «voy a comer» can be in Spanish.
= false
> In Italian it means you’re on your way to eat. For later, plain present is enough: «Mangio dopo».
@sure weather own
? «Hace frío» is «fa freddo» in Italian.
= true
> Both do it with “make”: «hacer» and «fare». A cold person is another matter: «ho freddo».
@all with-fare own
? Which of these go with «fare»?
- «una decisione», a decision ~ In Italian you take one: «prendere una decisione».
= «una foto», a picture
= «una domanda», a question ~ «Domandare» is to ask, and «fare una domanda» is to ask a question.
- «fame», hunger ~ You have it: «avere fame».
= «la doccia», a shower
= «colazione», breakfast
> To make, to do, and a good deal more. When English has “take”, try «fare» first.
@wrong they-go go-odd own
? Which line is off?
- «Vado al cinema.» ~ Right: I’m going to the movies.
- «Andiamo al mare!» ~ Right: let’s go to the beach, or we’re going.
- «Vai a scuola?» ~ Right: are you going to school?
= «I miei amici andano a casa.»
> «Vanno». Only «noi» and «voi» keep «and-».
@predict call coming own
On the phone, a friend says: «Domani vengo a casa tua».
? What’s the plan?
- You’re going to their place ~ That would be «a casa mia».
= They’re coming to yours
- You’re both staying home ~ «Vengo» is about somebody moving.
< Tomorrow the bell rings, and there they are.
> Spanish would have «voy a tu casa». Italian takes the side of the person who’s listening, as English does.`,
  }),
  lesson({
    id: 'it.want', title: 'Voglio, posso, devo, so', facts: 'must modal own',
    idea: 'Want, can and must take another verb right after them: «voglio dormire», «posso entrare?», «devo studiare». Nothing goes between, so Spanish «tengo que» is just «devo». And Italian has two verbs for “know”, as Spanish does. «So» is for facts and skills: «so nuotare». «Conosco» is for people and places: «conosco Roma».',
    hint: 'After want, can and must, the next verb stays whole. For “know”: «saber» is «sapere», «conocer» is «conoscere».',
    example: `| Who | volere | potere
| io | «voglio» | «posso»
| tu | «vuoi» | «puoi»
| lui, lei | «vuole» | «può»
| noi | «vogliamo» | «possiamo»
| voi | «volete» | «potete»
| loro | «vogliono» | «possono»
> «Dovere»: «devo, devi, deve, dobbiamo, dovete, devono».
> «Sapere»: «so, sai, sa, sappiamo, sapete, sanno».
> «Voglio» can sound blunt in a store. «Vorrei», I’d like, is kinder.`,
    make: {
      word: [
        say('form', (r) => { const [v, rest, en] = r.pick(WANT), [who, whoEn, i] = people(r), key = V[v][i]; return { scene: { rows: [['Who', `«${who}», ${whoEn}`], ['Sentence', `«___ ${rest}»`], ['It means', en]] }, ask: `Which form of «${v}» goes in the gap?`, words: [key, `${who} ${key}`, ...(v === 'dovere' && i === 0 ? ['debbo'] : v === 'dovere' && i === 5 ? ['debbono'] : [])], near: [...others(v, i), [v, 'That’s the whole verb. It has to change.']], why: `«${said(who, key)} ${rest}». ${/are$|ire$/.test(rest) ? 'The second verb stays whole, with nothing in between.' : 'What’s wanted can be a thing too.'}` } }),
        say('know', (r) => { const [line, en, key] = r.pick(KNOW), fact = key === 'so'; return { scene: { text: [`«${line}»`], rows: [['What’s known', en]] }, ask: 'You’re talking about yourself. Is it «so» or «conosco»?', words: [key], near: [[fact ? 'conosco' : 'so', fact ? 'That’s for people and places, and things you’ve met. This is a fact or a skill.' : 'That’s for facts and skills. This is somebody or something you’ve met.'], ['sé', 'That’s the Spanish.']], why: fact ? `«${line.replace('___', line.startsWith('___') ? 'So' : 'so')}» A fact or a skill, so «sapere», as with «saber».` : `«${line.replace('___', line.startsWith('___') ? 'Conosco' : 'conosco')}» It’s a person, a place or a thing you’ve met, so «conoscere», as with «conocer».` } }),
      ],
    },
    items: `
@predict knock own
There’s a knock, the door opens a crack, and somebody asks «Posso?»
? What do they want?
= To come in
- To know who’s there ~ That would be «Chi è?»
- To borrow something ~ They might say what. On its own, it’s about the door.
< You say «Prego!», and the door opens.
> “May I?” One word does it. You’ll hear it on trains too, from someone who wants the seat beside you.
@sure swim modal own
? If you never learned to swim, it’s «non so nuotare», and not «non posso».
= true
> «Non posso nuotare» is that you can’t right now: the pool’s closed, or your arm is in a cast. Spanish «no sé nadar» works the same way.
@wrong between modal own
? Which line is off?
- «Voglio un gelato.» ~ Right. It can be a thing and not only a verb.
= «Devo di partire.»
- «Puoi aspettare?» ~ Right: can you wait?
- «Non sappiamo cucinare.» ~ Right: we don’t know how to cook.
> «Devo partire». There’s no «que» as in «tengo que», and no «di».
@order movies own
“I can’t come to the movies tonight, because I have to finish my homework.”
? Build it in Italian.
+ «Stasera non posso»
+ «venire al cinema,»
+ «perché devo»
+ «finire i compiti.»
> After «posso» comes «venire», and after «devo» comes «finire», both of them whole.
@order cook own
“The guests want to cook, but they can’t find the salt.”
? Build it in Italian.
+ «Gli ospiti»
+ «vogliono cucinare,»
+ «ma non riescono»
+ «a trovare il sale.»
> «Riuscire a» is to manage to. When you try and it doesn’t work, Italian often picks it over «potere».`,
  }),
] }
