// "Say it" in Italian: lines to say back, questions to answer and small goals.
// Standard Italian: tu for a friend, Lei for a stranger. Each stands under the
// latest lesson it takes. How a line is written is in kit.ts.

import { bankOf } from './kit.ts'

const BACK = `
@ it.c-g C, g and sc
[ciao] Ciao a tutti! = Hi, everybody! # mute: ‹Ciao› is a single beat. The i isn’t heard by itself. It’s only there to soften the c.
[gelato] Un gelato, grazie. = An ice cream, thanks. # ch: The g of ‹gelato› is the j of “jam.”
@ it.gn-gli Gn and gli
[foglio] Un foglio, per favore. = A sheet of paper, please. # ly: The gli of ‹foglio› is close to the “lli” of “million.” You don’t hear a g.
@ it.double Double letters
[penna] Una penna nera, grazie. = A black pen, thanks. # double: Hold the nn of ‹penna›. With one n, ‹pena› is another word: sorrow.
[domani] Buonanotte, a domani. = Good night. See you tomorrow. # double: Hold the tt of ‹Buonanotte›: stop for a moment, and then let it go.
@ it.stress Where the beat falls
[citta] Una città molto bella. = A very beautiful city. # beat: The weight is at the end of ‹città›: “cheet-TAH.”
[perche] E perché no? = And why not? # beat: The weight is at the end of ‹perché›: “pehr-KEH.”
@ it.endings Nación, nazione
[stazione] La stazione, per favore. = The station, please. # vowel: The e that ends ‹stazione› is a whole vowel, “eh.” It isn’t silent, and it doesn’t fade.
@ it.hello Hello, please, thanks
[come-va] Ciao, come va? = Hi, how’s it going? # vowel: ‹come› has two beats, “KOH-meh.” The e isn’t silent.
[giornata] Grazie mille, buona giornata! = Thanks a lot. Have a nice day! # double: Hold the ll of ‹mille›.
@ it.article Il, lo, la
[zaino] Ecco lo zaino! = Here’s the backpack! # double: Hold the cc of ‹Ecco›: stop for a moment, and then let it go.
@ it.plural One and more
[biglietti] Due biglietti, per favore. = Two tickets, please. # ly: The gli of ‹biglietti› is close to the “lli” of “million.” You don’t hear a g.
@ it.family Family, and what’s yours
[nonna] Ecco mia nonna! = Here’s my grandma! # double: Hold the nn of ‹nonna›. With one n, ‹nona› is another word: ninth.
@ it.be-have Essere and avere
[fame] Ho fame anch’io. = I’m hungry too. # h: The h of ‹Ho› is silent. It’s only the o.
[ritardo] Scusa, sono in ritardo. = Sorry, I’m late. # roll: The r that starts ‹ritardo› is rolled.
[sonno] Ho ancora sonno. = I’m still sleepy. # double: Hold the nn of ‹sonno›. With one n, ‹sono› is another word: I am.
[sorella] Questa è mia sorella. = This is my sister. # double: Hold the ll of ‹sorella›. The r before it is only a tap.
[rumore] C’è troppo rumore. = There’s too much noise. # link: ‹C’è› is a single beat, “cheh,” with the ch of “church.”
@ it.regular Parlo, prendo, dormo
[abito] Abito qui vicino. = I live near here. # beat: The weight is at the front of ‹Abito›: “AH-bee-toh.”
[stasera] Studiamo insieme stasera? = Shall we study together tonight? # tap: The r of ‹stasera› is one quick tap, like the t in “water.”
[autobus] Prendono sempre lo stesso autobus. = They always take the same bus. # beat: The weight stays at the front of ‹Prendono›: “PREN-doh-noh.”
[poco] Capisco, ma parlo poco. = I understand, but I don’t speak much. # puff: The p of ‹poco› comes with no puff of air.
[chitarra] Suoni ancora la chitarra? = Do you still play the guitar? # roll: The rr of ‹chitarra› is rolled, and held longer than one r.
@ it.going Vado, faccio, vengo
[bici] Andiamo in bici domani? = Shall we go biking tomorrow? # ch: The c of ‹bici› is the ch of “church.”
[vengo] Vengo anch’io con voi. = I’m coming with you all too. # vowel: The o that ends ‹Vengo› is one sound. An English “o” slides toward “oo.”
[compiti] Faccio i compiti dopo cena. = I do my homework after dinner. # beat: The weight is at the front of ‹compiti›: “KOM-pee-tee.”
@ it.want Voglio, posso, devo, so
[posso] Posso stare qui? = Can I stay here? # double: Hold the ss of ‹Posso›.
[telefono] Devo caricare il telefono prima di uscire. = I have to charge my phone before I go out. # beat: The weight is on the second beat of ‹telefono›: “teh-LEH-foh-noh.”
[mettere] Non so cosa mettermi. = I don’t know what to wear. # beat: The weight is at the front of ‹mettermi›: “MET-tehr-mee.”
[nuotare] Mia cugina sa nuotare benissimo. = My cousin swims really well. # double: Hold the ss of ‹benissimo›.
@ it.ask Asking
[scuola] Quando finisce la scuola? = When does school end? # kw: The qu of ‹Quando› is “kw,” as in “quick.”
[fermata] Scusi, dov’è la fermata? = Excuse me, where’s the stop? # link: ‹dov’è› runs together, “doh-VEH.”
@ it.clock Numbers, time and days
[negozi] I negozi chiudono alle otto. = The stores close at eight. # hard: The ch of ‹chiudono› is a k. An h keeps it hard.
[sveglia] La sveglia suona alle sette. = The alarm goes off at seven. # ly: The gli of ‹sveglia› is close to the “lli” of “million.”
[verifica] Venerdì abbiamo la verifica di storia. = We have the history test on Friday. # beat: The weight is at the end of ‹Venerdì›: “veh-nehr-DEE.”
@ it.cafe At the table
[bicchiere] Vorrei un bicchiere d’acqua. = I’d like a glass of water. # double: The cch of ‹bicchiere› is a long k. Stop for a moment, and then let it go.
[pizza] Per me una pizza margherita. = I’ll have a pizza margherita. # hard: The gh of ‹margherita› is the hard g of “go.”
@ it.way Asking the way
[partita] Chi viene alla partita? = Who’s coming to the game? # puff: The p of ‹partita› comes with no puff of air.
[chiavi] Le chiavi sono nello zaino. = The keys are in the backpack. # hard: The ch of ‹chiavi› is a k. An h keeps it hard.
[nonni] Stasera ceniamo dai nonni con tutta la famiglia. = Tonight the whole family’s having dinner at my grandparents’. # ch: The c of ‹ceniamo› is the ch of “church.”
[palestra] La palestra è a destra della scuola. = The gym is to the right of the school. # hard: The sc of ‹scuola› is “sk,” with a hard c.
@ it.like Mi piace, mi piacciono
[pioggia] Mi piace molto la pioggia. = I really like the rain. # double: The gg of ‹pioggia› is a long j, as in “jam.” Hold it.
[serie] Ti piacciono le serie coreane? = Do you like Korean shows? # double: The cc of ‹piacciono› is a long ch, as in “church.” Hold it.
[pesce] A mio fratello non piace il pesce. = My brother doesn’t like fish. # sh: The sc of ‹pesce› is “sh.”
@ it.past-have Ho mangiato
[giacca] Ho lasciato la giacca a scuola. = I left my jacket at school. # sh: The sc of ‹lasciato› is “sh.” The i after it isn’t heard.
[vinto] Abbiamo vinto due a uno. = We won two to one. # double: Hold the bb of ‹Abbiamo›: stop for a moment, and then let it go.
[numero] Scusi, ho sbagliato numero. = Sorry, I have the wrong number. # z: The s of ‹sbagliato› buzzes like a z, because there’s a b after it.
[finito] Non ho ancora finito i compiti di matematica. = I haven’t finished my math homework yet. # h: The h of ‹ho› is silent. It’s only the o.
[caricatore] Hai visto il mio caricatore da qualche parte? = Have you seen my charger anywhere? # tap: Each r of ‹caricatore› is a quick tap, like the t in “water.”
[amici] I miei amici hanno già mangiato. = My friends have already eaten. # mute: ‹già› is a single beat, “JAH.” Its i is only there to soften the g.
@ it.past-be È arrivata
[mare] Siamo andati al mare con gli zii. = We went to the beach with my aunt and uncle. # ly: ‹gli› is close to the “lli” of “million.” You don’t hear a g.
[treno] Il treno è partito in orario. = The train left on time. # tap: Each r of ‹orario› is a quick tap, like the t in “water.”
[caduto] Mi è caduto il telefono. = I dropped my phone. # vowel: The o that ends ‹caduto› is short and clear. It doesn’t fade.
[uscita] Mia sorella è uscita con le amiche. = My sister went out with her friends. # hard: The ch of ‹amiche› is a k: “ah-MEE-keh.”
@ it.read Signs, messages, a menu
[piove] Quando piove, la partita si gioca in palestra. = When it rains, the game is played in the gym. # mute: ‹gioca› has two beats, “JOH-kah.” Its i is only there to soften the g.
[presto] Se finisco presto, ti scrivo e usciamo. = If I finish early, I’ll text you and we’ll go out. # sh: The sc of ‹usciamo› is “sh.”
[settimana] La settimana prossima andiamo a trovare la nonna. = We’re going to see my grandma next week. # double: Hold the tt of ‹settimana›: stop for a moment, and then let it go.
[metropolitana] Prendiamo la metropolitana, così arriviamo prima. = Let’s take the subway, so we get there sooner. # beat: The weight is at the end of ‹così›: “koh-SEE.”
[ginnastica] Ho dimenticato di portare le scarpe da ginnastica. = I forgot to bring my sneakers. # beat: The weight is on the second beat of ‹ginnastica›: “jeen-NAH-stee-kah.”
`

const ANSWER = `
@ it.be-have Essere and avere
[come-stai] Come stai? = How are you?
a Bene, grazie. E tu? = Fine, thanks. And you?
a Così così. = So-so. # beat: The weight is at the end of ‹Così›: “koh-SEE.”
a Non c’è male. = Not bad.
[qui] Sei già qui? = Are you here already?
a Sì, sono qui fuori. = Yes, I’m right outside. # kw: The qu of ‹qui› is “kw”: “kwee.”
a No, sono ancora in autobus. = No, I’m still on the bus.
a Quasi. Due minuti! = Almost. Two minutes!
[fratelli] Hai fratelli o sorelle? = Do you have any brothers or sisters?
a Sì, ho un fratello. = Yes, I have a brother. # double: Hold the ll of ‹fratello›.
a No, ma ho tanti cugini. = No, but I have lots of cousins.
a Sì, una sorella e due fratelli. = Yes, a sister and two brothers.
@ it.regular Parlo, prendo, dormo
[italiano] Parli italiano? = Do you speak Italian?
a Un po’. = A little.
a Sì, ma non molto bene. = Yes, but not very well.
a Certo. E tu? = Sure. Do you? # ch: The c of ‹Certo› is the ch of “church.”
[strumento] Suoni uno strumento? = Do you play an instrument?
a Sì, suono la batteria. = Yes, I play the drums. # beat: The weight is on the i of ‹batteria›: “baht-teh-REE-ah.”
a No, ma canto un po’. = No, but I sing a little.
a Studio chitarra da due anni. = I’ve been studying guitar for two years.
@ it.want Voglio, posso, devo, so
[uscire] Puoi uscire oggi? = Can you go out today?
a Sì, ma devo tornare presto. = Yes, but I have to be back early.
a Oggi no, devo studiare. = Not today. I have to study.
a Devo chiedere a mia madre. = I have to ask my mother. # hard: The ch of ‹chiedere› is a k. An h keeps it hard.
@ it.ask Asking
[dove] Dove sei? = Where are you?
a Sono a scuola. = I’m at school. # hard: The sc of ‹scuola› is “sk,” with a hard c.
a Sono quasi a casa. = I’m almost home.
a Qui fuori. Arrivo! = Right outside. I’m coming!
[pranzo] Che cosa mangi a pranzo? = What do you have for lunch?
a Di solito un panino. = Usually a sandwich. # puff: The p of ‹panino› comes with no puff of air.
a Pasta, quasi sempre. = Pasta, almost always.
a Quello che c’è a mensa. = Whatever they have in the cafeteria.
[perche] Perché studi l’italiano? = Why are you studying Italian?
a Perché è una bella lingua. = Because it’s a beautiful language.
a Voglio andare in Italia un giorno. = I want to go to Italy someday. # mute: ‹giorno› has two beats, “JOR-noh.” Its i is only there to soften the g.
a Perché parlo già spagnolo. = Because I already speak Spanish.
[com-e] Com’è la tua scuola? = What’s your school like?
a È grande e un po’ vecchia. = It’s big, and kind of old. # double: The cch of ‹vecchia› is a long k. Stop for a moment, and then let it go.
a È piccola, e conosco tutti. = It’s small, and I know everyone.
a Non è male. = It’s not bad.
[dopo] Che fai dopo la scuola? = What do you do after school?
a Vado in palestra. = I go to the gym.
a Torno a casa e mangio qualcosa. = I go home and eat something. # kw: The qu of ‹qualcosa› is “kw”: “kwahl-KOH-sah.”
a Ho lezione di musica. = I have a music lesson.
[tempo] Che tempo fa? = What’s the weather like?
a C’è il sole. = It’s sunny. # vowel: ‹sole› has two beats, “SOH-leh.” The e isn’t silent.
a Piove un po’. = It’s raining a little.
a Fa freddo, ma non piove. = It’s cold, but it’s not raining.
@ it.clock Numbers, time and days
[che-ore] Che ore sono? = What time is it?
a Sono le quattro e mezza. = It’s four thirty.
a È quasi l’una. = It’s almost one. # link: ‹l’una› runs together, “LOO-nah.”
a Non lo so. = I don’t know.
[lezione] A che ora inizia la lezione? = What time does class start?
a Alle otto e dieci. = At ten past eight. # ch: The c of ‹dieci› is the ch of “church.”
a Inizia alle nove. = It starts at nine.
a Presto! Alle otto in punto. = Early! At eight on the dot.
[sabato] Che cosa fai il sabato? = What do you do on Saturdays?
a Dormo fino a tardi. = I sleep in.
a Ho allenamento, poi vedo gli amici. = I have practice, and then I see my friends. # double: Hold the ll of ‹allenamento›.
a Di solito sto a casa. = I usually stay home.
[festa] Quando è la festa? = When’s the party?
a Sabato sera, alle otto. = Saturday night, at eight. # tap: The r of ‹sera› is one quick tap, like the t in “water.”
a Venerdì, dopo la scuola. = Friday, after school.
a Non lo so ancora. = I don’t know yet.
@ it.cafe At the table
[fame] Hai fame? = Are you hungry?
a Sì, tanta! = Yes, very!
a No, grazie. = No, thanks.
a Un po’. C’è della pizza? = A little. Is there any pizza? # puff: The p of ‹pizza› comes with no puff of air.
[bere] Che cosa prendi da bere? = What are you having to drink?
a Un’acqua frizzante, grazie. = Sparkling water, thanks.
a Per me un tè freddo. = An iced tea for me. # double: Hold the dd of ‹freddo›: stop for a moment, and then let it go.
a Vorrei una spremuta d’arancia. = I’d like a fresh orange juice.
[dolce] Vuoi un dolce? = Do you want dessert?
a Sì, vorrei il tiramisù. = Yes, I’d like the tiramisu. # beat: The weight is at the end of ‹tiramisù›: “tee-rah-mee-SOO.”
a No, sono a posto così. = No, I’m good.
a Magari un gelato. = Maybe an ice cream.
@ it.way Asking the way
[da-me] Vuoi venire da me? = Do you want to come over to my place?
a Volentieri! A che ora? = I’d love to! What time?
a Oggi non posso. Domani? = I can’t today. Tomorrow?
a Certo, arrivo subito. = Sure, I’ll be right there. # beat: The weight is at the front of ‹subito›: “SOO-bee-toh.”
[come-vai] Come vai a scuola? = How do you get to school?
a In autobus, con mio fratello. = By bus, with my brother.
a A piedi, sono dieci minuti. = I walk. It’s ten minutes.
a In macchina, con mia madre. = By car, with my mother. # double: The cch of ‹macchina› is a long k. Stop for a moment, and then let it go.
@ it.like Mi piace, mi piacciono
[musica] Che musica ti piace? = What music do you like?
a Un po’ di tutto. = A bit of everything. # double: Hold the tt of ‹tutto›: stop for a moment, and then let it go.
a Mi piace il rap italiano. = I like Italian rap.
a Mi piacciono le canzoni lente. = I like slow songs.
[materia] Qual è la tua materia preferita? = What’s your favorite subject?
a Scienze, perché facciamo esperimenti. = Science, because we do experiments. # sh: The sc of ‹Scienze› is “sh.”
a Mi piace molto l’arte. = I like art a lot.
a Educazione fisica, senza dubbio. = P.E., no question.
@ it.past-have Ho mangiato
[mangiato] Hai già mangiato? = Have you eaten yet?
a Sì, ho mangiato a casa. = Yes, I ate at home. # mute: ‹mangiato› has three beats, “mahn-JAH-toh.” Its i is only there to soften the g.
a Non ancora. E tu? = Not yet. How about you?
a Ho mangiato un panino al volo. = I grabbed a sandwich.
[ieri] Che cosa hai fatto ieri? = What did you do yesterday?
a Ho studiato tutto il giorno. = I studied all day. # h: The h of ‹Ho› is silent. It’s only the o.
a Ho giocato a basket con gli amici. = I played basketball with my friends.
a Niente di speciale. = Nothing special.
[compiti] Hai fatto i compiti? = Did you do the homework?
a Sì, tutti. = Yes, all of it.
a Quasi. Mi manca matematica. = Almost. I still have math left. # beat: The weight is on the third beat of ‹matematica›: “mah-teh-MAH-tee-kah.”
a No, li faccio stasera. = No, I’m doing it tonight.
[ritardo] Perché sei in ritardo? = Why are you late?
a Scusa, ho perso l’autobus. = Sorry, I missed the bus. # link: ‹l’autobus› runs together, as if it were one word.
a C’era molto traffico. = There was a lot of traffic.
a Non ho sentito la sveglia. = I didn’t hear my alarm.
@ it.past-be È arrivata
[partita] Com’è andata la partita? = How did the game go?
a Bene, abbiamo vinto! = Good, we won!
a Male, abbiamo perso tre a zero. = Badly. We lost three to nothing.
a Abbiamo pareggiato. = We tied. # double: The gg of ‹pareggiato› is a long j, as in “jam.” Hold it.
[film] Ti è piaciuto il film? = Did you like the movie?
a Sì, moltissimo! = Yes, a lot!
a Non molto. Il libro è più bello. = Not much. The book is better. # double: Hold the ll of ‹bello›.
a Sì, ma è troppo lungo. = Yes, but it’s too long.
[vacanza] Dove siete andati in vacanza? = Where did you all go on vacation?
a Siamo andati in montagna. = We went to the mountains. # ny: The gn of ‹montagna› is one sound, close to the “ni” of “onion.” You don’t hear a g.
a Al lago, dai miei zii. = To the lake, to my aunt and uncle’s.
a Siamo rimasti a casa. = We stayed home.
`

const GOAL = `
@ it.clock Numbers, time and days
[assenza] The day you missed | You were out sick yesterday. A friend from class calls you.
> Ciao! Stai meglio oggi? = Hi! Are you feeling better today?
? Say yes, and ask what homework there is. | sì, grazie | che compiti…?
a Sì, grazie. Che compiti ci sono? = Yes, thanks. What homework is there? # hard: The ch of ‹Che› is a k: “keh.”
> Dobbiamo leggere il capitolo tre. = We have to read chapter three.
? Ask when it’s due. | per quando…?
a Per quando è? = When’s it due? # kw: The qu of ‹quando› is “kw,” as in “quick.”
> Per domani. Ti mando i miei appunti? = Tomorrow. Do you want me to send you my notes?
? Say yes, and thank them. | sì, per favore | sei gentile
a Sì, per favore. Grazie, sei gentile. = Yes, please. Thanks, that’s kind of you. # ch: The g of ‹gentile› is the j of “jam.”
@ it.cafe At the table
[panino] A sandwich and a water | You’re at the counter of a café.
> Buongiorno. Che cosa prende? = Good morning. What will you have?
? Ask for a sandwich and a still water. | vorrei… | un panino | un’acqua naturale
a Vorrei un panino e un’acqua naturale, per favore. = I’d like a sandwich and a still water, please. # double: The cq of ‹acqua› is a long k. Hold it before the “w.”
> Il panino lo vuole caldo? = Do you want the sandwich hot?
? Say yes. | sì, caldo | grazie
a Sì, caldo, grazie. = Yes, hot, thanks. # vowel: The e that ends ‹grazie› is a whole vowel, “eh.” Don’t drop it.
> Ecco a Lei. Altro? = Here you are. Anything else?
? Say that’s all, and ask how much it is. | basta così | quant’è?
a No, basta così. Quant’è? = No, that’s all. How much is it? # link: ‹Quant’è› runs together, “kwahn-TEH.”
[scarpe] A bigger size | You’re in a shoe store.
> Buongiorno. Che cosa cerca? = Good morning. What are you looking for?
? Ask for a pair of black shoes, size forty. | cerco… | un paio di scarpe | numero quaranta
a Cerco un paio di scarpe nere, numero quaranta. = I’m looking for a pair of black shoes, size forty. # hard: The sc of ‹scarpe› is “sk,” with a hard c.
> Ecco. Come vanno? = Here you are. How do they fit?
? They’re too small. Ask for a bigger size. | sono piccole | ha un numero più grande?
a Sono piccole. Ha un numero più grande? = They’re small. Do you have a bigger size? # beat: The weight is at the front of ‹piccole›: “PEEK-koh-leh.”
> Sì, un attimo. Eccole! = Yes, just a moment. Here they are!
? These fit. Say so, and ask how much they are. | vanno bene | quanto costano?
a Vanno bene. Quanto costano? = These are fine. How much are they? # beat: The weight stays at the front of ‹costano›: “KOH-stah-noh.”
@ it.way Asking the way
[museo] Find the museum | You’re in a city you don’t know. You stop someone on the street.
? Ask how to get to the museum. | scusi | come arrivo…? | al museo
a Scusi, come arrivo al museo? = Excuse me, how do I get to the museum? # beat: The weight is on the e of ‹museo›: “moo-SEH-oh.”
> Sempre dritto, poi la seconda a sinistra. = Straight ahead, then the second left.
? Say it back, to be sure. | dritto | la seconda a sinistra | giusto?
a Dritto, poi la seconda a sinistra. Giusto? = Straight, then the second left. Right? # mute: ‹Giusto› has two beats, “JOO-stoh.” Its i is only there to soften the G.
> Esatto. È accanto alla chiesa. = Exactly. It’s next to the church.
? Thank them, and say goodbye. | grazie mille | arrivederci
a Grazie mille, arrivederci! = Thanks a lot, goodbye! # roll: The rr of ‹arrivederci› is rolled, and held longer than one r.
[cinema] A plan for Saturday | A friend calls you about a movie.
> Andiamo al cinema sabato? = Do you want to go to the movies on Saturday?
? Say yes, and ask what time. | sì, dai! | a che ora?
a Sì, dai! A che ora? = Yeah, let’s! What time? # hard: The ch of ‹che› is a k: “keh.”
> Alle cinque va bene? = Is five okay?
? Five is too early. Offer six thirty. | non posso | facciamo alle… | sei e mezza
a Alle cinque non posso. Facciamo alle sei e mezza? = I can’t at five. How about six thirty? # double: The cc of ‹Facciamo› is a long ch, as in “church.” Hold it.
> Perfetto. Dove ci vediamo? = Perfect. Where should we meet?
? Pick a place to meet. | ci vediamo… | davanti al cinema
a Ci vediamo davanti al cinema. = I’ll meet you in front of the movie theater. # beat: The weight is at the front of ‹cinema›: “CHEE-neh-mah.”
[festa] No, and still kind | A friend is having a party on a day you can’t go.
> Vieni alla mia festa venerdì? = Are you coming to my party on Friday?
? Thank them, say you can’t, and why. | grazie dell’invito | non posso | ho…
a Grazie dell’invito, ma venerdì non posso. Ho una partita. = Thanks for the invitation, but I can’t on Friday. I have a game. # link: ‹dell’invito› runs together, “del-leen-VEE-toh.”
> Peccato! E sabato? = Too bad! How about Saturday?
? Saturday works. Say so, and ask what you’ll do. | sabato posso | cosa facciamo?
a Sabato posso. Cosa facciamo? = I can on Saturday. What should we do? # beat: The weight is at the front of ‹Sabato›: “SAH-bah-toh.”
[biglietto] A train ticket | You’re at the ticket window of a train station.
> Buongiorno. Dove deve andare? = Good morning. Where do you need to go?
? Ask for a ticket to Bologna, for tomorrow morning. | un biglietto per… | domani mattina
a Un biglietto per Bologna, per domani mattina. = A ticket to Bologna, for tomorrow morning. # ny: The gn of ‹Bologna› is one sound, close to the “ni” of “onion.” You don’t hear a g.
> C’è un treno alle nove e uno alle undici. = There’s a train at nine and one at eleven.
? Take the one at nine, and ask how much it is. | quello delle nove | quanto costa?
a Quello delle nove. Quanto costa? = The one at nine. How much is it? # double: Hold the ll of ‹Quello›.
> Venti euro. Paga con la carta? = Twenty euros. Are you paying by card?
? You have cash. Say so. | no, in contanti
a No, in contanti. = No, in cash. # puff: Neither t of ‹contanti› comes with a puff of air.
@ it.past-have Ho mangiato
[ordine] The wrong order | You’re at a restaurant, and you ordered the risotto.
> Ecco le lasagne. = Here’s the lasagna.
? Say politely that you ordered the risotto. | scusi | ho ordinato…
a Scusi, ho ordinato il risotto. = Excuse me, I ordered the risotto. # double: Hold the tt of ‹risotto›: stop for a moment, and then let it go.
> Mi scusi! Glielo porto subito. = I’m sorry! I’ll bring it right away.
? Say it’s no problem, and thank them. | non c’è problema | grazie
a Non c’è problema, grazie. = No problem, thanks. # link: ‹c’è› is a single beat, “cheh,” with the ch of “church.”
[troppo-veloce] Too fast | You’re paying at a store, and the cashier asks you something.
> Ha la tessera o paga il prezzo intero? = Do you have the store’s card, or are you paying full price?
? Say you didn’t catch it, and ask them to say it more slowly. | scusi | non ho capito | più lentamente
a Scusi, non ho capito. Può ripetere più lentamente? = Sorry, I didn’t catch that. Could you say it again more slowly? # beat: The weight is in the middle of ‹capito›: “kah-PEE-toh.”
> Certo. Ha la tessera del negozio? = Of course. Do you have the store’s card?
? You don’t have one. Say so. | no, non ce l’ho
a No, non ce l’ho. = No, I don’t have one. # h: The h of ‹l’ho› is silent. It’s a single beat, “LOH.”
[zaino] A lost backpack | You’re at the school office. You had your backpack yesterday, and now you don’t.
> Buongiorno. Come posso aiutarti? = Good morning. How can I help you?
? Say hello, and that you lost your backpack yesterday. | ho perso… | lo zaino | ieri
a Buongiorno. Ieri ho perso lo zaino. = Good morning. I lost my backpack yesterday. # mute: ‹Buongiorno› has three beats, “bwon-JOR-noh.” Its i is only there to soften the g.
> Com’è? = What does it look like?
? Say what color it is, and one thing that’s in it. | è blu | dentro c’è… | un quaderno
a È blu, e dentro c’è un quaderno rosso. = It’s blue, and there’s a red notebook in it. # double: Hold the ss of ‹rosso›. The r that starts it is rolled.
> Vediamo. È questo? = Let’s see. Is it this one?
? It is! Say so, and thank them. | sì, è quello | grazie
a Sì, è proprio quello! Grazie mille. = Yes, that’s the one! Thank you so much. # kw: The qu of ‹quello› is “kw”: “KWEL-loh.”
`
export const DICO = bankOf('it', { back: BACK, answer: ANSWER, goal: GOAL })
