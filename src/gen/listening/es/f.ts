// Short talks and messages, with the point asked before the details.

import { skill, type Unit } from '../kit.ts'

export const TALKS: Unit = {
  title: 'Short talks and messages',
  skills: [
    skill({
      id: 'hear.es.voicemail', title: 'A voicemail',
      idea: 'Most voicemails go the same way: who it is, why they’re calling, and what you should do. The first time through, listen only for why. Let the names and numbers go by. Then play it again for the detail you need. The thing to do often comes near the end, after ‹por favor› or ‹si puedes›.',
      hint: 'First time through, listen only for why they’re calling.',
      examples: ['Soy Marta, de la escuela. = This is Marta, from the school.', 'Llámeme cuando pueda. = Call me when you can.'],
      lines: `
        «Le llamo de» la oficina de la escuela. = I’m calling from the school office. # ‹Le llamo de›: who’s calling comes first.
        w Le llamaron de la oficina de la escuela. | La llamo a la oficina de la escuela.
        «Devuélveme la llamada» cuando puedas. = Call me back when you can. # ‹Devolver› is to give back. Here it’s the call.
        m I’ll call you back when I can. | Give me back my phone when you can. | Thanks for calling me back.
        Deje su mensaje «después del tono». = Leave your message after the tone. # ‹Después del›, after the. ‹Antes del› would be before the.
        w Deje su mensaje antes del tono. | Dejé mi mensaje después del tono.`,
      talks: `
        @ A voicemail
        Buenos días. Este mensaje es para la familia Molina.
        Le llamo de la clínica dental Sonrisas.
        Su cita del jueves a las cuatro se canceló, porque el doctor está enfermo.
        Tenemos lugar el viernes a las diez de la mañana, o el lunes a las cinco.
        Por favor, llámenos hoy antes de las seis para decirnos qué día prefiere.
        Gracias, y que tenga buen día.
        ? Why did they call? | To change an appointment | To say nobody came on Thursday | To give the results of a visit | To ask for a payment # ‹Su cita del jueves se canceló›, and then two other days.
        ? What’s the problem with Thursday? | The doctor is sick | The office is closed that day | The family canceled | Four o’clock is taken # ‹Porque el doctor está enfermo.›
        ? What should the family do by six? | Call and pick a day | Come to the office | Send a message | Call the doctor at home # ‹Llámenos hoy antes de las seis para decirnos qué día prefiere.›

        @ A voicemail
        Hola, soy Mariana. Creo que dejé mi chamarra en tu casa anoche.
        Es azul, con una capucha gris, y debe estar en el sillón de la sala.
        La necesito mañana, porque va a hacer mucho frío.
        Si la encuentras, ¿me la puedes llevar a la escuela?
        Yo llego temprano, como a las siete y media.
        Si no la ves, no te preocupes. A lo mejor se quedó en el carro de mi mamá.
        ¡Gracias!
        ? What does Mariana want? | Help getting a jacket back | To borrow a jacket for tomorrow | A ride to school | To come over again tonight # ‹Dejé mi chamarra en tu casa›, and ‹¿me la puedes llevar?›
        ? What does the jacket look like? | Blue, with a gray hood | Gray, with a blue hood | Blue, with gray sleeves | Gray all over # ‹Es azul, con una capucha gris.›
        ? If it isn’t in the living room, where could it be? | In a car | At school | In another bedroom | On a bus # ‹A lo mejor se quedó en el carro de mi mamá.›

        @ A voicemail
        Buenas tardes, le llamo del taller de bicicletas.
        Su bici ya está lista. Cambiamos las dos llantas y ajustamos los frenos.
        También encontramos un problema con la cadena, pero no quisimos cambiarla sin preguntarle.
        Una cadena nueva cuesta doscientos ochenta pesos.
        Si quiere que la cambiemos, la bici estaría lista mañana.
        Si no, puede pasar por ella hoy mismo. Cerramos a las siete.
        ? What does the shop want? | A decision about the chain | Payment before seven | More time for the brakes | The bike picked up by noon # They didn’t want to change the chain ‹sin preguntarle›.
        ? What have they already done? | Changed the tires and adjusted the brakes | Changed the chain and the tires | Changed the brakes and the chain | Only looked it over # ‹Cambiamos las dos llantas y ajustamos los frenos.›
        ? If the answer is yes, when will it be ready? | Tomorrow | Today at seven | In two days | Next week # ‹Si quiere que la cambiemos, la bici estaría lista mañana.›`,
    }),
    skill({
      id: 'hear.es.directions', title: 'Getting there',
      idea: 'Directions are a list, so take them one stop at a time. The verbs come first in each step: ‹sigue›, ‹dobla›, ‹cruza›, ‹sube›. Then a landmark. ‹Derecho› is straight ahead. ‹A la derecha› is to the right. One vowel sends you another way. Draw it with a finger while you listen.',
      hint: 'One step at a time: a verb, then a landmark.',
      examples: ['Cruza el puente. = Cross the bridge.', 'Está a dos cuadras. = It’s two blocks away.'],
      lines: `
        «Sigue derecho» dos cuadras más. = Keep going straight for two more blocks. # ‹Derecho›, with an o, is straight ahead.
        w Sigue a la derecha dos cuadras más. | Sigue derecho doce cuadras más.
        m Turn right in two blocks. | Go back two blocks. | Keep to the right for two more blocks.
        «Da vuelta a la derecha» en la iglesia. = Turn right at the church. # ‹Dar vuelta› is to turn, in Mexico and beyond.
        w Da la vuelta a la iglesia. | Da vuelta a la izquierda en la iglesia.
        m Go around the church. | Turn left at the church. | Go straight past the church.
        «Queda enfrente de» la estación. = It’s across from the station. # ‹Quedar› is also where a place is.
        w Queda atrás de la estación. | Queda adentro de la estación.`,
      talks: `
        @ Someone giving directions
        Mira, la panadería está cerca.
        Sal de la escuela y camina hasta el semáforo.
        Ahí cruza la avenida y dobla a la izquierda.
        Vas a pasar un banco y una farmacia con un letrero verde.
        La panadería está en la siguiente esquina, enfrente del parque.
        Si llegas a la gasolinera, ya te pasaste.
        ? Where do these directions go? | To a bakery | To a pharmacy | To a park | To a gas station # ‹La panadería está cerca.› The rest are things to pass.
        ? What do you do at the light? | Cross, and turn left | Turn left without crossing | Cross, and turn right | Cross, and go straight # ‹Cruza la avenida y dobla a la izquierda.›
        ? How would you know you’ve gone too far? | You’d see a gas station | You’d see a green sign | You’d pass a bank | You’d get to the park # ‹Si llegas a la gasolinera, ya te pasaste.›

        @ Someone giving directions
        Para llegar al museo, toma el metro hacia el norte.
        Son cuatro estaciones. Te bajas en la que se llama Jardines.
        No salgas por la puerta principal, porque están arreglando la calle.
        Busca la salida que dice Biblioteca y sube las escaleras.
        Cuando salgas, camina dos cuadras a la derecha, y ahí está.
        Los martes no abre, así que no vayas mañana.
        ? How will this person get to the museum? | By subway, then on foot | By bus, then on foot | On foot all the way | By subway to the door # ‹Toma el metro›, and then ‹camina dos cuadras›.
        ? Which way out of the station? | The one marked Library | The main door | The one on the right | Any of them # ‹Busca la salida que dice Biblioteca.›
        ? What day is it when this is said? | Monday | Tuesday | Wednesday | Sunday # ‹Los martes no abre, así que no vayas mañana.› So tomorrow is Tuesday.

        @ Someone at a front desk
        La oficina de la directora está en el segundo piso.
        Suba por las escaleras del fondo, porque el elevador no funciona.
        Arriba, siga el pasillo hasta el final.
        La primera puerta es la sala de maestros. No es ahí.
        La oficina es la puerta roja, a mano izquierda.
        Toque antes de entrar, porque la directora tiene visitas.
        ? Where is the person going? | To the principal’s office | To the teachers’ room | To a classroom | To the front door # ‹La oficina de la directora›, from the first line on.
        ? Why the stairs? | The elevator isn’t working | They’re closer | The elevator is for teachers | It’s only one floor # ‹Porque el elevador no funciona.›
        ? What should the person do at the red door? | Knock | Go right in | Go on to the next one | Ring and wait outside # ‹Toque antes de entrar.› ‹Tocar› is to knock.`,
    }),
    skill({
      id: 'hear.es.change', title: 'A change of plans',
      idea: 'When plans change, you hear the old one first and then the new one. The old plan comes in the past: ‹íbamos a›, ‹era el viernes›. Then a ‹pero›, or a ‹mejor›, and the plan that counts. So don’t write down the first time you hear. Wait for the turn. Then ask what stays as it was.',
      hint: 'Wait for ‹pero› or ‹mejor›. What comes after it is the plan now.',
      examples: ['Iba a ir, pero ya no. = I was going to go, but not anymore.', 'Mejor nos vemos el lunes. = Let’s meet on Monday instead.'],
      lines: `
        Al final «no vamos a poder». = We won’t be able to after all. # ‹No vamos a poder›, we aren’t going to be able. ‹Al final›, in the end.
        w Al final no van a poder. | Al final sí vamos a poder.
        m We’ll be able to in the end. | We can’t find the end. | They won’t be able to after all.
        «En vez de» salir, vemos una película aquí. = Instead of going out, we’ll watch a movie here. # ‹En vez de›, in place of: that’s the plan that’s gone.
        w Antes de salir, vemos una película aquí. | En vez de salir, vemos una película ahí.
        m Before we go out, we’ll watch a movie here. | After the movie, we’ll go out. | We’ll go out to see a movie.
        «Quedamos en» vernos a las cinco. = We agreed to meet at five. # ‹Quedar en›, to settle on something together.
        w Quedamos en vernos a las quince. | Quieren vernos a las cinco.`,
      talks: `
        @ A message from a friend
        Oye, hay un cambio para el sábado.
        Íbamos a jugar en el parque a las diez, pero la cancha está ocupada toda la mañana.
        Entonces vamos a jugar en la escuela de mi primo, a las cuatro.
        Lleva agua, porque ahí no venden nada.
        Ah, y avísale a Teo, que no tiene mi número nuevo.
        ? What’s changed about the game? | The place and the time | The day and the time | Only the time | Only the place # From the park at ten to a school at four. It’s still Saturday.
        ? Why did it change? | The court is taken all morning | The park is closed on Saturday | It’s going to rain | Nobody wants to get up early # ‹La cancha está ocupada toda la mañana.›
        ? What does the listener have to do? | Bring water and tell Teo | Bring a ball and tell Teo | Buy water at the school | Give Teo a new phone number # ‹Lleva agua›, and ‹avísale a Teo›.

        @ A message from a parent
        Al final no vamos a cenar en el restaurante.
        Tu tía sale tarde del trabajo y no alcanza a llegar.
        Mejor compramos pollo y comemos en su casa, como a las nueve.
        Tú encárgate del postre, pero que no tenga nueces, porque tu prima es alérgica.
        Yo paso por ti a las ocho y media. ¡No te duermas!
        ? Where will they eat? | At the aunt’s house | At the restaurant | At home | Where the aunt works # ‹Mejor compramos pollo y comemos en su casa.›
        ? Why not the first plan? | The aunt gets off work late | The restaurant is full | Someone is allergic | Chicken is cheaper # ‹Tu tía sale tarde del trabajo.›
        ? What matters about the dessert? | It can’t have nuts | It has to be ready by nine | It should be for four people | The aunt wants to make it # ‹Que no tenga nueces, porque tu prima es alérgica.›

        @ A teacher to the class
        Buenas tardes a todos.
        La excursión al volcán era este viernes, pero el camino está cerrado por la lluvia.
        No la cancelamos: la pasamos al viernes de la próxima semana.
        El permiso que ya firmaron sirve igual. No hay que firmar otro.
        Este viernes hay clases normales, así que traigan sus libros.
        La salida sigue siendo a las seis y media de la mañana.
        ? What’s happened to the trip? | It’s a week later | It’s off | It’s going somewhere else | It’s leaving later in the day # ‹La pasamos al viernes de la próxima semana.›
        ? What about the permission slips? | The signed ones still work | Everyone needs a new one | They’re due this Friday | Only some were signed # ‹El permiso que ya firmaron sirve igual.›
        ? What happens this Friday? | Regular classes | The trip | No school | A meeting about the trip # ‹Este viernes hay clases normales.›`,
    }),
    skill({
      id: 'hear.es.announcement', title: 'An announcement',
      idea: 'Announcements are stiff and formal, and they come once, with an echo. They say who it’s for, ‹atención, pasajeros›, then the news, then what you may do. You don’t need all of it. Is it for you? What’s changed? Is there a number to catch? ‹Favor de› and ‹se les informa› are only polite ways in.',
      hint: 'Is it for you, and what’s different from usual?',
      examples: ['Estimados clientes, buenas tardes. = Dear customers, good afternoon.', 'Favor de esperar aquí. = Please wait here.'],
      lines: `
        «Se les informa que» el elevador no funciona. = Please note that the elevator isn’t working. # ‹Se les informa que›, you’re informed that. The news comes after it.
        w Se les informa que el elevador ya funciona. | Se le informa que el elevador no funciona.
        m The elevator is working again. | Please tell us if the elevator isn’t working. | Only some people may use the elevator.
        «Favor de no tocar» las piezas. = Please don’t touch the pieces. # ‹Favor de no›, and the plain verb: that’s how signs and speakers say don’t.
        w Favor de no sacar las piezas. | Favor de tocar las piezas.
        La salida «está al fondo». = The exit is at the back. # ‹Al fondo›, at the far end.
        w La salida está enfrente. | La entrada está al fondo.
        m The exit is closed. | The exit is on the lower floor. | The entrance is at the back.`,
      talks: `
        @ An announcement at a station
        Atención, pasajeros.
        El tren con destino a San Jacinto, programado para las tres y cuarto, saldrá con cuarenta minutos de retraso.
        También cambió de andén: ahora sale del andén seis, y no del dos.
        Los pasajeros que prefieran no esperar pueden cambiar su boleto sin costo en la taquilla.
        Les pedimos una disculpa por las molestias.
        ? What’s the news? | A train is late and leaves from another platform | A train is early and leaves from platform two | A train isn’t running, and tickets are refunded | A train is full, and another one is coming # ‹Con cuarenta minutos de retraso›, and ‹cambió de andén›.
        ? Which platform is it now? | Six | Two | Three | Seven # ‹Ahora sale del andén seis, y no del dos.›
        ? What can people do if they don’t want to wait? | Change their ticket for free | Get their money back | Pay a little and change their ticket | Take the bus # ‹Pueden cambiar su boleto sin costo.›

        @ An announcement in a store
        Estimados clientes, la tienda cierra en quince minutos.
        Por favor, pasen a las cajas con sus compras.
        Hoy solo están abiertas las cajas uno y cuatro.
        La panadería ya cerró, pero todo el pan empacado está a mitad de precio.
        Mañana, por ser día festivo, abrimos a las once.
        Gracias por su visita, y buenas noches.
        ? What are shoppers asked to do? | Go and pay | Leave their bags at the front | Try the bakery | Come back in fifteen minutes # ‹Pasen a las cajas con sus compras.› The store is closing.
        ? What’s half price? | Bread that’s already packed | Everything at the bakery | Everything in the store | Bread, but only tomorrow # ‹Todo el pan empacado está a mitad de precio.›
        ? What about tomorrow? | The store opens at eleven | The store is closed | The store closes at eleven | It’s a day like any other # ‹Mañana, por ser día festivo, abrimos a las once.›

        @ The morning news at a school
        Buenos días, estudiantes.
        Se encontró una calculadora negra en la cafetería.
        Si es tuya, pasa a la oficina y di qué nombre tiene escrito atrás.
        El club de ajedrez busca dos jugadores más. No hace falta experiencia.
        Se reúnen los miércoles, después de clases, en el salón doce.
        Por último, hoy no hay agua en el segundo piso. Usen los baños de abajo.
        ? What kind of announcement is it? | Several short pieces of news | A warning about something stolen | An invitation to a tournament | A change in the day’s classes # A calculator, a club, and the water: three things.
        ? How does the owner get the calculator back? | By saying what name is on it | By going to the cafeteria | By saying what color it is | By asking the chess club # ‹Di qué nombre tiene escrito atrás.›
        ? What’s true of the chess club? | Beginners can join | It meets every day | It’s full | It meets at lunch # ‹No hace falta experiencia›, no experience needed.`,
    }),
    skill({
      id: 'hear.es.story', title: 'A story',
      idea: 'A story has a scene and then a turn. The scene is in ‹-aba› and ‹-ía›: it was dark, we were asleep. The turn comes with a verb that ends strong: ‹oyó›, ‹abrió›. ‹De repente›, ‹por fin› and ‹resulta que› tell you something’s coming. If you lose the thread, wait for the next one of those.',
      hint: 'Wait for the turn: ‹una noche›, ‹de repente›, ‹por fin›.',
      examples: ['Era de noche y nevaba. = It was night, and it was snowing.', 'De pronto, alguien tocó. = Suddenly someone knocked.'],
      lines: `
        «De repente» se apagó todo. = Suddenly everything went dark. # ‹De repente›: here comes the turn. ‹Apagarse› is to go out.
        w De repente se calló todo. | De repente apagué todo.
        m Everything went dark little by little. | Someone turned everything back on. | Suddenly everything fell down.
        «Resulta que» era mi propia mochila. = It turns out it was my own backpack. # ‹Resulta que› opens the surprise.
        w Resulta que era tu propia mochila. | Resulta que no era mi mochila.
        «Al final» nadie se enojó. = In the end, nobody got angry. # ‹Al final›, in the end: here’s how it came out.
        w Al final nadie se quedó. | Al final alguien se enojó.
        m In the end, everybody left. | In the end, someone got angry. | Nobody was angry until the end.`,
      talks: `
        @ A story
        El mes pasado se perdió la gata de mi vecina.
        La buscamos por todo el barrio y pusimos letreros en las tiendas.
        Pasó una semana, y nadie llamó.
        Una noche, mi papá oyó un ruido en el garaje.
        Abrió la puerta, y ahí estaba la gata, dormida en una caja de herramientas.
        Mi vecina se rio tanto que lloró.
        ? How did it end? | The cat turned up in the speaker’s garage | Someone called about the signs | The cat came home by herself | The neighbor got another cat # The noise was ‹en el garaje›, and ‹ahí estaba la gata›.
        ? Who found the cat? | The speaker’s dad | The neighbor | The speaker | Someone from a store # ‹Mi papá oyó un ruido›, and ‹abrió la puerta›.
        ? What did the neighbor do? | Laughed so hard that the tears came | Got angry at everyone | Said nothing at all | Cried, because it was too late # ‹Se rio tanto que lloró.›

        @ A story
        Mi primer día en la panadería fue un desastre.
        Llegué tarde, porque tomé el autobús equivocado.
        Después puse sal en vez de azúcar en cien galletas.
        Yo pensaba que me iban a despedir.
        Pero la dueña probó una, se quedó pensando y dijo que con queso sabían bien.
        Las vendimos todas. Ahora las hacemos así cada viernes.
        ? What’s the story about? | A mistake that turned out well | Losing a job on the first day | An old family recipe | Why the bakery closed # The salt was a mistake, and now they make them that way.
        ? Why was the speaker late? | It was the wrong bus | The bus broke down | The alarm didn’t ring | The bakery had moved # ‹Tomé el autobús equivocado.›
        ? What happens to those cookies now? | They make them every Friday | They give them away | They put sugar in them again | They threw them all out # ‹Ahora las hacemos así cada viernes.›

        @ A story
        Un verano fuimos a acampar cerca de un lago.
        La primera noche oímos pasos afuera de la casa de campaña.
        Nadie quería salir. Mi hermano decía que era un oso.
        Por fin, mi mamá prendió la linterna y se asomó.
        Era una vaca, y se estaba comiendo nuestro pan.
        Al otro día desayunamos solo fruta, y mi hermano no volvió a hablar de osos.
        ? What was making the noise? | A cow | A bear | The speaker’s brother | Someone out walking # ‹Era una vaca.› The bear was only the brother’s guess.
        ? Who went to look? | The speaker’s mom | The speaker’s brother | The speaker | Nobody # ‹Mi mamá prendió la linterna y se asomó.›
        ? Why only fruit for breakfast? | The bread was gone | They’d lost the food in the lake | They were out of money | The fire wouldn’t light # ‹Se estaba comiendo nuestro pan.›`,
    }),
  ],
}
