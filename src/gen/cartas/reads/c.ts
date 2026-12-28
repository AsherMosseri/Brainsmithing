// Four longer reads with wishes, doubts and what hasn't happened yet: the
// present subjunctive. Questions in Spanish, reasons in English.

export const WISHES = `
@ consejo|3|column|es.g.doubt|Pregúntale a Remedios|Eleven-minute voice messages
~ An advice column. People write in, and Remedios answers.
# La carta
Querida Remedios:
Mi mejor amiga me manda mensajes de voz de once minutos. No exagero. Todos empiezan con “te cuento rápido”. Habla mientras cocina, mientras camina y, una vez, habló mientras se lavaba los dientes.
Quiero que me escriba, pero no quiero que se enoje. ¿Qué hago?
^ Oídos Cansados
# La respuesta
Queridos Oídos:
Primero, una buena noticia. Nadie le cuenta once minutos a alguien que no le importa.
Ahora, el problema. No creo que tu amiga sepa cuánto {duran=last} sus mensajes. Para ella son un minuto. No le digas “hablas demasiado”. Dile lo que tú necesitas: “Escucho tus mensajes cuando llego a casa. Si es urgente, escríbeme”.
También te propongo un {experimento=experiment}. Mándale tú un mensaje de once minutos. Cuéntale todo: qué desayunaste, qué {soñaste=dreamed}, de qué color son tus {cortinas=curtains}.
Quizás entienda. O quizás conteste en dos segundos: “¡Por fin me cuentas algo!”.
Si pasa lo segundo, ya sabes cuál es su {queja=complaint}.
Y no le digas que me escribiste, a menos que quieras recibir un mensaje de veintidós.
^ Remedios
? ¿Qué quiere la persona que escribe la carta?
* Quiero que me escriba, pero no quiero que se enoje.
+ Recibir mensajes escritos sin perder a su amiga ~ Both halves are in one line: \`Quiero que me escriba\`, and \`no quiero que se enoje\`.
- Que su amiga le cuente menos cosas ~ It’s the voice messages that are the trouble. The wish is \`que me escriba\`, that she write, and not that she tell less.
- Que Remedios hable con su amiga ~ Nobody asks for that. The question is \`¿Qué hago?\`, “what do I do?”
? Según Remedios, ¿por qué manda la amiga mensajes tan largos?
* No creo que tu amiga sepa cuánto duran sus mensajes.
+ No se da cuenta de cuánto duran. ~ \`No creo que tu amiga sepa\`: she doesn’t know how long they are. \`Para ella son un minuto\`.
- No sabe escribir rápido. ~ Nothing says so. It’s about how long eleven minutes feel: \`Para ella son un minuto\`.
- Quiere que le contesten con mensajes largos. ~ The long answer is Remedios’s own \`experimento\`. The friend only talks.
? “Si pasa lo segundo, ya sabes cuál es su queja”. ¿Cuál es?
* “¡Por fin me cuentas algo!”
+ La otra persona nunca le cuenta nada. ~ \`Por fin\` is “at last.” She has been waiting to hear something back.
- El mensaje es demasiado largo. ~ She answers \`en dos segundos\` and is glad: \`¡Por fin me cuentas algo!\`
- Está cansada de mandar mensajes de voz. ~ \`Por fin\` is about what she gets, not about what she sends.
? ¿Cuándo es buena idea decirle que escribiste a la columna?
* a menos que quieras recibir un mensaje de veintidós
+ Solo si quieres otro mensaje, todavía más largo ~ \`A menos que\` is “unless”: don’t tell her, unless you want twenty-two minutes on it.
- Antes de hacer el experimento ~ The advice is \`no le digas que me escribiste\`. The experiment has nothing to do with it.
- Cuando ella conteste con un mensaje corto ~ Remedios gives one case only, after \`a menos que\`, and it’s a message \`de veintidós\`.

@ trompeta|3|notes|es.g.feelings|Notas en el elevador|A building, a trumpet, and one song
~ Notes in an elevator, one a day. Neighbors sign with their apartments.
# Lunes
Estimados vecinos:
Alguien toca la {trompeta=trumpet} a las seis de la mañana. Le pido a esa persona que toque más tarde.
^ 3B
# Martes
Estimado 3B:
La trompeta soy yo. Trabajo por las tardes y por las noches. ¿Prefiere que toque a la una de la mañana?
^ 5A
# Miércoles
Estimado 5A:
Prefiero que no toque.
^ 3B
# Jueves
Con permiso. A mí me gusta la trompeta. Lo que me molesta es que toque siempre la misma canción. ¿No sabe otra?
^ 2C
# Viernes
2C tiene razón. Además, siempre {se equivoca=gets it wrong} en el mismo lugar. Todas las mañanas la escucho con los ojos abiertos, esperando que la termine bien.
^ 4D
# Sábado
Estimado 5A:
Me alegra que alguien en este edificio haga música. Fui maestra de música treinta años, y no debí escribir lo del miércoles. Su problema es la respiración. Baje cuando quiera, y traiga la trompeta.
^ 3B
# Domingo
Vecinos:
Hoy, a las seis, la canción salió perfecta. Se oyeron {aplausos=applause} en cuatro pisos. ¡Gracias, maestra!
Es para la {boda=wedding} de mi hermana, el día 15. Están todos invitados, para que por fin la oigan con los zapatos puestos.
^ 5A
? ¿Qué le molesta a 2C?
* Lo que me molesta es que toque siempre la misma canción.
+ Oír una sola canción todos los días ~ \`Siempre la misma canción\`. The trumpet itself is fine: \`A mí me gusta\`.
- Oír música tan temprano ~ That’s 3B, on Monday, who writes \`que toque más tarde\`. 2C minds the song and not the hour.
- Oír errores en la canción ~ It’s 4D who brings those up: \`siempre se equivoca en el mismo lugar\`.
? “…esperando que la termine bien”. ¿Qué nos dice esto de 4D?
* esperando que la termine bien
+ Ya quiere que a 5A le salga bien la canción. ~ Awake, \`con los ojos abiertos\`, and by now hoping: \`que la termine bien\`, that it ends right this time.
- Duerme muy bien a esa hora. ~ 4D is \`con los ojos abiertos\`, wide awake.
- Quiere que 5A deje de tocar. ~ 4D is waiting for it to end \`bien\`, and that’s not the same as wanting it to stop.
? ¿Qué le ofrece 3B a 5A el sábado?
* Baje cuando quiera, y traiga la trompeta.
+ Ayuda para tocar mejor ~ She was a music teacher, says what’s off, \`la respiración\`, and asks 5A over with the trumpet.
- Permiso para tocar a cualquier hora ~ \`Cuando quiera\` goes with \`Baje\`: come down whenever you like. It isn’t about when to play.
- Dinero por la trompeta ~ \`Traiga la trompeta\` is so that she can hear it. Nobody’s buying.
? ¿Por qué tocaba 5A siempre lo mismo?
* Es para la boda de mi hermana, el día 15.
+ Se preparaba para un día especial. ~ The song was \`para la boda de mi hermana\`, and it had to be right by the 15th.
- No sabía otra canción. ~ That’s what 2C asks, \`¿No sabe otra?\` Sunday’s note has the real answer.
- Quería despertar a los vecinos. ~ It was the only time 5A had: \`Trabajo por las tardes y por las noches\`.

@ agua|3|notice|es.g.when-so-that|Mañana no hay agua|What to do before, during and after
~ A notice from a water company, put under every door on the street.
# Aviso: corte de agua
Mañana, jueves 14, de 9:00 a 17:00, en la calle Olmo.
Vamos a cambiar un {tubo=pipe} que tiene ochenta años. Mientras trabajemos, no va a haber agua en su casa. Siga estos pasos.
# Hoy
- Llene una {cubeta=bucket} para el baño y una {jarra=pitcher} para beber.
- {Riegue=water, give water to} sus plantas. No es justo que ellas paguen por el tubo.
- Hable con el vecino que nunca lee los avisos. Siempre hay uno.
# Mañana, durante el corte
- Deje cerradas todas las llaves. El año pasado, alguien dejó una abierta y se fue al trabajo. A las cinco volvió el agua. A las seis, el {sofá=couch} {flotaba=was floating}.
# Cuando vuelva el agua
- Es normal que salga café. Abra solo el agua fría, un par de minutos. Si no sale clara, espere una hora y pruebe otra vez.
- No la beba ni lave ropa blanca hasta que salga clara.
- Si mañana por la noche sigue café, llámenos.
# Preguntas
¿Es seguro que van a terminar a las cinco? Eso esperamos.
¿Puede pasar algo? Siempre puede pasar algo. Mejor llene dos cubetas.
^ Servicio de Aguas de Villa Robles
? “Siempre hay uno”. ¿Uno qué?
* Hable con el vecino que nunca lee los avisos. Siempre hay uno.
+ Un vecino que no se entera de nada ~ \`Uno\` is the neighbor from the sentence before, the one who \`nunca lee los avisos\`.
- Un tubo que hay que cambiar ~ That’s further up. \`Uno\` picks up the sentence before it, and that’s about a neighbor.
- Un aviso debajo de la puerta ~ \`Avisos\` is right beside it, but there are several of those. \`Uno\` is \`el vecino\`.
? ¿Qué son “las llaves” en este aviso?
* Deje cerradas todas las llaves.
+ Lo que se abre para que salga agua ~ One left \`abierta\`, and by six the couch was floating. \`Llave\` is a tap in much of Latin America.
- Lo que abre la puerta de la casa ~ That’s the other \`llave\`. Leaving a key open wouldn’t make a couch float.
- Las puertas y ventanas ~ They can be left open too, but no water comes in that way. The couch \`flotaba\`.
? Son las cinco y diez y el agua sale café. ¿Qué dice el aviso?
* Abra solo el agua fría, un par de minutos.
+ Que es normal, y que pruebe con agua fría ~ \`Es normal que salga café\`. Cold water only, a couple of minutes, and again after an hour.
- Que hay que llamar ahora mismo ~ Calling is for when it’s still brown \`mañana por la noche\`. At ten past five it’s early.
- Que se puede beber, pero no lavar ropa ~ Neither one: \`No la beba ni lave ropa blanca hasta que salga clara\`.
? ¿Qué quiere decir “Mejor llene dos cubetas”?
* Mejor llene dos cubetas.
+ El trabajo puede durar más de lo que dicen. ~ They \`esperan\` to be done by five, and then it’s two buckets and not one. That says how sure they are.
- Una cubeta es para usted y otra para el vecino. ~ The neighbor only needs telling. The second bucket comes after \`Siempre puede pasar algo\`.
- El agua de la primera cubeta no va a estar limpia. ~ The brown water comes afterward. The bucket is filled \`hoy\`, before any of it.

@ ernesto|3|story|es.g.when-so-that|Una semana con Ernesto|A note from an aunt, and who it’s about
~ A very short story.
Mi tía se fue de viaje y me dejó las llaves, comida y una nota:
% Gracias por quedarte con Ernesto. Es muy tranquilo, pero tiene sus {costumbres=habits}.
% Su {rincón=corner} está en la cocina. Sale a las diez. No le hables antes: todavía no está despierto.
% Le molesta que haya ropa en el piso. Si encuentra un {calcetín=sock}, se pone nervioso y da vueltas.
% No dejes que {se acerque=go near} a la {escalera=stairs}. En marzo se cayó y estuvo dos días sin moverse.
% Es posible que te siga. No te asustes: es curioso.
% Por la tarde se cansa y vuelve solo a su rincón. No lo despiertes hasta que haya descansado.
% Y no te rías de él. Hace lo que puede.
Leí la nota dos veces. Luego fui a buscarlo a la cocina. Esperaba encontrar un gato viejo, o a un tío que yo no conocía.
Ernesto era {redondo=round}, blanco y {plano=flat}. Tenía una luz verde.
A las diez en punto dijo, con voz de señora: “Empieza la {limpieza=cleaning}”.
Esa semana le quité tres calcetines de las {ruedas=wheels}. También puse una silla delante de la escalera.
El viernes llamó mi tía.
“¿Y tú?”, me preguntó. “¿No te aburres ahí, sin nadie?”.
“¿Cómo que sin nadie?”, le dije. “Baja la voz, que está descansando”.
? “Por la tarde se cansa”. ¿Qué le pasa en realidad?
* Por la tarde se cansa y vuelve solo a su rincón.
+ Se le acaba la batería. ~ Knowing what he is, a round thing with \`ruedas\` and \`una luz verde\`, \`se cansa\` is a low battery, and his corner is where he charges.
- Ya caminó mucho, porque es un gato viejo. ~ A cat is what the narrator expected: \`Esperaba encontrar un gato viejo\`. What was there was round, white and flat.
- Se enferma si trabaja todo el día. ~ He isn’t ill. \`Se cansa\` is how the aunt puts it, and \`las ruedas\` and the green light say what he is.
? ¿Por qué se pone nervioso Ernesto con un calcetín?
* le quité tres calcetines de las ruedas
+ Se le mete en las ruedas. ~ The narrator takes three socks out of \`las ruedas\`. That’s why he \`da vueltas\`, goes round and round.
- Le tiene miedo a la ropa. ~ The note makes it sound that way, \`se pone nervioso\`. The end of the story shows what happens: \`le quité tres calcetines de las ruedas\`.
- Le gusta el orden. ~ He does clean. But a sock doesn’t offend him, it gets into \`las ruedas\`.
? En la cocina, ¿qué descubrió la persona que cuenta la historia?
* Ernesto era redondo, blanco y plano. Tenía una luz verde.
+ Que Ernesto era una máquina de limpieza. ~ Round, white, flat, with a light, and at ten it says \`Empieza la limpieza\`.
- Que había una señora en la casa. ~ It’s Ernesto who speaks, \`con voz de señora\`. There’s nobody else.
- Que Ernesto ya no estaba. ~ He’s right there: \`Ernesto era redondo, blanco y plano\`. He just isn’t what anyone would expect.
? “Baja la voz, que está descansando”. ¿Qué cambió?
* “Baja la voz, que está descansando”.
+ Ahora habla de Ernesto igual que su tía. ~ The aunt wrote \`No lo despiertes\`, as if he were someone. By Friday the narrator says \`está descansando\`.
- Ernesto ya no funciona. ~ He’s only resting, \`está descansando\`, as he does every afternoon.
- Se enojó con su tía. ~ \`¿Cómo que sin nadie?\` is standing up for Ernesto, with a smile. Nobody’s angry.
`
