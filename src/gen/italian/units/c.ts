// People and things: hello and please, the article, more than one, and whose.

import type { Unit } from '../../plain/kit.ts'
import { lesson, say } from '../kit.ts'

/** To a friend, to a stranger, what it means, and other fair ways to ask a stranger. */
const POLITE: readonly (readonly [string, string, string, readonly string[]])[] = [
  ['Come stai?', 'Come sta?', 'How are you?', ['come sta Lei', 'Lei come sta']],
  ['Scusa!', 'Scusi!', 'Excuse me!', ['mi scusi', 'scusi Lei']],
  ['Come ti chiami?', 'Come si chiama?', 'What’s your name?', ['come si chiama Lei', 'Lei come si chiama', 'Lei si chiama come']],
  ['Parli inglese?', 'Parla inglese?', 'Do you speak English?', ['Lei parla inglese', 'parla l’inglese', 'parla inglese Lei']],
  ['Dove abiti?', 'Dove abita?', 'Where do you live?', ['dove abita Lei', 'Lei dove abita', 'dov’abita']],
  ['Cosa prendi?', 'Cosa prende?', 'What will you have?', ['che cosa prende', 'che prende', 'Lei cosa prende', 'Lei che cosa prende', 'cosa prende Lei']],
  ['Hai un minuto?', 'Ha un minuto?', 'Do you have a minute?', ['Lei ha un minuto', 'avrebbe un minuto']],
  ['E tu?', 'E Lei?', 'And you?', []],
  ['Vuoi un caffè?', 'Vuole un caffè?', 'Do you want a coffee?', ['Lei vuole un caffè', 'vuole Lei un caffè', 'vorrebbe un caffè']],
  ['Aspetta!', 'Aspetti!', 'Wait!', ['mi aspetti', 'aspetti Lei']],
]

type Gender = 'masculine' | 'feminine'
/** The article, the word, its gender, what it means. */
const THE: readonly (readonly [string, string, Gender, string])[] = [
  ['il', 'libro', 'masculine', 'book'], ['il', 'treno', 'masculine', 'train'], ['il', 'sole', 'masculine', 'sun'], ['il', 'pane', 'masculine', 'bread'], ['il', 'fiume', 'masculine', 'river'], ['il', 'sapone', 'masculine', 'soap'],
  ['lo', 'zaino', 'masculine', 'backpack'], ['lo', 'studente', 'masculine', 'student'], ['lo', 'zucchero', 'masculine', 'sugar'], ['lo', 'specchio', 'masculine', 'mirror'], ['lo', 'stadio', 'masculine', 'stadium'], ['lo', 'gnocco', 'masculine', 'dumpling'], ['lo', 'psicologo', 'masculine', 'psychologist'], ['lo', 'scontrino', 'masculine', 'receipt'],
  ['la', 'casa', 'feminine', 'house'], ['la', 'stazione', 'feminine', 'station'], ['la', 'scuola', 'feminine', 'school'], ['la', 'chiave', 'feminine', 'key'], ['la', 'zia', 'feminine', 'aunt'], ['la', 'spiaggia', 'feminine', 'beach'],
  ['l’', 'albero', 'masculine', 'tree'], ['l’', 'orologio', 'masculine', 'clock'], ['l’', 'uovo', 'masculine', 'egg'], ['l’', 'isola', 'feminine', 'island'], ['l’', 'ora', 'feminine', 'hour'], ['l’', 'estate', 'feminine', 'summer'],
]
const BEGINS = (w: string): string => (/^[aeiou]/.test(w) ? 'a vowel' : /^s[^aeiou]/.test(w) ? 's and a consonant' : /^(z|gn|ps)/.test(w) ? /^(gn|ps)/.exec(w)?.[0] ?? 'z' : `${/^[^aeiou]/.exec(w)![0]}`)
const whyThe = (a: string, w: string, g: Gender): string => (a === 'l’' ? `It starts with a vowel, so the article loses its own: «l’${w}».` : a === 'la' ? `«La ${w}». Feminine words have «la» before any consonant.` : a === 'lo' ? `«Lo ${w}». It starts with ${BEGINS(w)}, and that asks for «lo».` : `«Il ${w}». Most ${g} words take «il», and nothing about how this one starts asks for «lo».`)

/** One and more than one, with what one means. */
const MANY: readonly (readonly [string, string, Gender, string])[] = [
  ['il gatto', 'i gatti', 'masculine', 'cat'], ['il fiore', 'i fiori', 'masculine', 'flower'], ['il ponte', 'i ponti', 'masculine', 'bridge'], ['il treno', 'i treni', 'masculine', 'train'],
  ['lo zaino', 'gli zaini', 'masculine', 'backpack'], ['lo studente', 'gli studenti', 'masculine', 'student'], ['l’albero', 'gli alberi', 'masculine', 'tree'], ['l’animale', 'gli animali', 'masculine', 'animal'],
  ['la porta', 'le porte', 'feminine', 'door'], ['la finestra', 'le finestre', 'feminine', 'window'], ['la notte', 'le notti', 'feminine', 'night'], ['la stazione', 'le stazioni', 'feminine', 'station'], ['l’isola', 'le isole', 'feminine', 'island'], ['l’estate', 'le estati', 'feminine', 'summer'],
  ['l’amica', 'le amiche', 'feminine', 'friend'], ['la banca', 'le banche', 'feminine', 'bank'], ['la città', 'le città', 'feminine', 'city'], ['l’università', 'le università', 'feminine', 'university'], ['il caffè', 'i caffè', 'masculine', 'coffee'],
]
const whyMany = (one: string, more: string): string => {
  const w = one.replace(/^(il|lo|la) |^l’/, ''), art = more.split(' ')[0], had = /^(il|lo|la) |^l’/.exec(one)![0].trim(), last = w.at(-1)!
  return `«${more[0].toUpperCase()}${more.slice(1)}». «${had[0].toUpperCase()}${had.slice(1)}» turns into «${art}». ${/[àèéìòù]/.test(last) ? 'A word that ends in an accent stays as it is.' : /ca$/.test(w) ? 'The a turns into e, and an h keeps the c hard.' : `The ${last} at the end turns into ${more.at(-1)}.`}`
}

/** Things to wear, how one or many are called, and an adjective for each. */
const WEAR: readonly (readonly [string, string, 'm' | 'f', boolean])[] = [['la giacca', 'the jacket', 'f', false], ['le scarpe', 'the shoes', 'f', true], ['i guanti', 'the gloves', 'm', true], ['il cappello', 'the hat', 'm', false], ['le chiavi', 'the keys', 'f', true], ['lo zaino', 'the backpack', 'm', false], ['i pantaloni', 'the pants', 'm', true], ['la chiave', 'the key', 'f', false], ['gli occhiali', 'the glasses', 'm', true], ['le borse', 'the bags', 'f', true]]
const HOW = [['nuovo', 'new'], ['nero', 'black'], ['rosso', 'red'], ['piccolo', 'small'], ['verde', 'green'], ['grande', 'big'], ['elegante', 'elegant']] as const
const matched = (a: string, g: 'm' | 'f', many: boolean): string => (a.endsWith('e') ? (many ? `${a.slice(0, -1)}i` : a) : a.slice(0, -1) + (g === 'm' ? (many ? 'i' : 'o') : many ? 'e' : 'a'))

/** Whose, and the four forms with their articles. */
const WHOSE = [['my', 'il mio', 'la mia', 'i miei', 'le mie'], ['your', 'il tuo', 'la tua', 'i tuoi', 'le tue'], ['our', 'il nostro', 'la nostra', 'i nostri', 'le nostre']] as const
/** The word, what it means, which of the four forms, and whether it's one relative. */
const HAVE: readonly (readonly [string, string, 1 | 2 | 3 | 4, boolean])[] = [
  ['padre', 'father', 1, true], ['madre', 'mother', 2, true], ['fratello', 'brother', 1, true], ['sorella', 'sister', 2, true], ['figlia', 'daughter', 2, true], ['cugino', 'cousin', 1, true],
  ['fratelli', 'brothers', 3, false], ['sorelle', 'sisters', 4, false], ['cugini', 'cousins', 3, false], ['nonni', 'grandparents', 3, false],
  ['gatto', 'cat', 1, false], ['casa', 'house', 2, false], ['amici', 'friends', 3, false], ['scarpe', 'shoes', 4, false], ['libro', 'book', 1, false], ['macchina', 'car', 2, false],
]
/** Who that is. */
const KIN = [['il padre', 'mia madre', 'mio', 'nonno', 'grandfather'], ['la madre', 'mio padre', 'mia', 'nonna', 'grandmother'], ['il fratello', 'mia madre', 'mio', 'zio', 'uncle'], ['la sorella', 'mio padre', 'mia', 'zia', 'aunt'], ['il figlio', 'mio zio', 'mio', 'cugino', 'cousin'], ['la figlia', 'mia zia', 'mia', 'cugina', 'cousin'], ['il marito', 'mia nonna', 'mio', 'nonno', 'grandfather'], ['la moglie', 'mio nonno', 'mia', 'nonna', 'grandmother']] as const

export const THINGS: Unit = { title: 'People and things', skills: [
  lesson({
    id: 'it.hello', title: 'Hello, please, thanks', facts: 'ciao greetings sera lei polite own',
    idea: 'Say «ciao» to people you know well, when you meet and when you leave. To a stranger, say «buongiorno», or «buonasera» later in the day. Italian has two words for you, like «tú» and «usted». «Tu» is for friends and family, and «Lei» is for strangers: «Come sta?»',
    hint: 'Do you know this person well? «Tu» and «ciao» if so, «Lei» and «buongiorno» if not.',
    example: `| | To a friend | To a stranger
| How are you? | «Come stai?» | «Come sta?»
| Excuse me! | «Scusa!» | «Scusi!»
| And you? | «E tu?» | «E Lei?»
| Goodbye | «Ciao!» | «Arrivederci!»
> The verb with «Lei» is the one you’d use with «usted».
> «Per favore» is please, «grazie» is thanks, and «prego» is you’re welcome.
> To two people or more it’s «voi», friends or strangers.
> When «buonasera» starts depends on the place. In Tuscany it can be right after lunch.`,
    make: {
      word: [say('switch', (r) => {
        const [tu, lei, en, also] = r.pick(POLITE)
        return { scene: { rows: [['It means', en], ['To a friend', `«${tu}»`]] }, ask: tu === 'E tu?' ? 'How would you ask a stranger?' : 'Change it for one stranger: use «Lei».', words: [lei, ...also], near: [[tu, 'That’s for a friend. The stranger is «Lei».'], ...(tu === 'Scusa!' ? [['mi scusa', 'With a stranger it ends in an i.'] as const] : tu === 'Come ti chiami?' ? [['come ti chiama', 'The verb is right. The «ti» turns into «si».'] as const, ['come si chiami', 'The «si» is right. The verb changes too.'] as const] : [])], why: `«${lei}» ${tu === 'E tu?' ? 'It has a capital L in many letters and messages, though not in all.' : tu === 'Scusa!' || tu === 'Aspetta!' ? 'When you ask someone to do something with an «-are» verb, «Lei» turns the a at the end into an i.' : 'With «Lei» the verb is the one you’d use with «usted» in Spanish.'}` }
      })],
    },
    items: `
@choose hotel greetings sera
It’s nine at night. You walk up to the desk of a small hotel, and you’ve never met the clerk.
? What do you say first?
= «Buonasera»
- «Ciao» ~ It’s friendly, and a bit much for someone you’ve never met.
- «Buonanotte» ~ That’s for the end: good night, on your way to bed.
- «Buongiorno» ~ That’s for earlier in the day.
> «Buonasera» works for coming in. When you go up to your room, it’s «buonanotte».
@sure ciao ciao
? You can say «ciao» both when you meet a friend and when you leave.
= true
> It does both jobs. It came from Venice, where it began as “I’m your servant”, more or less.
@sure lei-verb lei
? «Parla italiano?» can be a question to a stranger. It can also be a question about your sister.
= true
> «Lei» takes the verb for one other person, as «usted» does: «¿Habla italiano?» Who’s in front of you tells which it is.
@order meet lei own
Two people meet for the first time, at a neighbor’s door.
? Put the talk in order.
+ «Buongiorno! Sono la vicina. Lei come si chiama?»
+ «Mi chiamo Paolo Riva. E Lei?»
+ «Elena Costa. Piacere!»
+ «Piacere mio. Vuole entrare?»
> «E Lei?» asks for a name back, and the name brings «piacere», pleased to meet you. «Vuole entrare?» is “Would you like to come in?”
@order thanks polite own
At a bakery.
? Put the talk in order.
+ «Buongiorno, mi dica.»
+ «Un pane, per favore.»
+ «Ecco a Lei. Due euro.»
+ «Grazie, arrivederci!»
> «Mi dica» is “tell me”, so it’s your turn to ask. «Ecco a Lei» is “here you are”.
@wrong neighbor lei own
You’re talking with a neighbor of 80 whom you’ve just met.
? Which line doesn’t fit with the others?
- «Buongiorno, signora.» ~ It fits: polite, and any time before evening.
- «Come sta oggi?» ~ It fits: that’s the verb for «Lei».
- «Scusi, abita qui?» ~ It fits: «scusi» and «abita» go with «Lei».
= «E tu, di dove sei?»
> That one turned to «tu». «E Lei, di dov’è?» would keep it even.
@all leaving greetings own
? Which of these could you say as you leave?
= «Arrivederci»
- «Pronto?» ~ That’s how you answer the phone.
= «Ciao»
= «Buona giornata» ~ “Have a nice day.”
- «Come va?» ~ “How’s it going?” It starts a talk.
> «Arrivederci» is until we see each other again, so it’s for goodbyes alone.`,
  }),
  lesson({
    id: 'it.article', title: 'Il, lo, la', facts: 'article own',
    idea: 'Feminine words take «la», as in Spanish: «la casa». Masculine ones usually take «il»: «il libro». Then look at how the word starts. Before s and a consonant, it’s «lo»: «lo studente». It’s «lo» before z, gn and ps too: «lo zaino». Before a vowel, «lo» and «la» both shrink to «l’»: «l’amico», «l’isola».',
    hint: 'Feminine or masculine? Then look at the first two letters.',
    example: `| The word starts | Masculine | Feminine
| most letters | «il treno» | «la torre»
| s + consonant | «lo sport» | «la spiaggia»
| z, gn, ps | «lo zio» | «la zia»
| a vowel | «l’albero» | «l’ora»
> Say “il studente” fast, and three consonants pile up. «Lo» makes it easier to say.
> “A” is «un»: «un treno», «un amico». Where “the” is «lo», it’s «uno»: «uno sport», «uno zio».
> The feminine “a” is «una torre», or «un’ora» before a vowel.`,
    make: {
      word: [
        say('the', (r) => { const [a, w, g, en] = r.pick(THE); return { scene: { rows: [['The word', `«${w}», ${en}`], ['It’s', g]] }, ask: 'Which word for “the” goes in front of it?', words: [a, a === 'l’' ? `l’${w}` : `${a} ${w}`], near: [['il', a === 'lo' ? `Look at how it starts: ${BEGINS(w)}.` : a === 'l’' ? 'It starts with a vowel.' : 'That’s for masculine words.'], ['lo', a === 'l’' ? 'It has to shrink before a vowel.' : a === 'il' ? 'Nothing about how it starts asks for «lo».' : '«Lo» is only for masculine words.'], ['la', a === 'l’' ? 'It has to shrink before a vowel.' : 'That’s for feminine words.'], ['el', 'That’s the Spanish.'], ['i', 'That’s for more than one.'], ['gli', 'That’s for more than one.'], ['le', 'That’s for more than one.']], why: whyThe(a, w, g) } }),
        say('a-an', (r) => { const [a, w, , en] = r.pick(THE.filter(([, , g]) => g === 'masculine')), uno = a === 'lo'; return { scene: { rows: [['The word', `«${w}», ${en}`], ['It’s', 'masculine']] }, ask: 'Is it «un» or «uno»?', words: [uno ? 'uno' : 'un', `${uno ? 'uno' : 'un'} ${w}`], near: [['un', `Look at how it starts: ${BEGINS(w)}.`], ['uno', '«Uno» is only for words that would take «lo» in front of a consonant.'], ['una', 'That’s for feminine words.']], why: uno ? `«Uno ${w}». It starts with ${BEGINS(w)}, the same words that take «lo».` : a === 'l’' ? `«Un ${w}». A masculine word that starts with a vowel has a plain «un».` : `«Un ${w}», as in «il ${w}».` } }),
      ],
    },
    items: `
@word water article own
In Spanish it’s «el agua», though the word is feminine. In Italian the word is «acqua», feminine too.
? Type “the water” in Italian.
= l’acqua
- la acqua ~ Two a’s in a row: the first one goes.
- il acqua ~ It’s feminine, and it starts with a vowel.
- lo acqua ~ It’s feminine, and it starts with a vowel.
> «L’acqua». Before a vowel, «la» loses its a.
@wrong student article
? Which line is off?
- «lo zucchero», the sugar ~ Right. It starts with a z.
- «la scuola», the school ~ Right. Feminine words don’t mind s and a consonant.
= «il studente», the student
- «il sale», the salt ~ Right. The s has a vowel after it.
> «Lo studente»: it starts with s and a consonant.
@sure feminine-s article
? «La» stays «la» in front of s and a consonant.
= true
> «La scuola», «la spiaggia», «la strada». Only «il» gives way there.
@sure apostrophe article
? «Amico» is a friend who’s a man, and «amica» a friend who’s a woman. Both are written with «un’» and an apostrophe.
= false
> It’s «un amico» and «un’amica». The apostrophe stands for the a that «una» lost, and «un» didn’t lose anything.
@all take-lo article
All of these are masculine.
? Which take «lo»?
= «scontrino», a receipt
- «cane», a dog ~ It’s «il cane». C and a vowel is as plain as it gets.
= «zio», an uncle
- «sapone», soap ~ It’s «il sapone». The s has a vowel after it.
= «spettacolo», a show
- «prezzo», a price ~ It’s «il prezzo». P with an r is fine. It’s ps that asks for «lo».
> S and a consonant, or a z.
@all with-mark article
? Which of these take «un’», with an apostrophe?
= «isola», an island
- «albero», a tree ~ It’s masculine, so it’s «un albero», with no mark.
= «arancia», an orange
- «strada», a street ~ It’s feminine, and it starts with a consonant: «una strada».
- «uomo», a man ~ It’s masculine: «un uomo».
> Feminine, and a vowel at the start. The mark stands for the a of «una».`,
  }),
  lesson({
    id: 'it.plural', title: 'One and more', facts: 'plural unchanging adjectives own',
    idea: 'Spanish adds an s. Italian changes the last vowel.\n- O and e turn into i: «libro», «libri», and «notte», «notti».\n- A feminine a turns into e: «casa», «case».\nThe article changes too. «Il» turns into «i», «la» into «le», and «lo» into «gli».',
    hint: 'O and e give i. A feminine a gives e. Then change the article to match.',
    example: `| il gatto nero | «i gatti neri»
| lo zaino nero | «gli zaini neri»
| l’amico | «gli amici»
| la casa nuova | «le case nuove»
| la notte lunga | «le notti lunghe»
| la città | «le città»
> The word that describes changes with it: «nuova», «nuove».
> «L’» turns into «gli» for masculine words, and into «le» for feminine ones: «le isole».
> A word that ends in an accent stays as it is. Only its article shows how many.
> «Lunghe» gets an h so that its g stays hard.`,
    make: {
      word: [
        say('more', (r) => {
          const [one, more, g, en] = r.pick(MANY), w = more.split(' ')[1], art = more.split(' ')[0]
          return { scene: { rows: [['One', `«${one}», ${g}`], ['It means', `the ${en}`]] }, ask: 'Now there are two or more. Type the article and the word.', words: [more], near: [...['i', 'gli', 'le'].filter((a) => a !== art).map((a): [string, string] => [`${a} ${w}`, a === 'le' ? 'The word is right. «Le» is for feminine ones.' : g === 'feminine' ? 'The word is right. The feminine article is «le».' : art === 'gli' ? 'The word is right. «Lo» and «l’» turn into «gli».' : 'The word is right. «Il» turns into «i».']), [w, 'That’s the word. Now put the article in front.'], [`${art} ${w.replace('che', 'ce')}`, 'The c would go soft. An h keeps it hard.'], [`${art} ${one.replace(/^(il|lo|la) |^l’/, '')}`, 'The article is right. Now the word.'], [`${one}s`, 'That’s how Spanish does it. Change the vowel instead.']], why: whyMany(one, more) }
        }),
        say('match', (r) => {
          const [n, en, g, many] = r.pick(WEAR), [adj, means] = r.pick(HOW), right = matched(adj, g, many)
          const near = [...new Set((['m', 'f'] as const).flatMap((x) => [true, false].map((y) => matched(adj, x, y))))].filter((x) => x !== right).map((x): [string, string] => [x, `The word is «${n}»: ${g === 'f' ? 'feminine' : 'masculine'}, and ${many ? 'more than one' : 'just one'}.`])
          return { scene: { rows: [['The words', `«${n} ___»`], ['It means', `${en}, ${means}`]] }, ask: `Put «${adj}» in the gap, with the ending that fits.`, words: [right], near, why: `«${n[0].toUpperCase()}${n.slice(1)} ${right}». ${adj.endsWith('e') ? `A word like «${adj}» only has two forms: «${adj}» for one, and «${matched(adj, 'm', true)}» for more.` : `It’s ${g === 'f' ? 'feminine' : 'masculine'} and ${many ? 'more than one' : 'one'}, so it ends in ${right.at(-1)}.`}` }
        }),
      ],
    },
    items: `
@word panini plural own
English says “a panini”. In Italian, «panini» is two of them or more.
? What’s one?
= panino
& un panino
& il panino
- panini ~ That’s two of them or more. Turn the i back into an o.
- pane ~ That’s bread. A sandwich is a little one.
> «Un panino», from «pane», bread. It’s the same with “graffiti”: one is a «graffito».
@word hands plural own
«La mano» is feminine, as in Spanish, though it ends in an o. The o does what an o does.
? Type “the hands” in Italian.
= le mani
- i mani ~ The word is right. It’s feminine, so the article is «le».
- le mane ~ The article is right. An o turns into an i, even here.
- le mano ~ The article is right. Now the word.
> «Le mani». The article goes by the gender, and the ending goes by the letter.
@wrong city unchanging
? Which line is off?
- «un film, due film» ~ Right. Words from other languages usually stay as they are.
= «una città, due citte»
- «una bici, due bici» ~ Right. It’s short for «bicicletta», and it doesn’t change.
- «un caffè, due caffè» ~ Right. It ends in an accent.
> «Due città». A word that ends in an accent stays the same.
@sure i-masculine plural
? A plural that ends in i is always masculine.
= false
> «Le notti» and «le chiavi» are feminine. An e turns into an i whatever the gender is.
@all more-than-one plural unchanging
? Which of these are more than one thing?
= «gli amici»
- «la crisi» ~ It’s one crisis. The word ends in i from the start.
= «le città»
- «il problema» ~ It’s one, and masculine, as in Spanish. Two are «i problemi».
= «i film»
> When the word doesn’t tell you, the article does.
@predict note plural own
A note from the friend you’re staying with: «Piove! Prendi l’ombrello e le chiavi».
? What do you take along?
= One umbrella, and some keys
- One key, and some umbrellas ~ «Le chiavi» ends in i, with «le» in front: more than one.
- One umbrella and one key ~ One key would be «la chiave».
< You get to the café dry, and you can get back in.
> «L’ombrello» is one. More would be «gli ombrelli».`,
  }),
  lesson({
    id: 'it.family', title: 'Family, and what’s yours', facts: 'mine kin own',
    idea: 'Italian says “the my cat”: «il mio gatto». One close relative goes without the article: «mio fratello». With two or more, it’s back: «i miei fratelli». The word for “my” matches what you have, as Spanish «nuestro» does. So it can be «mio», «mia», «miei» or «mie».',
    hint: 'One relative: no article. Anything else, or more than one: article.',
    example: `| mi gato | «il mio gatto»
| mi casa | «la mia casa»
| mis amigos | «i miei amici»
| mi hermano | «mio fratello»
| mi madre | «mia madre»
| mis hermanas | «le mie sorelle»
> «Fratello» goes with “fraternity”, and «sorella» with “sorority”.
> «Mamma» and «papà» go either way: «mia mamma», or «la mia mamma».
> «Loro», their, never changes, and always has its article: «il loro padre».
> For “my house”, people also say «casa mia», with no article.`,
    make: {
      word: [
        say('mine', (r) => {
          const who = r.pick(WHOSE), [w, en, form, kin] = r.pick(HAVE), full = who[form], short = full.split(' ')[1], right = kin ? `${short} ${w}` : `${full} ${w}`
          return { scene: { rows: [['The word', `«${w}»`], ['It means', en]] }, ask: `How does most of Italy say “${who[0]} ${en}”${who[0] === 'your' ? ', to a friend' : ''}?`, words: [right, ...(kin ? [] : [`${w === 'amici' ? 'gli' : full.split(' ')[0]} ${w} ${short}`]), ...(w === 'casa' ? [`casa ${short}`] : [])], near: [...(w === 'casa' ? [] : [[`${w} ${short}`, kin ? `You may hear that in the South, or when someone’s being spoken to. Most of Italy puts «${short}» in front.` : `That’s for speaking to ${form > 2 ? 'them' : 'one'}. To speak about ${form > 2 ? 'them' : 'one'}, add the article.`] as [string, string]]), [kin ? `${full} ${w}` : `${short} ${w}`, kin ? 'You may hear that in Tuscany with some of these. Most of Italy leaves the article out with one close relative.' : 'This one needs its article in front.'], ...([1, 2, 3, 4] as const).filter((f) => f !== form).flatMap((f): [string, string][] => [[`${who[f]} ${w}`, `It has to match «${w}»: ${form % 2 ? 'masculine' : 'feminine'}, and ${form > 2 ? 'more than one' : 'just one'}.`]])], why: `«${right[0].toUpperCase()}${right.slice(1)}». ${kin ? 'One close relative goes without the article.' : /^(fratelli|sorelle|cugini|nonni)$/.test(w) ? 'They’re family, but there’s more than one, so the article is back.' : w === 'casa' ? `It isn’t a relative, so the article stays. People also say «casa ${short}», with no article.` : 'It isn’t a relative, so the article stays.'}` }
        }),
        say('who', (r) => {
          const [rel, of, my, who, en] = r.pick(KIN), from = of.startsWith('mia') ? `di ${of}` : `di ${of}`
          return { scene: { text: [`«${rel[0].toUpperCase()}${rel.slice(1)} ${from} è ${my} ___.»`] }, ask: 'Which one word goes in the gap? Type it in Italian.', words: [who], near: [[who.endsWith('o') ? `${who.slice(0, -1)}a` : `${who.slice(0, -1)}o`, `Look at «${my}» in front of the gap.`], [en, 'That’s the English. What is it in Italian?'], ...(who.startsWith('cugin') ? [['primo', 'That’s the Spanish. In Italian «primo» is first.'], ['prima', 'That’s the Spanish. In Italian «prima» is first, or before.']] as [string, string][] : who.startsWith('zi') ? [['tio', 'That’s the Spanish. Italian has a z.'], ['tia', 'That’s the Spanish. Italian has a z.']] as [string, string][] : [['abuelo', 'That’s the Spanish.'], ['abuela', 'That’s the Spanish.']] as [string, string][])], why: `«${my[0].toUpperCase()}${my.slice(1)} ${who}» is my ${en}. ${who.startsWith('cugin') ? 'It goes with “cousin”.' : who.startsWith('zi') ? 'It’s like «tío» and «tía», with a z.' : 'Mind the double n: «nono» is ninth.'}`, look: '«Padre», «madre», «figlio», «fratello», «sorella», «marito», «moglie»: draw it if that helps.' }
        }),
      ],
    },
    items: `
@wrong cat mine kin
? Which line is off?
= «Mio gatto dorme.»
- «Mio padre dorme.» ~ Right. One close relative has no article.
- «Le mie sorelle dormono.» ~ Right. There’s more than one of them, so the article is back.
- «Il mio amico dorme.» ~ Right. A friend isn’t a relative.
> «Il mio gatto dorme.» A cat may be family to you. Grammar doesn’t see it that way.
@sure whose mine
? A man and a woman both say «la mia macchina» for “my car”.
= true
> «Mia» matches the car, which is feminine, and not the person who owns it.
@all article-back mine kin
? Which of these need an article where the gap is?
= «___ mio libro»
- «___ mia madre» ~ One close relative goes without it.
= «___ nostri nonni» ~ They’re relatives, and there are two or more.
= «___ loro padre» ~ «Loro» always has its article.
- «___ tuo fratello» ~ One close relative goes without it.
> «Il mio libro», «i nostri nonni», «il loro padre».
@predict relatives own
A friend in Italy says: «Domenica vengono i miei parenti, siamo in venti.»
? Who’s coming on Sunday?
= Aunts, uncles and cousins
- A mother and a father ~ Those are «i genitori».
- People from work ~ Those would be «i colleghi».
< Someone brings three kinds of cake.
> «Parenti» are relatives, like «parientes». For once English is the one that misleads you.`,
  }),
] }
