// Land and cities: why a town is where it is, what's farmed where, the Green
// Revolution, how big cities get, and how they're laid out.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

export const LAND: Unit = { title: 'Land and cities', skills: [
  skill({
    id: 'geo.places', title: 'Why a town is where it is', facts: 'nile fall site locked-in own',
    idea: 'Look at old cities on a map, and most are on fresh water or a good harbor. Water is for drinking, and it was also the cheapest road there was. Geographers ask two things. The site is the ground itself: is it dry, flat, safe? The situation is what it’s near: a river’s mouth, a mountain pass, a crossroads. New Orleans has a poor site, low and wet, and a splendid situation. Situation often wins.',
    hint: 'Ask what the ground is like, then ask what it’s near.',
    example: `| New Orleans | What it’s like
| Site | Low, marshy, sinking, and it floods
| Situation | Near the mouth of a river that drains much of a continent
> Whoever held that spot could trade with everyone upriver.
> The city has fought its site ever since, with levees and pumps.`,
    make: {
      number: [
        sum('by-water', 0, '$', (r) => ({ t: r.int(4, 40) * 5, m: r.int(4, 30) * 10, road: r.pick([15, 20, 25]), boat: r.pick([2, 3, 4]) }), ({ t, m, road, boat }) => t * m * (road - boat) / 100, ({ t, m, road, boat }, v) => ({
          scene: { rows: [['Grain to move', `${t} tons`], ['How far', `${m} miles`], ['By truck', `${road}¢ a ton for each mile`], ['By barge', `${boat}¢ a ton for each mile`]] }, ask: 'How many dollars does the river save on this load?',
          slips: [[t * m * road / 100, 'That’s the cost by truck. Take the barge’s cost away.'], [t * m * (road - boat), 'That’s in cents.'], [m * (road - boat) / 100, 'That’s for one ton.']],
          why: `${t} × ${m} = ${num(t * m)} ton-miles, and each one saves ${road - boat}¢: ${v.replace(/^(about )?/, '$1$')}. That’s why heavy trade, and the towns that lived on it, kept to the water.` })),
      ],
    },
    items: `
@predict falls fall own
Richmond, Philadelphia and Trenton each grew up where a river has its first falls or rapids above the sea.
? Why there?
= Ships had to stop and unload, so a town grew
- The falls gave the best drinking water ~ The water a few miles upstream was just as fresh. What changed at the falls was how far a ship could go.
- Settlers liked the view ~ Three times, on three rivers? Look for something they all needed.
< Goods changed from ship to wagon there, which takes storehouses, workers and inns. Falling water turned the mills, too.
> Cities often grow where a load has to change from one kind of transport to another. Look for it: a port, a pass, a railhead.
@all nile-where nile
? 97% of Egypt’s people live along the Nile, on less than 5% of the land. What does the river give them?
= Water for fields in a land with hardly any rain
= A way to move goods the length of the country
- Shelter from floods ~ It brought floods, every year, until a dam held them.
- Cooler weather than the rest of the world ~ It’s still hot. The water is what counts.
> From space at night, the lights of Egypt draw the river. Where rain fails, people follow the water.
@wrong site-or site
? Four facts about a city. Which one is about its situation, not its site?
- Its hill was easy to defend. ~ The hill is the ground itself, so that’s site.
- It stands on firm rock. ~ Site again: the ground under it.
= The road between two rich regions runs through it.
- It has springs of fresh water. ~ They’re right there on the spot, so that’s site.
> Site is what’s on the spot. Situation is what it’s near, and how it’s connected.
@sure stay locked-in own
Many towns grew at river falls because of ships and water mills. Neither matters much today.
? By now, those towns should have mostly emptied out.
= false
> Philadelphia is still there. Once people, roads and firms are in a place, they’re the reason to stay. The first cause can be long gone.
@order grow own
? Put a port’s story in order.
+ Ships shelter in a deep bay near the mouth of a river
+ Traders build storehouses by the dock
+ People come to work for them, and shops follow the people
+ The city is so big that it draws people with no thought of ships
> The harbor started it. After that, people were there because other people were.
@all avoid own
You’re picking a spot for a new town, long before engines.
? Which of these would worry you?
= The only spring is an hour’s walk uphill
= The land is so flat and low that each spring it’s under water
- A trail between two valleys passes right by ~ That’s a gift. It brings trade.
- The river there is slow and deep ~ Good for boats, and for a harbor.
> Early towns had to have water close, but not on the floor.`,
  }),
  skill({
    id: 'geo.farm', title: 'What’s farmed where', facts: 'rings coffee rice pasture own',
    idea: 'What a farm grows depends on the weather, and just as much on the city. Fresh milk and lettuce spoil and need close care, so they paid best close to town, where land is dear. Grain keeps, so it could come from far away. Cattle walked to market by themselves. In 1826 a German farmer, von Thünen, drew this as rings around a city. Trucks and cold storage stretched the rings, but land near cities still has to earn more.',
    hint: 'What does the land near the city cost, and what does the crop cost to haul?',
    example: `| Per acre | Vegetables | Wheat
| Profit at the city’s edge | $900 | $300
| Hauling, each mile | $12 | $2
| Profit 10 miles out | $780 | $280
| Profit 70 miles out | $60 | $160
> Vegetables win close in. Far out, hauling eats them up and wheat wins.
> Nobody plans the rings. Each farmer grows what pays.`,
    make: {
      number: [
        sum('miles-out', 0, 'miles', (r) => ({ p: r.int(8, 60) * 25, h: r.int(2, 14) }), ({ p, h }) => p / h, ({ p, h }, v) => ({
          scene: { text: [`Right by the market, a crop earns a farmer $${num(p)} an acre. Every mile farther out, hauling takes $${h} an acre off that.`] }, ask: 'How many miles out does the profit run out?',
          slips: [[p * h, 'That multiplies. Ask how many times the hauling fits into the profit.'], [p - h, 'That’s the profit one mile out.']],
          why: `$${num(p)} ÷ $${h} is ${v} miles. Past there, something cheaper to haul takes over.` })),
      ],
      predict: [['which-crop', (r) => {
        const [near, far] = r.pick([['Strawberries', 'Barley'], ['Lettuce', 'Wheat'], ['Fresh milk', 'Beef cattle'], ['Tomatoes', 'Corn']] as const), close = r.bool(), draw = () => { const pn = r.int(14, 24) * 50, pf = r.int(4, 8) * 50, hn = r.int(8, 15), hf = r.int(1, 3), even = (pn - pf) / (hn - hf); return { pn, pf, hn, hf, d: close ? 5 * r.int(1, Math.floor(even * 0.7 / 5)) : 5 * Math.ceil(even * r.pick([1.25, 1.35]) / 5) } }
        let x = draw(); while (x.pf - x.hf * x.d < 20) x = draw()
        const { pn, pf, hn, hf, d } = x, a = pn - hn * d, b = pf - hf * d, loss = (x: number) => (x < 0 ? `a loss of $${num(-x)} an acre` : x === 0 ? 'nothing' : `$${num(x)} an acre`)
        return { scene: { rows: [['Per acre', near, far], ['Profit by the city', `$${num(pn)}`, `$${num(pf)}`], ['Hauling a mile', `$${hn}`, `$${hf}`]] }, ask: `Which earns more on a farm ${d} miles out?`, options: [close ? good(near) : opt(near, 'It earns far more close to the city. At this distance, hauling has eaten that up.'), close ? opt(far, 'It’s cheap to haul, but this farm is close enough for that not to matter.') : good(far)], then: `${near}: ${loss(a)}. ${far}: ${loss(b)}.`, why: 'Take the hauling off each, then compare. The dearer the haul, the closer to town it’s worth growing.' }
      }]],
    },
    items: `
@all coffee-where coffee
Good coffee grows best at about 64 to 70°F, without frost, all year.
? Where would you look for coffee farms?
= Hillsides in Colombia
= The highlands of Ethiopia
- The plains of Canada ~ Winter would kill the trees.
- Lowland deserts near the equator ~ Too hot and far too dry.
> Near the equator it never freezes, and up in the hills it isn’t too hot. That’s why the map of coffee is a map of tropical mountains.
@predict paddy rice own
Rice will grow in a field that’s only damp. All over Asia, farmers go to great trouble to keep the fields under water.
? What’s the main thing the water does?
= It drowns the weeds
- It keeps the rice cool at night ~ It does little for that. The gain is in what doesn’t grow.
- It’s there for the fish ~ Some farmers do keep fish in it. That’s a bonus.
< Rice can stand in water. Most weeds can’t, so the flood does the weeding.
> That’s why hillsides are cut into terraces, with a low wall around each: water has to lie flat.
@wrong cold-trucks rings own
? Von Thünen’s rings are 200 years old. Which line about them today is wrong?
- Refrigerated trucks let milk come from much farther. ~ Right. It used to spoil in hours.
- Land near a city still costs more than land far away. ~ Right, so what’s on it must earn more.
- Rivers and good soil bend the rings out of shape. ~ Right. Von Thünen said so too.
= So distance has stopped mattering to what’s grown where.
> A model is a rough drawing. This one leaves out weather, soil and trucks, and its one idea still holds: hauling costs money.
@order old-rings rings
? It’s 1826, and all hauling is by cart. Order these by how near the city you’d find them, nearest first.
+ Milk and vegetables, which spoil in a day
+ Firewood, which is heavy and always needed
+ Grain, which keeps and is easier to haul
+ Cattle, which walk to market
> The dearer or harder a thing was to bring in, the closer it was made. Today firewood has dropped out, and trucks have moved the rest.
@sure graze pasture
? If nobody ate meat, all the land that animals graze could be planted with crops.
= false
> About two thirds of the world’s pasture is too steep, dry or cold for crops. Grass is what grows there. The rest could be planted.
@all subsist rings own
On some farms, the family eats most of what it grows. On others, nearly everything is sold.
? What would you expect of the first kind?
= Many different crops on a small plot
= A bad harvest means hunger, not only less money
- One crop, for miles ~ That’s how you farm to sell: pick what pays, and do it with machines.
- Prices in a far-off city decide what’s planted ~ They matter to those who sell.
> The first is called subsistence farming, the second commercial. Many farms are some of each.`,
  }),
  skill({
    id: 'geo.green-revolution', title: 'The Green Revolution', facts: 'borlaug india pingali rice-loss own',
    idea: 'In the 1960s the world had more and more people, and many feared famine. Plant scientists found a way out by making wheat shorter. Give tall wheat plenty of fertilizer, and its head gets so heavy that it falls over. Short, stiff wheat stays up. With new seeds, fertilizer and watering, wheat harvests in India and Pakistan grew by about two-thirds in five years. It fed a great many people, and it had costs that are still being paid.',
    hint: 'Three things came together: new seeds, fertilizer and water.',
    example: `| World, over about 50 years | Change
| People | more than doubled
| Grain harvested | tripled
| Land under grain | up only a little
> Most of the extra food came from more on each field, not from more fields.
> Without it, by one estimate, another 20 to 25 million hectares would have been farmed, about the size of the United Kingdom.`,
    make: {
      number: [
        sum('less-land', 1, 'million hectares', (r) => ({ need: r.int(20, 90), y0: by(r, 0.8, 1.4, 0.1), y1: by(r, 2, 4, 0.1) }), ({ need, y0, y1 }) => need / y0 - need / y1, ({ need, y0, y1 }, v) => ({
          scene: { rows: [['Wheat needed', `${need} million tons`], ['Old seeds', `${y0.toFixed(1)} tons a hectare`], ['New seeds', `${y1.toFixed(1)} tons a hectare`]] }, ask: 'With the new seeds, how many million hectares less does it take?',
          slips: [[need / y1, 'That’s how much land the new seeds need. How much less is it than before?'], [need / (y1 - y0), 'Find the land each kind needs, then compare the two.']],
          why: `Old: ${need} ÷ ${y0.toFixed(1)} = ${to(need / y0, 2).toFixed(2)}. New: ${need} ÷ ${y1.toFixed(1)} = ${to(need / y1, 2).toFixed(2)}. That’s ${v} million hectares of land that needn’t be plowed.`, look: 'Tons needed ÷ tons a hectare gives you hectares. Do it twice, and round at the end.' })),
        sum('grain-each', 0, 'kg', (r) => { const p = r.int(10, 60) * 10; return { p, g: Math.round(p * r.int(14, 26) / 100) } }, ({ p, g }) => g * 1000 / p, ({ p, g }, v) => ({
          scene: { text: [`A country has ${p} million people and harvests ${g} million tons of grain. A ton is 1,000 kg.`] }, ask: 'How many kilograms is that for each person in a year?',
          slips: [[p * 1000 / g, 'That’s upside down. Divide the grain by the people.'], [g * 100 / p, 'A ton is 1,000 kilograms, not 100.']],
          why: `${g} million tons is ${num(g * 1000)} million kg. ÷ ${p} million people is ${v} kg each.` })),
      ],
    },
    items: `
@predict short borlaug
A farmer doubles the fertilizer on tall, old-style wheat.
? What happens by harvest?
- Twice as much wheat to cut ~ The heads do get heavier. The stalks can’t hold them.
= Much of it falls over and is lost
- Nothing, since wheat doesn’t use fertilizer ~ It does, and that’s the trouble.
< The heads fill, the thin stalks bend, and the crop lies flat in the mud.
> That’s why shorter was better. Short stalks let the plant put its food into grain, and stand up under it.
@all costs pingali rice-loss
? Which of these were costs of the Green Revolution?
= Farmers planted fewer kinds of rice and wheat, and old kinds were lost
= In places, wells had to go deeper as the water sank
= Fertilizer ran off into streams
- Wheat fields gave less than before ~ They gave far more. That was the point.
> New seeds did well only with plenty of water and fertilizer, and governments made both cheap. Much of the harm came from using too much.
@wrong africa pingali
? It worked in much of Asia, and far less in Africa. Which line is NOT a reason?
- The first new seeds were wheat and rice, and many Africans grow cassava, sorghum and millet. ~ It’s one. The seeds weren’t for their crops.
- In many places land was plentiful, so farmers could plow more of it. ~ It’s one. Getting more from each field mattered less.
- Markets were few and far, so extra grain was hard to sell. ~ It’s one. Nobody buys fertilizer to grow what won’t sell.
= The need for food was smaller there.
> A fix is made for a place. By 1998 new seeds were on 82% of the fields in Asia’s poorer countries, and 27% in Africa’s.
@sure forests pingali india own
? Because fields came to give more, a good deal of land was never plowed.
= true
> In 2009 India grew about 80 million tons of wheat on 26 million hectares. With the old harvests, that much wheat would have taken about three times the land. In real life there would have been less wheat, too.
@order borlaug-story borlaug
? Put the story of short wheat in order.
+ Tall wheat with fertilizer falls over
+ Breeders cross it with a short wheat from Japan
+ Mexico grows enough wheat to sell some abroad
+ India buys 18,000 tons of the seed, and its harvests jump
> Norman Borlaug led the work, with a large team, and won the Nobel Peace Prize in 1970.
@all today own pingali
A region wants better harvests with fewer of the old costs.
? Which would help with both?
= Seeds bred for less water
= Fertilizer put on in small doses, when the plant can use it
- Free water for every farm, as much as it wants ~ That’s how the wells sank.
- A single kind of seed for the whole country ~ One new disease could then take all of it.
> The first time, the question was how to get more. Now it’s how to get more from less.`,
  }),
  skill({
    id: 'geo.city-size', title: 'How big cities get', facts: 'ranks us-cities threshold urban own',
    idea: 'List a country’s cities by size. In some countries there’s a pattern: the second has about half as many people as the first, the third about a third, and so on. It’s called the rank-size rule, and the U.S. comes close. In others one city towers over the rest, as Paris does in France. That’s a primate city. It gathers the jobs, the hospitals and the trains, so a person from anywhere else has to go there for them.',
    hint: 'The biggest city’s size, divided by the rank.',
    example: `| U.S. city, 2020 | People | The rule says
| 1. New York | 8.8 million | start here
| 2. Los Angeles | 3.9 million | 4.4 million
| 3. Chicago | 2.7 million | 2.9 million
| 4. Houston | 2.3 million | 2.2 million
> It isn’t a law. It’s a pattern that turns up more often than you’d guess.
> Counting suburbs too would change the numbers. Always ask where the edge of a city was drawn.`,
    make: {
      number: [
        sum('by-rank', 1, 'million', (r) => ({ top: by(r, 3, 24, 0.4), n: r.int(2, 9) }), ({ top, n }) => top / n, ({ top, n }, v) => ({
          scene: { text: [`A country’s biggest city has ${top} million people, and its cities follow the rank-size rule.`] }, ask: `About how many million people would the number ${n} city have?`,
          slips: [[top / 2 ** (n - 1), 'That halves it each time. The rule divides the top size by the rank.'], [top - n, 'Divide by the rank. Don’t take it away.']],
          why: `${top} ÷ ${n} is ${v} million.` })),
        sum('enough', 0, 'towns', (r) => { const each = r.int(2, 12) * 1000, n = r.int(3, 24); return { each, need: each * n - r.pick([500, 1000]), n } }, ({ each, need }) => Math.ceil(need / each), ({ each, need }, v) => ({
          scene: { text: [`A hospital with a heart surgeon needs at least ${num(need)} people near enough to use it. The towns around have ${num(each)} people each.`] }, ask: 'How many of those towns does it take to keep one going?',
          slips: [[Math.floor(need / each), 'That leaves it a little short. It needs one town more.'], [need - each, 'Divide. How many towns make up that many people?']], up: true,
          why: `${num(Math.floor(need / each))} of them have ${num(Math.floor(need / each) * each)} people, which is too few. So it takes ${v}. A bakery needs only one. That’s why small towns have bakeries, and big ones have both.` })),
      ],
      predict: [['which-kind', (r) => {
        const one = r.bool(), top = r.int(40, 120) / 10, f = one ? [r.int(9, 15), r.int(6, 8), r.int(4, 5)].map((x) => x / 100) : [r.int(45, 55), r.int(30, 36), r.int(23, 27)].map((x) => x / 100), rest = f.map((x) => to(top * x, 1)), names = r.shuffle(['Port Elm', 'Tarn', 'Ossa', 'Vell'])
        return { scene: { rows: [['City', 'People'], [names[0], `${top.toFixed(1)} million`], ...rest.map((x, i) => [names[i + 1], `${x.toFixed(1)} million`])].map((x, i) => (i ? x : ['', x[1]])) }, ask: 'Which kind of country is this?', options: [one ? good('One city towers over the rest') : opt('One city towers over the rest', 'The second city has about half as many as the first. That’s the usual pattern.'), one ? opt('It’s close to the rank-size rule', `By the rule, the second would have about ${(top / 2).toFixed(1)} million.`) : good('It’s close to the rank-size rule')], then: `Half of ${top.toFixed(1)} is ${(top / 2).toFixed(1)}, and the second city has ${rest[0].toFixed(1)} million.`, why: 'Check the second city first. Around half means the rule. Far under half means a primate city.' }
      }]],
    },
    items: `
@all primate ranks own
? Which of these would you expect in a country where one city towers over the rest?
= The best hospitals and universities are nearly all in it
= Young people from all over move there for work
- Roads that link the smaller towns well, past the big city ~ More often every road leads to the one city.
- Its smaller cities grow faster than it does ~ It draws people from them, year after year.
> Being big makes it bigger. Some countries have built new capitals far away to break the habit.
@wrong ranges threshold
? Which of these is wrong?
- People will drive farther for a hospital than for bread. ~ Right. You buy bread every week.
= A shop with rare things to sell does best in the smallest towns.
- A town of 2,000 can keep a gas station going. ~ Right. A few hundred drivers will do.
- A big league team usually needs about a million people around it. ~ Right, or it’s hard to fill the seats. Green Bay, Wisconsin, a city of about 100,000, is the famous exception.
> The rarer the need, the more people it takes to live on it. So rare things gather in big places.
@sure mostcity urban
? In 2025, more people lived in the countryside than in cities.
= false
> By the UN’s count, 45% lived in cities, 36% in towns, and 19% in the countryside. In 1950 only 20% lived in cities.
@all edge own urban
Two lists of the world’s biggest cities don’t agree.
? What could explain that, with nobody making a mistake?
= One counts only the city itself, the other its suburbs too
= They’re from different years
- One of them counts only people who were born there ~ Lists like these count everyone who lives in a place.
- Cities are too big to count ~ Hard isn’t impossible. Censuses do it.
> Jakarta came first on the UN’s 2025 list, with nearly 42 million people. That’s with all its suburbs, far past the city line.
@order us us-cities
? Put these U.S. cities in order by their people in the 2020 census, most first.
+ Los Angeles, second in the country
+ Chicago, a third of New York’s size
+ Houston, a quarter of New York’s size
+ Phoenix, a fifth of New York’s size
> They come to about 3.9, 2.7, 2.3 and 1.6 million. New York had 8.8.`,
  }),
  skill({
    id: 'geo.city-shape', title: 'How a city is laid out', facts: 'models lanes congest own',
    idea: 'Land in the middle of a city is scarce, and everyone wants to be close. So its price climbs, and so do the buildings: ten floors share one piece of land. Farther out, land is cheap and people spread. Geographers have drawn this as rings, as wedges along the roads, and as several centers. Each drawing fits some cities, and none fits all. In Paris, many rich people live near the middle. In many American cities they moved out.',
    hint: 'Who pays for the land, and how do people get to it?',
    example: `| Drawing | What it says
| Rings | Shops in the middle, then factories, then homes, richer as you go out
| Wedges | Homes and factories stretch out along roads and rails
| Many centers | A downtown, an airport, a university, each with its own neighborhoods around it
> They were drawn from American cities about 80 to 100 years ago.
> Use them as questions, not answers: does this city do that, and if not, why?`,
    make: {
      number: [
        sum('share-land', 0, '$', (r) => ({ land: r.int(4, 40) * 100_000, each: r.pick([4, 5, 6, 8]), floors: r.int(2, 24) }), ({ land, each, floors }) => land / (each * floors), ({ land, each, floors }, v) => ({
          scene: { text: [`A lot downtown costs $${num(land)}. Someone builds ${floors} floors on it, with ${each} apartments on each floor.`] }, ask: 'How many dollars of land is that for each apartment?',
          slips: [[land / floors, 'That’s for each floor. A floor is shared too.'], [land / each, 'That’s with one floor. The others share the same land.']],
          why: `${floors} × ${each} = ${floors * each} apartments share it: ${v.replace(/^(about )?/, '$1$')} each. That’s why buildings grow tall where land is dear.` })),
        sum('bus-lane', 0, 'lanes', (r) => { const bus = r.int(30, 80), seats = r.pick([50, 60]), cars = r.pick([600, 700, 800]), per = r.pick([1.2, 1.5]); return { bus, seats, cars, per } }, ({ bus, seats, cars, per }) => Math.ceil(bus * seats / (cars * per) - 1e-9), ({ bus, seats, cars, per }, v) => ({
          scene: { rows: [['Bus lane', `${bus} buses an hour, ${seats} people on each`], ['Car lane', `${cars} cars an hour, ${per} people in each`]] }, ask: 'How many full car lanes would it take to carry as many people as the bus lane does?',
          slips: [[Math.floor(bus * seats / (cars * per)), 'That many can’t quite carry them all.'], [Math.ceil(bus * seats / cars), `There are ${per} people in a car, on average.`]], up: true,
          why: `The buses carry ${num(bus * seats)} people. A car lane carries ${num(cars * per)}, so it takes ${v} of them.` })),
      ],
    },
    items: `
@predict widen congest
A city’s highway is jammed every day. It adds two lanes.
? By the record of U.S. cities, what happens over the next years?
= More people drive, and it fills up again
- The jam is gone, and trips are quick for good ~ Only until people notice that the road is quick.
- Fewer people drive, and the air gets cleaner ~ An easier drive draws people to it.
< Driving goes up about as fast as the lanes do.
> A quick road is worth using, so people take more trips, move farther out, or leave the train. More people do get where they’re going. They just don’t go faster.
@wrong fits models
? Someone uses the ring drawing on real cities. Which line shows it failing?
- In Chicago, offices filled the middle. ~ That fits the rings. The drawing was made from Chicago.
= In Paris, many of the poorer areas are at the edge.
- Rents fall as you leave downtown. ~ That fits: the middle is where land is dear.
- Old factories stood just outside the center. ~ That fits the second ring.
> In the ring drawing, richer people live farther out. Paris, and many cities in Latin America, are the other way around.
@all rents own
Rents in a city have jumped, and wages haven’t.
? Which of these could be behind it?
= 20,000 new jobs, and 2,000 new homes
= A rule that only houses for one family may be built on most of the land
- Thousands of new apartments, opening all over the city ~ That gives people more homes to choose from, so it eases rents.
- Many people moving away ~ Then there’d be homes to spare.
> Rent is people after homes. It climbs when the people outrun the homes, whatever the reason.
@sure lane-people lanes
? In an hour, one lane for buses can carry more people than one lane of cars.
= true
> A car lane carries about 600 to 1,600 people an hour. A busy bus lane can carry 8,000, since 60 people in a bus take the room of about three cars.
@all walk own
? What about a neighborhood makes people more likely to walk to a shop?
= The shop is ten minutes away or less
= The streets connect, so the way there is short
- There’s a very large parking lot in front of it ~ That makes the walk longer, and duller.
- The street has six lanes ~ Few people want to cross it on foot.
> It isn’t about how much people like walking. The layout decides before they do.
@order rent-out own
? Order these by what a square foot of land usually costs in a big city, dearest first.
+ A corner by the main station downtown
+ A street of old row houses a mile away
+ A new suburb at the end of the train line
+ A hay field an hour out
> Each step out costs people time, and the price drops by about what that’s worth to them.`,
  }),
] }
