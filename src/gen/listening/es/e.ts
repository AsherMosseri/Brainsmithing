// Whole sentences at an ordinary speed.

import { skill, type Unit } from '../kit.ts'

export const SENTENCES: Unit = {
  title: 'Whole sentences',
  skills: [
    skill({
      id: 'hear.es.questions', title: 'Which question was it?',
      idea: 'The first word tells you what kind of answer to have ready. ‹¿Quién?› wants a person, and ‹¿cuándo?› a time. ‹¿Cuándo?› and ‹¿cuánto?› differ by one sound: when, and how much. A small word can stand first and change it: ‹¿de quién?› is whose, and ‹¿con quién?› is who with. With no such word, it’s a yes or a no.',
      hint: 'Find the question word. A small one may stand in front: ‹de quién› is whose.',
      examples: ['¿Adónde vas? = Where are you going?', '¿De dónde vienes? = Where are you coming from?'],
      lines: `
        ¿«Cuándo» vas a pagar? = When are you going to pay? # ‹Cuándo›, with n and d, is when. ‹Cuánto›, with n and t, is how much.
        w ¿Cuánto vas a pagar? | ¿Cómo vas a pagar?
        m How much are you going to pay? | How are you going to pay? | Why are you going to pay?
        ¿«Con quién» viniste? = Who did you come with? # Spanish keeps the ‹con› at the front. It never goes last.
        w ¿Por qué viniste? | ¿Cuándo viniste?
        ¿«De quién» es este suéter? = Whose sweater is this? # ‹De quién›, of whom.
        w ¿Para quién es este suéter? | ¿De qué es este suéter?
        m Who is this sweater for? | What is this sweater made of? | Who made this sweater?
        ¿«Por dónde» se sale? = Which way is out? # ‹Por dónde› asks for the way, not just the place.
        w ¿Por dónde se sube? | ¿A dónde se sale?
        m What time do we leave? | Who’s leaving? | Which way is up?
        ¿«Cuál» te queda mejor? = Which one fits you better? # ‹Quedar›, with ‹me› or ‹te›, is to fit, or to suit.
        w ¿Cuándo te queda mejor? | ¿Cuál te gusta más?
        m When is better for you? | Which one did you leave there? | Which one do you like best?
        ¿«Desde cuándo» estudias italiano? = How long have you been studying Italian? # Since when? And then the verb, in the present.
        w ¿Dónde estudias italiano? | ¿Cuándo estudias italiano?
        m Where do you study Italian? | When do you start Italian? | How much Italian do you study?
        ¿«A qué hora» cierra la biblioteca? = What time does the library close? # ‹A qué hora› and ‹ahora› start the same way. One goes on.
        w ¿Ahora cierra la biblioteca? | ¿A qué hora abre la biblioteca?
        ¿«Cuántos» van a venir? = How many are coming? # The s of ‹cuántos› says it’s people, not an amount.
        w ¿Quiénes van a venir? | ¿Cuándo van a venir?
        ¿«Para qué» sirve este botón? = What’s this button for? # ‹Para qué›, what for. ‹Por qué› asks for the reason.
        w ¿Para qué sirve ese botón? | ¿Para quién es este botón?
        m Why doesn’t this button work? | Who pressed this button? | Who’s this button for?`,
    }),
    skill({
      id: 'hear.es.not-yet', title: 'Ya no, todavía no',
      idea: 'One short word can turn a sentence around. ‹Ya› is already. ‹Ya no› is not anymore. ‹Todavía› is still. ‹Todavía no› is not yet. ‹Casi me caigo› means you didn’t fall. ‹Apenas› means only just. They come early, before the verb, so they’re over before you’re ready. Catch the first two beats.',
      hint: 'Catch the little words before the verb. Did it happen, or not?',
      examples: ['Ya no tengo hambre. = I’m not hungry anymore.', 'Todavía no es hora. = It isn’t time yet.'],
      lines: `
        «Ya no» vivimos ahí. = We don’t live there anymore. # ‹Ya no›: it was so, and it isn’t now.
        w Ya vivimos ahí. | Todavía vivimos ahí.
        m We already live there. | We still live there. | We’ve never lived there.
        «Todavía no» me contestan. = They still haven’t answered me. # ‹Todavía no›: it may yet happen.
        w Todavía me contestan. | Ya no me contestan.
        m They don’t answer me anymore. | They’ve already answered me. | They always answer me.
        «Casi» me caigo. = I almost fell. # ‹Casi› and a verb in the present, about something that nearly happened.
        w Casi se cae. | Así me caigo.
        m I keep falling. | I fell again. | I never fall.
        «Apenas» empezó la clase. = Class only just started. # ‹Apenas›, barely: it started, a moment ago.
        w Ya empezó la clase. | Apenas acabó la clase.
        m Class hasn’t started yet. | Class is almost over. | Class started late.
        «Ni siquiera» me saludó. = He or she didn’t even say hello to me. # ‹Ni siquiera›, not even, says no without a ‹no›.
        m At least I got a hello. | I didn’t even say hello. | He or she always says hello to me.
        «Tampoco» me gusta el café. = I don’t like coffee either. # ‹Tampoco› is ‹también› turned to no.
        w También me gusta el café. | Tampoco me gusta el té.
        m I like coffee too. | I like coffee a little. | I like coffee, but not much.
        «Nunca» he visto un oso. = I’ve never seen a bear. # ‹Nunca› at the front needs no other ‹no›.
        w Nunca ha visto un oso. | Nunca he oído un oso.
        «Ya casi» terminamos. = We’re almost done. # ‹Ya casi›, nearly there: not done yet.
        w Ya terminamos. | Ya casi terminan.
        m We’re finally done. | We’ve barely started. | We’ll never finish.
        «Solo» falta la firma. = Only the signature is missing. # ‹Solo falta› one thing: the rest is there.
        w Solo falta la fecha. | No falta la firma.
        m The signature isn’t needed. | Everything but the signature is missing. | The signature is wrong.`,
    }),
    skill({
      id: 'hear.es.halves', title: 'Two halves and a hinge',
      idea: 'A long sentence is mostly two short ones with a hinge: ‹porque›, ‹pero›, ‹así que›, ‹aunque›, ‹si›, ‹cuando›. The hinge says how the halves fit. After ‹pero› comes a surprise, and after ‹así que› what came of it. Let the first half go by, catch the hinge, and the second half is easier to guess.',
      hint: 'Find the word that joins the two halves. It may come first.',
      examples: ['Es caro, pero dura mucho. = It’s expensive, but it lasts a long time.', 'Si llueve, nos quedamos. = If it rains, we’ll stay.'],
      lines: `
        No fui a la práctica «porque me dolía» el tobillo. = I didn’t go to practice because my ankle hurt. # ‹Porque› gives the reason.
        w No fui a la práctica porque me dolía el estómago. | No fui a la práctica porque me torcí el tobillo.
        m I went to practice, but my ankle hurt. | I hurt my ankle at practice. | I’m not going to practice, because my ankle hurts.
        Quería salir, «pero llovía» mucho. = I wanted to go out, but it was raining hard. # ‹Pero› turns against the first half.
        w Quería salir porque llovía mucho. | Quería salir, pero llueve mucho.
        Se fue la luz, «así que cenamos» con velas. = The power went out, so we ate dinner by candlelight. # ‹Se fue la luz›, the light left, is how a power cut is said.
        w Se fue la luz, así que cenamos con los vecinos. | Se fue la luz cuando cenamos con velas.
        m We put out the light because we like candles. | The power went out after dinner. | We had no candles, so we went out to eat.
        «Aunque es» pequeño, es muy fuerte. = Even though it’s small, it’s very strong. # ‹Aunque›: the first half doesn’t stop the second.
        w Como es pequeño, no es muy fuerte. | Aunque es pequeña, es muy fuerte.
        m It’s small, so it isn’t strong. | It isn’t small, but it’s strong. | It used to be small and strong.
        «Si me avisas», te guardo un lugar. = If you let me know, I’ll save you a seat. # ‹Si›, if, and then what I’ll do.
        w Si me avisan, te guardo un lugar. | Si me avisas, te guardan un lugar.
        «Cuando llegué», ya se habían ido. = When I got there, they had already left. # ‹Se habían ido›: they were gone before I came.
        w Cuando llegue, ya se habrán ido. | Cuando llegó, ya se habían ido.
        m They left when they saw me. | When they got there, I had already left. | When I get there, they’ll be gone.
        Voy a llevar suéter «por si hace» frío. = I’m going to bring a sweater in case it’s cold. # ‹Por si›, in case. Two small words, and no ‹porque›.
        w Voy a llevar suéter porque hace frío. | Voy a llevar suéter si hace frío.
        m I’m bringing a sweater because it’s cold. | I’m cold because I didn’t bring a sweater. | I’ll only bring a sweater if it’s cold.
        Estudié toda la semana, «y aun así» fue difícil. = I studied all week, and it was still hard. # ‹Aun así›, even so.
        w Estudié toda la semana, y así no fue difícil. | Estudié toda la semana porque fue difícil.
        Te presto mi bici «mientras arreglan» la tuya. = You can borrow my bike while they fix yours. # ‹Mientras›, while. ‹Prestar› is to lend.
        w Te presto mi bici si arreglas la tuya. | Te presto mi bici mientras arreglo la tuya.
        m Lend me your bike while they fix mine. | I’ll fix your bike if you lend it to me. | They lent me a bike like yours.`,
    }),
    skill({
      id: 'hear.es.requests', title: 'Someone asks you to',
      idea: 'Few people say “I request that you.” They ask: ‹¿me pasas…?›, ‹¿me ayudas…?›. Or they use a short command: ‹baja›, ‹dile›, ‹quédate›. The small word says who it’s for. ‹¿Me ayudas?› is help me, and ‹¿te ayudo?› is an offer. Catch the verb first, since that’s the job. Then ask who does it for whom.',
      hint: 'What’s the job, and who does it for whom?',
      examples: ['¿Me abres la puerta? = Will you open the door for me?', 'Dime la verdad. = Tell me the truth.'],
      lines: `
        ¿«Me pasas» esa caja? = Can you pass me that box? # ‹Me pasas›: you, to me.
        w ¿Te paso esa caja? | ¿Me pasas esta caja?
        m Should I pass you that box? | Is that box yours? | Did you pass me this box?
        «Avísame cuando» llegues a casa. = Let me know when you get home. # ‹Avísa-me›: the ‹me› hangs on the end of a command.
        w Avísale cuando llegues a casa. | Avísame cuando salgas de casa.
        m I’ll let you know when I get home. | Let me know when you leave home. | Tell me who’s at home.
        ¿«Me ayudas a» mover la mesa? = Will you help me move the table? # ‹Me ayudas a mover›: listen for the ‹a› inside it.
        w ¿Te ayudo a mover la mesa? | ¿Me ayudas a poner la mesa?
        m Should I help you move the table? | Will you help me set the table? | Did you move the table?
        «No le digas» a nadie. = Don’t tell anyone. # ‹Digas›, with an a, says not to.
        w No le dijo a nadie. | No le dices a nadie.
        m He or she didn’t tell anyone. | Nobody told me. | You never tell anyone anything.
        «Baja un poco» el volumen. = Turn the volume down a little. # ‹Baja›, lower it. ‹Sube› would be louder.
        w Sube un poco el volumen. | Bajó un poco el volumen.
        ¿«Te importa si» abro la ventana? = Do you mind if I open the window? # The other one wants to do it, and asks you first.
        w ¿Te importa si cierro la ventana? | ¿Te importaría abrir la ventana?
        m Could you open the window? | Why is the window open? | Do you mind if I close the window?
        «Recuérdame que» lleve los boletos. = Remind me to bring the tickets. # ‹Recuérda-me›, remind me, and ‹lleve›, that I bring.
        w Recuérdale que lleve los boletos. | Recuerda que llevé los boletos.
        m Remember that I brought the tickets. | Don’t forget to buy the tickets. | I remembered to bring the tickets.
        «Quédate» aquí, ahorita regreso. = Stay here. I’ll be right back. # ‹Quéda-te›, stay, from ‹quedarse›.
        w Quédese aquí, ahorita regreso. | Quédate aquí, ahorita regresan.
        «Échame una mano» con estas bolsas. = Give me a hand with these bags. # ‹Echar una mano›, to throw a hand, is to help.
        w Échale una mano con estas bolsas. | Échame una mano con esas cosas.
        m Throw these bags away. | Take your hands off these bags. | Put these bags in my hand.`,
    }),
  ],
}
