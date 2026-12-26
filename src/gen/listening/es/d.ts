// Numbers, prices, times, dates and phone numbers.

import { skill, type Unit } from '../kit.ts'

export const NUMBERS: Unit = {
  title: 'Numbers, times and dates',
  skills: [
    skill({
      id: 'hear.es.numbers', title: 'Sesenta or setenta',
      idea: 'A few numbers are easy to mix up. ‹Sesenta›, with two s sounds, is 60. ‹Setenta›, with a t, is 70. ‹Dos› and ‹doce›, ‹tres› and ‹trece› differ at the end.\nIn ‹sesenta y dos› the ten comes first, and the one after the ‹y›.\nWrite the ten down as you hear it, then add the rest. Digits are fine.',
      hint: 'Get the ten first. Then listen for what comes after the ‹y›.',
      examples: ['Tengo cuarenta y seis fotos. = I have 46 photos.', 'Hay catorce sillas. = There are 14 chairs.'],
      lines: `
        Mi tío tiene «sesenta y dos» años. = My uncle is 62. # ‹Sesenta› has two s sounds. ‹Setenta› has a t.
        w Mi tío tiene setenta y dos años. | Mi tío tiene sesenta y tres años.
        m My uncle is 72. | My uncle is 63. | My uncle is 52.
        Faltan «setenta» kilómetros para llegar. = There are 70 kilometers to go. # ‹Setenta›, like ‹siete›, has a t.
        w Faltan sesenta kilómetros para llegar. | Faltan setecientos kilómetros para llegar.
        Somos «trece» en el salón. = There are 13 of us in the classroom. # ‹Trece› has two beats, tre-ce. ‹Tres› has one.
        w Somos tres en el salón. | Somos treinta en el salón.
        m There are 3 of us in the classroom. | There are 30 of us in the classroom. | There are 12 of us in the classroom.
        La casa es el número «ciento cuarenta». = The house is number 140. # ‹Ciento cuarenta›, a hundred and forty. ‹Cuatrocientos› is 400.
        w La casa es el número cuatrocientos. | La casa es el número ciento catorce.
        Caben «quinientas» personas. = It holds 500 people. # 500 is the odd one: ‹quinientos›, and ‹quinientas› with ‹personas›.
        w Caben cincuenta personas. | Caben quince personas.
        m It holds 50 people. | It holds 15 people. | It holds 550 people.
        Leí «ochenta y nueve» páginas. = I read 89 pages. # The ten is ‹ochenta›, and ‹nueve› comes after the ‹y›.
        w Leí noventa y ocho páginas. | Leí ochenta y ocho páginas.
        El cuaderno tiene «doscientas doce» páginas. = The notebook has 212 pages. # ‹Doce› is 12 and has two beats. ‹Dos› has one.
        w El cuaderno tiene doscientas dos páginas. | El cuaderno tiene seiscientas doce páginas.
        m The notebook has 202 pages. | The notebook has 612 pages. | The notebook has 220 pages.
        Hay «dos mil» asientos en el teatro. = There are 2,000 seats in the theater. # ‹Mil› never takes an s: ‹dos mil›.
        w Hay doce mil asientos en el teatro. | Hay dos mil cien asientos en el teatro.
        Ganamos por «dieciséis» puntos. = We won by 16 points. # ‹Dieci-séis›: ten and six in one word.
        w Ganamos por diecisiete puntos. | Ganamos por seis puntos.
        m We won by 6 points. | We won by 17 points. | We won by 60 points.`,
    }),
    skill({
      id: 'hear.es.prices', title: 'How much is it?',
      idea: 'In a price, ‹con› joins the coins to the bills: ‹cuarenta con cincuenta› is 40.50.\nThe word ‹pesos› is often left out, so a bare number is a price.\n‹Mil› is a thousand, and hundreds are one word: ‹setecientos›.\nPrices come fast, but sellers are used to saying them twice.',
      hint: 'Listen for ‹con›: what comes after it is the coins.',
      examples: ['Son treinta con cincuenta. = That’s 30.50.', 'Cuesta mil pesos. = It costs 1,000 pesos.'],
      lines: `
        Son «ochenta y cinco» pesos. = That’s 85 pesos. # ‹Son›, they are, comes before a price you owe.
        w Son sesenta y cinco pesos. | Son ochenta y cinco centavos.
        m That’s 65 pesos. | That’s 85 cents. | That’s 58 pesos.
        El jugo cuesta «veintidós con cincuenta». = The juice costs 22.50. # ‹Con cincuenta›, with fifty: the coins.
        w El jugo cuesta treinta y dos con cincuenta. | El jugo cuesta veintidós con quince.
        m The juice costs 32.50. | The juice costs 22.15. | The juice costs 25.20.
        Le doy tres por «cien». = I’ll give you three for 100. # Exactly 100 is ‹cien›. ‹Ciento› goes on: ‹ciento diez›.
        w Le doy trece por cien. | Le doy tres por ciento veinte.
        La entrada vale «ciento diez» pesos. = A ticket costs 110 pesos. # ‹Ciento diez›. ‹Vale› is one more way to say it costs.
        w La entrada vale mil diez pesos. | La entrada vale ciento seis pesos.
        Está en oferta a «mil doscientos». = It’s on sale for 1,200. # ‹Mil›, and then ‹doscientos›: 1,000 and 200.
        w Está en oferta a mil seiscientos. | Está en oferta a dos mil doscientos.
        m It’s on sale for 1,600. | It’s on sale for 2,200. | It’s on sale for 1,012.
        Su cambio son «catorce» pesos. = Your change is 14 pesos. # ‹Cambio› is change, the money you get back.
        w Su cambio son cuarenta pesos. | Su cambio son cuatro pesos.
        m Your change is 40 pesos. | Your change is 4 pesos. | Your change is 13 pesos.
        Antes costaba «setecientos», ahora quinientos. = It used to cost 700. Now it’s 500. # ‹Sete-cientos›, from ‹siete›, and ‹seis-cientos›, from ‹seis›.
        w Antes costaba seiscientos, ahora quinientos. | Antes costaba setecientos, ahora cuatrocientos.
        Cuesta «nueve con noventa y nueve». = It costs 9.99. # Bills first, then ‹con›, then 99.
        w Cuesta noventa y nueve con nueve. | Cuesta nueve con noventa.
        Me cobraron «trescientos cincuenta» por el corte. = They charged me 350 for the haircut. # ‹Trescientos cincuenta›, with no ‹y› between hundreds and tens.
        w Me cobraron trescientos quince por el corte. | Me cobraron seiscientos cincuenta por el corte.
        m They charged me 315 for the haircut. | They charged me 650 for the haircut. | They charged me 305 for the haircut.`,
    }),
    skill({
      id: 'hear.es.times', title: 'What time?',
      idea: 'After the hour, ‹y› adds minutes: ‹las seis y diez›. ‹Y cuarto› is 15, and ‹y media› is 30.\nBefore the hour there are two ways. ‹Las siete menos cuarto› takes away. ‹Un cuarto para las siete›, common in Latin America, is a quarter to seven. Both are 6:45.\n‹La una› is the only hour with ‹la›.',
      hint: 'Catch the hour, then whether it’s ‹y›, ‹menos› or ‹para›.',
      examples: ['Son las tres y media. = It’s 3:30.', 'Falta un cuarto para las tres. = It’s 2:45.'],
      lines: `
        Nos vemos «a las siete y cuarto». = See you at 7:15. # ‹Cuarto›, a quarter, isn’t ‹cuatro›, four.
        w Nos vemos a las seis y cuarto. | Nos vemos a las siete y cuatro.
        m See you at 6:45. | See you at 7:04. | See you at 6:15.
        La película empieza «a las ocho y media». = The movie starts at 8:30. # ‹Y media›: and a half.
        w La película empieza a las ocho y diez. | La película empieza a las ocho menos diez.
        El último tren sale «a la una». = The last train leaves at one. # ‹La una› has ‹la›, and the a’s run together: “alauna.”
        w El último tren sale a las once. | El último tren sale a las nueve.
        m The last train leaves at eleven. | The last train leaves at nine. | The last train is an hour late.
        Son «las doce y veinte». = It’s 12:20. # ‹Doce› has two beats: do-ce.
        w Son las dos y veinte. | Son las doce y treinta.
        m It’s 2:20. | It’s 12:30. | It’s 11:40.
        Falta «un cuarto para las seis». = It’s 5:45. # A quarter is missing until six, so it isn’t six yet.
        & 5:45
        w Falta un cuarto para las siete. | Falta un cuarto para las dos.
        m It’s 6:15. | It’s 6:45. | It’s 5:15.
        Tengo cita «a las diez y diez». = I have an appointment at 10:10. # The hour, ‹y›, the minutes.
        w Tengo cita a las dos y diez. | Tengo cita a las seis y diez.
        El vuelo llega «a las cuatro de la tarde». = The flight gets in at four in the afternoon. # ‹De la tarde› settles which four it is.
        w El vuelo llega a las cuatro de la mañana. | El vuelo llega a las cinco de la tarde.
        Te llamo «como a las tres». = I’ll call you around three. # ‹Como a las›, about at, makes it loose.
        w Te llamo como a las seis. | Te llamo antes de las tres.
        m I’ll call you at exactly three. | I’ll call you three times. | I’ll call you before three.
        Hoy cenamos «a las nueve menos diez». = We ate dinner at 8:50 today. # ‹Menos diez› takes ten minutes away from nine.
        w Hoy cenamos a las nueve y diez. | Hoy cenamos a las once menos diez.
        m We ate dinner at 9:10 today. | We ate dinner at 10:50 today. | We ate dinner at 9:00 today.`,
    }),
    skill({
      id: 'hear.es.dates', title: 'What day?',
      idea: 'A date is ‹el›, the number, ‹de› and the month: ‹el cinco de marzo›. The day comes before the month, even in digits: 5/3 is March 5.\nThe first is ‹el primero›.\n‹Junio› and ‹julio› are one letter apart, June with an n. ‹Martes› and ‹miércoles› both start with m, but only one has three beats.',
      hint: 'Number first, then the month. Listen for an n or an l in ‹junio› and ‹julio›.',
      examples: ['Hoy es jueves. = Today is Thursday.', 'Nos vemos el diez de abril. = See you on April 10.'],
      lines: `
        Mi cumpleaños es «el dos de julio». = My birthday is July 2. # ‹Ju-lio›, with an l, is July.
        w Mi cumpleaños es el doce de julio. | Mi cumpleaños es el dos de junio.
        m My birthday is June 2. | My birthday is July 12. | My birthday is February 7.
        El examen es «el martes trece». = The test is Tuesday the 13th. # The day of the week, then the number.
        w El examen es el martes tres. | El examen es el miércoles trece.
        Mi prima nació en «dos mil once». = My cousin was born in 2011. # A year is read as one whole number: two thousand eleven.
        w Mi prima nació en dos mil doce. | Mi prima nació en dos mil uno.
        m My cousin was born in 2001. | My cousin was born in 2012. | My cousin was born in 2010.
        El curso empieza «el primero de agosto». = The course starts on August 1. # ‹El primero›, the first. After that they’re plain numbers.
        w El curso empieza el once de agosto. | El curso empieza el primero de marzo.
        La consulta es «el jueves a las tres». = The appointment is Thursday at three. # ‹El jueves›, on Thursday. No word for “on.”
        w La consulta es el viernes a las tres. | La consulta es el jueves a las seis.
        m The appointment is Friday at three. | The appointment is Thursday at six. | The appointment is on the third.
        Se mudan «en febrero». = They’re moving in February. # A month alone goes with ‹en›.
        w Se mudan en enero. | Se mudaron en febrero.
        El partido es «el veintiséis de mayo». = The game is May 26. # ‹Veinti-séis›: twenty and six in one word.
        w El partido es el veintisiete de mayo. | El partido es el dieciséis de mayo.
        m The game is May 27. | The game is May 16. | The game is March 26.
        La fiesta es «el sábado quince». = The party is Saturday the 15th. # ‹Quin-ce›, two beats. ‹Cinco› starts with an s sound.
        w La fiesta es el sábado cinco. | La fiesta es el domingo quince.
        Pagué la renta «el treinta de junio». = I paid the rent on June 30. # ‹Ju-nio›, with an n, is June.
        w Pagué la renta el trece de junio. | Pagué la renta el treinta de julio.
        m I paid the rent on July 30. | I paid the rent on June 13. | I paid the rent on June 3.`,
    }),
    skill({
      id: 'hear.es.phone', title: 'A phone number',
      idea: 'A phone number comes in groups, with a small stop after each. Hold one group, write it, and take the next.\nSome people say it digit by digit: ‹dos, tres›. Others say it in pairs: ‹veintitrés›. Both are 23.\nWrite digits. Dashes and spaces don’t matter. ‹Cero› is zero.',
      hint: 'Write each group in its pause, and don’t look back until the end.',
      examples: ['Es el cinco cinco cinco, cero uno, doce. = It’s 555-0112.', 'La clave es siete, cero, tres. = The code is 703.'],
      lines: `
        Mi número es «cinco cinco cinco, cero uno, veintitrés». = My number is 555-0123. # The last pair came as one number: ‹veintitrés›.
        w Mi número es cinco cinco cinco, cero uno, treinta y tres. | Mi número es cinco cinco cinco, cero uno, veintiséis.
        m My number is 555-0133. | My number is 555-0126. | My number is 555-1023.
        Márcame al «cinco cinco cinco, cero uno, sesenta y siete». = Call me at 555-0167. # ‹Sesenta y siete›: a six, then a seven.
        w Márcame al cinco cinco cinco, cero uno, setenta y seis. | Márcame al cinco cinco cinco, cero uno, setenta y siete.
        El de la clínica es «cinco cinco cinco, cero uno, cuarenta y dos». = The clinic’s is 555-0142. # ‹El de la clínica›, the clinic’s one: ‹número› is left out.
        w El de la clínica es cinco cinco cinco, cero uno, cincuenta y dos. | El de la clínica es cinco cinco cinco, cero uno, cuarenta y tres.
        Si no contesto, llama al «cinco cinco cinco, cero uno, noventa». = If I don’t answer, call 555-0190. # ‹Noventa› is a nine and a zero.
        w Si no contesto, llama al cinco cinco cinco, cero uno, setenta. | Si no contesto, llama al cinco cinco cinco, cero uno, diecinueve.
        m If I don’t answer, call 555-0170. | If I don’t answer, call 555-0119. | If I don’t answer, call 555-0109.
        La clave es «cuatro, ocho, uno, cinco». = The code is 4815. # One digit at a time, with a beat between.
        w La clave es cuatro, ocho, once. | La clave es cuatro, ocho, dos, cinco.
        m The code is 4825. | The code is 4185. | The code is 4850.
        La extensión es «dos cero seis». = The extension is 206. # Digit by digit. As a number it would be ‹doscientos seis›.
        w La extensión es doce cero seis. | La extensión es dos cero siete.
        Vivo en el departamento «tres cero dos». = I live in apartment 302. # Floor three, door two.
        w Vivo en el departamento tres cero doce. | Vivo en el departamento trece cero dos.
        m I live in apartment 312. | I live in apartment 1302. | I live in apartment 203.
        Su pedido es el «siete siete uno nueve». = Your order is number 7719. # A long number is easier in pairs: 77, then 19.
        w Su pedido es el siete siete nueve uno. | Su pedido es el seis seis uno nueve.
        Anota: «cinco cinco cinco, cero uno, quince». = Write this down: 555-0115. # ‹Quince› is 15, and ‹cincuenta› is 50.
        w Anota: cinco cinco cinco, cero uno, cincuenta. | Anota: cinco cinco cinco, cero uno, trece.
        m Write this down: 555-0150. | Write this down: 555-0113. | Write this down: 555-1015.`,
    }),
  ],
}
