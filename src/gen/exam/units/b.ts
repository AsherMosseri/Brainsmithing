// Tables and graphs: what they show, and what they can't.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { big, four, TOWNS, until, whole } from '../help.ts'
import type { Diagram } from '../../../diagram/types.ts'

const YEARS = ['1980', '1990', '2000', '2010', '2020'] as const
const visits = (values: readonly number[]): Diagram => ({ kind: 'chart', form: 'trend', title: 'Visitors to the caves, in thousands', along: [...YEARS], values: [...values], step: 10 })
/** Five years of visitors, each ten or a half-ten, with one climb that's the steepest: each of the four, twice. */
const CLIMBS = [[10, 35, 40, 50, 55], [5, 25, 40, 45, 60], [10, 20, 45, 50, 60], [5, 10, 40, 45, 55], [10, 15, 25, 50, 55], [15, 25, 30, 50, 60], [15, 20, 25, 30, 55], [5, 10, 25, 30, 50]] as const

export const NUMBERS: Unit = { title: 'Tables and graphs', skills: [
  skill({
    id: 'src.heads', title: 'Before you read a number', facts: 'agegroups own',
    idea: 'Read the words before the numbers. The title says what was measured, where and when. The heads say what each column is and what it’s counted in: people or thousands of people, dollars or percent. Most wrong readings of a table are right readings of the wrong thing.',
    hint: 'What’s the title? What’s the head of the column? What is one of these numbers counted in?',
    example: `People in two towns, in thousands:
| | 1950 | 2020
| Teval | 8 | 31
| Orland | 12 | 14
> The title says “in thousands”. So Teval had 8,000 people in 1950, not 8.
> The heads are years. Read across for how one town changed, and down for how two towns differ.
> Then one sentence that uses both: “Teval grew by 23,000, and Orland by 2,000.”`,
    make: {
      number: [whole('in-thousands', 'people', (r) => {
        const [a, b, c] = r.shuffle(TOWNS), v = r.shuffle([4, 7, 9, 12, 18, 23, 31, 46]).slice(0, 6), t = r.int(0, 2), y = r.int(0, 1), n = v[t * 2 + y]
        return { scene: { text: ['People in three towns, in thousands:'], rows: [['', '1960', '2020'], ...[a, b, c].map((x, i) => [x, String(v[i * 2]), String(v[i * 2 + 1])])] }, ask: `How many people did ${[a, b, c][t]} have in ${['1960', '2020'][y]}?`, value: n * 1000, slips: [[n, `The title says “in thousands”. ${n} people would be ${n < 10 ? 'one family' : 'a few families'}.`], [v[t * 2 + 1 - y] * 1000, 'That’s the right town, in the other year.'], [v[t * 2 + 1 - y], 'That’s the other year, and it’s in thousands.']], why: `The table has ${n}, and the title says “in thousands”. ${n} × 1,000 is ${big(n * 1000)}.` }
      })],
    },
    items: `
@wrong ages agegroups
Percent of people in each age group, 2022:
| | Niger | Japan
| Under 15 | 47 | 12
| 15 to 64 | 50 | 59
| Over 64 | 3 | 29
? Which sentence misreads the table?
- Nearly half of the people in Niger were under 15. ~ That’s the 47.
= Niger had 47 people under 15.
- In Japan, more people were over 64 than under 15. ~ 29 is more than 12.
- In both countries, half or more were 15 to 64. ~ 50 and 59.
> The title says percent. 47 out of every 100 is about half of a whole country.
@wrong rent own
Rent for a two-room flat, in dollars a month:
| | 2010 | 2020
| Center | 700 | 1,100
| Harbor | 500 | 650
? Which sentence misreads the table?
- In both years the center cost more. ~ 700 to 500, then 1,100 to 650.
- In 2020 a year at the harbor came to $7,800. ~ 650 is for a month, and 12 of those make 7,800.
- Rent at the harbor went up by $150. ~ From 500 to 650.
= In 2020 a flat in the center cost $1,100 a year.
> The title says “a month”. A year is twelve of those, so $13,200.
@sure place own
? A table called “Rainfall in Marden, 2020” can tell you how wet Marden usually is.
= false
> It has one year. That one may have been the wettest in a century, and the title doesn’t say.
@sure source own
? Two tables about one town give different numbers, and both may be right.
= true
> One may count the city, and the other the city with its suburbs. Look at what each one says it counts.
@all title own
A table is called “Bikes sold in Kessel, by month, 2024”.
? Which questions could it answer?
= In which month were the most sold?
= Were more sold in June than in May?
- Were more sold in 2024 than in 2023? ~ It only has 2024.
- Which kind of bike sold best? ~ It goes by month, not by kind.
- Do people in Kessel ride more than they used to? ~ Selling a bike isn’t riding it, and there’s no year before.
> The title promises three things: bikes sold, by month, in one year. Ask for anything else and it isn’t there.
@all percent own
“62% of the visitors came by train.”
? What would you still want to know before you use this number?
= Who asked, and when
= How many visitors there were
- What share came some other way ~ You have that already. It’s the other 38%.
- Whether most of them came by train ~ You have that too. 62% is over half.
> If 50 people were asked on one sunny day, that’s one thing. If it was 5,000 over a year, that’s another.
@order first own
? You’ve never seen this table before. Put these in the order that saves you from a mistake.
+ Read the title: what, where and when
+ Read the heads: what each column is counted in
+ Find the row that the question names
+ Say the number in a sentence, with its unit
> The words come first. A number means nothing until you know what it’s a number of.`,
  }),
  skill({
    id: 'src.change', title: 'Saying what a graph does', facts: 'reindeer own',
    idea: 'To describe a graph, say the big shape first: up, down, level, up and then down. Then put in two numbers with their years. Then say where it bends or breaks the pattern. “It went up” is a start. “It went up from 20 to 60, mostly after 2010” can be checked.',
    hint: 'Which way does it go overall? From what, to what, between which years? Where does it change?',
    chart: { kind: 'chart', form: 'trend', title: 'Riders on a ferry, in thousands', along: [...YEARS], values: [20, 25, 50, 55, 30], step: 10 },
    example: `
> The shape: up for 30 years, then down.
> With numbers: “It rose from 20,000 riders in 1980 to 55,000 in 2010, and fell to 30,000 by 2020.”
> Where it bends: “Most of the rise came between 1990 and 2000.”
> A point halfway between the lines for 50 and 60 is at 55.
> “It changed a lot” would be true, and it would tell nobody anything.`,
    make: {
      choose: [['steepest', (r) => {
        const v = r.pick(CLIMBS), rise = [0, 1, 2, 3].map((i) => v[i + 1] - v[i]), at = rise.indexOf(Math.max(...rise)), span = (i: number) => `Between ${YEARS[i]} and ${YEARS[i + 1]}`
        return { scene: { chart: visits(v) }, ask: 'In which ten years did the number of visitors rise the most?', options: four(span(at), [0, 1, 2, 3].filter((i) => i !== at).map((i): [string, string] => [span(i), `It rose by ${rise[i]},000 then. The steepest part of the line is somewhere else.`])), why: `The line is steepest there: up by ${rise[at]},000 in ten years.` }
      }]],
      number: [whole('how-much', 'thousand', (r) => {
        const v = r.pick(CLIMBS), i = r.int(0, 3), j = r.int(i + 1, 4), n = v[j] - v[i]
        return { scene: { chart: visits(v) }, ask: `By how many thousand did the number of visitors rise from ${YEARS[i]} to ${YEARS[j]}?`, value: n, slips: [[v[j], `That’s all of ${YEARS[j]}. Take ${YEARS[i]} away from it.`], [v[j] + v[i], 'That adds the two years. A rise is the gap between them.'], [n * 1000, 'The box is in thousands already.']], why: `${v[j]} − ${v[i]} = ${n}. A point halfway between two lines is worth 5 more than the lower one.` }
      })],
    },
    items: `
@choose says-most reindeer
| 1944 | 29 reindeer
| 1963 | About 6,000
| 1966 | 42
? Which sentence describes the change best?
= The herd grew from 29 to some 6,000 in 19 years, then fell to 42 in three
- The herd went up a great deal, and then it went down again by a great deal ~ That’s the shape. It has no number and no year in it.
- There were 29 reindeer, then 6,000 reindeer, and then 42 reindeer on the island ~ The numbers are there, with no years. Was it a week, or a century?
- The herd ate too much of the lichen on the island, and starved in a hard winter ~ That says why. The question is what the numbers do.
> Shape, numbers, years. Each one can be checked against the table.
@wrong flat own
Letters mailed in Lorne each day:
| 2000 | 900
| 2005 | 880
| 2010 | 400
| 2015 | 390
? Which sentence doesn’t fit the numbers?
= It fell steadily, by about the same amount each time.
- It fell by more than half between 2000 and 2015. ~ From 900 to 390.
- Most of the fall came between 2005 and 2010. ~ 480 of it.
- Since 2010 it has hardly moved. ~ From 400 to 390.
> It’s level, then a drop, then level. A “steady” fall loses about the same in each stretch.
@wrong peak own
Ice cream sold at a stand:
| May | 200
| June | 350
| July | 500
| August | 450
? Which sentence says something that the numbers don’t?
- Sales peaked in July. ~ 500 is the highest.
- August was better than June. ~ 450 is more than 350.
= By August people had grown tired of ice cream.
- They more than doubled from May to July. ~ From 200 to 500.
> The numbers dip a little. They don’t say what people felt, or whether it rained.
@sure slower own
Sales went up by 100 in the first year, by 60 in the second and by 20 in the third.
? Sales fell in the third year.
= false
> They still went up, only by less. “Growing more slowly” isn’t the same as “falling”.
@sure two-points own
? With only two years on a graph, you can tell that something rose steadily.
= false
> You know where it started and where it ended. In between it may have shot up and dropped.
@all needs own
? What makes a sentence about a graph easy to check?
= The years it covers
= A number at each end
= The unit
- The word “significantly” ~ It sounds exact. Nobody can check it.
> Someone with the graph in front of them should be able to put a finger on each part of your sentence.
@order say-it own
? Put this description of a graph in order, from the big shape to the small detail.
+ Between 1950 and 2020 the town grew
+ It went from 5,000 people to 48,000
+ Most of that came after 1990
+ The one dip was in 1974, when the mill closed
> Someone who stops after the first line already has the main thing. Each line after it is finer.`,
  }),
  skill({
    id: 'src.share', title: 'How many, or how many for its size', facts: 'eagles own',
    idea: 'A big place has more of nearly everything. So before you say that one place has “more”, ask: more in all, or more for each person? To compare fairly, divide by the size: per person, per 1,000, percent. Then say which of the two you mean, since they can point opposite ways.',
    hint: 'Is one of the two places much bigger? Then divide by its size before you compare.',
    example: `Library cards in two towns:
| | People | Cards
| Teval | 50,000 | 10,000
| Orland | 5,000 | 2,000
> In all, Teval has more: 10,000 to 2,000.
> For its size, Orland does. 2,000 of 5,000 is 40%, and 10,000 of 50,000 is 20%.
> “More cards” is right for Teval. “People there are more likely to have a card” is right for Orland.`,
    make: {
      number: [whole('percent', '%', (r) => {
        const [a, b] = r.shuffle(TOWNS), size = r.pick([200, 400, 500, 800, 1000]), part = r.pick([10, 15, 20, 25, 30, 35, 40, 60, 75]), n = size * part / 100, other = r.pick([1500, 2500, 3000]), m = r.pick([240, 330, 450])
        return { scene: { text: ['Students who walk to school:'], rows: [['', 'All', 'Walk'], [a, big(size), big(n)], [b, big(other), big(m)]] }, ask: `What percent of the students in ${a} walk?`, value: part, slips: [[n, 'That’s how many walk. The question is how many out of each 100.'], [100 - part, 'That’s the share of those who don’t walk.']], why: `${big(n)} ÷ ${big(size)} is ${n / size}, which is ${part}%.` }
      })],
      predict: [['fair', (r) => {
        const [a, b] = r.shuffle(TOWNS), [p, q] = r.pick([[10, 25], [20, 30], [15, 40], [20, 45], [25, 35], [30, 10], [40, 15], [35, 20]]), wide = r.pick([4000, 6000, 8000]), few = r.pick([200, 400, 600]), x = wide * p / 100, y = few * q / 100
        return { scene: { text: ['People who grow some of their own food:'], rows: [['', 'People', 'Growers'], [a, big(wide), big(x)], [b, big(few), big(y)]] }, ask: 'In which town is a person more likely to grow food?', options: [opt(a), opt(b)].map((o, i) => ((p > q) === (i === 0) ? good(o.text) : { ...o, why: i === 0 ? `It has more growers because it has more people. Out of each 100 there it’s ${p}.` : `Being small doesn’t make the share big. Out of each 100 there it’s ${q}.` })), then: `In ${a} it’s ${p} of every 100 people. In ${b} it’s ${q}.`, why: `${big(x)} of ${big(wide)} is ${p}%, and ${big(y)} of ${big(few)} is ${q}%.` }
      }]],
    },
    items: `
@wrong pairs eagles
Bald eagle pairs known to be nesting in the lower 48 states:
| 1963 | 417
| 2007 | 9,789
? Which sentence goes past the numbers?
- There were over 20 times as many in 2007 as in 1963. ~ 417 × 20 is 8,340, and 9,789 is more.
- About 9,400 pairs were added. ~ 9,789 − 417 is 9,372.
- The number in 1963 was under 500. ~ It was 417.
= They went up by about 200 pairs in each year between.
> 200 a year is the average. With only two years, you can’t tell which ones were fast and which were slow.
@wrong crime own
The city of Vasby has 900,000 people and 1,800 stolen bikes a year. The village of Marden has 500 people and 5.
? Which sentence isn’t fair to the numbers?
- More bikes are stolen in Vasby. ~ 1,800 to 5.
= Your bike is safer in Marden, since only 5 were stolen there.
- For their size, Marden has more thefts than Vasby. ~ 1 for every 100 people, to 1 for every 500.
- With only 5, one more theft would change Marden’s rate a lot. ~ From 5 to 6 is a jump of a fifth.
> With 500 people, 5 thefts is a lot. Divide by the people first, and then compare.
@sure both-up own
? The number of poor people in a country can go up while the share of poor people goes down.
= true
> If the whole country grows fast enough. 20 of 100 is 20%, and 30 of 300 is 10%.
@sure per own
? “Per person” and “in all” can’t put places in a different order.
= false
> A big place can come first in all, and near the end per person.
@all divide own
? Which questions need a share, and not a total?
= Do people in this town read more than people in that one?
= In which town is a rider more likely to be hurt on a bike?
- How many buses does the city have to buy? ~ It has to buy all of them. The total is what counts.
- How much water is left in the lake? ~ That’s one amount, with nothing to compare.
> A person’s chances or habits need a share. Divide by the ones it could happen to: books by people, and bike injuries by riders.
@all true-two own
| | Goals | Games
| Ana | 30 | 40
| Leo | 12 | 10
? Which are true?
= Ana has scored more goals
= Leo scores more in each game
- Ana is better by every measure ~ For each game, Leo is ahead: 1.2 to 0.75.
- Leo has played more games ~ 10 to 40.
> Say which measure you mean. Both players could be called the better one, by a different number.`,
  }),
  skill({
    id: 'src.cant', title: 'What the numbers can’t tell you', facts: 'reindeer own',
    idea: 'A table says what happened. It rarely says why. It can’t speak for years or places that aren’t in it, and an average hides who’s far above and far below. “The table doesn’t show that” can be a full answer, if you then say what you’d need in order to know.',
    hint: 'Is it in the rows? Or is it a reason, another year, another place, or a feeling?',
    example: `| Year | Visitors to the fort
| 2010 | 400
| 2020 | 900
> It shows that visitors more than doubled.
> It doesn’t show why. Maybe the fort got a new road, or maybe it stopped charging.
> It doesn’t show 2015. That could have been 300 or 2,000.
> To know why, you’d ask the visitors, or look at what changed in between.
> On a graph, look at where the side starts. If it starts at 90 and not at 0, a small gap looks big.`,
    make: {
      all: [['can-say', (r) => {
        const t = r.pick(TOWNS), [a, b, c] = until(r, (x) => { const v = [x.int(20, 90) * 10, x.int(20, 90) * 10, x.int(20, 90) * 10]; return new Set(v).size === 3 ? v : null }), up = c > a
        const yes = [good(`More people came in ${a > b ? 2000 : 2010} than in ${a > b ? 2010 : 2000}`), good(`Of these years, ${[2000, 2010, 2020][[a, b, c].indexOf(Math.max(a, b, c))]} had the most visitors`), good(`From 2000 to 2020 the number ${up ? 'rose' : 'fell'} by ${Math.abs(c - a)}`), good(`Of these years, ${[2000, 2010, 2020][[a, b, c].indexOf(Math.min(a, b, c))]} had the fewest visitors`)]
        const no = [opt(`About ${Math.round((a + b) / 20) * 10} people came in 2005`, '2005 isn’t in the table. Halfway in years needn’t be halfway in visitors.'), opt(`The number ${up ? 'rose' : 'fell'} because the price changed`, 'There’s no price in the table, and no reason.'), opt(`In 2030 it will be ${up ? 'higher' : 'lower'} still`, 'The table ends in 2020.'), opt('The visitors came from far away', 'It says how many. It doesn’t say from where.')]
        const k = r.int(2, 4)
        return { scene: { text: [`Visitors to a small museum in ${t}, by year:`], rows: [['2000', String(a)], ['2010', String(b)], ['2020', String(c)]] }, ask: 'Which can you say from the table alone?', options: [...r.shuffle(yes).slice(0, k), ...r.shuffle(no).slice(0, 5 - k)], why: 'Put a finger on the row, or the two rows, that show it. If there’s no such row, the table doesn’t say it.' }
      }]],
    },
    items: `
@choose cut-side own
A bar graph of two brands’ sales has its side start at 90, not at 0. The bars reach 95 and 100.
? What does that do to someone who only glances at it?
= It makes the bar for 100 look twice as tall as the one for 95
- It makes both of the bars look taller than they would from 0 ~ They’d look shorter, if anything. What’s bent is how they compare.
- It makes no difference, since the numbers are printed on the side ~ They are, but a glance goes to the bars.
- It makes the graph wrong, so nothing can be read off it ~ It can be read. You only have to look at the side first.
> 10 above the line against 5 above it. The real gap is about 5%. Read where the side starts.
@wrong reindeer-why reindeer
| 1963 | About 6,000 reindeer
| 1966 | 42 reindeer
? Which one can’t be learned from these two rows?
- Nearly all of them were gone within three years. ~ 6,000 down to 42.
- Fewer than 50 were counted in 1966. ~ 42 were.
= They starved after they had eaten the lichen.
- The herd had been over 100 times as big. ~ 42 × 100 is 4,200.
> A scientist worked that out by going there, and others have argued over it since. The two numbers only tell you to go and look.
@wrong average own
“The average pay at the firm is $80,000.”
? Which one can’t you tell from that?
= Most people there earn about $80,000.
- If the pay were shared out evenly, each would get $80,000. ~ That’s what an average means.
- With 10 workers, the pay comes to $800,000. ~ 10 × 80,000.
- Someone there earns $80,000 or more. ~ They can’t all be below their average.
> Nine could earn $40,000 and the owner $440,000. That’s the same average.
@sure together own
Towns with more storks have more babies.
? That shows that storks bring babies.
= false
> Two things that rise together may both follow a third. Big villages have more roofs for storks, and more families.
@sure not-shown own
The question: “Does the graph tell you why sales fell?” The answer: “No. It shows only how much they fell. You’d have to ask the buyers.”
? That’s a full answer.
= true
> It says what the graph leaves out, and what you’d need in order to know. “No” by itself would be half of it.
@all need own
A table shows that a school’s test scores rose after it got new computers.
? What would help you find out whether the computers did it?
= Scores at a similar school that got none
= What else changed at the school that year
- The price of the computers ~ That tells you whether it was worth it, once you know that it worked.
- Another copy of the same table ~ It would say the same thing again.
> You need something to compare with, and a look at the other things that could have done it.
@order sure-less own
A graph shows rain in one town from 2000 to 2020.
? Put these in order, from the one you can be surest of to the one you can be least sure of.
+ How much rain fell in 2010
+ How much fell in the town in 2021
+ How much fell in 2021 in another country
> The first is on the graph. The second is a guess one step past its end. The third is two steps past.
@predict dry own
A table shows that ice cream sales and swimming accidents both rise in July.
? Would fewer people get hurt if ice cream were banned?
= No, since the heat would still bring people to the water
- Yes, since the two go up and down together ~ They both follow a third thing. Ask what else July brings.
< People would go on swimming on hot days, with no ice cream after.
> Hot days sell ice cream, and hot days fill the lake. The table shows two things moving together, and leaves out the heat.`,
  }),
] }
