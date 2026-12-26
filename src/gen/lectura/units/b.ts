// Everyday words, met in a sentence: food, the house, the street, money.

import { skill, type Unit } from '../../plain/kit.ts'
import { drill, pairs, words } from '../help.ts'

const FOOD = words(`
spoon | Necesito una [cuchara] para la sopa. | I need a spoon for the soup.
fork | Se me cayó el [tenedor]. | I dropped my fork.
knife | Corta el pan con este [cuchillo]. | Cut the bread with this knife.
glass | Sirve la leche en un [vaso]. | Pour the milk into a glass.
cup | Quiero una [taza] de té. | I’d like a cup of tea.
plate | Deja tu [plato] en la mesa. | Leave your plate on the table.
napkin | Pásame una [servilleta], por favor. | Pass me a napkin, please.
-
pot | Hierve el arroz en la [olla] grande. | Boil the rice in the big pot.
pan | Calienta un poco de aceite en la [sartén]. | Heat a little oil in the pan.
stove | No toques la [estufa]. | Don’t touch the stove.
oven | El pan sigue en el [horno]. | The bread is still in the oven.
fridge | La leche está en el [refrigerador]. | The milk is in the fridge. | refri
-
garlic | La salsa lleva mucho [ajo]. | The sauce has a lot of garlic in it.
onion | Pica la [cebolla] en trozos pequeños. | Chop the onion into small pieces.
egg | Desayuné un [huevo] con pan. | I had an egg with bread for breakfast.
cheese | ¿Le pones [queso] a la sopa? | Do you put cheese in the soup?
salt | A esta sopa le falta [sal]. | This soup needs salt.
sugar | Tomo el café sin [azúcar]. | I drink my coffee without sugar.
corn | Las tortillas son de [maíz]. | The tortillas are made of corn.
-
chicken | El [pollo] ya está listo. | The chicken is ready.
fish | En la costa comen mucho [pescado]. | On the coast they eat a lot of fish.
beans | Me sirvió arroz con [frijoles]. | I was served rice with beans. | frijol, fréjoles
rice | Queda un poco de [arroz]. | There’s a little rice left.
strawberries | Compré [fresas] en el mercado. | I bought strawberries at the market. | frutillas
breakfast | El [desayuno] es a las ocho. | Breakfast is at eight.
dessert | De [postre] hay helado. | There’s ice cream for dessert.
-
taste | ¿Quieres [probar] la salsa? | Do you want to taste the sauce?
peel | Hay que [pelar] las papas. | We have to peel the potatoes.
mix | Tienes que [mezclar] la harina con el agua. | You have to mix the flour with the water.
fry | Vamos a [freír] el pescado. | We’re going to fry the fish.
order | ¿Ya van a [pedir]? | Are you ready to order?
-
sweet | Este jugo está muy [dulce]. | This juice is very sweet.
spicy | Cuidado, la salsa es [picante]. | Careful, the sauce is spicy. | picosa
ripe | El plátano todavía no está [maduro]. | The banana isn’t ripe yet.
raw | El pollo está [crudo] por dentro. | The chicken is raw inside.
fresh | Este pan está [fresco]. | This bread is fresh.
`)

const HOUSE = words(`
door | Alguien toca la [puerta]. | Someone is knocking at the door.
window | Abre la [ventana], que hace calor. | Open the window, it’s hot.
roof | Hay un gato en el [techo]. | There’s a cat on the roof. | tejado
floor | El vaso se cayó al [piso]. | The glass fell on the floor.
wall | Pintamos la [pared] de verde. | We painted the wall green.
stairs | Los cuartos están arriba. Sube por las [escaleras]. | The bedrooms are up there. Take the stairs.
elevator | El [elevador] no funciona. | The elevator doesn’t work.
-
kitchen | Todos están en la [cocina]. | Everyone is in the kitchen.
bathroom | El [baño] está al fondo, a la derecha. | The bathroom is at the back, on the right.
yard | Los niños juegan en el [patio]. | The children play in the yard.
building | En mi [edificio] viven treinta personas. | Thirty people live in my building.
neighbor | El [vecino] de arriba toca el piano. | The upstairs neighbor plays the piano.
rent | La [renta] subió este año. | The rent went up this year.
-
bed | El perro duerme en mi [cama]. | The dog sleeps in my bed.
pillow | Necesito otra [almohada]. | I need another pillow.
blanket | Tápate con la [cobija], hace frío. | Cover up with the blanket, it’s cold. | colcha
sheets | Hay [sábanas] limpias en el clóset. | There are clean sheets in the closet.
chair | Trae otra [silla], por favor. | Bring another chair, please.
-
mirror | Me vi en el [espejo]. | I saw myself in the mirror.
towel | Olvidé mi [toalla] en la playa. | I left my towel at the beach.
soap | Lávate las manos con [jabón]. | Wash your hands with soap.
trash | Hoy te toca sacar la [basura]. | It’s your turn to take out the trash.
broom | ¿Dónde está la [escoba]? Se rompió un plato. | Where’s the broom? A plate broke.
key | No encuentro mi [llave]. | I can’t find my key.
-
wash | Tengo que [lavar] la ropa. | I have to wash the clothes.
sweep | ¿Puedes [barrer] la cocina? | Can you sweep the kitchen?
turn off | No olvides [apagar] la luz. | Don’t forget to turn off the light.
close | Vamos a [cerrar] las ventanas, va a llover. | Let’s close the windows, it’s going to rain.
fix | Mi tía sabe [arreglar] la lavadora. | My aunt knows how to fix the washing machine.
-
dirty | El baño está [sucio]. | The bathroom is dirty.
clean | Busco unos calcetines [limpios=limpio]. | I’m looking for some clean socks.
empty | La casa de al lado está [vacía=vacío]. | The house next door is empty.
comfortable | Este sofá es muy [cómodo]. | This couch is very comfortable. | confortable
dark | El pasillo está muy [oscuro]. | The hallway is very dark. | obscuro
noisy | Es una calle muy [ruidosa=ruidoso]. | It’s a very noisy street.
`)

const TOWN = words(`
street | Mi escuela está en esta [calle]. | My school is on this street.
corner | Nos vemos en la [esquina]. | I’ll see you at the corner.
block | La panadería está a una [cuadra]. | The bakery is a block away.
bridge | Cruza el [puente] y sigue derecho. | Cross the bridge and keep going straight.
traffic light | Dobla en el [semáforo]. | Turn at the traffic light.
highway | Hay mucho tráfico en la [carretera]. | There’s a lot of traffic on the highway.
-
station | La [estación] cierra a medianoche. | The station closes at midnight.
stop | Bájate en la próxima [parada]. | Get off at the next stop.
airport | Llegamos al [aeropuerto] a las cinco. | We got to the airport at five.
church | La [iglesia] está frente a la plaza. | The church is across from the square.
downtown | Mi prima trabaja en el [centro]. | My cousin works downtown.
-
train | El [tren] sale del andén dos. | The train leaves from platform two.
plane | El [avión] aterrizó a tiempo. | The plane landed on time. | aeroplano
boat | Se llega a la isla en [barco]. | You get to the island by boat. | bote, barca
bicycle | Voy a la escuela en [bicicleta]. | I go to school by bicycle. | bici
-
ticket | Compré un [boleto] de ida y vuelta. | I bought a round-trip ticket. | billete
suitcase | Mi [maleta] pesa demasiado. | My suitcase is too heavy.
map | Según el [mapa], estamos cerca. | According to the map, we’re close.
trip | Fue un [viaje] muy largo. | It was a very long trip.
flight | Nuestro [vuelo] sale a las nueve. | Our flight leaves at nine.
-
exit | La [salida] está detrás de la escalera. | The exit is behind the stairs.
entrance | Te espero en la [entrada] del museo. | I’ll wait for you at the entrance to the museum.
passenger | Un [pasajero] perdió su teléfono. | A passenger lost their phone.
seat | ¿Está ocupado este [asiento]? | Is this seat taken?
-
cross | Mira a los dos lados antes de [cruzar]. | Look both ways before you cross.
turn | Hay que [doblar] a la izquierda. | You have to turn left. | dar vuelta
get off | ¿Dónde tengo que [bajar]? | Where do I have to get off? | bajarme
miss | Corre, o vamos a [perder] el tren. | Run, or we’re going to miss the train.
travel | Me gusta [viajar] de noche. | I like to travel at night.
arrive | Vamos a [llegar] tarde. | We’re going to arrive late.
-
far | El hotel está [lejos] de la playa. | The hotel is far from the beach.
near | Vivo [cerca] del parque. | I live near the park.
straight | Sigue [derecho] hasta el río. | Go straight until you get to the river. | directo
full | El autobús está [lleno]. | The bus is full.
next | La [próxima=próximo] calle es la nuestra. | The next street is ours.
`)

const MONEY = words(`
price | ¿Qué [precio] tiene esta lámpara? | What’s the price of this lamp?
change | Me dio mal el [cambio]. | The cashier gave me the wrong change.
cash | Solo aceptan [efectivo]. | They only take cash.
card | ¿Puedo pagar con [tarjeta]? | Can I pay with a card?
discount | Con el [descuento] cuesta la mitad. | With the discount it costs half as much.
savings | Compraron la guitarra con sus [ahorros]. | They bought the guitar with their savings.
-
check | Mesero, la [cuenta], por favor. | Waiter, the check, please.
receipt | Guarda el [recibo] por si devuelves los zapatos. | Keep the receipt in case you return the shoes.
coin | Encontré una [moneda] en la calle. | I found a coin in the street.
bill | Pagué con un [billete] de veinte pesos. | I paid with a twenty-peso bill.
wallet | Dejé mi [cartera] en el taxi. | I left my wallet in the taxi.
pocket | Tengo las llaves en el [bolsillo]. | I have the keys in my pocket.
bag | ¿Necesita una [bolsa]? | Do you need a bag?
-
size | ¿Tiene esta camisa en otra [talla]? | Do you have this shirt in another size?
shirt | Esa [camisa] te queda bien. | That shirt looks good on you. | camiseta
shoes | Estos [zapatos] me aprietan. | These shoes are tight on me.
gift | Es un [regalo] para mi abuela. | It’s a gift for my grandmother.
-
store | Esa [tienda] abre los domingos. | That store opens on Sundays.
market | En el [mercado] todo es más barato. | At the market everything is cheaper.
customer | Un [cliente] pidió hablar con la dueña. | A customer asked to talk to the owner.
owner | La [dueña] atiende la caja. | The owner works the register.
line | Hay mucha gente en la [fila]. | There are a lot of people in the line.
-
spend | No quiero [gastar] tanto. | I don’t want to spend so much.
save | Empecé a [ahorrar] para un viaje. | I started to save for a trip.
sell | Van a [vender] su carro viejo. | They’re going to sell their old car.
buy | Tengo que [comprar] un cuaderno. | I have to buy a notebook.
return | Quiero [devolver] estos pantalones. | I want to return these pants.
lend | ¿Me puedes [prestar] cinco pesos? | Can you lend me five pesos?
try on | ¿Me puedo [probar] este suéter? | Can I try on this sweater?
-
cheap | Es un hotel [barato] y limpio. | It’s a cheap, clean hotel.
expensive | El boleto está muy [caro]. | The ticket is very expensive. | costoso
free | La entrada es [gratis] los martes. | Admission is free on Tuesdays. | gratuita
new | Necesito unos tenis [nuevos=nuevo]. | I need new sneakers.
used | Compré un libro [usado]. | I bought a used book.
broken | El reloj que vendían estaba [roto]. | The watch they were selling was broken.
`)

const RECETA = `| ARROZ CON LECHE (6 personas)
| Lava una taza de arroz. Cuécelo en dos tazas de agua, con un poco de canela, hasta que casi no quede agua.
| Agrega un litro de leche y media taza de azúcar. Baja el fuego.
| Mueve de vez en cuando, durante 25 minutos, para que no se pegue.
| Sírvelo frío o tibio. Si te gustan las pasas, ponlas al final.`
const MENU = `| Sopa del día | 45 pesos
| Pollo con arroz | 90 pesos
| Pescado frito | 120 pesos
| Postre o café | 30 pesos
| Comida completa: sopa, pollo y postre por 140 pesos. De lunes a viernes, hasta las 4.`
const RENTA = `| Se renta cuarto amueblado
| Segundo piso, sin elevador. Tiene cama, escritorio y una ventana grande que da al patio.
| La cocina y el baño se comparten con dos estudiantes.
| 3,500 pesos al mes, con agua y luz. El internet se paga aparte.
| No se aceptan mascotas. Bueno, peces sí.`
const CASERA = `| Buenas tardes, Iván:
| El plomero va mañana entre las 10 y las 12 a arreglar la llave de la cocina. Alguien tiene que abrirle la puerta.
| Si no puedes, deja tu llave con la vecina del 2.
| No uses el agua de la cocina hasta entonces, por favor.
| Gracias. Sra. Ortiz`
const MUSEO = `| Para llegar al museo, sal de la estación por la puerta norte.
| Sigue derecho tres cuadras, hasta el semáforo. Dobla a la derecha y cruza el puente.
| Vas a ver una iglesia blanca. El museo está justo detrás.
| Si llegas al río otra vez, te pasaste.`
const VUELO = `| Aviso a los pasajeros del vuelo 218 a Lima:
| Por la niebla, el avión saldrá con dos horas de retraso, a las 16:40.
| La puerta cambió: ahora es la 9, no la 4.
| Muestre su pase de abordar en la cafetería y le darán algo de comer sin costo.`
const TENIS = `| ZAPATERÍA PASO A PASO
| Este fin de semana, compra un par de zapatos y llévate el segundo a mitad de precio.
| La oferta es para el par más barato de los dos. No incluye botas.
| Cambios: diez días, con recibo. No devolvemos dinero.`
const TIANGUIS = `| Fui al mercado con 200 pesos. Compré fruta por 60 y una gorra usada por 85.
| La señora de la gorra pedía 100, pero le dije que solo tenía 85 en el bolsillo.
| No era cierto, y creo que ella lo sabía. Me la dio con una sonrisa.
| Regresé a casa con lo que sobró.`

export const DAILY: Unit = { title: 'Words for every day', skills: [
  skill({
    id: 'es.r.food', title: 'Food and the kitchen', facts: 'poroto own',
    idea: 'Recipes and menus use the same few dozen words over and over. Learn a word with the thing you do to it: `pelar las papas`, `batir los huevos`. Then the verb helps you guess the food, and the food helps you guess the verb. Names change from place to place. Beans are `frijoles` in Mexico and `porotos` in Chile.',
    hint: 'What would you do with it, or what would you make? The words around it say.',
    example: `| Pica la cebolla y el ajo, y fríelos en una olla con aceite.
| Agrega el arroz y muévelo hasta que se dore.
| Echa el agua y tapa la olla. En veinte minutos está listo.
> \`Pica\` goes with \`cebolla\`, so it’s cutting: “chop.”
> \`Muévelo\` has \`mover\` in it. In a pot, you move things by stirring.
> You may not know \`tapa\`. What do you do to a pot of rice before you leave it alone? You cover it.`,
    make: drill(FOOD, { ask: ['Which of these can you eat?', 'Which of these are for cooking or eating with, and aren’t food?'], in: pairs('ajo, garlic; cebolla, onion; huevo, egg; queso, cheese; pollo, chicken; frijoles, beans; arroz, rice; fresa, strawberry; lechuga, lettuce; maíz, corn'), out: pairs('cuchara, spoon; tenedor, fork; cuchillo, knife; taza, cup; servilleta, napkin; olla, pot; sartén, pan; horno, oven; plato, plate; vaso, glass') }),
    items: `
@order rice own
${RECETA}
? Put the steps in the order of the recipe.
+ Cook the rice in water
+ Add the milk and the sugar
+ Turn down the heat
+ Stir now and then
+ Add raisins, if you like them
> \`Al final\` is at the end, so the raisins come last.
@sure cold own
${RECETA}
? This has to be eaten hot.
= false
> \`Frío o tibio\`: cold or lukewarm.
@wrong recipe-notes own
${RECETA}
? A cook wrote notes in English. Which one is wrong?
- Wash the rice before you cook it. ~ That’s right. \`Lava\` is “wash.”
= Stir the pot the whole time.
- You need a liter of milk. ~ That’s right.
- It’s enough for six. ~ That’s right, it’s at the top.
> \`De vez en cuando\` is now and then. It’s so the rice doesn’t stick.
@number full-meal own
${MENU}
? It’s Tuesday at two. How many pesos do you save on soup, chicken and dessert if you ask for the full meal?
= 25 pesos
- 165 ~ That’s what they cost one by one.
- 140 ~ That’s the price of the full meal.
^ Add up the three. Then take away the price of \`la comida completa\`.
> 45 + 90 + 30 is 165 pesos. The full meal is 140.
@predict saturday own
${MENU}
? It’s Saturday, and you ask for the full meal at 140 pesos. What happens?
= They tell you it isn’t on today
- You get it, with fish in place of chicken ~ The meal comes with \`pollo\`, and nothing is said about changing it.
- You get it, if it’s before four ~ The hour is right, and the day isn’t.
< It’s \`de lunes a viernes\`, Monday to Friday. On Saturday you pay for each thing.
> Two limits stand side by side: the days and the hour. You have to pass both.`,
  }),
  skill({
    id: 'es.r.house', title: 'Around the house', facts: 'llave own',
    idea: 'House words turn up in ads, notes and stories. Many come from a verb you know. A `cocina` is where you `cocinas`. `Limpiar` is to clean, and `limpio` is clean. When you learn one, ask for its family. Some have two jobs: `llave` is a key, and it can be a faucet too.',
    hint: 'Does it look like a verb you know? What room is the sentence in?',
    example: `| Por favor, cierra bien la llave del baño. Gotea toda la noche.
| La llave de la puerta está debajo de la maceta.
> In the first line, \`la llave del baño\` drips. It’s the faucet.
> In the second, \`la llave de la puerta\` is the key.
> The word is the same. What’s next to it tells you which.`,
    make: drill(HOUSE, { ask: ['Which of these are part of the building?', 'Which of these would you take with you to a new house?'], in: pairs('puerta, door; ventana, window; techo, roof; pared, wall; elevador, elevator; piso, floor; pasillo, hallway'), out: pairs('almohada, pillow; cobija, blanket; toalla, towel; silla, chair; escoba, broom; mesa, table; cama, bed; sábanas, sheets') }),
    items: `
@all room own
${RENTA}
? What do you get for 3,500 pesos a month?
= A place to study
= Water and electricity
- Internet ~ \`Se paga aparte\`: you pay for it separately.
- A bathroom to yourself ~ \`Se comparten\`: it’s shared with two students.
= Use of a kitchen
> \`Con agua y luz\` means both are in the price. \`Luz\` is light, and also the electric bill.
@predict pet own
${RENTA}
? Someone calls about the room and has a goldfish. What does the owner say?
= The fish is fine
- No pets, so no fish ~ Read to the very end of the last line.
< \`Bueno, peces sí\` is “well, fish are OK.”
> \`Bueno\` at the start of a sentence often takes back a little of what was just said.
@wrong landlady own
${CASERA}
? What did Iván read wrong?
- The plumber comes tomorrow morning. ~ That’s what it says: between 10 and 12.
- Someone has to let the plumber in. ~ That’s what it says: \`abrirle la puerta\`.
= There’s no water in the whole apartment until then.
- The neighbor in number 2 could let the plumber in. ~ That’s what it says. Iván only has to leave a key.
> \`No uses el agua de la cocina\`: just don’t use the kitchen water.
@sure two-keys llave
${CASERA}
? \`Llave\` means the same thing both times.
= false
> \`La llave de la cocina\` is the kitchen faucet. \`Tu llave\` is Iván’s key.
@choose why-write own
${CASERA}
? What does Mrs. Ortiz need Iván to make sure of?
= Someone can let the plumber in
- The plumber gets paid that day ~ There’s no word about paying.
- The kitchen is clean by ten ~ It asks for the water to be left alone, and nothing more.
- The neighbor in number 2 moves out ~ The neighbor in 2 is only there to help.
> \`Alguien tiene que abrirle la puerta\`: it can be Iván, or the neighbor with a key.`,
  }),
  skill({
    id: 'es.r.town', title: 'Getting around', facts: 'camion own',
    idea: 'Directions come as short commands: `sigue`, `dobla`, `cruza`, `baja`. The place comes after. So read them two words at a time, and picture yourself walking. Watch for `derecho` and `derecha`. The first is straight ahead, and the second is to the right. And in Mexico, a `camión` can be a bus.',
    hint: 'Which verb, and up to where? `Hasta` tells you when to stop.',
    example: `| Toma el camión 40 y baja en el mercado.
| Camina derecho dos cuadras, hasta la farmacia.
| Dobla a la derecha. Es la casa azul de la esquina.
> \`Toma\` is “take.” In Mexico, \`el camión 40\` is a bus.
> \`Derecho\` is straight on, for two blocks. \`Hasta la farmacia\` says where to stop.
> \`A la derecha\` is to the right.`,
    make: drill(TOWN, { ask: ['Which of these can take you somewhere?', 'Which of these stay where they are?'], in: pairs('avión, plane; tren, train; barco, boat; bicicleta, bicycle; autobús, bus; carro, car'), out: pairs('puente, bridge; esquina, corner; semáforo, traffic light; estación, station; iglesia, church; parada, stop; aeropuerto, airport') }),
    items: `
@order museum own
${MUSEO}
? You walk from the station. Put what you pass in order.
+ The north door
+ The traffic light
+ The bridge
+ The white church
+ The museum
> The museum is right behind the church: \`justo detrás\`.
@number blocks own
${MUSEO}
? How many blocks do you walk before the first turn?
= 3 blocks
> \`Tres cuadras, hasta el semáforo\`. That’s where you turn right.
@sure river own
${MUSEO}
? If you come to the river a second time, you’ve gone too far.
= true
> \`Te pasaste\` is “you went past it.” You cross the river once, on the bridge.
@all flight own
${VUELO}
? What changed for flight 218?
= The hour it leaves
= The gate
- The city it goes to ~ It still goes to Lima.
- The number of the flight ~ It’s the same flight, 218.
> Two hours late, and gate 9 in place of gate 4. The rest stands.
@choose free-food own
${VUELO}
? What gets you something to eat?
= Your boarding pass
- Ten dollars or more ~ \`Sin costo\` is for free.
- A ticket to a different city ~ It’s for people on this flight.
- Getting to gate 4 early ~ The gate is 9 now, and being early isn’t what counts.
> \`Muestre su pase de abordar\`: show it at the cafeteria.
@predict time own
${VUELO}
? What time was the plane going to leave at first?
= At 2:40 in the afternoon
- At 4:40 in the afternoon ~ That’s the new time.
- At 6:40 in the evening ~ That adds the two hours to the new time.
< The board had said 14:40. Then the fog came in.
> \`16:40\` already has the two hours in it.`,
  }),
  skill({
    id: 'es.r.money', title: 'Money and shopping', facts: 'own',
    idea: 'In a shop, the small print is where the Spanish matters. `Gratis` is free. `Rebaja` and `oferta` are a lower price. `A mitad de precio` is half off. Then look for what cuts it down: `solo`, `hasta`, `no incluye`, `con recibo`. An offer is what’s left after you’ve read those.',
    hint: 'Find the offer. Then find the words that limit it: `solo`, `hasta`, `no incluye`.',
    example: `| ¡Todo a mitad de precio!
| Solo hasta el sábado, y solo en efectivo.
| No incluye libros nuevos.
> \`Todo a mitad de precio\` sounds like everything is half off.
> The next lines take some of it back: until Saturday, in cash.
> \`No incluye\` leaves out the new books. So “everything” is all the rest, until Saturday.`,
    make: drill(MONEY, { ask: ['Which of these could you wear?', 'Which of these have to do with paying?'], in: pairs('zapatos, shoes; camisa, shirt; pantalón, pants; chamarra, jacket; bufanda, scarf; gorra, cap; vestido, dress'), out: pairs('moneda, coin; recibo, receipt; billete, bill; efectivo, cash; cuenta, check; descuento, discount; precio, price') }),
    items: `
@number two-pairs own
${TENIS}
? On Saturday you pick shoes at 800 pesos and shoes at 600. How many pesos do you pay?
= 1100 pesos
- 1000 ~ That takes half off the 800. It’s off \`el par más barato\`, the cheaper pair.
- 1400 ~ That’s both at the full price.
- 700 ~ That’s half off both. Only one of them is.
> 800, and then half of 600, which is 300.
@all shoe-shop own
${TENIS}
? What will this shop do for you?
= Change shoes you bought five days ago, if you have the receipt
- Give you your money back ~ \`No devolvemos dinero\`: they don’t give money back.
- Take half off a second pair of boots ~ \`No incluye botas\`: boots don’t count.
- Change shoes with no receipt ~ It has to be \`con recibo\`.
> Ten days, with a receipt, and it’s for other shoes, not for cash.
@number left own
${TIANGUIS}
? How many pesos did the writer bring home?
= 55 pesos
- 40 ~ That uses 100 for the cap. In the end it was 85.
- 140 ~ That’s only the fruit taken away.
> 200 − 60 − 85 is 55.
@sure bargain own
${TIANGUIS}
? The writer told the seller the truth about the money.
= false
> \`No era cierto\`: it wasn’t true. There was more in that pocket than 85.
@wrong smile own
${TIANGUIS}
? Which thought about the seller goes wrong?
- The seller first asked for 100. ~ That holds: \`pedía 100\`.
- The seller probably saw through the story. ~ That holds: \`creo que ella lo sabía\`.
- The seller didn’t mind much. ~ That holds: there was a smile.
= The seller gave the cap away for nothing.
> \`Me la dio\` is “gave it to me.” It was for 85, after that talk about the pocket.`,
  }),
] }
