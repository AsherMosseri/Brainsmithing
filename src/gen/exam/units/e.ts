// Claim, evidence, reasoning: a short answer in three sentences.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { four, TOWNS } from '../help.ts'

/** A question, a claim that answers it, and three sentences that don't. */
const CLAIMS = [
  ['Did the canal help the town?', 'The canal made the town richer, but only its center.', ['The canal is 14 miles long and was dug by hand.', 'A fact. Nobody could argue with it, and it doesn’t answer the question.'], ['This answer will look at whether the canal helped the town.', 'That says what’s coming. You still haven’t said what you think.'], ['Canals are found in many countries.', 'It’s about canals, and not about this town.']],
  ['Why did the strike fail?', 'It failed because the other mills kept running.', ['The strike began on a Monday and lasted nine weeks.', 'That’s when. The question is why it failed.'], ['There are many reasons why a strike might fail.', 'True of any strike. Which one was it here?'], ['Workers should be paid a fair wage.', 'That’s an opinion on something else.']],
  ['Was the queen a strong ruler?', 'The queen was strong at home and weak abroad.', ['The queen ruled for 31 years, from 1604 to 1635.', 'It could go in as evidence. By itself it takes no side.'], ['Whether the queen was a strong ruler is an interesting question.', 'That’s the question again, with a compliment.'], ['Many countries have had a queen.', 'It’s true, and it says nothing of this one.']],
  ['Should the river be dammed?', 'No: the dam would cost more than it brings, since the fish would go.', ['A dam is a wall that holds back a river.', 'That’s a definition. The question wants a choice.'], ['Some people are for the dam and some are against it.', 'Which are you?'], ['The river rises in the hills and runs west for 90 miles.', 'That describes the river.']],
  ['How did the railroad change farming there?', 'The railroad led farmers to grow one crop to sell, in place of many to eat.', ['The railroad reached the valley in 1871.', 'That’s when it came, and not what it changed.'], ['The railroad changed farming in the valley in a number of ways.', 'That’s the question, turned into a statement. Name one of the ways.'], ['Farming is hard work, and always has been.', 'Nothing in it is about the railroad.']],
  ['Was moving the capital a mistake?', 'It was a mistake, since the new city was too far from the ports.', ['The capital was moved in 1840, and it took ten years.', 'That’s when, and how long. It doesn’t say whether it was a mistake.'], ['A capital is the city where a country’s government sits.', 'That’s what the word means. The question wants a judgment.'], ['It’s hard to say now whether it was a mistake or not.', 'That steps around the question. Which way do you lean?']],
  ['How did the flood change the village?', 'The flood turned a village of farmers into a village of fishers.', ['The flood changed the village in more ways than one.', 'That’s the question, turned into a statement. Name one of the ways.'], ['The water rose nine feet in a single night in April, and stayed for a week.', 'That tells you about the flood, and not about the village after it.'], ['Villages near rivers have to live with floods.', 'It’s about any village. What happened to this one?']],
  ['Why did the newspaper close?', 'It closed because its readers moved away.', ['The newspaper printed its last page on June 30, 1974.', 'That’s when it closed. The question is why.'], ['A town needs a newspaper, and should help to pay for one.', 'That’s a claim, for another question.'], ['Newspapers close for all sorts of reasons.', 'Which one was it here?']],
] as const

/** Three sentences that make one answer; then a fact and a reason on the same thing that don't help its claim. */
const TRIPLES = [
  ['The new road hurt the shops on Mill Street.', 'In the year after it opened, 5 of the 9 shops there closed.', 'The road takes drivers around the town, so those shops lost the people who used to stop.', 'Mill Street is 40 feet wide, and it was paved in 1950.', 'Wide streets are easier to clear of snow, so the plows start there.'],
  ['The village moved because of the water.', 'The old well went dry in 1931, and the new houses stand by the spring.', 'People can’t live long without water nearby, so they followed it.', 'The village has 60 houses, and a school that was built in 1948.', 'A school brings families together, so people there know each other.'],
  ['The museum should stay free.', 'When it charged $5 for a month, visits fell from 900 to 300.', 'A museum is there to be seen, so a price that keeps two of every three people out works against it.', 'It has 12 rooms, and its oldest painting is from 1640.', 'Old paintings fade in bright light, so the rooms are kept dim.'],
  ['The law was meant to protect children.', 'It set 9 as the youngest age for work in the mills.', 'A rule with an age in it only makes sense if younger ones were being hired, so someone wanted that stopped.', 'It was passed on a Thursday, after nine hours of talk.', 'Mills needed a river to turn their wheels, so they were built in valleys.'],
  ['The wolves’ return helped the trees.', 'Ten years on, there were 3 times as many young willows along the stream.', 'Wolves eat the deer, and deer eat young trees, so fewer deer let more of them grow up.', 'The first 14 wolves were brought in by truck, in January.', 'Wolves hunt in groups, so they can bring down animals bigger than they are.'],
  ['The town should keep its night bus.', 'On most nights last year, more than 40 people rode it home from work.', 'They finish after the last train, so without it they’d have a long walk in the dark.', 'The bus is 30 feet long, and it was bought in 2016.', 'Big buses use more fuel than small ones, so they cost more to run.'],
  ['Selling ice made the lake towns rich.', 'In 1880 the ice houses there paid out twice as much in wages as the farms did.', 'Work on the ice came in winter, when farms had none, so families there were paid all year round.', 'The lake is 7 miles long, and it freezes in December.', 'Ice floats, so fish can live in the water under it all winter.'],
  ['The new lunch hour is worse for the youngest students.', 'After it moved to 1:15, 30 of them a week went to the nurse with a headache.', 'They eat breakfast before seven, so they’re hungry for six hours before they get a meal.', 'The lunch room has 25 tables, and it was painted last summer.', 'Round tables make it easier to talk, so the school bought more of them.'],
] as const

/** Claims about a number of shops: the tenths of it that are left where the claim holds, and where it nearly does. */
const SHOPS: readonly { says: (town: string) => string; fits: readonly number[]; off: readonly number[]; note: (from: number, to: number) => string; why: (from: number, to: number) => string }[] = [
  { says: (t) => `Most of the shops in ${t} closed`, fits: [2, 3, 4], off: [6, 7, 8], note: (from, to) => `${from - to} of the ${from} are gone, and that’s more than half.`, why: (from, to) => `${from - to} of the ${from} closed. That’s a loss, but it’s under half, so it isn’t “most”.` },
  { says: (t) => `${t} has more than twice as many shops as before`, fits: [22, 25, 28], off: [15, 17, 19], note: (from, to) => `Twice ${from} is ${from * 2}, and ${to} is more.`, why: (from, to) => `Twice ${from} is ${from * 2}, and it only got to ${to}. It grew, and the claim says more than the numbers do.` },
  { says: (t) => `The number of shops in ${t} hardly changed`, fits: [9, 11], off: [5, 6, 15, 16], note: (from, to) => `That’s ${Math.abs(from - to)} ${to > from ? 'more' : 'fewer'}, out of ${from}. It’s a small change.`, why: (from, to) => `From ${from} to ${to} is a change of ${Math.abs(from - to)}. That’s a big part of what there was, so “hardly” is wrong.` },
]

export const THREE: Unit = { title: 'Claim, evidence, reasoning', skills: [
  skill({
    id: 'src.claim', title: 'A claim that answers the question', facts: 'own',
    idea: 'A claim is your answer, in one sentence, put first. It takes a side, and someone sensible could say no to it. A fact isn’t a claim, since there’s nothing to argue about. “There are many reasons” isn’t one either. Use the words of the question, so nobody has to wonder which one you’re answering.',
    hint: 'Does it answer the question by itself? Could someone sensible disagree?',
    example: `The question: did the bridge change the island?
| The bridge opened in 1998 | A fact. No one could disagree
| The bridge changed the island in many ways | It says yes, and stops
| The bridge ended the island’s fishing, and gave it tourists | A claim
> A bare “yes, it did” isn’t enough of a claim. Say what changed.
> The last one names the change. Someone could say that fishing was ending anyway. That’s what makes it worth backing up.`,
    make: {
      choose: [['answers', (r) => { const [q, right, ...wrong] = r.pick(CLAIMS); return { scene: { text: [`The question: “${q}”`] }, ask: 'Which sentence is a claim that answers it?', options: four(right, wrong), why: 'It takes a side that you could argue with, and it’s about just what was asked.' } }]],
    },
    items: `
@wrong fact-not own
? Which of these isn’t a claim?
= The town’s last train ran on March 3, 1962.
- Homework in ninth grade does more harm than good. ~ Plenty of people would argue with it.
- The town should have kept its trains. ~ It takes a side on what should have been done.
- The trains mattered more to the old than to the young. ~ It weighs one against another. That could be argued.
> You can look it up, and then it’s settled. A claim needs evidence because it isn’t.
@wrong off own
The question: “Explain one way the flood changed how the city was built.”
? Which claim doesn’t answer it?
- After the flood, new houses went up on the hill. ~ It’s a change in building, and the flood is in it.
= The flood was the worst thing that ever happened to the city.
- The flood led the city to build higher walls along the river. ~ One way, and it’s about building.
- Because of the flood, cellars were no longer allowed. ~ That’s a change in how it was built.
> It may well be true. But it’s about how bad the flood was, and not about buildings.
@sure first own
? It’s fine to put your answer in the first sentence.
= true
> It’s more than fine. Someone reading eighty of these is glad to know at once what you think.
@sure agree own
? If everyone agrees with a sentence, it makes a strong claim.
= false
> Then there’s nothing to show. “War is bad” needs no evidence, and earns nothing.
@sure restate own
The question: “Did the law change the mills?”
? “Yes, the law changed the mills” is enough of a claim.
= false
> It has a side, but it doesn’t say what changed. “The law cut the hours of the youngest and left the rest alone” does.
@all arguable own
? Which of these could someone sensible say no to?
= The printing press did more for science than the telescope
= The village would be better off without the hotel
- The telescope came after the printing press ~ That’s a matter of dates.
- The hotel has 40 rooms ~ You can count them.
> Weighing two things, or saying what should be: there’s room for the other side.
@all clear own
The question: “How did the drought affect the farmers?”
? Which could be the first sentence of a good answer?
= It drove the small farmers off the land, while the big ones stayed.
= It put them in debt, since they had to buy seed with no harvest to sell.
- It affected the farmers in several important ways. ~ Name one, and you have a claim.
- Farmers are affected by the weather. ~ That’s about any farmer, in any year.
> Both say what happened to these farmers, in this drought.
@order sharper own
? Put these claims in order, from the vaguest to the sharpest.
+ The market changed the town
+ The market made the town bigger
+ The market brought farmers in, and turned a village into a town of 5,000
> Each one gives you more to check, and more to argue with.
@order from-topic own
? Here’s someone getting from a subject to a claim. Put it in order.
+ The subject is the old harbor
+ The question is why the old harbor closed
+ Ships had grown too big for it, or trade had moved away
+ The old harbor closed because ships had grown too big for it
> A subject, a question, some possible answers, and then the one you’ll stand behind.`,
  }),
  skill({
    id: 'src.evidence', title: 'Evidence: one exact thing', facts: 'reindeer factoryact own',
    idea: 'Evidence is something exact that makes your claim more likely: a number, a name, a date, a line from the source. “Many people suffered” is another claim. If a source is there, use it, and say what in it you mean. One fact that fits beats three that only stand nearby.',
    hint: 'Is there a number, a name or a line in it that someone could check? And does it fit this claim?',
    example: `The claim: the herd grew too big for its island.
| There were a lot of reindeer | Vague. How many is a lot?
| Reindeer eat lichen | True, but it’s about any reindeer
| It went from 29 in 1944 to about 6,000 in 1963, and 42 were left by 1966 | It fits
> Three numbers with their years. Someone can check each one, and together they show a rise and a crash.`,
    make: {
      wrong: [['numbers-back', (r) => {
        const towns = r.shuffle(TOWNS).slice(0, 3), ways = r.shuffle(SHOPS), at = r.int(0, 2)
        const lines = ways.map((w, i) => { const from = r.pick([20, 30, 40, 50, 60]), to = r.pick(i === at ? w.off : w.fits) * from / 10; return { w, from, to, text: `${w.says(towns[i])}: the number went from ${from} to ${to}.` } }), off = lines[at]
        return { scene: { text: ['Claims about the shops in three towns from 2000 to 2020, each with its evidence:'] }, ask: 'In which line do the numbers not back up the claim?', options: lines.map((l, i) => (i === at ? good(l.text) : opt(l.text, l.w.note(l.from, l.to)))), why: off.w.why(off.from, off.to) }
      }]],
    },
    items: `
@choose fits own
The claim: the library is used more by the young than by the old.
? Which evidence fits it best?
= Of 200 visitors on one day, 140 were under 20 and 22 were over 60
- On one day, 140 of the visitors were under 20, and most of those had a card ~ Where are the old? The claim compares two groups.
- The library has a large room for children and a small one for newspapers ~ Rooms aren’t people. They could be empty.
- Everyone knows that young people go to the library the most ~ That’s the claim again, with “everyone” in front.
> It has both groups, and a number for each. And it counts what the claim is about: people who came.
@wrong exact factoryact own
The claim: the law of 1833 was meant to protect the youngest workers.
? Which line isn’t evidence for it?
- It barred children under nine from most cloth mills. ~ An exact rule, about the youngest.
- It set nine hours a day at most for ages 9 to 12, and twelve for those a little older. ~ The younger ones got the shorter day.
- It banned night work for everyone under 18. ~ A rule for the young.
= It was an important law that people still talk about.
> There’s nothing in it to check, and nothing about the young. The other lines each point to a rule.
@sure more own
? Three pieces of evidence that half fit are better than one that fits.
= false
> Each half fit has to be explained away. One that fits lets you get to the reasoning.
@sure quote own
? A few words from the source, in quotation marks, count as evidence.
= true
> Often the best kind. Take only the words that do the work, and say what they show.
@sure opinion own
? “I think it was unfair” is evidence that it was unfair.
= false
> It’s your claim. Evidence comes from outside you: what was done, to whom, how often.
@all checkable own
? Which of these could someone check?
= The mill hired 60 children in 1830
= The letter says that “the roof leaked on us all night”
= Bread cost twice as much in May as in March
- Things got a lot worse for everybody ~ Worse how, and for whom? There’s nothing to look up.
> A number, a line, a price with its months. Each one sends a reader to a certain place.
@all supports own
The claim: the new crossing made the street safer.
? Which support it?
= Crashes there fell from 14 a year to 5
= In the year before it, 9 people were hurt there, and in the year after it, 2
- The crossing cost $30,000 ~ That’s its price.
- The street has two schools on it ~ That’s why it needed a crossing.
- Drivers say that they hate it ~ They might hate a safe street too.
> The claim is about safety, so the evidence has to be about crashes, or people hurt.
@order narrow own
The claim: winters there are getting shorter.
? Put these in order, from the weakest evidence to the strongest.
+ Winters seem to go by faster than they used to
+ Last winter the lake was frozen for only 48 days
+ The lake was frozen for 90 days a year in the 1950s, and for 55 in the 2010s
> A feeling, then one winter with a number, then ten winters set beside another ten.
@order use-it own
You’ve found this in a source: “In May 1840 the mill let 30 people go.”
? Put these in order, from the worst use of it to the best.
+ The mill did some bad things
+ The mill let people go
+ The mill let 30 people go in May 1840
> It gets more exact each time. The number and the date were in the source all along.`,
  }),
  skill({
    id: 'src.reasoning', title: 'The sentence that joins them', facts: 'own',
    idea: 'The evidence doesn’t speak for itself. Reasoning is the sentence that says why this fact makes that claim likely. It often starts with “since”, “so” or “that means”. It usually holds a rule of thumb: when something gets scarce, its price goes up. Without it, a reader has to guess what you had in mind.',
    hint: 'Someone has read your evidence and says “so what?” What would you answer?',
    example: `The claim: the storm made fish cost more in Kessel.
> The evidence: a box of fish was $20 the week before it, and $34 the week after.
> No reasoning: “This shows that fish cost more.” It says the claim twice.
> Reasoning: “The boats couldn’t go out, so there were few fish to sell. As many people wanted them as before, and some would pay more to get one.”`,
    items: `
@choose so-what own
The claim: the town grew because of the river. The evidence: its first 40 houses all stood by the ferry.
? Which sentence joins the two?
= People built their houses where goods and travelers already had to stop
- This clearly shows that the river was the reason the town grew ~ That’s the claim again. Why does it show that?
- The ferry was built in 1790, and it was replaced by a bridge in 1840 ~ That’s one more fact. It still needs joining.
- Towns are often found by rivers, lakes, roads and railroads ~ It’s a wide truth, and says nothing of houses by a ferry.
> It gives the reason: a stop makes work, and people live where the work is.
@choose rule own
Forty people got sick after a fair. Of the 50 who ate at one stall, 36 got sick and 14 stayed well. Of the 550 who didn’t, 4 got sick.
? Which sentence turns this into a reason to blame the stall?
= If the stall’s food was bad, those who ate it would get sick more than the others
- Of the forty people who got sick, all but four of them had eaten at that stall ~ That’s the evidence, said once more.
- Eating at a fair is one of the most common ways for a person to get sick ~ It may be, and it doesn’t lead to this stall.
- The town’s doctor blamed it, and a doctor is more likely than others to be right ~ That trusts the person. The numbers have a better reason in them.
> It says what you’d expect to see if the food did it. Then what you do see fits: 36 of 50, against 4 of 550.
@wrong empty own
? Which of these only repeats?
= Sales fell, which shows that the shop was selling less.
- Fewer trees means less shade, so the stream warms up. ~ Two steps, and one leads to the other.
- A tax makes a thing cost more, so fewer people buy it. ~ There’s a rule in it: price up, buyers down.
- If the guards were paid by the owner, they’d tell it the owner’s way. ~ It says why who paid matters.
> “Sales fell” and “selling less” are the same thing. It has the shape of a reason, and never says why.
@wrong gap own
The claim: moving the market saved time for farmers. The evidence: it’s now next to the station.
? Which reasoning doesn’t lead from one to the other?
- Farmers can sell and catch the train without crossing the town. ~ Near the station, so less walking, so time saved.
- Carts no longer have to climb to the old square. ~ It names the trip that they’re spared.
= The station is a fine old building, and people are proud of it.
- Goods go straight from the train to the stall. ~ One stop where there were two.
> Being proud of it doesn’t save anybody a minute. Reasoning has to end at the claim.
@sure shows own
? “This shows that” in front of your claim is enough reasoning.
= false
> It promises a reason and then gives the claim. Go on: this shows that, because…
@sure obvious own
? If the link between evidence and claim seems obvious to you, it’s still worth a sentence.
= true
> A reader can only go by what’s on the page. What’s obvious to you may be the very thing you’re being asked to show.
@all linkers own
? Which words usually start a reason?
= since
= because
- for example ~ That brings in evidence.
- in 1854 ~ That’s when.
- also ~ That adds one more thing. It doesn’t join two.
> A word like that makes you finish the thought: since what?
@all works own
A big farm starts to bring 500 melons a day to a small town’s market. After that, melons cost less there.
? Which sentences explain the link?
= There were more melons than buyers, so sellers cut their price to get rid of them
= The farm had to ask less to sell so many, so the other sellers had to ask less too
- Melons are mostly water, and they grow best in the heat ~ That’s so whatever the price.
- The farm was 20 miles away, on the other side of the river ~ Where it was doesn’t move the price.
- The price of melons went down in the market ~ That’s what has to be explained.
> More of a thing, with as many people wanting it as before, makes it cheaper.
@order chain own
The claim: the dam hurt the fishing villages.
? Put the reasoning in order.
+ Salmon swim up the river to lay their eggs
+ The dam blocks the way
+ With no eggs laid upstream, there are fewer young fish each year
+ So the villages downstream catch less
> Each line is the reason for the next. The last one lands on the claim.
@order bread own
The claim: the war made bread cost more in the cities.
? Put the reasoning in order.
+ Many farmers were sent to fight
+ Fewer fields were planted
+ Less grain reached the cities
+ Bakers paid more for flour, and so did everyone for bread
> You could start at the end and ask “why?” at each step. That’s how to check a chain.
@predict without own
Two answers have the same claim and the same evidence. One of them stops there. The other adds: “since people buy less of what costs more.”
? A part asks you to “use evidence to support your claim, and explain how it does”. Which gets all of it?
= The one with the added sentence at the end
- Both, since the evidence is the same ~ The question asks for one more thing: how it supports the claim.
< The added sentence does the “explain how”.
> It’s eight words, and it’s the part most often left out.
@predict upside own
Claim: “The town was poor.” Evidence: “It had twelve bakeries.”
? A reader says that this evidence helps the other side. What would you do?
= Take a better fact, or change the claim
- Add “this shows that the town was poor” ~ Saying it louder doesn’t turn the fact around.
< Twelve bakeries sounds like a town with money to spend.
> Try to write the joining sentence. If you can’t, that’s how you find out that the two don’t fit.`,
  }),
  skill({
    id: 'src.three', title: 'Three sentences, and stop', facts: 'own',
    idea: 'Most short answers need three sentences. The claim: what you think. The evidence: the exact thing that shows it. The reasoning: why it shows it. No “In this answer I will”. No ending that says it all again. If the question has more than one part, each part gets its own three, or fewer.',
    hint: 'What I think, what shows it, why it shows it. Is one of the three missing?',
    example: `The question: should the pool open earlier?
> “Yes, it should open at six.”
> “In June, 85 people were waiting at the door before eight.”
> “People who swim before work can’t come at eight, so for them it’s closed all week.”
> That’s an answer. A fourth sentence that says “so in conclusion, yes” would add nothing.`,
    make: {
      order: [['put', (r) => { const t = r.pick(TRIPLES); return { ask: 'Put this answer in order: what they think, what shows it, why it shows it.', steps: t.slice(0, 3), why: 'The claim could be argued with. The evidence has something in it to check. The reasoning says how one leads to the other.' } }]],
      choose: [['which-is', (r) => {
        const t = r.pick(TRIPLES), want = r.int(1, 2)
        return { scene: { text: [`The claim: “${t[0]}”`] }, ask: want === 1 ? 'Which sentence is evidence for it?' : 'Which sentence is the reasoning for it?', options: want === 1
          ? four(t[1], [[t[2], 'That’s the reasoning. It says why something matters, with nothing to check.'], [t[0].replace(/\.$/, ', without any doubt.'), 'That’s the claim, said louder.'], [t[3], 'It’s an exact fact, and it says nothing for or against the claim.']])
          : four(t[2], [[t[1], 'That’s the evidence. It’s what you can check, and not why it matters.'], [t[0].replace(/\.$/, ', without any doubt.'), 'That’s the claim, said louder.'], [t[4], 'It gives a reason, for something else. It doesn’t end at this claim.']]), why: want === 1 ? 'It’s exact, someone could check it, and it’s about this claim.' : 'It has a “so” or a “since” in it, and it ends up at this claim.' }
      }]],
    },
    items: `
@wrong extra own
? Which sentence could go, with nothing lost?
- The town should plant trees on Main Street. ~ That’s the claim. Without it there’s no answer.
- In July it was 97 degrees there, and 86 in the park. ~ That’s the evidence.
= In this answer, I am going to explain what I think about trees.
- Shade would bring it nearer to 86, so people could walk there at noon. ~ That’s the reasoning.
> It tells the reader what the next sentence does anyway.
@wrong missing-one own
An answer in lines:
? Which line doesn’t belong?
- The new menu is a success. ~ The claim.
- The school threw away 40 pounds of food a day before, and 15 now. ~ The evidence.
- Food that gets eaten isn’t thrown away, so more of it is being eaten. ~ The reasoning.
= School lunches began in the 1800s in some cities.
> It’s interesting, and it isn’t about whether the new menu works.
@sure order-free own
? The three have to come in that order, or the answer is wrong.
= false
> A reader looks for all three. Claim first is only the easiest to follow, and the easiest to write when you’re short of time.
@sure four own
? A longer answer earns more, even when the extra sentences say the same thing.
= false
> There’s nothing new in them to earn anything. They cost you the minutes for the next part.
@all have-all own
“The ferry should run at night. Last year 300 workers finished at the port after ten.”
? What’s true of this answer?
= It has a claim
= It has evidence
- It has reasoning ~ It never says why those two belong together.
- It has nothing to check ~ The 300 could be checked.
> One sentence short: “Without a boat they have a two-hour walk, so they’d use it every night.”
@all short own
? Which are true of a short answer?
= It can start with your claim
= One good fact can be enough
= It can stop after the reasoning
- It needs an introduction ~ That’s for an essay.
- It needs a sentence that sums it up ~ Three sentences don’t need summing up.
> A short answer is only the parts that do some work.`,
  }),
] }
