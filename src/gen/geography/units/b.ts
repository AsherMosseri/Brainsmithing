// People: births, deaths and doubling, a population read by its ages, the big
// change from many births and deaths to few, and why people move.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { by, sum } from '../help.ts'

const AGES = ['0–19', '20–39', '40–59', '60–79', '80+']
const ages = (values: readonly number[]): Diagram => ({ kind: 'chart', form: 'bars', title: 'Percent of people in each age group', along: AGES, values: [...values], step: 10 })

export const PEOPLE: Unit = { title: 'People', skills: [
  skill({
    id: 'geo.growth', title: 'Growing and doubling', facts: 'wpp vital seventy own',
    idea: 'Leave moving out of it, and a population grows by its births minus its deaths. Both are counted for each 1,000 people in a year. With 30 births and 10 deaths it grows by 20 per 1,000, which is 2%. That sounds small, but it’s 2% of a bigger number each year. To see how fast it doubles, divide 70 by the percent. At 2% it takes about 35 years, less than half a lifetime.',
    hint: 'Births minus deaths, per 1,000. Then 70 divided by the percent.',
    example: `| 2022, per 1,000 | Births | Deaths
| Niger | 42 | 9
| World | 17 | 8
| Japan | 6 | 13
> Niger: 42 − 9 = 33 per 1,000, or 3.3% a year. 70 ÷ 3.3 is about 21 years to double.
> Japan has more deaths than births, so without people moving in, it shrinks.`,
    make: {
      number: [
        sum('rate', 1, '%', (r) => { const d = r.int(5, 14); return { d, b: d + r.int(3, 32) } }, ({ b, d }) => (b - d) / 10, ({ b, d }, v) => ({
          scene: { text: [`In one year a country has ${b} births and ${d} deaths for each 1,000 people. Nobody moves in or out.`] }, ask: 'By what percent does it grow that year?',
          slips: [[b - d, 'That’s per 1,000. A percent is per 100.'], [b / 10, 'That’s births alone. Take the deaths away.'], [(b + d) / 10, 'Deaths take people away, so subtract them.']],
          why: `${b} − ${d} = ${b - d} more people per 1,000. Per 100, that’s ${v}%.` })),
        sum('double', 0, 'years', (r) => ({ g: by(r, 0.5, 3.8, 0.1) }), ({ g }) => 70 / g, ({ g }, v) => ({
          scene: { text: [`A country grows by ${g}% a year, and keeps doing so.`] }, ask: 'Using the rule of 70, about how many years does it take to double?',
          slips: [[100 / g, 'Each year’s growth is on top of the last, so it gets there sooner.'], [70 * g, 'Faster growth means less time. Divide.']],
          why: `70 ÷ ${g} is ${v} years.` })),
        sum('later', 0, 'million', (r) => ({ p: r.int(2, 30), t: r.pick([20, 25, 30, 35]), k: r.int(2, 4) }), ({ p, k }) => p * 2 ** k, ({ p, t, k }, v) => ({
          scene: { text: [`A country of ${p} million people doubles every ${t} years.`] }, ask: `If that never changed, how many million would it have after ${t * k} years?`,
          slips: [[p * 2 * k, `It doubles ${k} times, and each time it’s the new number that doubles.`], [p * (k + 1), `That adds ${p} million each time. It doubles what’s there.`]],
          why: `${t * k} years is ${k} doublings: ${Array.from({ length: k + 1 }, (_, i) => p * 2 ** i).join(', ')}. So ${v} million.` })),
      ],
    },
    items: `
@all shrinks wpp vital
? A country has more deaths than births this year. Which of these could also be true of it?
= It has many old people
= Its total still grows, since people move in
= Its people live long, healthy lives
- Each woman there has five children, and has for decades ~ Then births would far outnumber deaths.
> Japan had about twice as many deaths as births in 2022, and some of the longest lives anywhere. Deaths depend on how many old people there are, as well as on how healthy they are.
@wrong momentum wpp
On average, a population holds steady in the long run when each woman has about 2.1 children.
? A country with many young people drops to 2.1 children this year. Which line is wrong?
- In time, its numbers level off. ~ Right. That’s what 2.1 leads to.
= It stops growing at once.
- Its big group of young people still has children to come. ~ Right, and that’s what keeps it growing.
- The number is a bit over 2, since some children don’t live to grow up. ~ Right. Two alone wouldn’t quite do it.
> Many future parents are already born. The UN says that most of the world’s growth from now to 2054 comes from that alone.
@sure peak wpp
? The UN’s 2024 forecast has the world’s population growing on and on past 2100.
= false
> It expects a peak of about 10.3 billion in the 2080s, and then a slow fall. It’s a forecast, so the date can move.
@predict one-percent seventy own
Town A grows 1% a year. Town B grows 3% a year. Both have 10,000 people.
? After 70 years, about how many times as big as Town A is Town B?
- 3 times ~ That’s how the two rates compare. The gap between the towns grows every year.
= 4 times
- 9 times ~ Count doublings: A doubles once, B about three times.
< A doubles once, to about 20,000. B doubles about three times, to about 80,000.
> Three doublings make 8, not 3 or 6. Small differences in a rate turn into big ones, given time.
@all since-2022 vital
In 2022, the U.S. had about 11 births and 10 deaths for each 1,000 people.
? What follows from that alone?
= Without people moving in, it would have grown by about 0.1%
= Births were just ahead of deaths
- Its population was shrinking ~ Births were ahead, if only just.
- Few people moved there ~ These numbers don’t count moving at all.
> 11 − 10 = 1 per 1,000. Whatever else it grew by came from people moving in.`,
  }),
  skill({
    id: 'geo.pyramid', title: 'Reading a country by its ages', facts: 'agegroups depend momentum vital own',
    idea: 'Stack a country’s people by age, youngest at the bottom, and you can read its past and future. A wide bottom means many births, and more schools needed soon. A narrow bottom with a bulge above it means births fell, and in 30 years the bulge will be old. A dent can be a war, a famine, a sickness or people who left. The children of 2026 are the workers of 2046, so much of the future is already counted.',
    hint: 'Find the widest part, then slide it up by 20 years.',
    example: `| 2022 | Niger | Japan
| Under 15 | 47% | 12%
| 15 to 64 | 50% | 59%
| 65 and over | 3% | 29%
> Niger has about 100 children and old people for each 100 of working age. Nearly all of them are children.
> Japan has about 70, and most of them are old. A similar count, and very different needs.`,
    make: {
      number: [
        sum('lean', 0, 'per 100', (r) => { const young = r.int(12, 45), old = r.int(3, 28); return { young, old } }, ({ young, old }) => 100 * (young + old) / (100 - young - old), ({ young, old }, v) => ({
          scene: { rows: [['Under 15', `${young}%`], ['15 to 64', `${100 - young - old}%`], ['65 and over', `${old}%`]] }, ask: 'How many people under 15 or over 64 are there for each 100 people aged 15 to 64?',
          slips: [[young + old, 'That’s out of 100 people of all ages. Divide by the ones aged 15 to 64.'], [100 * young / (100 - young - old), 'That leaves out the old.'], [100 * old / (100 - young - old), 'That leaves out the children.']],
          why: `${young} + ${old} = ${young + old}, and ${young + old} ÷ ${100 - young - old} × 100 is ${v}. It’s called the dependency ratio.` })),
      ],
      predict: [['shape', (r) => {
        const kind = r.int(0, 2), values = kind === 0 ? r.pick([[50, 30, 15, 5, 0], [55, 25, 15, 5, 0], [45, 35, 15, 5, 0]]) : kind === 1 ? r.pick([[15, 20, 30, 25, 10], [15, 20, 25, 30, 10], [15, 25, 30, 25, 5]]) : r.pick([[25, 25, 25, 20, 5], [25, 25, 25, 15, 10], [25, 25, 20, 20, 10]])
        const grow = 'It grows fast, and needs many more classrooms', fall = 'Births stay low, and far more people need care in old age', flat = 'It changes little, with about as many children as now'
        const say = (k: number, text: string, why: string) => (kind === k ? good(text) : opt(text, why))
        return { scene: { chart: ages(values) }, ask: 'If families stay the size they are, and few people move, what do the next 20 years bring?', options: [say(0, grow, kind === 1 ? 'There are few children now, so there will be few parents.' : 'The young groups are no bigger than the ones above them.'), say(1, fall, kind === 0 ? 'Few of its people are near old age.' : 'The groups about to turn 60 are no bigger than the younger ones.'), say(2, flat, kind === 0 ? `${values[0]}% of its people are under 20, and soon they’ll have children of their own.` : `Only ${values[0]}% are under 20, and the biggest groups are growing old.`)], then: kind === 0 ? 'Today’s many children become many parents.' : kind === 1 ? 'The big groups move up into old age, with small ones behind them.' : 'Each group is replaced by one of about its own size.', why: 'Slide every bar one step to the right, and 20 years have gone by. Those people are already born. Only the new first bar is a guess.' }
      }]],
    },
    items: `
@all bulge own
A town’s biggest age group is 50 to 64.
? What’s likely to be needed there in 15 years, if few people move?
= More doctors who treat old people
= Homes without stairs
= Buses for people who’ve stopped driving
- A second elementary school ~ That takes many people having children, and the biggest group here is past it.
> The bulge moves up a step at a time, and what it needs moves with it.
@wrong dent own
? A country’s ages show a dent: few people who are now 76 to 80. Which explanation doesn’t work?
- A war or a famine back then, with few births ~ It works. The ones never born leave a dent that moves up with time.
- Many young adults left the country years ago ~ It works. The people who left are missing at that age.
- A sickness that took many of that group as babies ~ It works too, sadly.
= Fewer children are being born there this year
> This year’s births are at the very bottom. A dent stays with the people it happened to.
@predict workers own
A country’s births fell by half about ten years ago, and have stayed low since.
? What happens to the share of its people who are of working age, over the years to come?
= It goes up for a while, then down later
- It drops right away ~ The children who weren’t born wouldn’t be working yet.
- Nothing, since only children are affected ~ Shares are parts of one whole. Fewer children makes the rest a bigger share.
< With fewer children and not yet many old people, most of the country can work.
> Some countries grew rich in those years. It’s a window, though: later those workers are old, with fewer behind them.
@sure same-ratio agegroups depend
? Two countries that both have 70 people too young or too old to work for each 100 who can must spend on the same things.
= false
> In one they may be mostly children, who need schools. In the other they may be mostly old, who need pensions and care.
@order oldest agegroups vital
? In 2022, Canada, Egypt and Niger were very unlike in age. Put them in order by their share of children, highest first.
+ Niger, with 42 births a year per 1,000 people
+ Egypt, with a third of its people under 15
+ Canada, with more people over 64 than under 15
> Niger had about 47% under 15, Egypt 33% and Canada 16%.`,
  }),
  skill({
    id: 'geo.transition', title: 'From many births to few', facts: 'dtm fewer vital own',
    idea: 'For most of history, families had many children and many died, so numbers hardly grew. Then came better food, clean water and vaccines, and deaths fell first. Families kept having many children for a while, and the population shot up. Once parents saw that their children would live, and more girls went to school, births fell too. It took Britain about a century to go from more than six children to fewer than three. Iran took about ten years.',
    hint: 'Deaths fall first. The gap before births follow is the boom.',
    example: `| Per 1,000 a year | Births | Deaths
| Long ago | 40 | 38
| Deaths fall | 38 | 15
| Births follow | 20 | 8
| Both low | 11 | 10
> The gap is 2, then 23, then 12, then 1. The boom is in the middle.
> This is called the demographic transition.`,
    make: {
      number: [
        sum('widest', 0, 'per 1,000', (r) => { const d0 = r.int(32, 38), b0 = d0 + r.int(1, 4), b1 = b0 - r.int(0, 3), d1 = r.int(13, 16), b2 = r.int(16, 21), d2 = r.int(8, 11), b3 = r.int(10, 13), d3 = r.int(8, 10); return { rows: [[b0, d0], [b1, d1], [b2, d2], [b3, d3]] as const, from: r.pick([1800, 1820, 1850]) } }, ({ rows }) => Math.max(...rows.map(([b, d]) => b - d)), ({ rows, from }, v) => { const gaps = rows.map(([b, d]) => b - d), at = gaps.indexOf(Math.max(...gaps)); return {
          scene: { rows: [['Per 1,000 people', 'Births', 'Deaths'], ...rows.map(([b, d], i) => [String(from + i * 50), String(b), String(d)])] }, ask: 'In the year when it grew the fastest, by how many people per 1,000 did births beat deaths?',
          slips: [[rows[0][0], 'That’s births alone. Take the deaths away.'], [gaps[2], 'Check the other years too. One of them has a wider gap.']],
          why: `The gaps are ${gaps.join(', ')}. The widest is in ${from + at * 50}, once deaths had fallen and births hadn’t: ${v}.` } }),
      ],
      choose: [['where', (r) => {
        // Where births hold steady they come down by 2 at most, so “births are dropping” fits only a real fall.
        const kind = r.int(0, 3), steady = r.int(0, 2), from = (all: readonly (readonly [number, number])[]) => r.int(...all[kind])
        const now = from([[39, 41], [38, 41], [17, 23], [11, 12]]), pair = [kind === 2 ? r.int(38, 43) : now + steady, now, from([[36, 39], [34, 39], [13, 17], [9, 11]]), from([[36, 38], [12, 17], [7, 9], [9, 11]])]
        const text = ['Deaths are still high, and so are births', 'Deaths have dropped, and births haven’t yet', 'Births are dropping, after deaths did', 'Both were low already, and still are'], why = ['Look at the deaths, then and now.', 'Look at whether births stayed up while deaths came down.', 'Look at births, then and now. Did they fall by a lot?', 'Look at the first column. Were both low 50 years ago?']
        return { scene: { rows: [['Per 1,000', '50 years ago', 'Now'], ['Births', String(pair[0]), String(pair[1])], ['Deaths', String(pair[2]), String(pair[3])]] }, ask: 'What’s going on in this country?', options: text.map((t, i) => (i === kind ? good(t) : opt(t, why[i]))), why: `Births went from ${pair[0]} to ${pair[1]}, and deaths from ${pair[2]} to ${pair[3]}. It ${['grows only slowly', 'is growing very fast', 'still grows, but more slowly than it did', 'has almost stopped growing'][kind]}.` }
      }]],
    },
    items: `
@order chain dtm fewer
? Put this story of a country in order.
+ Many are born and many die, so numbers hold steady
+ Clean water and vaccines come, and fewer children die
+ Parents see their children live, and have fewer
+ Births come down to meet deaths, and growth stops
> Deaths lead and births follow. The boom is the time between the two.
@all why-fewer fewer
? Which of these help explain why births fall?
= Most children now live to grow up
= More girls stay in school, and more women have paid work
= Children cost more to raise, and no longer bring in money
- People run out of room ~ Crowded countries have had high births, and roomy ones low.
> None of them works alone. In most places they came together.
@wrong boom dtm
? Someone explains the boom that comes when deaths fall. Which line is wrong?
- More people than before live to be adults. ~ Right. That’s the heart of it.
= Families suddenly started having more children than their grandparents did.
- For a time, births stay about where they were. ~ Right. Habits change more slowly than health.
- The faster births follow, the smaller the boom. ~ Right. It’s the gap that makes it.
> In a boom like this, births hardly rise. What changes is that far fewer children die.
@sure model-law dtm
? Every country goes through these stages at the same speed.
= false
> Britain took about a century to get from more than six children to fewer than three. Iran took about ten years.
@predict aid fewer own
A country cuts the deaths of small children by half in ten years. Someone worries: “Now there will be too many people for good.”
? What has usually come next?
= Births fall too, some years later
- Families have more children, since they’re healthier ~ The record runs the other way.
- Growth goes on at the same speed from then on ~ It has slowed nearly everywhere, once births followed.
< In country after country, families had fewer children once they could count on them living.
> It seems backward: saving children’s lives ends the boom. There’s a lag, and that’s when numbers jump.`,
  }),
  skill({
    id: 'geo.move', title: 'Why people move', facts: 'stock refugees remit short own',
    idea: 'People weigh what pushes them out against what pulls them somewhere else, and against what’s in the way: cost, a border, a language, family left behind. Most moves are short, and most people never leave their country at all. In 2024, about 4 in 100 people lived outside the country they were born in. Some have no real choice. A refugee has crossed a border to escape war or persecution, and most stop in the country next door.',
    hint: 'What pushes, what pulls, and what stands in between?',
    example: `| For a nurse in Manila | Which way
| Low pay at home | pushes
| Jobs in Dubai, and a cousin there | pull
| The fare, and children left behind | hold back
> The cousin matters more than you’d think. People tend to go where they know someone, so a few movers bring more.
> Money sent home goes the other way. It’s called a remittance.`,
    make: {
      number: [
        sum('after-year', 0, 'thousand', (r) => { const p = r.int(20, 90) * 10, n = p / 100; return { p, b: Math.round(n * r.int(9, 25) / 10), d: Math.round(n * r.int(6, 12) / 10), i: Math.round(n * r.int(3, 40) / 10) + 1, o: Math.round(n * r.int(3, 40) / 10) + 1 } }, ({ p, b, d, i, o }) => p + b - d + i - o, ({ p, b, d, i, o }, v) => ({
          scene: { rows: [['People in January', `${p},000`], ['Births', `${num(b * 1000)}`], ['Deaths', `${num(d * 1000)}`], ['Moved in', `${num(i * 1000)}`], ['Moved out', `${num(o * 1000)}`]] }, ask: 'How many thousand people live in this city at the end of the year?',
          slips: [[p + b - d, 'That leaves out the people who moved.'], [p + i - o, 'That leaves out births and deaths.'], [p + b - d - i + o, 'The ones who moved in add, and the ones who moved out take away.']],
          why: `${p} + ${b} − ${d} + ${i} − ${o} = ${v} thousand. As long as the city’s edge stays put, those are the only four ways its count can change.` })),
        sum('sent-home', 0, '$', (r) => ({ s: r.int(4, 20) * 25, f: r.int(3, 11), m: 12 }), ({ s, f, m }) => s * (100 - f) / 100 * m, ({ s, f }, v) => ({
          scene: { text: [`Someone working abroad sends $${s} home each month. The company that moves the money keeps ${f}%.`] }, ask: 'How many dollars reach the family in a year?',
          slips: [[s * 12, 'The company keeps its part first.'], [s * f / 100 * 12, 'That’s what the company keeps.'], [s * (100 - f) / 100, 'That’s one month.']],
          why: `${100 - f}% of $${s} arrives, 12 times: ${v.replace(/^(about )?/, '$1$')}. The fees are why families look so hard for a cheaper way to send.` })),
      ],
    },
    items: `
@all move-true stock refugees
? Which of these are true?
= Far more people were living outside their country of birth in 2024 than in 1990
= Most people live in the country they were born in
- Most refugees go to rich countries far away ~ Most stay in a neighboring country, and most hosts aren’t rich.
- Most people who flee a war cross a border ~ More of them flee to another part of their own country.
> 304 million people lived outside their country of birth in 2024. That’s about double the count in 1990, but still under 4 in 100.
@wrong which-push own
? Four reasons people gave for leaving a village. Which one is a pull?
- “The well dried up.” ~ That’s about where they were. It pushes.
- “There was no school past sixth grade.” ~ Something missing at home pushes.
= “My cousin’s factory was hiring.”
- “Our rent doubled.” ~ That pushes too.
> A pull is about the new place. The same move often has some of each.
@all follows remit own
Thousands of young adults leave a region for work abroad.
? What tends to follow back home?
= Families get money from them
= The people left are older on average
= Some skills are harder to find, such as nursing
- Births go up ~ The ones who’d be having children are the ones who left.
> It helps and it costs, both at once. The money can be huge: it was about 45% of Tajikistan’s economy in 2024.
@sure remit-aid remit
? In 2024, money that migrants sent to poorer countries added up to more than all foreign aid to them.
= true
> About $685 billion, by the World Bank’s count. That was more than aid and foreign companies’ investments together.
@predict barrier own short
Two towns are the same distance from a big city, with the same pay gap. From Town A, a cheap train runs every hour. From Town B, you change buses twice.
? Which town sends more people to the city?
= Town A
- Town B, since it has more reason to leave ~ The push is the same. What’s in the way isn’t.
- The same, since the distance is ~ People don’t feel miles. They feel hours and fares.
< Easier trips mean more moves, and more moves mean more people with someone they know there.
> That’s the third part people forget: push, pull, and what stands in between.
@order one-family own
? Put this chain in order.
+ One person moves abroad for a job
+ That person sends home money and news of openings
+ A cousin goes, and has a couch to sleep on
+ A whole street in the new city speaks the village’s language
> It’s called chain migration. It explains why people from one small place so often end up in one far-off neighborhood.`,
  }),
] }
