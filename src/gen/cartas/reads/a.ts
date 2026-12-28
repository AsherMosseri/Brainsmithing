// The first six longer reads: the present, what's allowed, and what's going to
// happen. Their questions are in English. The format is at the top of ../kit.ts.

export const FIRST = `
@ alberca|1|sign|es.g.going-to|Reglas de la alberca|A hotel pool that has seen a few things
~ On a board beside a hotel pool.
# Reglas de la {alberca=swimming pool}
Abierta de 8:00 a 20:00.
1. Hay que {ducharse=take a shower} antes de entrar al agua.
2. No correr. El piso está {mojado=wet} y muy {resbaloso=slippery}.
3. No se permite comida en el agua. La sopa también es comida.
4. Los niños menores de diez años nadan con un adulto. El adulto tiene que estar {despierto=awake}.
5. Las {toallas=towels} son para los {huéspedes=guests}. No son para los perros de los huéspedes.
6. No reservar sillas con toallas, libros o zapatos. A los treinta minutos, guardamos todo en la recepción.
7. El {pato=duck} se llama Ramón. Vive aquí. No es un juguete y no quiere pan.
8. Si Ramón está en el agua, hay que esperar. Casi siempre sale a las diez, después de su baño.
9. No hay {salvavidas=lifeguard} por la noche. Por eso la alberca cierra a las ocho, también para las personas que nadan muy bien.
¿Tiene alguna pregunta? Estamos en la recepción, al lado de la {escalera=stairs}.
¿Tiene alguna queja sobre Ramón? Lo sentimos mucho. Esta es su casa, y usted va a estar aquí solo tres días.
^ La administración
? What does the second half of rule 4 hint at?
* El adulto tiene que estar despierto.
+ Some adults fall asleep by the pool. ~ Nobody writes \`El adulto tiene que estar despierto\` unless it has come up.
- Some children come with no adult at all. ~ That’s the first half, \`nadan con un adulto\`. The second half is about an adult who’s there.
- Some adults can’t swim. ~ Rule 4 asks only that the adult is \`despierto\`, awake. It says nothing about swimming.
? It’s five past ten in the morning, and Ramón is still in the water. What do the rules want you to do?
* Si Ramón está en el agua, hay que esperar.
+ Wait until he gets out. ~ \`Hay que esperar\`: you have to wait, and the rule gives no time limit.
- Go in, since his time is up. ~ \`Casi siempre sale a las diez\` is “almost always.” While he’s in, the rule is \`hay que esperar\`.
- Ask at the front desk to have him moved. ~ The front desk takes questions, but rule 8 leaves it to Ramón: \`hay que esperar\`.
? You leave a book on a chair at noon and come back at one. Where’s the book?
* A los treinta minutos, guardamos todo en la recepción.
+ At the front desk ~ \`Guardamos todo\` is “we put everything away,” and it happens \`a los treinta minutos\`, after thirty minutes.
- On the chair, and the chair is yours ~ That’s what \`No reservar sillas\` rules out, books included.
- In the trash ~ \`Guardar\` is to put away or keep, not to throw out.
? What’s a \`queja\`, in the last lines?
* ¿Tiene alguna queja sobre Ramón? Lo sentimos mucho.
+ A complaint ~ The answer is \`Lo sentimos mucho\`, “we’re very sorry,” and then that nothing will change.
- A question ~ The line before has \`pregunta\` for that. You don’t answer a question with \`Lo sentimos mucho\`.
- A photo ~ The hotel says \`Lo sentimos mucho\`. Nobody has to be sorry about a photo.

@ gato|1|notice|es.g.just|Aviso a los vecinos|One gray cat, or three
~ Taped to a door on Calle Olmo.
# A los vecinos de la calle Olmo
¿Conocen a este gato? Es gris y {gordo=fat}, y tiene una {mancha=patch} blanca en la cara.
En mi casa se llama Don Bigotes. Llega a las siete, desayuna y se va.
Pero la señora del número 14 dice que es su gato y que se llama Canela. Canela desayuna a las siete y media.
El señor del número 20 también tiene un gato gris. Se llama Júpiter. Júpiter come pescado a las ocho, en un plato con su nombre.
Creo que tenemos un problema. Creo que tenemos un solo gato.
La {veterinaria=vet} dice que está {sano=healthy}, pero que pesa nueve kilos. Un gato normal pesa la mitad.
# Reunión
Es el jueves a las seis, en el patio del número 8. Vamos a decidir tres cosas:
- quién le da el desayuno;
- cuánto come;
- cómo se llama.
Esta semana, por favor, un solo desayuno al día entre todos. Sé que es difícil.
Él mira la puerta con ojos muy tristes. Es puro teatro. Acaba de comer.
En la reunión hay café y {galletas=cookies}. Para el gato no hay nada.
^ Elena, número 8
? Why does Elena think there’s only one cat?
* Llega a las siete, desayuna y se va.
+ Three gray cats have breakfast, one right after another. ~ Seven at Elena’s, \`a las siete y media\` at number 14, and eight at number 20. Each \`se va\` in time for the next.
- The vet told her so. ~ The vet says two things: \`está sano\`, and what it weighs. The count is Elena’s: \`Creo que tenemos un solo gato\`.
- She has followed it from house to house. ~ She says \`Creo\`, “I think.” Nothing says that she followed it.
? What does Elena want from everyone this week?
* Esta semana, por favor, un solo desayuno al día entre todos.
+ One breakfast a day for the cat, shared out among them ~ \`Un solo desayuno al día entre todos\`: a single one, between all of them.
- No food for the cat until Thursday ~ It still gets one breakfast. It’s at the meeting that \`para el gato no hay nada\`.
- A new name for the cat ~ The name is for the meeting: \`Vamos a decidir\`. This week is about breakfast.
? \`Es puro teatro.\` What does Elena mean?
* Es puro teatro. Acaba de comer.
+ The cat is only acting hungry. ~ The next words are \`Acaba de comer\`: it has just eaten. The sad eyes are a show.
- It’s sad for real, and she feels bad about it. ~ She does find it hard, \`Sé que es difícil\`. But \`puro teatro\` is “pure theater,” and it has just eaten.
- It’s fun to watch. ~ It may be, but she’s warning them. \`Teatro\` here is putting on an act, for a second breakfast.
? Where does the cat eat first?
* Llega a las siete, desayuna y se va.
+ At number 8 ~ \`Llega a las siete\` is at Elena’s, and she signs as \`número 8\`.
- At number 14 ~ There it’s \`a las siete y media\`, half an hour after Elena’s.
- At number 20 ~ That’s the last stop, \`a las ocho\`. It’s only the first house whose cat has a plate with a name on it.

@ sopa|1|recipe|es.g.have-to|Sopa de fideo para un día malo|A real recipe, with opinions
~ From a notebook in a kitchen.
# Sopa de fideo para un día malo
Para cuatro personas, o para dos muy tristes. Tiempo: treinta minutos.
# Hay que tener
- 200 gramos de {fideos=thin noodles}
- 3 tomates rojos
- un pedazo de {cebolla=onion}
- un {diente de ajo=clove of garlic}
- un litro y medio de {caldo=broth} de pollo
- dos {cucharadas=tablespoons} de {aceite=oil}, y sal
# Hay que hacer
1. {Licuar=blend} los tomates, la cebolla y el ajo. Hace mucho ruido. Eso ayuda.
2. {Calentar=heat} el aceite en una {olla=pot} grande y poner los fideos. Hay que {moverlos=stir them, move them} todo el tiempo. Pasan de amarillo a {café=brown} en unos minutos, y de café a negro en diez segundos.
3. Si los fideos están negros, no hay que {llorar=cry}. Hay que empezar otra vez. Por eso siempre compro dos paquetes.
4. {Agregar=add} el tomate. Cuidado: {salta=it spatters}.
5. A los cuatro minutos, agregar el caldo y la sal. Cocinar diez minutos más a {fuego bajo=low heat}. No mirar el teléfono.
6. Servir con {limón=lime, or lemon} y queso.
# Una nota
Mi abuela dice que esta sopa no arregla nada. Pero también dice que es difícil estar triste y comer sopa al mismo tiempo.
Si queda un poco, al día siguiente los fideos ya no nadan. Son una cosa gorda y roja, y no hay caldo. También está muy rica así, fría, a las once de la noche.
? Why does the writer always buy two packs of noodles?
* Por eso siempre compro dos paquetes.
+ The first ones sometimes burn. ~ \`Por eso\`, “that’s why,” comes right after black noodles and starting over.
- The recipe takes both. ~ It takes \`200 gramos\`, once. The second pack is for \`empezar otra vez\`.
- There’s soup again the next day. ~ The next day’s soup is what’s left in the pot: \`Si queda un poco\`.
? In step 1, \`Eso ayuda\`. What helps?
* Hace mucho ruido. Eso ayuda.
+ Making a lot of noise ~ \`Eso\` points at the sentence before it, \`Hace mucho ruido\`. It’s a soup for a bad day.
- Using red tomatoes ~ They’re on the list, but \`Eso\` comes right after \`Hace mucho ruido\`.
- Blending everything until it’s smooth ~ Good advice, and not in the recipe. The words before \`Eso ayuda\` are about the noise.
? What goes into the big pot first?
* Calentar el aceite en una olla grande y poner los fideos.
+ The oil, and then the noodles ~ Step 2: heat the oil in the pot \`y poner los fideos\`.
- The tomato, onion and garlic ~ They’re blended first, but they wait. They go into the pot in step 4: \`Agregar el tomate\`.
- The broth ~ That’s step 5, \`agregar el caldo\`, after the noodles and the tomato.
? The next day, \`los fideos ya no nadan\`. What has happened?
* al día siguiente los fideos ya no nadan
+ They’ve soaked up the broth. ~ No swimming, because \`no hay caldo\`, and now they’re \`una cosa gorda\`.
- They’ve gone bad. ~ The writer likes them that way: \`También está muy rica así\`.
- They’ve sunk to the bottom. ~ There’s nothing to sink in: \`no hay caldo\`.

@ cine|1|messages|es.g.doing|Estoy en la entrada|Three friends, one movie
~ A group chat, on a Saturday.
> Nico, 5:48|¿Dónde están? Estoy en la entrada del cine.
> Caro, 5:49|Yo también estoy en la entrada. No te veo.
> Nico, 5:49|Llevo una {gorra=cap} roja.
> Caro, 5:50|Aquí hay un señor con una gorra roja. ¿Eres un señor de sesenta años?
> Nico, 5:50|Muy graciosa. Estoy al lado del {cartel=poster} del {tiburón=shark}.
> Caro, 5:51|Aquí el cartel es de un robot.
> Leo, 5:52|Perdón, voy tarde. ¿Qué película vamos a ver?
> Nico, 5:52|La del tiburón. Empieza a las seis.
> Caro, 5:53|¿Qué tiburón? Yo tengo tres boletos para la del robot.
> Nico, 5:53|Caro, ¿en qué cine estás?
> Caro, 5:53|En el Cine Central. ¿Y tú?
> Nico, 5:54|En el Cine Centro.
> Leo, 5:54|Un momento. ¿Hay dos?
> Caro, 5:55|Son diez minutos en autobús. Yo tengo los boletos. Y las {palomitas=popcorn}.
> Nico, 5:55|¿Grandes?
> Caro, 5:55|Grandes, con {mantequilla=butter}.
> Nico, 5:56|Voy corriendo.
> Leo, 5:57|Yo estoy en el autobús. ¿A cuál voy?
> Caro, 5:57|Al de las palomitas.
> Leo, 5:58|¿Y si la película empieza sin nosotros?
> Caro, 5:58|La del robot es a las seis y media. La película los puede esperar. Las palomitas, no sé.
? What’s the mix-up?
* En el Cine Centro.
+ There are two theaters with nearly the same name. ~ Caro is at \`el Cine Central\` and Nico at \`el Cine Centro\`. Leo sees it: \`¿Hay dos?\`
- Caro bought tickets for the wrong day. ~ The tickets are for today, for \`la del robot\`. What’s different is the place.
- They’re at two doors of the same theater. ~ That’s what it looks like at first. But the posters are different, and it’s \`diez minutos en autobús\` from one to the other.
? What makes up Nico’s mind?
* Grandes, con mantequilla.
+ The popcorn ~ Nico asks \`¿Grandes?\`, hears \`con mantequilla\`, and writes \`Voy corriendo\`.
- The robot movie sounds better ~ Nico was there for \`la del tiburón\` and never says a word about the robot.
- The shark movie has started ~ It’s \`a las seis\`, and Nico leaves at 5:56.
? \`Al de las palomitas\`: where does Caro send Leo?
* Al de las palomitas.
+ To Cine Central ~ Leo asked \`¿A cuál voy?\`, to which theater. The one with the popcorn is where Caro is.
- To a shop, for popcorn ~ Caro has the popcorn already: \`Yo tengo los boletos. Y las palomitas\`. \`Al\` answers \`¿A cuál voy?\`
- To Cine Centro ~ That’s where Nico was. The popcorn is with Caro, \`en el Cine Central\`.
? What does Caro’s last message mean?
* La película los puede esperar. Las palomitas, no sé.
+ There’s time, but she may eat the popcorn. ~ The movie is \`a las seis y media\`, so it can wait. About the popcorn she makes no promise: \`no sé\`.
- She doesn’t know if there’s popcorn left to buy. ~ She has it in her hands: \`Yo tengo los boletos. Y las palomitas\`.
- The movie won’t start until they’re there. ~ It has its time, \`a las seis y media\`. They’re just early enough for it.

@ paraguas|1|label|es.g.pronoun-place|Paraguas negro|A small museum’s favorite thing
~ A label on the wall of a museum of lost things.
# Paraguas negro
Objeto 212. {Tela=cloth}, metal y madera. Viene de la estación de autobuses.
El {paraguas=umbrella} es el objeto más común del museo. Este es nuestro favorito.
Cada año, la gente olvida cientos de cosas en la estación: {guantes=gloves}, lentes, libros y, una vez al año, un violín. Casi todas vuelven a casa. Los paraguas, no.
¿Por qué? Porque nadie busca un paraguas cuando hace sol.
En el {mango=handle} hay unas letras pequeñas: “Para Inés. Va a llover”. No sabemos quién es Inés. Tampoco sabemos de quién es la nota. Pero sabemos dos cosas: esa persona la quiere mucho, y esa persona siempre mira las {nubes=clouds}.
El paraguas está abierto para mostrar el {agujero=hole}. Es pequeño y está justo en el centro. Cuando llueve, el agua cae exactamente en la {nariz=nose}.
# ¿Es usted Inés?
Entonces el paraguas es suyo y puede llevárselo hoy. Solo tiene que decirnos de qué color es la {cinta=ribbon}. No está aquí. La tenemos guardada en la oficina.
? Why do the umbrellas stay at the station, when most things don’t?
* Porque nadie busca un paraguas cuando hace sol.
+ Once the rain stops, nobody thinks of them. ~ The label asks \`¿Por qué?\` and answers it: nobody looks for one \`cuando hace sol\`.
- They’re broken by then. ~ This one has a hole, but that’s one umbrella. For all of them, the reason is \`cuando hace sol\`.
- They all look alike. ~ It’s \`el objeto más común\`, so that would make sense. But the label’s own answer is \`cuando hace sol\`.
? \`Casi todas vuelven a casa.\` What does that mean here?
* Casi todas vuelven a casa.
+ Their owners get them back. ~ \`Todas\` is the lost things: gloves, glasses, books. Going home is being picked up.
- The people go home without them. ~ \`Todas\` goes with \`cosas\`, not with \`la gente\`.
- The museum’s staff take them home. ~ Nobody from the museum is in this sentence. The things themselves \`vuelven\`, go back.
? What does the note on the handle say about whoever wrote it?
* “Para Inés. Va a llover”.
+ They looked out for Inés. ~ They saw rain coming and thought of her. The label says it too: \`esa persona la quiere mucho\`.
- They knew she’d lose it. ~ The note is about the rain, \`Va a llover\`, and says nothing about losing things.
- They worked at the bus station. ~ The umbrella was left there. Nothing says who wrote on it: \`Tampoco sabemos de quién es la nota\`.
? Why isn’t the ribbon on show?
* La tenemos guardada en la oficina.
+ So that only the real Inés can say what color it is ~ She has to tell them \`de qué color es la cinta\`. If it were on the wall, anyone could.
- Because it’s in poor shape ~ It’s the umbrella that has a hole. The ribbon is only \`guardada\`, put away.
- Because someone has taken it ~ They have it: \`La tenemos guardada\`.

@ reloj|1|review|es.g.routine|Funciona demasiado bien|An alarm clock on wheels
~ From a shop’s page.
# Despertador con {ruedas=wheels}
Tres estrellas de cinco.
# Lo bueno
Este {despertador=alarm clock} suena a su hora, {salta=jumps} de la mesa y corre por el cuarto. Para apagarlo hay que levantarse. Eso promete la caja, y es verdad.
# Lo malo
Corre muy bien.
Mi cuarto es pequeño, pero mi cama es grande. El reloj siempre termina debajo de la cama, justo en el centro, y mi brazo no llega.
Todas las mañanas estoy en el piso, en pijama, con una {escoba=broom} en la mano. Mi hermana dice que es su parte favorita del día.
Mi perro piensa que el reloj es un animal. Los lunes gana el perro. Los otros días gana el reloj.
Además, la {pila=battery} dura mucho. La caja dice “un mes”, pero ya lleva tres. Normalmente eso es bueno.
# ¿Lo recomiendo?
¿Llego tarde a la escuela? No, nunca. ¿Estoy feliz? Tampoco.
Es perfecto para personas que duermen mucho y que tienen una cama muy baja.
No quiero devolverlo. De hecho, voy a comprar otro. Es para mi hermana. La escoba también.
? The title is \`Funciona demasiado bien\`. What’s the complaint?
* Corre muy bien.
+ The clock does just what the box promises. ~ It rings, jumps and runs, and \`Eso promete la caja\`. Under \`Lo malo\` there’s only \`Corre muy bien\`.
- The alarm is too loud. ~ How loud it is never comes up. Under \`Lo malo\` there’s only \`Corre muy bien\`.
- It breaks if it falls off the table. ~ It \`salta de la mesa\` every morning and goes right on.
? \`Los lunes gana el perro.\` What does the dog do on Mondays?
* Los lunes gana el perro.
+ It catches the clock. ~ \`Ganar\` is “to win” here. The dog thinks \`que el reloj es un animal\`, chases it, and on Mondays gets it.
- It gets something for its work. ~ \`Ganar\` can be “to earn.” But on the other days \`gana el reloj\`, and nobody pays a clock.
- It wakes everyone up first. ~ That’s the clock’s job. The dog is only after the clock: it thinks \`que el reloj es un animal\`.
? \`Normalmente eso es bueno.\` What does the reviewer wish?
* Normalmente eso es bueno.
+ That the battery would finally run out ~ A battery that lasts is good \`normalmente\`, so not in this case.
- That the box had the right number on it ~ The box is wrong, \`un mes\` and not three. But a right number wouldn’t stop the clock.
- That the battery were easier to change ~ It hasn’t been changed yet. \`Eso\` is that it \`dura mucho\`.
? Why does the sister get one too?
* Es para mi hermana. La escoba también.
+ It’s her turn to be on the floor with a broom. ~ She gets the broom as well: \`La escoba también\`. Watching was \`su parte favorita del día\`, so it’s a small revenge.
- She’s late for school. ~ The review asks \`¿Llego tarde?\`, “am I late,” and that’s about the writer.
- She has a low bed. ~ The clock is perfect for people with \`una cama muy baja\`, but nothing says what hers is like. What she gets with it is a broom.
`
