// The bridge: how a Spanish word turns into the Italian one, at its end, at its
// start and in its middle. Then the words that only look alike.

import { good, opt, type Unit } from '../../plain/kit.ts'
import { lesson, listed, named, say } from '../kit.ts'

const ZIONE = [['nación', 'nazione', 'nation'], ['situación', 'situazione', 'situation'], ['celebración', 'celebrazione', 'celebration'], ['condición', 'condizione', 'condition'], ['tradición', 'tradizione', 'tradition'], ['posición', 'posizione', 'position'], ['intención', 'intenzione', 'intention'], ['operación', 'operazione', 'operation'], ['generación', 'generazione', 'generation'], ['conversación', 'conversazione', 'conversation'], ['preparación', 'preparazione', 'preparation'], ['información', 'informazione', 'information']] as const
const TA = [['universidad', 'università', 'university'], ['velocidad', 'velocità', 'speed'], ['felicidad', 'felicità', 'happiness'], ['identidad', 'identità', 'identity'], ['unidad', 'unità', 'unity, or a unit'], ['curiosidad', 'curiosità', 'curiosity'], ['generosidad', 'generosità', 'generosity'], ['libertad', 'libertà', 'freedom'], ['sociedad', 'società', 'society'], ['comunidad', 'comunità', 'community']] as const
const MORE = [['distancia', 'distanza', 'distance'], ['importancia', 'importanza', 'importance'], ['elegancia', 'eleganza', 'elegance'], ['ambulancia', 'ambulanza', 'ambulance'], ['arrogancia', 'arroganza', 'arrogance'], ['terrible', 'terribile', 'terrible'], ['probable', 'probabile', 'likely'], ['invisible', 'invisibile', 'invisible'], ['responsable', 'responsabile', 'responsible'], ['variable', 'variabile', 'variable']] as const
/** An English cousin that kept the old start, Spanish, and the Italian word without its start. */
const OLD = [['flame', 'llama', 'fi', 'amma', 'a flame'], ['plenty', 'lleno', 'pi', 'eno', 'full'], ['plain', 'llano', 'pi', 'ano', 'flat'], ['claim', 'llamar', 'chi', 'amare', 'to call'], ['clef', 'llave', 'chi', 'ave', 'a key'], ['plague', 'llaga', 'pi', 'aga', 'a sore'], ['clear', 'claro', 'chi', 'aro', 'clear'], ['plant', 'planta', 'pi', 'anta', 'a plant'], ['place', 'plaza', 'pi', 'azza', 'a square'], ['please', 'placer', 'pi', 'acere', 'pleasure'], ['flower', 'flor', 'fi', 'ore', 'a flower'], ['plate', 'plato', 'pi', 'atto', 'a plate']] as const
const FRONT = [['harina', 'farina', 'flour'], ['horno', 'forno', 'an oven'], ['humo', 'fumo', 'smoke'], ['hilo', 'filo', 'a thread'], ['estadio', 'stadio', 'a stadium'], ['estatua', 'statua', 'a statue'], ['esposa', 'sposa', 'a bride, or a wife'], ['espina', 'spina', 'a thorn'], ['escala', 'scala', 'a ladder, or stairs'], ['esfera', 'sfera', 'a sphere'], ['estudio', 'studio', 'study'], ['esperanza', 'speranza', 'hope']] as const
const VOWELS = [['puerta', 'porta', 'a door'], ['puente', 'ponte', 'a bridge'], ['fuerte', 'forte', 'strong'], ['cuerpo', 'corpo', 'a body'], ['cuerda', 'corda', 'a rope'], ['puerto', 'porto', 'a harbor'], ['cuerno', 'corno', 'a horn'], ['tiempo', 'tempo', 'time, or weather'], ['viento', 'vento', 'wind'], ['tierra', 'terra', 'earth'], ['diente', 'dente', 'a tooth'], ['fiesta', 'festa', 'a party'], ['invierno', 'inverno', 'winter'], ['desierto', 'deserto', 'a desert'], ['bueno', 'buono', 'good'], ['nuevo', 'nuovo', 'new'], ['huevo', 'uovo', 'an egg'], ['suelo', 'suolo', 'the ground']] as const
const NIGHT = [['noche', 'notte', 'night'], ['ocho', 'otto', 'eight'], ['techo', 'tetto', 'a roof'], ['pecho', 'petto', 'a chest'], ['lecho', 'letto', 'a bed'], ['estrecho', 'stretto', 'narrow']] as const

/** The word, a line it's in, what it means, other fair ways to say that, what it doesn't, and what Italian has for that. */
const FALSE: readonly { it: string; line: string; en: string; also: readonly string[]; not: readonly string[]; has: string }[] = [
  { it: 'burro', line: 'Pane, burro e marmellata.', en: 'butter', also: [], not: ['donkey', 'burro', 'mule'], has: 'A donkey is an «asino».' },
  { it: 'topo', line: 'Il gatto ha preso un topo.', en: 'mouse', also: ['rat', 'mice'], not: ['mole'], has: 'A mole is a «talpa».' },
  { it: 'aceto', line: 'Olio e aceto per l’insalata?', en: 'vinegar', also: ['balsamic vinegar'], not: ['oil', 'olive oil'], has: 'Oil is «olio».' },
  { it: 'gamba', line: 'Mi fa male la gamba.', en: 'leg', also: ['legs', 'my leg', 'your leg'], not: ['shrimp', 'prawn'], has: 'A shrimp is a «gambero».' },
  { it: 'spalla', line: 'Porta la borsa sulla spalla.', en: 'shoulder', also: ['shoulders', 'my shoulder', 'your shoulder', 'their shoulder', 'one shoulder'], not: ['back'], has: 'One «spalla» is a shoulder. The back is the «schiena».' },
  { it: 'tovaglia', line: 'La tovaglia è già sul tavolo.', en: 'tablecloth', also: ['table cloth', 'cloth', 'table cover'], not: ['towel'], has: 'A towel is an «asciugamano».' },
  { it: 'officina', line: 'La macchina è in officina.', en: 'garage', also: ['workshop', 'repair shop', 'auto shop', 'mechanic', 'the mechanic’s', 'body shop', 'shop', 'car shop', 'auto repair shop', 'mechanics', 'auto repair', 'repairs', 'car repair shop', 'repair garage', 'mechanic’s shop', 'at the mechanic’s', 'in the shop'], not: ['office'], has: 'An office is an «ufficio».' },
  { it: 'caldo', line: 'Oggi fa molto caldo.', en: 'hot', also: ['warm', 'heat', 'warmth', 'hot weather', 'it’s hot', 'very hot'], not: ['broth', 'soup', 'cold'], has: 'Broth is «brodo», and cold is «freddo».' },
  { it: 'largo', line: 'Il fiume è molto largo.', en: 'wide', also: ['broad', 'very wide'], not: ['long', 'large', 'big'], has: 'Long is «lungo», and big is «grande».' },
  { it: 'osso', line: 'Il cane ha trovato un osso.', en: 'bone', also: ['bones'], not: ['bear'], has: 'A bear is an «orso».' },
  { it: 'salire', line: 'Non voglio salire tutte queste scale!', en: 'to go up', also: ['go up', 'climb', 'to climb', 'going up', 'climbing', 'climb up', 'to climb up', 'walk up', 'to walk up', 'ascend', 'to ascend', 'go upstairs', 'to go upstairs', 'climb the stairs', 'to climb the stairs', 'come up', 'to come up', 'get up', 'to get up'], not: ['go out', 'to go out', 'leave', 'to leave', 'exit', 'to exit', 'get out'], has: 'To go out is «uscire».' },
  { it: 'guardare', line: 'Vieni a guardare la partita!', en: 'to watch', also: ['watch', 'look', 'to look', 'look at', 'to look at', 'see', 'to see', 'watching', 'view', 'to view', 'come watch'], not: ['keep', 'to keep', 'save', 'to save', 'guard', 'to guard'], has: 'To keep is «tenere».' },
  { it: 'seta', line: 'Una camicia di seta, molto elegante.', en: 'silk', also: [], not: ['mushroom'], has: 'Spanish in Spain has «seta» for a mushroom. In Italian that’s a «fungo».' },
  { it: 'tenda', line: 'Chiudi la tenda, c’è troppo sole.', en: 'curtain', also: ['curtains', 'drape', 'drapes', 'blind', 'blinds', 'shade', 'shades', 'window shade', 'awning', 'window curtain'], not: ['store', 'shop', 'tent'], has: 'A store is a «negozio». A tent is a «tenda» too, and here it’s the thing at the window.' },
  { it: 'vaso', line: 'Metti i fiori nel vaso.', en: 'vase', also: ['pot', 'flower pot', 'flowerpot', 'jar', 'flower vase'], not: ['glass', 'cup'], has: 'A glass is a «bicchiere».' },
]
const ALIKE = ['casa', 'luna', 'vino', 'mano', 'libro', 'nave', 'arte', 'rosa', 'famoso', 'cantare'] as const

const NOT_ES = 'That’s the Spanish. Now change it.'

export const BRIDGE: Unit = { title: 'From Spanish to Italian', skills: [
  lesson({
    id: 'it.endings', title: 'Nación, nazione', facts: 'endings own',
    idea: 'Many words differ only at the end. Spanish «-ción» is Italian «-zione»: «nación», «nazione». Spanish «-dad» is «-tà»: «universidad», «università». And «-mente» doesn’t change at all: «finalmente». So when you know the Spanish word, you can often write the Italian one before you’ve seen it.',
    hint: 'Keep the front of the word, and trade the ending.',
    example: `| Spanish | Italian | English
| tradición | «tradizione» | tradition
| velocidad | «velocità» | speed
| distancia | «distanza» | distance
| terrible | «terribile» | terrible
| viaje | «viaggio» | trip
| turista | «turista» | tourist
> Say z as “ts”: “tra-di-TSYO-neh”.
> Words in «-zione» and «-tà» are feminine, as in Spanish.
> The front of a word can change a little too. «Atención» is «attenzione», with a double t.`,
    make: {
      word: [
        say('zione', (r) => { const [es, it, en] = r.pick(ZIONE); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en]] }, ask: 'What is it in Italian?', words: named(it), near: [[es, NOT_ES], [it.replace('zione', 'cione'), 'Nearly. The c turns into a z.'], [it.replace('zione', 'zion'), 'Nearly. Italian likes to end on a vowel.'], [it.replace('zione', 'zioni'), 'That’s more than one of them.'], [en, 'That’s the English.']], why: `«${it}». It’s feminine: «${/^[aeiou]/.test(it) ? 'l’' : 'la '}${it}».` } }),
        say('ta', (r) => { const [es, it, en] = r.pick(TA); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en]] }, ask: 'What is it in Italian?', words: named(it), near: [[es, NOT_ES], [it.replace('tà', 'tad'), 'Nearly. The last letter goes too.'], [it.replace('tà', 'dà'), 'Nearly. It’s a t in Italian.'], [it.replace('tà', 'tate'), 'Long ago it ended like that. It’s shorter now.']], why: `«${it}», with an accent, since the beat is on the end.` } }),
        say('more', (r) => { const [es, it, en] = r.pick(MORE), nza = it.endsWith('nza'); return { scene: { rows: [['Spanish', `«${es}»`], ['English', en], nza ? ['Like this', '«distancia» gives «distanza»'] : ['Like this', '«posible» gives «possibile»']].filter((x) => !(x[0] === 'Like this' && es === 'distancia')) }, ask: 'What is it in Italian?', words: nza ? named(it) : [it], near: [[es, NOT_ES], [it.replace('nza', 'nzia'), 'The i goes.'], [it.replace('bile', 'ble'), 'Nearly. An i goes between the b and the l.'], [it.replace('bile', 'bil'), 'Nearly. Italian likes to end on a vowel.']], why: nza ? `«${it}»: «-ancia» turns into «-anza».` : `«${it}»: «-ble» turns into «-bile».` } }),
      ],
    },
    items: `
@all la own
? Which of these are feminine in Italian?
= «stazione»
- «viaggio» ~ It’s «il viaggio», as in «el viaje».
= «libertà»
= «ambulanza»
- «momento» ~ It’s «il momento».
= «città»
> Words in «-zione», «-tà» and «-anza» are feminine, like «-ción», «-dad» and «-ancia». Spanish «la» is a good guide here.
@wrong heart own
? Which pair is off?
- «verdad» and «verità» ~ That’s right: truth.
- «lección» and «lezione» ~ That’s right, with one z for the two c’s.
- «canción» and «canzone» ~ That’s right, though the i got lost on the way: a song.
= «corazón» and «corazione»
> A heart is «cuore». «Corazón» doesn’t end in «-ción», so the rule isn’t for it.
@sure every endings own
? Trade «-ción» for «-zione» in any Spanish word, and you get an Italian word with the same meaning.
= false
> It works very often. But a room, «habitación», is a «camera», and a reservation is a «prenotazione». Italian does have «abitazione», and that’s a whole home.
@predict headline own
A headline in an Italian paper: «Manifestazione per la libertà».
? What’s the story about?
- A new library ~ «Libertà» looks a bit like it. A library is a «biblioteca».
= A march for freedom
- A free concert ~ That kind of free is «gratis», as in Spanish.
< Thousands of people walk through the city with signs.
> «Manifestación» and «libertad» give it away. A «manifestazione» is often a protest, as in Spanish.`,
  }),
  lesson({
    id: 'it.starts', title: 'Harina, farina', facts: 'f-h cluster-l s-plus llegar own',
    idea: 'Three things happen at the front. A Spanish h was often an f once, and Italian kept it: «harina», «farina». Spanish puts an e before s and a consonant. Italian doesn’t: «escuela», «scuola». Last, a Spanish ll often comes from cl, pl or fl. Italian turns those into chi, pi and fi: «llave», «chiave».',
    hint: 'Try an f for the h. Drop the e of «es-». For an ll, think of an English cousin.',
    example: `| English | Spanish | Italian
| flame | llama | «fiamma»
| plenty | lleno | «pieno», full
| claim | llamar | «chiamare», to call
| fume | humo | «fumo», smoke
| stadium | estadio | «stadio»
> English often kept the old letters. Cl gives chi, pl gives pi, and fl gives fi.
> Meanings drift. The Latin behind “claim” was to call out.`,
    make: {
      word: [
        say('old-start', (r) => { const [cousin, es, key, rest, en] = r.pick(OLD); return { scene: { rows: [['English cousin', cousin], ['Spanish', `«${es}»`], ['Italian', `«__${rest}», ${en}`]] }, ask: 'Which letters are missing? Type two or three.', words: [key, `${key}${rest}`], near: [['chi', 'Look at how the English cousin starts. That would come from cl.'], ['pi', 'Look at how the English cousin starts. That would come from pl.'], ['fi', 'Look at how the English cousin starts. That would come from fl.'], ['ll', 'That’s Spanish. Look at the English cousin.'], ...(key === 'chi' ? [['cl', 'The l turned into an i, and then the c needs an h to stay hard.'], ['ci', 'That would be the sound of “church”. It’s still a k, so it needs an h.']] as [string, string][] : [[cousin.slice(0, 2), 'That’s the English. The l turned into an i.'] as [string, string]])], why: `«${key}${rest}». The English word has ${cousin.slice(0, 2)}, and that gives ${key}.` } }),
        say('front', (r) => { const [es, it, en] = r.pick(FRONT), h = es.startsWith('h'); return { scene: { rows: [['Spanish', `«${es}»`], ['It means', en]] }, ask: 'What is it in Italian? Only the front changes.', words: named(it), near: [[es, NOT_ES], ...(h ? [[es.slice(1), 'Something stands in place of the h.'], [`f${es}`, 'The f takes the place of the h.']] as [string, string][] : [])], why: h ? `«${it}». Where Spanish has a silent h, Italian still has the f.` : `«${it}». Italian has no trouble starting with s and a consonant.` } }),
      ],
    },
    items: `
@word iron f-h own
«Hierro» is iron. The h goes back to an f, and the ie to a plain e.
? What’s iron in Italian?
= ferro
& il ferro
- fierro ~ The f is right. The ie turns into one vowel.
- herro ~ The e is right. Now the h.
- fero ~ The r stays double.
> «Ferro». English has it in “ferrous”, and in Fe, the sign for iron.
@sure every-h own
? Any Spanish word that starts with h starts with f in Italian.
= false
> Some h’s never were an f. «Hora» is «ora», and «historia» is «storia». In those Italian has dropped the h.
@all with-f f-h own
? Which of these start with an f in Italian?
= «hambre», hunger ~ «Fame», like “famished”.
- «hospital» ~ It’s «ospedale». The h was never an f.
= «hoja», a leaf ~ «Foglia», like “foliage”.
- «hombre», a man ~ It’s «uomo».
= «hijo», a son ~ «Figlio», like “filial”.
- «hotel» ~ It’s «hotel» in Italian too, said without the h.
> If English has a cousin with an f, so does Italian.
@predict shop own
You walk up to a store. The sign on the door says «chiuso».
? Can you go in?
- Yes, it’s open ~ Open is «aperto», like «abierto».
= No, it’s closed
- Yes, but push hard ~ Push is «spingere».
< The lights are off. You come back later.
> Chi comes from cl, so it’s a cousin of “closed”.
@wrong arrive cluster-l llegar own
? In which pair do the two words mean different things?
= «llegar», to arrive, and «piegare»
- «estrella», a star, and «stella» ~ They match. Italian has no e in front, and no r.
- «lluvia», rain, and «pioggia» ~ They match: pi for the ll. The rest changed a lot.
- «escribir», to write, and «scrivere» ~ They match, with a v for the b.
> «Piegare» is to fold, and to arrive is «arrivare». The two are cousins, from one Latin verb for folding, but the meanings drifted apart.`,
  }),
  lesson({
    id: 'it.insides', title: 'Puerta, porta', facts: 'ue-ie ct own',
    idea: 'Look at what follows «ue» or «ie» in a Spanish word. If it’s two consonants, Italian usually has one plain vowel: «puerta», «porta». If it’s only one, Italian usually keeps two vowels: «bueno», «buono». Then there’s ch in the middle of a word. In Italian it’s often tt: «noche», «notte».',
    hint: 'After «ue» or «ie», count the consonants. Two: o or e. One: uo or ie.',
    example: `| Spanish | Italian | English
| puente | «ponte» | bridge
| nuevo | «nuovo» | new
| siempre | «sempre» | always
| miel | «miele» | honey
| ocho | «otto» | eight
> After the ue of «puente» come n and t, so it’s a plain o. After the ue of «nuevo» there’s only a v.
> A few words don’t play along: «nueve» is «nove», and Spanish «siete» is «sette».`,
    make: {
      word: [
        say('ue-ie', (r) => { const [es, it, en] = r.pick(VOWELS), noun = /^(an?|the) |^(time|wind|earth|winter)/.test(en), one = /[^aeiou]?(ue|ie)[^aeiou][aeiou]/.test(es), ue = es.includes('ue'); return { scene: { rows: [['Spanish', `«${es}»`], ['It means', en]] }, ask: 'What is it in Italian?', words: noun ? named(it, /^(porta|corda|terra|festa)$/.test(it)) : [it], near: [[es, NOT_ES], [es.replace(/ue/, 'uo').replace(/^h/, ''), 'Count the consonants that follow. There are two, so one vowel is enough.'], [es.replace(/ue/, 'o').replace(/^h/, ''), 'Count the consonants that follow. There’s only one, so it’s two vowels.'], ...(es.startsWith('h') ? [[`h${it}`, 'Italian doesn’t write that h.'] as [string, string]] : [])], why: `«${it}». After the ${ue ? 'ue' : 'ie'} ${one ? 'there’s one consonant, so it’s uo.' : `there are two consonants, so it’s a plain ${ue ? 'o' : 'e'}.`}` } }),
        say('ch', (r) => { const [es, it, en] = r.pick(NIGHT); return { scene: { rows: [['Spanish', `«${es}»`], ['It means', en]] }, ask: 'What is it in Italian?', words: /^(otto|stretto)$/.test(it) ? [it] : named(it, it === 'notte'), near: [[es, NOT_ES], [it.replace('tt', 't'), 'Nearly. Hold the t: it’s double.'], ...(es.startsWith('es') ? [[`e${it}`, 'The ch is right. Italian drops the e in front too.'] as [string, string]] : []), [it.replace('tt', 'cc'), 'The ch turns into another letter.']], why: `«${it}». ${es === 'estrecho' ? 'The e in front goes, and the ch is tt.' : 'Spanish ch, Italian tt.'}` } }),
      ],
    },
    items: `
@word milk own
«Leche» is milk. The ch does what you’d expect. The first vowel is an a in Italian.
? What’s milk in Italian?
= latte
& il latte
- lette ~ The tt is right. The first vowel is an a.
- late ~ Hold the t: it’s double.
- lache ~ The a is right. Now the ch.
> «Latte». In an Italian café, a «latte» is a glass of milk, with no coffee in it.
@wrong nine own
? Which pair is off?
- «siete», seven, and «sette» ~ Right, though it breaks the rule: one t in Spanish, and still a plain e.
- «fuego», fire, and «fuoco» ~ Right: uo before one consonant, and a c for the g.
= «nueve», nine, and «nuove»
- «derecho», straight, and «diritto» ~ Right, tt for the ch.
> Nine is «nove», which breaks the rule. «Nuove» means new, for things like shoes.
@sure mucho own
? «Mucho» follows the ch rule, so in Italian it’s «mutto».
= false
> It’s «molto». The rule is for a ch that was once ct, as in “octopus” and «ocho». In «mucho» it was once lt, as in “multiply”.
@all one-vowel ue-ie own
? In which of these does Italian have a single vowel in place of the ue or ie?
= «cuerpo», a body ~ «Corpo»: r and p follow.
= «diente», a tooth ~ «Dente»: n and t follow.
- «huevo», an egg ~ «Uovo»: only a v follows.
= «viento», wind ~ «Vento»: n and t follow.
- «cielo», sky ~ «Cielo», the same: only an l follows.
= «fuerte», strong ~ «Forte»: r and t follow.
> Two consonants, one vowel. One consonant, two vowels.
@predict eggs own
A sign at a farm stand says «Uova fresche».
? What are they selling?
- Fresh grapes ~ Those are «uva», the same as in Spanish.
= Fresh eggs
- New potatoes ~ Those are «patate».
< You leave with six eggs in a paper bag.
> One egg is «uovo», like «huevo». Two are «uova», which ends in an a, as few plurals do.`,
  }),
  lesson({
    id: 'it.false-friends', title: 'Words that trick you', facts: 'false burro salire guardare spalla own',
    idea: 'Some words look like Spanish and mean something else. «Burro» is butter. «Salire» is to go up. «Guardare» is to look. «Largo» is wide. There’s no rule for these, so meet each one in a sentence. If the Spanish meaning makes no sense there, trust the sentence.',
    hint: 'Try the Spanish meaning in the whole sentence. Does it make sense?',
    example: `| Italian | It means | It isn’t
| burro | butter | a donkey
| salire | to go up | to go out
| guardare | to look | to keep
| largo | wide | long
| caldo | hot | broth
| subire | to go through (something bad) | to go up
> «Il burro è in frigo»: the butter’s in the fridge. A donkey wouldn’t fit.
> They come in chains. «Salire» is Spanish «subir», and Spanish «salir» is «uscire».`,
    make: {
      word: [say('means', (r) => { const w = r.pick(FALSE); return { scene: { text: [`«${w.line}»`] }, ask: `What does «${w.it}» mean here? Answer in English.`, words: [w.en, ...w.also], near: w.not.map((x) => [x, `That’s not it. ${w.has}`] as const), why: `Here it’s “${w.en}”. ${w.has}` } })],
      all: [['same', (r) => {
        const n = r.int(1, 3), yes = r.shuffle(ALIKE).slice(0, n), no = r.shuffle(FALSE.filter((w) => w.it !== 'tenda' && w.it !== 'aceto')).slice(0, 5 - n)
        return { ask: 'Which of these mean the same as the Spanish word they look like?', options: [...yes.map((x) => good(`«${x}»`)), ...no.map((w) => opt(`«${w.it}»`, w.it === 'osso' ? 'It looks like Spanish «oso», a bear, but it means “bone”.' : `It means “${w.en}”. ${w.has}`))], why: `You can trust ${listed(yes)}. Most words that look alike do mean the same. The others are the few to watch for.` }
      }]],
    },
    items: `
@predict tower salire own
At the bottom of an old tower there’s a sign: «Vietato salire».
? What does it ask of you?
- Not to leave ~ That would be «uscire».
= Not to go up
- Not to touch ~ That would be «toccare».
< A rope hangs across the stairs.
> «Salire» is to go up, like «subir». And «vietato» is not allowed.
@predict plate own
A waiter sets a plate in front of you and says: «Attenzione, è caldo!»
? What’s the warning?
= The plate is hot
- The plate is full of broth ~ Broth is «brodo».
- The plate is cold ~ Cold is «freddo».
< You wait a minute before you touch it.
> «Caldo» is hot, like English “scald”. On a faucet, a C means the hot one.
@sure embarrassed false
? In Italian, a woman who says «Sono imbarazzata» is telling you there’s a baby on the way.
= false
> «Imbarazzata» is embarrassed. In Spanish «embarazada» is pregnant, and that’s «incinta» in Italian. Here English is the better guide.
@wrong home guardare own
A traveler who speaks Spanish turns four Italian lines into English.
? Which one came out wrong?
- «La cena è pronta!» as “Dinner’s ready!” ~ Right. «Pronto» is ready, not soon.
- «Il letto è largo» as “The bed is wide” ~ Right. Long would be «lungo».
= «Guarda il mare!» as “Keep the sea!”
- «Il topo è in cucina» as “The mouse is in the kitchen” ~ Right, and it’s a pity.
> “Look at the sea!” «Guardare» is to look. Keeping the sea makes no sense, and that’s the clue.
@word up salire own
Italian «salire» is to go up.
? What’s the Spanish verb for that?
= subir
- salir ~ That’s to go out, which is «uscire» in Italian.
- subire ~ That’s Italian too, and it means to go through something bad, or to put up with it.
> «Subir» in Spanish, «salire» in Italian. And Spanish «salir» is «uscire».`,
  }),
] }
