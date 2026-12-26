// Italian numbers, times, prices and dates.

import { skill, type Unit } from '../kit.ts'

export const NUMBERS: Unit = {
  title: 'Numbers, times and prices',
  skills: [
    skill({
      id: 'hear.it.numbers', title: 'Sessanta or settanta',
      idea: 'A number is one long word: ‹trentadue›, with no “and” inside. From 40 up, tens end in ‹-anta›, where Spanish has ‹-enta›. ‹Sessanta›, ses-SAN-ta, is 60. ‹Settanta›, set-TAN-ta, is 70. Teens are the other way round. Up to 16 they end in ‹-dici›: ‹quindici›. From 17 on they start with ‹dici-›: ‹diciotto›. Digits are fine.',
      hint: 'Get the front of the number, then the rest. In a teen, one end is ‹dici›.',
      examples: ['Ho quaranta euro. = I have 40 euros.', 'Siamo in undici. = There are 11 of us.'],
      lines: `
        Mio zio ha «sessantadue» anni. = My uncle is 62. # ses-SAN-ta. ‹Settanta› is set-TAN-ta, like ‹sette›.
        w Mio zio ha settantadue anni. | Mio zio ha sessantatré anni.
        m My uncle is 72. | My uncle is 63. | My uncle is 26.
        Ci sono «ventotto» studenti in classe. = There are 28 students in class. # ‹Venti› loses its i before ‹otto›.
        w Ci sono ventisette studenti in classe. | Ci sono diciotto studenti in classe.
        m There are 27 students in class. | There are 18 students in class. | There are 88 students in class.
        L’autobus è il numero «quattordici». = The bus is number 14. # ‹Quattor-dici›: ‹dici› at the end, so it’s a teen.
        w L’autobus è il numero quaranta. | L’autobus è il numero quindici.
        Il paese ha «novemila» abitanti. = The town has 9,000 people. # One thousand is ‹mille›. From two on it’s ‹mila›.
        w Il paese ha novecento abitanti. | Il paese ha diciannovemila abitanti.
        m The town has 900 people. | The town has 19,000 people. | The town has 90,000 people.
        Siamo a pagina «settantasei». = We’re on page 76. # ‹Settanta› and ‹sei›.
        w Siamo a pagina sessantasei. | Siamo a pagina settantasette.
        Ho risposto a «diciannove» domande. = I answered 19 questions. # ‹Dici› in front, then ‹-nnove›: ten and nine.
        w Ho risposto a nove domande. | Ho risposto a diciassette domande.
        m I answered 9 questions. | I answered 17 questions. | I answered 90 questions.
        Mancano «trentacinque» minuti. = There are 35 minutes left. # ‹Trenta› and ‹cinque›, with nothing between.
        w Mancano venticinque minuti. | Mancano trentatré minuti.
        La scala ha «centoventi» gradini. = The staircase has 120 steps. # ‹Cento› and ‹venti›, in one word.
        w La scala ha cento gradini. | La scala ha centoundici gradini.
        È la stanza «duecentododici». = It’s room 212. # ‹Duecento-dodici›. ‹Dodici›, 12, is ‹doce›.
        w È la stanza duecentodue. | È la stanza trecentododici.
        m It’s room 202. | It’s room 312. | It’s room 210.`,
    }),
    skill({
      id: 'hear.it.times', title: 'At what time?',
      idea: 'It works as in Spanish. ‹Alle otto› is at eight, and ‹all’una› at one. ‹E mezza› is 30, ‹e un quarto› is 15, and ‹meno un quarto› takes 15 away. Stations and posters count to 24, so ‹le venti› is 8 in the evening. Take away twelve. ‹Verso le cinque› is around five.',
      hint: 'Get the hour, then ‹e› for past it or ‹meno› for before it.',
      examples: ['Sono le quattro. = It’s four o’clock.', 'È l’una e mezza. = It’s 1:30.'],
      lines: `
        Il film comincia «alle nove e mezza». = The movie starts at 9:30. # ‹E mezza›, and a half.
        w Il film comincia alle nove e un quarto. | Il film comincia alle sei e mezza.
        m The movie starts at 9:15. | The movie starts at 6:30. | The movie starts at 8:30.
        Ceniamo «alle otto». = We eat dinner at eight. # ‹Alle›, at the.
        w Ceniamo alle sette. | Cenate alle otto.
        Il treno parte «alle diciotto e dieci». = The train leaves at 6:10 in the evening. # 18:10. Take away twelve, and it’s 6:10.
        & alle 6:10 | alle 6:10 di sera
        w Il treno parte alle sedici e dieci. | Il treno parte alle diciotto e venti.
        m The train leaves at 8:10 in the evening. | The train leaves at 4:10 in the afternoon. | The train leaves at 6:20 in the evening.
        Sono «le due e un quarto». = It’s 2:15. # ‹Le due›, two, and a quarter.
        w Sono le due meno un quarto. | Sono le dodici e un quarto.
        m It’s 1:45. | It’s 12:15. | It’s 2:45.
        Arrivo «verso le cinque». = I’ll get there around five. # ‹Verso›, toward: more or less.
        w Arrivo prima delle cinque. | Arrivo verso le quindici.
        Il museo chiude «alle sette meno un quarto». = The museum closes at 6:45. # Seven, less a quarter.
        w Il museo chiude alle sette e un quarto. | Il museo chiude alle sei meno un quarto.
        m The museum closes at 7:15. | The museum closes at 5:45. | The museum closes at 7:45.
        Ci vediamo «all’una» davanti al bar. = See you at one in front of the café. # ‹All’una›, one word by ear. ‹Alle undici› is eleven.
        w Ci vediamo alle undici davanti al bar. | Ci vediamo alle nove davanti al bar.
        La farmacia è aperta «dalle nove alle tredici». = The pharmacy is open from nine to one. # ‹Dalle … alle …›, from and to. 13 is one in the afternoon.
        w La farmacia è aperta dalle nove alle tre. | La farmacia è aperta dalle otto alle tredici.
        m The pharmacy is open from nine to three. | The pharmacy is open from eight to one. | The pharmacy is open from one to nine.
        Mi alzo «alle sei e venti». = I get up at 6:20. # The hour, ‹e›, the minutes.
        w Mi alzo alle sei e dieci. | Mi alzo alle sette e venti.`,
    }),
    skill({
      id: 'hear.it.prices', title: 'What price, what day?',
      idea: '‹Tre euro e cinquanta› is 3.50. ‹Euro› never changes. The days ‹lunedì› to ‹venerdì› end strong, on the ì. ‹Sabato› and ‹domenica› don’t. A date is ‹il›, or ‹l’› before 8 and 11, then the number and the month, with no “of”: ‹il tre maggio›. Only the first is ‹il primo›. On a sign, 3/5 is May 3.',
      hint: 'Number first. Then ask what it counts: euros, or days of a month.',
      examples: ['Sono dieci euro. = That’s 10 euros.', 'Oggi è il due giugno. = Today is June 2.'],
      lines: `
        Sono «quattro euro e cinquanta». = That’s 4.50 euros. # Euros first, then ‹e› and the cents.
        w Sono quattro euro e quindici. | Sono quattordici euro e cinquanta.
        m That’s 4.15 euros. | That’s 14.50 euros. | That’s 5.40 euros.
        Il biglietto costa «dodici euro». = The ticket costs 12 euros. # ‹Do-dici›, 12. ‹Due› is 2.
        w Il biglietto costa due euro. | Il biglietto costa sedici euro.
        Il mio compleanno è «il tre maggio». = My birthday is May 3. # ‹Maggio›, May. ‹Marzo› is March.
        w Il mio compleanno è il tre marzo. | Il mio compleanno è il tredici maggio.
        m My birthday is March 3. | My birthday is May 13. | My birthday is May 30.
        La festa è «sabato sera». = The party is Saturday night. # ‹Sabato›, with the weight on the first a.
        w La festa è venerdì sera. | La festa è sabato mattina.
        Il negozio è chiuso «il lunedì». = The store is closed on Mondays. # ‹Il lunedì›, with ‹il›, is every Monday.
        w Il negozio è chiuso la domenica. | Il negozio è chiuso il mercoledì.
        m The store is closed on Sundays. | The store is closed on Wednesdays. | The store is only open on Mondays.
        Con lo sconto viene «ventinove euro». = With the discount it comes to 29 euros. # ‹Viene›, it comes to.
        w Con lo sconto viene trentanove euro. | Con lo sconto viene ventisette euro.
        m With the discount it comes to 39 euros. | With the discount it comes to 27 euros. | With the discount it comes to 20 euros.
        Partiamo «il primo agosto». = We leave on August 1. # Only the first of the month is ‹primo›.
        w Partiamo il primo ottobre. | Partiamo il sei agosto.
        Due caffè fanno «due euro e quaranta». = Two coffees come to 2.40 euros. # ‹Quaranta›, 40. ‹Quattordici›, 14.
        w Due caffè fanno tre euro e quaranta. | Due caffè fanno due euro e quattordici.
        m Two coffees come to 3.40 euros. | Two coffees come to 2.14 euros. | Two coffees come to 2.04 euros.
        L’esame è «giovedì undici». = The test is Thursday the 11th. # ‹Giovedì›, as in ‹jueves›.
        w L’esame è martedì undici. | L’esame è giovedì sei.`,
    }),
  ],
}
