// Italian's small words and endings.

import { skill, type Unit } from '../kit.ts'

export const WORDS: Unit = {
  title: 'Small words and endings',
  skills: [
    skill({
      id: 'hear.it.articles', title: 'Il, lo, la, l’',
      idea: 'Spanish has ‹el› and ‹la›. Italian has ‹il›, and ‹lo› before z or s with a consonant: ‹lo studente›. It has ‹la› too. Before a vowel, ‹lo› and ‹la› turn into ‹l’› and stick: ‹l’amico› is one word to the ear. For more than one: ‹i›, ‹gli›, ‹le›. They’re short and come first, so be ready before the sentence starts.',
      hint: 'If a word seems to start with l, that l may be a “the.”',
      examples: ['L’albero è verde. = The tree is green.', 'Mi piace lo sport. = I like sports.'],
      lines: `
        «L’amico» di Paolo è simpatico. = Paolo’s friend is nice. # ‹L’amico›, “lamico”: ‹lo› and ‹amico›, run together.
        w Gli amici di Paolo sono simpatici. | L’amica di Paolo è simpatica.
        «Lo studente» arriva tardi. = The student gets here late. # ‹Lo›, because of the s and t that follow.
        w La studentessa arriva tardi. | Gli studenti arrivano tardi.
        m The students get here late. | The student gets here early. | The student hasn’t come.
        «Le scarpe» sono sotto il letto. = The shoes are under the bed. # ‹Le›, for more than one ‹scarpa›.
        w La scarpa è sotto il letto. | La scarpa è sopra il letto.
        m The shoe is under the bed. | The shoes are on top of the bed. | The scarves are under the bed.
        Mangio «un’arancia» al giorno. = I eat an orange a day. # ‹Un’arancia› is one word by ear: “unarancia.”
        w Mangio due arance al giorno. | Mangia due arance al giorno.
        «Gli zii» arrivano domani. = The aunt and uncle get here tomorrow. # ‹Gli zii› can be uncles, or an uncle and an aunt.
        w Lo zio arriva domani. | Lo zio arriva stasera.
        «I bambini» giocano in giardino. = The children are playing in the yard. # ‹I› is the shortest “the” there is.
        w Il bambino gioca in giardino. | Le bambine giocano in giardino.
        m The child is playing in the yard. | The children are playing in the house. | The children are working in the yard.
        «L’acqua» è fredda. = The water is cold. # ‹L’acqua›, “lacqua.”
        w L’aria è fredda. | L’aria è calda.
        m The air is cold. | The water is hot. | The water is clean.
        «La macchina» è davanti alla casa. = The car is in front of the house. # ‹Macchina› is a car here, and not just any machine.
        w Le macchine sono davanti alla casa. | Le macchine sono dietro la casa.
        m The cars are in front of the house. | The car is behind the house. | The car passed the house.
        Ho «un fratello» e due sorelle. = I have one brother and two sisters. # ‹Un›, one, and then ‹due›, two.
        w Ho due fratelli e una sorella. | Ha un fratello e due sorelle.`,
    }),
    skill({
      id: 'hear.it.joined', title: 'Nel, al, del, dal',
      idea: 'Spanish joins ‹al› and ‹del›. Italian joins nearly all of them: ‹in› and ‹il› make ‹nel›, ‹su› and ‹la› make ‹sulla›. The rest of the word is “the.”\n- ‹Al› is to or at.\n- ‹Dal› is from.\n- ‹Del› is of, or some.\n- ‹Nel› is in, and ‹sul› is on.\nOne letter sends you the other way.',
      hint: 'Listen to the first letter: n is in, s is on, a is to, d is of or from.',
      examples: ['Vado al mare. = I’m going to the sea.', 'Vengo dal mare. = I’m coming from the sea.'],
      lines: `
        Il gatto dorme «sul» divano. = The cat sleeps on the couch. # ‹Su› and ‹il›: ‹sul›, on the.
        w Il gatto dorme sotto il divano. | Il cane dorme sotto il divano.
        m The cat sleeps under the couch. | The dog sleeps on the couch. | The cat sleeps behind the couch.
        Le uova sono «nel» frigo. = The eggs are in the fridge. # ‹In› and ‹il›: ‹nel›.
        w Le uova sono sul frigo. | L’uovo è sul frigo.
        Torno «dal» lavoro alle sei. = I get back from work at six. # ‹Dal›, from the. ‹Al lavoro› would be to work.
        w Torno al lavoro alle sei. | Torna al lavoro alle sei.
        m I go back to work at six. | He or she gets back from work at six. | I work until six.
        Questa è la porta «della» cucina. = This is the kitchen door. # ‹Di› and ‹la›: ‹della›, of the.
        w Questa è la porta della cantina. | Queste sono le porte della cucina.
        Andiamo «alla» festa di Giulia. = We’re going to Giulia’s party. # ‹A› and ‹la›: ‹alla›, to the.
        w Andiamo dalla zia di Giulia. | Andate alla festa di Giulia.
        m We’re at Giulia’s party. | We’re coming back from Giulia’s party. | We’re giving Giulia a party.
        Il treno «per» Napoli parte adesso. = The train to Naples is leaving now. # A train ‹per› Napoli goes there. One ‹da› Napoli comes from there.
        w Il treno da Napoli arriva adesso. | Il treno da Napoli arriva alle sei.
        m The train from Naples is leaving now. | The train to Naples leaves at six. | The train to Naples has just left.
        C’è un libro «sulla» sedia. = There’s a book on the chair. # ‹Su› and ‹la›: ‹sulla›.
        w C’è un libro sotto la sedia. | Ci sono due libri sotto la sedia.
        Vorrei «del» pane, per favore. = I’d like some bread, please. # ‹Del› can be some, as well as of the.
        w Vorrei il pane, per favore. | Vorrei del latte, per favore.
        Siamo «dai» nonni fino a domenica. = We’re at our grandparents’ until Sunday. # ‹Da› and a person is at that person’s place.
        w Siamo dai nonni da domenica. | Andiamo dai nonni domenica.
        m We’re going to our grandparents’ on Sunday. | Our grandparents are here until Sunday. | We’ve been at our grandparents’ since Sunday.`,
    }),
    skill({
      id: 'hear.it.be-have', title: 'È, ho, hai, ha',
      idea: 'The two verbs you hear most are mostly one beat long. ‹Ho›, I have. ‹Hai›, you have. ‹Ha›, he or she has. The h is never heard. ‹È› is is, and ‹sei› is you are. ‹È›, is, and ‹e›, and, sound nearly alike. ‹E› joins two things. ‹È› tells you about one.',
      hint: 'Listen to the vowel: ‹o› is I have, ‹a› is he or she has, and ‹è› is is.',
      examples: ['Ha un cane. = He or she has a dog.', 'È un cane. = It’s a dog.'],
      lines: `
        «Ho» una sorella a Milano. = I have a sister in Milan. # ‹Ho›, just “o”: I have.
        w Ha una sorella a Milano. | Hanno una sorella a Milano.
        m He or she has a sister in Milan. | They have a sister in Milan. | I had a sister in Milan.
        «Hai» una penna rossa? = Do you have a red pen? # ‹Hai›, “eye”: you have.
        w Ha una penna rossa? | Ha una penna nera?
        «È stanca» e ha fame. = She’s tired and hungry. # First ‹è›, is, then ‹e›, and, and then ‹ha›. Italian has hunger, as Spanish does.
        w È stanco e ha fame. | È stanco, ma non ha fame.
        m She’s tired, but she isn’t hungry. | I’m tired and hungry. | They’re tired and hungry.
        «Sei» in cucina? = Are you in the kitchen? # ‹Sei› is you are. It’s also six, which wouldn’t fit.
        w Siete in cucina? | È in cucina?
        «Hanno» un cane molto grande. = They have a very big dog. # ‹Hanno› sounds like ‹anno›, year, but a year has no dog.
        w Ha un cane molto grande. | Abbiamo un cane molto grande.
        m He or she has a very big dog. | We have a very big dog. | They’d like a very big dog.
        «Siamo» in ritardo. = We’re late. # ‹Siamo›, we are.
        w Sono in ritardo. | Siete in ritardo.
        m I’m late. | You’re all late. | We’re early.
        «Quanti anni ha» tuo nonno? = How old is your grandfather? # Italian counts the years someone has, like ‹tener› in Spanish.
        w Quanti anni hanno i tuoi nonni? | Quanti nipoti hanno i tuoi nonni?
        «C’è» un problema con la luce. = There’s a problem with the light. # ‹C’è›, “cheh,” is there is. ‹Ci sono› is there are.
        w Ci sono problemi con la luce. | C’era un problema con la luce.
        Non «ho» tempo adesso. = I don’t have time now. # ‹Non ho›: “no-no.” Two beats that look like nothing.
        w Non ha tempo adesso. | Non abbiamo tempo adesso.
        m He or she doesn’t have time now. | We don’t have time now. | I didn’t have time.`,
    }),
    skill({
      id: 'hear.it.plural', title: 'Libro, libri',
      idea: 'Spanish adds an s for more than one. Italian changes the last vowel: ‹libro›, ‹libri›; ‹casa›, ‹case›; ‹notte›, ‹notti›. So the number is in one short vowel at the very end. You get more than one chance. The “the” changes too, and so does the verb: ‹il libro è›, ‹i libri sono›.',
      hint: 'If you missed the ending, listen to the “the” and the verb.',
      examples: ['La porta è aperta. = The door is open.', 'Le porte sono aperte. = The doors are open.'],
      lines: `
        «I libri» sono nello zaino. = The books are in the backpack. # ‹I›, ‹-i› and ‹sono›: three signs that there’s more than one.
        w Il libro è nello zaino. | Il libro è sul banco.
        m The book is in the backpack. | The books are on the desk. | The backpacks are full of books.
        Compro «due mele verdi». = I’m buying two green apples. # ‹Mela›, ‹mele›. ‹Verde›, ‹verdi›.
        w Compro una mela verde. | Compro due pere verdi.
        «Le finestre» sono chiuse. = The windows are closed. # ‹Finestra›, ‹finestre›.
        w La finestra è chiusa. | La finestra è aperta.
        m The window is closed. | The windows are open. | The doors are closed.
        Ho visto «tre gatti neri». = I saw three black cats. # ‹Gatto›, ‹gatti›. ‹Nero›, ‹neri›.
        w Ho visto tre cani neri. | Ho visto un gatto nero.
        Ho «le mani» fredde. = My hands are cold. # ‹Mano› is odd: ‹la mano›, ‹le mani›.
        w Ho la mano fredda. | Ho i piedi freddi.
        m My hand is cold. | My feet are cold. | My hands hurt.
        «I ristoranti» sono pieni stasera. = The restaurants are full tonight. # ‹Ristorante› ends in e, so its plural ends in i.
        w Il ristorante è pieno stasera. | I ristoranti sono chiusi stasera.
        «Le lezioni» cominciano lunedì. = Classes start Monday. # ‹Lezione›, ‹lezioni›, but still ‹le›.
        w La lezione comincia lunedì. | Le lezioni finiscono lunedì.
        m The class starts Monday. | Classes end Monday. | Classes start on the first.
        Questo «panino» è per te. = This sandwich is for you. # One ‹panino›. English says “a panini,” and that’s more than one.
        w Questi panini sono per te. | Questi panini sono per me.
        m These sandwiches are for you. | This sandwich is for me. | This sandwich is from you.
        «Gli alberi» sono altissimi. = The trees are very tall. # ‹Albero›, ‹alberi›. With ‹gh› in it, ‹alberghi›, they’d be hotels.
        w L’albero è altissimo. | Gli alberghi sono altissimi.`,
    }),
    skill({
      id: 'hear.it.who', title: 'Parlo, parli, parla',
      idea: 'As in Spanish, the ending says who, and nobody says it twice. ‹-o› is I. ‹-i› is you, where Spanish has an s. ‹-a› or ‹-e› is he or she. ‹-iamo› is we, and ‹-ano› or ‹-ono› is they. In ‹parlano› the weight stays at the front: PAR-la-no. So its ending is the quietest of all.',
      hint: 'Listen to the whole end: ‹-o› alone is I, ‹-i› you, ‹-iamo› we, ‹-te› all of you, and ‹-no› they.',
      examples: ['Canti bene. = You sing well.', 'Cantano bene. = They sing well.'],
      lines: `
        «Abito» vicino al mare. = I live near the sea. # A-bi-to, with the weight on the A. The o is I.
        w Abita vicino al mare. | Abitano vicino al mare.
        m He or she lives near the sea. | They live near the sea. | I’d like to live near the sea.
        «Lavori» anche il sabato? = Do you work on Saturdays too? # The i is you.
        w Lavora anche il sabato? | Lavorate anche il sabato?
        «Parlano» troppo veloce. = They talk too fast. # PAR-la-no: strong first, and then two quiet beats.
        w Parla troppo veloce. | Parli troppo veloce.
        m He or she talks too fast. | You talk too fast. | They don’t talk much.
        «Prendiamo» l’autobus insieme. = We take the bus together. # ‹-iamo› is always we.
        w Prendono l’autobus insieme. | Prendete l’autobus insieme.
        m They take the bus together. | We wait for the bus together. | We missed the bus.
        «Legge» un libro a settimana. = He or she reads a book a week. # ‹Legge› has a soft g, as in “gem.” ‹Leggo›, I read, has a hard one.
        w Leggo un libro a settimana. | Leggi un libro a settimana.
        Non «mangio» carne. = I don’t eat meat. # ‹Mangio›: MAN-jo. The i only keeps the g soft.
        w Non mangia carne. | Non mangiamo carne.
        m He or she doesn’t eat meat. | We don’t eat meat. | I don’t like cooking meat.
        «Aspetti» qualcuno? = Are you waiting for someone? # ‹Aspetti›, you wait. No word for “for.”
        w Aspetta qualcuno? | Aspettate qualcuno?
        «Vengono» con noi al cinema. = They’re coming to the movies with us. # VEN-go-no, from ‹venire›.
        w Viene con noi al cinema. | Vieni con noi al cinema.
        m He or she is coming to the movies with us. | They came to the movies with us. | We’re going to the movies with them.
        «Giocate» a calcio? = Do you all play soccer? # ‹-ate› is all of you. Spanish America would use ‹ustedes›.
        w Giochi a calcio? | Giocano a calcio?`,
    }),
  ],
}
