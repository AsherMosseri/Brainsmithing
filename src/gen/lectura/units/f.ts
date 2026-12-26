// What the writer thinks: fact against opinion, tone, and three longer texts to
// read from start to end.

import { opt, good, skill, type Unit } from '../../plain/kit.ts'

// ---------- facts and opinions ----------

const FACTS = ['El museo abre a las diez.', 'La entrada cuesta 40 pesos.', 'El edificio tiene tres pisos.', 'La película dura dos horas.', 'El libro tiene 210 páginas.', 'El tren sale cada media hora.', 'La tienda cierra los lunes.', 'El equipo ganó dos a uno.', 'La escuela tiene 600 alumnos.'] as const
/** An opinion, and the word that gives it away. */
const OPINIONS: readonly (readonly [string, string])[] = [
  ['El museo es aburrido.', 'aburrido'], ['La entrada es demasiado cara.', 'demasiado'], ['El edificio es horrible.', 'horrible'], ['La película es muy lenta.', 'muy lenta'], ['Es el mejor libro del año.', 'el mejor'], ['El tren debería ser más rápido.', 'debería'], ['La tienda es preciosa.', 'preciosa'], ['El equipo jugó de maravilla.', 'de maravilla'], ['La escuela es muy bonita.', 'bonita'],
]

const PAPA = `| La papa nació en los Andes. Allí se empezó a cultivar hace unos 8,000 años, cerca del lago Titicaca.
| Los españoles la llevaron a Europa en el siglo XVI.
| Es, sin duda, el mejor regalo que ese viaje le dio al mundo.
| Hoy hay miles de variedades en la región. Las moradas son las más bonitas.`
const RESENA = `| CAFÉ EL FARO. Dos estrellas.
| Abre a las siete, y tiene ocho mesas y una terraza.
| El café es excelente. Sin embargo, esperé veinticinco minutos por un pan tostado, y llegó frío.
| La música está demasiado alta para leer.
| Creo que volveré, pero solo a comprar café para llevar.`

// ---------- tone ----------

/** A line, its tone, what gives it away, and tones that could be argued for too, which are never offered beside it. */
const TONES: readonly (readonly [line: string, tone: string, clue: string, ...near: string[]])[] = [
  ['No sé qué habríamos hecho sin ustedes. De verdad, gracias por todo.', 'Agradecido', '`Gracias por todo`, and nothing between the lines.', 'Emocionado', 'Nostálgico'],
  ['Me ayudaste cuando nadie más podía. No lo voy a olvidar.', 'Agradecido', 'Someone helped, and it won’t be forgotten.', 'Emocionado', 'Nostálgico'],
  ['Es la tercera vez que se lo pido. ¿Cuántas más hacen falta?', 'Molesto', '`La tercera vez`, and a question that isn’t looking for a number.', 'Burlón'],
  ['Otra vez dejaron la puerta abierta. Ya basta.', 'Molesto', '`Otra vez` and `ya basta`: again, and enough of it.'],
  ['Son las once y no contesta. ¿Tú sabes algo?', 'Preocupado', 'It’s late, there’s no answer, and someone else gets asked.', 'Molesto'],
  ['El perro no come desde ayer. No sé si llevarlo al veterinario.', 'Preocupado', '`No sé si…` about a dog that won’t eat.'],
  ['¡Qué puntual! Solo llegaste una hora tarde.', 'Burlón', '`Qué puntual` for someone who’s an hour late.', 'Molesto'],
  ['Claro, deja tus zapatos en la mesa. Combinan con el pan.', 'Burlón', 'Shoes don’t go with bread. It says yes and means no.', 'Molesto'],
  ['¡Nos vamos mañana! Ya hice la maleta dos veces.', 'Emocionado', 'The suitcase has been packed twice already.', 'Preocupado'],
  ['¡Me aceptaron! Se lo conté hasta al cartero.', 'Emocionado', 'Even the mail carrier has heard.'],
  ['Ya nadie toca ese piano. Antes se oía todos los domingos.', 'Nostálgico', '`Ya nadie` and `antes`: how it was, and isn’t anymore.', 'Preocupado', 'Emocionado'],
  ['Paso por la vieja casa y todavía busco la luz de la cocina.', 'Nostálgico', '`La vieja casa`, and a light that’s still looked for.', 'Preocupado', 'Emocionado'],
]
const TONE_IS: Readonly<Record<string, string>> = { Agradecido: '`Agradecido` is grateful. Nobody is being thanked.', Molesto: '`Molesto` is annoyed. There’s nothing here to be annoyed at.', Preocupado: '`Preocupado` is worried. Nothing here is about to go wrong.', Burlón: '`Burlón` is making fun. The words mean what they say.', Emocionado: '`Emocionado` is excited. There’s nothing here to look forward to.', Nostálgico: '`Nostálgico` is missing how things were. Nobody here wishes for an earlier time.' }

const ELEVADOR = `| Queridos vecinos:
| Qué bonito es subir seis pisos a pie. Uno conoce gente. Uno descubre músculos.
| El elevador lleva dos meses descansando. Se lo merece, supongo.
| ¿Alguien podría despertarlo? La señora Paz tiene 81 años y ya conoce a toda la gente que quería conocer.
| Con cariño, el 6A`
const CARTA = `| Entrenador: Le escribo para decirle que no voy a seguir en el equipo.
| No es por el partido del sábado, ni por la banca. Es que ya no me divierto, y quiero tener las tardes libres.
| Usted me enseñó a perder sin tirar la raqueta. Eso me lo llevo.
| Un abrazo, Luz`

// ---------- longer texts ----------

const CONEJO = `| Cuentan que el dios Quetzalcóatl quiso conocer la tierra, y caminó todo el día con forma de hombre.
| Por la noche se sentó a descansar. Tenía hambre, pero no llevaba nada.
| Un conejo que comía hierba le ofreció la mitad. “Gracias”, dijo el viajero, “pero yo no como hierba”.
| “No soy más que un conejo”, contestó el animal. “Pero si tienes hambre, aquí estoy yo.”
| El dios lo tomó en sus brazos y lo levantó tan alto que su figura quedó marcada en la luna.
| “Ahora todos te van a recordar”, le dijo.
| Si esta noche hay luna llena, búscalo.`
const AJOLOTE = `| EL ANIMAL QUE NO QUIERE CRECER
| El ajolote conserva toda la vida su cuerpo de joven, con branquias como plumas, y no sale del agua. Además, si pierde una pata, le vuelve a crecer.
| Sin embargo, en libertad quedan muy pocos: entre 50 y 1,000 adultos, según el Museo de Historia Natural de Londres.
| Viven sobre todo en los canales de Xochimilco, en el sur de la Ciudad de México.
| Sus problemas son el agua sucia, los lagos que se han secado y unos peces que llegaron de fuera y se comen a sus crías.`
const BIBLIOTECA = `| Señor director:
| Leí que la biblioteca va a cerrar a las seis para ahorrar luz. Entiendo el problema: la ciudad tiene poco dinero, y la luz es cara.
| Sin embargo, a esa hora salimos del trabajo quienes más la necesitamos. Una biblioteca que solo abre cuando nadie puede ir no ahorra nada: se desperdicia.
| Propongo algo sencillo. Que cierre dos mañanas a la semana, cuando casi no va nadie, y que use esas horas por la noche.
| No pido más dinero. Pido otro horario.
| Carmen Duarte, panadera`

export const VOICE: Unit = { title: 'What the writer thinks', skills: [
  skill({
    id: 'es.r.opinion', title: 'Fact or opinion?', facts: 'papa own',
    idea: 'You can check a fact: a time, a price, a number. An opinion depends on who’s talking. Some words give it away: `creo que`, `debería`, `demasiado`, `el mejor`. `Sin duda` often comes before one, and doesn’t prove it. A review mixes the two. Use the facts, and weigh the opinions.',
    hint: 'Could you go and check it? Or does it depend on who’s talking?',
    example: `| El parque cierra a las nueve y tiene dos canchas.
| Está demasiado oscuro por la noche.
| Hay cuatro lámparas, y tres no funcionan.
> The first line you can check with a visit.
> \`Demasiado\` is an opinion. Too dark for whom?
> The last line is a fact again: four lamps, and three don’t work. It’s also the best reason to believe the opinion.`,
    make: {
      all: [['sort', (r) => {
        const flip = r.bool(), n = r.int(1, 4), op = r.shuffle(OPINIONS).slice(0, flip ? 5 - n : n), fa = r.shuffle(FACTS).slice(0, flip ? n : 5 - n)
        return {
          ask: flip ? '¿Cuáles se pueden comprobar?' : '¿Cuáles son opiniones?',
          options: [...op.map(([text, w]) => ({ text, right: !flip, why: `\`${w[0].toUpperCase()}${w.slice(1)}\` is how someone sees it.` })), ...fa.map((text) => ({ text, right: flip, why: 'You could go and check it.' }))],
          why: flip ? 'A time, a price, a score or a count can be checked. It can turn out wrong, and it’s still not an opinion.' : `${op.map(([, w]) => `\`${w}\``).join(', ')}: it depends on who’s talking.`,
        }
      }]],
    },
    items: `
@all potato papa
${PAPA}
? ¿Qué partes son opiniones?
= Fue el mejor regalo de ese viaje
- Los españoles la llevaron a Europa ~ You can check that. It was in the 1500s.
- Se cultivaba cerca del lago Titicaca ~ That’s something people can dig up and date.
= Las moradas son las más bonitas
> \`Sin duda\` doesn’t turn it into a fact. Corn has its fans too.
@sure count papa
${PAPA}
? “Hace unos 8,000 años” es una opinión, porque dice “unos”.
= false
> \`Unos\` before a number is “about.” An estimate can be checked, and made better.
@wrong review own
${RESENA}
? ¿Qué parte de la reseña es una opinión?
- Abre a las siete ~ You could go there at seven and see.
- Tiene ocho mesas ~ You could count them.
- El pan tardó veinticinco minutos ~ A watch can tell you that.
= La música está demasiado alta
> \`Demasiado alta\`: too loud for someone who came to read. Someone else may like it.
@predict stars own
${RESENA}
? ¿Quién va a estar contento en este café?
= Alguien que quiere un buen café para llevar
- Alguien que quiere desayunar con calma ~ The toast was slow, and it came cold.
- Alguien que quiere leer dos horas ~ The music is loud.
< The coffee’s excellent, and they drink it somewhere quieter.
> Two stars from this writer. It could be four from you, depending on what you came for.
@choose slow own
${RESENA}
? ¿Qué opina el autor del café, en general?
= Lo que se bebe vale la pena, y el servicio no
- Todo le pareció horrible, desde el principio ~ \`El café es excelente\`.
- Fue el mejor desayuno de su vida ~ It has two stars, and the toast was cold.
- No tiene una opinión clara del lugar ~ There’s one in almost every line.
> \`Sin embargo\` splits it in two: the coffee before it, and the service after it.
@order weigh own
? You’re reading a review to decide where to go. Put these in a good order.
+ Underline what you could check
+ Look at what’s left: the opinions
+ Ask if you want what the writer wanted
> A review tells you about the place, and about the one who wrote it.`,
  }),
  skill({
    id: 'es.r.tone', title: 'Tone', facts: 'own',
    idea: 'The same words can thank you or tease you. `Qué puntual` is praise, if someone’s on time. An hour late, it isn’t. So hold the words up against what’s going on. If they don’t match, it’s probably a joke or a complaint. Look too at `usted` or `tú`, at how it ends, and at what the writer repeats.',
    hint: 'Do the words match what’s going on? If they don’t, why not?',
    example: `| Qué bien, otra reunión un viernes a las cinco.
| Llevo mi cama, por si acaso.
> \`Qué bien\` sounds glad. \`Un viernes a las cinco\` isn’t a time anybody would pick.
> \`Otra\` adds “one more of these.”
> And nobody takes a bed to a meeting. It’s a complaint with a smile on it.`,
    make: {
      choose: [['tone', (r) => {
        const [line, tone, clue, ...near] = r.pick(TONES), rest = r.shuffle(Object.keys(TONE_IS).filter((t) => t !== tone && !near.includes(t))).slice(0, 3)
        return { scene: { rows: [[line]] }, ask: '¿Qué tono tiene?', options: [good(tone), ...rest.map((t) => opt(t, TONE_IS[t]))], why: clue }
      }]],
    },
    items: `
@choose stairs own
${ELEVADOR}
? ¿Para qué escribió esto el vecino del 6A?
= Para pedir que arreglen el elevador
- Para invitar a sus vecinos a caminar ~ Praise for the stairs is where the joke is.
- Para presentar a la señora Paz ~ La señora Paz is why it can’t wait. The letter is about the elevator.
- Para dar las gracias a quien limpia la escalera ~ Nobody gets thanked.
> \`¿Alguien podría despertarlo?\` Waking up the elevator means getting it fixed.
@wrong literal own
${ELEVADOR}
? ¿Qué lectura está mal?
- \`Descubre músculos\`: your legs hurt. ~ That’s right. It’s six floors.
= \`Se lo merece\`: the writer is sorry for the elevator.
- \`Lleva dos meses descansando\`: it hasn’t worked for two months. ~ That’s right. \`Lleva\` with a time is “has been.”
- \`Con cariño\`: a warm ending that softens the complaint. ~ That’s right.
> Elevators don’t get tired. It’s said as if they did, and that’s the joke.
@all irony own
${ELEVADOR}
? ¿Qué frases dicen una cosa y quieren decir la contraria?
= “Qué bonito es subir seis pisos a pie.”
= “Se lo merece, supongo.”
- “La señora Paz tiene 81 años.” ~ That’s plain fact, and it carries the letter.
- “Queridos vecinos:” ~ That’s how any letter like this starts.
> Six floors on foot isn’t lovely, and a machine doesn’t earn a rest.
@sure serious own
${ELEVADOR}
? Detrás de la broma hay un problema serio.
= true
> Someone who’s 81 has to climb the stairs every day. The joke gets people to read that far.
@choose coach own
${CARTA}
? ¿Cómo suena la carta de Luz?
= Firme y agradecida
- Fría y aburrida ~ \`Un abrazo\` isn’t cold.
- Enojada por el partido ~ \`No es por el partido\`, and nothing else sounds angry.
- Insegura, con ganas de quedarse ~ \`No voy a seguir\` is clear from the first line.
> It says no in the first line and thanks in the third. The two fit together.
@all leaving own
${CARTA}
? ¿Por qué deja Luz el equipo?
= Ya no le gusta como antes
- La dejaron en la banca ~ \`Ni por la banca\`: that isn’t it.
= Quiere usar las tardes para otras cosas
- Perdieron el sábado ~ \`No es por el partido del sábado\`.
- El entrenador se va ~ Nothing says so.
> \`No es por… ni por…\` clears two reasons away. \`Es que…\` brings in the real one.
@predict racket own
${CARTA}
? \`Eso me lo llevo.\` ¿Qué se lleva Luz?
= Algo que aprendió
- Una raqueta del equipo ~ The racket is only in the example: not throwing it.
- Una foto del entrenador ~ There’s no photo in the letter.
< Years later Luz loses at chess, shakes hands, and smiles.
> \`Lo\` is the whole idea before it: how to lose without throwing your racket.
@sure usted own
${CARTA}
? Luz le habla al entrenador de “usted”.
= true
> \`Le escribo\` and \`usted me enseñó\`. You can be formal and warm in the same letter.`,
  }),
  skill({
    id: 'es.r.whole', title: 'A longer text, start to end', facts: 'conejo ajolote embargo own',
    idea: 'Now use all of it at once. Read it through one time without stopping. Say in one sentence what it’s about. Then look for the turn: `sin embargo`, `pero`, `en cambio`. The writer’s point is often right after it. Last, go back for what you missed. If you can tell it to someone in your own words, you’ve read it.',
    hint: 'Say it in one sentence. Then find where it turns.',
    example: `| Mi barrio tiene un huerto donde antes había basura. Lo cuidan tres vecinos jubilados y una clase de sexto grado.
| Los tomates no siempre salen bien. Sin embargo, nadie habla de los tomates.
| Hablan de don Beto, que no salía de su casa y ahora llega antes que todos.
> In a sentence: a garden that some neighbors look after together.
> The turn is \`sin embargo\`. After it, you know it was never about tomatoes.
> The point is don Beto, who used to stay home, and now is there before everyone.`,
    items: `
@order rabbit conejo
${CONEJO}
? Pon en orden la leyenda.
+ El dios camina todo el día
+ El conejo le ofrece hierba
+ El conejo se ofrece él mismo
+ El dios lo levanta hacia la luna
> The offer grows: first half of a meal, then everything it has.
@choose figure conejo
${CONEJO}
? ¿Qué explica esta leyenda?
= La forma que se ve en la luna
- Por qué los conejos comen hierba ~ This one eats grass from the start. It’s never explained.
- Por qué la luna cambia de tamaño ~ \`Luna llena\` is only when you see it best.
- De dónde salió el primer conejo ~ The rabbit is already there when the god sits down.
> \`Su figura quedó marcada en la luna\`. That’s why the last line tells you to look up.
@sure ate conejo
${CONEJO}
? El dios se comió al conejo.
= false
> \`Lo tomó en sus brazos y lo levantó\`. The offer was enough.
@wrong rabbit-words conejo
${CONEJO}
? ¿Qué lectura está mal?
- \`Con forma de hombre\`: the god looked like a man. ~ That’s right.
- \`No soy más que un conejo\`: I’m only a rabbit. ~ That’s right. \`No… más que\` is “only.”
= \`Aquí estoy yo\`: I’ll go and look for food.
- \`Te van a recordar\`: they’re going to remember you. ~ That’s right.
> \`Aquí estoy yo\` is “here I am.” It has nothing left to give but itself.
@all axolotl ajolote
${AJOLOTE}
? ¿Qué dice el texto del ajolote?
= Puede recuperar una pata que perdió
- Deja el agua cuando es adulto ~ \`No sale del agua\`. It keeps its young body.
= Quedan pocos en libertad
- Lo trajeron de otro país ~ The ones that came from outside are the fish.
= Hay peces que se comen a los más pequeños
> \`Sin embargo\` is the turn. It can grow back a leg, and it can’t clean its own water.
@choose title ajolote
${AJOLOTE}
? ¿Por qué el título dice que “no quiere crecer”?
= Sigue con cuerpo de joven toda la vida
- Es más pequeño cada año que pasa ~ Its size isn’t in the text.
- Le crece otra pata cuando pierde una ~ That’s growing, if anything.
- Se muere antes de llegar a adulto ~ The text counts adults, so some get there.
> \`Conserva toda la vida su cuerpo de joven\`. The title says it with a wink, as if the animal had chosen.
@predict problem ajolote
${AJOLOTE}
? ¿Qué ayudaría al ajolote, según el texto?
= Limpiar los canales
- Llevar más peces al lago ~ Some of the fish that were brought in eat its young.
- Secar los lagos que quedan ~ Lakes that dried up are part of the trouble.
< Cleaner water is good for the axolotl, and for everyone along the canal.
> \`El agua sucia\` is one of its problems, and the easiest to picture yourself fixing.
@choose carmen embargo
${BIBLIOTECA}
? ¿Qué quiere Carmen?
= Que la biblioteca abra a otras horas
- Que la ciudad gaste más en luz ~ \`No pido más dinero\`.
- Que la biblioteca cierre para siempre ~ Carmen is one of those who need it most.
- Que le den trabajo en la biblioteca ~ Carmen has a job, at a bakery.
> It’s all in the last line: \`Pido otro horario\`.
@order argument embargo
${BIBLIOTECA}
? ¿En qué orden arma Carmen su carta?
+ Dice que entiende el problema
+ Explica por qué la solución no sirve
+ Propone un cambio
+ Aclara lo que no está pidiendo
> Starting with what the other side gets right makes people listen to the rest.
@sure cost own
${BIBLIOTECA}
? Carmen pide que la biblioteca abra más horas en total.
= false
> \`Que use esas horas por la noche\`: the hours move from morning to night, and there are no more of them.
@all concede own
${BIBLIOTECA}
? ¿Qué admite Carmen?
= La ciudad tiene poco dinero
= La luz cuesta mucho
- A nadie le importa la biblioteca ~ “Those who need it most” care a lot.
- La biblioteca ya abre por la noche ~ That’s what Carmen is asking for.
> Admitting what’s true costs nothing, and it makes the rest easier to believe.
@number mornings own
${BIBLIOTECA}
? ¿Cuántas mañanas a la semana cerraría la biblioteca, según Carmen?
= 2 mañanas
- 6 ~ \`Las seis\` is the hour when the city wants to close it.
> \`Que cierre dos mañanas a la semana\`.`,
  }),
] }
