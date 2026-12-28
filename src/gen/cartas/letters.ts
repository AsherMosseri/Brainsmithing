// The twelve emails and messages to answer. The format is at the top of kit.ts.
// The people and places are made up. Nobody who writes an answer here has to
// say anything true about themselves.

import { readLetters } from './kit.ts'

export const LETTERS = readLetters(`
@ familia|1|email|tú|The family you’ll stay with
~ You’re about to spend two weeks with a family in Puebla. Your bus gets in on Saturday at four in the afternoon, and you don’t like fish.
Hola:
Me llamo Lucía Rivas. El sábado llegas a nuestra casa y estamos muy contentos. Somos cuatro: mi {esposo=husband}, mis dos hijos y yo. También hay un perro muy grande que cree que es pequeño.
Tengo dos preguntas. ¿A qué hora llega tu autobús? ¿Y qué comida no te gusta?
Puedes hablarme de tú. En esta casa nadie es muy formal.
^ Un abrazo,|Lucía
! Say when your bus gets in.
! Say what you don’t like to eat.
! Ask one thing about the family or the house.
& She asks for \`tú\` herself: \`Puedes hablarme de tú\`.
? Does it say what time, and on which day?
? Does it say which food, in a friendly way?
? Is there a question in it for Lucía?
? Does it open with a greeting, like \`Hola, Lucía:\`, and close with something warm, like \`Un abrazo\`?
= Hola, Lucía:
= Muchas gracias por tu mensaje. Tengo muchas ganas de conocerlos.
= Mi autobús llega el sábado a las cuatro de la tarde. Como casi de todo, pero no me gusta el pescado.
= Yo también tengo una pregunta: ¿cómo se llama el perro?
= Nos vemos el sábado. Un abrazo,
= Sam
" Tengo muchas ganas de conocerlos :: \`Tener ganas de\` is to feel like doing something, and with \`muchas\` it’s “I’m really looking forward to.” It’s \`conocerlos\` because they’re several.
" Como casi de todo :: “I eat nearly everything.” Said first, it makes the one thing you don’t like sound small.
" Nos vemos el sábado :: “See you Saturday.” Spanish uses the present for a plan that’s settled.

@ planes|1|message|tú|A change of plans
~ You and Dani were going to the park tomorrow. On Sunday you’re free, but only after three. You aren’t in a hurry for the book.
¡Hola! Oye, mañana no puedo ir al parque. Mi hermano tiene un partido y toda la familia va a verlo. ¿Puedes el domingo? ¿A qué hora?
Otra cosa: tengo tu libro. ¿Lo necesitas ya, o te lo doy el domingo?
^ |Dani
! Say that it’s all right.
! Give a time for Sunday.
! Answer about the book.
& Dani is a friend and writes \`tu libro\`.
? Would Dani know that you aren’t upset?
? Is there a time in it, and not just “Sunday”?
? Does it say what to do with the book?
? Does it sound like a message to a friend? It needs no formal greeting, and no sign-off.
= ¡Hola, Dani! No te preocupes, no hay problema.
= El domingo puedo después de las tres. ¿Te queda bien a las tres y media, en la entrada del parque?
= Lo del libro no es urgente. Me lo das el domingo.
= ¡Mucha suerte a tu hermano!
" No te preocupes :: “Don’t worry.” It’s the quickest way to say that a change of plan is fine.
" ¿Te queda bien? :: “Does that suit you?” It’s for a time, a day or a place, and for clothes too.
" Lo del libro :: “The thing about the book.” \`Lo de\` and a noun brings up something you both know about.

@ tarea|1|email|usted|A teacher needs a date
~ You have to give a short talk about a place you like. You can pick the place and the day.
Hola:
Te escribo por tu {presentación=talk, presentation} sobre un lugar que te gusta. Puedes hablar el martes o el jueves. ¿Qué día prefieres?
También necesito saber el tema. ¿De qué lugar vas a hablar?
La presentación dura cinco minutos. Puedes usar fotos, pero no puedes leer un papel todo el tiempo.
Si tienes alguna pregunta, aquí estoy.
^ Saludos,|Profesora Ortega
! Pick a day.
! Say which place you’ll talk about.
! Ask something that you’d want to know about the talk.
& She calls you \`tú\`, and that doesn’t settle what you call her. In much of Latin America a student still says \`usted\` to a teacher. If she asks you for \`tú\`, change to it.
? Does it name one day?
? Does it say which place?
? Is there one clear question for her?
? Does it open with her name, like \`Estimada profesora Ortega:\`, and close politely, like \`Saludos\`?
= Estimada profesora Ortega:
= Gracias por su mensaje. Prefiero hablar el jueves, si es posible.
= Voy a hablar del mercado que está cerca de mi casa. Me gusta porque hay cuarenta tipos de chile y un gato que los {cuida=looks after}.
= Tengo una pregunta: ¿cuántas fotos puedo usar?
= Muchas gracias por su ayuda.
= Saludos,
= Sam
" Estimada profesora Ortega: :: \`Estimada\` is the polite “Dear,” and \`Estimado\` for a man. In Spanish a colon follows the greeting, where English has a comma.
" si es posible :: “If possible.” It leaves her room to say no.
" su mensaje, su ayuda :: \`Su\` is “your” for \`usted\`. With \`tú\` it would be \`tu\`.

@ tienda|2|email|usted|The shop sent the wrong thing
~ You ordered a green backpack. The box has a pair of green swim fins in it, \`unas aletas\`. The order is number 4471.
Buenos días:
Su {pedido=order} número 4471 llegó ayer. ¿Está todo bien?
Si hay algún problema, conteste este correo. Díganos qué pidió y qué recibió. Díganos también qué prefiere: otro {envío=shipment} o la {devolución=refund} de su dinero.
Gracias por comprar en nuestra tienda.
^ Atención al cliente|Tienda Montaña
! Say what you ordered, and what came.
! Choose: the backpack, or your money back.
! Ask what to do with the fins.
& A shop you don’t know, and it writes \`su pedido\` and \`Díganos\`. If you write to everyone there, it’s \`ustedes\`, and that’s right too.
? Could a stranger tell from it what you ordered and what you got?
? Is it clear which of the two you want?
? Does it ask about the fins?
? Is it polite, though the mix-up is theirs? Something like \`Buenas tardes:\` at the top and \`Saludos\` at the end is enough.
= Buenas tardes:
= Ayer llegó mi pedido, número 4471. Pedí una mochila verde, pero recibí unas aletas. Son verdes, pero mis libros no {caben=fit} ahí.
= Prefiero recibir la mochila, por favor. ¿Cuándo puede llegar?
= También quisiera saber qué hago con las aletas. ¿Se las mando por correo?
= Gracias por su ayuda.
= Saludos,
= Sam Rey
" Pedí…, pero recibí… :: “I ordered…, but I got….” Two finished things in the past, side by side, and the whole problem is said.
" quisiera saber :: “I’d like to know.” It’s softer than \`quiero saber\`, and good for any shop or office.
" ¿Se las mando? :: “Shall I send them to you?” \`Le\`, or \`les\` to several people, turns into \`se\` before \`las\`. The present tense offers to do something.

@ club|2|email|ustedes|The photo club wants to know
~ You left your name on a list at the library. You take pictures with your phone. This Thursday you’re busy, and next Thursday you’re free.
¡Hola!
Somos el club de fotografía de la biblioteca. Vimos tu nombre en la lista y nos dio mucho gusto. Nos vemos todos los jueves a las cinco.
¿Vienes este jueves? ¿Tienes cámara, o usas el teléfono? Las dos cosas están bien. La semana pasada, la mejor foto se tomó con un teléfono, y era de un zapato.
Cuéntanos también qué te gusta fotografiar.
^ ¡Hasta pronto!|Ana, Teo y los demás
! Say whether you’re coming this Thursday, and if not, when.
! Say what you take pictures with.
! Say what you like to take pictures of.
& It’s from several people, so it’s \`ustedes\`, for friends as well. If you write to Ana alone, it’s \`tú\`.
? Would they know which Thursday to expect you?
? Does it say camera or phone?
? Does it say what you like to photograph?
? Does it greet all of them, like \`¡Hola a todos!\`, and end in the same light tone as theirs?
= ¡Hola a todos!
= Gracias por su mensaje. Este jueves no puedo, pero voy el próximo.
= No tengo cámara, así que uso el teléfono. Me gusta sacar fotos de puertas viejas. La semana pasada encontré una azul con tres números diferentes.
= ¿Tengo que llevar algo? ¡Nos vemos pronto!
= Sam
" así que :: “So.” It ties a reason to what comes of it: no camera, \`así que uso el teléfono\`.
" sacar fotos :: “To take pictures.” \`Tomar fotos\` is just as good, and more common in some countries.
" ¿Tengo que llevar algo? :: “Do I need to bring anything?” Spanish uses \`llevar\` for taking something to where you aren’t yet.

@ perdon|2|message|tú|Ale waited for you
~ Yesterday you fell asleep on the bus and woke up at the last stop. Your phone had no battery. It took you an hour to get back.
Hola. Ayer te esperé cuarenta minutos en la heladería. Me comí mi helado. Después me comí el tuyo.
¿Qué pasó? ¿Estás bien? Te llamé tres veces.
^ |Ale
! Say you’re sorry.
! Tell what happened.
! Suggest a way to make up for it.
& Ale is a friend and writes \`te esperé\` and \`¿Estás bien?\`
? Is the “sorry” near the top?
? Could Ale follow it: what happened first, and what came next?
? Does it offer something, with a day?
? Does it sound like you’re talking to a friend?
= ¡Ale, perdóname! Estoy bien.
= Ayer me dormí en el autobús. Cuando desperté, estaba en la última parada y mi teléfono no tenía batería. Tardé una hora en volver.
= Llegué a la heladería a las seis, pero ya no estabas.
= ¿Te invito a un helado el sábado? Esta vez te espero yo.
" perdóname :: “Forgive me.” It’s for something that really was your doing. \`Perdón\` alone is enough for bumping into someone.
" Tardé una hora en volver :: “It took me an hour to get back.” It’s \`tardar\`, a time, and \`en\` with a verb.
" ¿Te invito a un helado? :: With \`invitar\`, the one who asks is the one who pays: “Let me get you an ice cream.”

@ biblioteca|2|email|usted|A book you already took back
~ The library says you still have a book. You took it back last Monday, at night. The library was closed, so you put it in the return box by the door, \`el buzón de la entrada\`.
Buenos días:
Según nuestro sistema, usted todavía tiene el libro “Volcanes de América”. Tenía que devolverlo el día 3.
Si ya lo devolvió, díganos cuándo y dónde lo dejó. Si todavía lo tiene, díganos qué día puede traerlo.
Muchas gracias.
^ Biblioteca Central|Préstamos
! Say that you’ve returned it.
! Say when, and where you left it.
! Ask them to look for it again.
& A library writing to someone it doesn’t know: \`usted todavía tiene\`. Whoever reads the answer is \`usted\` too. If you write to everyone there, it’s \`ustedes\`, and that’s right as well.
? Is it plain in the first lines that you don’t have the book?
? Does it give the day and the place?
? Does it ask them to do something, politely?
? Does it have a greeting and a close that would do for an office?
= Buenas tardes:
= Recibí su mensaje sobre el libro “Volcanes de América”. Ya no lo tengo. Lo devolví el lunes pasado, por la noche.
= La biblioteca estaba cerrada, así que lo dejé en el buzón de la entrada. Es un libro grande y rojo, y no cabía muy bien.
= ¿Podría buscarlo otra vez, por favor? Quizás todavía está ahí.
= Gracias por su ayuda.
= Saludos,
= Sam Rey
" Lo devolví el lunes pasado :: “I returned it last Monday.” One finished thing on one day, so it’s the preterite. The closed library is how things were: \`estaba cerrada\`.
" ¿Podría buscarlo otra vez? :: “Could you look for it again?” \`Podría\` asks where \`busque\` would order.
" no cabía muy bien :: “It didn’t fit very well.” \`Caber\` is to fit in a space.

@ refugio|2|email|usted|Helping at an animal shelter
~ You’d like to help at a shelter in the summer. You’re free on Tuesdays and on Saturday mornings. You’ve never worked with animals, but you looked after a neighbor’s dog once.
Buenas tardes:
Gracias por su interés en nuestro {refugio=shelter} de animales. Antes de empezar, queremos saber dos cosas.
¿Qué días puede venir? ¿Ha trabajado alguna vez con animales? No es necesario. Aquí se aprende rápido.
Tenemos perros, gatos y una cabra que sabe abrir puertas.
^ Atentamente,|Teresa Núñez
! Say which days you can come.
! Say what you’ve done with animals, even if it’s little.
! Ask one thing about the shelter.
& You don’t know her, and she writes \`¿Qué días puede venir?\`, so it’s \`usted\`.
? Are there days in it?
? Does it answer honestly about animals, and add something that helps?
? Does it ask her something?
? Does it open like \`Estimada señora Núñez:\` and close like \`Atentamente\` or \`Saludos\`?
= Estimada señora Núñez:
= Gracias por su respuesta. Puedo ir los martes y los sábados por la mañana.
= Nunca he trabajado con animales, pero el verano pasado cuidé al perro de una vecina. Era muy viejo y muy {terco=stubborn}, y al final nos hicimos buenos amigos.
= ¿A qué hora empiezan? También me gustaría saber qué hacen con la cabra.
= Atentamente,
= Sam Rey
" Nunca he trabajado con animales :: “I’ve never worked with animals.” \`He trabajado\` covers your life up to now. The dog has its own time, \`el verano pasado\`, so that’s \`cuidé\`.
" me gustaría saber :: “I’d like to know.” It turns a direct question into a polite one.
" Atentamente :: A formal close, like “Sincerely.” \`Saludos\` is a step less formal, and never wrong here.

@ llave|3|email|usted|The landlord and the kitchen tap
~ The tap in your kitchen drips day and night. There’s a pot under it. Someone’s home on Friday from two o’clock on.
Buenas tardes:
Ya hablé con el {plomero=plumber}. Puede ir el miércoles por la mañana o el viernes por la tarde. ¿Cuándo hay alguien en casa?
Dígame también cómo está la {llave=tap}. ¿{Gotea=drips, is dripping} todo el tiempo, o solo cuando la abren? Es para que el plomero lleve las piezas correctas.
^ Saludos,|Rogelio Salas
! Pick a day, and say from what time.
! Say what the tap does.
! Ask how long the work will take.
& A landlord, and he writes \`Dígame\`. With someone you see every week, \`tú\` might come later, once he starts it.
? Does it give one day and a time?
? Would the plumber know what to bring?
? Does it ask how long it takes?
? Does it open like \`Buenas tardes, señor Salas:\` and close politely?
= Buenas tardes, señor Salas:
= Gracias por avisarme. El viernes hay alguien en casa a partir de las dos.
= La llave gotea todo el tiempo, de día y de noche. Pusimos una {olla=pot} debajo, y se llena cada tres horas. También sale agua por abajo cuando la abrimos.
= ¿Sabe cuánto tiempo va a tardar el plomero? Es para que alguien se quede en casa.
= Saludos,
= Sam Rey
" Gracias por avisarme :: “Thanks for letting me know.” \`Avisar\` is to tell someone in time. After \`por\` the verb is in the infinitive.
" a partir de las dos :: “From two o’clock on.” It works with days and prices too.
" para que alguien se quede en casa :: “So that someone stays home.” After \`para que\` the verb is always in the subjunctive: \`quede\`.

@ plantas|3|note|usted|Eleven plants, and one with a name
~ A note under your door from an older neighbor. You can help, but on Sunday you won’t be in town.
Buenos días:
Soy Amparo, del segundo piso. El viernes me voy ocho días a casa de mi hermana, y necesito que alguien {riegue=water (the plants)} mis plantas. Son once.
¿Usted podría ayudarme? Si puede, dígame qué día quiere venir por la llave. Si no puede, no se preocupe, pero dígamelo también.
Una cosa más: la planta grande de la entrada se llama Rodolfo. Le gusta que le hablen.
^ Muchas gracias,|Amparo Leal
! Say whether you can do it.
! Say when you’ll come for the key.
! Tell her about Sunday, and what you’d do about it.
& She’s older, you hardly know each other, and she writes \`¿Usted podría ayudarme?\`
? Is the yes or the no easy to find?
? Does it say when you’ll come by?
? Does it say what happens to the plants on Sunday?
? Does it greet her by name, like \`Buenos días, señora Leal:\`, and end kindly?
= Buenos días, señora Leal:
= Con mucho gusto. Puedo pasar por la llave mañana a las seis, si está usted en casa.
= Solo hay un problema: el domingo no voy a estar aquí. ¿Está bien si riego las plantas el sábado por la noche?
= Dígame también cuánta agua necesita cada una, para que no me equivoque. ¿Y de qué le gusta hablar a Rodolfo?
= Buen viaje,
= Sam, del cuarto piso
" Con mucho gusto :: “Gladly.” It’s a warm yes that suits someone you call \`usted\`.
" pasar por la llave :: “To come by for the key.” In Latin America, \`por\` is all it takes to say what you’re coming to get.
" ¿Está bien si…? :: “Is it all right if…?” With \`si\` and the plain present, it asks for leave without fuss.

@ sorpresa|3|message|tú|A surprise for someone who suspects
~ Your cousin Abril is planning a surprise party for your grandmother. You can be there at five. You’d rather not carry a cake on the bus.
¡Hola! El sábado es la fiesta de la abuela, y no quiero que se entere. Necesito que vengas a las cinco, una hora antes que ella. ¿Puedes?
¿Qué prefieres traer: el pastel, los {globos=balloons} o la música?
Y otra cosa. La abuela sospecha algo. Es posible que te llame para preguntarte qué vas a hacer el sábado. ¿Qué le vas a decir?
^ |Abril
! Say whether you can be there at five.
! Choose what you’ll bring.
! Say what you’ll tell your grandmother if she calls.
& Abril is your cousin and writes \`¿Puedes?\`
? Does it answer about the time?
? Does it name one of the three things?
? Is there a story for your grandmother?
? Does it sound like family?
= ¡Hola, Abril! Claro que sí, llego a las cinco.
= Prefiero llevar los globos. No creo que el pastel llegue entero si va conmigo en el autobús.
= Si la abuela me llama, le digo que tengo que estudiar todo el día. No quiero que sospeche más, así que mi sábado va a sonar muy aburrido.
= Te aviso cuando salga de casa. ¡Nos vemos el sábado!
" Prefiero llevar los globos :: Abril writes \`traer\`, because she’s where the party is. You aren’t there yet, so you answer with \`llevar\`.
" No creo que el pastel llegue entero :: “I don’t think the cake will get there in one piece.” After \`no creo que\` comes the subjunctive: \`llegue\`.
" Claro que sí :: “Of course.” It’s a yes with no doubt in it.

@ perro|3|email|usted|A complaint about a dog you don’t have
~ You live in 2A. You have no dog. The barking comes from 4B, and it keeps you awake too.
Estimado vecino:
Le escribo porque su perro {ladra=barks} todas las noches entre las dos y las tres. Entiendo que los animales hacen ruido, pero yo me levanto a las cinco.
¿Por qué ladra tanto? ¿Y qué piensa hacer usted? Le pido que me conteste pronto.
^ Atentamente,|Hilda Cárdenas, 3A
! Tell her, kindly, that the dog isn’t yours.
! Say that you hear it too.
! Suggest something to do about it.
& She’s a neighbor you don’t know, and she’s upset. She writes \`su perro\` and \`¿qué piensa hacer usted?\`
? Is it clear, and still kind, that you have no dog?
? Would she feel that you’re on the same side?
? Does it propose one real step?
? Does it open like \`Estimada señora Cárdenas:\` and close like \`Atentamente\` or \`Saludos\`?
= Estimada señora Cárdenas:
= Siento mucho que no pueda dormir. Yo también oigo al perro todas las noches. Sin embargo, no es mío: en mi casa solo hay un {pez=fish}, y es muy callado.
= Creo que los {ladridos=barking} vienen del 4B. Quizás el perro se siente solo cuando sus {dueños=owners} trabajan de noche.
= ¿Qué le parece si hablamos con ellos el sábado por la mañana? Es mejor que no vaya usted sola.
= Saludos,
= Sam Rey, 2A
" Siento mucho que no pueda dormir :: “I’m so sorry that you can’t sleep.” It’s about how you feel, so what follows \`que\` is in the subjunctive: \`pueda\`.
" Sin embargo :: “However.” It lets you disagree after you’ve agreed with something.
" ¿Qué le parece si hablamos…? :: “How about if we talk…?” It proposes something and leaves her the last word.
`)
