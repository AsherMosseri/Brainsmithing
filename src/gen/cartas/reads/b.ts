// Six longer reads in the past. From here on the questions are in Spanish, and
// the reasons stay in English.

export const PAST = `
@ piano|2|news|es.g.two-pasts|El piano de medianoche|Music from a locked school
~ From a town’s newspaper. The town is made up.
# Alguien tocaba el piano por las noches
Villa Robles, 12 de mayo. Durante tres semanas, los alumnos de la escuela El Roble contaron la misma historia: por las noches sonaba el piano del salón de música.
La escuela estaba cerrada y las luces estaban apagadas. “Primero pensé que era una {broma=joke, prank}”, dijo la directora, Carmen Solís. “Después empecé a dormir mal”.
# Dos maestros y una raqueta
El martes pasado, dos maestros se quedaron en la escuela hasta tarde. Era casi medianoche cuando escucharon las primeras notas. Subieron la {escalera=stairs} muy despacio. Uno de ellos llevaba una {raqueta=racket} de tenis, por si acaso.
No había nadie sentado al piano. Sobre las {teclas=keys} caminaba un {mapache=raccoon}.
El animal entraba por una ventana rota y buscaba unas galletas. Alguien las guardaba encima del piano. La maestra de música, Irma Paz, admitió que eran suyas.
# Final feliz
Los {bomberos=firefighters} sacaron al mapache y lo llevaron al {bosque=woods}. La ventana ya tiene {vidrio=glass} nuevo. Las galletas están ahora en una caja con {candado=padlock}.
“Tocaba mejor que algunos de mis alumnos”, dijo la maestra Paz.
El próximo concierto es el viernes a las seis. El mapache no está en el programa.
? El martes por la noche, ¿qué pasó primero?
* dos maestros se quedaron en la escuela hasta tarde
+ Dos maestros se quedaron en la escuela. ~ The line starts with them staying \`hasta tarde\`. The notes and the stairs come after.
- Sonaron las primeras notas. ~ By then it was \`casi medianoche\`, and the teachers were there already.
- Los maestros subieron la escalera. ~ They went up because they \`escucharon las primeras notas\`, so that’s the last of the three.
? ¿Por qué entraba el mapache a la escuela?
* El animal entraba por una ventana rota y buscaba unas galletas.
+ Quería algo de comer. ~ \`Buscaba unas galletas\`: it was looking for cookies.
- Quería un lugar para dormir. ~ It would make sense, but the article says what it was after: \`buscaba unas galletas\`.
- La maestra Paz lo dejaba entrar. ~ It came in \`por una ventana rota\`. What’s hers is the cookies.
? Uno de los maestros llevaba una raqueta “por si acaso”. ¿Qué quiere decir?
* Uno de ellos llevaba una raqueta de tenis, por si acaso.
+ La llevaba por si había algún peligro. ~ \`Por si acaso\` is “just in case.” They were going up in the dark toward who knows what.
- La llevaba por error. ~ It was on purpose. \`Por si acaso\` is “just in case,” not “by accident.”
- La llevaba porque venía de jugar tenis. ~ Nothing says so. \`Por si acaso\` tells why: “just in case.”
? ¿Por qué es graciosa la última línea?
* El mapache no está en el programa.
+ Habla del mapache como de un músico más. ~ A \`programa\` lists who’s playing. It says that the raccoon isn’t, as if it might have been.
- Los alumnos querían ver al mapache. ~ Nothing says that they did. The joke is in putting an animal and a concert \`programa\` together.
- Ya no va a haber concierto. ~ There is one, \`el viernes a las seis\`.

@ partido|2|match|es.g.two-pasts|Dos a dos, bajo la lluvia|A ball, a river, and an honest goalkeeper
~ From the sports page of the same town.
# Los Búhos 2, Deportivo Laguna 2
El partido del domingo empezó a las cuatro, con sol. A las cuatro y diez llovía tanto que el {árbitro=referee} no veía las {porterías=goals (the frames)}.
# Primer tiempo
Laguna metió el primer gol en el minuto 15. Nadie lo celebró, porque nadie lo vio. El árbitro le preguntó al {portero=goalkeeper} de Los Búhos, Tomás Rey: “¿Entró?”. Rey dijo que sí. Fue un momento muy honesto y muy caro.
Diez minutos después {empataron=tied it} Los Búhos. La pelota cayó en un {charco=puddle} y {se detuvo=stopped}. El portero de Laguna no se detuvo: pasó de largo, y sigue pidiendo una {toalla=towel}.
# Segundo tiempo
El campo ya parecía un lago. Laguna metió otro gol en el minuto 60. Faltaban diez minutos cuando la pelota salió del campo y se fue por el río. Era la única.
Mientras todos {discutían=were arguing}, una niña que miraba el partido con su abuelo ofreció la suya. Era rosa y tenía {unicornios=unicorns}.
En el último minuto, Los Búhos tuvieron un {tiro de esquina=corner kick}. Hasta el portero subió. Y fue él, Tomás Rey, quien metió el gol con la cabeza.
Al final, el {entrenador=coach} de Los Búhos se acercó a la niña. “¿Cuánto quieres por esa pelota?”, le preguntó.
Ella contestó que no estaba en venta.
? ¿En qué orden metieron los goles?
* Diez minutos después empataron Los Búhos.
+ Laguna, Los Búhos, Laguna, Los Búhos ~ Laguna in minute 15, a tie ten minutes later, \`Laguna metió otro gol\`, and Rey at the very end.
- Laguna, Laguna, Los Búhos, Los Búhos ~ Los Búhos had tied it, \`empataron\`, before Laguna’s second.
- Los Búhos, Laguna, Los Búhos, Laguna ~ \`Laguna metió el primer gol\`, and the last one is Tomás Rey’s, for Los Búhos.
? El periódico dice que fue un momento “muy caro”. ¿Por qué?
* Fue un momento muy honesto y muy caro.
+ Con su respuesta le dio un gol al otro equipo. ~ The referee hadn’t seen it. Rey \`dijo que sí\`, and it counted against his own team.
- Tuvo que pagar algo. ~ \`Caro\` is “expensive,” but what it cost was a goal. No money comes into it.
- El árbitro lo sacó del partido. ~ He was still playing at the end: he’s the one \`quien metió el gol con la cabeza\`.
? El portero de Laguna “pasó de largo”. ¿Qué hizo?
* El portero de Laguna no se detuvo: pasó de largo
+ Siguió corriendo y dejó atrás la pelota. ~ The ball stopped in the puddle, and he \`no se detuvo\`. \`Pasar de largo\` is to go right on past.
- Pateó la pelota muy lejos. ~ \`Largo\` is about him and not about the kick. He never touched the ball: it \`se detuvo\`, and he didn’t.
- Se quedó mucho tiempo en el agua. ~ It’s the ball that stayed in the puddle. He \`no se detuvo\`, didn’t stop.
? ¿Qué quería el entrenador al final?
* “¿Cuánto quieres por esa pelota?”, le preguntó.
+ Quedarse con la pelota de la niña ~ \`¿Cuánto quieres por esa pelota?\` is an offer to buy. That ball had just saved them the match.
- Darle un regalo a la niña ~ He asks how much she wants \`por esa pelota\`. He’d be paying, not giving.
- Comprar una pelota como la que se fue por el río ~ He says \`esa pelota\`, that one: the pink one with unicorns.

@ librero|2|instructions|es.g.command-usted|Cómo armar su librero|Eight steps, and what really happened
~ An instruction sheet. Someone has written on it by hand.
# {Librero=bookcase} “Alto”. Instrucciones
1. Abra la caja. Cuente las {piezas=parts}: son doce.
% Conté trece.
2. Ponga de pie las piezas A y B.
% Se cayeron.
3. Pídale ayuda a un amigo.
% Llamé a Beto. Llegó con una pizza. Comimos.
4. Junte las piezas A y B con los {tornillos=screws} largos. No use los cortos.
% Usamos los cortos. No leímos hasta el final de la línea.
5. Ponga los {estantes=shelves}. El lado bonito va hacia afuera.
% Beto decía que el lado bonito era el blanco. Yo decía que era el otro. Pusimos dos y dos.
6. Levante el librero con cuidado.
% En ese momento {descubrimos=we found out} que estaba al revés: lo que iba arriba estaba abajo.
7. ¡{Disfrute=enjoy} su nuevo librero!
% Es una mesa. Nos gusta mucho la mesa.
8. ¿Le {sobró=was left over} una pieza? No se preocupe: es un regalo de la fábrica.
% ¡Era la trece!
# Al día siguiente
% {Lo desarmamos=we took it apart} todo y empezamos otra vez. Esta vez leímos cada línea completa, y Beto no trajo pizza hasta el final.
% Tardamos veinte minutos. Ahora es un librero muy alto, muy blanco y muy serio. Ahí están mis libros.
% Pero extraño la mesa.
? ¿Por qué usaron los tornillos equivocados?
* No leímos hasta el final de la línea.
+ Leyeron solo una parte del paso 4. ~ \`No use los cortos\` is the last thing on the line, and they \`no leyeron hasta el final\`.
- No había tornillos largos en la caja. ~ The sheet says \`No use los cortos\`, so both kinds were there. They just stopped reading.
- Beto dijo que los cortos eran mejores. ~ What Beto had a view on was \`el lado bonito\`. About the screws they say \`No leímos hasta el final\`.
? ¿De dónde salió la pieza trece?
* No se preocupe: es un regalo de la fábrica.
+ La puso la fábrica en la caja. ~ Step 8 calls it \`un regalo de la fábrica\`, and they write \`¡Era la trece!\`
- La trajo Beto. ~ Beto brought \`una pizza\`. The extra part was there from the first count, before he came: \`Conté trece\`.
- No existía: contó mal. ~ The count was right. Step 8 knows about it: \`¿Le sobró una pieza?\`
? En el paso 6, “estaba al revés”. ¿Qué pasaba?
* lo que iba arriba estaba abajo
+ La parte de arriba estaba abajo. ~ The note says it itself: \`lo que iba arriba estaba abajo\`. That’s why it made such a good table.
- Le faltaban partes. ~ Nothing was missing: \`lo que iba arriba\` was all there, only at the bottom.
- Era demasiado grande para el cuarto. ~ It’s \`muy alto\` the next day, but in step 6 the trouble is which way up it is.
? “Pero extraño la mesa”. ¿Qué quiere decir?
* Pero extraño la mesa.
+ Le gustaba más lo que hicieron mal. ~ \`Extrañar\` is to miss something. The bookcase is right, and what they had by mistake was more fun.
- La mesa le parece rara. ~ \`Extraño\` can be “strange,” but here it’s a verb: \`extraño la mesa\`, “I miss the table.”
- El librero quedó mal otra vez. ~ This time it’s right: \`leímos cada línea completa\`, and the books are in it.

@ buzo|2|interview|es.g.have-done|Entrevista: la buzo del club|What’s at the bottom of a golf course
~ From a local magazine. The diver is made up. The job is real.
# Marisol Vega saca pelotas de golf de un lago
& ¿Cómo empezó en este trabajo?
> Marisol|Por accidente. Yo era maestra de natación. Un día se me cayó el {anillo=ring} de mi mamá en el lago del club. Bajé a buscarlo y encontré cuatrocientas pelotas.
& ¿Y el anillo?
> Marisol|Nada. Pero el club me pagó las pelotas, y al día siguiente volví.
& ¿Cuántas saca en un día?
> Marisol|En un día bueno, tres mil. En uno malo, un zapato.
& ¿Qué se ve allá abajo?
> Marisol|Casi nada. El agua parece chocolate. Trabajo con las manos. Lo {redondo=round} es una pelota. Lo que se mueve, no.
& ¿Ha tenido miedo alguna vez?
> Marisol|El primer año. Una tarde, algo me tocó el {hombro=shoulder}. Salí tan rápido que perdí una {aleta=flipper}. Era una tortuga muy vieja. Ahora somos amigas. Bueno, yo soy amiga de ella.
& ¿Qué es lo más raro que ha encontrado?
> Marisol|Una bolsa completa de {palos=clubs} de golf. Alguien tuvo un mal día.
& ¿Todavía busca el anillo?
> Marisol|Todas las semanas. Las pelotas son mi trabajo. El anillo es la razón por la que no lo dejo.
& ¿Y qué dice su mamá?
> Marisol|Me lo contó hace un mes: el anillo era de {plástico=plastic}. Me costó no reírme. Pero no les diga nada a los del club. El lunes bajo otra vez.
? ¿Qué pasó primero?
* Un día se me cayó el anillo de mi mamá en el lago del club.
+ Marisol perdió un anillo. ~ \`Se me cayó el anillo\` comes first. She went down for it, and only then did she find the balls.
- El club le pagó a Marisol. ~ \`El club me pagó las pelotas\`, and she found those while she was looking for the ring.
- Marisol encontró cientos de pelotas. ~ She found them because she went down \`a buscarlo\`: the ring was already in the lake.
? “Alguien tuvo un mal día”. ¿Qué piensa Marisol que pasó?
* Alguien tuvo un mal día.
+ Un jugador enojado tiró sus palos al agua. ~ A whole bag doesn’t slip out of anyone’s hands. \`Un mal día\` is a kind way to say that someone lost their temper.
- Un buzo perdió sus cosas. ~ It was \`una bolsa completa de palos de golf\`. That’s a player’s, and not a diver’s.
- Ella no encontró pelotas ese día. ~ Her bad days are \`un zapato\`. Here it’s \`alguien\`, somebody else.
? “El anillo es la razón por la que no lo dejo”. ¿Qué es lo que no deja?
* El anillo es la razón por la que no lo dejo.
+ El trabajo ~ \`Lo\` is \`mi trabajo\`, from the sentence before. \`Dejar un trabajo\` is to quit it.
- El anillo ~ The ring is the reason, \`la razón\`. What she doesn’t quit is \`mi trabajo\`.
- El club ~ The sentence before it is \`Las pelotas son mi trabajo\`, and that’s where \`lo\` points. The club only comes up at the end.
? El anillo era de plástico. ¿Qué nos dice entonces “El lunes bajo otra vez”?
* El lunes bajo otra vez.
+ Baja porque le gusta. ~ The ring is only plastic, and still \`bajo otra vez\`. That’s also why the club isn’t to know.
- No le cree a su mamá. ~ She takes it as true: \`Me costó no reírme\`, it was hard not to laugh.
- Quiere encontrarlo para venderlo. ~ A plastic ring won’t sell for much, and she has just learned that it’s \`de plástico\`.

@ maleta|2|messages|es.g.command-pronouns|La maleta azul|Two suitcases, one airport
~ Messages between two people who’ve never met, so they say \`usted\`.
> Número desconocido|Buenas tardes. ¿Es usted Julián Mora? Creo que tengo su {maleta=suitcase}.
> Julián|¿Mi maleta? No puede ser. La mía está aquí, en mi cuarto.
> Número desconocido|¿Ya la abrió?
> Julián|Un momento.
> Julián|Aquí hay treinta y dos {títeres=puppets}.
> Número desconocido|Son míos. Me llamo Olga y hago teatro para niños. Tomé la suya por error en el aeropuerto. Las dos son azules.
> Julián|La mía tenía una {cinta=ribbon} roja.
> Olga|La mía también. Todos pensamos que somos los únicos.
> Julián|¿Y usted abrió la mía?
> Olga|Sí, perdóneme. Así encontré su número. También encontré dieciséis {calcetines=socks}, todos diferentes.
> Julián|Es una historia larga.
> Olga|Mañana a las once tengo {función=a show}. ¿Podemos vernos hoy?
> Julián|Claro. ¿A las siete, en el café de la estación? Llevo su maleta.
> Olga|Perfecto. ¿Cómo lo voy a reconocer?
> Julián|Mire mis pies.
# Al día siguiente
> Julián|¿Cómo salió la función?
> Olga|Muy bien, gracias. Pero faltaba el {cocodrilo=crocodile}.
> Julián|Ay, no. Mi hija durmió con él. Lo descubrí esta mañana.
> Olga|El domingo hay otra. Dígale que el cocodrilo tiene que trabajar, y que ella puede traerlo.
? ¿Por qué tomó Olga la maleta de Julián?
* Las dos son azules.
+ Era casi igual a la suya. ~ Both are blue, and both had a red ribbon: \`La mía también\`.
- Buscaba el número de Julián. ~ She found the number later, once she’d opened it. She took it \`por error\`.
- No encontró la suya en el aeropuerto. ~ She thought that it was hers: \`Tomé la suya por error\`.
? “Mire mis pies”. ¿Por qué?
* Mire mis pies.
+ Va a llevar calcetines diferentes. ~ She asks how she’ll know him, and she has seen his \`dieciséis calcetines, todos diferentes\`.
- Va a poner la maleta en el piso. ~ He’s bringing it, but the feet are his answer to \`¿Cómo lo voy a reconocer?\`, and she knows about the socks.
- Va a llegar sin zapatos. ~ His shoes aren’t in it. What she has seen in his suitcase is \`dieciséis calcetines\`.
? “¿Cómo salió la función?”. ¿Qué quiere saber Julián?
* ¿Cómo salió la función?
+ Si todo estuvo bien en el teatro ~ \`Salir bien\` or \`mal\` is how something turns out. Olga answers \`Muy bien, gracias\`.
- A qué hora terminó ~ That would be \`¿A qué hora?\` He asks \`¿Cómo?\`, and she says \`Muy bien\`.
- Cómo volvió Olga a su casa ~ \`Salir\` can be “to leave,” but here it’s \`la función\` that \`salió\`, and not Olga.
? ¿Qué le ofrece Olga a la hija de Julián, sin decirlo así?
* Dígale que el cocodrilo tiene que trabajar, y que ella puede traerlo.
+ Ver la función del domingo ~ If she’s the one who brings the crocodile, she’ll be there: \`ella puede traerlo\`, on Sunday.
- Quedarse con el cocodrilo ~ He \`tiene que trabajar\`. Olga wants him back on Sunday.
- Otro títere en lugar del cocodrilo ~ No other puppet comes up. What \`ella puede\` do is bring this one.

@ luz|2|story|es.g.two-pasts|La luz del quinto piso|Two windows, late at night
~ A very short story.
Cuando {me mudé=I moved} a este edificio, no conocía a nadie. Por las noches estudiaba en la cocina hasta muy tarde.
En el edificio de enfrente, en el quinto piso, había otra luz. Todas las demás ventanas estaban {oscuras=dark}. A veces veía la {sombra=shadow} de una persona mayor que {regaba=was watering} unas plantas.
Pensé que esa persona no podía dormir. Pensé que estaba sola.
Entonces empecé a dejar mi luz {prendida=on}, aunque ya tenía sueño. Me acostaba a las once, pero la lámpara seguía ahí, para acompañar a la otra.
Así pasaron cuatro meses. La {cuenta de la luz=electric bill} subió bastante.
Un sábado, en la panadería, una señora me miró un momento. Tenía {tierra=dirt, soil} en los zapatos.
“Usted es la ventana del cuarto piso”, me dijo. “Yo soy el quinto de enfrente”.
Nos reímos. Me invitó a un chocolate.
“¿Puedo preguntarle algo?”, le dije. “¿Por qué no duerme?”.
“Yo duermo muy bien”, contestó. “Me acuesto a las nueve. Pero siempre veía luz en su cocina y pensé: esa persona está sola. Por eso dejo la mía prendida”.
Esa noche, por primera vez, las dos ventanas estaban oscuras a las diez.
? ¿Por qué seguía prendida la lámpara de la cocina después de las once?
* la lámpara seguía ahí, para acompañar a la otra
+ Para darle compañía a otra persona ~ It’s there \`para acompañar a la otra\`, the light across the street.
- Para estudiar un poco más ~ At first, yes. But by then \`me acostaba a las once\`, and the lamp stayed on.
- Por miedo a la oscuridad ~ Nobody says that they’re afraid. The reason is in the line: \`para acompañar a la otra\`.
? “Tenía tierra en los zapatos”. ¿Por qué nos lo cuentan?
* Tenía tierra en los zapatos.
+ Es la persona que regaba las plantas. ~ It’s a clue, a line before she says who she is: the shadow \`regaba unas plantas\`.
- Venía de un viaje largo. ~ She lives \`enfrente\`, across the street. The dirt goes with the plants.
- La panadería estaba sucia. ~ The dirt is \`en los zapatos\`, on hers alone. It goes with the plants on the fifth floor.
? “Usted es la ventana del cuarto piso”. ¿Qué quiere decir la señora?
* Usted es la ventana del cuarto piso
+ Usted vive detrás de la ventana que yo miro. ~ She only knows the person by their window, so that’s what she calls them. And she’s \`el quinto de enfrente\`.
- Usted tiene que cerrar su ventana. ~ She isn’t asking for anything. \`Usted es la ventana\` is how she knows who this is.
- Usted y yo vivimos en el mismo edificio. ~ She’s \`el quinto de enfrente\`, across the street.
? ¿Por qué estaban oscuras las dos ventanas esa noche?
* las dos ventanas estaban oscuras a las diez
+ Ya sabían que la otra persona estaba bien. ~ Each light was on for the other person: \`Por eso dejo la mía prendida\`. Once they’d talked, nobody needed it.
- La luz era muy cara. ~ The bill did go up, \`subió bastante\`, but for four months that changed nothing. Meeting did.
- La señora se mudó. ~ It’s the same night: \`Esa noche\`. She has only just said hello.
`
