// Cause, and numbers that were picked: what else could explain it, what to
// compare with, cherry-picked stretches, and charts that shout.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import type { Rng } from '../../../engine/rng.ts'
import { apart } from '../slips.ts'

const YEARS = [2019, 2020, 2021, 2022, 2023, 2024] as const
const THINGS = [['Tickets sold at a small theater', 'tickets'], ['Books lent by a library', 'books'], ['Riders on a ferry each day', 'riders'], ['Bikes sold by a shop', 'bikes']] as const
/** A bar chart whose side starts high: how much taller one bar looks, and how much bigger it is. */
function cutBars(r: Rng) {
  const [title, unit] = r.pick(THINGS), base = r.pick([80, 90, 180, 280]), step = base === 80 || base === 90 ? 2 : 4, low = r.int(1, 2), looks = r.int(2, 5), high = low * looks
  const a = base + low * step, b = base + Math.min(high, 8) * step
  return { title, unit, base, step, a, b, looks: (b - base) / (a - base), more: Math.round((b - a) / a * 100), chart: { kind: 'chart', form: 'bars', title, step, base, along: ['Last year', 'This year'], values: [a, b] } satisfies Diagram }
}

export const CAUSE: Unit = { title: 'Causes and picked numbers', skills: [
  skill({
    id: 'logic.cause', title: 'Together isn’t because', facts: 'cause storks own',
    idea: 'Two things go up and down together. That can mean the first causes the second. It can also mean the second causes the first, or that some third thing moves both, or that it’s chance. Ice cream sales and drownings rise together. Ice cream isn’t drowning anyone: it’s summer. So before you believe a “because”, try the other three on for size. Often one of them fits better.',
    hint: 'Try four stories: this causes that, that causes this, something else causes both, chance.',
    example: `| Seen | In 17 countries of Europe, more storks went with more babies
| Storks bring babies | No
| Babies bring storks | No
| Something else | Bigger countries have room for more storks, and for more people
| Chance | Could be, with only 17 countries
> “Something else” does the job, and it can be checked.
> Compare countries of about the same size and see if the link is still there.`,
    items: `
@all shoes cause
Children with bigger feet read better.
? What could explain that?
= Older children have both
- Reading makes feet grow ~ Nobody would bet on it.
- Big shoes help you read ~ Then we’d hand out shoes.
- There’s no link, since it sounds silly ~ The link is real. It’s the “because” that isn’t.
> Age moves both. Look at children of one age, and the link should go away.
@all fire cause
The more firefighters at a fire, the more damage there is.
? Which stories make sense?
= Big fires bring more firefighters and do more damage
- Firefighters cause most of the damage ~ Sending fewer wouldn’t make a big fire small.
= Some water damage comes with putting it out
- It’s chance, since it can’t be cause ~ You’d see this over thousands of fires.
> A big fire brings more crews and burns more. And the water they spray does some harm of its own.
@all sleep-grades own
Students who sleep more get better grades.
? Which of these could be behind it?
= Sleep helps them learn
= Having less trouble with schoolwork lets them sleep
= A calm home helps with both
- Grades are handed out in the morning ~ The hour has nothing to do with it.
> Three good stories, and one number can’t choose between them.
@all check-dogs own
People with dogs walk more than people without.
? What would help show that the dog is the reason?
= Watching how much people walk before and after they get one
- Asking dog owners if they like walking ~ They may have liked walking before the dog came.
- Counting how many people have dogs ~ It doesn’t tell you what they’d do without one.
= Looking at people whose dog goes away for a month
> People who like walking may be the ones who get dogs. Before and after gets around that.
@wrong backward cause
“Places with more windmills have more wind. So windmills make wind.”
? Which reply is mistaken?
- People build windmills where it’s windy. ~ That’s it: the arrow points the other way.
= Then taking windmills down would calm the weather.
- Windy places and windmills do go together. ~ True. That much is right.
- You could look at the wind before one was built. ~ That would settle it.
> The link is real, and the arrow’s backward.
@wrong tutor own
Students who go to the help room have lower grades than students who don’t.
? Which conclusion is wrong?
- Students who need help are the ones who go. ~ That’s very likely the reason.
- You could compare each student before and after. ~ Good idea.
- Grades are lower in the group that goes. ~ That’s what was seen.
= The help room is bringing grades down.
> Firefighters turn up at fires, too. They didn’t start them.
@wrong chance own
Someone lined up 1,000 lists of numbers and found that cheese eaten and films made went up and down together for ten years.
? Which reply misses something?
- With 1,000 lists, some will match by luck. ~ Right. There are nearly half a million pairs.
= Ten years in a row can’t be luck.
- See if it keeps matching for the next ten. ~ A good test.
- What would the reason be? ~ A good question to ask.
> Look at enough pairs and you’ll find one that fits beautifully and means nothing.
@wrong umbrella cause
On days when more people carry umbrellas, more cars have their lights on.
? Which thought is mistaken?
- Rain is behind both. ~ That’s the simplest story.
- On a dry day you’d see few of either. ~ Yes, and you could go and check.
- The two really do go together. ~ They do. That part’s right.
= If nobody carried one, the lights would go off.
> Take away the umbrellas and it’s still raining.
@choose third cause
Ice cream sales and sunburns rise in the same weeks.
? What’s the likeliest reason?
= Sunny weather is behind both
- Ice cream makes skin burn ~ You could check that indoors.
- People with sunburn want ice cream ~ A few may, not enough to move the sales.
- It happens by chance ~ It happens every summer.
> The third thing is often the weather, age, money, or how many people there are.
@choose piano own
Students who play the piano do better in math.
? Which finding would make “piano helps math” most believable?
= Those given lessons by coin toss pulled ahead
- Many great mathematicians played the piano ~ Many didn’t. Those are easy to leave out.
- Piano teachers say so ~ They may be right. It isn’t a test.
- The same link shows up in five other schools ~ The link isn’t in doubt. The reason is.
> A coin toss spreads money, parents and talent about evenly. So the piano is the main thing left to differ.
@order stories own
“Our sales went up after the new sign.” You want to be fair about it.
? Put these in order.
+ Make sure the rise is real
+ List other things that changed at the same time
+ Look at a shop that had those changes and no new sign
+ Say how much of it the sign can take credit for
> Checking the rise first saves you from explaining something that didn’t happen.
@order strength own
Put these in order, from the weakest reason to think A causes B to the strongest.
? Which comes first?
+ A and B were both high once
+ A and B rise and fall together for years
+ B changes soon after A does, again and again
+ B changes when A is handed out by coin toss
> The last one is an experiment. In the others, something else could be doing the work.`,
  }),
  skill({
    id: 'logic.compare', title: 'Compared with what?', facts: 'compare own',
    idea: 'It got better after you tried it. Would it have gotten better anyway? You can’t see that by looking at the one who tried. You need others, as alike as you can find, who didn’t. Best of all is to let chance decide who gets it: then the two groups differ in nothing but luck and the thing you’re testing. If the group that got nothing improved just as much, you have your answer.',
    hint: 'Take away what happened to the ones who didn’t get it.',
    example: `| | Before | After
| Used the app | 70 | 78
| Didn’t | 70 | 76
> The app’s users went up 8. That’s the ad.
> The others went up 6. So the app can only take credit for about 2.`,
    make: {
      number: [
        ['credit', (r) => {
          const a = r.int(50, 70), b = a + r.int(-3, 3), rest = r.int(2, 9), extra = r.int(1, 8)
          return { scene: { rows: [['Average score', 'Before', 'After'], ['Took the class', `${a}`, `${a + rest + extra}`], ['Didn’t', `${b}`, `${b + rest}`]] }, ask: 'About how many points can the class take credit for?', num: count(extra, 'points'), slips: apart(extra, [[rest + extra, 'That’s all they gained. The others gained some too, without the class.'], ...(a > b ? [[a + extra - b, 'Compare how much each group gained, not where they ended.'] as const] : [])]), why: `One group gained ${rest + extra} and the other ${rest}. ${rest + extra} − ${rest} = ${extra}.` }
        }],
        ['percent', (r) => {
          const n = r.pick([50, 100, 200]), m = r.pick([50, 100, 200].filter((x) => x !== n)), p = r.pick([60, 70, 80, 90]), q = p - r.pick([0, 10, 20]), x = n * p / 100, y = m * q / 100
          return { scene: { text: [`${n} plants got a new plant food, and ${x} grew flowers. ${m} got plain water, and ${y} did.`] }, ask: 'How many percentage points better did the plant food do?', num: count(p - q, 'points'), slips: apart(p - q, [...(Math.abs(x - y) !== p - q ? [[Math.abs(x - y), 'The groups aren’t the same size. Turn each into a percent first.'] as const] : []), ...(p !== p - q ? [[p, 'That’s the plant food alone. Take away what water did.'] as const] : [])]), why: `${x} of ${n} is ${p}%, and ${y} of ${m} is ${q}%. ${p === q ? 'It did no better at all.' : `The difference is ${p - q} points.`}` }
        }],
      ],
      predict: [
        ['cold', (r) => {
          const n = 200, rest = r.pick([70, 75, 80]), more = r.pick([-15, 0, 1, 2, 15]), x = n * (rest + more) / 100, y = n * rest / 100
          const right = more > 5 ? 'It may well help' : more < 0 ? 'It may do harm' : 'It’s too close to tell'
          const say = (t: string, why: string) => (t === right ? good(t) : opt(t, why))
          return { scene: { text: [`An ad says: “${rest + more}% of people who drank our tea were over their cold in a week!”`] }, ask: `In the same study ${n} people drank it and ${n} drank hot water. For hot water it was ${rest}%. What do you make of it?`, options: [say('It may well help', 'Most people get over a cold in a week. Compare with the hot water.'), say('It’s too close to tell', 'Look at the two percents again. They aren’t that close.'), say('It may do harm', more ? 'Look at which percent is bigger.' : 'The two percents are the same.')], then: `${x} of ${n} with tea, ${y} of ${n} with water.`, why: Math.abs(more) > 5 ? '15 points is a big gap for groups this size, though someone should try it again.' : 'The ad’s number is true. It’s the number beside it that tells you what it means.' }
        }],
      ],
    },
    items: `
@all fair-groups own
You want to test whether a new warm-up makes players faster.
? Which make for a fair comparison?
= Toss a coin for who gets it
= Time both groups on the same day
- Give it to whoever asks for it ~ The keen ones may improve more anyway.
- Give it to the slow ones ~ They’d probably improve anyway, after a bad start.
> You want the groups to be alike in everything but the warm-up.
@all toss compare
? What does choosing by coin toss do for you?
= It spreads things you didn’t think of over both groups
= It stops you from choosing the ones likely to do well
- It makes the groups exactly the same ~ Only about the same. Bigger groups come closer.
- It proves the idea is right ~ It makes the test fair. The idea can still fail it.
> You can’t list everything that matters. A coin doesn’t need the list.
@wrong placebo compare
Half the people in a test get a new pill and half get one with nothing in it. Nobody is told which.
? Which line is mistaken?
- Some people feel better just from taking a pill. ~ They do, so you need to see how the empty one does.
- Not telling them keeps hope the same in both halves. ~ Yes. That’s what it’s for.
= The empty pill is there to save money.
- If both halves improve the same, the pill isn’t doing it. ~ Right.
> The empty pill shows what happens with everything except the medicine.
@wrong street own
Crime fell 10% after a town put in new street lights.
? Which reply isn’t much use?
- Did it fall in towns without new lights? ~ That’s the comparison you need.
- Was it already falling before? ~ A good one to ask.
- Were the lights put where crime was worst that year? ~ Good. It may have dropped anyway.
= Were the lights bright?
> If crime fell 10% everywhere, the lights can’t take the credit, bright or not.
@wrong own-control own
You test a new keyboard: a week on the old one, then a week on the new one. You’re 6 words a minute faster.
? Which would leave the question open?
= Being happy with it and stopping there
- Going back to the old one for another week ~ If the gain goes away, it was the keyboard.
- Having a friend do it in the other order ~ That shows whether practice did it.
- Checking if you were getting faster before ~ Good. That’s the line you were already on.
> A week of practice could make anyone faster. You need something to compare with.
@choose need own
“80% of our students passed the driving test the first time!”
? Which number do you want beside it?
= How many pass the first time elsewhere
- How many students the school has ~ It matters a little. It doesn’t tell you if 80 is good.
- How many lessons they offer ~ That’s about the school, not the result.
- What share passed the second time ~ It’s about another group of people.
> If 85% pass everywhere else, 80% is a reason to look for another school.
@order trial own
? Put a fair test in order.
+ Say what you’ll measure
+ Tell people that, and find some willing to take part
+ Toss a coin for who gets the new thing
+ Measure both groups in the same way
+ Compare
> If you choose what to measure afterward, you’ll find something that went up.`,
  }),
  skill({
    id: 'logic.cherry', title: 'Picked cherries', facts: 'cherry own',
    idea: 'You can say something false with true numbers. Pick the best week, the worst year to start from, or the one test out of ten that came out right, and leave the rest in the drawer. That’s cherry-picking. The number you’re shown is fine. The question is how it was chosen. So ask: why this year? Why this group? What did the others say?',
    hint: 'Ask why it starts there, and what was left out.',
    example: `| Year | 2019 | 2020 | 2021 | 2022 | 2023
| Visitors | 900 | 400 | 600 | 700 | 800
> “Visitors have doubled since 2020!” True.
> “Visitors are down since 2019.” Also true.
> Each one picked its start. All five numbers together tell you what happened.`,
    make: {
      word: [
        ['since', (r) => {
          const [title, unit] = r.pick(THINGS), low = r.pick([200, 400, 500]), up = r.pick([20, 25, 50, 75, 100]), end = low * (1 + up / 100), top = end + r.int(1, 4) * low / 10
          // The low year can be any of the three in the middle. The years before it are all above where it ends.
          const at = r.int(1, 3), before = [[top], [top - low / 20, top], [top - low / 20, top, end + low / 25]][at - 1], after = [[0.3, 0.6], [0.4], []][at - 1].map((f) => Math.round(low + (end - low) * f)), v = [...before, low, ...after, end]
          const slips = v.slice(0, 4).flatMap((x, i): [string, string][] => (i === at ? [] : [[String(YEARS[i]), x > end ? `Since ${YEARS[i]} it’s down, from ${num(x)} to ${num(end)}.` : `Since ${YEARS[i]} it’s up only about ${Math.round((end - x) / x * 100)}%.`]]))
          return { scene: { rows: [['Year', ...YEARS.slice(0, 5).map(String)], [title, ...v.map(num)]] }, ask: `A headline says “Up ${up}%!” Which year did it start from?`, words: [String(YEARS[at])], slips, why: `${num(low)} to ${num(end)} is up ${up}%. ${YEARS[at]} was the lowest year of the five. Start a year sooner and the ${unit} are down.` }
        }],
      ],
      number: [
        ['drawer', (r) => {
          const per = r.pick([5, 10, 20]), k = r.int(1, 3), n = per * k * r.int(1, 2), hits = n / per
          return { scene: { text: [`Someone tests a coin for luck. With a fair coin, about 1 test in ${per} looks “lucky” by chance alone. They run ${n} tests.`] }, ask: 'About how many will look lucky, with a fair coin?', num: count(hits, 'tests'), slips: [[0, 'Chance alone will give you some.'], [n, `Only about 1 in ${per}.`]], why: `${n} ÷ ${per} = ${hits}. Show only ${hits === 1 ? 'that one' : 'those'} and the coin looks magic. That’s why you ask how many tests there were.` }
        }],
        ['true-change', (r) => {
          const [title, unit] = r.pick(THINGS), a = r.int(4, 9) * 100, pct = r.pick([5, 10, 15, 20]), e = a - a * pct / 100, dip = r.int(2, 3) * 100 - 50
          return { scene: { rows: [['Year', '2019', '2020', '2021', '2022', '2023'], [title, num(a), num(e - dip + 100), num(e - dip), num(e - 20), num(e)]], text: ['A report says the numbers have been going up since 2021.'] }, ask: 'By what percent are they down from 2019 to 2023?', num: count(pct, '%'), slips: [[a - e, `That’s how many ${unit}. Divide by the ${num(a)} it started from.`]], why: `${num(a)} to ${num(e)} is ${num(a - e)} fewer, and ${num(a - e)} ÷ ${num(a)} = ${pct}%. The report’s true, for the part it shows.` }
        }],
      ],
    },
    items: `
@all ask-start cherry
“Our team has won 80% of its games since March 3.”
? What should you ask?
= What happened just before March 3
= How many games that is
- What time the games start ~ That won’t tell you why March 3.
- Whether 80% is the same as four in five ~ It is.
> An odd starting date often has a loss right behind it.
@all fair-use own
? Which of these are picking cherries?
= Showing the two tests that worked and leaving out the six that didn’t
= Starting a chart in the one bad year
- Showing ten years and pointing at the best one ~ The others are there for anyone to see.
- Leaving out a page that got wet, and saying so ~ You’ve been told. That’s fair.
= Quoting “great” from a review that says “a great pity”
> Choosing isn’t the trouble. Hiding that you chose is.
@all prove cherry
A friend sends you five articles that all say the same thing.
? What does that show?
- That most experts agree ~ Your friend chose them. You don’t know what else is out there.
= That there are at least five such articles
- That the other side has nothing ~ You weren’t shown the other side.
- That the thing is true ~ Five can be wrong together, or copied from one.
> Search for the best article against it. If you can’t find a good one, that means more than the five.
@wrong drink own
A drink’s makers ran 20 small studies. One found that it helps memory. The ad quotes that one.
? Which line is wrong?
- One in 20 can turn up by luck. ~ Yes, that’s about what luck would do.
- The ad didn’t make the study up. ~ Right. It’s real.
- What the other 19 found matters more. ~ Yes.
= If one study found it, it helps memory.
> The study is real. The nineteen in the drawer are the news.
@wrong weather own
“It was freezing on Tuesday. So much for a warmer year!”
? Which reply gets it wrong?
- One day can’t tell you about a year. ~ Right.
= Tuesday counts more, since it’s the latest.
- What were the other 364 like? ~ That’s the question.
- A warm Wednesday wouldn’t prove the opposite either. ~ Right. It works both ways.
> You can find a day for any claim you like.
@choose why-ten own
A fund that’s 20 years old says: “Up 12% a year over the last 9 years!”
? Why might it say 9 and not 10?
= The tenth year back was a bad one
- Nine is a lucky number in finance ~ An ad picks a number for what it shows, not for luck.
- Nobody keeps money in a fund for ten years ~ Plenty of people do, and for longer.
- Ten years is too long to measure ~ It’s just as easy to look up.
> It could be innocent. Ask for ten, and see what they say.
@order all own
Someone shows you a striking number.
? Put these in order.
+ Ask where it starts and stops, and what else was measured
+ Look for the whole list
+ See if the claim still holds with everything in
> Honest numbers get through this without a scratch.`,
  }),
  skill({
    id: 'logic.charts', title: 'Charts that shout', facts: 'graph own',
    idea: 'You read a chart by looking, long before you read the numbers. So read in order: the title, the side, the bottom, and only then the bars. If the bars start at 90 and not at 0, one can look three times as tall when it’s only 4% more. A line chart may start higher up, since you read its slope. Watch for missing years, two sides with different steps, and pictures that grow both ways.',
    hint: 'Read the numbers on the side before you look at the bars.',
    example: `| Side of the chart starts at | 90
| Last year | 92
| This year | 96
| Looks | Three times as tall
| Is | About 4% more
> The part of the bar you see is 2 last year and 6 this year.
> The numbers are true. The picture isn’t.`,
    make: {
      number: [
        ['really', (r) => {
          const c = cutBars(r)
          return { scene: { chart: c.chart }, ask: 'How many percent more is this year than last year, to the nearest whole percent?', num: count(c.more, '%'), slips: apart(c.more, [[(c.looks - 1) * 100, `That’s what it looks like. The side starts at ${c.base}, so read the numbers.`], [c.b - c.a, `That’s how many ${c.unit} more. Divide by last year’s ${c.a}.`]]), why: `${c.a} to ${c.b} is ${c.b - c.a} more, and ${c.b - c.a} ÷ ${c.a} is about ${c.more}%. It looks ${c.looks} times as tall because the side starts at ${c.base}.` }
        }],
        ['looks', (r) => {
          const c = cutBars(r)
          return { scene: { chart: c.chart }, ask: 'How many times as tall does this year’s bar look?', num: count(c.looks, 'times'), slips: [], why: `The side starts at ${c.base}. So you see ${c.a - c.base} of last year and ${c.b - c.base} of this year: ${c.looks} times as tall, for ${c.more}% more.` }
        }],
        ['picture', (r) => {
          const k = r.int(2, 5), [thing, n] = r.pick([['coins', 10], ['trees', 20], ['bottles', 100], ['houses', 50]] as const)
          return { scene: { text: [`A chart shows ${n} ${thing} as one picture. For ${num(n * k)}, it draws the picture ${k} times as tall and ${k} times as wide.`] }, ask: 'How many times as much ink does the big one take?', num: count(k * k, 'times'), slips: [[k, `It’s ${k} times as tall, and ${k} times as wide as well.`], ...(k > 2 ? [[2 * k, `Multiply: ${k} × ${k}.`] as const] : [])], why: `${k} × ${k} = ${k * k}. The number is ${k} times as big and the picture is ${k * k} times as big. Drawing ${k} small ones would be fair.` }
        }],
      ],
      predict: [
        ['zero', (r) => {
          const c = cutBars(r)
          return { scene: { chart: c.chart, text: ['The side is about to be redrawn to start at 0.'] }, ask: 'What will the two bars look like then?', options: [good('Almost the same height'), opt(`This year’s ${c.looks} times as tall, as now`, 'Bars from 0 show the real sizes, and those are close.'), opt('Last year’s will be the taller one', 'This year is still a little more.')], then: `They stand for ${c.a} and ${c.b}. From 0, that’s ${c.more}% taller.`, why: 'A bar is read by its length, so a bar chart should start at 0.' }
        }],
      ],
    },
    items: `
@all bar-line graph
? When is it fair for a chart’s side not to start at 0?
= A line of body temperature over a day
- Bars for the number of votes in a class ~ You compare bars by length, so they need the 0.
= A line of a town’s temperature in degrees Fahrenheit
- Bars for how much each club raised ~ The eye measures a bar from its foot, so that has to be 0.
> A line is read by its slope and its ups and downs. A bar is read by how long it is.
@all tricks graph
? Which of these can make a chart mislead, with every number true?
= Skipping two years on the bottom and not saying so
= Making a small change fill the whole side
= Tilting a pie so the front slice looks bigger
- Writing the numbers above the bars ~ That helps the reader.
> The numbers can be right while the picture tells you something else.
@all look graph
A chart in an ad looks dramatic.
? What do you check first?
= Where the side starts
= What the steps along the bottom are
- What colors were used ~ They can set a mood, but look at the numbers first.
- How big it’s printed ~ A big chart can be a fair one, and a small one can mislead.
= What’s being counted
> It takes ten seconds and saves you from most tricks.
@wrong total own
A company shows a chart of “all customers we’ve ever had”. It goes up every year.
? Which reading is wrong?
- It can’t go down, whatever happens. ~ Right. It only ever adds.
- I’d like to see new customers each year. ~ Yes, that would show how it’s going.
= The company is doing better each year.
- It could rise in a terrible year too. ~ Yes, by one customer.
> A running total goes up even when the business is shrinking. Look at how steep it is, or ask for each year.
@wrong two-sides graph
A chart has prices on the left side, from 0 to 10, and rainfall on the right, from 40 to 50. The two lines lie on top of each other.
? Which conclusion is wrong?
= Prices and rain are about equal.
- Someone chose those two sides. ~ They did, and that’s what makes the lines meet.
- With other sides, the lines would be apart. ~ Yes. Try it.
- They may move together, or may not. ~ You’d have to look at the numbers.
> With two sides you can make almost any two lines meet.
@order read own
? Put these in order, the way to read any chart.
+ Read the title: what’s being counted?
+ Read the side: where does it start, and in what steps?
+ Then read along the bottom: is anything missing?
+ Now look at the shape
> The shape shouts first. Make it wait.`,
  }),
] }
