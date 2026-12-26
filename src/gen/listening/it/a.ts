// Italian's sounds, and how they're spelled.

import { skill, type Unit } from '../kit.ts'

export const SOUNDS: Unit = {
  title: 'Sounds and how they’re spelled',
  skills: [
    skill({
      id: 'hear.it.ci-chi', title: 'Chi, ci, che, ce',
      idea: 'Before i or e, a plain c is the sound that starts “cheese”: ‹cena›, ‹ciao›. An h makes it hard, like a k: ‹chi›, ‹che›. That’s the reverse of Spanish, where “ch” is the soft one. G works the same way: ‹gelato› is soft, and ‹spaghetti› is hard. So if you hear a k before i or e, write “ch.”',
      hint: 'A k sound before i or e is written “ch.”',
      examples: ['Chi è? = Who is it?', 'La cena è pronta. = Dinner is ready.'],
      lines: `
        «Chi» viene a cena? = Who’s coming to dinner? # A k sound before i: ‹chi›. Then ‹cena› starts with the soft one.
        w Chi viene a scuola? | Che cosa c’è a cena?
        m What’s for dinner? | When are you coming to dinner? | Are you coming to dinner?
        La «chiave» è sul tavolo. = The key is on the table. # “KYA-ve,” like Spanish ‹llave› with a k in front.
        w Le chiavi sono sul tavolo. | La chitarra è sul tavolo.
        m The keys are on the table. | The guitar is on the table. | The key is under the table.
        C’è una luce in «cucina». = There’s a light on in the kitchen. # ‹Cu› is hard, and ‹ci› is soft: ku-CHEE-na.
        w C’è una luce in cantina. | C’è una donna in cucina.
        «Che» cosa mangi? = What are you eating? # ‹Che› has a k, as ‹que› does in Spanish.
        w Che cosa mangia? | Con chi mangi?
        Vorrei un «gelato» al pistacchio. = I’d like a pistachio ice cream. # ‹Ge› is soft, as in “gem.” ‹-cchio› is hard, with an h.
        w Vorrei due gelati al pistacchio. | Vorrei un gelato e un pistacchio.
        Gli «spaghetti» sono pronti. = The spaghetti is ready. # ‹Ghe›: the h keeps the g hard.
        w Gli spinaci sono pronti. | Gli spaghetti sono finiti.
        m The spinach is ready. | The spaghetti is all gone. | The spaghetti isn’t ready yet.
        Le «amiche» di Sara sono qui. = Sara’s friends are here. # ‹Amiche›, with a k, are women or girls. ‹Amici›, with a soft c, can be anyone.
        w Gli amici di Sara sono qui. | L’amica di Sara è qui.
        Il «ghiaccio» è nel bicchiere. = The ice is in the glass. # ‹Ghia› is hard, and ‹-ccio› is soft: GYA-cho.
        w L’acqua è nel bicchiere. | Il ghiaccio è nel frigo.
        m The water is in the glass. | The ice is in the fridge. | The glass is made of ice.
        «Ci» vediamo dopo la scuola. = See you after school. # ‹Ci›, soft, is each other here.
        w Vi vediamo dopo la scuola. | Ci vediamo prima della scuola.
        m See you before school. | We’ll see all of you after school. | See you at school.`,
    }),
    skill({
      id: 'hear.it.gn-gli', title: 'Bagno, figlio',
      idea: '‹Gn› is one sound, the ñ of Spanish: ‹bagno› is “BA-ño.” ‹Gli› is one sound too, near the “lli” in “million,” with the tongue pressed flat: ‹figlio›. Neither has a hard g in it, so don’t wait for one. If you hear ñ, write ‹gn›. If you hear a wide, wet l, write ‹gli›.',
      hint: 'An ñ sound is ‹gn›. A wide, wet l is ‹gli›.',
      examples: ['La signora è inglese. = The lady is English.', 'Mia moglie è in Italia. = My wife is in Italy.'],
      lines: `
        Il «bagno» è in fondo. = The bathroom is at the back. # ‹Bagno› is Spanish ‹baño›, spelled another way.
        w Il banco è in fondo. | Il bar è in fondo.
        m The bank is at the back. | The café is at the back. | The bathroom is upstairs.
        Mio «figlio» ha tre anni. = My son is three. # ‹Figlio›: the f is where Spanish has the h of ‹hijo›.
        w Mia figlia ha tre anni. | Mio figlio ha sei anni.
        m My daughter is three. | My son is six. | I have three sons.
        Questa «montagna» è alta. = This mountain is high. # ‹Montagna›, as in ‹montaña›.
        w Queste montagne sono alte. | Questa montagna non è alta.
        La «famiglia» di Luca è grande. = Luca’s family is big. # ‹-glia› is one beat: fa-MI-glia.
        w La maglia di Luca è grande. | La famiglia di Lucia è grande.
        m Luca’s sweater is big. | Luca has grown a lot. | Luca’s family lives far away.
        «Ogni» giorno mangio una mela. = I eat an apple every day. # ‹Ogni›, every, has the ñ sound. ‹Oggi›, today, has a soft g.
        w Oggi mangio una mela. | Ogni giorno mangia una mela.
        m I’m eating an apple today. | He or she eats an apple every day. | I never eat apples.
        Compro i «biglietti» alla stazione. = I’m buying the tickets at the station. # ‹Bi-glie-tti›.
        w Compro il biglietto alla stazione. | Compro i biscotti alla stazione.
        «Voglio» dormire ancora un po’. = I want to sleep a little longer. # ‹Voglio›, I want.
        w Vuole dormire ancora un po’. | Voglio dormire ancora con te.
        A «giugno» finisce la scuola. = School ends in June. # ‹Giugno›, June, has ‹gn›. ‹Luglio›, July, has ‹gli›.
        w A luglio finisce la scuola. | A giugno comincia la scuola.
        m School ends in July. | School starts in June. | School ends at one.
        Parli «spagnolo» a casa? = Do you speak Spanish at home? # ‹Spagnolo› is ‹español›, with ‹gn› for the ñ.
        w Parla spagnolo a casa? | Parli inglese a casa?`,
    }),
    skill({
      id: 'hear.it.sc', title: 'Pesce, pesche',
      idea: 'Before i or e, ‹sc› is “sh”: ‹pesce›, ‹uscita›. With an h it’s “sk”: ‹pesche›, ‹schiena›. Before a, o and u it’s “sk” too: ‹scuola›. One letter changes lunch: ‹pesce› is fish, and ‹pesche› are peaches. To write “sh” before a, o or u, put in an i that isn’t heard: ‹sciarpa›.',
      hint: '“Sh” is ‹sc› before i or e. “Sk” there needs an h.',
      examples: ['Lo sci mi piace. = I like skiing.', 'La scuola è aperta. = The school is open.'],
      lines: `
        Oggi c’è «pesce» per cena. = There’s fish for dinner today. # “PEH-sheh.”
        w Oggi ci sono pesche per cena. | Oggi c’è pasta per cena.
        m There are peaches for dinner today. | There’s pasta for dinner today. | There’s no dinner today.
        Le «pesche» sono dolci. = The peaches are sweet. # “PES-keh”: the h makes it hard.
        w Le pesche sono verdi. | I dolci sono finiti.
        Dov’è l’«uscita»? = Where’s the exit? # “oo-SHEE-ta,” from ‹uscire›, to go out.
        w Dov’è l’entrata? | Dov’è l’autista?
        m Where’s the entrance? | Where’s the driver? | When are you going out?
        Mi fa male la «schiena». = My back hurts. # “SKYEH-na.”
        w Mi fa male la testa. | Mi fa male la gamba.
        m My head hurts. | My leg hurts. | My back feels better.
        «Esce» sempre alle otto. = He or she always goes out at eight. # ‹Esce› is “sh.” ‹Esco›, I go out, is “sk.”
        w Esco sempre alle otto. | Escono sempre alle otto.
        m I always go out at eight. | They always go out at eight. | He or she always gets here at eight.
        Ho perso una «scarpa». = I lost a shoe. # ‹Scarpa›, “sk,” is a shoe. ‹Sciarpa›, “sh,” is a scarf.
        w Ho perso una sciarpa. | Ho perso le scarpe.
        m I lost a scarf. | I lost my shoes. | I found a shoe.
        La «sciarpa» è di lana. = The scarf is made of wool. # The i isn’t heard. It’s only there to make ‹sc› soft.
        w La scarpa è di lana. | Le sciarpe sono di lana.
        Non «capisco» questa parola. = I don’t understand this word. # ‹Capisco›, “sk,” is I. ‹Capisci›, “sh,” is you.
        w Non capisci questa parola. | Non capisce questa parola.
        m You don’t understand this word. | He or she doesn’t understand this word. | I don’t like this word.
        «Lascia» la porta aperta. = Leave the door open. # ‹Lascia›, “LA-sha”: leave it.
        w Lascio la porta aperta. | Lascia la finestra aperta.`,
    }),
    skill({
      id: 'hear.it.z-s', title: 'Piazza, casa',
      idea: 'Z is “ts,” as in “pizza,” and sometimes “dz,” as in ‹zaino›. It’s never the plain s of Spanish ‹zapato›. An s between two vowels may buzz, like the s in “rose.” That changes from place to place, and both are right. A word that ends in ‹-ción› in Spanish mostly ends in ‹-zione› here: ‹stazione›.',
      hint: 'If you hear a t or a d on the front of an s, write z.',
      examples: ['La lezione è finita. = The lesson is over.', 'La rosa è rossa. = The rose is red.'],
      lines: `
        Ci vediamo in «piazza». = See you in the square. # “PYAT-tsa.”
        w Ci vediamo in pizzeria. | Vi vediamo in piazza.
        La «stazione» è vicina. = The station is close. # ‹-zione›, where Spanish has ‹-ción›.
        w La stazione è lontana. | La spiaggia è vicina.
        m The station is far away. | The beach is close. | The station is closed.
        Mia «zia» abita a Torino. = My aunt lives in Turin. # ‹Zia› is Spanish ‹tía›. ‹Zio› is ‹tío›.
        w Mio zio abita a Torino. | Mia zia abitava a Torino.
        m My uncle lives in Turin. | My aunt used to live in Turin. | My aunt is visiting Turin.
        Metti lo «zucchero» nel caffè? = Do you put sugar in your coffee? # ‹Zucchero›: ‹zu›, then a k sound, so “cch.”
        w Mette lo zucchero nel caffè? | Metti lo zucchero nel tè?
        Una «ragazza» chiede aiuto. = A girl is asking for help. # “ra-GAT-tsa.” The a’s say it’s a girl.
        w Un ragazzo chiede aiuto. | Una ragazza chiede scusa.
        m A boy is asking for help. | A girl is saying sorry. | A girl is helping.
        Abbiamo «mezz’ora» di pausa. = We have a half-hour break. # ‹Mezza ora›, run together: “med-ZO-ra.”
        w Abbiamo un’ora di pausa. | Avete mezz’ora di pausa.
        m We have an hour’s break. | We have a break at half past. | You have a half-hour break.
        Lo «zaino» è pesante. = The backpack is heavy. # ‹Zaino› often starts with “dz.”
        w Gli zaini sono pesanti. | Lo zaino è pieno.
        «Grazie» per la colazione. = Thanks for breakfast. # ‹Grazie› has three beats: GRA-tsye, or GRA-tsi-e when it’s said slowly.
        w Grazie per la lezione. | Grazie per la correzione.
        Il «prezzo» è giusto. = The price is right. # ‹Prezzo›, price. ‹Pezzo›, with no r, is piece.
        w Il pezzo è giusto. | Il prezzo è alto.
        m The piece is right. | The price is high. | The price has gone up.`,
    }),
    skill({
      id: 'hear.it.double', title: 'Nono or nonno',
      idea: 'A double letter is held longer, and the vowel before it is cut short. ‹Nonno› is grandfather, and ‹nono› is ninth. This device’s voice may not make that plain. So don’t trust your ear alone here. Let the rest of the sentence settle it: in these, only one of the two makes sense.',
      hint: 'Which of the two words makes sense in this sentence?',
      examples: ['Il caro nonno guida un carro. = Dear Grandpa drives a cart.', 'La casa è vuota, la cassa è piena. = The house is empty, the crate is full.'],
      lines: `
        Mio «nonno» ha ottant’anni. = My grandfather is eighty. # Someone who’s eighty is a ‹nonno›, not a ninth.
        w Mia nonna ha ottant’anni. | Mio nonno ha settant’anni.
        m My grandmother is eighty. | My grandfather is seventy. | My grandfather is ninety.
        Oggi è il «nono» giorno di scuola. = Today is the ninth day of school. # A day has a number: ‹nono›, ninth, with one n.
        w Oggi è il primo giorno di scuola. | Oggi è l’ultimo giorno di scuola.
        Questo anello è troppo «caro». = This ring is too expensive. # ‹Caro› is expensive, or dear. A ‹carro› is a cart.
        w Questo anello è troppo grande. | Quest’anno è troppo caro.
        m This ring is too big. | This ring is very dear to me. | This year is too expensive.
        Il contadino tira un «carro». = The farmer is pulling a cart. # It can be pulled, so it’s a ‹carro›.
        m The farmer buys an expensive thing. | The farmer drives a tractor. | The farmer pushes a car.
        Ho «sete», vorrei dell’acqua. = I’m thirsty. I’d like some water. # Water goes with ‹sete›, thirst. ‹Sette› is seven.
        w Ho fame, vorrei del pane. | Ha sete, vorrebbe dell’acqua.
        In una settimana ci sono «sette» giorni. = There are seven days in a week. # Days are counted: ‹sette›.
        w In una settimana ci sono cinque giorni di scuola. | In due settimane ci sono quattordici giorni.
        Ho i «capelli» corti. = I have short hair. # Short goes with hair, ‹capelli›. ‹Cappelli› are hats.
        w Ho i capelli lunghi. | Ha i capelli corti.
        m I have long hair. | I have small hats. | He or she has short hair.
        D’inverno porto il «cappello». = I wear a hat in winter. # You wear a ‹cappello›. One hair is a ‹capello›.
        w D’inverno porto il cappotto. | D’estate porto il cappello.
        m I wear a coat in winter. | I wear a hat in summer. | I cut my hair in winter.
        Vado a letto, ho «sonno». = I’m going to bed. I’m sleepy. # ‹Sonno› is sleep. ‹Sono› is I am.
        w Vado a letto, ho freddo. | Resto a letto, ho sonno.`,
    }),
  ],
}
