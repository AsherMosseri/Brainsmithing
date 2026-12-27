// More everyday words, met in a sentence: the body and the doctor, the weather,
// school and work, feelings, and technology.

import { skill, type Unit } from '../../plain/kit.ts'
import { drill, pairs, words } from '../help.ts'

const BODY = words(`
head | Me duele la [cabeza]. | My head hurts.
eye | Me entró arena en el [ojo]. | I got sand in my eye.
ear | El médico me revisó el [oído]. | The doctor checked my ear.
tooth | Se le cayó un [diente]. | One tooth fell out.
mouth | Abra la [boca], por favor. | Open your mouth, please.
neck | Dormí mal y me duele el [cuello]. | I slept badly and my neck hurts.
throat | Tengo la [garganta] irritada. | My throat is sore.
-
shoulder | Llevaba la mochila en un [hombro]. | I was carrying the backpack on one shoulder.
arm | Levanta el [brazo] derecho. | Raise your right arm.
hand | Dame la [mano] para cruzar. | Give me your hand to cross.
finger | Me corté el [dedo] con un papel. | I cut my finger on a piece of paper.
back | Me lastimé la [espalda] jugando. | I hurt my back playing.
knee | Mi prima se cayó y se raspó la [rodilla]. | My cousin fell and scraped a knee.
foot | El zapato me aprieta en el [pie] izquierdo. | The shoe is tight on my left foot.
ankle | Me torcí el [tobillo] en la escalera. | I twisted my ankle on the stairs.
stomach | Comí muy rápido y me duele el [estómago]. | I ate too fast and my stomach hurts.
bone | Es un golpe. No hay ningún [hueso] roto. | It’s a bruise. There’s no broken bone.
-
fever | Ya no tengo [fiebre]. | I don’t have a fever anymore.
cough | Tiene una [tos] muy seca. | It’s a very dry cough.
cold | No es grave, es un [resfriado]. | It’s nothing serious, it’s a cold. | resfrío
pill | Tome una [pastilla] con agua. | Take one pill with water. | píldora
prescription | La doctora me dio una [receta]. | The doctor gave me a prescription.
bandage | Me pusieron una [venda] en la mano. | They put a bandage on my hand.
appointment | Tengo [cita] con el dentista. | I have an appointment with the dentist. | consulta, una cita
nurse | La [enfermera] me tomó la temperatura. | The nurse took my temperature.
-
breathe | Me cuesta [respirar] por la nariz. | It’s hard for me to breathe through my nose.
rest | Tienes que [descansar] dos días. | You have to rest for two days.
sneeze | El polvo me hace [estornudar]. | Dust makes me sneeze.
swallow | Me duele al [tragar]. | It hurts when I swallow.
hurt | Caminé mucho. Mañana me van a [doler] las piernas. | I walked a lot. My legs are going to hurt tomorrow.
-
sick | Hoy mi maestra está [enferma=enfermo]. | My teacher is sick today.
healthy | El perro está viejo, pero [sano]. | The dog is old, but healthy. | saludable
swollen | Tengo el dedo [hinchado]. | My finger is swollen.
tired | Estoy muy [cansado] de caminar. | I’m very tired from walking. | cansada
dizzy | Me siento un poco [mareado]. | I feel a little dizzy. | mareada
`)

const WEATHER = words(`
rain | Cancelaron el partido por la [lluvia]. | They canceled the game because of the rain.
snow | Había [nieve] en las montañas. | There was snow in the mountains.
wind | El [viento] tiró una rama. | The wind knocked down a branch.
cloud | No hay ni una [nube] en el cielo. | There isn’t a single cloud in the sky.
storm | Viene una [tormenta] del norte. | A storm is coming from the north. | tempestad
fog | Con esta [niebla] no se ve nada. | You can’t see anything in this fog. | neblina
lightning | Un [relámpago] iluminó la casa. | Lightning lit up the house. | rayo
thunder | El [trueno] asustó al gato. | The thunder scared the cat.
ice | Cuidado, hay [hielo] en la calle. | Careful, there’s ice on the street.
-
sky | El [cielo] está muy azul. | The sky is very blue.
heat | No me gusta el [calor] de agosto. | I don’t like the heat in August.
cold | Ponte algo, que hace [frío]. | Put something on, it’s cold out.
shade | Hay que sentarse a la [sombra]. | We should sit in the shade.
sunrise | Vimos el [amanecer] desde la playa. | We watched the sunrise from the beach. | alba
-
spring | En [primavera] hay más flores. | There are more flowers in spring. | la primavera
summer | En [verano] abren la alberca. | They open the pool in summer. | el verano
fall | En [otoño] cambian las hojas. | The leaves change in the fall. | el otoño
winter | El [invierno] pasado nevó dos veces. | Last winter it snowed twice.
-
umbrella | Lleva el [paraguas], por si acaso. | Take the umbrella, just in case.
coat | Mi [abrigo] tiene un botón suelto. | My coat has a loose button.
degrees | Estamos a treinta [grados]. | It’s thirty degrees Celsius.
forecast | Según el [pronóstico], va a llover. | According to the forecast, it’s going to rain.
-
rain | Parece que va a [llover]. | It looks like it’s going to rain.
snow | Dicen que mañana va a [nevar]. | They say it’s going to snow tomorrow.
melt | El hielo se va a [derretir]. | The ice is going to melt. | deshacer, descongelar
blow | El viento empezó a [soplar]. | The wind started to blow.
clear up | Se va a [despejar] por la tarde. | It’s going to clear up in the afternoon.
-
cloudy | El día amaneció [nublado]. | The day started out cloudy. | nuboso, nubloso
dry | El río está casi [seco]. | The river is almost dry.
wet | El pasto está [mojado]. | The grass is wet.
sunny | Fue un domingo [soleado]. | It was a sunny Sunday.
cool | En la montaña el aire es [fresco]. | The air is cool in the mountains.
strong | Hay un viento muy [fuerte]. | There’s a very strong wind.
`)

const WORK = words(`
homework | No terminé la [tarea] de mate. | I didn’t finish my math homework.
test | El [examen] tiene dos partes. | The test has two parts.
grade | Saqué una buena [calificación]. | I got a good grade.
notebook | Escribe la fecha en tu [cuaderno]. | Write the date in your notebook.
pencil | ¿Me prestas un [lápiz]? | Can I borrow a pencil? | lapicero
schedule | Me cambiaron el [horario]. | They changed my schedule.
subject | Mi [materia] favorita es historia. | My favorite subject is history.
summary | Hagan un [resumen] del capítulo. | Write a summary of the chapter.
-
page | Abran el libro en la [página] nueve. | Open your books to page nine.
question | Tengo una [pregunta]. | I have a question.
answer | La [respuesta] está en el texto. | The answer is in the text.
mistake | Hay un [error] en la segunda línea. | There’s a mistake in the second line.
-
teacher | La [maestra] llegó con un robot. | The teacher showed up with a robot.
boss | Mi [jefa] me dio el día libre. | My boss gave me the day off. | jefe
team | Mi [equipo] perdió por un punto. | My team lost by one point.
company | Es una [empresa] pequeña. | It’s a small company.
-
job | Busco [trabajo] para el verano. | I’m looking for a job for the summer.
meeting | La [reunión] duró una hora. | The meeting lasted an hour.
salary | El [sueldo] no es muy alto. | The salary isn’t very high. | salario
interview | Mañana tengo una [entrevista]. | I have an interview tomorrow.
break | A las diez tenemos un [descanso]. | At ten we have a break.
tool | Pásame esa [herramienta]. | Pass me that tool.
-
learn | Quiero [aprender] a cocinar. | I want to learn to cook.
teach | Mi tío me va a [enseñar] a nadar. | My uncle is going to teach me to swim.
hand in | Hay que [entregar] el proyecto el viernes. | We have to hand in the project on Friday.
explain | ¿Me lo puedes [explicar] otra vez? | Can you explain it to me again?
hire | Van a [contratar] a dos personas. | They’re going to hire two people.
earn | Mi prima quiere [ganar] más dinero. | My cousin wants to earn more money.
forget | No vayas a [olvidar] tu uniforme. | Don’t forget your uniform. | olvidarte
-
easy | La primera parte es [fácil]. | The first part is easy.
hard | El examen estuvo [difícil]. | The test was hard. | duro
ready | El informe ya está [listo]. | The report is ready.
busy | Ahora estoy [ocupado]. | I’m busy right now. | ocupada
late | Llegaste [tarde] otra vez. | You got here late again.
`)

const HEART = words(`
fear | Le tengo [miedo] a la oscuridad. | I have a fear of the dark.
joy | Lloramos de [alegría]. | We cried with joy.
embarrassment | Me puse rojo de [vergüenza]. | I turned red with embarrassment.
surprise | ¡Qué [sorpresa]! | What a surprise!
hope | No pierdas la [esperanza]. | Don’t lose hope.
pride | Lo dijo con mucho [orgullo]. | It was said with a lot of pride.
trust | La [confianza] se gana poco a poco. | Trust is earned little by little.
friendship | Es una [amistad] de muchos años. | It’s a friendship of many years.
-
tear | Se le escapó una [lágrima]. | A tear got away.
laughter | Se oía la [risa] de los niños. | You could hear the children’s laughter.
smile | El chofer me saludó con una [sonrisa]. | The driver greeted me with a smile.
hug | Mi abuelo me dio un [abrazo]. | My grandfather gave me a hug.
joke | Nadie entendió el [chiste]. | Nobody got the joke.
secret | ¿Puedes guardar un [secreto]? | Can you keep a secret?
dream | Anoche tuve un [sueño] rarísimo. | Last night I had a very strange dream.
help | Gracias por tu [ayuda]. | Thank you for your help. | apoyo, asistencia
luck | ¡Buena [suerte] mañana! | Good luck tomorrow!
-
cry | La película me hizo [llorar]. | The movie made me cry.
laugh | Fue tan malo que me hizo [reír]. | It was so bad that it made me laugh.
smile | Mi hermano no sabe [sonreír] en las fotos. | My brother can’t smile in photos.
miss | Te vamos a [extrañar]. | We’re going to miss you. | echar de menos
thank | Te quiero [agradecer] el regalo. | I want to thank you for the gift.
worry | No te tienes que [preocupar]. | You don’t have to worry.
hug | ¿Te puedo [abrazar]? | Can I hug you?
-
sad | Me quedé un poco [triste]. | I was left a little sad.
happy | Estoy muy [feliz] con mi perro nuevo. | I’m very happy with my new dog.
angry | El vecino está [enojado] por el ruido. | The neighbor is angry about the noise. | enfadado
nervous | Siempre me pongo [nervioso] antes de hablar. | I always get nervous before I speak. | nerviosa
proud | Estoy [orgulloso] de ti. | I’m proud of you. | orgullosa
bored | El niño está [aburrido]. | The boy is bored.
scared | El gato está [asustado] por los truenos. | The cat is scared by the thunder. | atemorizado
jealous | Mi perro se pone [celoso] del gato. | My dog gets jealous of the cat.
calm | Ya estoy [tranquilo]. | I’m calm now. | tranquila
shy | Mi primo es muy [tímido] con la gente nueva. | My cousin is very shy with new people.
surprised | Mi papá se quedó [sorprendido] con la noticia. | My dad was surprised by the news.
`)

const TECH = words(`
screen | Se rompió la [pantalla] del celular. | The phone’s screen broke.
keyboard | Al [teclado] le falta la letra eñe. | The keyboard is missing the letter ñ.
charger | ¿Alguien trajo un [cargador]? | Did anyone bring a charger?
battery | Me queda poca [batería]. | I don’t have much battery left.
headphones | Usa [audífonos], por favor. | Use headphones, please. | auriculares
camera | Tapé la [cámara] con un papel. | I covered the camera with a piece of paper.
button | Aprieta el [botón] verde. | Press the green button.
printer | La [impresora] no tiene papel. | The printer is out of paper.
cell phone | Mi [celular] está en silencio. | My cell phone is on silent. | cel, celu
computer | La [computadora] se apagó sola. | The computer turned itself off. | compu
-
password | Olvidé mi [contraseña]. | I forgot my password. | clave
message | Te mandé un [mensaje]. | I sent you a message.
email | Escríbeme un [correo]. | Write me an email. | correo electrónico
file | El [archivo] pesa demasiado. | The file is too big.
folder | Guárdalo en la [carpeta] de fotos. | Save it in the photos folder.
link | El [enlace] no abre. | The link doesn’t open.
app | Esta [aplicación] no necesita internet. | This app doesn’t need the internet. | app
network | ¿Cómo se llama la [red] de la biblioteca? | What’s the name of the library’s network?
user | Escribe tu nombre de [usuario]. | Type your user name. | usuaria
account | Abrí una [cuenta] nueva. | I opened a new account.
call | Perdí la [llamada] de mi tía. | I missed my aunt’s call.
search | La [búsqueda] no dio resultados. | The search gave no results.
update | Hay una [actualización] pendiente. | There’s an update waiting.
-
upload | Voy a [subir] las fotos esta noche. | I’m going to upload the photos tonight.
download | Es gratis [descargar] el mapa. | It’s free to download the map.
charge | Tengo que [cargar] el teléfono. | I have to charge my phone.
delete | ¿Seguro que quieres [borrar] todo? | Are you sure you want to delete everything?
save | No olvides [guardar] los cambios. | Don’t forget to save the changes.
share | ¿Me puedes [compartir] el documento? | Can you share the document with me?
turn off | Voy a [apagar] el televisor. | I’m going to turn off the TV.
connect | No me puedo [conectar] a la red. | I can’t connect to the network.
-
slow | El internet está muy [lento]. | The internet is very slow.
fast | Mi computadora nueva es muy [rápida=rápido]. | My new computer is very fast.
on | La cámara está [prendida=prendido]. | The camera is on.
off | La pantalla está [apagada=apagado]. | The screen is off.
available | Esa película no está [disponible] aquí. | That movie isn’t available here.
`)

const RECETA = `| Clínica del Parque. Receta para Leo.
| Jarabe para la tos: una cucharada cada ocho horas, durante cinco días. Siempre después de comer.
| Beba mucha agua y descanse. Nada de deportes hasta el lunes.
| Si la fiebre sube a 39 grados o dura más de tres días, vuelva sin cita.`
const TOBILLO = `| ¡Hola, equipo! Malas noticias: me torcí el tobillo. No fue en el partido, sino bajando del autobús.
| La doctora dice que no hay nada roto. Tengo que descansar dos semanas.
| El sábado voy de todos modos. Alguien tiene que gritar.`
const CLIMA = `| Mañana amanecerá con niebla en la costa. Maneje con cuidado antes de las nueve.
| Al mediodía saldrá el sol, y llegaremos a 27 grados.
| Por la noche entrará un frente frío, con viento fuerte y lluvia. Guarde lo que tenga en el balcón.
| El jueves seguirá lloviendo, aunque menos.`
const UYUNI = `| En Bolivia hay un desierto blanco, el salar de Uyuni. Es la planicie de sal más grande del mundo: mide unos 10 mil kilómetros cuadrados.
| En la época de lluvias, una parte se cubre de agua. Cuando no hay viento, el agua refleja el cielo como un espejo.
| En las fotos, la gente parece caminar sobre las nubes.`
const EMPLEO = `| HELADERÍA LA NUBE BUSCA AYUDANTE
| Fines de semana, de 12 a 6. No hace falta experiencia: aquí te enseñamos.
| Pedimos puntualidad, buen humor y un poco de fuerza en el brazo.
| Pagamos cada sábado. El helado que se derrite es tuyo.
| Trae tus datos a la caja. No llames por teléfono.`
const PROYECTO = `| Maestra Rivas: Perdón por escribir tan tarde. Somos el equipo 4.
| Ya casi terminamos el puente de palitos, pero ayer se nos cayó de la mesa y se rompió una punta.
| Lo podemos arreglar el lunes en el recreo. ¿Lo entregamos ese día, en lugar del viernes?
| Tenemos fotos de antes de la caída. Gracias, Nora`
const AUDICION = `| Me temblaban las manos cuando dijeron mi nombre. Subí al escenario y se me olvidó la primera línea.
| Entonces vi a mi abuelo en la última fila. Movía los labios: se sabía la canción completa.
| Empecé a reír, y después a cantar.
| No me dieron el papel. Pero mi abuelo todavía cuenta la historia, y cada vez canto mejor.`
const DISCULPA = `| Oye, Emi. Perdón por lo de ayer. Estaba de mal humor y me reí de tu dibujo delante de todos.
| No fue justo. El dibujo me gustó, y me dio un poco de envidia.
| ¿Comemos juntos mañana? Yo llevo las papas.`
const WIFI = `| Bienvenidos a la biblioteca. Para usar internet:
| 1. En tu teléfono o en una de nuestras computadoras, busca la red BiblioLibre.
| 2. Escribe el número de tu tarjeta. No necesitas contraseña.
| 3. La conexión dura una hora. Después puedes entrar otra vez, si no hay nadie esperando.
| Usa audífonos. No descargues programas en nuestras computadoras.`
const ESTAFA = `| Su cuenta será cerrada hoy.
| Hemos visto un acceso raro. Haga clic en este enlace y escriba su contraseña en los próximos diez minutos.
| Si no lo hace, perderá todas sus fotos.
| Atentamente: el Banco`

export const MORE: Unit = { title: 'More words you’ll meet', skills: [
  skill({
    id: 'es.r.body', title: 'The body and the doctor', facts: 'receta own',
    idea: 'In Spanish it isn’t “my head hurts.” It’s `me duele la cabeza`, close to “the head hurts me.” So the owner is in the little word: `me`, `te`, `le`. And a doctor’s note is made of three things: how much, how often, and until when. Look for `cada`, `durante` and `hasta`.',
    hint: 'For whose it is, look for `me`, `te` or `le`. For how long, look for `cada`, `durante` and `hasta`.',
    example: `| A mi hermano le duele la rodilla desde el martes.
| Ponle hielo cada tres horas, durante diez minutos.
| No puede correr hasta el domingo.
> \`Le duele la rodilla\`: whose knee? \`Le\` goes with \`a mi hermano\`.
> \`Cada tres horas\` is how often. \`Durante diez minutos\` is how long each time.
> \`Hasta el domingo\` is when it ends.`,
    make: drill(BODY, { ask: ['Which of these are part of your head?', 'Which of these aren’t part of your head?'], in: pairs('ojo, eye; boca, mouth; diente, tooth; nariz, nose; oreja, ear; frente, forehead'), out: pairs('rodilla, knee; tobillo, ankle; pie, foot; mano, hand; brazo, arm; espalda, back; dedo, finger; hombro, shoulder') }),
    items: `
@number spoonfuls own
${RECETA}
? How many spoonfuls does Leo take in all, if nothing is skipped?
= 15 spoonfuls
- 5 ~ That’s one a day. \`Cada ocho horas\` is three times a day.
- 40 ~ That multiplies the eight hours by the five days.
^ How many times does eight hours fit in a day?
> \`Cada ocho horas\` is three times in 24 hours. Three a day for five days.
@all come-back own
${RECETA}
? When should Leo go back to the clinic without waiting for an appointment?
= The fever goes up to 39 °C (about 102 °F)
- It’s Monday, and Leo feels fine ~ On Monday Leo can play sports again.
= It’s day five, and the fever is still there
- The bottle is empty after five days ~ That’s how long the syrup lasts.
> \`Sin cita\` is without an appointment: 39 degrees, or more than three days of fever.
@sure word-receta receta
? \`Receta\` can be a prescription or a recipe.
= true
> Both tell you what to take, and how much. The rest of the text says which it is.
@wrong ankle own
${TOBILLO}
? Which thought goes wrong?
- The writer won’t play for two weeks. ~ That holds: \`descansar dos semanas\`.
= It happened during the game.
- No bone is broken. ~ That holds: \`no hay nada roto\`.
- The writer is coming on Saturday. ~ That holds: \`voy de todos modos\` is “I’m going anyway.”
> \`No fue en el partido, sino bajando del autobús\`. It was getting off the bus.
@predict shout own
${TOBILLO}
? What will the writer do on Saturday?
= Cheer from the side
- Play the second half ~ The doctor said to rest for two weeks.
- Stay in bed ~ \`Voy\` is “I’m going.”
< There’s a folding chair, a bandaged foot, and more noise than anyone.
> \`Alguien tiene que gritar\`: someone has to do the yelling.`,
  }),
  skill({
    id: 'es.r.weather', title: 'The weather', facts: 'uyuni own',
    idea: 'Weather has verbs of its own. `Hace frío` and `hace viento` use `hacer`. `Hay niebla` uses `hay`. `Llueve` and `nieva` need nobody to do them. In a forecast the verbs are about later: `lloverá`, `saldrá el sol`, `seguirá`. So read a forecast by its times: `por la mañana`, `al mediodía`, `por la noche`.',
    hint: 'Split the forecast by its times of day. Then read one piece at a time.',
    example: `| Hoy hace calor, pero por la noche lloverá.
| Mañana habrá niebla temprano y saldrá el sol después de las once.
| El viento seguirá todo el fin de semana.
> \`Hace\` is now. \`Lloverá\`, \`habrá\` and \`saldrá\` are still to come.
> \`Saldrá el sol\`: here \`salir\` is “come out.”
> \`Seguirá\` is “will go on.” So it’s windy already, and the text never says so.`,
    make: drill(WEATHER, { ask: ['Which of these would you wear or carry?', 'Which of these are weather?'], in: pairs('paraguas, umbrella; abrigo, coat; bufanda, scarf; guantes, gloves; gorro, warm hat; botas, boots'), out: pairs('lluvia, rain; nieve, snow; viento, wind; niebla, fog; tormenta, storm; granizo, hail') }),
    items: `
@order day own
${CLIMA}
? Put tomorrow in order.
+ Fog along the coast
+ Sun, and 27 °C (about 81 °F)
+ Strong wind and rain
> \`Amanecerá\`, \`al mediodía\`, \`por la noche\`: at dawn, at noon, at night.
@predict balcony own
${CLIMA}
? You leave a chair and some plants on the balcony tomorrow night. What might happen?
= The wind knocks them over
- The sun dries them out ~ The sun is out at noon. At night it isn’t.
- Nothing, it’ll be calm ~ \`Viento fuerte\` is strong wind.
< In the morning there’s soil all over the floor.
> \`Guarde lo que tenga en el balcón\`: put away what you have out there.
@sure thursday own
${CLIMA}
? On Thursday it stops raining.
= false
> \`Seguirá lloviendo, aunque menos\`: it goes on, only less.
@all uyuni uyuni
${UYUNI}
? What does the text say about Uyuni?
= It’s made of salt
- It’s under water the whole year ~ It’s in the rainy season, and only part of it.
= It can look like a mirror
- It’s a cold lake with clouds in it ~ The clouds are a reflection.
= Nowhere in the world is there a bigger one
> \`La planicie de sal más grande del mundo\`: the largest salt flat in the world.
@choose walk uyuni
${UYUNI}
? Why do people seem to walk on clouds in the pictures?
= The sky shows in the water
- The place is so high up ~ That may be, but the text gives another reason.
- There’s fog close to the ground ~ Rain and wind come up in the text, and fog doesn’t.
- Somebody changed the photos ~ Nothing like that is in the text.
> \`Refleja el cielo como un espejo\`: it gives back the sky like a mirror.`,
  }),
  skill({
    id: 'es.r.work', title: 'School and work', facts: 'own',
    idea: 'Learn these words in families. `Enseñar` is to teach, and `enseñanza` is teaching. `Trabajo` is work, `trabajador` is a worker. Endings help too: `-dor` and `-dora` are often the one who does it. And watch the plain verbs. You `sacas` a good grade, you `entregas` homework, and you `faltas` when you aren’t there.',
    hint: 'What’s the word inside the word? Does `-dor` or `-dora` make it a person?',
    example: `| La entrenadora faltó el lunes, y nadie avisó.
| Los jugadores esperaron una hora.
| El director dice que la próxima vez mandará un mensaje.
> \`Entrenadora\` has \`entrenar\` in it, to train or coach. With \`-dora\` it’s the coach.
> \`Jugadores\` has \`jugar\`: the players.
> \`Faltó\` is “wasn’t there.” It doesn’t say that anyone did wrong.`,
    make: drill(WORK, { ask: ['Which of these are people?', 'Which of these would go in a backpack?'], in: pairs('maestra, teacher; jefa, boss; cliente, customer; alumno, student; entrenador, coach; directora, principal; vendedor, seller'), out: pairs('cuaderno, notebook; lápiz, pencil; libro, book; regla, ruler; calculadora, calculator; borrador, eraser') }),
    items: `
@all ask-for own
${EMPLEO}
? What does the shop ask for?
= Coming on time
- Having done it before ~ \`No hace falta experiencia\`: you don’t need any.
= Being cheerful
= Some strength in your arm
- Working on Mondays ~ It’s only on weekends.
> Hard ice cream takes some muscle. \`Puntualidad\` is being on time.
@predict apply own
${EMPLEO}
? You want the job. What do you do?
= Go to the shop with your name and number
- Call, and ask for the owner ~ \`No llames por teléfono\`: don’t phone.
- Wait for them to write to you ~ They don’t know about you yet.
< You hand a card to the person at the register, and come home with a cone.
> \`Trae tus datos a la caja\`: bring your information to the register.
@number hours own
${EMPLEO}
? How many hours would you work in one weekend?
= 12 hours
- 6 ~ That’s one day. \`Fines de semana\` is Saturday and Sunday.
- 18 ~ That adds the 12 and the 6. They’re the times it starts and ends.
> From 12 to 6 is six hours, on two days.
@choose nora own
${PROYECTO}
? What does Nora want from the teacher?
= Three more days for the bridge
- Help with gluing it ~ The team can fix it alone, at recess.
- A new table for the classroom ~ The table is only where it fell from.
- A better grade for the photos ~ The photos only show how it was.
> \`¿Lo entregamos ese día, en lugar del viernes?\` Monday in place of Friday.
@wrong bridge own
${PROYECTO}
? Which one is read wrong?
- It’s a bridge made of little sticks. ~ That’s right: \`puente de palitos\`.
- It broke at one end. ~ That’s right: \`se rompió una punta\`.
= The team hasn’t started on it.
- They took photos while it was still whole. ~ That’s right: \`de antes de la caída\`.
> \`Ya casi terminamos\` is “we’re almost done.” \`Casi\` carries it.
@sure fell own
${PROYECTO}
? Nora writes as if the team had thrown the bridge on the floor on purpose.
= false
> \`Se nos cayó\` is “we dropped it,” by accident. That’s how Spanish says that nobody meant to.`,
  }),
  skill({
    id: 'es.r.feelings', title: 'Feelings', facts: 'own',
    idea: 'Spanish has three ways to say how someone feels. You `tienes` some things: `miedo`, `vergüenza`, `celos`. You `estás` others: `triste`, `orgulloso`. And you `te pones` or `te quedas` a certain way when it changes: `me puse nervioso`. A good story often names no feeling at all. It shows you hands that shake.',
    hint: 'Is there a word for a feeling? If not, what do the hands, the face or the voice do?',
    example: `| Mi hermana tiene miedo a los perros.
| Ayer uno se le acercó. Ella se quedó quieta y no dijo nada.
| Cuando se fue, se puso a reír.
> \`Tiene miedo\` is “has fear,” or “is afraid.”
> \`Se quedó quieta\` names no feeling, and shows one.
> \`Se puso a reír\` is “started laughing.” It’s over.`,
    make: drill(HEART, { ask: ['Which of these do most people like to be?', 'Which of these would most people rather not be?'], in: pairs('feliz, happy; contento, glad; tranquilo, calm; animado, cheerful; agradecido, grateful'), out: pairs('triste, sad; enojado, angry; asustado, scared; celoso, jealous; aburrido, bored; preocupado, worried') }),
    items: `
@order stage own
${AUDICION}
? What happened? Put it in order.
+ The writer hears the name called
+ The first line is gone
+ The writer sees Grandpa in the back
+ The writer laughs
+ The writer sings
> \`Entonces\` and \`después\` hold it together: then, and after that.
@sure part own
${AUDICION}
? The writer got the part.
= false
> \`No me dieron el papel\`. In a play, \`papel\` is a part. On a desk it’s paper.
@all grandpa own
${AUDICION}
? What shows that the grandfather cares?
= Knowing the whole song
- Yelling out the first line ~ There’s no sound: \`movía los labios\`.
= Telling people about that day, even now
- Giving the writer the part ~ Somebody else decides that, and it didn’t happen.
> You learn the words of a song like that by hearing it over and over.
@wrong sorry own
${DISCULPA}
? Which thought about this message goes wrong?
- The writer laughed at Emi’s drawing. ~ That holds: \`me reí de tu dibujo\`.
- Other people were there. ~ That holds: \`delante de todos\`.
= The writer thinks that the drawing is bad.
- The writer wants to make up. ~ That holds: lunch, with chips.
> \`El dibujo me gustó, y me dio un poco de envidia\`: it was good, and that stung.
@choose why-laugh own
${DISCULPA}
? What does the writer say was behind it?
= Some envy, and a bad mood
- Emi had been mean first ~ Nothing like that is in the message.
- Everyone else was laughing too ~ The others were there. It doesn’t say that they laughed.
- The drawing was meant to be a joke ~ It was a good drawing, and the writer says so.
> \`Mal humor\` is a bad mood. \`Humor\` alone fools you: it’s mood here, not jokes.`,
  }),
  skill({
    id: 'es.r.tech', title: 'Phones and computers', facts: 'own',
    idea: 'Many of these words are everyday ones with a second job. A file goes up, `subir`, or down, `bajar`. A `red` is a net, and also a network. An `archivo` is a file, and a `cuenta` is an account. So if a word you know looks odd in a sentence about phones, try its other meaning.',
    hint: 'Do you know this word from somewhere else? What would it be on a phone?',
    example: `| Voy a subir el video, pero la red está muy lenta.
| Mejor lo guardo en una carpeta y lo subo desde la casa.
> \`Subir\` is “go up,” as with stairs. With a video it’s “upload.”
> \`La red\` is no fishing net here. It’s the network.
> \`Guardar\` is to put away. On a computer, that’s “save.”`,
    make: drill(TECH, { ask: ['Which of these could you hold in your hand?', 'Which of these are only on a screen or in your head?'], in: pairs('celular, cell phone; cargador, charger; audífonos, headphones; teclado, keyboard; cámara, camera; pila, battery'), out: pairs('contraseña, password; aplicación, app; enlace, link; búsqueda, search; actualización, update; correo electrónico, email') }),
    items: `
@all rules own
${WIFI}
? What do you need to get online here?
= A library card
- A password ~ \`No necesitas contraseña\`.
- A computer from the library ~ They have some, and your own phone works too.
- An hour to spare before you start ~ An hour is how long it lasts.
> You type the number on your card, and that’s it.
@predict hour own
${WIFI}
? Your hour is up. Three people are waiting. What now?
= You let someone else have a turn
- You sign in again right away ~ You can if nobody’s waiting: \`si no hay nadie esperando\`.
- You need a new card ~ The card works as before.
< You close your things, and the next one sits down.
> Look for the \`si\`. It holds the one thing that has to be true.
@sure music own
${WIFI}
? You can listen to something there, if you use headphones.
= true
> \`Usa audífonos\`: “use headphones.” Then nobody else hears it.
@wrong trap own
${ESTAFA}
? This came by email. Which line asks for something that a real bank never asks for by email?
- \`Hemos visto un acceso raro\` ~ It’s there to worry you. It tells you something, and asks for nothing.
= \`Escriba su contraseña en los próximos diez minutos\`
- \`Perderá todas sus fotos\` ~ That’s a threat, and it asks for nothing. A bank doesn’t even have your photos.
- \`Atentamente: el Banco\` ~ That’s odd, since a real one gives its name. But it asks for nothing.
> \`Contraseña\` is password, and no bank needs you to send it yours. Don’t press the link. Go to the bank’s own site.
@choose hurry own
${ESTAFA}
? What is \`en los próximos diez minutos\` there for?
= To make you act before you think
- To tell you when the bank closes ~ It’s about the account, not about the bank’s hours.
- To let you know how long the photos take to load ~ Nothing is loading.
- To give you time to call and ask ~ It never tells you to call anyone.
> “In the next ten minutes.” Whoever hurries you doesn’t want you to look twice.
@number one-hour own
${WIFI}
? You sign in at 3:20. It’s 3:55 now. How many minutes do you have left?
= 25 minutes
- 35 ~ That’s how long you’ve been on.
> \`La conexión dura una hora\`, so it ends at 4:20.`,
  }),
] }
