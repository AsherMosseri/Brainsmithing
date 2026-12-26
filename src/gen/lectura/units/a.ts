// Where to start: what a text is for, the words you half know, the ones that
// fool you, and signs.

import { opt, good, skill, type Unit } from '../../plain/kit.ts'
import { inSpanish, oneOf, typed } from '../help.ts'

/** Small texts, by what they are. No two kinds share what gives them away. */
const SNIPPETS: readonly (readonly [kind: string, tell: string, ...lines: string[]])[] = [
  ['A recipe', 'It gives steps with food in them.', 'Pela tres papas y córtalas en cubos.', 'Ponlas en agua con sal durante quince minutos.'],
  ['A recipe', 'It gives steps with food in them.', 'Bate dos huevos con un poco de leche.', 'Échalos en la sartén caliente y espera.'],
  ['An ad for a store', 'It wants you to come and buy.', '¡Solo esta semana!', 'Dos pares de tenis por el precio de uno.'],
  ['An ad for a store', 'It wants you to come and buy.', '¿Cansado de tu viejo colchón?', 'Ven a probar los nuestros. Entrega gratis.'],
  ['A weather report', 'It’s about clouds, rain and degrees.', 'Por la mañana, cielo nublado.', 'Por la tarde, lluvia y viento del norte. Máxima de 18 grados.'],
  ['A weather report', 'It’s about clouds, rain and degrees.', 'Semana seca en la costa.', 'Las temperaturas bajarán el domingo.'],
  ['A review', 'Someone tried it, and says how it was.', 'La comida, rica. El servicio, lento.', 'Volvería, pero con paciencia.'],
  ['A review', 'Someone tried it, and says how it was.', 'Leí este libro en dos días.', 'El final me decepcionó un poco.'],
  ['A text to a friend', 'It talks to one person, in a few quick words.', '¡Ya llegué!', '¿Dónde estás? No te veo.'],
  ['A text to a friend', 'It talks to one person, in a few quick words.', 'Oye, ¿me prestas tu cargador?', 'Te lo devuelvo mañana.'],
  ['A job opening', 'It says who they need, and for what.', 'Se busca mesero con experiencia.', 'Interesados, llamar al restaurante.'],
  ['A job opening', 'It says who they need, and for what.', 'Necesitamos a alguien que hable inglés.', 'Horario de tarde. Buen sueldo.'],
  ['Directions to a place', 'It tells you where to turn.', 'Siga derecho dos cuadras.', 'Doble a la izquierda en la farmacia.'],
  ['Directions to a place', 'It tells you where to turn.', 'Baje en la tercera parada.', 'Cruce el puente y busque una puerta roja.'],
  ['A news story', 'It tells everybody what happened, and when.', 'Un perro viajó solo en tren hasta la playa.', 'Su familia lo recuperó ayer.'],
  ['A news story', 'It tells everybody what happened, and when.', 'La biblioteca municipal abrió ayer una sala nueva.', 'Más de cien personas fueron a verla.'],
]
/** A forecast can stand in the news, so neither is offered beside the other. */
const REPORTS: readonly string[] = ['A weather report', 'A news story']
const WAS: Readonly<Record<string, string>> = { 'A recipe': 'Nobody is cooking here.', 'An ad for a store': 'Nothing here is for sale.', 'A weather report': 'There’s no sky in it.', 'A review': 'Nobody says how good something was.', 'A text to a friend': 'It isn’t one friend talking to another.', 'A job opening': 'Nobody is looking for a worker.', 'Directions to a place': 'You wouldn’t get anywhere with it.', 'A news story': 'It doesn’t report something that happened.' }

const RUBEN = `| Hola, soy Rubén, el vecino del 4B.
| Esta noche viene a tocar la banda de mi hija. Van a terminar antes de las diez, lo prometo.
| Si el ruido les molesta, mándenme un mensaje. Y si les gusta, suban: hay limonada para todos.`
const MOCHILA = `| SE PERDIÓ UNA MOCHILA
| Es verde, con un parche de dinosaurio. La dejé el martes en la ruta 12, en el último asiento.
| Adentro hay un cuaderno con mis dibujos de tres años. Lo demás no importa.
| Si la encuentras, llama a Inés, en la panadería La Espiga.`
const LIBRO = `| Biblioteca Central: tu libro
| Hola, Dana: El libro que pediste ya llegó. Lo vamos a guardar hasta el viernes 14.
| Después de esa fecha pasa al siguiente lector de la lista. Son once personas.
| Trae tu tarjeta. No hace falta imprimir este correo.`

// ---------- words that look like English ----------

const TWINS = 'información information; atención attention; celebración celebration; educación education; condición condition; tradición tradition; conversación conversation; invitación invitation; imaginación imagination; situación situation; protección protection; operación operation; población population; decoración decoration; producción production; universidad university; comunidad community; oportunidad opportunity; electricidad electricity; realidad reality; posibilidad possibility; actividad activity; identidad identity; curiosidad curiosity; finalmente finally; completamente completely; exactamente exactly; normalmente normally; generalmente generally; inmediatamente immediately; probablemente probably; perfectamente perfectly; especialmente especially; naturalmente naturally; famoso famous; curioso curious; generoso generous; misterioso mysterious; nervioso nervous; numeroso numerous'.split('; ').map((x) => x.split(' ') as [string, string])
const ENDS: readonly (readonly [RegExp, string])[] = [[/ción$/, '`-ción` turns into “-tion.”'], [/dad$/, '`-dad` turns into “-ty.”'], [/mente$/, '`-mente` turns into “-ly.”'], [/oso$/, '`-oso` turns into “-ous.”']]

const LUZ = `| La electricidad llegó a la comunidad en 1962. Antes, la gente usaba velas, y la comunicación con otros pueblos era muy lenta.
| La primera noche con luz fue una celebración. Nadie durmió.`

// ---------- false friends ----------

/** The word, its line, what it means, what it looks like and the Spanish for that, then two more meanings with their Spanish. */
const FRIENDS: readonly (readonly [es: string, line: string, means: string, looks: string, isReally: string, x: string, xs: string, y: string, ys: string])[] = [
  ['Actualmente', 'Actualmente vivo en Puebla.', 'right now', 'actually', 'en realidad', 'long ago', 'hace mucho', 'almost', 'casi'],
  ['asistir', 'No pude asistir a la reunión.', 'go to', 'assist', 'ayudar', 'lead', 'dirigir', 'cancel', 'cancelar'],
  ['realizar', 'Van a realizar un estudio del lago.', 'carry out', 'realize', 'darse cuenta', 'forget', 'olvidar', 'pay for', 'pagar'],
  ['sensible', 'Mi hermano es muy sensible: llora con cualquier canción.', 'sensitive', 'sensible', 'sensato', 'stubborn', 'terco', 'loud', 'ruidoso'],
  ['librería', 'Compré el diccionario en la librería.', 'bookstore', 'library', 'biblioteca', 'post office', 'correo', 'market', 'mercado'],
  ['carpeta', 'Guarda los papeles en la carpeta azul.', 'folder', 'carpet', 'alfombra', 'drawer', 'cajón', 'box', 'caja'],
  ['éxito', 'La obra de teatro fue un éxito.', 'success', 'exit', 'salida', 'disaster', 'desastre', 'surprise', 'sorpresa'],
  ['largo', 'Es un camino muy largo.', 'long', 'large', 'grande', 'narrow', 'angosto', 'steep', 'empinado'],
  ['parientes', 'Vinieron parientes de tres países.', 'relatives', 'parents', 'padres', 'players', 'jugadores', 'neighbors', 'vecinos'],
  ['lectura', 'La lectura de hoy tiene dos páginas.', 'reading', 'lecture', 'conferencia', 'letter', 'carta', 'homework', 'tarea'],
  ['contestar', 'Nadie quiso contestar la pregunta.', 'answer', 'contest', 'cuestionar', 'repeat', 'repetir', 'hear', 'oír'],
  ['fábrica', 'Mi abuela trabajó en una fábrica de zapatos.', 'factory', 'fabric', 'tela', 'store', 'tienda', 'museum', 'museo'],
  ['soporto', 'No soporto este calor.', 'put up with', 'support', 'apoyar', 'remember', 'recordar', 'feel', 'sentir'],
  ['Pretenden', 'Pretenden terminar el puente en mayo.', 'hope to', 'pretend to', 'fingir', 'refuse to', 'negarse a', 'forget to', 'olvidar'],
  ['vaso', '¿Me das un vaso de agua?', 'glass', 'vase', 'florero', 'spoon', 'cuchara', 'bucket', 'cubeta'],
  ['recordar', 'No puedo recordar su nombre.', 'remember', 'record', 'grabar', 'spell', 'deletrear', 'pronounce', 'pronunciar'],
  ['campo', 'Mis tíos viven en el campo, entre vacas y maíz.', 'countryside', 'camp', 'campamento', 'city', 'ciudad', 'desert', 'desierto'],
  ['noticia', '¡Tengo una buena noticia!', 'piece of news', 'notice', 'aviso', 'idea', 'idea', 'reason', 'razón'],
  ['ropa', 'Pon la ropa en la maleta.', 'clothes', 'rope', 'cuerda', 'shoes', 'zapatos', 'books', 'libros'],
  ['sopa', 'Cuidado, la sopa está caliente.', 'soup', 'soap', 'jabón', 'stove', 'estufa', 'coffee', 'café'],
  ['colegio', 'Mi hermanita sale del colegio a las tres.', 'school', 'college', 'universidad', 'pool', 'alberca', 'movies', 'cine'],
  ['grosería', 'Decirle eso a la cocinera fue una grosería.', 'a rude thing', 'groceries', 'comestibles', 'a joke', 'un chiste', 'a secret', 'un secreto'],
  ['Introduzca', 'Introduzca la moneda en la máquina.', 'put in', 'introduce', 'presentar', 'throw away', 'tirar', 'save', 'guardar'],
  ['Últimamente', 'Últimamente duermo muy bien.', 'lately', 'ultimately', 'al final', 'seldom', 'rara vez', 'next week', 'la próxima semana'],
  ['sano', 'El perro está sano y come bien.', 'healthy', 'sane', 'cuerdo', 'hungry', 'hambriento', 'sleepy', 'soñoliento'],
]
/** The false friend, what it is, what it's taken for, and the word for that. */
const REAL: readonly (readonly [string, string, string, string, ...string[]])[] = [
  ['Librería', 'bookstore', 'library', 'biblioteca', 'la biblioteca'], ['Éxito', 'success', 'exit', 'salida', 'la salida'], ['Sopa', 'soup', 'soap', 'jabón', 'el jabón'], ['Ropa', 'clothing', 'rope', 'cuerda', 'la cuerda'], ['Vaso', 'drinking glass', 'vase', 'florero', 'el florero'], ['Fábrica', 'factory', 'fabric', 'tela', 'la tela', 'tejido', 'el tejido'],
  ['Largo', 'long', 'large', 'grande'], ['Colegio', 'school', 'college', 'universidad', 'la universidad'], ['Parientes', 'relatives', 'parents', 'padres', 'los padres', 'papás', 'los papás', 'progenitores'], ['Carpeta', 'folder', 'carpet', 'alfombra', 'la alfombra', 'alfombrado'], ['Campo', 'countryside', 'camp', 'campamento', 'el campamento'], ['Asistir', 'to attend', 'to assist', 'ayudar', 'auxiliar', 'apoyar'],
]
const OLGA = `| Mi prima Olga dejó la fábrica y abrió una librería en el campo. Todos sus parientes dijeron que era una locura.
| Al principio no entraba nadie. Ahora viene gente de lejos, y los sábados hay lecturas para niños.
| Ha sido un éxito.`

// ---------- signs ----------

const SIGNS: readonly (readonly [string, string])[] = [
  ['EMPUJE', 'Push'], ['JALE', 'Pull'], ['NO TOCAR', 'Don’t touch'], ['NO PISE EL PASTO', 'Keep off the grass'], ['CERRADO POR VACACIONES', 'Closed for vacation'], ['SE VENDE', 'For sale'], ['SE RENTA CUARTO', 'Room for rent'],
  ['PROHIBIDO ESTACIONARSE', 'No parking'], ['HAGA FILA AQUÍ', 'Line up here'], ['APAGUE SU CELULAR', 'Turn off your phone'], ['CUIDADO CON EL PERRO', 'Beware of the dog'], ['NO TIRE BASURA', 'Don’t litter'], ['AGITE ANTES DE USAR', 'Shake before using'],
  ['PISO MOJADO', 'Wet floor'], ['FUERA DE SERVICIO', 'Out of order'], ['TOQUE EL TIMBRE', 'Ring the bell'], ['ESPERE SU TURNO', 'Wait your turn'], ['MANTÉNGASE A LA DERECHA', 'Keep right'], ['GUARDE SILENCIO', 'Quiet, please'], ['NO HAY PASO', 'No way through'], ['CIERRE LA PUERTA', 'Close the door'],
]
/** What a sign says, the verb as a dictionary has it, and what it means. */
const ORDERS: readonly (readonly [string, string, string])[] = [
  ['NO CORRA', 'correr', 'to run'], ['EMPUJE', 'empujar', 'to push'], ['NO TOQUE', 'tocar', 'to touch'], ['APAGUE LA LUZ', 'apagar', 'to turn off'], ['ESPERE AQUÍ', 'esperar', 'to wait'], ['CIERRE LA PUERTA', 'cerrar', 'to close'], ['ABRA CON CUIDADO', 'abrir', 'to open'], ['HAGA FILA', 'hacer', 'to make'],
  ['SIGA LA FLECHA', 'seguir', 'to follow'], ['PONGA LA BASURA AQUÍ', 'poner', 'to put'], ['TRAIGA SU BOLSA', 'traer', 'to bring'], ['GUARDE SU RECIBO', 'guardar', 'to keep'], ['LEA LAS INSTRUCCIONES', 'leer', 'to read'], ['ESCRIBA SU NOMBRE', 'escribir', 'to write'], ['SUBA CON CUIDADO', 'subir', 'to go up'],
  ['PAGUE EN CAJA', 'pagar', 'to pay'], ['SALGA POR LA DERECHA', 'salir', 'to go out'], ['NO TIRE PAPEL', 'tirar', 'to throw'], ['ELIJA UN NÚMERO', 'elegir', 'to choose'], ['NO DUERMA AQUÍ', 'dormir', 'to sleep'],
]
const ALBERCA = `| REGLAS DE LA ALBERCA
| Dúchese antes de entrar.
| No corra cerca del agua. No se permite comer adentro.
| Los menores de 12 años deben estar con un adulto.
| Cerramos a las 8 de la noche. Salga del agua 15 minutos antes.`

export const START: Unit = { title: 'Where to start', skills: [
  skill({
    id: 'es.r.gist', title: 'Get the gist first', facts: 'own',
    idea: 'You don’t need every word. Look at the whole thing first. Is it a message, an ad, a recipe? Who’s talking, and to whom? Read the start and the end, and guess what it’s for. Then read it all once, without stopping. Even with gaps, you’ll see if your guess was right.',
    hint: 'What is it, who’s talking, and what do they want? Then read for the rest.',
    example: `| AVISO A LOS VECINOS
| Este jueves, de 9 a 13 horas, no habrá agua en el edificio. Vamos a cambiar una tubería del segundo piso.
| Les pedimos que llenen un par de cubetas el día anterior.
| Disculpen las molestias. La administración
> The heading says it’s a notice. \`Vecinos\` says who it’s for.
> \`Jueves\` and \`no habrá agua\` are the news: no water on Thursday, from 9 to 1.
> You can skip \`tubería\` (a pipe) and still know what to do. Fill some buckets on Wednesday.`,
    make: {
      choose: [['what-is-it', (r) => {
        const [kind, tell, ...lines] = r.pick(SNIPPETS), rest = r.shuffle([...new Set(SNIPPETS.map((x) => x[0]))].filter((k) => k !== kind && !(REPORTS.includes(k) && REPORTS.includes(kind)))).slice(0, 3)
        return { scene: { rows: lines.map((l) => [l]) }, ask: 'What is this?', options: [good(kind), ...rest.map((k) => opt(k, WAS[k]))], why: tell }
      }]],
    },
    items: `
@choose ruben own
${RUBEN}
? Why did Rubén write this?
= To warn people that there’ll be music
- To sell tickets for a concert ~ Nobody has to pay. There’s even lemonade.
- To complain about a loud neighbor ~ Tonight, the loud one is Rubén.
- To find someone who plays guitar ~ The band is coming already.
> A band plays tonight, it will end before ten, and Rubén wants no hard feelings.
@all offers own
${RUBEN}
? What does Rubén offer the neighbors?
= Something to drink
= A way to say that it’s too loud
- A ride home afterward ~ There’s no word about going home.
- A quieter night next week ~ It’s tonight, and no other night comes up.
- Money for the trouble ~ There’s an invitation, and no money.
> \`Hay limonada para todos\`, and \`mándenme un mensaje\` if the noise bothers them.
@wrong backpack own
${MOCHILA}
? Which thought about this notice goes wrong?
- Inés rode a bus on Tuesday. ~ That holds. \`La ruta 12\` has a last seat.
- What’s in the notebook can’t be bought again. ~ That holds. It’s three years of drawings.
= Someone found a backpack and wants its owner.
- You’d reach Inés at a bakery. ~ That holds. \`La panadería La Espiga\` is where to call.
> \`Se perdió\` means it got lost, and \`la dejé\` means “I left it.” The owner wrote this.
@sure drawings own
${MOCHILA}
? Inés cares more about the notebook than about the backpack.
= true
> \`Lo demás no importa\`: the rest doesn’t matter.
@predict saturday own
${LIBRO}
? Dana goes to the library on Saturday the 15th. What happens to the book?
= The next reader on the list gets it
- It’s waiting with Dana’s name on it ~ They only hold it until Friday the 14th.
- Dana can have it, and pays a fine ~ Nothing in the email is about a fine.
< The day before was the last one. There are eleven people in line, so it goes to one of them.
> \`Hasta el viernes 14\` is the word that counts: until Friday the 14th.
@choose main own
${LIBRO}
? What’s the one thing Dana has to take away from this?
= Pick up the book by Friday
- Print the email and bring it along ~ It says there’s no need to print it.
- Return a book that’s late ~ Dana asked for this one, and it has just come in.
- Call eleven people about the list ~ The eleven are waiting for the same book.
> The book is there, and only until Friday. The rest helps with that.
@order steps own
? You get a long text in Spanish. Put these in a good order.
+ Look at its shape and its heading
+ Guess what it’s for
+ Read it all once, to test your guess
+ Go back for the words you still need
> By the time you look up a word, you know if you need it at all.`,
  }),
  skill({
    id: 'es.r.cognates', title: 'Words you already half know', facts: 'cion dad exito own',
    idea: 'A great many Spanish words have a twin in English, since both languages took them from Latin. So learn the endings. `-ción` is usually “-tion.” `-dad` is usually “-ty.” `-mente` is usually “-ly,” and `-oso` is often “-ous.” One ending opens up a long list of words.',
    hint: 'Swap the ending: `-ción` for “-tion,” `-dad` for “-ty,” `-mente` for “-ly,” `-oso` for “-ous.”',
    example: `| La comunidad organizó una exposición sobre la contaminación del río.
| Fue famosa por su creatividad y su generosidad.
> \`Comunidad\`, \`creatividad\` and \`generosidad\` end in “-ty” in English.
> \`Exposición\` looks like “exposition.” English would say “exhibition.”
> \`Contaminación\` looks like “contamination.” For a river, English says “pollution.”
> So a twin gets you close, and the sentence does the rest.`,
    make: {
      word: [['twin', (r) => {
        const [es, en] = r.pick(TWINS), say = ENDS.find(([e]) => e.test(es))![1]
        return { ask: `Which English word is the twin of \`${es}\`? Type it.`, words: [en], why: `\`${es}\` is “${en}.” ${say}`, look: say }
      }]],
    },
    items: `
@all twins own
${LUZ}
? Which of these words mean what their look-alike in English means?
= \`electricidad\`
= \`comunicación\`
= \`celebración\`
- \`velas\` ~ It looks a bit like “veil.” They’re candles.
- \`pueblos\` ~ It looks like “people.” Here it’s towns.
> The endings give three of them away. \`Velas\` and \`pueblos\` you get from the sentence, or look up.
@sure before own
${LUZ}
? Before 1962 it was quick to get word to the next town.
= false
> \`La comunicación era muy lenta\`: it was very slow.
@choose paper own
| La contaminación del aire es un problema grave.
? How would a newspaper in the United States put this?
= Air pollution is a serious problem
- The contamination of the air is a grave problem ~ Every word matches. It still sounds like a translation.
- Bad weather is causing problems ~ \`Aire\` is the air we breathe, and nothing is about weather.
- Gravity is a problem for planes ~ \`Grave\` is “serious” here.
> Read with the twin. Then say it the way people do.
@wrong pairs exito
? Which pair doesn’t belong together?
- \`Libertad\` and “liberty” ~ They belong together. “Freedom” works too.
- \`Seguridad\` and “security” ~ They belong together. It can also be “safety.”
= \`Éxito\` and “exit”
- \`Ambicioso\` and “ambitious” ~ They belong together: \`-oso\` and “-ous.”
> \`Éxito\` is success. The way out is \`la salida\`.
@predict sadly own
| Lamentablemente, el concierto se canceló.
? You’ve never seen \`lamentablemente\`. How does the writer feel about it?
= Sorry that it’s off
- Glad that it’s off ~ “Lament” is in there, and people don’t lament good news.
< The word is “lament,” with “-able” and “-ly” after it: “sadly,” or “unfortunately.”
> A long word is often a short one with pieces on it.
@order unknown own
? You meet a long word you don’t know. Put these in a good order.
+ Find its ending, like \`-ción\` or \`-dad\`
+ Change it for the English ending
+ Try the English word in the sentence
+ If it sounds off, look for a closer word
> The last step matters. Some twins have grown apart.
@all grown-apart own
? Which of these words look like an English word that means the same thing?
= \`curiosidad\`
= \`exactamente\`
- \`ventana\` ~ It looks like “vent.” It’s a window.
- \`once\` ~ It looks like “once.” It’s eleven.
= \`numeroso\`
= \`invitación\`
> \`-dad\`, \`-mente\`, \`-oso\` and \`-ción\` are a good sign. Without an ending like that, take care.`,
  }),
  skill({
    id: 'es.r.false-friends', title: 'False friends', facts: 'actualmente asistir realizar sensible libreria carpeta exito largo pariente lectura contestar fabrica soportar pretender vaso recordar campo noticia ropa sopa colegio groseria introducir ultimamente sano own',
    idea: 'Some words look like English and mean something else. `Éxito` isn’t an exit. `Librería` isn’t a library. Nobody knows them all, and you don’t have to. When a look-alike makes the sentence strange, stop there. Ask what would fit in that spot. Often that’s the real meaning.',
    hint: 'If the look-alike makes the sentence strange, ask what would fit there.',
    example: `| Actualmente mi prima trabaja en una librería.
| Asiste a clases por la noche, y pretende abrir su propia tienda.
| ¡Ojalá tenga éxito!
> “Pretends to open a shop” sounds wrong. That’s the clue. \`Pretende\` is “hopes to.”
> \`Actualmente\` is “right now.” \`Librería\` is a bookstore.
> \`Asiste a clases\` is “goes to class.” \`Tener éxito\` is to do well.`,
    make: {
      choose: [['friend', (r) => {
        const [es, line, means, looks, isReally, x, xs, y, ys] = r.pick(FRIENDS)
        return { scene: { rows: [[line.replace(es, `\`${es}\``)]] }, ask: `What does \`${es.toLowerCase()}\` mean here?`, options: oneOf(means, [[looks, `That’s what it looks like. Spanish has \`${isReally}\` for that.`], [x, inSpanish(x, xs)], [y, inSpanish(y, ys)]]), why: `\`${es}\` is “${means}” here. For “${looks},” there’s \`${isReally}\`.` }
      }]],
      sure: [['friend-or-not', (r) => {
        const [es, line, means, looks, isReally] = r.pick(FRIENDS), truth = r.bool()
        return { scene: { rows: [[line.replace(es, `\`${es}\``)]] }, ask: `Here, \`${es.toLowerCase()}\` means “${truth ? means : looks}.”`, truth, why: `It’s “${means}.” For “${looks},” there’s \`${isReally}\`.` }
      }]],
      word: [['real-one', (r) => {
        const [es, means, looks, real, ...also] = r.pick(REAL)
        return { ask: `\`${es}\` means “${means}.” What’s the Spanish for “${looks}”? It starts with \`${real[0]}\`.`, words: typed(real, ...also), why: `\`${real}\` is “${looks},” and \`${es.toLowerCase()}\` is “${means}.”` }
      }]],
    },
    items: `
@all olga libreria fabrica pariente lectura
${OLGA}
? What’s true of Olga?
= Olga used to work in a factory
= Olga’s family thought it was a bad plan
- Olga lends books to campers ~ \`Librería\` is a shop, and \`el campo\` is the countryside.
- Olga’s shop is about to close ~ \`Ha sido un éxito\` says it’s going well.
= On Saturdays, books are read to children
> Four false friends in one text: \`fábrica\`, \`librería\`, \`parientes\` and \`lecturas\`.
@wrong line-by-line pariente
${OLGA}
? Someone put this into English. Which line went wrong?
- My cousin Olga left the factory. ~ That’s right.
- Now people come from far away. ~ That’s right.
= Olga’s parents all said it was crazy.
- At first, nobody came in. ~ That’s right.
> \`Parientes\` are relatives: aunts, cousins, everybody. Parents are \`padres\`.
@predict be-there asistir
| La reunión es el lunes a las seis. Es importante asistir.
? What are you asked to do on Monday?
= Come to the meeting
- Help set up the chairs ~ Helping is \`ayudar\`.
- Send in a note ~ There’s no word about writing.
< At six the room fills up, and they start.
> \`Asistir a la reunión\` is to go to it. For helping, there’s \`ayudar\`.`,
  }),
  skill({
    id: 'es.r.signs', title: 'Signs that tell you what to do', facts: 'infinitivo usted jalar own',
    idea: 'A sign gives an order in one of two ways. Some use a command, usually to `usted`: `empuje`, `no toque`. Some use the plain verb: `no fumar`. Both mean the same kind of thing. `Prohibido` is stronger: it isn’t allowed. And `se` with a verb says what goes on there: `se vende`. Look for `no` first.',
    hint: 'Is there a `no`? Then find the verb, and what it’s about.',
    example: `| JALE
| NO PISE EL PASTO
| PROHIBIDO ESTACIONARSE
| SE RENTA CUARTO
> \`Jale\` is “pull.” Many people see the door and push anyway.
> \`No pise\` is “don’t step.” On what? \`El pasto\`, the grass.
> You can’t park there. There’s a room for rent there.`,
    make: {
      choose: [['sign', (r) => {
        const [es, en] = r.pick(SIGNS), rest = r.shuffle(SIGNS.filter((x) => x[0] !== es)).slice(0, 3)
        return { scene: { rows: [[es]] }, ask: 'What does this sign tell you?', options: [good(en), ...rest.map(([s, e]) => opt(e, `That sign would say \`${s}\`.`))], why: `\`${es}\`: ${en[0].toLowerCase()}${en.slice(1)}.` }
      }]],
      word: [['plain-verb', (r) => {
        const [sign, verb, en] = r.pick(ORDERS)
        return { scene: { rows: [[sign]] }, ask: 'Which verb is this? Type it the way a dictionary lists it, like `hablar`.', words: [verb], why: `It’s \`${verb}\`, “${en}.” On a sign it’s said to \`usted\`.` }
      }]],
    },
    items: `
@all pool own
${ALBERCA}
? Which of these break a rule?
= Eating an apple in the water
= A ten-year-old swimming with no adult there
- Walking slowly along the edge ~ The rule is about running.
- Rinsing off before you get in ~ That’s the first rule on the sign.
= Climbing out at five to eight
> You have to be out by a quarter to eight. \`Menores de 12\` are children under 12.
@number alone own
${ALBERCA}
? How old do you have to be to swim there without an adult?
= 12 years old
- 13 ~ \`Menores de 12\` are the ones under 12. Someone who’s 12 isn’t one of them.
- 18 ~ The adult has to be one. The swimmer doesn’t.
> \`Los menores de 12 años\` need an adult. From 12 on, you don’t.
@wrong four-signs jalar
? Which sign is explained wrong?
- \`Toque el timbre\`: ring the bell. ~ That’s right. \`Timbre\` is the bell.
= \`No se aceptan tarjetas\`: pay by card.
- \`Se habla inglés\`: someone there speaks English. ~ That’s right. \`Se habla\` is “is spoken.”
- \`Jale\`: pull. ~ That’s right.
> The \`no\` counts. They don’t take cards, so bring cash.
@sure two-ways infinitivo
? On a sign, \`no tocar\` and \`no toque\` ask you for the same thing.
= true
> One is the plain verb and one is a command to \`usted\`. Either way, hands off.
@order ticket own
? A ticket machine shows these one after another. Put them in order.
+ Toque la pantalla para empezar
+ Elija su destino
+ Introduzca el dinero
+ Retire su boleto y su cambio
> Touch the screen, choose where to, put the money in, take your ticket and your change.
@predict door own
| CERRADO. TOQUE Y ESPERE.
? You’re at the door of a shop with this sign. What do you do?
= Knock, and stay there
- Come back another day ~ \`Espere\` asks you to wait, so someone will come.
- Open the door yourself ~ It’s \`cerrado\`, closed.
< You knock, and a minute later someone lets you in.
> \`Tocar\` is to touch, to play music, and to knock or ring. A door tells you which.`,
  }),
] }
