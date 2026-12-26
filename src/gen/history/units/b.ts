// The first long chain: farming and cities, writing and law, trade roads and
// what traveled on them, and the plague.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { whole } from '../help.ts'

const WAITS = [['March', 31, 'April', 30], ['May', 31, 'June', 30], ['July', 31, 'August', 31], ['August', 31, 'September', 30], ['April', 30, 'May', 31], ['June', 30, 'July', 31]] as const
const CARRY = ['silk', 'pepper', 'tea', 'incense', 'blue dye'] as const

export const FIRST: Unit = { title: 'Farms, cities and roads', skills: [
  skill({
    id: 'hist.farming', title: 'Why people stayed put', facts: 'farming height granary uruk own',
    idea: 'For most of our time on Earth, people hunted and gathered. From about 12,000 years ago, people in several places, each on their own, began to plant. Grain keeps. But a store of it has to be guarded, counted and shared, so you stay beside it. And if ten families can grow food for eleven, one of them can make pots all day, or pray, or collect taxes. Give that a few thousand years and you get a city.',
    hint: 'Follow the spare grain: who eats it, and what do they do all day?',
    example: `| Grain | It keeps through the winter
| A store | It needs a wall, and someone to count
| Spare food | It feeds people who don’t farm
| New jobs | Potters, builders, priests, scribes
| Uruk, in Iraq | A true city by about 3200 BC
> Each step makes the next one possible. None of them makes it certain.
> From the first fields to the first city took more than 6,000 years.`,
    make: {
      number: [
        whole('spare', 'families', (r) => {
          const eat = r.int(8, 14), seed = r.int(2, 4), spare = r.int(1, 3), n = r.int(2, 6), farms = (eat * n) / gcd(eat, spare), fed = farms * spare / eat
          return { scene: { rows: [['Farm families', num(farms)], ['Each one grows', `${eat + seed + spare} sacks a year`], ['Kept for seed', `${seed} sacks each`], ['Any family eats', `${eat} sacks a year`]] }, ask: 'How many families that don’t farm can this village feed?', value: fed, slips: [[farms * (spare + seed) / eat, 'Eat the seed and there’s no field next year.'], [farms * spare, 'Those are the spare sacks. Now see how many families they feed.'], [farms, 'That’s how many are farming.']], why: `Each farm has ${eat + seed + spare} − ${seed} − ${eat} = ${spare} to spare, so ${num(farms * spare)} ${farms * spare === 1 ? 'sack' : 'sacks'} in all. That feeds ${fed} ${fed === 1 ? 'family' : 'families'}. ${farms > 40 ? 'It takes a lot of farmers to free one potter.' : 'Those are your potters and priests.'}`, look: 'Take off the seed and what the farmers eat. What’s left over?' }
        }),
      ],
    },
    items: `
@sure once farming
? Farming was invented in one place, and spread from there to the whole world.
= false
> Wheat and barley began in the Near East, rice and millet in China, squash and corn in Mexico, potatoes in the Andes. People who had never met had the same idea.
@predict bones height
Someone compares skeletons from before and after people in a place took up farming.
? What do the farmers’ bones tend to show?
= Shorter people, in worse health
- Taller people, in better health ~ You’d think so. A few crops don’t make as good a diet as many wild foods.
- No difference at all ~ There is one, in many parts of the world.
< In study after study, people got shorter and less healthy when they began to farm.
> Fewer kinds of food, and more people close together to catch things from. Height came back much later.
@choose won farming height
Early farmers often ate worse than hunters did.
? What’s the best reason farming spread anyway?
= An acre of crops feeds far more people
- Farming left people more free time than before ~ Hoeing, weeding and grinding fill a day, and you can’t walk away.
- Hunters agreed to stop ~ Nobody was there to make them. Some never stopped.
- Farmed food tasted better ~ It might have, or not. That doesn’t fill a valley with villages.
> A village of farmers has more children to feed, and more hands. In time there are many more of them.
@all worry own
A village now keeps a whole year’s grain in one place.
? What comes with that?
= Someone has to keep the mice out
= Someone has to keep track of who put in what
- They have to follow the herds each season ~ That’s what they can stop doing.
= Someone else may come and take it
> Guards, counting and rules all start here. Most of what a government does, somebody once did for a grain store.
@order store granary uruk
? In the Jordan Valley the stores came before the farms. Put the chain in order.
+ People gather wild grain and eat it
+ They build a dry place to keep what’s left
+ They plant some of what they kept
+ Villages grow into towns
+ In Uruk, clerks write down who gets how much
> Four stores near the Dead Sea are about 11,300 years old, from before the grain was tamed.
@wrong city uruk
? Which line about the first cities is wrong?
- Many people in them didn’t grow their own food. ~ Right. That’s much of what makes a city a city.
- They needed farms outside the walls. ~ Yes, and still do.
= People built cities first and worked out farming later.
- Uruk, in what’s now Iraq, was one of the first. ~ Yes, by about 3200 BC.
> No spare grain, no city.`,
  }),
  skill({
    id: 'hist.writing', title: 'Writing began with counting', facts: 'writing invented base60 code scribes own',
    idea: 'Writing didn’t begin with stories. Much of the oldest we have is bookkeeping, from Uruk before 3000 BC: so much grain, so many workers fed. At first a picture stood for the thing. Then it stood for the sound of the word, and after that you could write anything. Laws came too. Hammurabi, king of Babylon, had nearly 300 carved in stone. Written law is hard to change quietly. That doesn’t make it equal: the penalty depended on rank.',
    hint: 'First it counted things. Then a picture came to stand for a sound.',
    example: `| A drawn bee | Means a bee
| A drawn leaf | Means a leaf
| Bee, then leaf | Say it out loud: “belief”
> You can’t draw belief. You can draw its sound.
> That trick took centuries to catch on, and writing hasn’t been the same since.`,
    make: {
      number: [
        whole('wedges', '', (r) => {
          const left = r.int(1, 9), tens = r.int(1, 5), ones = r.int(1, 9), say = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`, low = tens * 10 + ones
          return { scene: { text: ['In Babylon there was one mark for 1 and another for 10. In the next place to the left, a mark counted 60 times as much.'], rows: [['Left place', say(left, 'one-mark')], ['Right place', `${say(tens, 'ten-mark')}, ${say(ones, 'one-mark')}`]] }, ask: 'What number is that?', value: left * 60 + low, slips: [[left + low, `The marks on the left count for 60 each.`], [left * 100 + low, 'That’s how our places work. Theirs went by 60s.'], [left * 10 + low, 'The left place is worth 60s, not 10s.']], why: `${left} × 60 + ${low} = ${num(left * 60 + low)}. It works like ${left} ${left === 1 ? 'hour' : 'hours'} and ${low} minutes.` }
        }),
        whole('short', 'measures', (r) => {
          const w = r.int(3, 15) * 5, d = r.int(5, 12), each = r.int(2, 3), short = r.int(2, 12) * 5, need = w * d * each
          return { scene: { text: ['A clerk’s clay tablet, in our numbers.'], rows: [['Workers', String(w)], ['Barley', `${each} measures each, every day`], ['Days', String(d)], ['Sent', `${num(need - short)} measures`]] }, ask: 'How many measures of barley are missing?', value: short, slips: [[need, 'That’s how much they needed. Now take off what was sent.'], [need - short - w * d, `Each worker gets ${each} a day, not 1.`]], why: `${w} × ${each} × ${d} = ${num(need)}, and ${num(need - short)} came. Someone will have to explain that, and now it’s in writing.` }
        }),
      ],
    },
    items: `
@predict oldest writing
Thousands of the oldest clay tablets come from the city of Uruk.
? What are most of them about?
= Grain, animals and rations
- Stories of gods and heroes ~ Those come later, once signs can carry sounds.
- Letters between kings ~ Those come later too.
< Mostly lists and totals. The first thing anyone needed to write down was who got what.
> A memory is fine for a story. It’s no good for 600 jars.
@sure more invented
? Writing was invented more than once, by people who had never heard of each other.
= true
> Scribes were writing in Iraq by about 3200 BC, in China by about 1200 BC, and in Mexico or near it by about 400 BC.
@choose before own
You have only small drawings, and no letters.
? How could you write the word “before”?
= A bee and four dots
- A clock ~ Someone may read it as “clock”, “hour” or “late”.
- An arrow that points left ~ It could mean back, or go that way.
- Two people in a line ~ That could be “wait”, or “two”.
> Say it out loud: bee, four. The meaning is gone from the picture, and the sound is left.
@all rank code
From Hammurabi’s laws, on hurting someone’s eye.
| Hurt an equal | You lose your own eye
| Hurt someone of lower rank | You pay some silver
| Hurt someone enslaved | You pay half of their price
? What do these lines show?
= A person’s rank set the penalty
= Harm to someone lower down could be paid off
- The law treated people as equals ~ Look at who you hurt in each line.
- Harm to someone enslaved cost nothing ~ It cost something. It was counted like damage to property.
> “An eye for an eye” is the famous line. It only held between equals.
@wrong stone code scribes
? Why have laws carved on a tall stone? Which reason is wrong?
- It shows everyone that the law comes from the king. ~ Yes. The king’s picture is at the top.
= Most people could stop and read it on the way to market.
- It’s hard to change a word of it quietly. ~ Right. You’d need a chisel, and people would notice.
- Someone who could read might read it out. ~ Yes, and that was a trade of its own.
> Most people couldn’t read. A scribe trained for about ten years or more.
@order sounds writing own
? Put these in order, from simple counting to writing that can say anything.
+ A clay ball stands for one sheep
+ A drawing of a sheep stands for a sheep
+ A drawing stands for the sound of its name
+ Someone writes down a poem
> Each step lets the marks do a little more without you there to explain.`,
  }),
  skill({
    id: 'hist.roads', title: 'Goods went farther than people', facts: 'silk paper sahara monsoon own',
    idea: 'There was never one Silk Road. It was a web of paths between China and the Mediterranean, used for more than a thousand years. Hardly anyone went all the way. Goods passed from trader to trader, and each one added something to the price. So light, costly things went far, and heavy, cheap ones stayed near home. Some things rode along that nobody was paying for: religions, ideas, how to make paper, and sickness.',
    hint: 'Each trader adds to the price. So what’s worth carrying a long way?',
    example: `| In China | A roll of silk costs 10 coins
| First trader | Sells it for 20
| Second trader | Sells it for 40
| Third trader | Sells it for 80
> Nobody cheated. Each one paid for camels, food, guards and tolls, and took the risk.
> At the far end hardly anyone knew where silk came from, or how it was made.`,
    make: {
      number: [
        whole('markup', 'coins', (r) => {
          const by = r.pick([2, 2, 3, 1.5]), n = by === 3 ? r.int(2, 4) : r.int(3, 5), start = by === 1.5 ? 2 ** n * r.int(1, 3) : r.int(4, 15), how = by === 2 ? 'twice what they paid' : by === 3 ? 'three times what they paid' : 'half as much again as they paid', end = start * by ** n
          return { scene: { text: [`A bolt of silk costs ${start} coins at the start. It passes through ${n} traders. Each one sells it for ${how}.`] }, ask: 'What does the last buyer pay?', value: end, slips: [[start * by, 'That’s after the first trader only.'], [start + n * start * (by - 1), 'Each one starts from what they paid, not from the first price.'], [end / by, 'That’s one trader short.']].map(([x, w]) => [Number.isInteger(x) ? x as number : 0, w as string] as const), why: `Multiply by ${by} once for each of the ${n} traders: ${Array.from({ length: n + 1 }, (_, i) => num(start * by ** i)).join(', ')}.` }
        }),
      ],
      predict: [
        ['worth-it', (r) => {
          const thing = r.pick(CARRY), load = r.pick([100, 150, 200]), gain = r.int(1, 9), buy = r.int(1, 12), cost = load * gain + (r.bool() ? -1 : 1) * r.int(1, Math.max(1, Math.min(8, Math.floor(load * gain / 20) - 1))) * 10, pays = load * gain > cost
          return {
            scene: { rows: [['One camel', `Carries ${load} kg of ${thing}`], ['The trip', `Costs ${num(cost)} coins a camel`], ['Buy at', `${buy} ${buy === 1 ? 'coin' : 'coins'} a kg`], ['Sell at', `${buy + gain} coins a kg`]] }, ask: 'Does the trip pay for itself?',
            options: [pays ? good('Yes') : opt('Yes', 'Work out what one camel’s load earns, and hold it against the cost.'), pays ? opt('No', 'Work out what one camel’s load earns, and hold it against the cost.') : good('No')],
            then: `One load earns ${load} × ${gain} = ${num(load * gain)} coins, and the trip costs ${num(cost)}.`, why: 'What counts is how much a kilogram gains on the way. That’s why silk crossed deserts and bricks didn’t.',
          }
        }],
      ],
    },
    items: `
@sure whole-way silk
? Most of the Chinese silk that reached Rome was carried there by the Chinese merchants who sold it.
= false
> It changed hands many times. A trader usually knew the road to the next few markets, and people there who could be trusted.
@all rode silk paper own
? What spread along the trade roads with nobody trying to sell it?
= A religion
- Silk ~ That was very much for sale.
= A disease
= Knowing how to make paper
- Horses ~ China paid a great deal for good horses.
> Wherever people meet to trade, everything else they carry gets passed on too.
@order paper paper
Papermaking was written up in China in the year 105. It moved west with people who knew how.
? Put its stops in order.
+ China
+ Samarkand, in Central Asia
+ Baghdad, in Iraq
+ Xàtiva, in Spain
+ Fabriano, in Italy
> Baghdad had a paper mill by 794, and Fabriano was known for its mills by 1264. More than a thousand years, from town to town.
@predict musa sahara
In 1324 Mansa Musa, ruler of Mali in West Africa, comes to Cairo with about a ton of gold, and it gets into the markets.
? What happens to the price of gold in Cairo?
= It falls, since there’s suddenly more
- It rises, since more people now want some ~ They wanted it before too. What’s new is how much of it there is.
- It stays put, since gold is gold ~ Its price depends on how much there is, like anything’s.
< A writer in Cairo said that it dropped by about an eighth, and stayed low for years. Historians argue over how long.
> More gold, and the same amount of everything else. So each piece bought less.
@choose salt sahara
Traders took salt south across the Sahara, and came back north with gold.
? Why would people give gold for salt?
= Each side had plenty of what the other lacked
- They had no idea of what gold was worth ~ They knew. They kept some of it, and charged for the rest.
- Salt was rarer than gold all over the world ~ Up north there was plenty of it.
- Their rulers forced them to do it ~ It went on for centuries, because both sides gained.
> You can’t eat gold, and in the heat you need salt. A trade can leave both sides better off.
@wrong monsoon monsoon
On the Indian Ocean the wind blows one way for part of the year, and back the other way for another part.
? Which line doesn’t fit?
- Captains planned their trips around the wind. ~ They had to. It was the engine.
- Sailors often spent months in a foreign port. ~ Yes, until the wind turned.
- Some married there and stayed. ~ They did. Many families on those coasts go back to that.
= A crew could unload and sail home the same week.
> Waiting for the wind mixed people more than any plan could have. Languages, faiths and food mixed with them.`,
  }),
  skill({
    id: 'hist.plague', title: 'After the plague', facts: 'plague statute quarantine blamed own',
    idea: 'Trade roads carry everything. In 1347 ships from the Black Sea brought plague to the Mediterranean, and within a few years it had killed a huge share of Europe’s people. The fields were still there, with far fewer hands to work them. So workers could ask for more, and England passed a law to stop them. Port cities learned to make ships wait before anyone landed. Our word quarantine comes from “forty days”.',
    hint: 'Same fields, fewer workers. Who can ask for more now?',
    example: `| Before | Many workers for each field. Pay is low
| 1347 | Plague reaches Europe
| After | Few workers for each field. Pay goes up
| 1351 | A law orders everyone back to the old pay
> You don’t need a law against something that isn’t happening.
> In many towns people said that Jews had poisoned the wells, and murdered them. It was a lie. The “proof” came from torture.`,
    make: {
      number: [
        whole('forty', '', (r) => {
          const [m, days, next] = r.pick(WAITS), d = r.int(Math.max(2, days - 38), 20), land = d + 40 - days
          return { scene: { text: [`A ship drops anchor on ${m} ${d}. It has to wait 40 days, and ${m} ${d + 1} is day 1. ${m} has ${days} days.`] }, ask: `The crew may land on day 40. Which day of ${next} is that?`, value: land, slips: [[land + 1, `${m} ${d + 1} is day 1, so don’t add one more.`], [land - 1, 'That’s day 39.'], ...(days === 31 ? [[d + 10, `${m} has 31 days, not 30.`] as const] : [])], why: `From ${m} ${d} there are ${days - d} days left in ${m}. That leaves 40 − ${days - d} = ${land} in ${next}.` }
        }),
        whole('raise', '%', (r) => {
          const a = r.pick([2, 4, 5, 8, 10]), up = r.pick([25, 50, 75, 100, 150].filter((p) => a * p % 100 === 0)), b = a * (1 + up / 100), [job] = r.pick([['reaper'], ['carpenter'], ['thatcher'], ['plowman'], ['mason']] as const)
          return { scene: { rows: [[`A ${job}’s pay`, `${a} pence a day`], ['After plague', `${b} pence a day`]] }, ask: 'By how many percent did the pay go up?', value: up, slips: [[b - a, 'That’s how many pence more. Divide by the old pay.'], [b / a * 100, 'That’s the new pay as a percent of the old. How much more is it?']], why: `${b - a} more on ${a} is ${up}%. Now you can see what worried the landlords.` }
        }),
      ],
    },
    items: `
@predict pay statute
After the plague, England has far fewer workers and just as many fields.
? What do workers do?
= Ask for more, or move on
- Take less, since times are hard ~ There’s more work than there are people. That’s the time to ask.
- Go on as before, at the old pay ~ A few may have. The records are full of the others.
< By 1351 landlords had got a law passed to hold pay down.
> The law’s own words say why: many workers had died, and the rest wouldn’t serve without much higher pay.
@choose law statute
In 1351 a law ordered English workers to take the same pay as before the plague.
? What does a law like that tell you?
= Many of them were getting a raise
- Pay had been going down ~ Then no one would have needed a law to hold it.
- Workers were glad to earn the old wage ~ If they were, there’d be nothing to order.
- There was too little work to go around ~ There was more than enough. That was the landlords’ trouble.
> Read a law backward. People seldom forbid what nobody does.
@all changed statute quarantine own
? Which of these did the plague change?
= What a worker could ask for
- How grain was cut: by hand ~ That went on for another 500 years.
- Who ruled England: a king ~ There was a king before, and a king after.
= What some ports did when a ship came in
> A disaster changes who can bargain with whom. It leaves a lot of daily life as it was.
@wrong why-forty quarantine
? Which line about the forty days is wrong?
- Someone sick would often show it before the time was up. ~ Yes. That’s why waiting helps.
- The name comes from the Italian for forty days. ~ Right: quaranta giorni.
= Ports did it because they knew that a germ was the cause.
- A rule can work even when the reason for it is off. ~ Yes. They saw that waiting helped.
> Nobody knew about germs for another 500 years. They had noticed that sickness came with ships.
@sure trade plague
? The plague and trade had little to do with each other.
= false
> People by a lake in Central Asia fell ill in 1338. Most likely the same plague reached the Mediterranean nine years later, on ships full of goods.
@order chain plague statute
? Put this chain in order.
+ People fall sick near a lake in Central Asia
+ Ships carry the sickness into the Mediterranean
+ Landlords can’t find enough workers
+ Workers ask for higher pay
+ A law tries to put pay back where it was
> If it began by that lake, as seems likely, it went from there to a law in thirteen years.`,
  }),
] }
function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : a }
