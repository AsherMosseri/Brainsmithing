// Printing, the ocean crossings and what crossed with them, and science with
// new tools.

import { good, num, opt, skill, type Option, type Unit } from '../../plain/kit.ts'
import { whole } from '../help.ts'

/** Foods by the side of the Atlantic they came from, as they stood in 1491. */
const OLD = ['Wheat bread', 'Beef', 'Olives', 'Rice', 'Cheese', 'Pork', 'Barley', 'Oranges'] as const
const NEW = ['Potatoes', 'Tomatoes', 'Corn', 'Chili peppers', 'Peanuts', 'Chocolate', 'Pineapples', 'Pumpkins', 'Avocados'] as const
/** The ones that were surely eaten in Mexico by then. */
const MEXICO = ['Tomatoes', 'Corn', 'Chili peppers', 'Chocolate', 'Pumpkins', 'Avocados'] as const
const IS_NEW: Record<string, string> = {
  Potatoes: 'Potatoes were first grown in the Andes, in South America.', Tomatoes: 'Tomatoes came from the Americas. Italy did without until later.', Corn: 'Corn was first grown in Mexico.',
  'Chili peppers': 'Chilies are from the Americas. India got them from there, later.', Peanuts: 'Peanuts are from South America.', Chocolate: 'It’s made from cacao, which grew in the Americas.', Pineapples: 'Pineapples are from South America.', Pumpkins: 'Pumpkins and squash were first grown in the Americas.', Avocados: 'Avocados are from Mexico and the lands near it.',
}
const IS_OLD: Record<string, string> = {
  'Wheat bread': 'Wheat came over with the Spanish.', Beef: 'There were no cattle in the Americas until ships brought them.', Olives: 'Olives grew around the Mediterranean.', Rice: 'Asian rice came across later.',
  Cheese: 'There were no cows, sheep or goats there to milk.', Pork: 'Pigs came on Spanish ships.', Barley: 'Barley was first farmed in the Near East.', Oranges: 'Oranges started out in Asia.',
}

export const CROSSING: Unit = { title: 'Books, ships and tools', skills: [
  skill({
    id: 'hist.printing', title: 'When copies got cheap', facts: 'gutenberg jikji luther letter hands own',
    idea: 'Copy a book by hand, and the hundredth copy costs as much as the first. With a press, setting the type is the big job. After that, each copy costs little more than its paper. Metal type you can move was used in Korea first: a book from 1377 survives. Gutenberg printed a Bible in Germany around 1455. Once copies are cheap, an idea can get away from anyone who wants to stop it, whether it’s true or not.',
    hint: 'Split the cost: once for setting the page, and a little for every copy.',
    example: `| | 1 copy | 100 copies
| By hand | 10 coins | 1,000 coins
| By press | 201 coins | 300 coins
> By hand: 10 a copy, always.
> By press: 200 to set the type, and 1 for each copy.
> For one copy, call a scribe. For a hundred, print.`,
    make: {
      number: [
        whole('each', 'coins', (r) => {
          const n = r.pick([50, 100, 200, 250, 500]), share = r.int(1, 8), paper = r.int(1, 5), set = n * share
          return { scene: { rows: [['Setting type', `${num(set)} coins, once`], ['Paper and ink', `${paper} ${paper === 1 ? 'coin' : 'coins'} a copy`], ['Copies', num(n)]] }, ask: 'What does each copy cost to make?', value: share + paper, slips: [[paper, 'That leaves out the type. Share its cost over the copies.'], [set + paper, 'The type is set once, not for every copy.'], [share, 'That’s each copy’s share of the type. It needs paper too.']], why: `${num(set)} ÷ ${num(n)} = ${share} for the type, and ${paper} for paper: ${share + paper}. Print twice as many, and the ${share} is cut in half.` }
        }),
      ],
      predict: [
        ['cheaper', (r) => {
          const hand = r.int(6, 15), paper = r.int(1, 3), even = r.int(20, 90), set = (hand - paper) * even, n = r.bool() ? r.int(2, even - 5) : even + r.int(5, 150), press = set + paper * n, byHand = hand * n, print = press < byHand
          const say = (t: string, right: boolean) => (right ? good(t) : opt(t, `Work out both for ${n} copies.`))
          return { scene: { rows: [['By hand', `${hand} coins a copy`], ['By press', `${num(set)} coins to set the type, then ${paper} a copy`], ['Copies wanted', String(n)]] }, ask: 'Which costs less in all?', options: [say('By hand', !print), say('By press', print)], then: `By hand it’s ${num(byHand)} coins. By press it’s ${num(press)}.`, why: print ? 'The cost of the type is spread thin over that many.' : 'Setting type for so few copies is a lot of work thrown away. That’s one reason scribes didn’t vanish at once.' }
        }],
      ],
    },
    items: `
@predict luther luther
In 1517 Martin Luther writes 95 points against the selling of indulgences, a kind of pardon from the Church. They’re in Latin, for scholars to argue about. Printers get hold of them.
? What happens next?
= They’re reprinted in other cities within weeks
- They stay in one town, among a few scholars ~ That might well have happened a hundred years sooner.
- The Church buys up every copy ~ With presses in so many cities, there’s no “every copy”.
< By the end of 1517 they were out in Nuremberg and Basel too. In 1518 Luther wrote a short sermon on the same subject in German, and that was printed about twenty times in three years.
> The writer meant to start a debate among a few. The presses made it everyone’s.
@all easier own
? What gets easier when books are cheap?
= Checking one scholar’s numbers against another’s
= Learning at home, with no teacher
- Making an idea disappear ~ That gets harder. Someone always has a copy.
= Spreading a story that isn’t true
> A press doesn’t care what it prints.
@wrong first jikji gutenberg
? Which line about early printing is wrong?
- In Korea people printed with metal type before Gutenberg did. ~ Yes. A Korean book from 1377 is still around.
= Gutenberg’s Bible was the first book ever printed.
- About 180 copies of Gutenberg’s Bible were made. ~ That’s what the Library of Congress says.
- China printed whole pages from carved wood long before. ~ Yes. One such book is from 868.
> It was the first big one in western Europe with movable metal type. That’s plenty.
@choose news letter
A letter from Columbus was printed in Barcelona in April 1493. About a month later, printers in Rome had it out in Latin.
? What does that show?
= News could cross borders in weeks
- Most people in Rome could read Latin ~ Those who could then told the others.
- Columbus owned a printing house ~ Others printed it, since it was sure to sell.
- Nobody copied by hand by then ~ Many still did, for years.
> The print run was the fast part. The slowest thing left was the horse.
@order shop gutenberg own
? Put a day in an early print shop in order.
+ Set the page’s letters in a frame, one by one
+ Roll ink over the letters
+ Lay a sheet on them and pull the press
+ Pull the same page again for every copy
+ Take the letters apart for the next page
> Taking it apart is the clever bit. The same few thousand letters can make any book.
@sure stopped hands
? Within a few years of Gutenberg’s Bible, copying books by hand had stopped.
= false
> It took more than a hundred years to fade. For a single copy, a pen is still quicker than a press.`,
  }),
  skill({
    id: 'hist.oceans', title: 'What crossed the oceans', facts: 'columbus exchange zheng letter slavetrade own',
    idea: 'In 1492 Columbus sailed west for Asia, sure that the Earth was much smaller than it is, and came to lands Europe had no map of. Then the two sides began to swap. Potatoes and corn went one way and fed millions. Wheat, horses and sugar went the other. So did smallpox. New diseases, war and forced work killed most of the people of the Americas. And over 12 million enslaved Africans were shipped across, to grow sugar and more.',
    hint: 'For each thing, ask which side of the ocean it started on.',
    example: `| Went east | Potatoes, corn, tomatoes, chilies, cacao
| Went west | Wheat, rice, sugar, horses, cattle, smallpox
| By force | About 12.5 million Africans, 1525 to 1866
> About 10.7 million lived through the crossing. Some 388,000 of them were landed in North America. Most were taken to Brazil and the Caribbean.
> So a tomato sauce in Italy and a sugar field in Brazil are parts of one story.`,
    make: {
      all: [
        ['before', (r) => {
          const spain = r.bool(), right = r.int(1, 3), here = r.shuffle<string>(spain ? OLD : MEXICO).slice(0, right), far = r.shuffle<string>(spain ? NEW : OLD).slice(0, 5 - right)
          const options: Option[] = [...here.map((x) => good(x)), ...far.map((x) => opt(x, (spain ? IS_NEW : IS_OLD)[x]))]
          return { scene: { text: ['It’s 1491, a year before the ships.'] }, ask: `Which of these could a cook in ${spain ? 'Spain' : 'Mexico'} have heard of?`, options: r.shuffle(options), why: spain ? 'What’s from the Americas hadn’t crossed yet. Much of what we think of as old European cooking is newer than Columbus.' : 'What’s from Europe, Asia or Africa hadn’t crossed yet. Mexico had its own long list.' }
        }],
      ],
    },
    items: `
@sure flat columbus
? People told Columbus not to go because they thought the Earth was flat.
= false
> Educated people had known for well over a thousand years that it’s round. They argued about how big it is, and Columbus was the one who had that wrong.
@predict fleets zheng
From 1405, a Chinese admiral, born to a Muslim family, leads huge fleets as far as East Africa. The first has 255 ships. Columbus would have three.
? What does China do with this lead?
= It stops the voyages in 1433
- It settles the coast of Africa ~ The fleets traded and showed China’s power. Then they went home.
- It goes on around Africa to Europe ~ It could well have. It didn’t.
< After seven voyages the court ended them, and the fleet was mostly broken up.
> People at court turned against it. Being able to do a thing and wanting to go on with it are two different matters.
@wrong disease exchange
? Why did new diseases do so much harm in the Americas? Which reason is wrong?
- Nobody there had met smallpox before. ~ Right. So nobody was immune to it.
- War and forced work came at the same time. ~ Yes. Hungry, worn-out people die of things others get over.
= The people there were weaker by nature.
- Several new diseases arrived together. ~ Yes: smallpox, measles, flu and more.
> Any people meeting them all for the first time would have been hit as hard. Europe had had centuries to get used to them.
@all depend exchange
? Which of these had to wait for the ocean crossings?
= Tomato sauce in Italy
- Rice in China ~ Rice was grown there thousands of years before.
= Buffalo hunts on horseback in North America
- Olive oil in Greece ~ Olives had long grown there.
= Potatoes in Ireland
> Horses came with the Spanish. Within a couple of centuries, whole ways of life were built on them.
@order linked zheng letter exchange
? Put these in order.
+ China’s great fleets cross the Indian Ocean
+ Three Spanish ships reach the Caribbean
+ Ships carry wheat, horses and sugar cane west
+ Europe’s population grows, partly on potatoes
> Finding the way took one crossing. The changes came from the thousands that followed.
@choose sugar slavetrade
? Why does the story of sugar belong in the story of slavery?
= Planters bought people to grow it
- Sugar was first found in the Americas ~ It came from the other side of the ocean.
- Enslaved people were paid in sugar ~ They weren’t paid.
- Slavery began with sugar ~ Slavery is far older. Sugar made this trade enormous.
> People in Europe wanted it cheap. Somebody else paid the rest of the price.`,
  }),
  skill({
    id: 'hist.tools', title: 'New tools, new facts', facts: 'jupiter lens royal clock own',
    idea: 'A new tool shows people what nobody could see before, and old arguments change. In January 1610 Galileo pointed a homemade telescope at Jupiter, and found moons going around it. So not everything goes around the Earth. A cloth seller named Leeuwenhoek ground tiny lenses, and saw living things in scrapings from teeth. But one person’s word isn’t enough. The Royal Society chose the motto “take nobody’s word for it”. Show how you did it, so others can try.',
    hint: 'Ask what the tool lets you see, and how someone else could see it too.',
    example: `| January 7 | Three small lights beside Jupiter
| Nights after | They’ve moved, and they’re still beside it
| Soon | A fourth one turns up
| January 15 | They must be moons
> One look proves nothing. A star would have been left behind as Jupiter moved.
> The telescope gave the picture. Looking again gave the answer.`,
    make: {
      number: [
        whole('clock-off', 'minutes', (r) => {
          const s = r.pick([2, 3, 4, 5, 6, 10, 12, 15]), mins = r.int(Math.ceil(s / 2), 2 * s), days = mins * 60 / s
          return { scene: { text: [`A ship’s clock loses ${s} seconds a day. The ship has been at sea for ${days} days.`] }, ask: 'How many minutes behind is the clock now?', value: mins, slips: [[s * days, 'That’s in seconds. There are 60 in a minute.'], [s, 'That’s one day’s worth, in seconds.']], why: `${s} × ${days} = ${num(s * days)} seconds, and that’s ${mins} ${mins === 1 ? 'minute' : 'minutes'}. A clock that seems fine on land can lose you an island.` }
        }),
        whole('far-off', 'km', (r) => {
          const m = r.int(1, 15) * 4
          return { scene: { text: ['The Earth turns 1 degree every 4 minutes. Near the equator, 1 degree is about 111 km.'] }, ask: `A ship’s clock is ${m} minutes wrong. About how many km off could the navigator’s place on the map be?`, value: m / 4 * 111, slips: [[m * 111, 'It’s 4 minutes for each degree, not 1.'], [m / 4, 'That’s in degrees. Each is about 111 km.'], [m * 4 * 111, 'Divide the minutes by 4, since each degree takes 4.']], why: `${m} ÷ 4 = ${m / 4} ${m / 4 === 1 ? 'degree' : 'degrees'}, and ${m / 4} × 111 = ${num(m / 4 * 111)} km. So a better clock was a better map.` }
        }),
      ],
    },
    items: `
@predict jupiter jupiter
It’s 1610. Night after night, small lights near Jupiter change places. They never get left behind.
? What are they?
= Moons of Jupiter
- Stars, far behind it ~ Jupiter moves past the stars. They’d drop back after a night or two.
- Scratches on the lens ~ Turn the telescope a little, and scratches turn with it.
< Galileo worked it out within about a week, and had it in print by March.
> Here was something that plainly didn’t circle the Earth. It didn’t prove that the Earth moves, but it broke the old rule.
@all sea-clock clock own
To find how far east or west they were, sailors could compare local noon with the time back home.
? Why was that so hard before the 1760s?
= Clocks with a pendulum go wrong on a rolling ship
= Small errors add up over weeks at sea
- Nobody knew that the Earth turns ~ They did by then. What they lacked was a clock.
- You can’t find noon at sea ~ You can. It’s when the sun stands highest.
> John Harrison, a carpenter who became a clockmaker, worked on it for decades. The one that did it looks like a big pocket watch.
@choose outside lens clock
Leeuwenhoek sold cloth. Harrison trained as a carpenter. One found a world of tiny living things, the other a clock for ships.
? What’s fair to say?
= Skilled hands can open up a science
- Science takes no training or practice ~ Each of them practiced for years. They just weren’t taught in a university.
- The experts of the time were fools ~ It was experts who put their work to the test.
- Selling cloth is good training for science ~ Plenty of people sold cloth. Only one saw bacteria.
> Both sent their work to people who could test it. That’s how a hobby turns into knowledge.
@wrong motto royal
“Take nobody’s word for it.”
? Which use of the motto goes wrong?
- Ask how it was measured. ~ Yes. That’s the first thing to ask.
- See if others got the same result. ~ Yes. That’s what the printed reports were for.
- Try it yourself, if you can. ~ That’s the spirit of it.
= Believe nothing that you haven’t seen with your own eyes.
> Nobody can check everything. The motto asks that someone could, and that some have.
@sure one-look jupiter
? One good look through the telescope was enough to show that Jupiter has moons.
= false
> On the first night they looked like stars. It took a week of looking again to see that they went along with Jupiter.
@order claim royal own
? Put these in order, from something odd to something known.
+ Someone sees a thing that shouldn’t be there
+ They look again, on other nights
+ They print what they saw and how they did it
+ People elsewhere try it, and see it too
> Leave out the third step, and nobody can do the fourth.`,
  }),
] }
