// Words that run together.

import { skill, type Unit } from '../kit.ts'

export const TOGETHER: Unit = {
  title: 'Words that run together',
  skills: [
    skill({
      id: 'hear.es.slide', title: 'Los otros, un amigo',
      idea: 'Spanish doesn’t stop between words.\nWhen a word ends in a consonant and the next starts with a vowel, the consonant slides over. ‹Los otros› sounds like “lo-so-tros,” and ‹un amigo› like “u-na-mi-go.”\nSo a word you know can seem to start with the wrong letter. Give that first sound back to the word before.',
      hint: 'If a word seems new, give its first sound back to the word before it.',
      examples: ['Los amigos de Ana llegan hoy. = Ana’s friends get here today.', 'Un árbol se cayó en el patio. = A tree fell down in the yard.'],
      lines: `
        «Los otros» ya se fueron a casa. = The others have already gone home. # ‹Los otros› sounds like one word, “losotros.”
        w Nosotros ya nos fuimos a casa. | El otro ya se fue a casa.
        m We’ve already gone home. | The other one has gone home. | The others are still at home.
        Tengo «un examen» a primera hora. = I have a test first thing in the morning. # The n of ‹un› starts the next beat: “u-ne-xa-men.”
        w Tengo unos exámenes a primera hora. | Tengo un examen a última hora.
        «Mis hermanas» estudian en Bogotá. = My sisters study in Bogotá. # The h is silent, so the s of ‹mis› slides right past it.
        w Mi hermana estudia en Bogotá. | Mis hermanos estudian en Bogotá.
        m My sister studies in Bogotá. | My brothers study in Bogotá. | My sisters used to study in Bogotá.
        Pon «los huevos» en el refrigerador. = Put the eggs in the refrigerator. # ‹Los huevos› can sound like ‹los nuevos›. The h is silent, and the n would be yours to hear.
        w Pon los nuevos en el refrigerador. | Pon el huevo en el refrigerador.
        ¿«Quieres agua» o jugo? = Do you want water or juice? # “Quiere-sagua”: the s belongs to ‹quieres›.
        w ¿Quieren agua o jugo? | ¿Quiere agua o jugo?
        «El avión» sale con retraso. = The plane is leaving late. # “E-lavión.” The l starts the second beat.
        w El camión sale con retraso. | Los aviones salen con retraso.
        «Con eso» alcanza para todos. = That’s enough for everyone. # “Co-neso.” There’s no word “neso,” so the n goes back.
        m That isn’t enough for anyone. | There’s enough cheese for everyone. | Everyone gets one of those.
        Vamos a salir «por atrás». = We’re going to go out the back. # “Po-ratrás.”
        m We’re going to go out later. | We’re going to go out the front. | We’re going to leave it for later.
        Nos vemos «en el otro» edificio. = See you in the other building. # Three small words in one breath: “e-ne-lo-tro.”
        w Nos vemos en otro edificio. | Nos vemos en nuestro edificio.
        m See you in another building. | See you in our building. | See you outside the building.`,
    }),
    skill({
      id: 'hear.es.same-vowel', title: 'Va a ir, la abuela',
      idea: 'When a word ends in the vowel that starts the next one, the two become one, a little longer. ‹La abuela› sounds like “labuela.”\nA whole word can hide that way. ‹Va a ir› sounds like “va ir,” and the ‹a› is still there.\nIf a sentence needs an ‹a› and you didn’t hear one, it’s probably inside its neighbor.',
      hint: 'Look for a small ‹a› hiding between two other vowels.',
      examples: ['Va a haber mucha gente. = There are going to be a lot of people.', 'La amiga de Leo es de Chile. = Leo’s friend is from Chile.'],
      lines: `
        Mi mamá «va a hacer» sopa. = My mom is going to make soup. # Three a’s in a row, ‹va a ha-›, and you hear one long one.
        w Mi mamá iba a hacer sopa. | Mi mamá va a cenar sopa.
        m My mom made soup. | My mom was going to make soup. | My mom wants some soup.
        ¿Quién «va a ir» contigo? = Who’s going to go with you? # It sounds like “va ir.” Going to do something always has an ‹a›.
        w ¿Quién iba a ir contigo? | ¿Quién va a vivir contigo?
        «La abuela» de Nico cumple ochenta años. = Nico’s grandmother is turning eighty. # ‹La abuela›: “labuela.”
        w El abuelo de Nico cumple ochenta años. | La abuela de Nico cumple noventa años.
        Mi vecina «ama a» su perro como a un hijo. = My neighbor loves her dog like a child. # Someone you love takes an ‹a›, even a dog. Here it melts into ‹ama›.
        m My neighbor’s son loves her dog. | My neighbor’s dog is afraid of her son. | My neighbor wants a dog and a child.
        Subí «hasta arriba» sin parar. = I went all the way up without stopping. # “Hastarriba.” The two a’s share one beat.
        w Subió hasta arriba sin parar. | Subí hasta arriba sin hablar.
        La farmacia «está abierta» hoy. = The pharmacy is open today. # ‹Está abierta› has one long a in the middle.
        w La farmacia estaba abierta hoy. | La farmacia está cerrada hoy.
        «Para abrir», jala la puerta. = To open it, pull the door. # “Parabrir.” ‹Jalar› is to pull.
        m To open it, push the door. | To close it, pull the door. | Stop and open the door.
        No «me he enterado» de nada. = I haven’t heard about any of it. # ‹Me he en-›: three e’s, and one long sound.
        w No me enteré de nada. | No me ha entregado nada.
        m I haven’t handed anything in. | I’m not interested in any of it. | Nobody has heard about it.
        «Una amiga» me prestó este libro. = A friend lent me this book. # “Unamiga.” An a at the end of ‹amiga› says it’s a girl or a woman.
        w Un amigo me prestó este libro. | Una amiga me prestó ese libro.`,
    }),
    skill({
      id: 'hear.es.glide', title: 'Lo he hablado, me imagino',
      idea: 'Two different vowels that meet glide into one beat. ‹Me imagino› sounds like “meimagino,” and ‹lo hice› like “loice.”\nAn h is never heard, so it won’t warn you.\nThe small word before the verb is the one that gets lost. Say the verb to yourself, then ask what stood in front of it.',
      hint: 'Find the verb, then ask what small word is stuck to its front.',
      examples: ['Te invito a mi casa. = I’m inviting you to my house.', 'No he oído nada. = I haven’t heard anything.'],
      lines: `
        Ya «lo he hablado» con mi jefe. = I’ve already talked about it with my boss. # ‹Lo he ha-›: two silent h’s and three vowels, all in one glide.
        w Ya lo hablé con mi jefe. | Ya lo ha hablado con mi jefe.
        «Me imagino» que están cansados. = I imagine they’re tired. # “Meimagino.”
        w Se imagina que están cansados. | Me imagino que está cansado.
        «Lo hice» en cinco minutos. = I did it in five minutes. # “Loice.” The end of the verb says who: ‹hice›, I did.
        w Lo hizo en cinco minutos. | Los hice en cinco minutos.
        m He or she did it in five minutes. | I’ll do it in five minutes. | I did them in five minutes.
        «Te espero» aquí afuera. = I’ll wait for you out here. # “Tespero.” The e’s join up.
        w Te esperó aquí afuera. | Lo espero aquí afuera.
        ¿«Qué hora es» en Lima? = What time is it in Lima? # “Keoraes.” Three words, and nothing between them.
        w ¿Qué hora era en Lima? | ¿A qué hora es en Lima?
        «No ha empezado» la película. = The movie hasn’t started. # ‹No ha em-›: o, a and e, in one glide.
        w Ya ha empezado la película. | No empezó la película.
        m The movie has already started. | The movie isn’t over yet. | They didn’t like the movie.
        «Se me olvidó» el paraguas en el taxi. = I forgot my umbrella in the taxi. # “Semeolvidó.” Two small words, then the verb.
        w Se te olvidó el paraguas en el taxi. | Se le olvidó el paraguas en el taxi.
        m I found an umbrella in the taxi. | You forgot your umbrella in the taxi. | I don’t need an umbrella in the taxi.
        Mi vecina «toca el» piano muy bien. = My neighbor plays the piano very well. # “Tocael.” The a of the verb runs into ‹el›.
        w Mi vecino toca el piano muy bien. | Mi vecina tocaba el piano muy bien.
        «Todo el mundo» lo sabe. = Everyone knows it. # “Todoelmundo” is said as one word, and it means everyone.
        m Nobody knows it. | They all learned it in school. | It’s known in half the world.`,
    }),
    skill({
      id: 'hear.es.al-del', title: 'El, al, del',
      idea: '‹A› and ‹el› make ‹al›. ‹De› and ‹el› make ‹del›.\nThe three differ by one sound at the front, and nobody leans on it. But ‹del vecino› is the neighbor’s, and ‹al vecino› is to the neighbor.\nListen for the very start: a vowel, or a soft d. With a woman or a thing that takes ‹la›, both words stay whole: ‹a la›, ‹de la›.',
      hint: 'Listen to the first sound: a soft d says from or of, and a plain ‹al› says to.',
      examples: ['Le escribo al profesor. = I’m writing to the teacher.', 'Es la oficina del profesor. = It’s the teacher’s office.'],
      lines: `
        Dale el agua «al perro». = Give the water to the dog. # ‹Al perro›, to the dog. ‹Del perro› would be the dog’s water.
        w Dale el agua del perro. | Dale el agua a los perros.
        m Give them the dog’s water. | Give the dogs some water. | Take the water away from the dog.
        El carro «del vecino» está en mi lugar. = The neighbor’s car is in my spot. # ‹Del›: of the. The d is soft, almost a breath.
        w El carro de la vecina está en mi lugar. | El carro del vecino está en su lugar.
        Vamos «al centro» en bici. = We’re going downtown by bike. # ‹Al› says where to. ‹Del› would say where from.
        w Venimos del centro en bici. | Vamos por el centro en bici.
        La puerta «del baño» no cierra. = The bathroom door doesn’t close. # ‹Del baño›: of the bathroom.
        w La puerta del patio no cierra. | La puerta de al lado no cierra.
        «El del» sombrero es mi tío. = The one in the hat is my uncle. # ‹El del sombrero›, the one of the hat: the one who has it on.
        m The hat is my uncle’s. | My uncle lost his hat. | My uncle sells hats.
        Nos sentamos «al lado del» señor alto. = We sat down next to the tall man. # ‹Al lado del›: both of them, one word apart.
        w Nos sentamos al lado de la señora alta. | Nos sentamos atrás del señor alto.
        m We sat down behind the tall man. | The tall man sat far from us. | We sat down next to the tall woman.
        «El agua del» mar está fría hoy. = The water in the sea is cold today. # “El-agua-del-mar” goes by as one piece.
        w El agua del bar está fría hoy. | El agua del mar estaba fría hoy.
        Cuéntame «del viaje». = Tell me about the trip. # ‹Contar de› is to tell about.
        w Cuéntame de los viajes. | Cuéntale del viaje.
        m Count me in for the trip. | I’ll tell you about the trip. | Tell them about the trip.
        El camión «al aeropuerto» sale cada media hora. = The bus to the airport leaves every half hour. # ‹Al› before a vowel: “a-laeropuerto.” ‹Camión› is a bus in Mexico.
        w El camión del aeropuerto sale cada media hora. | El camión al aeropuerto sale en media hora.
        m The bus from the airport leaves every half hour. | The bus to the airport leaves in half an hour. | The truck gets to the airport in half an hour.`,
    }),
    skill({
      id: 'hear.es.chunks', title: '¿Qué vas a hacer?',
      idea: 'Some strings of words come up so often that people say them as one. ‹¿Qué vas a hacer?› is nearly “kevasaser.”\nYou won’t catch these a word at a time, and you don’t have to. Learn how the whole string sounds, with what it means.\n‹A ver si› is “let’s see if.” ‹A lo mejor› is “maybe.”',
      hint: 'Take the string as one word with one meaning.',
      examples: ['¿Qué te pasa? = What’s wrong?', 'No me di cuenta. = I didn’t notice.'],
      lines: `
        ¿«Qué vas a hacer» el sábado? = What are you going to do on Saturday? # “Kevasaser.” Four words, no gaps.
        w ¿Qué ibas a hacer el sábado? | ¿Qué va a hacer el sábado?
        m What were you going to do on Saturday? | What did you do on Saturday? | What do you do on Saturdays?
        «A ver si» nos vemos pronto. = Let’s see if we can get together soon. # ‹A ver si›, let’s see if, sounds just like ‹haber si›, which isn’t anything.
        w Así nos vemos pronto. | A ver si lo vemos pronto.
        «Es que no» me dio tiempo. = It’s just that I didn’t have time. # ‹Es que› opens an excuse or a reason. ‹No me dio tiempo›, I ran out of time.
        w Esta vez no me dio tiempo. | Es que no nos dio tiempo.
        m I had plenty of time. | They wouldn’t tell me the time. | This isn’t the right time.
        ¿«Cómo que no» hay clases? = What do you mean, there’s no school? # ‹¿Cómo que…?› takes what was just said and doubts it.
        m How many classes are there? | When do classes start? | What are the classes like?
        «Lo que pasa es que» no traje dinero. = The thing is, I didn’t bring any money. # ‹Lo que pasa es que›, what’s happening is that: six words to get ready to explain.
        m What happened to my money? | I brought money, just in case. | That’s what happens without money.
        «A lo mejor» llegan tarde. = They might get here late. # ‹A lo mejor› has the word for “better” in it, and only means maybe.
        m They’d better not be late. | The best ones get here late. | They always get here late.
        ¿«Por qué no» vamos caminando? = Why don’t we walk? # ‹¿Por qué no…?› is how you suggest something, as in English.
        w ¿Por qué nos vamos caminando? | ¿Por qué no van caminando?
        «Hay que» pedir permiso primero. = You have to ask permission first. # ‹Hay que›, “aike,” is have to, for anybody.
        w Había que pedir permiso primero. | Ahí pide permiso primero.
        m Nobody has to ask first. | I already asked permission. | Ask somebody else first.
        «Ahorita vengo», no me tardo. = I’ll be right back. I won’t be long. # ‹Ahorita vengo›, right now I come, is what you say as you leave.
        m Come over now. Don’t be late. | I just got here. Sorry I’m late. | I’ll go later. I’m busy now.`,
    }),
  ],
}
