// Every made question of Spanish reading, worked out again from what's printed.
// The words are typed here a second time, the other way around, and the verbs
// come from the Spanish page's conjugator. Test code.

import { command, form, PERSONS, unaccent } from '../spanish/conjugate.ts'
import type { Checkers, Printed } from '../plain/check/read.ts'

const one = (q: Printed, ok: (o: string) => boolean): string => { const all = q.options.filter(ok); if (all.length !== 1) throw new Error(`${all.length} fit: ${q.options.join(' / ')}`); return all[0] }
const list = (s: string): string[] => s.split(',').map((x) => x.trim())
/** "spoon cuchara, fork tenedor": the last word is the Spanish. */
const book = (s: string): (readonly [en: string, es: string])[] => list(s).map((x) => { const at = x.lastIndexOf(' '); return [x.slice(0, at), x.slice(at + 1)] as const })
/** What's between backticks. */
const ticked = (s: string): string[] => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1])
const lastLine = (q: Printed): string => q.all.split('\n').at(-1)!

const BOOKS: Readonly<Record<string, string>> = {
  food: 'garlic ajo, sugar azúcar, onion cebolla, raw crudo, spoon cuchara, knife cuchillo, breakfast desayuno, sweet dulce, stove estufa, fry freír, fresh fresco, strawberries fresas, beans frijoles, oven horno, egg huevo, ripe maduro, corn maíz, mix mezclar, pot olla, order pedir, peel pelar, fish pescado, spicy picante, plate plato, chicken pollo, dessert postre, taste probar, cheese queso, fridge refrigerador, salt sal, pan sartén, napkin servilleta, cup taza, fork tenedor, glass vaso, rice arroz',
  house: 'pillow almohada, turn off apagar, fix arreglar, bathroom baño, sweep barrer, trash basura, bed cama, close cerrar, blanket cobija, kitchen cocina, comfortable cómodo, building edificio, elevator elevador, stairs escaleras, broom escoba, mirror espejo, soap jabón, wash lavar, clean limpios, key llave, dark oscuro, wall pared, yard patio, floor piso, door puerta, rent renta, noisy ruidosa, sheets sábanas, chair silla, dirty sucio, roof techo, towel toalla, empty vacía, neighbor vecino, window ventana',
  town: 'airport aeropuerto, seat asiento, plane avión, get off bajar, boat barco, bicycle bicicleta, ticket boleto, street calle, highway carretera, downtown centro, near cerca, cross cruzar, block cuadra, straight derecho, turn doblar, entrance entrada, corner esquina, station estación, church iglesia, far lejos, full lleno, arrive llegar, suitcase maleta, map mapa, stop parada, passenger pasajero, miss perder, next próxima, bridge puente, exit salida, traffic light semáforo, train tren, travel viajar, trip viaje, flight vuelo',
  money: 'savings ahorros, save ahorrar, cheap barato, bill billete, bag bolsa, pocket bolsillo, change cambio, shirt camisa, expensive caro, wallet cartera, customer cliente, buy comprar, check cuenta, discount descuento, return devolver, owner dueña, cash efectivo, line fila, spend gastar, free gratis, market mercado, coin moneda, new nuevos, price precio, lend prestar, try on probar, receipt recibo, gift regalo, broken roto, size talla, card tarjeta, store tienda, used usado, sell vender, shoes zapatos',
  body: 'mouth boca, arm brazo, head cabeza, tired cansado, appointment cita, neck cuello, finger dedo, rest descansar, tooth diente, hurt doler, sick enferma, nurse enfermera, back espalda, stomach estómago, sneeze estornudar, fever fiebre, throat garganta, swollen hinchado, shoulder hombro, bone hueso, hand mano, dizzy mareado, ear oído, eye ojo, pill pastilla, foot pie, prescription receta, cold resfriado, breathe respirar, knee rodilla, healthy sano, ankle tobillo, cough tos, swallow tragar, bandage venda',
  weather: 'coat abrigo, sunrise amanecer, heat calor, sky cielo, melt derretir, clear up despejar, cool fresco, cold frío, strong fuerte, degrees grados, ice hielo, winter invierno, rain llover, rain lluvia, wet mojado, snow nevar, fog niebla, snow nieve, cloud nube, cloudy nublado, fall otoño, umbrella paraguas, spring primavera, forecast pronóstico, lightning relámpago, dry seco, sunny soleado, shade sombra, blow soplar, storm tormenta, thunder trueno, summer verano, wind viento',
  work: 'learn aprender, grade calificación, hire contratar, notebook cuaderno, break descanso, hard difícil, company empresa, teach enseñar, hand in entregar, interview entrevista, team equipo, mistake error, test examen, explain explicar, easy fácil, earn ganar, tool herramienta, schedule horario, boss jefa, pencil lápiz, ready listo, teacher maestra, subject materia, busy ocupado, forget olvidar, page página, question pregunta, answer respuesta, summary resumen, meeting reunión, salary sueldo, homework tarea, late tarde, job trabajo',
  feelings: 'hug abrazar, hug abrazo, bored aburrido, thank agradecer, joy alegría, friendship amistad, scared asustado, help ayuda, jealous celoso, joke chiste, trust confianza, angry enojado, hope esperanza, miss extrañar, happy feliz, tear lágrima, cry llorar, fear miedo, nervous nervioso, pride orgullo, proud orgulloso, worry preocupar, laugh reír, laughter risa, secret secreto, smile sonreír, smile sonrisa, surprise sorpresa, surprised sorprendido, luck suerte, dream sueño, shy tímido, calm tranquilo, sad triste, embarrassment vergüenza',
  tech: 'update actualización, off apagada, turn off apagar, app aplicación, file archivo, headphones audífonos, battery batería, delete borrar, button botón, search búsqueda, camera cámara, charge cargar, charger cargador, folder carpeta, share compartir, computer computadora, connect conectar, password contraseña, email correo, account cuenta, download descargar, available disponible, link enlace, save guardar, printer impresora, slow lento, call llamada, cell phone celular, message mensaje, screen pantalla, on prendida, fast rápida, network red, upload subir, keyboard teclado, user usuario',
}
/** The words to sort, typed again: the first group, then the second. A few words of each question, to tell which is asked for. */
const SORTS: Readonly<Record<string, readonly [first: string, firstAsks: RegExp, second: string]>> = {
  food: ['arroz, cebolla, ajo, frijoles, fresa, huevo, lechuga, maíz, pollo, queso', /can you eat/, 'cuchara, cuchillo, horno, olla, plato, sartén, servilleta, taza, tenedor, vaso'],
  house: ['escaleras, pared, pasillo, piso, puerta, techo, ventana', /part of the building/, 'almohada, cama, cobija, escoba, espejo, sábanas, silla, toalla'],
  town: ['autobús, avión, barco, bicicleta, carro, tren', /take you/, 'aeropuerto, esquina, estación, iglesia, parada, puente, semáforo'],
  money: ['bufanda, camisa, chamarra, gorra, pantalón, vestido, zapatos', /wear/, 'billete, cuenta, descuento, efectivo, moneda, precio, recibo'],
  body: ['boca, diente, frente, nariz, ojo, oreja', /are part/, 'brazo, dedo, espalda, hombro, mano, pie, rodilla, tobillo'],
  weather: ['abrigo, botas, bufanda, gorro, guantes, paraguas', /wear or carry/, 'granizo, lluvia, niebla, nieve, tormenta, viento'],
  work: ['alumno, cliente, directora, entrenador, jefa, maestra, vendedor', /people/, 'borrador, calculadora, cuaderno, lápiz, libro, regla'],
  feelings: ['agradecido, contento, feliz, orgulloso, tranquilo', /like to be/, 'aburrido, asustado, celoso, enojado, preocupado, triste'],
  tech: ['audífonos, cámara, cargador, celular, pila, teclado', /hold in your hand/, 'actualización, aplicación, búsqueda, contraseña, correo electrónico, enlace'],
}
function topic(name: string): Checkers {
  const all = book(BOOKS[name]), en = (es: string): string => { const hit = all.filter(([, x]) => x === es); if (hit.length !== 1) throw new Error(`${hit.length} for ${es}`); return hit[0][0] }
  return {
    [`es.r.${name}/meaning`]: (q) => one(q, (o) => o === en(ticked(lastLine(q))[0])),
    [`es.r.${name}/is-it`]: (q) => (/“(.+)\.”$/.exec(lastLine(q))![1] === en(ticked(lastLine(q))[0]) ? 'True' : 'False'),
    [`es.r.${name}/sort-them`]: (q) => { const [a, asks, b] = SORTS[name], first = list(a), second = list(b); for (const o of q.options) if (first.includes(o) === second.includes(o)) throw new Error(o); return q.options.filter((o) => (asks.test(q.all) && !/aren’t/.test(q.all) ? first : second).includes(o)) },
    // The English sentence says what's missing, and the first letter which of its words it is. One word can be a thing and an action, "rain" or "a smile": then the gap says which.
    [`es.r.${name}/gap`]: (q) => {
      const said = q.all.split('\n')[0], line = q.rows[0][0], letter = ticked(lastLine(q))[0]
      let hit = all.filter(([e, s]) => new RegExp(`\\b${e}\\b`, 'i').test(said) && unaccent(s[0]) === letter)
      if (hit.length > 1) hit = hit.filter(([, s]) => /(?:ar|er|ir|ír)$/.test(s) === /(?:^| )(?:a|quiero|puedo|sabe|que|hizo|a|de) ___/i.test(line) && !line.includes(s))
      if (hit.length !== 1) throw new Error(`${hit.map((x) => x[1]).join()} for ${said}`)
      return hit[0][1]
    },
  }
}

/** "ciento veinticinco" as a number: what each word is worth, added up. */
const WORTH: Readonly<Record<string, number>> = Object.fromEntries('un 1,uno 1,una 1,dos 2,tres 3,cuatro 4,cinco 5,seis 6,siete 7,ocho 8,nueve 9,diez 10,once 11,doce 12,trece 13,catorce 14,quince 15,dieciséis 16,diecisiete 17,dieciocho 18,diecinueve 19,veinte 20,veintidós 22,veintitrés 23,veinticuatro 24,veinticinco 25,veintiséis 26,veintisiete 27,veintiocho 28,veintinueve 29,treinta 30,cuarenta 40,cincuenta 50,sesenta 60,setenta 70,ochenta 80,noventa 90,ciento 100,doscientos 200,trescientos 300,cuatrocientos 400,quinientos 500,seiscientos 600,setecientos 700,ochocientos 800,novecientos 900,cuarto 15,media 30'.split(',').map((x) => { const [w, n] = x.split(' '); return [w, Number(n)] }))
const worth = (s: string): number => s.toLowerCase().split(/[^a-záéíóúñ]+/).reduce((n, w) => n + (w === 'y' ? 0 : WORTH[w] ?? 0), 0)

const FRIENDS = book('right now actualmente, go to asistir, folder carpeta, success éxito, long largo, relatives parientes, reading lectura, answer contestar, factory fábrica, put up with soporto, hope to pretenden, glass vaso, remember recordar, countryside campo, piece of news noticia, clothes ropa, soup sopa, school colegio, a rude thing grosería, put in introduzca, lately últimamente, healthy sano, carry out realizar, sensitive sensible, bookstore librería')
const REAL = book('library biblioteca, exit salida, soap jabón, rope cuerda, vase florero, fabric tela, large grande, college universidad, parents padres, carpet alfombra, camp campamento, to assist ayudar')
const SIGNS: Readonly<Record<string, RegExp>> = { EMPUJE: /^Push/, JALE: /^Pull/, TOCAR: /touch/, PASTO: /grass/, VACACIONES: /vacation/, 'SE VENDE': /sale/, RENTA: /rent/, ESTACIONARSE: /parking/, FILA: /Line/, APAGUE: /Turn off/, PERRO: /dog/, BASURA: /litter/, AGITE: /Shake/, MOJADO: /Wet/, SERVICIO: /order/, TIMBRE: /bell/, ESPERE: /Wait/, DERECHA: /right$/, SILENCIO: /Quiet/, PASO: /way through/, CIERRE: /Close the/ }
const ORDERED = list('abrir, apagar, cerrar, correr, dormir, elegir, empujar, escribir, esperar, guardar, hacer, leer, pagar, poner, salir, seguir, subir, tirar, tocar, traer')
/** What gives each kind of text away. */
const KINDS_OF: readonly (readonly [RegExp, string])[] = [[/papas|huevos/, 'A recipe'], [/precio|gratis/, 'An ad for a store'], [/cielo|temperaturas/, 'A weather report'], [/servicio|final/, 'A review'], [/llegué|prestas/, 'A text to a friend'], [/mesero|sueldo/, 'A job opening'], [/cuadras|puente/, 'Directions to a place'], [/ayer/, 'A news story']]
const ENGLISH_TWINS = list('information, attention, celebration, education, condition, tradition, conversation, invitation, imagination, situation, protection, operation, population, decoration, production, university, community, opportunity, electricity, reality, possibility, activity, identity, curiosity, finally, completely, exactly, normally, generally, immediately, probably, perfectly, especially, naturally, famous, curious, generous, mysterious, nervous, numerous')
/** How many letters apart two words are. */
function apart(a: string, b: string): number { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next } return row[b.length] }
const PAST = list('comprar, cerrar, encontrar, perder, romper, escribir, pagar, lavar, abrir, preparar')
const DOER = ['The writer', 'The friend who’s reading this', 'One person who isn’t named here', 'The writer and somebody else', 'Two or more other people']
const THINGS = book('The watch reloj, The book libro, The notebook cuaderno, The hat sombrero, The sweater suéter, The cup taza, The lamp lámpara, The shirt camisa, The backpack mochila, The cap gorra, The gloves guantes, The glasses lentes, The pencils lápices, The shoes zapatos, The socks calcetines, The flowers flores, The boots botas, The scissors tijeras, The cookies galletas, The candles velas')
const FOR: Readonly<Record<string, string>> = { un: 'lo', una: 'la', unos: 'los', unas: 'las' }
/** Each verb of the tasks as "to do it", and as "I did it" from the conjugator. */
const DID = (inf: string): string => { const [verb, ...rest] = inf.split(' '), me = verb.endsWith('me'), base = me ? verb.slice(0, -2) : verb; return `${me ? 'me ' : ''}${form(base, 'pret', 'yo')}${rest.length ? ` ${rest.join(' ')}` : ''}` }
const cap = (s: string): string => `${s[0].toUpperCase()}${s.slice(1)}`
const SELLS = book('zapatería zapatos, librería libros, frutería fruta, heladería helado, papelería papel, juguetería juguetes, florería flores, tortillería tortillas, relojería relojes, panadería pan, joyería joyas, pastelería pasteles')
const JUDGED = /aburrido|demasiado|horrible|muy|mejor|debería|preciosa|maravilla/
const TONE: readonly (readonly [RegExp, string])[] = [[/gracias|ayudaste/, 'Agradecido'], [/tercera vez|basta/, 'Molesto'], [/no contesta|veterinario/, 'Preocupado'], [/puntual|zapatos/, 'Burlón'], [/maleta|aceptaron/, 'Emocionado'], [/piano|vieja casa/, 'Nostálgico']]

export const CHECK_LECTURA: Checkers = {
  'es.r.gist/what-is-it': (q) => one(q, (o) => o === KINDS_OF.find(([re]) => re.test(q.all))![1]),
  'es.r.cognates/twin': (q) => {
    const es = unaccent(ticked(q.all)[0]), guess = es.replace(/cion$/, 'tion').replace(/dad$/, 'ty').replace(/mente$/, 'ly').replace(/oso$/, 'ous'), near = ENGLISH_TWINS.map((w) => [apart(guess, w), w] as const).sort((a, b) => a[0] - b[0])
    if (near[0][0] === near[1][0]) throw new Error(`${es}: ${near[0][1]} or ${near[1][1]}`)
    return near[0][1]
  },
  'es.r.false-friends/friend': (q) => one(q, (o) => FRIENDS.some(([en, es]) => es === ticked(lastLine(q))[0] && en === o)),
  'es.r.false-friends/friend-or-not': (q) => (FRIENDS.some(([en, es]) => es === ticked(lastLine(q))[0] && lastLine(q).endsWith(`“${en}.”`)) ? 'True' : 'False'),
  'es.r.false-friends/real-one': (q) => REAL.find(([en]) => q.all.includes(`the Spanish for “${en}”`))![1],
  'es.r.signs/sign': (q) => { const hit = Object.entries(SIGNS).filter(([w]) => q.rows[0][0].includes(w)); if (hit.length !== 1) throw new Error(q.rows[0][0]); return one(q, (o) => hit[0][1].test(o)) },
  'es.r.signs/plain-verb': (q) => { const said = q.rows[0][0].toLowerCase().replace(/^no /, '').split(' ')[0], hit = ORDERED.filter((v) => command(v, 'usted') === said); if (hit.length !== 1) throw new Error(said); return hit[0] },

  ...Object.keys(BOOKS).reduce((all, name) => ({ ...all, ...topic(name) }), {}),

  'es.r.who/ending': (q) => { const verb = q.rows[0][0].split(' ')[0].toLowerCase(), hit = PAST.flatMap((v) => PERSONS.map((who, i) => [form(v, 'pret', who), i] as const)).filter(([f]) => f === verb); if (hit.length !== 1) throw new Error(verb); return one(q, (o) => o === DOER[hit[0][1]]) },
  'es.r.pronouns/stands-for': (q) => { const it = ticked(q.rows[1][0])[0], had = [...q.rows[0][0].matchAll(/\b(unos|unas|una|un) (\S+?)(?=[ ,.])/g)].filter((m) => FOR[m[1]] === it); if (had.length !== 1) throw new Error(it); return one(q, (o) => THINGS.some(([en, es]) => en === o && es === had[0][2])) },
  'es.r.pronouns/which-one': (q) => FOR[/Encontré (\w+) /.exec(q.rows[0][0])![1]],
  'es.r.numbers/clock': (q) => {
    const line = q.rows[0][0], [, a, how, b] = /^(?:Es|Son) (.+?) (y|menos|para) (.+)\.$/.exec(line)!, hour = worth(how === 'para' ? b : a), mins = worth(how === 'para' ? a.replace(/^un /, '') : b)
    // Step one minute at a time from the hour that's named.
    let h = hour, m = 0
    for (let i = 0; i < mins; i++) { m += how === 'y' ? 1 : -1; if (m < 0) { m = 59; h = h === 1 ? 12 : h - 1 } }
    return `${h}:${String(m).padStart(2, '0')}`
  },
  'es.r.numbers/price': (q) => worth(/cuesta (.+) pesos/.exec(q.rows[0][0])![1]),
  'es.r.numbers/ride': (q) => { const r = q.rows.find(([c]) => lastLine(q).endsWith(`${c}?`))!; let [h, m] = r[1].split(':').map(Number), n = 0; while (`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` !== r[2]) { m++; n++; if (m === 60) { m = 0; h++ } } return n },
  'es.r.little-words/phase': (q) => {
    const line = q.rows[0][0].replace(/`/g, ''), still = line.includes('todavía'), no = /\bno (?=\p{L})/u.test(line)
    const now = !no, before = still ? !no : no
    return one(q, (o) => (now ? !/it isn’t now|It isn’t so now/.test(o) : /it isn’t now|It isn’t so now/.test(o)) && before === /It was so before/.test(o))
  },

  'es.r.pasts/already': (q) => { const verb = q.rows[0][0].split(', ')[1].split(' ')[1]; return one(q, (o) => (/(?:aba|ía)$/.test(verb) ? /^Antes/ : /^Cuando/).test(o)) },
  'es.r.pasts/push': (q) => { const scene = (o: string) => /(?:aba|ía|ían) ?|Eran|era\b/.test(o.replace(/^Mi tío/, '')); return q.options.filter((o) => scene(o) === /escena/.test(q.all)) },
  'es.r.first/which-first': (q) => {
    const line = q.rows[0][0].replace(/\.$/, ''), [, word, inf] = /(antes|después) de ([^,]+)/i.exec(line)!, a = cap(DID(inf)), b = q.options.find((o) => o !== a)!
    if (!q.options.includes(a)) throw new Error(a)
    return word.toLowerCase() === 'antes' ? b : a
  },
  'es.r.first/three': (q) => {
    const line = q.rows[0][0], steps = q.options, find = (s: string): string => { const hit = steps.filter((o) => s.toLowerCase().includes(o.toLowerCase())); if (hit.length !== 1) throw new Error(`${s}: ${hit.join()}`); return hit[0] }
    const did = (s: string): string => find(DID(s.replace(/[.,]$/, '')))
    const m0 = /^Antes de (.+?), (.+?)\. Después de \1, (.+?)\.$/.exec(line); if (m0) return [find(m0[2]), did(m0[1]), find(m0[3])].join(' → ')
    const m1 = /^(.+?) después de (.+?)\. Pero antes de todo eso, (.+?)\.$/.exec(line); if (m1) return [find(m1[3]), did(m1[2]), find(m1[1])].join(' → ')
    const m2 = /^(.+?), pero ya había terminado de (.+?)\. Luego (.+?)\.$/.exec(line)!; return [did(m2[2]), find(m2[1]), find(m2[3])].join(' → ')
  },
  'es.r.guess/shop': (q) => SELLS.find(([shop]) => q.all.includes(shop))![1],
  'es.r.opinion/sort': (q) => q.options.filter((o) => JUDGED.test(o) === /opiniones/.test(q.all)),
  'es.r.tone/tone': (q) => one(q, (o) => o === TONE.find(([re]) => re.test(q.rows[0][0]))![1]),
}
