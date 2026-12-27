// "Say it" in Spanish: lines to say back, questions to answer and small goals.
// Latin American, Mexico and the United States first, as on the Spanish page:
// tú for a friend, usted for a stranger. Each stands under the latest lesson it
// takes. How a line is written is in kit.ts.

import { bankOf } from './kit.ts'

const BACK = `
@ es.g.present Hablo, comes, vive
[vivo] Vivo muy cerca. = I live really close by. # vowel: The o of ‹Vivo› is one sound from start to end. An English “o” slides toward “oo.”
[cenamos] Cenamos a las siete. = We eat dinner at seven. # s: The c of ‹Cenamos› is a plain s.
[hablas] Hablas muy rápido. = You talk really fast. # h: The h of ‹Hablas› is silent. The word starts with its a.
[comparto] Comparto cuarto con mi hermano. = I share a room with my brother. # puff: The p of ‹Comparto› comes with no puff of air.
@ es.g.stems Quiero, puedo, pido
[quiero] Quiero más arroz. = I want more rice. # roll: The rr of ‹arroz› is rolled: two or three quick taps of the tongue in a row.
[puedes] ¿Puedes hablar ahora? = Can you talk now? # glide: ‹Puedes› has two beats, “PWEH-des.” The u and the e share one.
[pelicula] La película empieza tarde. = The movie starts late. # beat: The weight is on the i of ‹película›: “peh-LEE-koo-lah.”
@ es.g.yo Hago, salgo, conozco
[salgo] Hoy salgo temprano. = I get out early today. # tap: The r of ‹temprano› is one quick tap of the tongue, like the t in “water.”
[cargador] Siempre traigo mi cargador. = I always bring my charger. # soft: The d in the middle of ‹cargador› is soft, close to the th of “this.”
@ es.g.ser Ser: what something is
[hora] No sé qué hora es. = I don’t know what time it is. # mute: The u of ‹qué› is silent: “keh.”
[quien] ¿Quién es ella? = Who is she? # glide: ‹Quién› is a single beat, “KYEN.”
[examen] El examen es mañana. = The test is tomorrow. # ny: The ñ of ‹mañana› is one sound, close to the “ni” of “onion.”
@ es.g.estar Estar: where, and how right now
[parada] Estoy en la parada. = I’m at the bus stop. # soft: The d of ‹parada› is soft, close to the th of “this.”
[cena] La cena está lista. = Dinner’s ready. # beat: The weight is at the end of ‹está›: “es-TAH.”
@ es.g.ser-estar One or the other
[enojado] El maestro está enojado. = The teacher is mad. # j: The j of ‹enojado› is an h from farther back in the mouth.
@ es.g.hay Hay: there is, there are
[asiento] ¿Hay un asiento libre? = Is there a free seat? # h: The h is silent, so ‹Hay› sounds like “eye.”
[senal] Aquí no hay señal. = There’s no signal here. # ny: The ñ of ‹señal› is one sound, close to the “ni” of “onion.”
@ es.g.gender El problema, la mano
[borrosa] La foto está borrosa. = The picture is blurry. # roll: The rr of ‹borrosa› is rolled: a few quick taps in a row.
@ es.g.agreement Words that match, and where they go
[zapatos] Busco unos zapatos negros. = I’m looking for some black shoes. # s: The z of ‹zapatos› is a plain s. It never buzzes.
[cuchara] Necesito otra cuchara. = I need another spoon. # tap: The r of ‹cuchara› is one quick tap of the tongue, like the t in “water.”
@ es.g.article The “the” that English leaves out
[practica] Los lunes tengo práctica. = I have practice on Mondays. # beat: The weight is at the front of ‹práctica›: “PRAHK-tee-kah.”
@ es.g.gustar Me gusta, me gustan
[lluvia] Me gusta mucho la lluvia. = I really like the rain. # y: The ll of ‹lluvia› is like the y of “yes.”
[juegos] A mi hermana le gustan los juegos de mesa. = My sister likes board games. # j: The j of ‹juegos› is an h from farther back in the mouth.
@ es.g.like-gustar Me duele, me falta, me encanta
[jugador] Nos falta un jugador. = We’re one player short. # j: The j of ‹jugador› is an h from farther back in the mouth.
@ es.g.going-to Voy a salir
[platos] Voy a lavar los platos. = I’m going to wash the dishes. # puff: The p of ‹platos› comes with no puff of air.
[llover] Creo que va a llover. = I think it’s going to rain. # link: The two a’s of ‹va a› run together into one.
@ es.g.have-to Tengo que, hay que, debo
[telefono] Tengo que cargar el teléfono. = I have to charge my phone. # beat: The weight is on the second beat of ‹teléfono›: “teh-LEH-foh-noh.”
[cocina] Hay que limpiar la cocina. = The kitchen has to be cleaned. # s: The second c of ‹cocina› is a plain s: “koh-SEE-nah.”
@ es.g.just Acabo de, vuelvo a, dejo de
[lentes] Sigo buscando mis lentes. = I’m still looking for my glasses. # soft: The g of ‹Sigo› is soft. The back of the tongue gets close and never quite shuts.
@ es.g.doing Estoy comiendo
[juntos] Estamos haciendo la tarea juntos. = We’re doing the homework together. # h: The h of ‹haciendo› is silent. The word starts with its a.
@ es.g.time-span Llevo dos años estudiando
[guitarra] Toco la guitarra desde hace un año. = I’ve been playing guitar for a year. # roll: The rr of ‹guitarra› is rolled: a few quick taps in a row.
@ es.g.direct Lo, la, los, las
[audifonos] ¿Mis audífonos? No los encuentro. = My earbuds? I can’t find them. # beat: The weight is on the i of ‹audífonos›: “ow-DEE-foh-nos.”
@ es.g.personal-a Veo a mi amigo
[papa] Espero a mi papá en la puerta. = I’m waiting for my dad at the door. # puff: Neither p of ‹papá› comes with a puff of air.
@ es.g.indirect Me, te, le, nos, les
[direccion] Ahora te mando la dirección. = I’ll send you the address now. # beat: The weight is at the end of ‹dirección›: “dee-rek-SYON.”
@ es.g.double Te lo doy, se lo doy
[calculadora] ¿La calculadora? Te la presto. = The calculator? I’ll lend it to you. # soft: The d of ‹calculadora› is soft, close to the th of “this.”
@ es.g.pronoun-place Lo quiero ver, quiero verlo
[devolverlo] Tengo que devolverlo mañana. = I have to take it back tomorrow. # beat: ‹devolverlo› is “deh-bol-BEHR-loh.” The ‹lo› on the end takes no weight.
@ es.g.routine Me levanto, te vistes
[despierto] Me despierto muy temprano entre semana. = I wake up really early on weekdays. # glide: ‹despierto› has three beats, “des-PYEHR-toh.” The i and the e share one.
@ es.g.change-verbs Me voy, me quedo, me puse
[quedo] Hoy me quedo en casa. = I’m staying home today. # soft: The d of ‹quedo› is soft, close to the th of “this.”
@ es.g.preterite Hablé, comiste, vivió
[gano] ¿Quién ganó el partido? = Who won the game? # beat: The weight is at the end of ‹ganó›: “gah-NOH.” At the front it would be ‹gano›, I win.
[mochila] Dejé la mochila en el carro. = I left my backpack in the car. # roll: The rr of ‹carro› is rolled: a few quick taps in a row.
@ es.g.preterite-spelling Busqué, llegué, empecé
[llegue] Llegué tarde a la práctica. = I got to practice late. # mute: The u of ‹Llegué› is silent. It’s only there to keep the g hard.
@ es.g.preterite-stems Pidió, durmió, leyó
[helado] Se me cayó el helado. = I dropped my ice cream. # h: The h of ‹helado› is silent, so the l before it slides on: “eh-leh-LAH-doh.”
[sofa] Mi perro durmió en el sofá. = My dog slept on the couch. # roll: The rr of ‹perro› is rolled. One quick tap would make it ‹pero›, but.
@ es.g.preterite-strong Tuve, hice, dije
[dormir] Anoche no pude dormir. = I couldn’t sleep last night. # soft: The d in the middle of ‹pude› is soft, close to the th of “this.”
@ es.g.fui Fui, di, vi
[pizza] Fuimos a comer pizza después del partido. = We went for pizza after the game. # glide: ‹Fuimos› has two beats, “FWEE-mos.” The u and the i share one.
@ es.g.imperfect Hablaba, comía, era
[cancha] Antes jugábamos en esa cancha. = We used to play on that court. # beat: The weight is on the second beat of ‹jugábamos›: “hoo-GAH-bah-mos.”
@ es.g.two-pasts Dormía cuando sonó
[cine] Estaba lloviendo cuando salimos del cine. = It was raining when we got out of the movies. # y: The ll of ‹lloviendo› is like the y of “yes.”
@ es.g.ago Hace dos años
[mudamos] Nos mudamos hace tres años. = We moved three years ago. # ny: The ñ of ‹años› is one sound, close to the “ni” of “onion.”
@ es.g.por-para Por or para
[regalo] Este regalo es para tu cumpleaños. = This present is for your birthday. # roll: An r at the start of a word is rolled too, as in ‹regalo›.
@ es.g.compare Más que, tan como
[segunda] La segunda parte es más difícil que la primera. = The second part is harder than the first. # beat: The weight is in the middle of ‹difícil›: “dee-FEE-seel.”
@ es.g.know Saber or conocer
[bicicleta] Mi hermanito ya sabe andar en bicicleta. = My little brother can ride a bike now. # soft: The b of ‹sabe› is soft. Your lips get close and never quite shut.
@ es.g.ask Pedir, preguntar, llevar, traer
[queso] Siempre pedimos una pizza con extra queso. = We always order a pizza with extra cheese. # mute: The u of ‹queso› is silent: “KEH-soh.”
@ es.g.negatives No veo nada
[nadie] Nadie me avisó del cambio. = Nobody told me about the change. # glide: ‹Nadie› has two beats, not three: “NAH-dyeh.”
@ es.g.command-tu Espera, come, ven
[volumen] Baja el volumen, por favor. = Turn it down, please. # b: The v of ‹volumen› is said with both lips, like a b. No teeth.
@ es.g.command-not No corras, no hagas eso
[cierres] No cierres la puerta, todavía falta Ana. = Don’t close the door. Ana’s not here yet. # beat: The weight is on the i of ‹todavía›, in a beat of its own: “toh-dah-BEE-ah.”
@ es.g.command-usted Pase, espere, siéntense
[pase] Pase usted primero, por favor. = After you, please. # tap: The r of ‹primero› is one quick tap both times, like the t in “water.”
@ es.g.command-pronouns Dímelo, no me lo digas
[mandamelo] Mándamelo por correo, por favor. = Email it to me, please. # beat: The weight stays at the front of ‹Mándamelo›: “MAHN-dah-meh-loh.”
@ es.g.have-done He comido, ya he visto
[nieve] Nunca he visto nevar. = I’ve never seen it snow. # h: The h of ‹he› is silent. It’s only the e.
@ es.g.future Iré, tendrás, será
[proximo] El próximo año tendré mi propio cuarto. = Next year I’ll have my own room. # glide: ‹propio› has two beats, “PROH-pyoh.” The i and the o share one.
@ es.g.would Me gustaría, podrías
[encantaria] Me encantaría ir con ustedes. = I’d love to go with you all. # beat: The weight is on the i of ‹encantaría›: “en-kahn-tah-REE-ah.”
@ es.g.want-you-to Quiero que vengas
[llame] Mi mamá quiere que la llame al llegar. = My mom wants me to call her when I get there. # y: The ll of ‹llame› is like the y of “yes.”
@ es.g.doubt No creo que sea
[entrenador] No creo que el entrenador venga hoy. = I don’t think the coach is coming today. # soft: The d of ‹entrenador› is soft, close to the th of “this.”
@ es.g.feelings Me alegra que estés aquí
[concierto] Ojalá que no cancelen el concierto. = I hope they don’t cancel the concert. # beat: The weight is at the end of ‹Ojalá›: “oh-hah-LAH.”
@ es.g.when-so-that Cuando llegues, para que sepas
[termine] Avísame cuando termine la película. = Tell me when the movie’s over. # b: The v of ‹Avísame› is said with both lips, like a b. No teeth.
@ es.g.connectors Así que, aunque, sin embargo
[tele] Como llovía mucho, vimos el partido en la tele. = Since it was raining hard, we watched the game on TV. # vowel: Both e’s of ‹tele› are the same. The last one doesn’t fade to “uh.”
`

const ANSWER = `
@ es.g.present Hablo, comes, vive
[lonche] ¿Qué comes en la escuela? = What do you eat at school?
a Casi siempre como un sándwich. = I almost always have a sandwich. # vowel: Both o’s of ‹como› are one sound from start to end. An English “o” slides toward “oo.”
a Llevo comida de casa. = I bring food from home.
a A veces compro pizza. = Sometimes I buy pizza.
@ es.g.stems Quiero, puedo, pido
[clase] ¿A qué hora empieza la clase? = What time does class start?
a Empieza a las ocho en punto. = It starts at eight on the dot. # glide: ‹Empieza› has three beats, “em-PYEH-sah.” The i and the e share one.
a A las ocho y cuarto. = At eight fifteen.
a Creo que empieza a las nueve. = I think it starts at nine.
[prefieres] ¿Qué prefieres, el mar o la montaña? = Which do you like better, the ocean or the mountains?
a Prefiero el mar. = I like the ocean better.
a La montaña, porque hace menos calor. = The mountains, because it’s not as hot. # ny: The ñ of ‹montaña› is one sound, close to the “ni” of “onion.”
a Los dos. Depende del día. = Both. It depends on the day.
@ es.g.estar Estar: where, and how right now
[donde] ¿Dónde estás? = Where are you?
a Estoy en la biblioteca con Ana. = I’m at the library with Ana. # beat: The weight is on the e of ‹biblioteca›: “bee-blyoh-TEH-kah.”
a Ya estoy afuera. = I’m outside now.
a Voy en camino. Cinco minutos. = On my way. Five minutes.
@ es.g.hay Hay: there is, there are
[ingles] ¿Cómo es la clase de inglés? = What’s English class like?
a Es interesante, pero hay mucha tarea. = It’s interesting, but there’s a lot of homework. # tap: The r of ‹tarea› is one quick tap of the tongue, like the t in “water.”
a Es fácil este año. = It’s easy this year.
a Depende del libro. = It depends on the book.
[cenar] ¿Qué hay de cenar? = What’s for dinner?
a Hay arroz con pollo. = There’s chicken and rice. # y: The ll of ‹pollo› is like the y of “yes.”
a Sopa y pan. = Soup and bread.
a No sé. Creo que hay sobras. = I don’t know. Leftovers, I think.
@ es.g.agreement Words that match, and where they go
[hermanos] ¿Tienes hermanos? = Do you have any brothers or sisters?
a Sí, tengo una hermana. = Yes, I have a sister. # h: The h of ‹hermana› is silent. The word starts with its e.
a No, solo somos mis papás y yo. = No, it’s just my parents and me.
a Sí, dos hermanos y muchos primos. = Yes, two brothers and lots of cousins.
@ es.g.article The “the” that English leaves out
[sabados] ¿Qué haces los sábados? = What do you do on Saturdays?
a Casi siempre duermo hasta tarde. = I almost always sleep in.
a Juego videojuegos con mi primo. = I play video games with my cousin. # j: The j of ‹Juego› is an h from farther back in the mouth.
a Hago la tarea y salgo con mis amigos. = I do my homework and go out with my friends.
@ es.g.gustar Me gusta, me gustan
[musica] ¿Qué tipo de música te gusta? = What kind of music do you like?
a De todo un poco. = A little of everything.
a Me gusta el pop. = I like pop.
a Me gustan las canciones tranquilas. = I like quiet songs. # mute: The u of ‹tranquilas› is silent: “trahn-KEE-lahs.”
[materia] ¿Cuál es tu materia favorita? = What’s your favorite subject?
a Ciencias, porque hacemos experimentos. = Science, because we do experiments.
a Me gusta mucho la historia. = I like history a lot. # h: The h of ‹historia› is silent. The word starts with its i.
a La verdad, la hora del almuerzo. = Honestly, lunch.
@ es.g.like-gustar Me duele, me falta, me encanta
[cancion] ¿Qué te parece esta canción? = What do you think of this song?
a ¡Me encanta! = I love it!
a No está mal. = It’s not bad.
a Me parece un poco lenta. = It seems a little slow to me. # s: The c of ‹parece› is a plain s.
@ es.g.going-to Voy a salir
[finde] ¿Qué vas a hacer el fin de semana? = What are you going to do this weekend?
a Voy a ver una película con mi familia. = I’m going to watch a movie with my family. # glide: ‹familia› has three beats, not four: “fah-MEE-lyah.”
a Voy a descansar un poco. = I’m going to rest a little.
a Nada especial. ¿Y tú? = Nothing special. How about you?
@ es.g.have-to Tengo que, hay que, debo
[salir] ¿Puedes salir hoy? = Can you come out today?
a Hoy no puedo, tengo que estudiar. = I can’t today. I have to study.
a Sí, pero tengo que volver antes de las ocho. = Yes, but I have to be back before eight.
a Tengo que pedir permiso primero. = I have to ask permission first. # tap: The r of ‹primero› is one quick tap both times, like the t in “water.”
@ es.g.just Acabo de, vuelvo a, dejo de
[hambre] ¿Tienes hambre? = Are you hungry?
a Sí, mucha. = Yes, very.
a No, gracias, acabo de comer. = No, thanks. I just ate.
a Un poco. ¿Qué hay? = A little. What is there? # h: The h is silent, so ‹hay› sounds like “eye.”
@ es.g.doing Estoy comiendo
[haciendo] ¿Qué estás haciendo ahorita? = What are you doing right now?
a Estoy viendo videos. = I’m watching videos. # b: The v of ‹videos› is said with both lips, like a b. No teeth.
a Nada, aquí en mi cuarto. = Nothing, just in my room.
a Estoy terminando un proyecto. = I’m finishing a project.
@ es.g.time-span Llevo dos años estudiando
[espanol] ¿Cuánto tiempo llevas estudiando español? = How long have you been studying Spanish?
a Llevo varios años. = Several years. # y: The ll of ‹Llevo› is like the y of “yes.”
a Unos tres años, en la escuela. = About three years, at school.
a Desde la primaria, poco a poco. = Since elementary school, little by little.
@ es.g.indirect Me, te, le, nos, les
[lapiz] ¿Me prestas un lápiz? = Can you lend me a pencil?
a Claro, aquí tienes. = Sure, here you go. # tap: The r of ‹Claro› is one quick tap of the tongue, like the t in “water.”
a Sí, te presto este. = Yes, I’ll lend you this one.
a Perdón, solo tengo uno. = Sorry, I only have one.
@ es.g.routine Me levanto, te vistes
[levantas] ¿A qué hora te levantas? = What time do you get up?
a Me levanto a las seis y media. = I get up at six thirty.
a Entre semana, a las siete. = On weekdays, at seven.
a Muy temprano, y no me gusta. = Really early, and I don’t like it. # tap: The r of ‹temprano› is one quick tap of the tongue, like the t in “water.”
@ es.g.preterite Hablé, comiste, vivió
[comiste] ¿Ya comiste? = Have you eaten yet?
a Sí, ya comí. = Yes, I already ate. # beat: The weight is at the end of ‹comí›: “koh-MEE.”
a Todavía no. = Not yet.
a Sí, comí en casa de un amigo. = Yes, I ate at a friend’s house.
@ es.g.preterite-strong Tuve, hice, dije
[ayer] ¿Qué hiciste ayer? = What did you do yesterday?
a Estuve en casa todo el día. = I was home all day.
a Tuve práctica y luego cené con mi familia. = I had practice, and then dinner with my family.
a Hice la tarea y terminé temprano. = I did my homework and finished early. # h: The h of ‹Hice› is silent. The word starts with its i.
@ es.g.fui Fui, di, vi
[como-te-fue] ¿Cómo te fue en el examen? = How did the test go?
a Me fue bien, gracias. = It went well, thanks. # glide: ‹fue› is a single beat, “FWEH.”
a Más o menos. La última parte fue difícil. = So-so. The last part was hard.
a Bien, pero fue muy largo. = Fine, but it was really long.
[adonde] ¿Adónde fuiste el fin de semana? = Where did you go this weekend?
a Fui al parque con mis primos. = I went to the park with my cousins.
a Fuimos a la playa un rato. = We went to the beach for a while. # y: The y of ‹playa› is like the y of “yes.”
a Me quedé en casa con mi hermano. = I stayed home with my brother.
@ es.g.two-pasts Dormía cuando sonó
[tarde] ¿Por qué llegaste tarde? = Why were you late?
a Perdón, había mucho tráfico. = Sorry, there was a lot of traffic. # beat: The weight is on the i of ‹había›, in a beat of its own: “ah-BEE-ah.”
a El autobús no llegó a tiempo. = The bus didn’t come on time.
a Estaba hablando con la maestra. = I was talking with the teacher.
@ es.g.por-para Por or para
[proyecto] ¿Para cuándo es el proyecto? = When is the project due?
a Es para el viernes. = It’s due Friday. # glide: ‹viernes› has two beats, “BYEHR-nes.” The i and the e share one.
a Para la próxima semana. = Next week.
a No sé, hay que preguntar. = I don’t know. We’ll have to ask.
@ es.g.compare Más que, tan como
[dificil] ¿Qué es más difícil para ti, hablar o escuchar? = Which is harder for you, speaking or listening?
a Hablar es más difícil. = Speaking is harder.
a Escuchar, porque la gente habla rápido. = Listening, because people talk fast. # roll: An r at the start of a word is rolled, as in ‹rápido›.
a Más o menos igual. = About the same.
@ es.g.know Saber or conocer
[lugar] ¿Conoces un buen lugar para comer? = Do you know a good place to eat?
a Sí, hay uno muy bueno cerca del parque. = Yes, there’s a really good one near the park.
a Conozco una taquería muy buena. = I know a taco place that’s really good. # s: The z of ‹Conozco› is a plain s: “koh-NOS-koh.”
a No conozco bien esta zona. = I don’t know this area very well.
@ es.g.have-done He comido, ya he visto
[mexico] ¿Has ido a México? = Have you ever been to Mexico?
a Sí, he ido dos veces. = Yes, I’ve been twice. # soft: The d of ‹ido› is soft, close to the th of “this.”
a Todavía no, pero algún día. = Not yet, but someday.
a No, pero mi tía vive allá. = No, but my aunt lives there.
@ es.g.would Me gustaría, podrías
[viajar] ¿Adónde te gustaría viajar? = Where would you like to travel?
a Me gustaría ir a Perú. = I’d like to go to Peru. # beat: The weight is at the end of ‹Perú›: “peh-ROO.”
a Iría a Argentina a ver las montañas. = I’d go to Argentina to see the mountains.
a A un lugar con nieve. = Somewhere with snow.
@ es.g.disagree Agreeing, and politely not
[acuerdo] ¿Estás de acuerdo? = Do you agree?
a Sí, tienes razón. = Yes, you’re right. # roll: An r at the start of a word is rolled, as in ‹razón›.
a La verdad, no estoy muy de acuerdo. = Honestly, I don’t really agree.
a Depende. ¿Por qué lo dices? = It depends. Why do you say that?
@ es.g.telling Telling what happened
[paso] ¿Sabes qué me pasó hoy? = Do you know what happened to me today?
a No, cuéntame. = No, tell me. # beat: The weight stays at the front of ‹cuéntame›: “KWEN-tah-meh.”
a ¿Qué te pasó? = What happened?
a A ver, dime. = Let’s hear it.
`

const GOAL = `
@ es.g.preterite Hablé, comiste, vivió
[mochila] A lost backpack | You’re at the school office. You had your backpack yesterday, and now you don’t.
> Buenos días. ¿En qué te puedo ayudar? = Good morning. How can I help you?
? Say hello, and that you lost your backpack yesterday. | perdí… | mi mochila | ayer
a Buenos días. Ayer perdí mi mochila. = Good morning. I lost my backpack yesterday. # beat: The weight is at the end of ‹perdí›: “pehr-DEE.”
> ¿Cómo es? = What does it look like?
? Say what color it is, and one thing that’s in it. | es azul | adentro hay… | un cuaderno
a Es azul, y adentro hay un cuaderno rojo. = It’s blue, and there’s a red notebook in it. # roll: An r at the start of a word is rolled, as in ‹rojo›.
> A ver… ¿Es esta? = Let’s see… Is it this one?
? It is! Say so, and thank them. | sí, es esa | muchísimas gracias
a ¡Sí, es esa! Muchísimas gracias. = Yes, that’s it! Thank you so much. # beat: The weight is on the second beat of ‹Muchísimas›: “moo-CHEE-see-mahs.”
@ es.g.por-para Por or para
[falte] The day you missed | You were out sick yesterday. You run into a friend from class.
> Hola. Ayer no viniste a clase, ¿verdad? = Hi. You weren’t in class yesterday, right?
? Say you had the flu, and ask what the homework is. | tuve gripa | ¿cuál es la tarea?
a No, tuve gripa. ¿Cuál es la tarea? = No, I had the flu. What’s the homework? # tap: The r of ‹tarea› is one quick tap, like the t in “water.” Mexico’s word for the flu is ‹gripa›.
> Hay que leer el capítulo tres. = We have to read chapter three.
? Ask when it’s due. | ¿para cuándo…?
a ¿Para cuándo es? = When’s it due? # puff: The P of ‹Para› comes with no puff of air.
> Para mañana. ¿Te mando mis apuntes? = Tomorrow. Do you want me to send you my notes?
? Say yes, and thank them. | sí, por favor | me ayudas mucho
a Sí, por favor. Con eso me ayudas mucho. = Yes, please. That helps me a lot. # soft: The d of ‹ayudas› is soft, close to the th of “this.”
[boleto] A bus ticket | You’re at the ticket window of a bus station.
> Buenas tardes. ¿Adónde viaja? = Good afternoon. Where are you going?
? Ask for one ticket to Puebla, for tomorrow. | un boleto a… | para mañana
a Un boleto a Puebla para mañana, por favor. = One ticket to Puebla for tomorrow, please. # glide: ‹Puebla› has two beats, “PWEH-blah.” The u and the e share one.
> Hay uno a las nueve y otro a las once. = There’s one at nine and another at eleven.
? Take the one at nine, and ask how much it is. | el de las nueve | ¿cuánto cuesta?
a El de las nueve. ¿Cuánto cuesta? = The one at nine. How much is it? # vowel: Both e’s of ‹nueve› are the same. The last one doesn’t fade to “uh.”
> Doscientos pesos. ¿Ventana o pasillo? = Two hundred pesos. Window or aisle?
? Pick a seat. | ventana | pasillo
a Ventana, por favor. = Window, please. # b: The V of ‹Ventana› is said with both lips, like a b. No teeth.
@ es.g.compare Más que, tan como
[plan] A plan for Saturday | A friend calls you about a movie.
> ¿Vamos al cine el sábado? = Do you want to go to the movies on Saturday?
? Say yes, and ask what time. | sí, claro | ¿a qué hora?
a ¡Sí, claro! ¿A qué hora? = Yes, sure! What time? # h: The h of ‹hora› is silent, so “qué hora” runs on: “keh-OH-rah.”
> ¿Te parece a las cinco? = Does five work for you?
? Five is too early. Offer six thirty. | no puedo | ¿mejor a las…? | seis y media
a A las cinco no puedo. ¿Mejor a las seis y media? = I can’t at five. How about six thirty? # j: The j of ‹Mejor› is an h from farther back in the mouth.
> Perfecto. ¿Dónde nos vemos? = Perfect. Where should we meet?
? Pick a place to meet. | nos vemos en… | la entrada
a Nos vemos en la entrada del cine. = I’ll meet you at the entrance to the movie theater. # soft: The d of ‹entrada› is soft, close to the th of “this.”
[talla] A bigger one | You’re in a clothing store, looking for a jacket.
> Buenas tardes. ¿Qué busca? = Good afternoon. What are you looking for?
? Ask for a jacket in a medium. | busco… | una chamarra | talla mediana
a Busco una chamarra en talla mediana. = I’m looking for a jacket in a medium. # roll: The rr of ‹chamarra› is rolled: a few quick taps in a row.
> Aquí hay una. ¿Quiere probársela? = Here’s one. Would you like to try it on?
? Say yes, and ask where the fitting rooms are. | sí | ¿dónde están…? | los probadores
a Sí. ¿Dónde están los probadores? = Yes. Where are the fitting rooms? # soft: The b and the d of ‹probadores› are both soft. Nothing quite shuts.
> Al fondo, a la derecha. = In the back, on the right.
> ¿Qué tal le quedó? = How did it fit?
? You’ve tried it on, and it’s too small. Ask for a bigger one. | me queda chica | ¿tiene una más grande?
a Me queda chica. ¿Tiene una más grande? = It’s too small on me. Do you have a bigger one? # mute: The u of ‹queda› is silent: “KEH-dah.”
@ es.g.ordering Ordering food
[tacos] Two tacos to go | You’re at a taco stand.
> Buenas noches. ¿Qué le doy? = Good evening. What can I get you?
? Ask for two chicken tacos to go. | ¿me da…? | dos tacos de pollo | para llevar
a ¿Me da dos tacos de pollo para llevar, por favor? = Could I get two chicken tacos to go, please? # puff: The t of ‹tacos› comes with no puff of air, and your tongue is on your teeth.
> ¿Con todo? = With everything?
? Say you want everything but onion. | con todo | sin cebolla
a Con todo, pero sin cebolla. = With everything but onion. # s: The c of ‹cebolla› is a plain s.
> Muy bien. ¿Algo más? = All right. Anything else?
? Say that’s all, and ask how much it is. | nada más | ¿cuánto es?
a Nada más, gracias. ¿Cuánto es? = That’s all, thanks. How much is it? # soft: The d of ‹Nada› is soft, close to the th of “this.”
[equivocado] The wrong order | You asked for a quesadilla.
> Aquí tiene su sopa. = Here’s your soup.
? Say politely that you ordered a quesadilla. | disculpe | yo pedí…
a Disculpe, yo pedí una quesadilla. = Excuse me, I ordered a quesadilla. # beat: The weight is at the end of ‹pedí›: “peh-DEE.”
> ¡Ay, perdón! Ahora se la traigo. = Oh, sorry! I’ll bring it right out.
? Say it’s fine, and thank them. | no se preocupe | gracias
a No se preocupe. Muchas gracias. = Don’t worry about it. Thank you. # glide: ‹gracias› has two beats, “GRAH-syahs.” The i and the a share one.
@ es.g.directions Getting around
[parada] Find the bus stop | You’re in a city you don’t know. You stop someone on the street.
? Ask where the bus stop is. | disculpe | ¿dónde queda…? | la parada del autobús
a Disculpe, ¿dónde queda la parada del autobús? = Excuse me, where’s the bus stop? # beat: The weight is at the end of ‹autobús›: “ow-toh-BOOS.”
> Siga derecho dos cuadras. Está a la izquierda. = Go straight for two blocks. It’s on the left.
? Say it back, to be sure. | dos cuadras | a la izquierda | ¿verdad?
a Dos cuadras derecho y está a la izquierda, ¿verdad? = Two blocks straight ahead and it’s on the left. Is that right? # s: The z of ‹izquierda› is a plain s: “ees-KYEHR-dah.”
> Exacto, enfrente de la farmacia. = Exactly, across from the drugstore.
? Thank them. | muchas gracias | muy amable
a Muchas gracias, muy amable. = Thank you, that’s very kind. # soft: The b of ‹amable› is soft. Your lips get close and never quite shut.
@ es.g.repeat When you didn’t catch it
[rapido] Too fast | You’re paying at a store, and the cashier asks you something.
> ¿Va a llevar bolsa o trae la suya? = Do you want a bag, or did you bring your own?
? Say you didn’t catch it, and ask them to say it more slowly. | perdón | no entendí | más despacio
a Perdón, no entendí. ¿Puede repetirlo más despacio? = Sorry, I didn’t catch that. Could you say it again more slowly? # beat: The weight is at the end of ‹entendí›: “en-ten-DEE.”
> Claro. ¿Quiere una bolsa? Cuesta diez pesos. = Sure. Do you want a bag? It’s ten pesos.
? Say no, thanks. | no, gracias | así está bien
a No, gracias. Así está bien. = No, thanks. It’s fine like this. # beat: The weight is at the end of ‹Así›: “ah-SEE.”
@ es.g.disagree Agreeing, and politely not
[fiesta] No, and still kind | A friend is having a party on a day you can’t go.
> Oye, ¿vienes a mi fiesta el viernes? = Hey, are you coming to my party on Friday?
? Thank them, say you can’t, and why. | gracias por invitarme | no puedo | tengo…
a Gracias por invitarme, pero el viernes no puedo. Tengo un partido. = Thanks for inviting me, but I can’t on Friday. I have a game. # soft: The d of ‹partido› is soft, close to the th of “this.”
> ¡Qué lástima! ¿Y si nos vemos el sábado? = Too bad! What if we get together on Saturday?
? Saturday works. Say so, and ask what you’ll do. | el sábado sí puedo | ¿qué hacemos?
a El sábado sí puedo. ¿Qué hacemos? = I can on Saturday. What should we do? # beat: The weight is at the front of ‹sábado›: “SAH-bah-doh.”
`
export const DILO = bankOf('es', { back: BACK, answer: ANSWER, goal: GOAL })
