// Claim, evidence, reasoning: a short answer in three sentences.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { four, TOWNS, until } from '../help.ts'

/** A question, a claim that answers it, and three sentences that don't. */
const CLAIMS = [
  ['Did the canal help the town?', 'The canal made the town richer, but only its center.', ['The canal is 14 miles long and was dug by hand.', 'A fact. Nobody could argue with it, and it doesn’t answer the question.'], ['This answer will look at whether the canal helped the town.', 'That says what’s coming. You still haven’t said what you think.'], ['Canals are found in many countries.', 'It’s about canals, and not about this town.']],
  ['Why did the strike fail?', 'It failed because the other mills kept running.', ['The strike began on a Monday and lasted nine weeks.', 'That’s when. The question is why it failed.'], ['There are many reasons why a strike might fail.', 'True of any strike. Which one was it here?'], ['Workers should be paid a fair wage.', 'That’s an opinion on something else.']],
  ['Was the queen a strong ruler?', 'The queen was strong at home and weak abroad.', ['The queen ruled for 31 years, from 1604 to 1635.', 'It could go in as evidence. By itself it takes no side.'], ['Whether the queen was a strong ruler is an interesting question.', 'That’s the question again, with a compliment.'], ['Many countries have had a queen.', 'It’s true, and it says nothing of this one.']],
  ['Should the river be dammed?', 'The dam would cost more than it brings, since the fish would go.', ['A dam is a wall that holds back a river.', 'That’s a definition. The question wants a choice.'], ['Some people are for the dam and some are against it.', 'Which are you?'], ['The river rises in the hills and runs west for 90 miles.', 'That describes the river.']],
  ['How did the railroad change farming there?', 'Farmers began to grow one crop to sell, in place of many to eat.', ['The railroad reached the valley in 1871.', 'That’s when it came, and not what it changed.'], ['The railroad changed farming in the valley in a number of ways.', 'That’s the question, turned into a statement. Name one of the ways.'], ['Farming is hard work, and always has been.', 'Nothing in it is about the railroad.']],
] as const

/** Three sentences that make one answer. */
const TRIPLES = [
  ['The new road hurt the shops on Mill Street.', 'In the year after it opened, 5 of the 9 shops there closed.', 'The road takes drivers around the town, so those shops lost the people who used to stop.'],
  ['The village moved because of the water.', 'The old well went dry in 1931, and the new houses stand by the spring.', 'People can’t live long without water nearby, so they followed it.'],
  ['The museum should stay free.', 'When it charged $5 for a month, visits fell from 900 to 300.', 'A museum is there to be seen, so a price that keeps two of every three people out works against it.'],
  ['The law was meant to protect children.', 'It set 9 as the youngest age for work in the mills.', 'A rule with an age in it only makes sense if younger ones were being hired, so someone wanted that stopped.'],
  ['The wolves’ return helped the trees.', 'Ten years on, there were 3 times as many young willows along the stream.', 'Wolves eat the deer, and deer eat young trees, so fewer deer let more of them grow up.'],
] as const

export const THREE: Unit = { title: 'Claim, evidence, reasoning', skills: [
  skill({
    id: 'src.claim', title: 'A claim that answers the question', facts: 'own',
    idea: 'A claim is your answer, in one sentence, put first. It takes a side, and someone sensible could say no to it. A fact isn’t a claim, since there’s nothing to argue about. “There are many reasons” isn’t one either. Use the words of the question, so nobody has to wonder which one you’re answering.',
    hint: 'Does it answer the question by itself? Could someone sensible disagree?',
    example: `The question: did the bridge change the island?
| The bridge opened in 1998 | A fact. No one could disagree
| The bridge changed the island in many ways | It says yes, and stops
| The bridge ended the island’s fishing, and gave it tourists | A claim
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
      wrong: [['misquotes', (r) => {
        const [a, b, c] = r.shuffle(TOWNS), v = until(r, (x) => { const u = Array.from({ length: 6 }, () => x.int(12, 95)); return new Set(u).size === 6 && [0, 1, 2].every((i) => Math.abs(u[i * 2] - u[i * 2 + 1]) > 4) ? u : null }), at = r.int(0, 2), other = (at + r.int(1, 2)) % 3
        const line = (i: number, from = i) => `${[a, b, c][i]} went from ${v[i * 2]} to ${v[from * 2 + 1]}.`
        return { scene: { text: ['Shops open in three towns:'], rows: [['', '2000', '2020'], ...[a, b, c].map((x, i) => [x, String(v[i * 2]), String(v[i * 2 + 1])])] }, ask: 'Which line misquotes the table?', options: [0, 1, 2].map((i) => (i === at ? good(line(i, other)) : opt(line(i), 'Both numbers are in its row.'))), why: `The ${v[other * 2 + 1]} is from the row for ${[a, b, c][other]}. In ${[a, b, c][at]} it went from ${v[at * 2]} to ${v[at * 2 + 1]}. A number from the wrong row can cost you the point.` }
      }]],
    },
    items: `
@choose fits own
The claim: the library is used more by the young than by the old.
? Which evidence fits it best?
= Of 200 visitors on one day, 140 were under 20 and 22 were over 60
- Of 200 visitors on one day, 140 were under 20, and most of those had a card ~ Where are the old? The claim compares two groups.
- The library has a large room for children and a small one for newspapers ~ Rooms aren’t people. They could be empty.
- Everyone knows that young people go to the library the most ~ That’s the claim again, with “everyone” in front.
> It has both groups, and a number for each. And it counts what the claim is about: people who came.
@wrong exact factoryact own
The claim: the law of 1833 was meant to protect the youngest workers.
? Which line isn’t evidence for it?
- It barred children under nine from most mills. ~ An exact rule, about the youngest.
- It set nine hours a day for ages 9 to 13, and twelve for those a little older. ~ The younger ones got the shorter day.
- It banned night work for everyone under 18. ~ A rule for the young.
= It was an important law that people still talk about.
> There’s nothing in it to check, and nothing about the young. The other lines each point to a rule.
@sure more own
? Three pieces of evidence that half fit are better than one that fits.
= false
> Each half fit has to be explained away. One that fits lets you get to the reasoning.
@sure quote own
? A few words from the source, in quotation marks, can be evidence.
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
- The crossing cost $30,000 ~ That’s its price.
- The street has two schools on it ~ That’s why it needed a crossing.
- Drivers say that they hate it ~ They might hate a safe street too.
> The claim is about safety, so the evidence has to be about crashes, or people hurt.
@order narrow own
The claim: winters there are getting shorter.
? Put these in order, from the weakest evidence to the strongest.
+ It doesn’t feel as cold as it used to
+ Last winter was short
+ The lake was frozen for 90 days a year in the 1950s, and for 55 in the 2010s
> A feeling, then one winter, then ten winters set beside another ten.
@order use-it own
You’ve found this in a source: “In May 1840 the mill let 30 people go.”
? Put these in order, from the worst use of it to the best.
+ The mill did some bad things
+ The mill let people go
+ The mill let 30 people go in May 1840
> It gets more exact each time. The number and the date were in the source all along.`,
  }),
  skill({
    id: 'src.reasoning', title: 'The sentence that joins them', facts: 'snow gold own',
    idea: 'The evidence doesn’t speak for itself. Reasoning is the sentence that says why this fact makes that claim likely. It often starts with “since”, “so” or “that means”. It usually holds a rule of thumb: when something gets scarce, its price goes up. Without it, a reader has to guess what you had in mind.',
    hint: 'Someone has read your evidence and says “so what?” What would you answer?',
    example: `The claim: Mansa Musa’s visit made gold cheaper in Cairo.
> The evidence: a coin of gold was worth 25 silver dirhams or more before, and 22 or less after.
> No reasoning: “This shows that gold got cheaper.” It says the claim twice.
> Reasoning: “Musa’s people gave away and spent so much gold that there was suddenly plenty of it, and what’s easy to get is worth less.”`,
    items: `
@choose so-what own
The claim: the town grew because of the river. The evidence: its first 40 houses all stood by the ferry.
? Which sentence joins the two?
= People built their houses where goods and travelers already had to stop
- This clearly shows that the river was the reason the town grew ~ That’s the claim again. Why does it show that?
- The ferry was built in 1790, and it was replaced by a bridge in 1840 ~ That’s one more fact. It still needs joining.
- Towns are often found by rivers, lakes, roads and railroads ~ It’s a wide truth, and says nothing of houses by a ferry.
> It gives the reason: a stop makes work, and people live where the work is.
@choose rule snow own
In 1854 John Snow marked each death from cholera on a map of London. Most lay close to one water pump. Snow blamed the water.
? Which sentence makes the map into a reason?
= People drink from the pump nearest to them, so bad water would strike around it
- The map had a mark for each death, and there were more marks near the pump ~ That’s the evidence, said once more.
- Cholera was one of the worst diseases there was in cities at that time ~ True, and it doesn’t lead to the pump.
- John Snow was a doctor, so a doctor’s map was more likely to be right ~ That trusts the person. The map has a better reason in it.
> It says what you’d expect to see if the water did it. Then what you do see fits.
@wrong empty own
? Which of these only repeats?
= This proves that my claim is right.
- Fewer trees means less shade, so the stream warms up. ~ Two steps, and one leads to the other.
- A tax makes a thing cost more, so fewer people buy it. ~ There’s a rule in it: price up, buyers down.
- If the guards were paid by the owner, they’d tell it the owner’s way. ~ It says why who paid matters.
> Take away the word “proves” and nothing is left. It never says how.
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
@all works gold own
In 1324 a visiting king spent a great deal of gold in Cairo. After that, gold was worth less there.
? Which sentences explain the link?
= There was more gold around, so each piece was easier to get
= Sellers who already had gold asked for more of it
- Gold is a yellow metal that doesn’t rust ~ That’s so whatever the price.
- The king had come from Mali, in West Africa ~ Where the king was from doesn’t move a price.
- The price of gold went down in Cairo ~ That’s what has to be explained.
> More of a thing, with as many people wanting it as before, makes it worth less.
@order chain own
The claim: the dam hurt the fishing villages.
? Put the reasoning in order.
+ Salmon swim up the river to lay their eggs
+ The dam blocks the way
+ With no eggs laid upstream, there are fewer young fish each year
+ So the villages downstream catch less
> Each line is the reason for the next. The last one lands on the claim.
@order bread own
The claim: the war made bread dear in the cities.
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
> Nine words, and it’s the part most often left out.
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
      order: [['put', (r) => { const t = r.pick(TRIPLES); return { ask: 'Put this answer in order: what they think, what shows it, why it shows it.', steps: t, why: 'The claim could be argued with. The evidence has something in it to check. The reasoning says how one leads to the other.' } }]],
      choose: [['which-is', (r) => {
        const t = r.pick(TRIPLES), others = TRIPLES.filter((x) => x !== t)
        const want = r.int(1, 2), wrong = r.pick(others)
        return { scene: { text: [`The claim: “${t[0]}”`] }, ask: want === 1 ? 'Which sentence is evidence for it?' : 'Which sentence is the reasoning for it?', options: want === 1
          ? four(t[1], [[t[2], 'That’s the reasoning. It says why something matters, with nothing to check.'], [t[0].replace(/\.$/, ', without any doubt.'), 'That’s the claim, said louder.'], [wrong[1], 'It’s an exact fact, for another claim.']])
          : four(t[2], [[t[1], 'That’s the evidence. It’s what you can check, and not why it matters.'], [t[0].replace(/\.$/, ', without any doubt.'), 'That’s the claim, said louder.'], [wrong[2], 'It’s reasoning, for another claim.']]), why: want === 1 ? 'It’s exact, someone could check it, and it’s about this claim.' : 'It has a “so” or a “since” in it, and it ends up at this claim.' }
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
