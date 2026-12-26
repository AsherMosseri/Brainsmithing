// How Italian is spelled and said: c, g and sc, then gn and gli, then letters
// that are held, then where the beat falls.

import { count, type Unit } from '../../plain/kit.ts'
import { lesson, named, say } from '../kit.ts'

const SOUND = { k: 'k, as in “key”', ch: 'ch, as in “church”', g: 'a hard g, as in “go”', j: 'j, as in “jam”', sk: 'sk, as in “sky”', sh: 'sh, as in “shop”' } as const
type Sound = keyof typeof SOUND
/** The sound, the letters for it, what comes after them, and what the word means. */
const FIRST: readonly (readonly [Sound, string, string, string])[] = [
  ['k', 'ch', 'iesa', 'a church'], ['k', 'ch', 'iave', 'a key'], ['k', 'ch', 'itarra', 'a guitar'], ['k', 'c', 'ane', 'a dog'], ['k', 'c', 'uore', 'a heart'], ['k', 'c', 'oda', 'a tail'],
  ['ch', 'c', 'ena', 'dinner'], ['ch', 'c', 'ibo', 'food'], ['ch', 'c', 'ento', 'a hundred'], ['ch', 'ci', 'ao', 'hi, or bye'], ['ch', 'ci', 'occolato', 'chocolate'],
  ['g', 'g', 'atto', 'a cat'], ['g', 'g', 'usto', 'taste'], ['g', 'g', 'onna', 'a skirt'], ['g', 'gh', 'iaccio', 'ice'], ['g', 'gh', 'iro', 'a dormouse'],
  ['j', 'g', 'elato', 'ice cream'], ['j', 'g', 'ente', 'people'], ['j', 'gi', 'orno', 'a day'], ['j', 'gi', 'allo', 'yellow'], ['j', 'gi', 'ugno', 'June'],
  ['sk', 'sc', 'uola', 'a school'], ['sk', 'sc', 'arpa', 'a shoe'], ['sk', 'sch', 'iena', 'a back'], ['sk', 'sch', 'ermo', 'a screen'],
  ['sh', 'sc', 'immia', 'a monkey'], ['sh', 'sc', 'ena', 'a scene'], ['sh', 'sci', 'arpa', 'a scarf'], ['sh', 'sci', 'opero', 'a strike'],
]
const HARD: readonly Sound[] = ['k', 'g', 'sk']

/** Spanish with an ñ, and Italian with a gn. */
const TILDE = [['montaña', 'montagna', 'mountain'], ['baño', 'bagno', 'bathroom'], ['castaña', 'castagna', 'chestnut'], ['puño', 'pugno', 'fist'], ['compañía', 'compagnia', 'company'], ['viña', 'vigna', 'vineyard'], ['lasaña', 'lasagna', 'lasagna'], ['leña', 'legna', 'firewood']] as const
/** Spanish with a j or an ll, and Italian with gli. An h in front was an f. */
const JOTA = [['ajo', 'aglio', 'garlic'], ['paja', 'paglia', 'straw'], ['hoja', 'foglia', 'leaf'], ['hijo', 'figlio', 'son'], ['hija', 'figlia', 'daughter'], ['medalla', 'medaglia', 'medal'], ['muralla', 'muraglia', 'big wall'], ['talla', 'taglia', 'size, in clothes']] as const
/** Spanish ct, Italian tt. */
const CT = [['perfecto', 'perfetto', 'perfect'], ['directo', 'diretto', 'direct'], ['correcto', 'corretto', 'correct'], ['insecto', 'insetto', 'insect'], ['aspecto', 'aspetto', 'aspect'], ['activo', 'attivo', 'active'], ['acto', 'atto', 'act'], ['contacto', 'contatto', 'contact'], ['conflicto', 'conflitto', 'conflict'], ['intacto', 'intatto', 'intact'], ['dialecto', 'dialetto', 'dialect']] as const

/** Words by syllable, the loud one in capitals, with no accent mark. Then the word as it's written. */
const LAST = [['cit-TA', 'città'], ['caf-FE', 'caffè'], ['per-CHE', 'perché'], ['lu-ne-DI', 'lunedì'], ['vir-TU', 'virtù'], ['ti-ra-mi-SU', 'tiramisù'], ['u-ni-ver-si-TA', 'università'], ['co-SI', 'così'], ['pe-RO', 'però'], ['me-TA', 'metà']] as const
const EARLIER = [['a-MI-co', 'amico'], ['te-LE-fo-no', 'telefono'], ['MU-si-ca', 'musica'], ['ZUC-che-ro', 'zucchero'], ['la-VO-ro', 'lavoro'], ['I-so-la', 'isola'], ['do-MA-ni', 'domani'], ['NU-me-ro', 'numero'], ['pa-RO-la', 'parola'], ['CA-me-ra', 'camera']] as const
/** Spanish by syllable, the same word in Italian, and which syllable is loud in both. */
const SAME = [['te-lé-fo-no', 'telefono', 2], ['mú-si-ca', 'musica', 1], ['nú-me-ro', 'numero', 1], ['mé-di-co', 'medico', 1], ['A-mé-ri-ca', 'America', 2], ['fan-tás-ti-co', 'fantastico', 2], ['a-mi-go', 'amico', 2], ['mo-men-to', 'momento', 2], ['pro-ble-ma', 'problema', 2], ['di-fí-cil', 'difficile', 2], ['sá-ba-do', 'sabato', 1], ['e-co-no-mí-a', 'economia', 4], ['ma-te-má-ti-ca', 'matematica', 3]] as const
const NTH = ['', 'first', 'second', 'third', 'fourth']

export const SOUNDS: Unit = { title: 'How it sounds', skills: [
  lesson({
    id: 'it.c-g', title: 'C, g and sc', facts: 'c-g digraphs own',
    idea: 'C and g have two sounds each. Before a, o and u they’re hard, as in Spanish: «casa», «gatto». Before e and i they’re soft. C is the ch of “church”, and g is the j of “jam”. An h keeps them hard: «chi» sounds like “key”. An i softens them: «ciao».',
    hint: 'Look at the letter after it. E and i make it soft, and an h keeps it hard.',
    example: `| Written | Said like | Word
| ca, co, cu | k | «amica»
| ce, ci | ch in church | «cena»
| che, chi | k | «amiche»
| cia, cio | ch in church | «ciao»
| sche, schi | sk | «maschera»
| sce, sci | sh | «pesce»
> «Ch» fools everyone at first. In Italian it’s a k.
> G follows along: «gelato» is soft, and «spaghetti» is hard.
> So does sc. It’s “sk” in «scuola», and “sh” in «pesce».`,
    make: {
      word: [
        say('gap', (r) => {
          const [sound, key, rest, en] = r.pick(FIRST), soft = /^[ei]/.test(rest), hard = HARD.includes(sound), base = key.startsWith('sc') ? 'sc' : key[0]
          const near: [string, string][] = [[base, soft ? 'With an e or an i after it, that alone would be soft.' : 'With an a, o or u after it, that alone would be hard.'], [`${base}h`, hard ? 'The h is only needed before e and i.' : 'An h would make it hard.'], [`${base}i`, soft ? 'An e or an i is there already, and it’s enough to soften the sound.' : 'An i would make it soft.'], ...(hard ? [['k', 'K is only in words from other languages. Italian spells this sound another way.'], ...(rest.startsWith('uo') ? [['q', 'Some words do have a q there, like «quando». This one has a c.']] : [])] as [string, string][] : [])]
          return {
            scene: { rows: [['It means', en], ['First sound', SOUND[sound]], ['Then comes', `«-${rest}»`]] }, ask: 'Which letters spell the first sound? Type one, two or three.', words: [key, `${key}${rest}`], near,
            why: `«${key}${rest}». ${hard ? (soft ? `Before ${rest[0]} the sound would go soft, so an h keeps it hard.` : `Before ${rest[0]} it’s hard with no help.`) : soft ? `Before ${rest[0]} it goes soft with no help.` : `Before ${rest[0]} it needs an i to go soft.`}`,
            look: 'Is the next letter an e or an i? Then ask whether the sound is hard or soft.',
          }
        }),
      ],
    },
    items: `
@word friends own
One friend is «amica». For two of them, the last a turns into e, and the k sound stays.
? Type the word for two friends.
= amiche
- amice ~ That would be soft, like “a-MEE-cheh”. Something has to keep the k.
- amici ~ That’s a group with a man or a boy in it. Here the a turns into an e.
> «Amiche». Without the h, the c would go soft before the e. Spelling follows the sound.
@sure church digraphs
? «Chiesa» is a church, and it starts with the sound of “key”.
= true
> In Italian, ch is always a k. The sound that starts “church” is a plain c before e or i, as in «cento».
@sure i-said own
? In «giacca», a jacket, you can hear the i.
= false
> It’s there to soften the g, and that’s all: “JAK-ka”. The same goes for the i of «ciao».
@predict toast digraphs own
At a café in Rome, a visitor orders toasted bread with tomato. It’s on the menu as «bruschetta».
? How will the waiter say it back?
= “broo-SKET-ta”
- “broo-SHET-ta” ~ That’s how it’s often said in English. In Italian «sh» would be spelled sc.
- “broo-CHET-ta” ~ It has the right letters for English. In Italian an h makes a c hard.
< “Una broo-SKET-ta, certo.”
> S and a k: the h keeps the c hard before the e. It’s the “sk” of «maschera», a mask.
@all soft c-g
? Which of these have the ch of “church” somewhere in them?
= «cucina», a kitchen
= «dieci», ten
- «chiave», a key ~ The h makes it hard, so it starts like “key” itself.
- «amiche», friends ~ That’s a k before the e, thanks to the h.
= «cioccolato», chocolate
- «scuola», a school ~ Before a u, sc is “sk”.
> «Cucina» has both: a hard c before the u, and a soft one before the i.
@wrong g-line c-g
? Which line is off?
- «gelato» starts like “jam” ~ It does: g before e.
= «ghiaccio» starts like “jam”
- «giorno» starts like “jam” ~ It does. The i softens the g before an o.
- «gatto» starts like “go” ~ It does: g before a.
> «Ghiaccio» is ice. The h keeps its g hard, as in “go”.
@wrong sc-line digraphs
? Which line is off?
- «pesce», a fish, has a “sh” in it ~ Yes, sc before e.
- «scusa», sorry, starts with “sk” ~ Yes, sc before u.
- «sciarpa», a scarf, starts with “sh” ~ Yes. The i softens it before an a.
= «schermo», a screen, starts with “sh”
> The h keeps it hard: “SKER-mo”.`,
  }),
  lesson({
    id: 'it.gn-gli', title: 'Gn and gli', facts: 'digraphs long-sounds lj own',
    idea: 'Two sounds get a spelling of their own. The ñ of «montaña» is gn: «montagna». The other one is gli, close to the “lli” of “million”: «famiglia». It often stands where Spanish has a j or an ll. So «ajo» is «aglio», and «medalla» is «medaglia».',
    hint: 'Read gn as ñ. Where Italian has gli, try a Spanish j or ll.',
    example: `| Spanish | Italian | English
| montaña | «montagna» | mountain
| baño | «bagno» | bathroom
| hoja | «foglia» | leaf
| paja | «paglia» | straw
| medalla | «medaglia» | medal
> You don’t hear a g in any of them.
> «Hoja» has two changes: j to gli, and a silent h to f. There’s a lesson on that h soon.
> In a few words Italian has two n’s where Spanish has ñ: «año» is «anno».
> Before other letters, gl is a plain g and l: «inglese».`,
    make: {
      word: [
        say('n-tilde', (r) => { const [es, it, en] = r.pick(TILDE); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en]] }, ask: 'What is it in Italian? Only the ñ changes.', words: named(it), near: [[es, 'That’s the Spanish. Italian has no ñ.'], [es.replace('ñ', 'n'), 'That’s a plain n. The sound of ñ takes two letters.'], [es.replace('ñ', 'ni'), 'It sounds close. Italian spells it with a g.'], [es.replace('ñ', 'nn'), 'That happens in a few words, like «anno». Here it’s the usual spelling.']], why: `«${it}». It sounds like the Spanish. Italian writes the ñ as gn.` } }),
        say('jota', (r) => { const [es, it, en] = r.pick(JOTA), h = es.startsWith('h'); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en]] }, ask: `What is it in Italian? ${es.includes('j') ? 'The j' : 'The ll'} turns into gli${h ? ', and the h into f' : ''}.`, words: named(it), near: [[es, 'That’s the Spanish.'], [it.replace('gli', 'li'), 'Nearly. A g goes in front of the l.'], [it.replace('gli', 'gl'), 'The i is part of the spelling: gli.'], ...(h ? [[it.replace('f', 'h'), 'The h turned into something too.']] as [string, string][] : [])], why: `«${it}». The gli is one sound, close to the “lli” of “million”.` } }),
      ],
    },
    items: `
@word dream own
Spanish «sueño» is a dream. Italian has an o in place of the ue, and its own spelling for the ñ.
? What’s a dream in Italian?
= sogno
& un sogno
& il sogno
- suegno ~ The ñ is right. The ue turns into a plain o.
- sonno ~ That’s a word too, and it means sleep. A dream has the ñ sound.
> «Sogno». And «sonno» is sleep. Spanish has «sueño» for both.
@sure lasagna digraphs
? The gn of «lasagna» is one sound, the ñ of «año».
= true
> It’s two letters only on paper. English says this word that way too.
@predict door own
You know Spanish, and no Italian yet. In a café you see a door with «bagno» on it.
? What’s behind the door?
= The bathroom
- The bakery ~ That would be a «forno» or a «panetteria».
- The bank’s machine ~ That’s a «bancomat».
< It’s the bathroom.
> Read the gn as an ñ, and there’s «baño».
@all million digraphs
? Which of these have the “lli” of “million” in them?
= «famiglia», family
- «gloria», glory ~ Gl before an o is a g and an l, as in English.
= «luglio», July
- «inglese», English ~ Gl before an e is a g and an l.
= «biglietto», ticket
> It takes all three letters, g, l and i. Even then a few rare words, like «glicine», keep a plain g and l.
@wrong line own
? Which line is off?
= «agnello», a lamb, has a g you can hear
- «giugno», June, ends like «otoño» ~ It does, with an ñ sound.
- «moglie», a wife, is a cousin of «mujer» ~ It is: gli where Spanish has j.
- «Spagna» is «España» ~ It is, with gn for ñ.
> “A-NYEL-lo”. The gn is the ñ of «año», with no g to hear.`,
  }),
  lesson({
    id: 'it.double', title: 'Double letters', facts: 'doubles ct own',
    idea: 'A double letter is held longer. It can make another word: «nono» is ninth, and «nonno» is grandfather. Stop on the sound for a moment, then go on: “non-no”. Spanish does this with r alone, in «caro» and «carro». And where Spanish has ct, Italian often has tt: «perfecto» is «perfetto».',
    hint: 'Two letters, a longer sound. And look for a tt where Spanish has ct.',
    example: `| sete, thirst | «sette», seven
| pala, a shovel | «palla», a ball
| casa, a house | «cassa», a checkout
| rosa, pink | «rossa», red
| nono, ninth | «nonno», grandfather
> English does it between words. Say “hot tea”, and listen to the t.
> If you don’t hold it, people often still understand you from the rest of the sentence.`,
    make: {
      word: [say('ct', (r) => { const [es, it, en] = r.pick(CT); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en]] }, ask: 'What is it in Italian?', words: /^(perfetto|diretto|corretto|attivo|intatto)$/.test(it) ? [it] : named(it), near: [[es, 'That’s the Spanish. Italian doesn’t put a c before a t.'], [it.replace('tt', 't'), 'The c is gone, but the t is held to make up for it.']], why: `«${it}». The c gave way to the t, so there are two of them.` } })],
    },
    items: `
@predict seven own
It’s a hot day in Naples. A visitor means to say “I’m thirsty”, and says «Ho sette» with a long t.
? What does the other person hear?
= “I have seven”
- “I’m thirsty” ~ That’s «Ho sete», with a short t.
- “I’m hot” ~ That’s «Ho caldo».
< “Seven what?”
> «Sete» is thirst, and «sette» is seven. One letter is held, and it’s another word.
@predict checkout own
A sign in a supermarket says «cassa».
? What’s there?
= A place to pay
- Things for the house ~ A house is «casa», with one s.
- Boxes for sale ~ «Cassa» can be a crate too. On a sign in a store, it’s the other thing.
< It’s the checkout.
> «Casa» with a short s is a house. «Cassa» with a long one is where you pay.
@word grandpa own
«Nono» is ninth, as in the ninth floor.
? Type the word for grandfather. It differs by one letter.
= nonno
& il nonno
& un nonno
- nono ~ That’s still ninth. Hold the second n.
- nonna ~ That’s a grandmother.
> «Nonno», “non-no”. And a grandmother is «nonna».
@all still-a-word own
Take one letter away from a double one.
? Which of these can turn into another Italian word?
= «palla», a ball ~ «Pala» is a shovel.
= «rossa», red ~ «Rosa» is pink, or a rose.
- «gatto», a cat ~ «Gato» is Spanish.
= «cappello», a hat ~ «Capello» is a hair.
- «mamma», mom ~ «Mama» isn’t how Italian writes it.
- «pizza», pizza ~ Nothing is spelled that way with one z.
> So a double isn’t decoration. It’s part of which word it is.
@sure spelling doubles
? In Italian, «caro» and «carro» sound the same. The double is only for the eye.
= false
> «Caro» is dear, and «carro» is a cart. The r is longer in the second, and Spanish has the same pair.
@wrong line own
? Which line is off?
- «capello» is a hair, and «cappello» is a hat ~ Right. The p is held in the hat.
- «penna» is a pen ~ Right, with a long n.
= «cassa» is where you live, and «casa» is where you pay
- «dottore» has a tt where Spanish «doctor» has ct ~ Right.
> It’s the other way around. «Casa» is home.`,
  }),
  lesson({
    id: 'it.stress', title: 'Where the beat falls', facts: 'accents stress ancora bis own',
    idea: 'Most words lean on the next-to-last syllable, as in Spanish: «amico». Some lean earlier: «telefono». Spanish would mark that with an accent. Italian almost never does. It writes one when the beat is on the last vowel: «città», «caffè», «lunedì». For the other words, you learn the beat by hearing them.',
    hint: 'An accent is written on the last vowel, and only when that vowel is the loud one.',
    example: `| Spanish | Italian | The beat
| teléfono | «telefono» | te-LE-fo-no
| música | «musica» | MU-si-ca
| médico | «medico» | ME-di-co
| café | «caffè» | caf-FE
| ciudad | «città» | cit-TA
> The Spanish accent on «teléfono» still tells you how to say the Italian.
> Some tiny words have an accent only so they don’t look like another one. «È» is “is”, and «e» is “and”.`,
    make: {
      number: [
        ['count', (r) => {
          const n = r.int(1, 4), list = r.shuffle([...r.shuffle(LAST).slice(0, n), ...r.shuffle(EARLIER).slice(0, 5 - n)]), need = list.filter(([, w]) => /[àèéìòù]$/.test(w)).map(([, w]) => `«${w}»`)
          return { scene: { text: ['The loud syllable is in capitals. No accents are shown.'], rows: list.map(([s], i) => [`Word ${i + 1}`, s]) }, ask: 'How many of these need an accent mark in Italian?', num: count(n, 'words'), slips: [[5, 'Every word has a beat. Only one on the last vowel is written.'], [5 - n, 'That’s how many don’t need one.']], why: `${need.length === 1 ? `Only ${need[0]}` : `${need.slice(0, -1).join(', ')} and ${need.at(-1)}`}. A beat anywhere else isn’t marked.` }
        }],
        ['same-beat', (r) => {
          const [es, it, n] = r.pick(SAME), all = es.split('-').length
          return { scene: { rows: [['Spanish', `«${es}»`], ['Italian', `«${it}»`]] }, ask: 'The beat is on the same syllable in both. Which one is it, counting from the front?', num: count(n), slips: [[all - n + 1, 'That’s counting from the end.'], ...(all > 2 && n !== all - 1 ? [[all - 1, 'That’s the next-to-last, where most words have it. The Spanish accent says otherwise.'] as const] : [])], why: `The ${NTH[n]}. ${/[áéíóú]/.test(es) ? 'Spanish marks it with an accent, and Italian leaves you to know it.' : 'No accent in Spanish and a vowel at the end: that’s the next-to-last.'}` }
        }],
      ],
    },
    items: `
@wrong written accents
? Which word isn’t written the Italian way?
- «perché» ~ That’s right. The beat is on the last vowel.
= «teléfono»
- «martedì» ~ That’s right. Each day from Monday to Friday ends in a loud «-dì».
- «zucchero» ~ That’s right. The beat is on “ZUC”, and Italian doesn’t mark it.
> It’s «telefono», with the same beat as in Spanish and no accent to show it.
@wrong city accents
? Which word isn’t written the Italian way?
- «medico» ~ That’s right, though Spanish writes «médico».
- «virtù» ~ That’s right. The beat is on the last vowel.
- «isola» ~ That’s right. It starts with the beat, and nothing shows it.
= «citta»
> It’s «città», a city, with the beat on the end. There the accent has to be written.
@all twins accents
Take the accent away.
? Which of these turn into another Italian word?
= «è», is ~ «E» is “and”.
= «sì», yes ~ «Si» is “oneself”, as in Spanish.
- «città», city ~ «Citta» isn’t a word you’ll meet.
= «tè», tea ~ «Te» is “you”.
- «caffè», coffee ~ Without its accent it’s only a slip.
> Spanish has the same trick with «sí» and «si», and with «té» and «te».
@sure no-mark accents
? If an Italian word of three syllables ends in a vowel with no accent mark, its beat isn’t on the last one.
= true
> A beat at the very end has to be written, as in «lunedì». So a bare vowel at the end tells you something too: the beat is earlier.
@sure lean stress
? Italian writes an accent wherever Spanish would.
= false
> Spanish writes «música». Italian writes «musica» and leaves the beat for you to know. It marks only the last vowel.
@predict encore ancora bis
A band has played its last song. People in the crowd call out “an-CO-ra!”
? What do they want?
= One more song
- Their money back ~ Nobody is unhappy here.
- An anchor ~ That’s written the same, and the beat is on the front: “AN-co-ra”.
< The band comes back and plays another.
> “An-CO-ra” is again, or still. “AN-co-ra” is an anchor. Both are written «ancora», and the sentence tells you which. At a concert you’ll also hear «Bis!», Latin for “twice”.`,
  }),
] }
