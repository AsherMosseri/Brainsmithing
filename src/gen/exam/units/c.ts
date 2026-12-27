// Maps: what kind it is, how close it stands, saying a pattern, and what it hides.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { UN_KEY, UN_MAP, UN_YEARS, VOTE_KEY, VOTE_MAP } from '../atlas.ts'
import { big, four, until, whole } from '../help.ts'

/** What someone wants to show, and the kind of map that shows it. */
const KINDS_OF = [
  ['Shading', 'A color for each area, darker for more', 'It gives one color to a whole area. That suits a rate, area by area, and not this.'],
  ['Dots', 'A dot for every so many of a thing', 'Dots show where things bunch. This isn’t about that.'],
  ['Circles by size', 'A circle at each place, bigger for more', 'A circle shows how much there is at one place. This isn’t that.'],
  ['Arrows', 'Arrows from place to place, thicker for more', 'Arrows are for what moves between places. Nothing moves here.'],
] as const
const NEEDS = [
  ['What percent of each county’s people are over 65', 0], ['The average pay in each state', 0], ['How crowded each district is, in people for each square mile', 0],
  ['Where a country’s 9,000 wells bunch together', 1], ['Where cows are raised, one mark for every 1,000', 1],
  ['How many tons each of 20 ports handled', 2], ['How many people live in each of 30 cities', 2],
  ['How much oil went from each country to each other one', 3], ['Where the people who left a town went, and how many', 3],
] as const

/** What someone could say of the map of votes: two patterns, one that's wrong, a list and a reason. */
const COAST = 'The three states on the Pacific came within three years of each other, from 1910 to 1912', SIX = 'Six of the eleven came close together, from 1910 to 1914', WRONG_WAY = 'The states on the Pacific were the earliest, and the ones inland came later', LIST = 'Washington was 1910, California was 1911, and Oregon and Arizona were 1912', REASON = 'Women won the vote there because people in the West liked new ideas'
/** What's asked, the right one, three others, and why. */
const VOTE_ASKS = [
  ['Which sentence gives a pattern that’s on the map?', COAST, WRONG_WAY, LIST, REASON, 'It says what three states share, in place and in time. You could check it with a finger on the map.'],
  ['Which sentence gives a pattern that’s on the map?', SIX, WRONG_WAY, LIST, REASON, 'It says what more than half of them share. You could count them on the map.'],
  ['Which sentence is only a list?', LIST, COAST, SIX, REASON, 'It reads the map aloud. All of it is true, and it never says what the states have in common.'],
  ['Which sentence gives a reason, and so isn’t a pattern?', REASON, COAST, SIX, LIST, 'It has a “because” in it. No map can show what people liked, so you’d need another source.'],
] as const
const NOT_THAT = (s: string, asked: string): string => {
  if (s === WRONG_WAY) return 'Look for the numbers from the 1800s. None of them is on the Pacific.'
  if (s === LIST) return asked.includes('reason') ? 'That’s the map read aloud. There’s no reason in it.' : 'All true, and it’s only the map read aloud. What do they have in common?'
  if (s === REASON) return asked.includes('list') ? 'That says why. A list says one thing after another.' : 'That’s a reason, and the map doesn’t show it. A pattern is what you can see.'
  return asked.includes('list') ? 'That says what they share, so it’s more than a list.' : 'That’s what you can see on the map. It doesn’t say why.'
}

export const MAPS_READ: Unit = { title: 'Maps', skills: [
  skill({
    id: 'src.map-kinds', title: 'What kind of map is it?', facts: 'maptypes own',
    idea: 'Read the title and the key before the map. Shading gives each area one color, so it’s best for a rate, such as percent. Dots show where things bunch. Circles by size show how much there is at each place. Arrows show what moves. Name the kind, and you know what it can tell you.',
    hint: 'What stands for the amount: a color, how close the dots are, a circle’s size, or an arrow’s width?',
    example: `One country’s sheep, on three maps:
| Shaded by province | Sheep for each square mile
| Dots | One for every 5,000 sheep
| Arrows | Sheep trucked to market
> The first compares provinces. The second shows that they’re bunched in the hills, which one color for a whole province would hide.
> The third isn’t about where sheep live. It’s about where they go.`,
    make: {
      choose: [['fits', (r) => {
        const [need, k] = r.pick(NEEDS), [name, does] = KINDS_OF[k]
        return { scene: { text: [`You want to show this: ${need[0].toLowerCase()}${need.slice(1)}.`] }, ask: 'Which kind of map shows it best?', options: four(does, KINDS_OF.filter((_, i) => i !== k).map(([, d, not]): [string, string] => [d, not])), why: `${name}. ${['It’s one rate for each area, so one color for each area says it.', 'The question is where things are close together, and dots show that without anyone counting.', 'It’s an amount at a point. A bigger circle for a bigger amount can be read at a glance.', 'Something goes from one place to another, and only arrows have a start and an end.'][k]}` }
      }]],
    },
    items: `
@choose color own
A map shades each country by how many people live there. China and India are the darkest.
? What’s the trouble with using it to say where people are most crowded?
= It shows how many there are, and not how much land they share
- It uses color, and a map of people should use only dots ~ Shading can show crowding well, once it’s people for each square mile.
- It leaves out the countries that have few people in them ~ They’re there, in a pale color.
- It’s out of date, since these numbers change from year to year ~ They do, by a little. A newer count would have the same trouble.
> A big country can hold a billion people and still have room. Crowding is people divided by land.
@wrong dots-say maptypes own
A dot map of a county’s farms has one dot for every 10 farms.
? Which sentence misreads it?
- Where the dots are close together, there are many farms. ~ That’s what dots are for.
= Each dot sits exactly where a farm stands.
- Three dots stand for about 30 farms. ~ 3 × 10.
- A part with no dots may still have a few farms. ~ Fewer than 10 might not get a dot.
> A dot stands for ten farms, so it can’t be on all of them. It’s put somewhere in their area.
@wrong need-key own
A map has circles of three sizes on eleven cities, and no key. The largest one is on a city in the south.
? Which of these can’t you say?
- Some of the cities have more of something than others. ~ The sizes tell you that much.
- There are eleven cities on it. ~ You can count them.
- The city with the most of it is in the south. ~ That’s where the largest circle is.
= The biggest city has 5 million people.
> Without a key, you don’t know what’s being counted, or what one circle is worth.
@sure title-first own
? Two maps with the very same shading may be about different things.
= true
> Dark in the north could be snow, pay or sheep. Only the title and the key say.
@sure atlas own
? A map of roads and town names can’t be used as a source, because it has no numbers.
= false
> It shows what’s near what, which way the roads run, and what’s in between. That can explain a lot.
@all shade-ok maptypes
? Which of these suit a map that shades each county?
= The percent of homes with internet
= Deaths for each 1,000 people
= Average rent
- The exact path of a river ~ A river crosses counties. One color for each can’t show its path.
> Each one is a rate or an average, with one value for a whole county.
@all arrows own
? What can a map with arrows of different widths show?
= Where people came from
= Which route carried the most
- What people thought when they got there ~ No map shows that.
- How many people never left ~ Arrows are only for those who moved.
> An arrow has a start, an end and a width: from where, to where and how much.
@order read-map own
? Put these in order, for a map you’ve never seen.
+ Read the title: what, where and when
+ Read the key: what a color or a size stands for
+ Look for where it’s high, and where it’s low
+ Say the pattern, naming places
> It’s the same order as for a table. The words tell you what you’re looking at.
@predict cows own
A map shades each county by how many cows it has in all. The biggest county is the darkest, though its cows are spread far apart.
? The map is made again, for cows per square mile. What’s likely to happen to that county?
= It gets a good deal paler
- It stays the darkest ~ It has the most land to share them over, too.
< Small counties full of dairy farms turn dark, and the big one fades.
> The first map was partly a map of size. Dividing by the land takes the size out.`,
  }),
  skill({
    id: 'src.map-scale', title: 'How close the map stands', facts: 'scale own',
    idea: 'Scale is how much ground one piece of the map stands for. A map of one town shows streets. A map of the world shows none. The same facts can look different at each: a rich country can have poor districts in it. So say which you mean: in this street, in this state, in this country.',
    hint: 'Is one value given for a street, a state or a whole country? It’s only true at that size.',
    example: `People out of work, by how close you look:
| The country | 5%
| Its north | 9%
| Marden, in the north | 3%
> All three are right. Each is an average over a bigger or smaller place.
> “Work is easy to find in the north, because the country has only 5%” goes wrong. It takes a number for one size and uses it at another.
> On paper, a map’s scale is written like this: 1 to 25,000. An inch on the map is 25,000 inches on the ground. At 1 to 1,000,000 it’s a million, so there’s no room for streets.`,
    make: {
      number: [whole('bar', 'miles', (r) => {
        const each = r.pick([2, 4, 5, 8, 10, 20, 25, 50]), far = r.int(2, 9)
        return { scene: { text: [`On this map, 1 inch stands for ${each} miles. Two towns are ${far} inches apart on it.`] }, ask: 'How many miles apart are the towns, in a straight line?', value: each * far, slips: [[each + far, 'Each inch is worth that many miles, so it’s times and not plus.'], [each, 'That’s one inch. They’re farther apart than that.'], [far, 'That’s in inches, on the paper.']], why: `${far} inches, each worth ${each} miles: ${far} × ${each} = ${each * far}. The road may be longer.` }
      })],
      predict: [['closer', (r) => {
        const [a, b] = until(r, (x) => { const v = [x.pick([10, 12, 24, 25]), x.pick([100, 250, 500, 1000])]; return x.bool() ? v : [v[1], v[0]] }), one = `1 to ${big(a * 1000)}`, two = `1 to ${big(b * 1000)}`, near = Math.min(a, b), far = Math.max(a, b), streets = r.bool()
        return { scene: { text: [`Two maps are the same size on paper. One is at ${one}, the other at ${two}.`] }, ask: streets ? 'Which one shows single streets?' : 'Which one covers more ground?', options: [[one, a], [two, b]].map(([t, n]) => (n === (streets ? near : far) ? good(String(t)) : opt(String(t), streets ? 'One inch of it covers more ground, so streets are too small to draw.' : 'One inch of it covers less ground, and the maps are the same size.'))), then: streets ? `At 1 to ${big(near * 1000)}, an inch covers less ground, so there’s room for the streets.` : `At 1 to ${big(far * 1000)}, every inch covers more ground, so the whole map does.`, why: 'The number says how many times bigger the ground is than the map. The smaller that number, the closer you’re standing.' }
      }]],
    },
    items: `
@wrong size-jump own
A map shades states by average income. State A is dark, for rich. State B is pale.
? Which sentence can’t be drawn from it?
= Every town in A is richer than every town in B.
- On average, people in A earn more than people in B. ~ That’s just what it shows.
- There may be poor towns in A. ~ An average allows for that.
- A map by town could look quite different. ~ Yes, it would show what the averages hide.
> One color for a whole state says nothing about any one town in it.
@wrong which-scale own
? Which question needs a map of one town, and not of a whole country?
- Which half of the country is drier? ~ You need all of it to see the halves.
- Where are most of the big cities? ~ That’s the whole country.
= Which side of the river has the bus stops?
- Which states share a border with this one? ~ That takes several states.
> Bus stops are too small to be drawn on anything but a map that stands close.
@sure same-place own
? Two maps of the same place in the same year can show different patterns, with both being right.
= true
> By state the south may look poor. By county you may see that it’s only the hills, and that the coast is rich.
@sure big-number scale
? A map at 1 to 1,000,000 shows more detail than one at 1 to 10,000.
= false
> One inch on it covers a million inches of ground, about 16 miles. Streets don’t fit.
@all best-for own
? A question says “at the scale of the city”. Which facts fit?
= The east side has twice as many parks as the west side
= Rents are highest within a mile of the station
- The country’s population doubled in 50 years ~ That’s the scale of a country.
- Most of the world’s cities are near water ~ That’s the scale of the world.
> A fact fits when it tells two parts of the city apart.
@all mix-up own
“The world is getting better at reading.”
? Which of these could still be true?
= In one country fewer people can read than 20 years ago
= In one city hardly anything has changed
= Most countries have gained
- A smaller share of the world’s people can read than before ~ That goes against it, at the same scale.
> A sentence about the whole world leaves room for places that go the other way.
@order scales own
? Put these in order, from the map that stands closest to the one that stands farthest off.
+ The rooms on one floor of a school
+ The streets around the school
+ The county that the town is in
+ The state and the ones next to it
> Each one covers more ground than the last, and shows less of it.`,
  }),
  skill({
    id: 'src.pattern', title: 'Saying a pattern', facts: 'un-west votes-west own',
    idea: 'A pattern is something true of many places at once. Say it with place words: along the coast, bunched around the capital, thinner toward the north. Name one or two places that show it. Then name the one that breaks it. A list of places isn’t a pattern, and a reason isn’t one either.',
    hint: 'Say what most of them share, with a place word. Then name one that fits and one that doesn’t.',
    example: `Rain in five towns, from the coast to the hills:
| Port | 60 inches
| Marsh End | 52
| Midway | 41
| Upton | 19
| Highfield | 48
> A list: “Port has 60, Marsh End has 52, Midway has 41.” It’s the table again.
> A pattern: “It gets drier away from the coast, from 60 inches at Port to 19 at Upton.”
> And what breaks it: “Highfield, the farthest inland, is wet again.”`,
    make: {
      number: [whole('un-count', 'countries', (r) => {
        const kind = r.int(0, 7), yes = [(y: number) => y === 1960, (y: number) => y < 1960, (y: number) => y > 1960, (y: number) => y >= 1957 && y <= 1961, (y: number) => y >= 1960 && y <= 1969, (y: number) => y >= 1950 && y <= 1959, (y: number) => y < 1962, (y: number) => y > 1961][kind], n = UN_YEARS.filter(([, , y]) => yes(y)).length
        return { scene: { text: [UN_KEY], atlas: UN_MAP }, ask: `Of the ten countries with a number, how many joined ${['in 1960', 'before 1960', 'after 1960', 'from 1957 through 1961', 'in the 1960s', 'in the 1950s', 'before 1962', 'after 1961'][kind]}?`, value: n, slips: [[10 - n, 'That’s how many didn’t.'], ...(kind === 1 || kind === 2 ? [[n + 4, 'That counts the ones from 1960 too.'] as const] : []), ...(kind === 4 ? [[4, 'That’s 1960 alone. The 1960s go on to 1969.'] as const] : []), ...(kind === 5 ? [[3, 'That counts Liberia too. Its 45 is in the 1940s.'] as const] : [])], why: `${UN_YEARS.filter(([, , y]) => yes(y)).map(([, name]) => name).join(', ')}.` }
      })],
      choose: [['vote-pattern', (r) => {
        const [ask, fits, x, y, z, why] = r.pick(VOTE_ASKS)
        return { scene: { text: [VOTE_KEY], atlas: VOTE_MAP }, ask, options: four(fits, [x, y, z].map((s) => [s, NOT_THAT(s, ask)])), why }
      }]],
    },
    items: `
@wrong only-list own
? Which one isn’t a pattern?
- Most of the towns are along the river. ~ One thing that’s true of many places.
- The farther north you go, the fewer trees there are. ~ It changes in one direction. That’s a pattern.
- The wells are bunched in the east. ~ “Bunched” and “in the east” are both place words.
= There are towns called Alba, Berne, Corfe and Dale.
> It’s a list. Nothing says what the four towns share.
@wrong breaks own
Average summer heat, going inland:
| Coast | 70°F
| 50 miles | 78
| 100 miles | 85
| 150 miles | 74
| 200 miles | 91
? Which place breaks the pattern?
- 50 miles ~ It’s hotter than the coast, as the pattern would have it.
- 100 miles ~ Hotter again. It fits.
= 150 miles
- 200 miles ~ It’s the hottest and the farthest inland. It fits.
> It gets hotter inland, and then this one drops to 74. It may be up on a mountain. That would be worth a look.
@sure exception own
? If one place breaks it, you can’t call it a pattern.
= false
> “Most” and “in general” leave room for one. Name it yourself, and your answer is stronger for it.
@sure empty own
? “There are none in the west” describes a pattern.
= true
> Where a thing is missing tells you as much as where it is. Many people only describe the full parts.
@all place-words own
? Which sentences have a place word that you could check on a map?
= The factories follow the railroad.
= Most of the people live within 50 miles of the sea.
= The big farms are in the south.
- The factories are very unevenly spread. ~ Unevenly how? It doesn’t say where they are and where they aren’t.
> “Along”, “within”, “in the south”: each one sends a reader’s finger somewhere.
@all un-true un-west
Year each joined the United Nations, along one coast:
| Guinea | 1958
| Sierra Leone | 1961
| Liberia | 1945
| Côte d’Ivoire | 1960
| Ghana | 1957
? Which are true of these five?
= Most joined within a few years of each other
= Liberia is the one that stands apart
- They joined in order along the coast ~ 1958, 1961, 1945: it jumps about.
- They joined because their neighbors had ~ That’s a reason. Years alone can’t show it.
> Four joined from 1957 to 1961. Liberia was there from the start, in 1945.
@order better own
? Put these in order, from the weakest description of a map to the strongest.
+ The dots are in different places
+ There are a lot of dots in the east
+ Most of the dots are in the east, near the coast
+ Most of the dots are in the east, near the coast, and only two are in the mountains
> First where, then where exactly, then what doesn’t fit.`,
  }),
  skill({
    id: 'src.map-cant', title: 'What a map hides', facts: 'maptypes nile flat own',
    idea: 'One color for a whole area makes it look the same all over, and it rarely is. A big empty area catches the eye, and a small crowded one gets lost. And a map of “how many” is often only a map of where people live. So ask what’s inside a color, and what’s behind a count.',
    hint: 'Is a whole area one color? Is a big area standing out only because it’s big?',
    example: `Egypt, shaded by people for each square mile, is one even color.
> On the ground, about 97% of its people live along the Nile, on under 5% of the land. The rest is nearly empty.
> So the color is right as an average, and wrong for almost any place you’d point to.
> A map with dots would show the river as a line.
> Someone also chose where one color stops and the next begins, such as at 10% or at 12%.
> And the Earth is round, so every flat map of the world bends something: size, shape, distance or direction.`,
    make: {
      predict: [['pale-dark', (r) => {
        const { a, b, x, y } = until(r, (q) => { const a = q.pick([5, 8, 10, 12, 20]), x = q.pick([2000, 3000, 4000, 5000]), b = q.pick([200, 300, 400, 600]), y = q.pick([50, 80, 100, 150]); return Math.abs(a * x - b * y) > 8000 ? { a, b, x, y } : null }), more = a * x > b * y
        return { scene: { text: ['One county is large and pale on the map. One is small and dark.'], rows: [['', 'People per mi²', 'Size, mi²'], ['Large', String(a), big(x)], ['Small', String(b), big(y)]] }, ask: 'Which county has more people?', options: [more ? good('Large') : opt('Large', 'It takes up more of the map, but there are too few people on each square mile.'), more ? opt('Small', 'It’s darker, so it’s more crowded. That isn’t the same as having more people.') : good('Small')], then: `Large has ${big(a * x)} people, and Small has ${big(b * y)}.`, why: 'Times the crowding by the size. The color gives you only the first of the two.' }
      }]],
      number: [whole('inside', 'people', (r) => {
        const d = r.pick([5, 8, 15, 20, 40]), size = r.pick([100, 200, 300, 500])
        return { scene: { text: [`A map gives a county one color, for ${d} people per square mile. The county is ${size} square miles. All of its people live in one town, and the rest is forest.`] }, ask: 'How many people live in the town?', value: d * size, slips: [[d, 'That’s the average for each square mile, forest and all.'], [d + size, 'People per mile, times miles.'], [0, 'The county has people. They’re all in the one town.']], why: `${d} × ${size} = ${big(d * size)}. The map shows ${d} on every mile, and in fact there are none on most.` }
      })],
    },
    items: `
@choose count-map own
A map has a dot for every pizza shop in the country. The dots are thick around the big cities.
? What would you check first?
= Whether it only shows where the most people live in any case
- Whether people in big cities like pizza more than others do ~ That’s a step ahead. First see how many shops there are for each person.
- Whether some of the shops have closed since it was made ~ A few would have. It wouldn’t move the pattern.
- Whether each of the dots stands for one shop or for ten of them ~ That changes the count, and not where the dots are thick.
> Big cities have more of almost everything. Count shops per person, and the pattern may be gone.
@wrong border own
Two counties lie side by side. One is dark, for high rents. One is pale.
? Which sentence reads too much into it?
- Rents are higher on average in the dark one. ~ That’s what the color says.
= Rents drop at the very moment you cross the line.
- Homes near the line may cost about the same on both sides. ~ They may. The color can’t show it.
- A finer map would show where the change comes. ~ It would.
> The line is there because the counties were drawn there. On the ground, prices tend to change bit by bit.
@wrong mercator flat
? Which sentence is wrong about flat maps of the whole world?
- Each of them bends something: size, shape, distance or direction. ~ You can’t flatten a ball without bending it.
- Which one is best depends on what you want to compare. ~ To compare sizes, take one that keeps sizes.
= A good enough one shows everything just as it is.
- Some make lands near the poles look too big. ~ The best-known one does.
> The Earth is round. Every flat map gives up something, so ask what.
@sure biggest own
? On a map shaded by county, the counties that catch your eye first are the ones with the most people.
= false
> The big ones and the dark ones do. A city can be a speck.
@sure newer own
? Move the line between two colors from 10% to 12%, and some counties may change color with nothing new on the ground.
= true
> A county with 11% goes from dark to pale. Someone chose where that line goes.
@all egypt nile
About 97% of Egypt’s people live along the Nile, on less than 5% of the land.
? Which follow?
= Most of Egypt’s land has few people on it
= One average for the whole country would mislead you
- Egypt is short of people ~ Being bunched isn’t being few.
- Nobody lives away from the river ~ 3% do, and that’s millions.
> Nearly everyone on a small strip means nearly nobody on the rest.
@order dig own
A map shows more bike crashes in the north of the city.
? Put these in order, to find out whether the north is dangerous, and then why.
+ Are there more riders in the north?
+ How many crashes is that for each 1,000 riders?
+ What’s different about the streets there?
> First rule out that it’s only a map of riders. Look for a reason after that.`,
  }),
] }
