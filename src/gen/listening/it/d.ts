// Italian sentences, then short talks.

import { skill, type Unit } from '../kit.ts'

export const TALKS: Unit = {
  title: 'Sentences and short talks',
  skills: [
    skill({
      id: 'hear.it.sentences', title: 'A whole sentence',
      idea: 'Nothing new here, only longer. Catch the verb first: it says who and when. Then hang the rest on it. Much of it is Spanish with another ending, so let that work for you: ‹devo studiare›, ‹debo estudiar›. If a piece goes by, write what you have and play it again. The second time you’ll know where the hole is.',
      hint: 'Catch the verb, then fill in on either side of it.',
      examples: ['Oggi non lavoro. = I’m not working today.', 'Fa freddo, chiudi la porta. = It’s cold. Close the door.'],
      lines: `
        Stasera «resto a casa» perché piove. = I’m staying home tonight because it’s raining. # ‹Resto›, I stay. The o is I.
        w Stasera resta a casa perché piove. | Stasera resto a casa perché studio.
        m I’m staying home tonight, but it isn’t raining. | He or she is staying home tonight because it’s raining. | I got home tonight in the rain.
        «Posso avere» il conto, per favore? = Can I have the check, please? # ‹Posso›, can I, as ‹puedo› is in Spanish.
        w Può portare il conto, per favore? | Posso pagare il conto, per favore?
        Domani «devo studiare» per l’esame. = I have to study for the test tomorrow. # ‹Devo›, I have to, and then the plain verb.
        w Domani deve studiare per l’esame. | Domani voglio studiare per l’esame.
        m I studied for the test yesterday. | I have a test tomorrow, and I didn’t study. | I want to study for the test tomorrow.
        «Non mi piace» il caffè amaro. = I don’t like bitter coffee. # ‹Mi piace› works like ‹me gusta›.
        w A me piace il caffè amaro. | Non mi piacciono i dolci amari.
        Il mio telefono «non funziona più». = My phone doesn’t work anymore. # ‹Non … più›, not anymore: a word on each side of the verb.
        w Il tuo telefono non funziona più. | Il mio telefono non funziona mai.
        m My phone works better now. | My phone still works. | I don’t use my phone anymore.
        «Ho dimenticato» l’ombrello in treno. = I left my umbrella on the train. # ‹Ho› and ‹-ato›: it’s done, and I did it.
        w Ha dimenticato l’ombrello in treno. | Ho trovato l’ombrello in treno.
        m I found an umbrella on the train. | I bought an umbrella at the station. | He or she left an umbrella on the train.
        «Andiamo a piedi», è vicino. = Let’s walk. It’s close. # ‹A piedi›, on foot, like ‹a pie›.
        w Andiamo in bici, è vicino. | Andate a piedi, è vicino.
        m Let’s drive. It’s far. | We walked, and it was far. | My feet hurt, but it’s close.
        Mia sorella «sta cucinando» la pasta. = My sister is cooking the pasta. # ‹Sta› and ‹-ando›, as ‹está cocinando› in Spanish.
        w Mia sorella sta mangiando la pasta. | Mia sorella ha cucinato la pasta.
        «Puoi aprire» la finestra? = Can you open the window? # ‹Puoi›, can you. ‹Posso›, can I.
        w Posso aprire la finestra? | Puoi chiudere la finestra?
        m Can I open the window? | Can you close the window? | Did you open the window?`,
    }),
    skill({
      id: 'hear.it.questions', title: 'Which question was it?',
      idea: '‹Chi› is who, with a k. ‹Che› and ‹cosa› are what. ‹Dove› is where, and ‹quando› when. Two can fool you after Spanish. ‹Come› is how, and not eats. ‹Perché› is both why and because. A yes-or-no question has the same words as a statement. Only the voice goes up at the end.',
      hint: 'Find the question word. A small one may stand in front: ‹di chi› is whose.',
      examples: ['Come stai? = How are you?', 'Quando torni? = When are you coming back?'],
      lines: `
        «Dove» hai comprato queste scarpe? = Where did you buy these shoes? # ‹Dove›, where, as ‹dónde›.
        w Quando hai comprato queste scarpe? | Dove hai messo queste scarpe?
        m When did you buy these shoes? | Why did you buy these shoes? | Where did you leave these shoes?
        «Quanto» costa questa borsa? = How much is this bag? # ‹Quanto›, how much. ‹Quando›, with a d, is when.
        w Quanto pesa questa borsa? | Quanto costano queste borse?
        «Perché» non vieni con noi? = Why don’t you come with us? # At the start of a question, ‹perché› is why.
        w Quando vieni con noi? | Perché non viene con noi?
        m When are you coming with us? | Who’s coming with us? | Why isn’t he or she coming with us?
        «A che ora» parte l’autobus? = What time does the bus leave? # ‹A che ora›, at what hour, as ‹a qué hora›.
        w Da dove parte l’autobus? | A che ora arriva l’autobus?
        m Where does the bus leave from? | What time does the bus get here? | Has the bus left?
        «Come» si chiama tua cugina? = What’s your cousin’s name? # ‹Come›, how: how does she call herself?
        w Come sta tua cugina? | Come si chiama tuo cugino?
        «Di chi» è questa bicicletta? = Whose bike is this? # ‹Di chi›, of whom, as ‹de quién›.
        w Per chi è questa bicicletta? | Dov’è la mia bicicletta?
        m Who is this bike for? | Where did this bike come from? | Who broke this bike?
        «Quale» preferisci, il rosso o il blu? = Which one do you like better, the red one or the blue one? # ‹Quale›, which one, as ‹cuál›.
        w Quale preferisci, il rosso o il verde? | Quale preferisce, il rosso o il blu?
        «Con chi» parli al telefono? = Who are you talking to on the phone? # ‹Con chi›, with whom, always at the front.
        w Con chi parla al telefono? | Quando parli al telefono?
        m Whose phone is this? | When do you talk on the phone? | Why are you on the phone?
        «Cosa» fai dopo la scuola? = What are you doing after school? # ‹Cosa›, ‹che› and ‹che cosa› are all what.
        w Cosa fa dopo la scuola? | Cosa hai fatto dopo la scuola?`,
    }),
    skill({
      id: 'hear.it.message', title: 'A message',
      idea: 'A message says who it is, ‹sono Marta›, then what’s happened, then what you should do. The first time, listen only for what’s happened. ‹Non posso›, I can’t, and ‹purtroppo›, unfortunately, tell you it’s coming. Go back for the names and the times. The things to do are short verbs: ‹chiama›, ‹porta›, ‹metti›.',
      hint: 'First time through: what’s happened? Leave the rest for the second.',
      examples: ['Sono in ritardo, scusa. = I’m late, sorry.', 'Chiamami dopo cena. = Call me after dinner.'],
      lines: `
        «Richiamami» quando puoi. = Call me back when you can. # ‹Ri-chiama-mi›: again, call, me.
        w Richiamalo quando puoi. | Richiamami quando torni.
        m I’ll call back when I can. | Call me when you get back. | You can call me again.
        «Ti aspetto» davanti alla scuola. = I’ll wait for you in front of the school. # ‹Ti›, you, before the verb. It sounds like “tiaspetto.”
        w Mi aspetti davanti alla scuola? | Ti aspetto dietro la scuola.
        m Wait for me in front of the school. | I’ll wait for you behind the school. | I’ll wait for you after school.
        «Scusa il ritardo», arrivo subito. = Sorry I’m late. I’ll be right there. # ‹Ritardo›, lateness. ‹Subito›, right away.
        w Scusa il ritardo, parto subito. | Scusate il ritardo, arriviamo subito.`,
      talks: `
        @ A voicemail
        Ciao, sono Marta.
        Stasera non posso venire al cinema, perché mio fratello sta male e resto con lui.
        Andate voi. Il film comincia alle nove.
        Ho già comprato il mio biglietto: lo può usare Paolo, se vuole.
        Ci sentiamo domani. Buona serata!
        ? Why did Marta call? | To say Marta isn’t coming | To invite everyone to a movie | To ask what time the movie starts | To say the movie is sold out # ‹Stasera non posso venire al cinema.›
        ? What’s the reason? | A sick brother | A lot of homework | No ticket | A movie Marta has seen already # ‹Mio fratello sta male e resto con lui.›
        ? What about Marta’s ticket? | Paolo can have it | Marta wants to sell it | Marta never bought one | It’s good for tomorrow too # ‹Lo può usare Paolo, se vuole.›

        @ A voicemail
        Buongiorno, chiamo dal ristorante Da Nino.
        Lei ha prenotato un tavolo per sabato alle otto, per quattro persone.
        Purtroppo alle otto siamo pieni.
        Abbiamo un tavolo alle sette, oppure alle nove e mezza.
        Può richiamarci entro venerdì?
        Grazie, e a presto.
        ? What does the restaurant need? | Another time for Saturday | Another day | The number of people | A name for the table # ‹Alle otto siamo pieni›, and then two other times.
        ? Which times are free? | 7:00 and 9:30 | 8:00 and 9:30 | 7:00 and 9:00 | 6:30 and 9:30 # ‹Alle sette, oppure alle nove e mezza.›
        ? When should the person call back? | By Friday | On Saturday morning | Tonight | Before eight # ‹Può richiamarci entro venerdì?› ‹Entro› is by.

        @ A message from a parent
        Ciao, sono la mamma.
        Ho lasciato la pasta nel forno. Devi solo scaldarla dieci minuti.
        Poi, per favore, porta fuori il cane, perché io torno tardi.
        C’è anche un pacco davanti alla porta: mettilo in casa prima che piova.
        Un bacio!
        ? What’s the message for? | Leaving a few things to do | Asking for a ride home | Saying dinner is canceled | Asking who’s at home # The pasta, the dog, and the package.
        ? What needs doing with the pasta? | Warm it up for ten minutes | Cook it for ten minutes | Put it in the fridge | Leave it for later # ‹Devi solo scaldarla dieci minuti.›
        ? When should the package come in? | Before it rains | Before dinner | After the walk | When Mom gets home # ‹Prima che piova.›`,
    }),
    skill({
      id: 'hear.it.out', title: 'Out and about',
      idea: 'A loudspeaker says who it’s for, what’s changed, and the new number. At a station, listen for ‹binario›, the track, and ‹in ritardo›, late. The new one often comes with ‹e non›: ‹dal cinque, e non dal tre›. Directions are verbs and landmarks: ‹gira a destra›, ‹sempre dritto›, ‹fino alla chiesa›.',
      hint: 'What’s changed? Listen for ‹e non›, and take the other one.',
      examples: ['Sempre dritto, poi a sinistra. = Straight ahead, then left.', 'Il treno è in orario. = The train is on time.'],
      lines: `
        «Gira a destra» dopo il ponte. = Turn right after the bridge. # ‹Destra›, right. ‹Dritto›, straight.
        w Gira a sinistra dopo il ponte. | Vai dritto dopo il ponte.
        m Turn left after the bridge. | Turn right before the bridge. | Go straight after the bridge.
        Il prossimo treno «è in ritardo». = The next train is late. # ‹In ritardo›, late. ‹In orario›, on time.
        w Il prossimo treno è in arrivo. | Il primo treno è in ritardo.
        m The next train is arriving. | The next train is the last. | The next train is on time.
        «È vietato» toccare i quadri. = Touching the paintings isn’t allowed. # ‹Vietato›, forbidden: the first word on many signs.
        w È vietato fotografare i quadri. | È permesso toccare i quadri.`,
      talks: `
        @ An announcement at a station
        Attenzione, prego.
        Il treno regionale delle dieci e venti per Bologna oggi parte dal binario cinque, e non dal binario tre.
        Il treno ha quindici minuti di ritardo.
        Il bar della stazione è chiuso, ma c’è dell’acqua gratis in sala d’attesa.
        Ci scusiamo per il disagio.
        ? What’s changed about the train? | The track and the time | Only the track | Only the time | The track and where it’s going # ‹Dal binario cinque, e non dal binario tre›, and ‹quindici minuti di ritardo›.
        ? About when will it leave? | 10:35 | 10:20 | 10:05 | 10:50 # It was the 10:20, and it’s fifteen minutes late.
        ? What’s in the waiting room? | Free water | A café | People to ask | New tickets # ‹C’è dell’acqua gratis in sala d’attesa.›

        @ Someone giving directions
        Per andare al mercato, esci dall’albergo e gira a destra.
        Vai sempre dritto fino alla chiesa.
        Dopo la chiesa c’è un ponte. Attraversa il ponte, e il mercato è subito a sinistra.
        È aperto solo la mattina, quindi vai prima di mezzogiorno.
        ? Where do these directions go? | To a market | To a church | To a hotel | To a bridge # ‹Per andare al mercato.› The rest are on the way.
        ? What do you do after the church? | Cross a bridge | Turn left | Turn right | Ask someone # ‹Attraversa il ponte.› The market comes after that.
        ? When’s a good time to go? | In the morning | In the afternoon | At any time | In the evening # ‹È aperto solo la mattina.›

        @ A guide at the door
        Benvenuti al museo.
        La visita comincia al primo piano e dura circa un’ora.
        Potete fare foto, ma senza flash.
        Lasciate gli zaini grandi all’ingresso: è gratis.
        Il bar oggi è chiuso, ma potete mangiare in giardino.
        Buona visita!
        ? Who’s this for? | People about to see a museum | People leaving a museum | People looking for work there | People buying food # ‹Benvenuti al museo›, and ‹la visita comincia›.
        ? What’s true about photos? | They’re fine without a flash | They’re not allowed | They cost extra | They’re only allowed outside # ‹Potete fare foto, ma senza flash.›
        ? What should happen to big backpacks? | They stay at the entrance | They go upstairs | They have to be paid for | They can come along # ‹Lasciate gli zaini grandi all’ingresso.›`,
    }),
    skill({
      id: 'hear.it.story', title: 'A little story',
      idea: 'What happened comes in two pieces: ‹ho perso›, I lost; ‹ha detto›, he or she said. Catch the ‹-ato›, ‹-uto›, ‹-so› or ‹-tto› at the end. The words that move it along: ‹allora›, so; ‹poi›, then; ‹alla fine›, in the end. Leave the words you don’t know. If you have who, and what went wrong, you have the story.',
      hint: 'Who, and what went wrong? Leave the rest.',
      examples: ['Poi è arrivato mio zio. = Then my uncle got there.', 'Alla fine abbiamo riso. = In the end we laughed.'],
      lines: `
        «All’improvviso» si è spenta la luce. = Suddenly the light went out. # ‹All’improvviso›, suddenly: here comes the turn.
        w All’improvviso si è accesa la luce. | All’improvviso si è chiusa la porta.
        m Suddenly the light came on. | Suddenly the window opened. | Suddenly the door closed.
        «Alla fine» è andato tutto bene. = In the end it all went well. # ‹Alla fine›, in the end.
        w Alla fine è andato tutto male. | Alla festa è andato tutto bene.
        m It went well until the end. | At the party it all went well. | In the end everyone left.
        «Per fortuna» nessuno si è fatto male. = Luckily nobody got hurt. # ‹Per fortuna›, by luck. ‹Farsi male› is to get hurt.
        w Per fortuna nessuno è rimasto male. | Per fortuna nessuno sta male.`,
      talks: `
        @ A story
        Ieri ho perso il telefono.
        L’ho cercato in camera, in cucina e nello zaino, ma niente.
        Allora mia sorella mi ha chiamato.
        Il telefono ha suonato nel frigorifero!
        Era lì, accanto al latte. Forse avevo troppo sonno.
        ? What’s the story about? | Looking for a phone | Buying a phone | A call from a stranger | A fridge that stopped working # ‹Ho perso il telefono›, and then the search.
        ? How did it turn up? | Someone called it | Someone saw it | It was in the backpack | It fell out # ‹Mia sorella mi ha chiamato›, and it rang.
        ? Where was it? | In the fridge | In the bedroom | Under a backpack | In the sister’s room # ‹Nel frigorifero›, ‹accanto al latte›.

        @ A story
        Ogni estate andiamo dai nonni in campagna.
        Il nonno si alza alle cinque e dà da mangiare alle galline.
        La nonna fa il pane, e io raccolgo i pomodori.
        La sera mangiamo tutti insieme fuori, sotto un grande albero.
        Non c’è internet, ma nessuno si annoia.
        ? What is this about? | Summers at the grandparents’ | One bad day in the country | A trip that’s planned | A farm that’s for sale # ‹Ogni estate›: it happens every summer.
        ? What does the speaker do there? | Picks tomatoes | Feeds the hens | Makes the bread | Gets up at five # ‹Io raccolgo i pomodori.› The rest are the grandparents’ jobs.
        ? What’s true of the evenings? | They eat outside | They go to bed at five | They’re bored | They watch a movie # ‹Mangiamo tutti insieme fuori.›

        @ A story
        Domenica mio zio ha cucinato per la prima volta.
        Ha letto la ricetta, ma ha messo dieci spicchi d’aglio invece di due.
        Nessuno voleva dire niente.
        Poi la mia cuginetta ha chiesto: ma chi ha ancora fame?
        Abbiamo riso tutti, e alla fine abbiamo ordinato la pizza.
        ? What went wrong? | There was far too much garlic | The food burned | Nobody was hungry | The pizza never came # ‹Dieci spicchi d’aglio invece di due.›
        ? Who spoke up first? | A little cousin | The uncle | The speaker | Nobody # ‹La mia cuginetta ha chiesto.› A ‹cuginetta› is a little girl cousin.
        ? What did they eat in the end? | Pizza | The uncle’s pasta | Garlic bread | Nothing at all # ‹Alla fine abbiamo ordinato la pizza.›`,
    }),
  ],
}
