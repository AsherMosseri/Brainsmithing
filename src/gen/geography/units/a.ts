// Maps and numbers: what a flat map has to get wrong, scale, latitude and
// longitude with the clock, and three ways to say how crowded a place is.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { by, sum, to } from '../help.ts'

/** How many times too wide, and too tall, Mercator's map draws things at a latitude: 1 over its cosine. */
const STRETCH = [[30, 1.15], [45, 1.41], [55, 1.74], [60, 2], [65, 2.37], [70, 2.92]] as const
const WORDS: Readonly<Record<string, string>> = { '-5': 'New York', '-3': 'Buenos Aires', 0: 'Accra', 1: 'Lagos', 2: 'Johannesburg', 3: 'Nairobi', 7: 'Bangkok', 8: 'Singapore', 9: 'Tokyo' }
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const clock = (h: number): string => { const x = ((h % 24) + 24) % 24; return `${x % 12 || 12} ${x < 12 ? 'AM' : 'PM'}` }

export const MAPS: Unit = { title: 'Maps and numbers', skills: [
  skill({
    id: 'geo.projection', title: 'What a flat map gets wrong', facts: 'flat mercator africa own',
    idea: 'A globe can’t be peeled and pressed flat without stretching something. So every flat map gives up shape, size, distance or direction, and whoever drew it chose which. Mercator’s map keeps directions, which sailors needed, and pays for it with size. The farther from the equator, the bigger it draws things. That’s why Greenland looks as big as Africa. It isn’t. Africa is about 14 times as big.',
    hint: 'Ask what this map keeps, and what it stretched to keep it.',
    example: `| Latitude | Drawn too wide | Area too big
| 0° | 1 time | 1 time
| 60° | 2 times | 4 times
| 70° | 2.9 times | 8.5 times
> This is Mercator’s map. At 60° it draws things 2 times too wide and 2 times too tall, so 2 × 2 = 4 times too big.
> Helsinki is at about 60° north. Greenland goes from about 60° to more than 80°.`,
    make: {
      number: [
        sum('shrink', 1, 'cm²', (r) => { const [lat, k] = r.pick(STRETCH.slice(1)); return { lat, k, a: r.int(4, 40) } }, ({ k, a }) => a / (k * k), ({ lat, k, a }, v) => ({
          scene: { text: [`On a Mercator map, an island at ${lat}° north covers ${a} cm² of paper. At that latitude the map draws things ${k} times too wide and ${k} times too tall.`] },
          ask: 'How many cm² would it cover at the scale the map uses at the equator?',
          slips: [[a / k, 'That takes away the extra width. It’s too tall as well.'], [a * k * k, 'The map has already made it too big. Go the other way.']],
          why: `It’s ${k} × ${k} = ${num(to(k * k, 2))} times too big, and ${a} ÷ ${num(to(k * k, 2))} is ${v}.`, look: 'It’s stretched two ways. Undo both.' })),
        sum('same-look', 1, 'times', (r) => { const i = r.int(1, 5), [lat, k] = STRETCH[i]; return { lat, k, n: r.int(1, 2) } }, ({ k, n }) => n * k * k, ({ lat, k, n }, v) => ({
          scene: { text: [`On a Mercator map, a country on the equator looks ${n === 1 ? 'exactly as big as' : 'twice as big as'} one at ${lat}° north. At ${lat}°, things are drawn ${k} times too wide and ${k} times too tall.`] },
          ask: 'How many times as big is the one on the equator, really?',
          slips: [[n * k, 'That’s only the width. The height is stretched too.'], [n, 'That’s how it looks. The northern one was blown up to look that way.']],
          why: `The northern one is drawn ${num(to(k * k, 2))} times too big. ${n === 1 ? 'So the other is' : `So the other is 2 × ${num(to(k * k, 2))}, or`} ${v} times its size.` })),
      ],
    },
    items: `
@all keeps flat mercator
? What does Mercator’s world map show truly?
= A straight line on it is one steady compass direction
- Alaska next to Mexico, by size ~ Mexico is a bit bigger. The map shows it as far smaller.
- The distance between two places in the far north ~ Lengths are stretched there, more and more toward the pole.
- How much of the world’s land is in Africa ~ Africa is by the equator, so it’s hardly blown up, and the north is.
> A sailor could draw one line and hold one compass course along it. Size was the price.
@wrong explain flat mercator
? Someone explains map projections. Which line is wrong?
- Every flat map of the world stretches something. ~ Right. A ball’s skin doesn’t lie flat.
- An equal-area map keeps sizes true and bends shapes. ~ Right. That’s its trade.
= A careful enough mapmaker could draw a flat world with no stretching.
- A map of one town has hardly any stretching. ~ Right. A town is so small that its ground is nearly flat.
> It isn’t a matter of care. Flatten a piece of orange peel and it tears or stretches, whoever does it.
@predict crops flat
A news site wants to color each country by how much of it is forest. Readers will compare how much color they see.
? Which map serves them best?
= An equal-area map
- Mercator’s map, since everyone knows it ~ Canada and Russia would look far too big, and so would their forests.
- Any map, if the legend is clear ~ People see the size of the color before they read a legend.
< On Mercator’s map, northern forests would seem to cover far more of the world than they do.
> When the point is how much, keep the sizes true. When the point is which way, keep the directions.
@sure greenland africa
? Greenland is bigger than Africa.
= false
> Africa is about 14 times as big. It only looks close on Mercator’s map, where Greenland is stretched and Africa hardly is.
@all why-web mercator own
Many online street maps are drawn with a kind of Mercator projection.
? Which are good reasons for that?
= Up close, a street corner that’s square looks square
= North is up everywhere, so you can turn by it
- It shows countries at their true size when you zoom out ~ That’s the thing it does worst.
- The shortest way between two far cities is a straight line on it ~ On it, the shortest way usually curves.
> Zoomed in on a town, keeping angles is what you want, and the stretching is the same all over the screen.
@sure equal-shape flat
? An equal-area map shows both the sizes and the shapes of countries as they are.
= false
> It keeps sizes by bending shapes. On some, countries near the edge look squashed or tilted. No flat map of the world keeps both.
@order real-size africa mercator
? Put these in order by their true size, smallest first.
+ Greenland
+ India
+ Africa
> Greenland is about 2.2 million square kilometers, India about 3.3 million, and Africa about 30 million. Mercator’s map makes the first look nearly like the last.`,
  }),
  skill({
    id: 'geo.scale', title: 'Scale', facts: 'scale own',
    idea: 'A scale of 1:50,000 means that 1 centimeter on the map is 50,000 centimeters on the ground, which is half a kilometer. The bigger the number after the 1, the more ground fits on the page, and the less you see of each place. There’s a second kind of scale: how big a group you count. A country can be growing while most of its towns shrink. Change the scale, and the story can change too.',
    hint: 'One step on the map is that many of the same step on the ground.',
    example: `| Map | 1 cm is | You’d see
| 1:10,000 | 100 m | buildings
| 1:50,000 | 500 m | paths, farms
| 1:1,000,000 | 10 km | cities, highways
> To turn centimeters into kilometers, divide by 100,000.
> 1:10,000 is called the larger scale, since one ten-thousandth is more than one millionth.`,
    make: {
      number: [
        sum('ground', 1, 'km', (r) => ({ s: r.pick([20, 25, 40, 50, 100, 250]), d: by(r, 2, 15, 0.5) }), ({ s, d }) => s * d / 100, ({ s, d }, v) => ({
          scene: { text: [`On a map at 1:${num(s * 1000)}, two towns are ${d} cm apart.`] }, ask: 'How far apart are they on the ground, in kilometers?',
          slips: [[s * d / 1000, 'That divides by 1,000,000. A kilometer is 1,000 × 100 centimeters.'], [s * d / 10, 'That divides by 10,000. A kilometer has 100,000 centimeters.'], [s * d, 'That’s thousands of centimeters. Turn them into kilometers.']],
          why: `${d} × ${num(s * 1000)} = ${num(d * s * 1000)} cm. Divide by 100,000, and it’s ${v} km.`, look: 'First find it in centimeters. Then remember how many there are in a kilometer.' })),
        sum('bar', 1, 'km', (r) => { const b = r.int(2, 5), k = r.pick([5, 8, 10, 12, 15, 20, 30]); return { b, k, d: by(r, b + 1.5, 16, 0.5) } }, ({ b, k, d }) => k * d / b, ({ b, k, d }, v) => ({
          scene: { text: [`The bar in the corner of a map is ${b} cm long and says ${k} km. A river on that map runs straight for ${d} cm.`] }, ask: 'How long is that stretch, in kilometers?',
          slips: [[k * d, `The ${k} km is for the whole bar, not for 1 cm.`], [d * b / k, 'That’s upside down. Find what 1 cm stands for first.']],
          why: `1 cm is ${k} ÷ ${b} km, and there are ${d} of them: ${v} km.` })),
      ],
      predict: [['which-map', (r) => {
        const [what, near] = r.pick([['which side of the street a library’s door is on', true], ['how the rivers of a whole country meet', false], ['where a bike path crosses a park', true], ['which countries touch the Black Sea', false]] as const), [a, b] = r.shuffle([r.pick([5, 10]), r.pick([2000, 5000, 10000])]), small = Math.min(a, b), big = Math.max(a, b), name = (n: number) => `The one at 1:${num(n * 1000)}`
        return { scene: { text: [`You have two maps on sheets of the same size: 1:${num(a * 1000)} and 1:${num(b * 1000)}. You want to know ${what}.`] }, ask: 'Which one do you open?', options: [near ? good(name(small)) : opt(name(small), 'A sheet of it covers a few kilometers. You’d need a great many of them.'), near ? opt(name(big), 'On it, 1 cm covers many kilometers. A street would be thinner than a hair.') : good(name(big))], then: near ? `At 1:${num(small * 1000)}, 1 cm is ${num(small * 10)} meters, so small things show.` : `At 1:${num(big * 1000)}, 1 cm is ${num(big / 100)} km, so it all fits on one sheet.`, why: 'More ground on the page means less of each place, and the other way round.' }
      }]],
    },
    items: `
@wrong terms scale
? Which line about map scale is wrong?
- 1:24,000 means 1 inch is 24,000 inches on the ground. ~ Right. The same unit goes on both sides.
- 1:24,000 is a larger scale than 1:250,000. ~ Right. A 24,000th is more than a 250,000th.
- A map at 1:250,000 leaves out most footpaths. ~ Right. There’s no room to draw them.
= The larger the scale, the more ground the sheet covers.
> A large-scale map shows a small area in detail. People mix this up all the time, since “large” sounds like a lot of ground.
@all averages own
A state’s population grew last year.
? What could still be true?
= Half of its counties lost people
= One big city had all of the gain
= Your own town didn’t change
- Every county lost people ~ The counties add up to the state, so it would have shrunk too.
> A number for a big area hides what happened inside it. Zoom in before you say “it’s growing here”.
@sure half own
? If you redraw a map at 1:100,000 instead of 1:50,000, the same lake covers half as much paper.
= false
> It’s half as wide and half as tall, so it covers a quarter as much.
@all who-asks own
? For which of these would you look at single streets, and not at whole countries?
= Where a new bus stop would help the most
= Which blocks flood first in a storm
- Why some countries have older people than others ~ That compares countries, so look at countries.
- Which oceans the biggest rivers run to ~ You need whole continents for that.
> Pick the scale of the question first. The map comes after.
@order scales scale own
? Put these maps in order, the one that covers the most ground first. All are on the same size of paper.
+ 1:30,000,000
+ 1:1,000,000
+ 1:24,000
+ 1:500
> 1 centimeter is 300 km, then 10 km, 240 meters and 5 meters: a world map, a country, a town and a house.`,
  }),
  skill({
    id: 'geo.longitude', title: 'Latitude, longitude and the time', facts: 'degree zones own',
    idea: 'Latitude says how far you are from the equator, and one degree of it is about 111 km everywhere. Longitude says how far around you are, and its lines all meet at the poles, so a degree of it shrinks as you go. Longitude is also a clock. The Earth turns 360 degrees in 24 hours, which is 15 degrees an hour. So the sun comes up first in the east, and countries round their clocks to fit.',
    hint: 'One degree north or south is 111 km. Fifteen degrees around is an hour.',
    example: `| Place | Longitude | Noon by the sun
| Accra | about 0° | 12:00
| Cairo | about 30° east | 2 hours earlier
| New Orleans | about 90° west | 6 hours later
> The sun gets to the east first. When it’s noon in Accra, Cairo’s noon was 2 hours ago.
> Clocks follow borders, not the sun. China is wide enough for about four zones, and has one official time.`,
    make: {
      number: [
        sum('km-north', 0, 'km', (r) => { const same = r.bool(), a = r.int(4, 60), b = same ? a + r.int(5, 15) : r.int(5, 40); return { a, b, same } }, ({ a, b, same }) => (same ? b - a : a + b) * 111, ({ a, b, same }, v) => ({
          scene: { text: [`Two towns are on the same line of longitude. One is at ${a}° north, the other at ${b}° ${same ? 'north' : 'south'}. A degree of latitude is about 111 km.`] }, ask: 'About how many kilometers apart are they?',
          slips: [[(same ? a + b : Math.abs(a - b)) * 111, same ? 'Both are north of the equator, so take one from the other.' : 'They’re on opposite sides of the equator, so the degrees add up.'], [same ? b - a : a + b, 'That’s in degrees. Each one is about 111 km.']],
          why: `${same ? `${b} − ${a} = ${b - a}` : `${a} + ${b} = ${a + b}`} degrees, and × 111 that’s ${v} km.` })),
        sum('sun-hours', 0, 'hours', (r) => { const east = r.bool(), a = 15 * r.int(1, 5), b = 15 * r.int(1, 5); return { a, b: east ? a + 15 * r.int(1, 5) : b, east } }, ({ a, b, east }) => (east ? b - a : a + b) / 15, ({ a, b, east }, v) => ({
          scene: { text: [`Town A is at ${a}° ${east ? 'east' : 'west'}. Town B is at ${b}° east. The Earth turns 15 degrees an hour.`] }, ask: 'By the sun, how many hours before Town A does Town B have noon?',
          slips: [[(east ? a + b : Math.abs(b - a)) / 15, east ? 'Both are east of 0°, so take one from the other.' : 'One’s west of 0° and one’s east, so the degrees add up.'], [east ? b - a : a + b, 'That’s in degrees. Divide by 15.']],
          why: `They’re ${east ? b - a : a + b}° apart, and ${east ? b - a : a + b} ÷ 15 = ${v}. The sun reaches the one farther east first.` })),
      ],
      choose: [['call', (r) => {
        const zone = Object.keys(WORDS).map(Number), a = r.pick(zone.filter((z) => z < 1)), b = r.pick(zone.filter((z) => z > 0 && z - a !== 12)), h = r.int(9, 22), d = r.int(0, 6), gap = b - a, there = h + gap, hours = gap === 1 ? '1 hour' : `${gap} hours`, at = (x: number, shift = 0) => `${clock(x)} ${DAYS[(d + Math.floor(x / 24) + shift + 14) % 7]}`, utc = (z: number) => `${z === 0 ? 'UTC' : `UTC${z > 0 ? '+' : '−'}${Math.abs(z)}`}`
        const back = at(h - gap), off = there >= 24 ? at(there, -1) : at(there, 1), one = at(there + (r.bool() ? 1 : -1))
        return { scene: { rows: [[WORDS[a], utc(a)], [WORDS[b], utc(b)]] }, ask: `It’s ${at(h)} in ${WORDS[a]}. What does the clock say in ${WORDS[b]}?`, options: [good(at(there)), opt(back, `That goes the wrong way. ${WORDS[b]} is farther east, so its clocks are ahead.`), opt(off, there >= 24 ? 'The hour is right, but midnight has gone by there.' : 'The hour is right, but it’s still the same day there.'), opt(one, `Count again. From ${utc(a)} to ${utc(b)} is ${hours}.`)], why: `${WORDS[b]} is ${hours} ahead${there >= 24 ? ', and that crosses midnight' : ''}.` }
      }]],
    },
    items: `
@all odd-zones zones
? Which of these are true of the clocks countries use?
= Some zones are half an hour or 45 minutes off their neighbors
= A wide country can choose to have a single time
- Every zone’s edge is a straight line from pole to pole ~ They bend around borders and islands.
- There are exactly 24 different times in use ~ There are more, since some are on the half hour and the date line adds others.
> Nepal is 5 hours 45 minutes ahead of UTC, and India 5 hours 30. The sun sets the idea, and governments set the clocks.
@wrong degrees degree
? Which line is wrong?
- A degree of latitude is about 111 km in Kenya and in Norway. ~ Right. It hardly changes.
= A degree of longitude is about 111 km in Kenya and in Norway.
- All lines of longitude meet at the North Pole. ~ Right. That’s why they squeeze together.
- The equator is 0° of latitude. ~ Right. It’s the line that latitude is counted from.
> On the equator a degree of longitude is about 111 km too. At 60° north, in Norway, it’s about half that.
@predict west-china zones own
All of China is on one official clock, set to suit Beijing in the east.
? What’s a winter morning like in the far west, at 8 AM by that clock?
= Still dark
- Just like in Beijing ~ The clock is the same. The sun isn’t.
- The sun is already high ~ The sun gets to the west later, not sooner.
< The far west is about 40 degrees from Beijing, so its sun runs more than two hours behind.
> One time for all makes trains and phone calls easy. People in the west pay for it with dark winter mornings. Many Uyghurs there have long kept a local time as well, two hours behind.
@all from-latitude own
You know only a town’s latitude: 60° north.
? What can you work out from that?
= Its days are very long in June and very short in December
= It’s two thirds of the way from the equator to the North Pole
- What time its clocks show ~ That goes with longitude, and with what its government chose.
- How cold its winters are ~ It’s a hint, no more. By the sea they can be mild, and far inland bitter.
> 60 of the 90 degrees to the pole. Latitude gives you the sun. The rest takes more facts.
@order sunrise degree own
? The date line runs down the middle of the Pacific. Put these cities in the order they see the sun come up on a new day.
+ Tokyo
+ Delhi
+ Cairo
+ New York
> The Earth turns toward the east, so places farther east meet the sun sooner. New York sees it about 14 hours after Tokyo.
@sure poles degree own
? If you walk around the North Pole, a few steps can take you through every line of longitude.
= true
> They all meet there. It’s also why a degree of longitude isn’t a fixed distance.`,
  }),
  skill({
    id: 'geo.density', title: 'Three ways to be crowded', facts: 'dens landuse nile own',
    idea: 'People divided by land is the ordinary density, and it can fool you. Most of Egypt is desert, and nearly everyone lives along the Nile. So geographers count two other ways. People for each square kilometer of farmland says how hard the farmland has to work. Farmers for each square kilometer of farmland says how farming is done: many hands, or few people with machines. Same country, three numbers, three different questions.',
    hint: 'Ask what’s being divided by what: all land or farmland, all people or farmers.',
    example: `| A made-up country | How many
| People | 10 million
| Land | 100,000 km²
| Farmland | 20,000 km²
| Farmers | 1 million
> All land: 10 million ÷ 100,000 = 100 people per km².
> Farmland: 10 million ÷ 20,000 = 500 people per km². That’s called physiological density.
> Farmers: 1 million ÷ 20,000 = 50 per km² of farmland. That’s agricultural density.`,
    make: {
      number: [
        sum('three', 0, 'per km²', (r) => { const land = r.int(4, 40) * 10_000, farm = Math.round(land * r.int(1, 8) / 20 / 1000) * 1000; return { land, farm, people: r.int(8, 90), farmers: r.int(5, 60) / 10, which: r.int(0, 2) } }, ({ land, farm, people, farmers, which }) => (which === 2 ? farmers : people) * 1e6 / (which === 0 ? land : farm), ({ land, farm, people, farmers, which }, v) => ({
          scene: { rows: [['People', `${people} million`], ['Farmers', `${farmers} million`], ['All land', `${num(land)} km²`], ['Farmland', `${num(farm)} km²`]] },
          ask: ['How many people are there for each km² of land?', 'How many people are there for each km² of farmland?', 'How many farmers are there for each km² of farmland?'][which],
          slips: [[(which === 2 ? farmers : people) * 1e6 / (which === 0 ? farm : land), which === 0 ? 'That’s for each km² of farmland. This one asks about all of the land.' : 'That divides by all of the land. This one asks about farmland.'], [(which === 2 ? people : farmers) * 1e6 / (which === 0 ? land : farm), which === 2 ? 'That counts everybody. This one asks about farmers.' : 'That counts only farmers. This one asks about everybody.']],
          why: `${which === 2 ? farmers : people} million ÷ ${num(which === 0 ? land : farm)} is ${v}.` })),
      ],
      predict: [['harder', (r) => {
        const farmA = r.pick([2, 4, 5]) * 1000, farmB = r.pick([20, 25, 40, 50]) * 1000, pressA = r.int(6, 20) * 100, pressB = r.int(2, 5) * 100, people = (f: number, p: number) => to(f * p / 1e6, 1), land = r.int(3, 5) * 100_000, flat = r.int(6, 9) * 10_000, a = { people: people(farmA, pressA), land, farm: farmA }, b = { people: people(farmB, pressB), land: flat, farm: farmB }, swap = r.bool(), [x, y] = swap ? [b, a] : [a, b]
        const row = (n: string, c: typeof a) => [n, `${c.people} million`, num(c.land), num(c.farm)], name = swap ? 'Orland' : 'Teval', other = swap ? 'Teval' : 'Orland', each = (c: typeof a) => num(Math.round(c.people * 1e6 / c.farm))
        return { scene: { rows: [['', 'People', 'Land, km²', 'Farms, km²'], row('Teval', x), row('Orland', y)] }, ask: 'In which country does each piece of farmland have more people to feed?', options: [good(name), opt(other, 'It has more people on each km² of land in all. Divide by the farmland instead.')], then: `${name} has about ${each(a)} people for each km² of farmland, and ${other} about ${each(b)}.`, why: 'A country that’s mostly desert or mountain can look empty and still have very crowded farmland.' }
      }]],
    },
    items: `
@all egypt nile landuse
In 2022, Egypt had about 113 people for each km² of land. The Netherlands had about 530.
? What else would you want to know before you call Egypt roomy?
= How much of Egypt is desert
= Where along the map its people live
- Whether Egypt is bigger than the Netherlands ~ Dividing by the land has taken care of size already.
- How many people Egypt has ~ That’s in the figure already.
> About 97% of Egyptians live along the Nile, on less than 5% of the land. The rest is nearly empty, and it drags the average down.
@wrong read dens
? Two countries have the same people per km² of farmland. One has 200 farmers on each km² of it, the other 5. Which line doesn’t follow?
- In the second, each farmer works more land. ~ It follows. One km² shared by 5 is a lot each.
- The second probably uses more machines. ~ A fair guess. Five people can’t plant a km² by hand.
- In the first, more people live by farming. ~ It follows, for each km² of farmland.
= The second must grow less food.
> The number says how many farm, not how much grows. With machines, few people can grow a great deal.
@predict real landuse
| 2022 | Egypt | Bangladesh
| People | 113 million | 169 million
| Land, km² | 995,000 | 130,000
| Farmland | 3.1% | 61.5%
? Which had more people for each km² of farmland?
= Egypt
- Bangladesh ~ It has far more for each km² of land in all. But most of its land can be farmed.
< Egypt had about 3,700 people for each km² it could farm. Bangladesh had about 2,100.
> Bangladesh is the more crowded country. Egypt is the one that leans harder on each of its fields.
@sure farmers-leave dens own
? Half of a country’s farmers move to its cities and drive buses. The country now has fewer people for each square kilometer of farmland.
= false
> The same people still have to eat from the same fields. It’s farmers per square kilometer that has halved.
@wrong which-number dens landuse own
Four questions about a country, and the number someone uses for each.
? Which number is the wrong one?
- “Is its farmland under pressure?” People per km² of farmland. ~ That’s the one for it.
- “Does it farm with machines or by hand?” Farmers per km² of farmland. ~ A good sign of it.
= “Are its cities crowded?” People per km² of all its land.
- “Which of two countries has more people for its size?” People per km² of all land. ~ That’s just what it says.
> Canada has about 4 people per km², and downtown Toronto is packed. A number for a whole country says nothing about one street.
@sure empty own dens
? A country with few people for each km² of land has plenty of room for farms.
= false
> The empty part may be ice, sand or rock. Few people can be a sign that the land is hard to live on.`,
  }),
] }
