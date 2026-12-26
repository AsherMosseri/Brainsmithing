// Following a story: the two pasts, what came first, a word you don't know, and
// what isn't said. From here on, most questions are in Spanish.

import { opt, good, skill, type Unit } from '../../plain/kit.ts'
import { typed } from '../help.ts'

// ---------- the two pasts ----------

/** What someone was doing, and what they did. */
const DOING: readonly (readonly [going: string, whole: string, rest: string])[] = [
  ['cocinaba', 'cocinó', 'la cena'], ['lavaba', 'lavó', 'los platos'], ['cantaba', 'cantó', 'una canción'], ['leía', 'leyó', 'el mensaje'], ['hacía', 'hizo', 'la maleta'], ['escribía', 'escribió', 'una carta'], ['ponía', 'puso', 'la mesa'], ['preparaba', 'preparó', 'café'],
]
const WHO = ['Ana', 'Raúl', 'Elsa', 'Tomás', 'Irene', 'Hugo'] as const
const EVENTS = ['Sonó el teléfono.', 'Se fue la luz.', 'Alguien tocó la puerta.', 'El perro salió corriendo.', 'Encontré una carta.', 'Mi tío se levantó.', 'Abrí la ventana.', 'Se cayó un cuadro.'] as const
const SCENERY = ['Llovía mucho.', 'Eran las diez de la noche.', 'Hacía frío.', 'Todos dormían.', 'Yo tenía nueve años.', 'La casa era vieja.', 'No había nadie en la calle.', 'La radio estaba prendida.'] as const

const GATO = `| Eran casi las doce y todos dormíamos. De repente sonó un golpe en la cocina.
| Mi papá bajó con una escoba en la mano. Yo iba detrás.
| En la mesa había un gato que no era nuestro. Nos miró, se comió el último pedazo de pollo y salió por la ventana.
| Desde esa noche la dejamos abierta.`
const COLUMPIO = `| Cuando era niña, pasaba los veranos con mis abuelos. Cada tarde íbamos al río, y mi abuelo nos contaba la misma historia.
| Un día no la contó. Se quedó callado y señaló el agua. Había una tortuga enorme.
| Mi abuelo sonrió y dijo: “¿Ven? No era un cuento”.`

// ---------- what came first ----------

/** The same thing as "to do it" and "I did it". */
const TASKS: readonly (readonly [inf: string, did: string])[] = [
  ['desayunar', 'desayuné'], ['bañarme', 'me bañé'], ['hacer la tarea', 'hice la tarea'], ['llamar a mi tía', 'llamé a mi tía'], ['lavar los platos', 'lavé los platos'], ['comprar el pan', 'compré el pan'], ['sacar al perro', 'saqué al perro'], ['leer el correo', 'leí el correo'], ['limpiar mi cuarto', 'limpié mi cuarto'], ['regar las plantas', 'regué las plantas'],
]
const up = (s: string): string => `${s[0].toUpperCase()}${s.slice(1)}`

const TREN = `| Cuando volvimos a la estación, el tren ya había salido. Mi hermana había olvidado los boletos en casa, y el tren salió mientras los buscábamos en la cocina.
| Nos sentamos a esperar el siguiente. Una señora nos regaló dos mandarinas.
| Al final llegamos a la playa antes que el primer tren: se había descompuesto a la mitad del camino.`
const CANAL = `| Un barco que cruza el canal de Panamá primero sube, y después baja.
| Las esclusas son como escalones de agua. Levantan el barco 26 metros, hasta el lago Gatún. El barco cruza el lago y, antes de llegar al otro mar, otras esclusas lo bajan.
| El canal mide unos 80 kilómetros. El cruce dura entre 8 y 10 horas.`

// ---------- a word you don't know ----------

/** A shop, what's in its name, and other ways to say what it sells. */
const SHOPS: readonly (readonly [shop: string, sells: string, en: string, ...also: string[]])[] = [
  ['zapatería', 'zapatos', 'shoes', 'zapato'], ['librería', 'libros', 'books', 'libro'], ['frutería', 'fruta', 'fruit', 'frutas'], ['heladería', 'helado', 'ice cream', 'helados'], ['papelería', 'papel', 'paper', 'papeles'], ['juguetería', 'juguetes', 'toys', 'juguete'], ['florería', 'flores', 'flowers', 'flor'], ['tortillería', 'tortillas', 'tortillas', 'tortilla'], ['relojería', 'relojes', 'watches and clocks', 'reloj'], ['panadería', 'pan', 'bread', 'panes'], ['joyería', 'joyas', 'jewelry', 'joya'], ['pastelería', 'pasteles', 'cakes', 'pastel'],
]
/** "los zapatos" is as good as "zapatos". */
const the = (w: string): string => { const many = w.endsWith('s'); return /^(?:frut|flor|tortill|joy)/.test(w) ? (many ? 'las' : 'la') : many ? 'los' : 'el' }

const MONARCA = `| Cada otoño, las mariposas monarca dejan el norte y vuelan hasta 4,800 kilómetros para pasar el invierno en México.
| Llegan a principios de noviembre y se posan en los oyameles, unos árboles altos de montaña. Son tantas que las ramas se doblan con su peso.
| Ninguna conocía el camino: es su primer viaje.`

// ---------- what isn't said ----------

const JULIO = `| Don Julio abre la panadería a las seis. Hoy son las ocho y la cortina sigue abajo.
| Tres clientes miran el reloj. Uno ya se fue.
| A las ocho y diez, don Julio llega corriendo, con un zapato café y otro negro.`
const SEMILLA = `| 3 de marzo. Planté la semilla.
| 10 de marzo. Nada.
| 17 de marzo. Nada. Mi hermano dice que parezco tonta, hablándole a una maceta.
| 24 de marzo. ¡Una hoja! Le puse nombre: Paciencia.
| 2 de abril. Mi hermano preguntó si me sobraban semillas.`
const PAULA = `| Paula: ¿Te gustó la comida de mi tía?
| Nico: El pan estaba muy rico.
| Paula: ¿Y lo demás?
| Nico: Oye, ¡qué bonitos platos tiene!`
const MUDANZA = `| Las cajas llegaban hasta el techo. En la pared quedaba un cuadrado más claro, donde antes estaba el calendario.
| La abuela pasó la mano por la mesa, aunque ya no había mesa.
| “Bueno”, dijo. “Las plantas van conmigo en el carro.”`

export const STORY: Unit = { title: 'Following a story', skills: [
  skill({
    id: 'es.r.pasts', title: 'The scene and what happened', facts: 'imperfecto own',
    idea: 'A story in Spanish uses two pasts. One paints the scene: `llovía`, `todos dormían`. It tells habits too: `cada tarde íbamos` is “every afternoon we went.” The other moves things along: `sonó`, `bajó`, `vi`. If you’re lost, read only that kind. When both meet, the scene was there already. `Dormía cuando sonó` is asleep first, then the noise.',
    hint: 'Does the verb paint the scene, as in `llovía`? Or does something happen, as in `sonó`?',
    example: `| Hacía sol y la plaza estaba llena.
| Un hombre vendía globos. De pronto soltó uno, y todos los niños miraron hacia arriba.
| El globo subió hasta perderse.
> \`Hacía\`, \`estaba\` and \`vendía\` are the scene. They were so before anything happened.
> \`Soltó\`, \`miraron\` and \`subió\` are what happened: let go, looked up, went up.
> Read those three alone, and you still have the story.`,
    make: {
      predict: [['already', (r) => {
        const [going, whole, rest] = r.pick(DOING), who = r.pick(WHO), on = r.bool(), verb = on ? going : whole, start = r.pick(['Cuando llegué a casa', 'Cuando entré'])
        return {
          scene: { rows: [[`${start}, ${who} ${verb} ${rest}.`]] }, ask: `¿Cuándo empezó ${who}?`,
          options: [{ text: 'Antes de que yo entrara', right: on, ...(on ? {} : { why: `Then it would be \`${going}\`.` }) }, { text: 'Cuando yo ya estaba ahí', right: !on, ...(on ? { why: `Then it would be \`${whole}\`.` } : {}) }],
          then: on ? `${who} was in the middle of it when the door opened.` : `The door opened, and then ${who} got going.`, why: on ? `\`${up(going)}\` paints the scene. It was going on already.` : `\`${up(whole)}\` is the next thing that happened.`,
        }
      }]],
      all: [['push', (r) => {
        const flip = r.bool(), n = r.int(1, 4), ev = r.shuffle(EVENTS), sc = r.shuffle(SCENERY), e = ev.slice(0, flip ? 5 - n : n), s = sc.slice(0, flip ? n : 5 - n)
        return {
          ask: flip ? '¿Cuáles describen la escena?' : '¿Cuáles cuentan algo que pasó en ese momento?',
          options: [...e.map((text) => ({ text, right: !flip, why: 'It happens, and it’s over.' })), ...s.map((text) => ({ text, right: flip, why: 'It was like that for a while.' }))],
          why: flip ? `The verbs that end in \`-aba\` or \`-ía\` paint the scene, and so do \`era\` and \`eran\`.` : 'A verb like `sonó`, `abrí` or `cayó` is one thing that happens. The others paint the scene.',
        }
      }]],
    },
    items: `
@order cat own
${GATO}
? Pon en orden lo que pasó.
+ Se oye un ruido en la cocina
+ El papá baja con una escoba
+ El gato se come el pollo
+ El gato se va por la ventana
> \`Sonó\`, \`bajó\`, \`se comió\`, \`salió\`: the four that move it along.
@choose window own
${GATO}
? ¿Qué sugiere la última línea?
= Quieren que el gato vuelva
- Tienen calor por las noches ~ There’s no word about heat. It has been open since that night.
- Perdieron la llave de la casa ~ No key comes up.
- Esperan oír otro golpe ~ They’d get one, but that isn’t why you leave a window open for someone.
> It ate their chicken, and now the window stays open for it. That says how they feel.
@sure ours own
${GATO}
? Según el texto, el gato vivía en esa casa.
= false
> \`Un gato que no era nuestro\`: it wasn’t theirs.
@all scene imperfecto
${GATO}
? ¿Qué pasaba ya antes del ruido?
= La familia dormía
- El papá bajaba la escalera ~ \`Bajó\` comes after the noise.
= Era casi medianoche
- El gato miraba a la familia ~ \`Nos miró\` comes later, in the kitchen.
> \`Eran casi las doce\` and \`dormíamos\` are the scene.
@wrong turtle imperfecto
${COLUMPIO}
? ¿Qué lectura está mal?
- \`Íbamos al río\`: they used to go there, day after day. ~ That’s right. \`Cada tarde\` says so.
- \`No la contó\`: that one day was different. ~ That’s right. It happened once.
= \`Contaba la misma historia\`: the story was told one time.
- \`Había una tortuga\`: it was there when they looked. ~ That’s right. It’s part of the scene.
> \`Contaba\` with \`cada tarde\` is a habit: again and again.
@word asleep imperfecto
| Mis vecinos no oyeron nada porque ___.
? They were asleep. Type the right past of \`dormir\`, in one word.
= dormían
& dormian
& ellos dormían
& ellos dormian
& estaban durmiendo
& estaban dormidos
- durmieron ~ That tells what they did, start to end. Here it’s what was going on already.
- dormía ~ It’s more than one neighbor.
> It was going on when the noise came, so it’s \`dormían\`.
@choose real own
${COLUMPIO}
? ¿De qué trataba la historia del abuelo?
= De una tortuga muy grande
- De un verano sin lluvia ~ Summer is when they went there. Rain never comes up.
- De un niño que se quedó callado ~ The one who went quiet was the grandfather, that day.
- De sus nietos en el río ~ They were listening to it.
> \`¿Ven? No era un cuento\`: see, it wasn’t made up. So the turtle was in the story.`,
  }),
  skill({
    id: 'es.r.first', title: 'What came first?', facts: 'pluscuamperfecto acabar canal own',
    idea: 'What you read first isn’t always what happened first. `Ya había salido` steps back: it had left before the rest. `Acababa de llegar` is “had just arrived.” `Antes de` can turn the order around. In `antes de cenar, llamó`, dinner is named first and comes later. So keep a line in your head, and put each thing on it.',
    hint: 'Look for `antes de`, `después de`, `ya había` and `acababa de`. Then put things on a line.',
    example: `| Antes de cenar, Rita llamó a su papá.
| Él ya había comido. Acababa de lavar su plato.
| Después de colgar, Rita calentó la sopa.
> On paper, \`cenar\` comes first. It happened last.
> \`Ya había comido\`: that was over before the call.
> On a line: Dad eats, washes the plate, talks to Rita. Then Rita heats the soup.`,
    make: {
      predict: [['which-first', (r) => {
        const [a, b] = r.shuffle(TASKS), before = r.bool(), front = r.bool(), word = before ? 'antes de' : 'después de'
        const line = front ? `${up(word)} ${a[0]}, ${b[1]}.` : `${up(b[1])} ${word} ${a[0]}.`, first = before ? b : a, other = before ? a : b
        return {
          scene: { rows: [[line]] }, ask: '¿Qué pasó primero?', options: [good(up(first[1])), opt(up(other[1]), 'That came second.')],
          then: `On the line: \`${first[1]}\`, then \`${other[1]}\`.`, why: before ? `\`Antes de ${a[0]}\` puts that one later, wherever it stands in the sentence.` : `\`Después de ${a[0]}\` puts that one earlier, wherever it stands in the sentence.`,
        }
      }]],
      order: [['three', (r) => {
        const [a, b, c] = r.shuffle(TASKS), way = r.int(0, 2)
        const [line, steps] = way === 0 ? [`Antes de ${a[0]}, ${b[1]}. Después de ${a[0]}, ${c[1]}.`, [b, a, c]] : way === 1 ? [`${up(a[1])} después de ${b[0]}. Pero antes de todo eso, ${c[1]}.`, [c, b, a]] : [`${up(a[1])}. Ya había terminado de ${b[0]}. Luego ${c[1]}.`, [b, a, c]]
        return { scene: { rows: [[line as string]] }, ask: 'Pon en orden lo que pasó.', steps: (steps as (typeof TASKS)[number][]).map((x) => up(x[1])), why: ['`Antes de` and `después de` go around the thing in the middle.', '`Antes de todo eso` comes last on paper and first in time.', '`Ya había terminado` steps back in time.'][way] }
      }]],
    },
    items: `
@order beach pluscuamperfecto
${TREN}
? Pon en orden lo que pasó.
+ La hermana olvida los boletos
+ La familia vuelve a casa por ellos
+ El primer tren sale
+ Una señora les da mandarinas
+ La familia llega a la playa
> \`Había olvidado\` steps back the furthest. \`Mientras los buscábamos\` puts them at home when the train leaves.
@sure train-ok pluscuamperfecto
${TREN}
? Según el texto, el primer tren tuvo un problema en el camino.
= true
> \`Se había descompuesto\`: it had broken down halfway. That’s why they beat it to the beach.
@choose why-missed own
${TREN}
? ¿Por qué no alcanzaron el primer tren?
= Tuvieron que volver a casa por algo
- El tren salió antes de su hora ~ Nothing says that it left early. They weren’t there.
- Una señora les hizo muchas preguntas ~ The lady gave them fruit, and that was later.
- No encontraron la estación ~ They had been there once already.
> \`Volvimos a la estación\`: it was their second time there. The tickets were at home.
@order canal canal
${CANAL}
? Pon en orden el viaje del barco.
+ Las esclusas lo levantan
+ Llega al lago Gatún
+ Cruza el lago
+ Otras esclusas lo bajan
+ Sale al otro mar
> \`Antes de llegar al otro mar\` comes early on paper. The sea is the last thing.
@wrong canal-notes canal
${CANAL}
? ¿Qué nota está mal?
- The lake is higher than the sea. ~ That’s right: 26 meters higher.
= The ship goes down before it crosses the lake.
- It takes less than a day. ~ That’s right: 8 to 10 hours.
- The locks work like steps. ~ That’s right: \`como escalones de agua\`.
> \`Primero sube, y después baja\`. The lake is at the top.
@predict just acabar
| Rita: ¿Quieres pastel?
| Leo: Uf, acabo de comer.
? ¿Qué quiere decir Leo?
= Comió hace un momento
- Va a comer pronto ~ That would be \`voy a comer\`.
- Dejó de comer hace meses ~ \`Dejar de\` is to stop. \`Acabar de\` is “just.”
< Leo is full, and says maybe later.
> \`Acabo de comer\` is “I’ve just eaten.” It’s a no, and a polite one.`,
  }),
  skill({
    id: 'es.r.guess', title: 'A word you don’t know', facts: 'eria libreria monarca own',
    idea: 'You don’t need the dictionary yet. First ask what kind of word it is: a thing, an action, a quality? Then read around it. There may be a cause, an opposite or an example. Look inside it too: `lluvioso` has `lluvia` in it. Make a guess, and read on. If the text stops making sense, come back.',
    hint: 'A thing, an action or a quality? What’s around it, and what’s inside it?',
    example: `| Mi abuelo es muy madrugador. A las cinco ya está en la calle.
| Yo, en cambio, soy dormilona.
> \`Es muy…\` needs a quality, so \`madrugador\` is what someone is like.
> The next line is an example: out in the street at five. So it’s an early riser.
> \`En cambio\` announces the opposite. And \`dormilona\` has \`dormir\` in it: a sleepyhead.`,
    make: {
      word: [['shop', (r) => {
        const [shop, sells, en, ...also] = r.pick(SHOPS)
        return { scene: { rows: [[`Hay una ${shop} en la esquina.`]] }, ask: `What does a \`${shop}\` sell, going by its name? Type it in Spanish.`, words: typed(sells, ...also, ...[sells, ...also].map((w) => `${the(w)} ${w}`)), why: `\`${up(sells)}\` is “${en}.” The ending \`-ería\` is often the shop.` }
      }]],
    },
    items: `
@choose stubborn own
| Mi hermano es terco. Le dije tres veces que el horno estaba caliente, y de todos modos lo tocó.
? What’s \`terco\` likely to mean?
= Stubborn
- Careful ~ Someone careful would have listened the first time.
- Hungry ~ There’s an oven, but nothing about food.
- Friendly ~ Nothing here shows a friend.
> Told three times, and still did it. That’s the example that explains the word.
@predict drip own
| La llave del baño goteaba. Ploc, ploc, ploc. No dormí en toda la noche.
? What was the faucet doing?
= Dripping
- Pouring out water ~ Then the sound wouldn’t be one drop at a time.
- Shining in the dark ~ It’s a sound that keeps the writer awake.
< Someone puts a sponge under it. Quiet at last.
> \`Ploc, ploc, ploc\` tells you. \`Gota\` is a drop.
@wrong scarce own
| En agosto el agua es escasa. Nadie lava el carro, y las plantas se riegan con el agua de los platos.
? ¿Qué idea sobre \`escasa\` está mal?
- It says how the water is. ~ That holds. \`Es\` comes before it.
= There’s so much water that people waste it.
- Nobody washing the car is a clue. ~ That holds. They’re saving it.
- “Scarce” fits here. ~ That holds: there’s little of it.
> People save every drop, down to the dishwater. So there’s very little.
@all hidden own
? In which of these does the small word inside help you with the meaning?
= \`lluvioso\` (\`lluvia\`)
= \`cumpleaños\` (\`años\`)
- \`mariposa\` (\`mar\`) ~ It’s a butterfly. The sea is in there by accident.
- \`camarón\` (\`cama\`) ~ It’s a shrimp. No bed in sight.
= \`pescador\` (\`pescado\`)
> Rainy, birthday, someone who fishes. Always try the small word in the sentence before you trust it.
@choose made-up own
| Mi abuela guarda las galletas en un plímbaro de metal, con tapa.
? \`Plímbaro\` isn’t a real word. What would it have to be here?
= Something like a box
- A kind of cookie ~ The cookies are kept in it.
- Somebody in the family ~ \`Un\` thing made of metal, with a lid.
- A place outdoors ~ It has a lid, so it’s smaller than that.
> \`Guarda en\`, \`de metal\`, \`con tapa\`: you keep things in it, it’s metal, it has a lid. You read a word that doesn’t exist.
@choose oyamel monarca
${MONARCA}
? ¿Qué es un oyamel?
= Un árbol
- Un insecto ~ The insects land on it.
- Una montaña ~ It grows on one: \`árboles altos de montaña\`.
- Un viento frío ~ There’s winter in the text, and no wind.
> The meaning stands right after the comma: \`unos árboles altos de montaña\`. Writers often help you like that.
@sure branches monarca
${MONARCA}
? Según el texto, hay tantas mariposas que su peso dobla las ramas.
= true
> \`Las ramas se doblan con su peso\`. On a street, \`doblar\` is to turn. A branch bends.
@order steps own
? You hit a word you don’t know, in the middle of a text. Put these in a good order.
+ Ask if it’s a thing, an action or a quality
+ Read what’s around it, and make a guess
+ Try your guess in the sentence
+ Look it up, if the text still makes no sense
> Most of the time you’ll never get to the last one.`,
  }),
  skill({
    id: 'es.r.implied', title: 'What it doesn’t say', facts: 'own',
    idea: 'Writers leave things out on purpose. `No contestó, pero cerró la puerta con cuidado` never names a mood, and still shows one. To fill a gap, put your finger on the words that make you think so. If there are none, it’s your idea, not the text’s. And a good guess has to fit all the rest.',
    hint: 'Which words make you think so? Do the others fit too?',
    example: `| Mi hermana dijo que no tenía hambre.
| Diez minutos después, faltaban tres galletas.
| “Qué raro”, dijo, con la boca llena.
> Nobody says who ate them. Three things point the same way.
> The cookies are missing. It’s only ten minutes later. And \`con la boca llena\` is “with a full mouth.”
> So \`qué raro\`, “how odd,” is a joke. Or a very bad lie.`,
    items: `
@choose shoes own
${JULIO}
? ¿Qué le pasó a don Julio?
= Se despertó tarde
- Perdió la llave de la panadería ~ Someone with no key would still have been there at six.
- Se fue de vacaciones ~ At ten past eight, here comes don Julio.
- Vendió la panadería ~ The shop still waits for don Julio to open it.
> Two hours late, running, in two different shoes. Someone got dressed in the dark, and fast.
@all evidence own
${JULIO}
? ¿Qué palabras muestran que tenía prisa?
= \`llega corriendo\`
- \`tres clientes\` ~ They’re the ones who wait.
= \`un zapato café y otro negro\`
- \`abre a las seis\` ~ That’s any other day.
> Running is one sign. Shoes that don’t match are the other.
@sure customers own
${JULIO}
? Según el texto, un cliente se fue antes de que llegara don Julio.
= true
> \`Uno ya se fue\`, and don Julio came ten minutes later. The text never says why the customer left.
@predict seeds own
${SEMILLA}
? ¿Qué quiere el hermano en abril?
= Plantar una él también
- Reírse otra vez de su hermana ~ You don’t need seeds to laugh at someone.
- Tirar la maceta a la basura ~ There’s no sign of that in April.
< The next day there are two pots in the window.
> First it was silly, and then there was a leaf. \`Si me sobraban semillas\` is “if I had any seeds to spare.”
@choose name own
${SEMILLA}
? ¿Por qué la planta se llama Paciencia?
= Tardó tres semanas en salir
- Es el nombre de una amiga ~ No friend is in the diary.
- Así se llama esa flor ~ It’s only one leaf so far, and nobody says what plant it is.
- Su hermano escogió el nombre ~ \`Le puse nombre\` is “I named it.”
> Planted on the 3rd, and the first leaf came on the 24th. The two entries that say \`Nada\` are the reason.
@wrong diary own
${SEMILLA}
? ¿Qué idea no sale del texto?
- The writer talked to the plant. ~ It does: \`hablándole a una maceta\`.
- The brother came around to the idea. ~ It does. There was teasing in March and asking in April.
- The writer was glad about the leaf. ~ It does. Look at \`¡Una hoja!\`
= The brother watered it in secret.
> It would make a good story. No word in the diary points to it.
@predict aunt own
${PAULA}
? ¿Qué piensa Nico de la comida?
= Solo le gustó el pan
- Le gustó todo ~ Then \`¿y lo demás?\` would be easy to answer.
- No la probó ~ The bread was \`muy rico\`, so there was a plate.
< Paula laughs, and goes to make two sandwiches.
> Asked about the rest, Nico talks about the plates. What someone doesn’t say is an answer too.
@sure rude own
${PAULA}
? Según el texto, Nico dice que la sopa estaba mala.
= false
> Nico never says so, and soup never comes up. You may well think it, but that’s you, reading between the lines.
@choose moving own
${MUDANZA}
? ¿Qué está pasando?
= La abuela deja su casa
- La abuela vende plantas ~ \`Van conmigo\`: the plants go along in the car.
- Alguien pinta las paredes ~ The lighter square is where the calendar was.
- Llega una mesa nueva ~ \`Ya no había mesa\`: the table is gone.
> Boxes up to the ceiling, an empty wall, no table. The word “move” isn’t there, and doesn’t have to be.
@all feels own
${MUDANZA}
? ¿Qué muestra que le cuesta irse?
= Toca una mesa que ya no está
- Las cajas llegan al techo ~ That shows how much there is to move. It says nothing of a feeling.
- Las plantas van en el carro ~ That’s how they travel. It names no feeling.
- Había un calendario en la pared ~ That’s a thing in the room.
= Dice “bueno”, y habla de otra cosa
> The hand on a table that’s gone says the most. \`Bueno\` is what people say when they’d rather not say it.
@predict calendar own
${MUDANZA}
? ¿Por qué hay un cuadrado más claro en la pared?
= Algo estuvo colgado ahí mucho tiempo
- Alguien empezó a pintar el cuarto ~ Nobody is painting. They’re packing.
- Entra el sol por una ventana ~ That would move with the hours. This one is where the calendar was.
< Somebody puts a hand on it, as if to straighten a calendar.
> Light fades a wall, but not behind a calendar. So it hung there for a long time.
@order diary-order own
${SEMILLA}
? Pon en orden lo que hace el hermano.
+ Se ríe de su hermana
+ Ve que la planta creció
+ Pide semillas
> The middle step isn’t written. It has to be there, or the last one makes no sense.`,
  }),
] }
