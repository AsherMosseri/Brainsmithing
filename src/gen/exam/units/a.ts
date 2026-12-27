// What the question asks for: the verb in front, and how much each one wants.

import { good, opt, skill, type Option, type Unit } from '../../plain/kit.ts'
import { four, TOWNS, until } from '../help.ts'
import type { Rng } from '../../../engine/rng.ts'

/** One subject asked about in four ways, each with an answer that fits it and no other. */
const TOPICS = [
  { ask: ['Identify the crop.', 'Describe the field.', 'Explain why the field is flooded.', 'Compare rice with wheat.'], say: ['Rice.', 'The field is flat, ankle-deep in water, with low walls of earth around it.', 'The water is kept there because it drowns the weeds.', 'Rice is mostly grown in standing water, while wheat is grown in dry soil.'] },
  { ask: ['Identify the animal.', 'Describe the nest.', 'Explain why the nest is so high.', 'Compare this nest with a robin’s.'], say: ['An eagle.', 'The nest is a pile of sticks as wide as a bed, near the top of a pine.', 'The nest is up there because few hunters can climb that far.', 'This nest is as wide as a bed, while a robin’s fits in a hand.'] },
  { ask: ['Identify the street.', 'Describe the street.', 'Explain why the shops there closed.', 'Compare it with Bridge Street.'], say: ['Mill Street.', 'The street has nine shops in a row, five with boards on the windows.', 'The shops closed because the new road takes drivers around the town.', 'Five of its nine shops are shut, while on Bridge Street all of them are open.'] },
  { ask: ['Identify the season.', 'Describe the river then.', 'Explain why the river rises then.', 'Compare the river then with the river in fall.'], say: ['Spring.', 'The river is brown and fast, and it covers the lower path.', 'The river rises because the snow in the hills is melting.', 'In spring it covers the lower path, while in fall you can wade across.'] },
  { ask: ['Identify the group.', 'Describe their march.', 'Explain why they marched.', 'Compare this march with last year’s.'], say: ['The dock workers.', 'About 300 people walked from the harbor to the town hall, in the rain.', 'They marched because their pay had been cut in March.', 'About 300 people came, while last year there were 40.'] },
  { ask: ['Identify the metal.', 'Describe the metal.', 'Explain why roofers like it.', 'Compare it with tin.'], say: ['Copper.', 'The metal is orange-brown and shiny, and it bends without breaking.', 'Roofers like it because it lasts for a century without paint.', 'Copper lasts for a century, while a tin roof has to be painted every few years.'] },
] as const
const NAMES = ['Identify', 'Describe', 'Explain', 'Compare'] as const
const WHY_NOT = ['That wants a name. This says more than a name, and never gives one.', 'That wants what it’s like. This answer does another job.', 'That wants a reason, and there’s no reason in this answer.', 'That wants two things side by side. There’s only one here.'] as const

/** A word, what it means, and three things people write in place of that. */
const WORDS = [
  ['drought', 'A long time with much less rain than usual', 'Something that kills a farmer’s crops', 'What the west of the country had that year', 'When a place is having a drought'],
  ['tariff', 'A tax on goods brought in from abroad', 'A thing that makes imports cost more', 'What the country did to foreign steel', 'When a country puts tariffs on goods'],
  ['census', 'An official count of everyone in a place', 'Something governments plan schools with', 'What the United States does every ten years', 'When the census people come around'],
  ['peninsula', 'Land with water on most of its sides', 'A good place to build a harbor', 'Something like Florida or Italy', 'A piece of land that’s a peninsula'],
  ['monopoly', 'A market with only one seller', 'A reason why prices may go up', 'What the only railroad in a town has', 'When a company monopolizes something'],
  ['habitat', 'The place where a plant or animal naturally lives', 'Something that people should protect', 'What a pond is for a frog', 'An animal that’s in its habitat'],
  ['boycott', 'Refusing to buy or use something, as a protest', 'A way to make a company lose money', 'What riders in Montgomery did in 1955', 'When people are boycotting'],
  ['refugee', 'Someone who has fled their country to escape danger', 'Someone who may need a place to live', 'What many people became in the war', 'A person who has refugee status'],
] as const

/** Two made-up towns, and lines that do or don't set them side by side. Two or three do. */
function sideBySide(r: Rng): { rows: string[][]; options: Option[] } {
  const [a, b] = r.shuffle(TOWNS), [p, q] = until(r, (x) => { const v = [x.int(12, 90), x.int(12, 90)]; return Math.abs(v[0] - v[1]) >= 5 ? v : null }), [w, z] = until(r, (x) => { const v = [x.int(10, 60), x.int(10, 60)]; return Math.abs(v[0] - v[1]) >= 5 ? v : null }), [s, t] = until(r, (x) => { const v = [x.int(3, 9), x.int(3, 9)]; return v[0] !== v[1] ? v : null })
  const more = (x: string, y: string, m: number, n: number) => (m > n ? [x, y] : [y, x]), [hi, lo] = more(a, b, p, q), [wet, dry] = more(a, b, w, z), [many, few] = more(a, b, s, t)
  const yes = [
    good(`${hi} has more people than ${lo}: ${Math.max(p, q)},000 to ${Math.min(p, q)},000.`), good(`${dry} is drier than ${wet}, with ${Math.min(w, z)} inches of rain to ${Math.max(w, z)}.`), good(`${many} has ${Math.max(s, t)} schools, and ${few} has ${Math.min(s, t)}.`),
  ], no = [
    opt(`${a} has ${p},000 people, and ${b} gets ${z} inches of rain.`, 'Both towns are in it, but it’s people for one and rain for the other. Nothing is set side by side.'),
    opt(`${b} gets ${z} inches of rain in a year.`, 'That’s one town. A comparison needs the other one too.'),
    opt(`${a} has ${p},000 people and gets ${w} inches of rain.`, 'Two facts, and both are about the same town.'),
  ], k = r.int(2, 3)
  return { rows: [['', a, b], ['People', `${p},000`, `${q},000`], ['Rain, inches', String(w), String(z)], ['Schools', String(s), String(t)]], options: [...r.shuffle(yes).slice(0, k), ...r.shuffle(no).slice(0, 5 - k)] }
}

export const ASKS: Unit = { title: 'What the question asks for', skills: [
  skill({
    id: 'src.verbs', title: 'The word that says what to do', facts: 'verbs own',
    idea: 'Find the verb before the topic. “Identify” wants a name. “Define” wants what a word means. “Describe” wants what it’s like. “Explain” wants why or how. “Compare” wants two things side by side. “Evaluate” wants how good, with reasons. Teachers differ a little. If yours says what a verb means, go by that.',
    hint: 'Look only at the verb. Does it want a name, a picture in words, a reason, two sides, or a judgment?',
    example: `One late bus, asked about in five ways:
| Identify | The 7:10
| Describe | It came 20 minutes late, and full
| Explain | It was late because the bridge was shut
| Compare | It was late, and the 7:40 was on time
| Evaluate | Better than walking, but not to be counted on, since it’s late twice a week
> Nobody asked for a reason in the first one, so “The 7:10” is a whole answer.
> The last one takes a side, and says what it rests on.
> The table goes from what wants least to what wants most.
> A few more verbs. “State” wants a name or a fact, and “list” wants a few of them. “Outline” wants the main points. “Account for” wants the reasons. “How far” and “to what extent” want you to judge how much.`,
    make: {
      choose: [['which-asks', (r) => {
        const t = r.pick(TOPICS), at = r.int(0, 3)
        return { scene: { text: [`An answer: “${t.say[at]}”`] }, ask: 'Which question does it answer?', options: four(t.ask[at], t.ask.flatMap((q, i): [string, string][] => (i === at ? [] : [[q, at === 0 && i === 1 ? 'That wants what it’s like. This is only a name.' : WHY_NOT[i]]]))), why: ['It’s a name and nothing else, which is all that “identify” wants.', 'It says what you’d see. It gives no reason and no second thing.', 'It has a “because”. It tells you why, and that’s what “explain” is for.', 'It has two things in it, with “while” between them.'][at] }
      }]],
      word: [['its-verb', (r) => {
        const t = r.pick(TOPICS), at = r.int(0, 3)
        return { scene: { text: [`An answer: “${t.say[at]}”`] }, ask: 'Which verb was in the question: identify, describe, explain or compare?', words: [NAMES[at].toLowerCase()], slips: NAMES.flatMap((n, i): [string, string][] => (i === at ? [] : [[n.toLowerCase(), at === 0 && i === 1 ? 'This is only a name. It doesn’t say what the thing is like.' : WHY_NOT[i]]])), why: ['Only a name: “identify”.', 'What it’s like, with no reason: “describe”.', 'A “because”: “explain”.', 'Two things, side by side: “compare”.'][at] }
      }]],
    },
    items: `
@wrong too-much own
The question: “Identify one reason people leave the village.”
? Which answer does more than it was asked to?
- There’s no work there. ~ That names one reason. It’s all that’s wanted.
= There’s no work, since the mine shut, and mines everywhere are shutting because the coal is running out.
- The school closed. ~ Short, and it’s a reason. That will do.
- Floods. ~ One word is enough to name something.
> “Identify one” is done once you’ve named one. The rest is time you could spend on the next part.
@wrong too-little own
The question: “Explain why the town moved its market.”
? Which answer doesn’t explain?
- The old square flooded every spring, so nobody could set up there. ~ It has a reason, and what the reason led to.
- Trucks couldn’t turn in the narrow streets around the old square. ~ That’s a reason, even with no “because” in it.
- More people live up on the hill now, so buyers are closer. ~ That says why the hill is better.
= The market used to be in the old square, and now it’s on the hill.
> It tells you what changed. You could read it twice and still ask why.
@sure examples verbs
? “Describe” doesn’t ask for a reason.
= true
> It wants what the thing is like. A reason isn’t wrong there, but it isn’t what was asked for.
@sure long own
Every part of a question is worth one point.
? The part that wants the longest answer can earn you the most.
= false
> Length goes with the verb. Here a name and an explanation are worth the same.
@all wants-why own
? Which of these want a reason?
= Explain why the dam hurt the fishing.
= Why did the paper stop printing on Mondays?
= Account for the fall in visitors after 2010.
- State the year the dam was finished. ~ “State” wants the fact alone.
- List three uses of the river. ~ “List” wants names, one after another.
> Not every question about reasons says “explain”. “Why” and “account for” want them too.
@all judge own
? Which of these want you to take a side?
= Evaluate the plan to close the bridge.
= To what extent did the railroad help the town?
- Describe the bridge. ~ That wants what it’s like. Your opinion of it isn’t asked for.
- Outline the plan to close the bridge. ~ “Outline” wants its main points, not whether they’re good.
> “Evaluate”, “how far” and “to what extent” want a judgment, and what it rests on.
@order work verbs own
? Put these in order, from the one that wants least to the one that wants most.
+ Name one river in the region
+ Describe that river in summer
+ Explain why it’s so low in summer
+ Evaluate the plan to dam it
> A name, a picture, a reason, and then a judgment that needs reasons of its own.`,
  }),
  skill({
    id: 'src.short', title: 'When a few words are enough', facts: 'own',
    idea: '“Identify”, “name” and “state” are done once you’ve said the thing. “Define” wants what the word means, in words other than itself. An example isn’t a meaning, and neither is what the thing leads to. Say it once, clearly, and go on to the next part.',
    hint: 'Would someone who had never heard the word know what it means now? Then stop.',
    example: `Define “harvest”.
| When you harvest things | It uses the word to explain the word
| Like picking apples in the fall | One example, and no meaning
| It feeds people all winter | That’s what it’s good for
| Gathering a crop once it’s ripe | Someone new to the word would know it now
> You could add the apples after the meaning. In its place, they don’t say enough.`,
    make: {
      choose: [['means', (r) => {
        const [word, right, leads, like, round] = r.pick(WORDS)
        return { ask: `Which one says what “${word}” means?`, options: four(right, [[leads, 'That’s something about it, or what comes of it. Other things could do that too.'], [like, 'That’s an example. It helps after a meaning, but it isn’t one.'], [round, 'It leans on the word itself. Someone who doesn’t know the word is no further.']]), why: 'It says what kind of thing it is, and what sets it apart from others of that kind.' }
      }]],
    },
    items: `
@wrong island own
? Which of these isn’t a definition of “island”?
= A place that people like to visit in summer
- A piece of land with water around it ~ That’s the meaning, and nothing is missing.
- Land you can’t walk to from elsewhere, because of the water in between ~ It’s longer, but it says the same.
- Land, smaller than a continent, that water goes around ~ It even keeps continents out.
> Plenty of places that aren’t islands are nice in summer. It says nothing of water or land.
@wrong name-one own
The question: “Name one thing the graph shows about sales in June.”
? Which answer won’t do?
- They were the highest of the year. ~ It’s one thing, it’s about June, and a graph can show it.
- They were higher than in May. ~ It names one thing and stops.
= The graph shows some interesting things about June.
- They came to about 400. ~ A number read off the graph is one thing it shows.
> It says that there is something to see, and never says what. Nobody could check it.
@wrong stop own
The question: “State the year the canal opened.” The table says 1825.
? Which answer has the most in it that nobody asked for?
- 1825 ~ That’s the year. Done.
- It opened in 1825. ~ A full sentence, and still only the year.
- The canal opened in 1825, by the table. ~ Saying where it’s from costs three words.
= Canals were important to trade. This one opened in 1825 and it helped many towns grow over the years.
> The year is in there. It took three times as long, and it’s harder to find.
@sure one-word own
The question: “Name the river.”
? “The Nile” is a whole answer.
= true
> The verb wants a name, so a name is all there is to give.
@sure example own
? “Like a tiger or a panda” is a definition of “endangered”.
= false
> It’s two examples. The meaning is something like “at risk of dying out”.
@sure own-words own
? Only the book’s own words can earn the point for a definition.
= false
> What counts is whether it’s right and complete. Your own words also show that you know what it says.
@all enough own
The question: “Identify one cost of moving the factory.”
? Which are enough as they stand?
= Paying for the new building
= Losing five days of work during the move
- It costs a lot ~ That says there’s a cost. It doesn’t name one.
- The new site is nearer to the railroad ~ That’s a gain.
- Moving the factory ~ That’s only the question again.
> A cost has to be a thing someone pays or loses, and you have to say which.
@choose rent own
? Which of these says what “rent” means?
= Money you pay to use something that belongs to someone else
- Something that people hate having to pay again each month ~ That’s how it feels.
- What you pay to someone when you’re renting a thing from them ~ It uses the word to explain the word.
- $900 a month for a two-room apartment near the station ~ That’s one person’s rent, not what the word means.
> It has the paying, the using, and whose it is. Take one of those away and it’s something else.
@order build own
? Here’s a definition of “lighthouse”, built up a piece at a time. Put it in order, from what’s true of most things to what’s true of only this.
+ A building
+ A tall building
+ A tall building with a strong light on top
+ A tall building with a strong light on top, to guide ships
> First say what kind of thing it is. Then add what sets it apart, until only the right thing is left.
@order trim own
The question: “Name the crop.” The answer is cotton.
? Put these in order, from the one that wastes the most to the one that wastes nothing.
+ In this answer I will name the crop, which is an important one, and it’s cotton.
+ The crop that’s shown in the picture is cotton.
+ Cotton.
> Each of them earns the same. Only the time is different.`,
  }),
  skill({
    id: 'src.describe', title: 'Describe it, or explain it', facts: 'own',
    idea: '“Describe” is what. “Explain” is why. A description says what you’d see: how big, what kind, what happened. An explanation joins two things, so that one leads to the other. Here’s a quick test. Read your answer and ask “but why?” If the answer isn’t in it, you’ve described.',
    hint: 'Read it and ask “but why?” Is the answer already in there?',
    example: `The question: explain why the village is on the hill.
| The village is on a hill, with a wall around it | It describes
| It’s on the hill because the valley floods | It explains
| It’s on the hill because it’s high up | It looks like a reason, and it’s only the hill again
> “Because” isn’t enough by itself. What comes after it has to lead to the thing you’re explaining.`,
    make: {
      sure: [['says-why', (r) => { const t = r.pick(TOPICS), at = r.pick([1, 2, 3]); return { scene: { text: [`An answer: “${t.say[at]}”`] }, ask: 'This answer explains something.', truth: at === 2, why: at === 2 ? 'It has a reason, and the reason leads to what it’s about.' : at === 1 ? 'It only describes. Ask “but why?” and there’s nothing in it.' : 'It compares two things. It doesn’t say why either one is so.' } }]],
    },
    items: `
@choose circle own
The question: “Explain why the town grew.”
? Which answer explains it?
= The railroad stopped there, so farmers brought their grain to it
- The town grew because more and more people were in it ~ More people is what growing means. It’s the same thing twice.
- The town went from 200 people to 3,000 in ten years ~ That says how much it grew. It doesn’t say why.
- The town grew quickly, and it had a railroad station and a bank ~ The railroad is there, but nothing joins it to the growth.
> You can follow it: a station, then grain, then people to trade and store it. Each step leads to the next.
@wrong four own
The question: “Describe the change in the forest.”
? Which answer doesn’t describe the change?
- It lost about half of its trees. ~ That says what changed, and by how much.
= The town needed wood for its ships.
- The tall trees went first, and the edges after that. ~ It tells you how the change went.
- It’s now two small woods where there was one big one. ~ Before and after: that’s a change.
> That could be why it changed. It doesn’t say what happened to the forest.
@wrong chain own
The question: “Explain how the drought raised the price of bread.”
? Which line breaks the chain?
- With little rain, the wheat harvest was small. ~ It follows from the drought.
- Mills had to pay more for the wheat there was. ~ Less wheat, and the same number of buyers.
= Bread is the most popular food in the country.
- Bakers raised their prices to cover the flour. ~ It follows from what the mills paid.
> It may be true. But take it out and the chain still holds, and nothing in it comes from the drought.
@sure because own
? If there’s a “because” in it, it explains.
= false
> “It’s cold because the temperature is low” has one. It says the same thing twice.
@sure numbers own
? A description often gets better with a number in it.
= true
> “It fell from 60 to 20” says more than “It fell a lot”, and it can be checked.
@all chain-two own
The question: “Explain why the ferry stopped running.”
? Which answers explain it?
= A bridge opened, so few people paid for the ferry
= The harbor filled with mud, and the boat could no longer dock
- It ran for sixty years, and stopped in May ~ When it stopped isn’t why.
- It stopped because it wasn’t in service anymore ~ That’s only what stopping means.
- The ferry was white, and held forty people ~ That describes the boat.
> In both, one thing happens and it makes the other thing happen.
@all describe own
The question: “Describe the harbor in the picture.”
? Which belong in the answer?
= Six ships, all with sails
= Cranes along the left side
= A crowd on the dock, some with baskets
- The city grew rich from trade ~ That may be why the harbor is busy. You can’t see it in the picture.
> A description stays with what’s there. What it means is another question.
@order links own
The question: “Explain why the well went dry.” Put this explanation in order.
? What comes first, and what does it lead to?
+ A new farm began to water its fields from the ground
+ It pumped out more than the rain put back
+ The water under the valley sank lower
+ The old well no longer reached it
> Each line is caused by the one before. If you can say “so” between them, it’s an explanation.
@order lines-up own
The question: “Explain why the bridge fell.”
? Put these in order, from the one that explains least to the one that explains most.
+ The bridge fell on a Tuesday
+ The bridge fell in a storm
+ The bridge fell because the wind was strong
+ The wind made the deck twist, until the bolts broke and it fell
> A day, a setting, a cause, and then how the cause did it.`,
  }),
  skill({
    id: 'src.sides', title: 'Compare, and weigh up', facts: 'verbs own',
    idea: 'To compare, put both things in one sentence, measured the same way: people with people, price with price. To evaluate, or say how far something is true, take a side. Give your best reason, then the best thing that can be said against it. Say why your side still wins.',
    hint: 'Comparing: are both in the sentence, and about the same thing? Weighing up: did you take a side, and look at the other?',
    example: `Compare the two routes to school.
| The river path is pretty. The road has shops | Two facts, about two different things
| The river path takes 25 minutes, and the road takes 15 | One measure, both routes
> “Pretty” against “shops” can’t be weighed. Minutes against minutes can.
> Being alike counts too: “Both of them end at the front gate.”
> Evaluate the river path: “It’s the better one on most days. It’s 10 minutes longer, but you never wait at a crossing.” There’s a side, a reason, and the best point against it.`,
    make: { all: [['compares', (r) => { const { rows, options } = sideBySide(r); return { scene: { rows }, ask: 'Which sentences compare the two towns?', options, why: 'A comparison has both towns in it, and the same row of the table for both.' } }]] },
    items: `
@choose weigh own
The question: “Evaluate the claim that the new park was worth its cost.”
? Which is the strongest opening?
= It was worth it: 900 people use it each week, though it closed two shops
- It cost $2 million, and it has a pond, a lawn and 40 benches ~ That describes the park. It never says whether it was worth it.
- Some people think it was worth it, and other people think it wasn’t ~ True of nearly anything. Which do you think, and why?
- It was worth it, because it was a really good idea and a good use of money ~ That’s “worth it” three times over. There’s no reason in it.
> It takes a side, gives something you could check, and admits what was lost.
@wrong same own
The question: “Compare the two farms.”
? Which sentence isn’t a comparison?
- Hill Farm is twice as big as Lake Farm. ~ Both farms, and both by size.
- Both farms grow corn. ~ Being alike counts. A comparison can be about that.
= Hill Farm has 200 acres, and Lake Farm is run by two sisters.
- Lake Farm sells in town, while Hill Farm ships abroad. ~ Where each one sells: the same question asked of both.
> Acres and sisters don’t line up. To compare them, say who runs both, or how big both are.
@wrong balance own
? Which line would you leave out of an answer that weighs up a new bus route?
= The new route is run by the same company as the old one.
- It cut the ride from 50 minutes to 30. ~ That’s a gain you can measure.
- Two villages lost their only stop. ~ That’s a loss. An honest answer has it.
- More people gained than lost, so it was the right change. ~ That’s the side you take, with its reason.
> It’s true, and it doesn’t help either side. If a line doesn’t move the scale, leave it out.
@sure alike verbs
? “Compare” can be answered with things that are the same in both.
= true
> Unless it asks for a difference, likenesses count. Many teachers want both, so have one of each ready.
@sure other-side own
? Saying something good about the other side makes your answer weaker.
= false
> It shows that you’ve weighed it. What matters is that you then say why your side still wins.
@all contrast own
? Which words help to set two things side by side?
= while
= unlike
= both
= than
- therefore ~ That one says that something follows. It joins a cause to its result.
> A word like these makes you put both things into one sentence, which is most of the job.
@all takes-side own
The question: “How far did the road change the village?”
? Which answers take a side?
= A good deal: the clinic is now an hour closer
= Hardly at all, since few people there own a car
- The road was finished in 1998 and is 12 miles long ~ It describes the road.
- It’s hard to say, as there are many opinions on it ~ That steps around the question.
> “How far” wants an amount: a lot, a little, only in one way. Then it wants a reason.
@order answer own
? Put this answer in order. The question: “Evaluate the plan to ban cars from the center.”
+ The plan is a good one for the center itself
+ Where it was tried, shops there had 15% more visitors
+ It does make life harder for people who can’t walk far
+ Buses to the door would fix most of that, so the plan should go ahead
> Side, reason, the best point against it, and why the side still holds.
@order how-far own
? Put these answers to “How far did the harbor help the city?” in order, from the weakest to the strongest.
+ The harbor is on the east side of the city.
+ The harbor helped the city.
+ The harbor helped the city a lot, since most of its jobs came from there.
+ The harbor helped the city a lot, since most of its jobs came from there, though the poorest streets were beside it.
> No side, then a side, then a side with a reason, then one that has looked at the other side too.`,
  }),
] }
