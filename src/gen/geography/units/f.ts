// The Earth underneath: why it rains where it does, what rivers do, and plates.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { by, sum, to } from '../help.ts'

const MONTHS = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov']
const warmth = (values: readonly number[]): Diagram => ({ kind: 'chart', form: 'trend', title: 'Average temperature, in °C', along: MONTHS, values: [...values], step: 5 })

export const EARTH: Unit = { title: 'Weather, water and rock', skills: [
  skill({
    id: 'geo.climate', title: 'Why it rains where it does', facts: 'normals cells shadow lapse coast tilt quito own',
    idea: 'Weather is what you get today. Climate is what 30 years of days add up to. And climate has a pattern. Rising air cools, and its water falls out as rain. Sinking air is dry. At the equator, hot air rises, so there are rain forests. It comes down again at about 30° north and south, so that’s where many deserts are. Mountains do the same in small: wet on the side the wind comes from, and dry behind.',
    hint: 'Is the air going up there, or coming down?',
    example: `| Washington State | Rain in a year
| Hoh Rain Forest, west of the mountains | about 135 inches
| Sequim, behind them | about 16 inches
> They’re less than 60 miles apart.
> Wet wind from the ocean climbs the mountains, cools and rains itself out. What comes down the other side is dry. That’s a rain shadow.`,
    make: {
      number: [
        sum('cooler', 1, '°C', (r) => ({ t: r.int(24, 33), h: by(r, 0.8, 3.6, 0.1) }), ({ t, h }) => t - 6.5 * h, ({ t, h }, v) => ({
          scene: { text: [`It’s ${t}°C in a town by the sea. Another town, close by, is ${h} km higher up. Air gets about 6.5°C colder for each kilometer you climb.`] }, ask: 'About how warm is it up there, in °C?',
          slips: [[6.5 * h, 'That’s how much colder it is. Take it from the temperature by the sea.'], [t - 6.5, 'That’s for one kilometer.'], [t + 6.5 * h, 'It gets colder as you climb.']],
          why: `6.5 × ${h} = ${num(to(6.5 * h, 2))} degrees colder, so ${t} − ${num(to(6.5 * h, 2))} = ${v}°C.`.replace('= about', 'is about') })),
      ],
      predict: [['which-half', (r) => {
        const kind = r.int(0, 2), mid = 5 * r.int(2, 3), swing = r.pick([5, 10]), flat = 5 * r.int(4, 5), wave = [-1, -0.5, 0.5, 1, 0.5, -0.5], fit = (x: number) => Math.round(x / 2.5) * 2.5
        const values = kind === 2 ? r.pick([[0, 0, 0, -2.5, 0, 0], [0, 2.5, 2.5, 0, 0, 0], [0, 0, 2.5, 2.5, 0, 0], [2.5, 2.5, 0, 0, 0, 2.5]]).map((x) => flat + x) : wave.map((w) => fit(mid + (kind === 0 ? w : -w) * swing))
        const say = (k: number, text: string, why: string) => (k === kind ? good(text) : opt(text, why))
        return { scene: { chart: warmth(values) }, ask: 'Where is this place?', options: [say(0, 'Well north of the equator', kind === 1 ? 'July is its coldest month, and in the north July is summer.' : 'It hardly has a summer or a winter at all.'), say(1, 'Well south of the equator', kind === 0 ? 'January is its coldest month, and in the south January is summer.' : 'It hardly has a summer or a winter at all.'), say(2, 'Close to the equator', `It’s ${2 * swing} degrees warmer in one season than in the other. Near the equator it hardly changes.`)], then: kind === 0 ? 'It’s warmest around July.' : kind === 1 ? 'It’s warmest around January.' : 'It stays within a few degrees all year.', why: 'The Earth is tilted. In July the north leans toward the sun, and in January the south does. Near the equator it makes little difference.' }
      }]],
    },
    items: `
@wrong cold-week normals
? Someone talks about weather and climate. Which line is wrong?
- “It rained on our picnic” is about weather. ~ Right. One day in one place.
- “Phoenix is dry” is about climate. ~ Right. It’s what the years add up to.
= “Last week was freezing, so the climate can’t be getting warmer.”
- “Pack a coat for Oslo in January” leans on climate. ~ Right. You haven’t seen the forecast, and you still know.
> One week is one roll of the dice. Climate is how the dice are loaded, and it takes about 30 years to tell.
@all deserts cells shadow own
? What can leave a place with so little rain that it’s a desert?
= It lies where air sinks, near 30° north or south
= It’s behind a mountain range that takes the rain
= It’s deep inside a continent, far from any sea
- It’s hot ~ Rain forests are hot. Parts of Antarctica are icy cold and count as desert.
> A desert is a place with little rain. Heat alone doesn’t make one.
@sure seasons tilt
? The seasons come from how close the Earth is to the sun.
= false
> It’s closest in early January, in the middle of the northern winter. The seasons come from the Earth’s tilt. When it’s summer in Chile, it’s winter in Canada.
@all coast-inland coast
Two towns are at the same latitude and height. One is on the ocean, the other far inland.
? What would you expect of the one on the ocean?
= Its winters are milder
= Its summers are cooler
- It gets more hours of daylight ~ Daylight depends on latitude, and that’s the same.
- Its days and nights differ more ~ The other way: the sea evens them out.
> Water warms slowly and cools slowly, so it holds the coast back from both ends.
@order climb lapse shadow cells
? Put a rain shadow together, in order.
+ Wind picks up water over the ocean
+ The air is pushed up a mountain, and cools
+ Its water falls as rain or snow on that side
+ The air comes down the far side, warm and dry
> The same wind waters the forest in front of the range and leaves the land behind it dry.
@predict quito quito lapse
Quito, in Ecuador, is about 25 km from the equator and about 2,800 meters up.
? What do people wear on an ordinary evening?
- T-shirts, since it’s on the equator ~ Latitude is only half of it. Think of the height.
= A jacket
- Heavy winter coats ~ It’s cool, not frozen. It hardly ever freezes there.
< Evenings are cool all year, and nights go down to about 7°C.
> 2.8 km × 6.5 is about 18°C (33°F) colder than the coast. That’s one reason many cities in the tropics are up high.`,
  }),
  skill({
    id: 'geo.rivers', title: 'Rivers and water', facts: 'basin supply use ogallala paved hundred delta own',
    idea: 'The land that drains to one river is its basin, and the ridge between two basins is a divide. So what you do upstream arrives downstream. A river carries mud as well as water, and drops it where it slows down, which is how it builds a delta. Dam the river or wall it in, and the delta starts to starve. Most water that people take goes to farms: about 7 parts in 10.',
    hint: 'Trace the water: where did it fall, and where does it go next?',
    example: `| Of all the water on Earth | How much
| In the oceans | 96.5%
| Fresh | about 2.5%
| Of the fresh: ice | about 69%
| Of the fresh: underground | about 30%
> What’s left, in lakes, rivers and soil, is the sliver that most big cities drink from.
> Water underground can be thousands of years old. Pump it faster than rain refills it, and it’s like mining.`,
    make: {
      number: [
        sum('well-dry', 0, 'years', (r) => { const refill = r.int(1, 9), pump = refill + r.int(3, 25); return { deep: r.int(8, 60) * 5, refill, pump } }, ({ deep, refill, pump }) => deep * 12 / (pump - refill), ({ deep, refill, pump }, v) => ({
          scene: { rows: [['Water under the farms', `${deep} feet deep`], ['Pumped out each year', `${pump} inches of it`], ['Rain puts back', `${refill} ${refill === 1 ? 'inch' : 'inches'}`]], text: ['A foot is 12 inches.'] }, ask: 'If nothing changes, how many years until it’s gone?',
          slips: [[deep * 12 / pump, 'Rain puts a little back each year. Count that too.'], [deep / (pump - refill), 'The depth is in feet, and the pumping in inches.'], [deep * 12 / (pump + refill), 'Rain adds to it, so it slows the loss.']],
          why: `It sinks ${pump} − ${refill} = ${pump - refill} inches a year, and holds ${num(deep * 12)}. That’s ${v} years.` })),
        sum('flood-odds', 0, '%', (r) => ({ n: r.pick([10, 20, 25, 30, 50, 100]), p: r.pick([1, 2, 4]) }), ({ n, p }) => 100 * (1 - (1 - p / 100) ** n), ({ n, p }, v) => ({
          scene: { text: [`A “${100 / p}-year flood” is one with a ${p}% chance of coming in any year. A family plans to live by a river for ${n} years.`] }, ask: 'What’s the chance, in percent, of at least one flood like that?',
          slips: [[n * p, 'Adding goes past 100 in the end. Find the chance of no flood, all those years in a row.'], [p, 'That’s for one year.'], [100 * (1 - p / 100) ** n, 'That’s the chance of no such flood at all. Take it from 100.']],
          why: `The chance of none is ${num(1 - p / 100)} multiplied by itself ${n} times: ${num(to(100 * (1 - p / 100) ** n, 0))}%, near enough. So the chance of one or more is ${v}%.`, look: 'Work out the chance of getting through every year dry.' })),
      ],
    },
    items: `
@predict paved paved
Fields outside a town become streets, roofs and parking lots. The same storm comes as ten years ago.
? What does the creek do this time?
= It rises faster, and higher
- It rises just the same, since the rain is the same ~ The rain is the same. What it lands on isn’t.
- It stays lower, since drains take the water away ~ The drains lead to the creek.
< Soil used to soak some up and slow the rest. Pavement sends it all to the creek at once.
> Two times the flood can come from the same rain. It’s one reason some towns keep a park along the river.
@wrong hundred hundred
? Which line about a “100-year flood” is wrong?
- It has a 1% chance each year. ~ Right. That’s what the name is short for.
- It could happen two years in a row. ~ Right. Each year is a new draw.
= After one comes, the town is safe for about a century.
- When a town paves its fields, smaller storms can bring floods that size. ~ Right. The water runs off faster.
> The river doesn’t remember. The name has misled so many people that scientists would rather say “1% flood”.
@all delta-shrinks delta
Louisiana lost about 2,000 square miles of coast between 1932 and 2016.
? Which of these are causes?
= Levees keep the river’s mud from spreading over the marsh
= Dams upstream hold mud back
= The ground is slowly sinking, and the sea is rising
- The Mississippi has run dry ~ It’s one of the biggest rivers there are. It’s the mud that’s missing.
> The mud used to build new land as fast as the old land sank. The walls that keep towns dry also starve the marsh that shelters them from storms.
@sure south own
? Rivers run south because that’s down.
= false
> They run downhill, whichever way that is. The Nile runs north, and so do several of the biggest rivers in Russia and Canada.
@all basin-share basin own
A river rises in Country A and runs through Country B to the sea.
? What could A do that B would feel?
= Fill a new reservoir behind a dam
= Let a factory’s waste into the river
= Water a million more acres
- Fish in the river’s mouth ~ The mouth is in Country B.
> Many of the world’s great rivers cross borders, so water needs treaties, just as borders do.
@order fresh-order supply
? Order these by how much of the Earth’s fresh water they hold, most first.
+ Ice sheets and glaciers
+ Water underground
+ Lakes
+ Rivers
> Ice has about 69% and the ground about 30%. Rivers hold far less than lakes, and many big cities still live on them, since they keep refilling.`,
  }),
  skill({
    id: 'geo.plates', title: 'Plates, quakes and volcanoes', facts: 'plates speed hotspot belts soils own',
    idea: 'The Earth’s outer shell is broken into plates that creep along, about as fast as your fingernails grow. Where they pull apart, new rock wells up. Where they push together, one dives under and volcanoes rise, or both crumple into mountains, as the Himalaya did. Where they slide past, they stick, and then slip: an earthquake. That’s why quakes and volcanoes aren’t scattered around. They draw the plates’ edges on the map.',
    hint: 'Are the plates pulling apart, pushing together or sliding past?',
    example: `| At the edge | For instance | What you get
| Apart | The middle of the Atlantic | new sea floor
| Together | The Andes | volcanoes, quakes
| Past | San Andreas Fault | quakes
> The Atlantic grows about 2.5 cm wider each year. Columbus would have about 13 meters farther to sail today.
> The San Andreas has quakes and no volcanoes, since nothing dives or opens there.`,
    make: {
      number: [
        sum('drift', 0, 'km', (r) => ({ c: by(r, 1.5, 9, 0.5), m: r.int(2, 60) }), ({ c, m }) => c * m * 10, ({ c, m }, v) => ({
          scene: { text: [`Two plates move apart at ${c} cm a year.`] }, ask: `At that speed, how many kilometers is it after ${m} million years? A kilometer is 100,000 cm.`,
          slips: [[c * m, 'A million centimeters is 10 kilometers, not 1.'], [c * m * 100, 'A million centimeters is 10 kilometers, not 100.']],
          why: `${c} × ${m} million = ${num(c * m)} million cm. Each million cm is 10 km, so ${v} km. Slow, but it doesn’t stop.` })),
        sum('island', 1, 'million years', (r) => ({ d: r.int(15, 90) * 10, s: r.int(6, 11) }), ({ d, s }) => d / s / 10, ({ d, s }, v) => ({
          scene: { text: [`A plate moves over a hot spot at ${s} cm a year. An old volcano on it is now ${d} km from the hot spot where it formed. At 1 cm a year, a plate goes 10 km in a million years.`] }, ask: 'About how many million years old is the volcano?',
          slips: [[d / s, `At ${s} cm a year it goes ${s * 10} km in a million years, not ${s}.`], [d * s / 1000, 'Divide the distance by the speed.']],
          why: `At ${s} cm a year it goes ${s * 10} km in a million years. ${d} ÷ ${s * 10} is ${v}.` })),
      ],
    },
    items: `
@predict hawaii hotspot
Kauai is at the northwest end of Hawaii’s main islands. The Big Island is at the southeast end, and its volcanoes still erupt.
? Which island’s rock is older?
= Kauai’s, by millions of years
- The Big Island’s, since it’s the biggest ~ It’s big because it’s young and still being built.
- They’re the same age ~ Then they’d all still be erupting, or none would.
< Kauai’s rock is about 5.5 million years old. The oldest you can see on the Big Island is less than 0.7 million.
> The plate slides northwest over a hot spot, like paper over a candle. Each island is carried off, goes quiet and wears down, and a new one starts.
@all why-live soils own
Many people live close to volcanoes.
? Which of these are good reasons to?
= Old ash and lava turn into some of the best soil there is
= Heat under the ground can warm houses and make electricity
= Many volcanoes stay quiet for longer than a lifetime
- Eruptions always give months of warning ~ Some do, and some give hardly any.
> It’s a trade: a good harvest each year against a disaster that may never come in your time.
@wrong edges plates belts
? Which line is wrong?
- Most big quakes come around the edge of the Pacific. ~ Right: about 8 in 10 of the largest.
- The Himalaya formed when India ran into Asia. ~ Right. It began about 50 million years ago.
= Quakes never happen far from the edge of a plate.
- Iceland sits where two plates pull apart. ~ Right. That’s why it has so many volcanoes.
> They’re rare there, but real. Strong ones shook Missouri in 1811 and 1812, in the middle of a plate.
@sure stronger own
? After a year with no earthquakes on a fault, the danger is over.
= false
> The plates keep moving. A quiet fault may be one that’s stuck, with the strain building up.
@all evidence plates own
Long before anyone could measure plates moving, some people said that continents had drifted.
? What would count as evidence for it?
= The coasts of Africa and South America fit together
= The same fossils of land animals turn up on both sides of an ocean
- Both continents have rain forests today ~ They’re both on the equator. That would be so in any case.
- Old maps drew the continents closer together ~ Old maps were rough. They don’t show what was once there.
> In the 1960s the sea floor settled it: it’s youngest in the middle and older toward each shore.
@order hawaii-life hotspot
? Put the life of a Hawaiian island in order.
+ Lava piles up on the sea floor, over the hot spot
+ The volcano breaks the surface, and an island grows
+ The plate carries it away, and the volcano goes quiet
+ Rain and waves wear it down until it’s under water again
> A new one has already started: a volcano is growing under the sea, about 35 km off the Big Island.`,
  }),
] }
