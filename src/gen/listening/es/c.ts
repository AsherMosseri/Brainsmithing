// Endings that change who or when.

import { skill, type Unit } from '../kit.ts'

export const ENDINGS: Unit = {
  title: 'Endings that change it',
  skills: [
    skill({
      id: 'hear.es.weight', title: 'Hablo or habló',
      idea: 'Here only the weight moves. ‹Hablo›, with the weight on HA, is I speak. ‹Habló›, with the weight on the end, is he or she spoke. There’s no new sound to listen for. Ask which beat is stronger and a little longer: the last one, or the one before it. When it’s the last, type its accent.',
      hint: 'Which beat of the verb is strongest, the last one or the one before it?',
      examples: ['Viajo en tren. = I travel by train.', 'Viajó en tren. = He or she traveled by train.'],
      lines: `
        «Trabajo» en una panadería. = I work at a bakery. # tra-BA-jo: the weight is in the middle, so it’s I, and now.
        w Trabajó en una panadería. | Trabaja en una panadería.
        m He or she worked at a bakery. | He or she works at a bakery. | They work at a bakery.
        «Llegó» antes que nadie. = He or she got there before anyone. # lle-GÓ: the end is strong. Someone else, and it’s done.
        w Llego antes que nadie. | Llegué antes que nadie.
        m I get there before anyone. | I got there before anyone. | They got there before anyone.
        «Compro» pan todos los días. = I buy bread every day. # COM-pro. ‹Todos los días› fits a habit too.
        w Compró pan todos los días. | Compra pan todos los días.
        m He or she bought bread every day. | He or she buys bread every day. | We buy bread every day.
        «Cantó» en la boda de mi prima. = He or she sang at my cousin’s wedding. # can-TÓ.
        w Canto en la boda de mi prima. | Canté en la boda de mi prima.
        m I’m singing at my cousin’s wedding. | I sang at my cousin’s wedding. | They sang at my cousin’s wedding.
        «Dejo» la bici en el patio. = I leave the bike in the yard. # DE-jo.
        w Dejó la bici en el patio. | Dejé la bici en el patio.
        «Ganó» el primer lugar. = He or she won first place. # ga-NÓ, and then ‹el› slides onto it.
        w Gané el primer lugar. | Gana el primer lugar.
        m I won first place. | He or she wants first place. | They won first place.
        No «entro» por esa puerta. = I don’t go in through that door. # EN-tro.
        w No entró por esa puerta. | No entré por esa puerta.
        m He or she didn’t go in through that door. | I didn’t go in through that door. | You can’t go in through that door.
        «Bajó» las escaleras corriendo. = He or she ran down the stairs. # ba-JÓ.
        w Bajo las escaleras corriendo. | Bajé las escaleras corriendo.
        Cada mañana «preparo» el café. = I make the coffee every morning. # pre-PA-ro, for a habit of mine.
        w Cada mañana prepara el café. | Cada mañana prepararon el café.`,
    }),
    skill({
      id: 'hear.es.aba-ara', title: 'Hablaba or hablará',
      idea: '‹-aba› is used to, or was doing. The b is soft and the end is weak: ha-BLA-ba. It can be I, he or she. ‹-ará› is will, strong at the end: ha-bla-RÁ. With other verbs it’s ‹comía› and ‹comerá›. A strong ‹-rá› hasn’t happened yet. ‹Habló› ends strong too, but with no ‹-rá›, and it’s done.',
      hint: 'Do you hear a strong ‹-rá› or ‹-rán› at the end? Then it hasn’t happened yet.',
      examples: ['Antes tomaba el autobús. = I used to take the bus.', 'Mañana tomará el autobús. = Tomorrow he or she will take the bus.'],
      lines: `
        Mi abuela nos «contaba» historias. = My grandmother used to tell us stories. # con-TA-ba, over and over, back then.
        w Mi abuela nos contará historias. | Mi abuela nos contó una historia.
        m My grandmother will tell us stories. | My grandmother tells us stories. | My grandmother told us one story.
        La selección «jugará» en Monterrey. = The national team will play in Monterrey. # ju-ga-RÁ: strong at the end, so it’s ahead.
        w La selección jugaba en Monterrey. | La selección jugó en Monterrey.
        «Llevaba» un abrigo rojo. = He or she was wearing a red coat. # lle-VA-ba. ‹Llevar› is also to wear.
        w Llevará un abrigo rojo. | Llevaban un abrigo rojo.
        m He or she will wear a red coat. | He or she bought a red coat. | They were wearing a red coat.
        «Estará» cerrado por la tarde. = It will be closed in the afternoon. # es-ta-RÁ. ‹Estaba› has its weight on ‹ta›.
        w Estaba cerrado por la tarde. | Está cerrado por la tarde.
        m It was closed in the afternoon. | It’s closed in the afternoon. | It closes late in the afternoon.
        «Caminaban» dos kilómetros al día. = They used to walk two kilometers a day. # ‹-aban›: what they did, day after day.
        w Caminarán dos kilómetros al día. | Caminaron dos kilómetros en un día.
        m They’ll walk two kilometers a day. | They walked two kilometers once. | They live two kilometers away.
        «Cambiarán» los horarios en enero. = They’ll change the schedules in January. # cam-bia-RÁN, strong at the end.
        w Cambiaban los horarios en enero. | Cambiaron los horarios en enero.
        El tren «pasaba» por aquí. = The train used to come through here. # pa-SA-ba.
        w El tren pasará por aquí. | El tren pasa por aquí.
        m The train will come through here. | The train comes through here. | The train just came through here.
        ¿Quién «lavará» los platos? = Who’s going to wash the dishes? # la-va-RÁ.
        w ¿Quién lavaba los platos? | ¿Quién lavó los platos?
        Nos «visitaban» cada verano. = They used to visit us every summer. # vi-si-TA-ban.
        w Nos visitarán cada verano. | Nos visitan cada verano.
        m They’ll visit us every summer. | They visit us every summer. | We used to visit them every summer.`,
    }),
    skill({
      id: 'hear.es.hable', title: 'Hable or hablé',
      idea: '‹Hablé›, strong at the end, is I spoke. ‹Hable›, strong before the end, is a polite “speak,” said to ‹usted›. It’s also what follows ‹quiero que›: I want someone to speak. So listen for the weight, and then for what stands in front. A ‹que› just before it is a good clue.',
      hint: 'Strong at the end is I did it. Strong before the end asks for it.',
      examples: ['Tome asiento, por favor. = Have a seat, please.', 'Tomé un taxi. = I took a taxi.'],
      lines: `
        «Hable» más despacio, por favor. = Speak more slowly, please. # HA-ble, to someone you call ‹usted›.
        w Habla más despacio, por favor. | Hablen más despacio, por favor.
        «Hablé» con la doctora por teléfono. = I talked with the doctor on the phone. # ha-BLÉ: I did.
        w Hable con la doctora por teléfono. | Habló con la doctora por teléfono.
        m Talk with the doctor on the phone. | The doctor talked with me in person. | He or she talked with the doctor on the phone.
        «Espere» un momento en la entrada. = Wait a moment at the entrance. # es-PE-re. It’s a request.
        w Esperé un momento en la entrada. | Esperen un momento en la entrada.
        m I waited a moment at the entrance. | They’re waiting at the entrance. | I’ll be at the entrance in a moment.
        «Esperé» casi una hora. = I waited almost an hour. # es-pe-RÉ: I did, and it’s over.
        w Espere casi una hora. | Esperó casi una hora.
        Quiero que «entre» primero mi abuela. = I want my grandmother to go in first. # After ‹quiero que›, ‹entre›: EN-tre, strong at the start.
        m I went in before my grandmother. | My grandmother wants to go in first. | My grandmother went in first.
        «Firmé» los papeles esta mañana. = I signed the papers this morning. # fir-MÉ.
        w Firme los papeles esta mañana. | Firmó los papeles esta mañana.
        m Sign the papers this morning. | He or she signed the papers this morning. | I have to sign the papers this morning.
        «Doble» a la derecha en la gasolinera. = Turn right at the gas station. # DO-ble, on the way somewhere.
        w Doblé a la derecha en la gasolinera. | Dobló a la derecha en la gasolinera.
        No «deje» nada en el asiento. = Don’t leave anything on the seat. # DE-je. With ‹no› in front, it says not to.
        w No dejé nada en el asiento. | No dejes nada en el asiento.
        m I didn’t leave anything on the seat. | They left nothing on the seat. | I don’t see anything on the seat.
        «Cerré» la ventana por el frío. = I closed the window because of the cold. # ce-RRÉ.
        w Cierre la ventana por el frío. | Cerró la ventana por el frío.
        m Close the window because of the cold. | He or she closed the window because of the cold. | I can’t close the window because of the cold.`,
    }),
    skill({
      id: 'hear.es.who', title: 'Come, comes, comen',
      idea: 'Spanish leaves out who, because the end of the verb says it. Nothing: he or she. An s: you. An n: they, or all of you. ‹-mos›: we. Those last letters are quiet, and before a vowel they slide away: ‹comen arroz› is “come-narroz.” So listen to the seam between the verb and the next word.',
      hint: 'Listen to the seam after the verb: nothing, an s, an n or ‹-mos›?',
      examples: ['Bebe agua. = He or she drinks water.', 'Beben agua. = They drink water.'],
      lines: `
        «Comen» arroz casi a diario. = They eat rice almost every day. # “Come-narroz.” The n is there, on the front of ‹arroz›.
        w Come arroz casi a diario. | Comes arroz casi a diario.
        m He or she eats rice almost every day. | We eat rice almost every day. | They ate rice almost every day.
        ¿«Tienes» una pluma azul? = Do you have a blue pen? # “Tiene-suna.” The s says it’s you.
        w ¿Tiene una pluma azul? | ¿Tienen una pluma azul?
        «Viven» arriba de la farmacia. = They live above the pharmacy. # “Vive-narriba.”
        w Vive arriba de la farmacia. | Vivo arriba de la farmacia.
        m He or she lives above the pharmacy. | I live above the pharmacy. | They work above the pharmacy.
        «Abren» a las siete. = They open at seven. # “Abre-na-las-siete.”
        w Abre a las siete. | Abrimos a las siete.
        m We open at seven. | They close at seven. | They opened at seven.
        «Necesitamos» otra silla. = We need another chair. # ‹-mos› is always we.
        w Necesitan otra silla. | Necesita otra silla.
        m They need another chair. | He or she needs another chair. | You need another chair.
        ¿«Quieren» ir con nosotros? = Do you all want to go with us? # “Quiere-nir.” The same form could also be: do they want to?
        w ¿Quieres ir con nosotros? | ¿Quiere ir con nosotros?
        «Escribes» muy rápido. = You write very fast. # The s stands before an m here, so it’s easier to hear.
        w Escribe muy rápido. | Escriben muy rápido.
        m He or she writes very fast. | They write very fast. | Write very fast.
        «Estudian» inglés por la noche. = They study English at night. # “Estudia-ninglés.”
        w Estudia inglés por la noche. | Estudias inglés por la noche.
        No «saben» a quién llamar. = They don’t know who to call. # “Sabe-na-quién.” The n lands on the ‹a›.
        w No sabe a quién llamar. | No sabes a quién llamar.
        m He or she doesn’t know who to call. | I don’t know who to call. | They know who to call.`,
    }),
    skill({
      id: 'hear.es.two-pasts', title: 'Comía or comió',
      idea: '‹-ía› is two beats, ee-a, and the first is strong. It sets a scene, or tells what used to be. ‹-ió› is one beat, with a strong o. It’s done, and the story moves on. ‹Dormía› was sleeping. ‹Durmió› slept. Count the beats after the last consonant: two, or one.',
      hint: 'Which vowel is strong at the end: the i of ‹-ía›, or the o of ‹-ió›?',
      examples: ['Leía en la cama. = I was reading in bed.', 'Leyó la carta en voz alta. = He or she read the letter out loud.'],
      lines: `
        El bebé «dormía» tranquilo. = The baby was sleeping peacefully. # dor-MÍ-a: three beats, and the scene goes on.
        w El bebé durmió tranquilo. | El bebé duerme tranquilo.
        m The baby is sleeping peacefully. | The baby finally fell asleep. | The baby never slept.
        «Perdió» las llaves otra vez. = He or she lost the keys again. # per-DIÓ: two beats, and it’s done.
        w Perdí las llaves otra vez. | Pierde las llaves otra vez.
        m I lost the keys again. | He or she found the keys again. | He or she always lost the keys.
        «Vivíamos» cerca del mar. = We used to live near the sea. # vi-VÍ-a-mos. ‹Vivimos› has one beat less.
        w Vivimos cerca del mar. | Vivían cerca del mar.
        m We live near the sea. | They used to live near the sea. | We’re going to live near the sea.
        El perro «corría» por la playa. = The dog was running along the beach. # co-RRÍ-a.
        w El perro corrió por la playa. | El perro corre por la playa.
        «Subió» el precio de la leche. = The price of milk went up. # su-BIÓ, once.
        w Subía el precio de la leche. | Sube el precio de la leche.
        «Salía» humo de la cocina. = Smoke was coming out of the kitchen. # sa-LÍ-a. It kept coming.
        w Salió humo de la cocina. | Sale humo de la cocina.
        Nadie «quería» ser el primero. = Nobody wanted to go first. # que-RÍ-a. What people want is a scene, not an event.
        w Nadie quiere ser el primero. | Nadie quiso ser el primero.
        m Nobody wants to go first. | Everybody wanted to go first. | Nobody knew who went first.
        «Escribió» una carta muy larga. = He or she wrote a very long letter. # es-cri-BIÓ.
        w Escribí una carta muy larga. | Escribía cartas muy largas.
        m I wrote a very long letter. | He or she used to write very long letters. | He or she got a very long letter.
        La tienda «abría» los domingos. = The store used to open on Sundays. # a-BRÍ-a, Sunday after Sunday.
        w La tienda abre los domingos. | La tienda abrió el domingo.
        m The store opens on Sundays. | The store opened on Sunday. | The store will open on Sundays.`,
    }),
    skill({
      id: 'hear.es.will-would', title: 'Comeré or comería',
      idea: '‹-ré› is one strong beat at the end: I will. ‹-ría› is two: I would. Both mostly go on the whole verb: ‹comer-ía›. In ‹quería› the r is the verb’s own, so it’s past, and would is ‹querría›. An if or a but nearby often goes with would: ‹iría, pero no puedo›.',
      hint: 'What comes after the r? A strong i, as in ‹-ría›, is would. An e or an a is will.',
      examples: ['Te ayudaré mañana. = I’ll help you tomorrow.', 'Te ayudaría, pero no puedo. = I’d help you, but I can’t.'],
      lines: `
        «Iría» contigo al partido. = I’d go with you to the game. # i-RÍ-a: two beats after the r.
        w Iré contigo al partido. | Iba contigo al partido.
        m I’ll go with you to the game. | I was going to the game with you. | I went to the game without you.
        «Traeré» algo para comer. = I’ll bring something to eat. # tra-e-RÉ.
        w Traería algo para comer. | Traerá algo para comer.
        m I’d bring something to eat. | I brought something to eat. | He or she will bring something to eat.
        ¿«Podrías» bajar la música? = Could you turn the music down? # ‹Podrías›, would you be able to, is the kind way to ask.
        w ¿Podrás bajar la música? | ¿Podías bajar la música?
        «Sería» mejor esperar. = It would be better to wait. # se-RÍ-a.
        w Será mejor esperar. | Era mejor esperar.
        m It was better to wait. | It’s better not to wait. | It will be better to wait.
        No «diré» nada. = I won’t say anything. # di-RÉ, the odd one from ‹decir›.
        w No diría nada. | No dirá nada.
        m I didn’t say anything. | I wouldn’t say anything. | He or she won’t say anything.
        «Compraremos» los boletos en la entrada. = We’ll buy the tickets at the entrance. # ‹-remos› is we will, and ‹-ríamos› we would.
        w Compraríamos los boletos en la entrada. | Compramos los boletos en la entrada.
        Me «gustaría» ver ese museo. = I’d like to see that museum. # gus-ta-RÍ-a.
        w Me gustará ver ese museo. | Me gustaba ver ese museo.
        ¿Qué «harías» con mil dólares? = What would you do with a thousand dollars? # ‹Harías›, would do. ‹Hacías›, with an s sound in the middle, is were doing.
        w ¿Qué harás con mil dólares? | ¿Qué hacías con mil dólares?
        m What will you do with a thousand dollars? | What did you do with a thousand dollars? | What were you doing with a thousand dollars?
        Nos «llamará» desde Lima. = He or she will call us from Lima. # lla-ma-RÁ.
        w Nos llamaría desde Lima. | Nos llamaba desde Lima.
        m He or she would call us from Lima. | He or she used to call us from Lima. | We’ll call from Lima.`,
    }),
  ],
}
