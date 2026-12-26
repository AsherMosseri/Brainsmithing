// Culture and countries: how things spread, families of languages, religions as
// geographers describe them, borders, and how the same votes can be cut up.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sum } from '../help.ts'

/** The word for "three", in one big family and outside it. */
const FAMILY = [['Spanish', 'tres'], ['Italian', 'tre'], ['French', 'trois'], ['Dutch', 'drie'], ['German', 'drei'], ['Russian', 'tri'], ['Welsh', 'tri'], ['Swedish', 'tre'], ['Lithuanian', 'trys'], ['Greek', 'tría'], ['Irish', 'trí']] as const
const OUTSIDE = [['Hungarian', 'három', 'Hungarian came from far to the east, and belongs to the Uralic family.'], ['Turkish', 'üç', 'Turkish belongs to another family, with its roots in Asia.'], ['Basque', 'hiru', 'Basque has no known relatives at all.'], ['Swahili', 'tatu', 'Swahili is a Bantu language, from eastern Africa.'], ['Indonesian', 'tiga', 'Indonesian belongs to a family spread by sea across the Pacific and Indian Oceans.']] as const

const tally = (line: readonly string[]) => line.filter((x) => x === 'P').length
/** Votes on a five by five town, as letters: P or Q. */
function town(r: { shuffle: <T>(xs: readonly T[]) => T[] }, p: number): string[][] { const all = r.shuffle(Array.from({ length: 25 }, (_, i) => (i < p ? 'P' : 'Q'))); return Array.from({ length: 5 }, (_, y) => all.slice(y * 5, y * 5 + 5)) }
const across = (g: readonly string[][]) => g.filter((row) => tally(row) > 2).length, down = (g: readonly string[][]) => g[0].filter((_, x) => tally(g.map((row) => row[x])) > 2).length

export const CULTURE: Unit = { title: 'Culture and countries', skills: [
  skill({
    id: 'geo.spread', title: 'How things spread', facts: 'diffuse tea foods own',
    idea: 'A dance, a food or a faith starts somewhere and travels. Sometimes people move and carry it. Sometimes the people stay, and it goes from neighbor to neighbor, like a cold. Sometimes it jumps from big city to big city and reaches the small towns between them last. And sometimes only the idea arrives, and each place makes its own version. Look at who had it, and when, and you can tell which way it came.',
    hint: 'Did people move, or only the thing? Did it creep outward, or jump between big places?',
    example: `| How it went | For instance
| People carried it | Pizza came to New York with Italians
| Person to person | A joke goes around a school
| Big places first | A fashion goes from Paris to cities, then towns
| Only the idea | A burger chain drops beef where few eat it
> The names are relocation, contagious, hierarchical and stimulus diffusion.
> Many things use more than one. A song can jump between cities and then creep.`,
    make: {
      number: [
        sum('each-shows', 0, 'people', (r) => ({ s: r.int(2, 9), k: r.int(2, 3), n: r.int(3, 5) }), ({ s, k, n }) => s * (k + 1) ** n, ({ s, k, n }, v) => ({
          scene: { text: [`${s} people know a card game. Each week, everyone who knows it teaches ${k} new people.`] }, ask: `How many know it after ${n} weeks?`,
          slips: [[s + s * k * n, 'The new people teach it too, so it grows faster each week.'], [s * k ** n, `The ones who taught it still know it. Each week there are ${k + 1} times as many.`]],
          why: `Each week there are ${k + 1} times as many: ${Array.from({ length: n + 1 }, (_, i) => num(s * (k + 1) ** i)).join(', ')}. So ${v}. In real life it slows, once most friends know it.` })),
      ],
      predict: [['pattern', (r) => {
        const jump = r.bool(), names = r.shuffle(['Arden', 'Bexley', 'Corin', 'Dunmore']), far = r.shuffle([20, 60, 150, 300].map((x) => x + 10 * r.int(0, 3))), size = r.shuffle([5, 40, 300, 2000]), order = [0, 1, 2, 3].sort((a, b) => (jump ? size[b] - size[a] : far[a] - far[b]))
        // Not both at once: the biggest place mustn't also be the nearest one.
        if (order[0] === [0, 1, 2, 3].sort((a, b) => (jump ? far[a] - far[b] : size[b] - size[a]))[0]) { const [i, j] = [order[0], order[3]]; if (jump) [far[i], far[j]] = [far[j], far[i]]; else [size[i], size[j]] = [size[j], size[i]] }
        const when = [0, 0, 0, 0]; let w = r.int(1, 3); for (const i of order) { when[i] = w; w += r.int(2, 5) }
        return { scene: { text: ['A new snack starts in one big city. This is when shops in four other places first sold it.'], rows: [['Place', 'People', 'Miles', 'Week'], ...names.map((n, i) => [n, `${num(size[i] * 1000)}`, String(far[i]), String(when[i])])] }, ask: 'How did it spread?', options: [jump ? good('Big places first, then small ones') : opt('Big places first, then small ones', 'The biggest place wasn’t the first to get it. Look at the miles.'), jump ? opt('To the nearest places first, then farther out', 'The nearest place wasn’t the first to get it. Look at the sizes.') : good('To the nearest places first, then farther out'), opt('Everywhere in the same week', 'The weeks are all different.')], then: jump ? 'In the order of the weeks, the places go from most people to fewest.' : 'In the order of the weeks, the places go from nearest to farthest.', why: jump ? 'It got to bigger places first, even with a smaller one closer by. That’s hierarchical spread.' : 'It crept outward from where it began. That’s contagious spread, and size made no difference.' }
      }]],
    },
    items: `
@all tea tea
Most languages call tea something like “tea” or something like “cha”. Both come from words used in China.
? What explains the two?
= The port where the Dutch bought tea said “te”
= Places that got tea over land often got a word like “chai”
- One word means black tea, the other green ~ Each language uses its one word for the drink, whatever its color.
- “Tea” was made up in England ~ It came to English by way of the Dutch, from a port in China.
> So the word is a good clue to how tea first came: by ship with the Dutch, or by caravan. Portugal is the odd one. Its ships bought tea at another port, so it says “chá”.
@wrong before foods
? Someone lists old national dishes. Which line can’t be older than about 500 years?
- Bread in Egypt ~ Wheat was grown along the Nile thousands of years ago.
- Rice in China ~ Rice has been farmed there for thousands of years.
= Tomato sauce in Italy
- Radishes in China ~ They’re thought to have started there.
> Tomatoes are from the Americas, and so are potatoes, corn and peppers. No Italian had seen a tomato before ships crossed the Atlantic.
@predict stimulus diffuse own
A burger chain opens in a country where few people eat beef.
? What does it most likely sell there?
= The same quick counter and wrappers, with other fillings
- The very same menu as at home ~ It would have few customers.
- Local dishes on plates, brought to the table by waiters ~ Then nothing of the chain would have come along.
< Such chains keep the system, and swap in chicken, or a potato patty.
> The idea spread, not the food itself. That’s stimulus diffusion.
@order fashion diffuse
? A new way of wearing jeans spreads down from the top. Put its trip in order.
+ A fashion show in Milan
+ Shops in the biggest cities of other countries
+ Malls in middle-sized cities
+ A store in a small town
> That’s hierarchical spread. By the time it’s in the small town, Milan is on to something else.
@wrong mislabel diffuse
? Someone names how each thing spread. Which name is wrong?
- Flu in a school: contagious. ~ Right. Person to person, whoever they are.
- A language carried by settlers: relocation. ~ Right. The people moved.
= A joke passed from friend to friend: hierarchical.
- A game with new rules in each country: stimulus. ~ Right. The idea came, and changed.
> Friend to friend is contagious. Hierarchical would be from a star, or a big city, down to everyone else.
@sure internet diffuse own
? Now that videos cross the world in a second, distance no longer matters to what spreads where.
= false
> It matters less. But language still walls things off, and most people still share the most with others near them.
@all moved diffuse
? In which of these did the thing spread because people moved and took it along?
= Spanish in Mexico, first brought by conquerors and settlers
= Pizza in New York, brought by families from Italy
- A phone game that a whole class picks up in a week ~ Nobody moved. It went from friend to friend.
- A haircut from a film ~ The picture traveled. The people stayed home.
> The word for it is relocation. The test is whether people packed.`,
  }),
  skill({
    id: 'geo.language', title: 'Families of languages', facts: 'family three uralic english swahili count schooled png own',
    idea: 'Languages have relatives. Spanish, Italian and French all grew out of Latin, as people in different places slowly changed it. Go back further and Latin itself has cousins: English, Russian, Greek, Hindi and Persian all come from one lost language, spoken thousands of years ago. You can still hear it in small words, like three, tres, drei and tri. Borrowed words don’t make a relative. The oldest and plainest words tell you more.',
    hint: 'Look at small, old words: numbers, mother, water. Fancy ones get borrowed.',
    example: `| Language | Three | Branch
| English | three | Germanic
| Italian | tre | from Latin
| Russian | tri | Slavic
| Hungarian | három | none of these
> The first three belong to one family, called Indo-European.
> Hungary is surrounded by it, and its language isn’t in it. Its speakers came from far to the east about 1,100 years ago.`,
    make: {
      choose: [['odd-one', (r) => {
        const kin = r.shuffle(FAMILY).filter(([, w], i, all) => all.findIndex((x) => x[1] === w) === i).slice(0, 3), odd = r.pick(OUTSIDE), rows = r.shuffle([...kin.map(([a, b]) => [a, b]), [odd[0], odd[1]]])
        return { scene: { rows: [['Language', 'Its word for three'], ...rows].map((x, i) => (i ? x : ['', x[1]])) }, ask: 'Three of these are relatives. Which is the odd one out?', options: rows.map(([a, b]) => (a === odd[0] ? good(a) : opt(a, `“${b}” sounds like “three”, and that’s no accident. They’re cousins.`))), why: `${odd[2]} Small, old words like numbers are a good place to look.` }
      }]],
    },
    items: `
@predict cow english
After 1066, French-speaking nobles ruled England, and English-speaking farmers kept the animals.
? What did that do to English?
= The animal has an English name, and the meat a French one
- The animal has a French name, and the meat an English one ~ It’s the other way: the farmers named what was in the field.
- French took over, and English died out ~ English was gone from most writing for a long time, but people went on speaking it.
< Cow, pig and sheep are old English words. Beef, pork and mutton came from French.
> Who met it in the field, and who met it on a plate? A thousand years later, you can still hear it at dinner.
@wrong borrowed english family
? Which line is wrong?
- English is in the same branch as German and Dutch. ~ Right. It’s a Germanic language.
= English took so many French words that it now counts as a child of Latin.
- Most of the commonest English words are old English ones. ~ Right. More than 80% of the top 1,000 are.
- Hindi and English are distant cousins. ~ Right. Both are in the Indo-European family.
> Borrowing words doesn’t change who your parents are. The grammar and the small words stayed Germanic.
@sure latin family own
? Latin died out because people stopped speaking it.
= false
> They never stopped. Each generation changed it a little, and in time it had turned into Spanish, French, Italian and others. No parent and child ever failed to understand each other.
@wrong loan-look english swahili own
? Which is weak evidence that two languages are related?
- Their words for “mother”, “two” and “water” are alike. ~ That’s strong. Such words are seldom borrowed.
- Their verbs change in the same odd ways. ~ That’s strong too. Grammar is rarely borrowed.
= Both say something like “pizza” and “computer”.
- Many sounds differ by the same rule: p in one is f in the other. ~ That’s the strongest kind, as in Latin pater and English father.
> New things travel with their names. Half the world says something like “pizza”, and it proves nothing but a good dinner.
@all lingua swahili own
Swahili is a first language for some people on Africa’s east coast. More than 200 million speak it in all.
? Why have so many learned it who grew up with another?
= Traders needed one language in common
= Leaders of the drive for independence used it to join many peoples
- They had no language of their own ~ They grew up with one. Swahili came on top of it.
- It has no words from elsewhere, so it’s easy ~ It has many from Arabic, and some from English.
> A language that people share across groups is called a lingua franca. English does that job at airports.
@sure half-lost count schooled
? About 40% of the world’s languages are at risk of dying out.
= true
> There are about 7,000, many with fewer than 1,000 speakers. Children switch to a bigger one for school and work. In several countries, schools once punished them for speaking their own. A language can go in a few generations.
@all why-so-many png own
Papua New Guinea has several hundred languages, more than any other country.
? Which facts about it help explain that?
= Steep mountains and thick forest between valleys
= Food that grows all year, so even a small group can feed itself
- A single strong kingdom ruled it for centuries ~ One ruler would push toward one language.
- It has more people than any other country ~ India and China each have more than a hundred times as many.
> Small groups that can get by on their own have less need to share one language. Roads, schools and television pull the other way.
@order drift own family
? One language becomes two. Put the steps in order.
+ A group of speakers splits, and one half moves over the mountains
+ Each half changes its words a little, in its own way
+ The two can still talk, but tease each other’s accents
+ After many centuries, neither can follow the other
> That’s how Latin became Spanish, French, Italian and others. Nobody decided it.`,
  }),
  skill({
    id: 'geo.religion', title: 'Religions on the map', facts: 'faiths kinds lunar hebrew carried indenture own',
    idea: 'Geographers don’t ask which faith is right. They ask where its people live, how it got there, and what it does to a place: its buildings, its food, its week. Some religions invite everyone to join, and have spread over the world. Others are tied to a people or a land, and travel mostly when families do. The map is full of surprises. Far more Muslims live in Asia and the Pacific than in the Middle East and North Africa.',
    hint: 'Where do people live, how did it get there, and what does it change on the ground?',
    example: `| In 2020 | Where most of them lived
| Christians | Spread out: the biggest share, 31%, in Africa south of the Sahara
| Muslims | 59% in Asia and the Pacific
| Hindus | 99% in Asia and the Pacific
| Buddhists | 98% in Asia and the Pacific
| Jews | 46% in the Middle East and North Africa, 41% in North America
> Here “Asia and the Pacific” runs from Turkey and Iran to New Zealand. Most Arab countries, and Israel, are counted in the Middle East and North Africa.
> Another 1.9 billion people said they had no religion.`,
    make: {
      number: [
        sum('earlier', 0, 'days', (r) => ({ n: r.int(2, 14) }), ({ n }) => n * 11, ({ n }, v) => ({
          scene: { text: ['The Islamic year is 12 moons, about 354 days. The sun’s year is about 365.'] }, ask: `How many days earlier by the sun’s calendar does Ramadan begin after ${n} years?`,
          slips: [[11, 'That’s for one year. It adds up.'], [n * 354, 'That’s how many days go by. Take the difference between the two years.']],
          why: `365 − 354 = 11 days a year, and 11 × ${n} = ${v}. So over a life, Ramadan comes in every season.` })),
        sum('moons', 1, 'years', (r) => ({ y: r.int(12, 70) }), ({ y }) => y * 365 / 354, ({ y }, v) => ({
          scene: { text: [`Someone has lived ${y} years by the sun’s calendar of 365 days. The Islamic year has about 354 days.`] }, ask: 'How old is that in Islamic years?',
          slips: [[y * 354 / 365, 'Shorter years mean that more of them fit, not fewer.'], [y + 11, 'It’s 11 days a year, not 11 years.']],
          why: `${y} × 365 = ${num(y * 365)} days, and ÷ 354 that’s ${v}. Shorter years, so more of them.` })),
      ],
    },
    items: `
@all seasons hebrew lunar
Months in the Hebrew calendar follow the moon, but Passover always comes in the northern spring. Months in the Islamic calendar follow the moon too, and Ramadan moves through the year.
? What makes the difference?
= The Hebrew calendar adds a whole month in some years
= The Islamic calendar never adds a month
- Hebrew months are longer ~ Both have months of 29 or 30 days, like the moon’s.
- One of the two was counted wrongly ~ Both do just what they’re made to do.
> Seven extra months in every 19 years keep the Hebrew one with the seasons. An Islamic year is always 12 moons, by design.
@predict carried carried
In the 1200s to 1500s, Islam spread through the islands of today’s Indonesia, thousands of miles from Arabia.
? How did it first get there?
= With merchants on the sea trade
- With an army from Arabia ~ No such army came. The ships came for spices.
- In printed books from Arabia ~ Printed books weren’t there yet. People learned it from other people.
< Traders and traveling teachers settled in the ports, local rulers took up the faith, and it spread from there over generations.
> Look at the map: the faith followed the shipping lanes. Buddhism had gone to China much the same way, with merchants and monks on the Silk Road.
@wrong map-lines faiths
? Someone reads the map of religions in 2020. Which line is wrong?
= Most Muslims live in the Middle East and North Africa.
- Nearly all Hindus live in Asia. ~ Right. About 99% do.
- Christians are found in large numbers on several continents. ~ Right. No one region has even a third.
- About a quarter of people have no religion. ~ Right. About 24% said so.
> About 59% of Muslims live in Asia and the Pacific, in countries like Indonesia, Pakistan, India and Bangladesh. Where a faith began and where most of its people live can be far apart.
@all two-kinds kinds
Geographers call some religions universalizing: they’re open to anyone, and seek people to join. Others they call ethnic: tied to a people or a place.
? Which of these would you expect of the ethnic kind?
= A large share of its people still live near where it began
= Far away, it’s found mostly where families have moved
- It sends teachers abroad to win new members ~ That’s what the other kind does.
- It’s newer than the others ~ Some of the oldest living faiths are of this kind.
> These are words for how a faith spreads, not for how good it is. And they’re rough: people join and leave every faith.
@all traces own
You’re in a town you’ve never seen. What could tell you which religions have shaped it?
? Pick the ones that would.
= The day of the week when most shops are shut
= Names of streets and villages
= What the butcher sells, and doesn’t
- How high it is above the sea ~ The land was there before anyone.
> Geographers read a place by signs like these. Many are still there long after people’s beliefs have changed.
@predict plantations indenture own
Hindus are a large part of the people of Mauritius, Fiji and Trinidad, islands in three different oceans, far from India.
? How did that come about?
= Workers were brought from India to farm sugar
- Teachers sailed out to win new members there ~ Hinduism has mostly spread with families, not by seeking converts.
- All three were once part of India ~ They’re thousands of miles from it, and from each other.
< In the 1800s and early 1900s, British ships took more than a million Indians abroad on work contracts, often under hard terms. Many stayed.
> When a faith turns up far away in a few places, ask who moved there, and whether they had much choice.
@sure shared own
? One city can be holy to more than one religion.
= true
> Jerusalem is holy to Jews, Christians and Muslims. When faiths grow from shared roots, they often share places.`,
  }),
  skill({
    id: 'geo.borders', title: 'Countries, nations and lines', facts: 'state sami parallel africa-lines river sea landlocked own',
    idea: 'A state is a place with people, borders and a government that answers to no other. A nation is a people who feel they belong together. The two often don’t line up. The Sámi live across the north of four countries. Some borders follow rivers or mountains, and some are straight lines drawn on a map by people who had never been there. A border is a choice someone made, and you can usually find out who, and when.',
    hint: 'Who drew this line, when, and who was living there?',
    example: `| Border | Drawn by
| Canada and the U.S., in the west | a line of latitude, 49° north
| Texas and Mexico | a river, which moved
| Much of the Sahara | rulers on a map, in Europe
> Straight lines are often in places where few people lived, or where nobody asked the ones who did.
> Rivers look like natural borders. They’re also where people on both banks trade, farm and marry.`,
    make: {
      number: [
        sum('sea-mine', 0, 'nautical miles', (r) => ({ d: r.bool(0.7) ? r.int(6, 39) * 10 : r.int(41, 70) * 10 }), ({ d }) => Math.min(200, d / 2), ({ d }, v) => ({
          scene: { text: [`Two countries face each other across ${d} nautical miles of open sea. Each may claim the fish and oil out to 200 nautical miles, and where the claims overlap, they split it down the middle.`] }, ask: 'How many nautical miles out does each one’s zone reach?',
          slips: [[200, 'That would reach past the middle, into what the other can claim.'], [d < 400 ? d - 200 : 0, 'That gives one of them the full 200 and the other what’s left.'], [d / 2, 'That’s past 200, and no claim goes farther than that.']],
          why: d < 400 ? `Two times 200 is more than ${d}, so they meet in the middle: ${d} ÷ 2 = ${v}.` : `The middle is ${d / 2} out, but a zone stops at ${v}. The ${d - 400} in between belong to nobody’s zone.` })),
      ],
    },
    items: `
@all africa africa-lines
Most of Africa’s borders were drawn by European governments between about 1885 and 1910.
? Which of these are true of them?
= Most follow rivers or lakes for some of the way
= Some split a people, such as the Somalis
- They were all settled at one meeting in Berlin ~ That meeting drew few of them. Most were settled over the next 25 years.
- African rulers had no part in any of it ~ Many borders followed the edges of older African states, and some came from treaties with their rulers, some of them signed only under pressure.
> “A few men with a ruler in Berlin” is a good story, and half true. The power was in Europe. The lines have a longer history.
@predict river river
In 1848 the Rio Grande became the border between Texas and Mexico. In the 1860s, floods moved the river south.
? What happened to the land that was now on the other bank?
= The two countries argued over it for a hundred years
- It went to the U.S. at once, and nobody minded ~ A Mexican family’s land was on the wrong side of the river, and Mexico objected.
- The river was put back within a year ~ It stayed where the floods had left it for about a century.
< In 1963 they signed a treaty that settled it, and dug the river a new channel along the line they’d agreed on.
> A river is a border that can get up and walk. That’s one reason so many borders are now fixed by coordinates.
@wrong words state own
? Which line mixes something up?
- Japan is a state in the geographer’s sense. ~ Right. It has land, people and its own government.
- Texas is a state in the American sense only. ~ Right. It can’t make treaties with other countries.
= A nation needs its own government to be a nation.
- One state can hold several nations. ~ Right. Many do.
> A nation is people who feel they’re one people. Some have a state, some share one, and some are spread over several.
@sure locked landlocked
? For poor countries, having no coast makes trade cost more, even when the neighbors are friendly.
= true
> By the UN’s count, costs run about 30% higher for them than for countries with a coast. Every load has to cross someone else’s roads and border posts before it sees a ship.
@all islands sea own
A country owns one tiny island, far out in the ocean, where a few people live.
? Why might it care so much?
= The island can bring rights to the fish around it
= It can bring rights to oil and gas under the sea
- Ships would have to stop there and ask to sail past ~ Beyond 12 nautical miles anyone may sail through, and even nearer they may pass peacefully.
- It makes the country’s population much larger ~ A few people hardly count.
> A circle of 200 nautical miles around one island is more than 400,000 square kilometers of sea, about the size of California.
@order line-made own parallel
? Put the life of the straight border between Canada and the U.S. in order.
+ Diplomats agree on a line of latitude, on paper
+ Surveyors walk it, and find where 49° north is on the ground
+ Markers are set up, and a strip is cleared through the forest
+ Towns grow up on each side, and people need a passport to visit
> The line came first and the ground second. Indigenous peoples had lived on both sides long before, and it cut through their lands.`,
  }),
  skill({
    id: 'geo.districts', title: 'Drawing the districts', facts: 'gerry packs house own',
    idea: 'When voters pick one winner in each district, it matters who draws the lines. Take the same voters in the same houses, cut the town up another way, and a different party can win. There are two tricks. Pack the other side into one district, where it wins by far more than it needs. Or crack it into slivers that lose everywhere. It’s called gerrymandering, after a governor named Gerry and a district shaped like a salamander, in 1812.',
    hint: 'Count who wins in each district, not in the whole town.',
    example: `\` P P Q
\` P Q Q
\` Q P Q
> Nine voters: 4 for P and 5 for Q. Now cut the town into three districts of three.
> If each row is a district, P wins only the top one. Q wins the other two.
> If each column is a district, P wins the left one and the middle one. Same voters, and now P is ahead.`,
    make: {
      number: [
        ['rows-win', (r) => {
          const g = town(r, r.int(9, 16)), byRow = r.bool(), w = byRow ? across(g) : down(g), votes = g.flat().filter((x) => x === 'P').length, other = byRow ? down(g) : across(g)
          const slips: [number, string][] = [[5 - w, 'That’s how many Q wins.'], [other, `That’s if each ${byRow ? 'column' : 'row'} were a district.`]]
          return { scene: { text: ['25 voters in a town, each for party P or party Q:'], code: g.map((x) => x.join(' ')) }, ask: `Each ${byRow ? 'row' : 'column'} is a district, and the most votes win it. How many districts does P win? Give a whole number.`, num: { value: w, unit: 'districts', places: 0 }, slips: slips.filter(([x], i) => x !== w && slips.findIndex(([y]) => y === x) === i), why: `P has ${(byRow ? g : g[0].map((_, x) => g.map((row) => row[x]))).map(tally).join(', ')} votes in the five, and needs 3 to win one. So it wins ${w}, with ${votes} of the 25 votes.`, look: 'Count the Ps in each district. Three or more wins it.' }
        }],
        sum('fewest', 0, 'votes', (r) => ({ d: r.pick([3, 5, 7, 9]), m: r.pick([5, 7, 9, 11, 15, 21]) }), ({ d, m }) => (d + 1) / 2 * ((m + 1) / 2), ({ d, m }, v) => ({
          scene: { text: [`A town has ${d} districts with ${m} voters in each. Everyone votes, for one of two parties. The party that wins the most districts runs the town.`] }, ask: 'What’s the fewest votes a party could have in all, and still run it?',
          slips: [[Math.floor(d * m / 2) + 1, 'That’s more than half of all votes. It needs only more than half of the districts.'], [d * ((m + 1) / 2), 'That wins every district. It needs only more than half of them.'], [(d + 1) / 2 * m, 'It doesn’t need every vote in the ones it wins.']],
          why: `It needs ${(d + 1) / 2} districts, with ${(m + 1) / 2} votes in each: ${v} of ${d * m}, or about ${Math.round(100 * (d + 1) * (m + 1) / 4 / (d * m))}%.`, look: 'How many districts must it win? How many votes does each one take?' })),
      ],
      predict: [['which-cut', (r) => {
        let g = town(r, r.int(10, 15)); const want = r.int(0, 2)
        for (let i = 0; i < 400 && Math.sign(across(g) - down(g)) !== want - 1; i++) g = town(r, r.int(10, 15))
        const a = across(g), b = down(g), won = (n: number) => `${n || 'no'} district${n === 1 ? '' : 's'}`, only = (n: number) => (n ? `only ${won(n)}` : won(n))
        return { scene: { text: ['25 voters, each for party P or party Q:'], code: g.map((x) => x.join(' ')) }, ask: 'Which way of cutting the town into five districts wins more of them for P?', options: [a > b ? good('Each row is a district') : opt('Each row is a district', `By rows, P wins ${only(a)}${a === b ? ', the same as by columns' : ''}.`), a < b ? good('Each column is a district') : opt('Each column is a district', `By columns, P wins ${only(b)}${a === b ? ', the same as by rows' : ''}.`), a === b ? good('Both give P the same number') : opt('Both give P the same number', 'Count each way. Three votes win a district.')], then: `By rows P wins ${won(a)}, and by columns ${b || 'none'}.`, why: `Nobody moved and nobody changed their vote. ${a === b ? 'This time the cut makes no difference. With other lines it could.' : 'Only the lines changed.'}` }
      }]],
    },
    items: `
@all tricks packs
Party Q draws the map. Party P has 45% of the voters.
? Which of these would hurt P?
= Put most P voters into a single district
= Spread P voters thinly, so they’re under half everywhere
- Give P just over half in as many districts as it can fill ~ That’s the best map P could wish for.
- Give every district the same number of people ~ That’s the rule anyway, and it doesn’t stop either trick.
> Crowding them into one is packing. Spreading them thin is cracking. A map can do both.
@sure ugly packs
? A district with a neat, square shape can’t be gerrymandered.
= false
> Tidy squares can pack and crack too. And a strange shape can be fair, if it follows a river or a city’s edge.
@sure share-seats packs own
? If a party gets 52% of a state’s votes, it gets close to 52% of the districts.
= false
> It might get nearly all of them, or fewer than half. It depends on where its voters live and where the lines go. Counting votes and counting districts are two different things.
@wrong house house
? How does the U.S. House of Representatives work? Which line is wrong?
- It has 435 districts. ~ Right. The number has been the same for a long time.
- States get seats by how many people they have. ~ Right. The census counts them.
= Each state has the same number of districts.
- Districts in one state should have about the same number of people. ~ Right, so that one vote weighs about as much as another.
> It’s the Senate that gives each state the same: two. House seats are shared out again after each census, every ten years.
@all fairer packs own
? Which steps make it harder for a party to draw itself a win?
= Have people who aren’t running for office draw the lines
= Compare the map with thousands that a computer draws at random
- Let the party that won last time draw them ~ That’s the usual way to get a map that suits it.
- Draw them in secret, so nobody argues ~ Nobody can catch a trick they don’t see.
> If one map wins more for a party than nearly all of the random ones, that’s a strong sign it wasn’t chance.`,
  }),
] }
