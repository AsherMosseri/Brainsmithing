// Climate, straight: how to read a line that jumps, what warms the planet and
// how that's known, and what's certain against what's a range. Facts with their
// sources: no politics, no doom and no advice.

import { good, num, opt, skill, type Draft, type Unit } from '../../plain/kit.ts'
import type { Diagram } from '../../../diagram/types.ts'
import { by, sum, to, until } from '../help.ts'

const YEARS = ['1990', '1995', '2000', '2005', '2010', '2015', '2020', '2025']
const line = (values: readonly number[]): Diagram => ({ kind: 'chart', form: 'trend', title: 'A lake in July, in °C', along: YEARS.map((y) => `’${y.slice(2)}`), values: [...values], step: 1, base: 16 })
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length
/** Where someone out to mislead would start: the highest of the middle years, or the lowest. */
const started = (v: readonly number[], low: boolean): number => v.indexOf(low ? Math.min(...v.slice(3, 6)) : Math.max(...v.slice(3, 6)), 3)

/** Whether it adds to the change, how it's told, and what happens. */
const LOOPS: readonly (readonly [boolean, string, string])[] = [
  [true, 'It gets a little warmer. Snow melts early, and the dark ground under it soaks up more sunlight.', 'It gets warmer still.'],
  [true, 'It gets a little warmer. The air takes up more water vapor, and that holds in more heat.', 'It gets warmer still.'],
  [true, 'It gets a little colder. Sea ice spreads, and its white top sends more sunlight back to space.', 'It gets colder still.'],
  [false, 'It gets a little warmer. A warmer planet gives off more heat to space.', 'Some of the extra warmth is lost, so it doesn’t warm as far.'],
  [false, 'It gets a little colder. A colder planet gives off less heat to space.', 'It keeps more of what it gets, so it doesn’t cool as far.'],
  [false, 'A lake gets more water than usual. It spreads over warm, flat land, and more dries up each day.', 'The lake loses more, so it doesn’t rise as far.'],
  [true, 'Grass on a hill dies in a dry year. With no roots to hold it, soil washes off, and less grass can grow.', 'Even more grass dies.'],
  [false, 'You get too hot. You start to sweat, and the sweat takes heat with it as it dries.', 'You cool back down.'],
]

export const CLIMATE: Unit = { title: 'Climate, straight', skills: [
  skill({
    id: 'earth.trend', title: 'Reading a line that jumps', facts: 'pause record baseline nino own',
    idea: 'Yearly temperatures jump around, partly because the Pacific runs warm in some years and cool in others. Under the jumps there can be a slow climb, or nothing. A few years can’t tell you which. And anyone who picks where to start can make a line say what they like. So look at all of it, and compare long averages.',
    hint: 'Ask what’s to the left of where they started.',
    example: `| A made-up lake | Average in July
| 1991 to 2000 | 18.1°C
| 1998 alone | 20.4°C
| 2001 to 2010 | 18.7°C
| 2011 to 2020 | 19.3°C
> “It’s cooled since 1998.” That’s true, and it misleads: 1998 was a freak.
> Ten years at a time, it’s warmed by 0.6 degrees, and then by 0.6 again.`,
    make: {
      number: [
        sum('decades', 1, '°C', (r) => until(r, (x) => { const base = by(x, 14, 22, 0.1), step = by(x, 0.3, 1.2, 0.1), four = (up: number) => Array.from({ length: 4 }, () => to(base + up + by(x, -0.8, 0.8, 0.1), 1)); return { a: four(0), b: four(step) } }, ({ a, b }) => mean(b) - mean(a) >= 0.2), ({ a, b }) => mean(b) - mean(a), ({ a, b }, v) => ({
          scene: { text: ['July averages for a made-up lake, in °C.'], rows: [['Year', '°C', 'Year', '°C'], ...a.map((x, i) => [`${1996 + i}`, x.toFixed(1), `${2016 + i}`, b[i].toFixed(1)])] }, ask: 'How many degrees warmer are the later four years than the earlier four, on average?',
          slips: [[b[3] - a[0], 'That’s only the two ends. Any one year can be odd.'], [Math.max(...b) - Math.max(...a), 'That’s only the warmest years.'], [b.reduce((x, y) => x + y, 0) - a.reduce((x, y) => x + y, 0), 'That’s the gap between the totals. Divide by 4.']],
          why: `The averages are ${num(to(mean(a), 3))} and ${num(to(mean(b), 3))}, so the difference is ${v}.` })),
      ],
      predict: [
        ['whole-line', (r): Draft => {
          const kind = r.pick(['up', 'flat', 'down'] as const), v = until(r, (x) => Array.from({ length: 8 }, (_, i) => Math.max(17, Math.min(23, Math.round(2 * (20 + (kind === 'up' ? 1 : kind === 'down' ? -1 : 0) * (i - 3.5) * 0.45 + x.int(-3, 3) * 0.5)) / 2))), (x) => {
            const gap = mean(x.slice(4)) - mean(x.slice(0, 4)), way = kind === 'down' ? -1 : 1, i = started(x, kind === 'down'), late = x[7] - x[i]
            // Where they start has to be a peak, or a dip, that anyone can see: past both its neighbors, and well off the average.
            if (way * (x[i] - x[i - 1]) <= 0 || way * (x[i] - x[i + 1]) < 0 || way * (x[i] - mean(x)) < 0.75) return false
            return (kind === 'up' ? gap >= 1.25 && late < 0 : kind === 'down' ? gap <= -1.25 && late > 0 : Math.abs(gap) <= 0.25 && late <= -1)
          })
          const at = started(v, kind === 'down'), since = v[7] - v[at], half = (xs: readonly number[]) => num(to(mean(xs), 2))
          const say = (k: string, text: string, why: string) => (k === kind ? good(text) : opt(text, why))
          return { scene: { text: [`Someone says of this made-up lake: “Since ${YEARS[at]} it’s ${since > 0 ? 'warmed' : since < 0 ? 'cooled' : 'stayed the same'}.”`], chart: line(v) }, ask: 'What does the whole line say?',
            options: [say('up', 'It has warmed', kind === 'down' ? 'Compare the left half with the right half. The right half is lower.' : 'The two halves are about as high as each other.'), say('flat', 'It has gone up and down, and stayed about where it was', `The right half is clearly ${kind === 'up' ? 'higher' : 'lower'} than the left half.`), say('down', 'It has cooled', kind === 'up' ? 'Compare the left half with the right half. The right half is higher.' : 'The two halves are about as high as each other.')],
            then: `The left half averages ${half(v.slice(0, 4))}°C, and the right half ${half(v.slice(4))}°C.`, why: `They started at a ${kind === 'down' ? 'low' : 'high'} point. Look at what’s to the left of it too.`, look: 'Compare the left half of the line with the right half.' }
        }],
      ],
      wrong: [['picker', (r): Draft => {
        // Years in a row, one of them a freak. Three fair claims, and one that leans on the freak.
        const { list, hot } = until(r, (x) => { const base = by(x, 16, 21, 0.1), step = by(x, 0.1, 0.2, 0.01), hot = x.int(3, 5); return { hot, list: Array.from({ length: 10 }, (_, i) => to(base + step * i + (i === hot ? by(x, 2.5, 3.2, 0.1) : by(x, -0.1, 0.1, 0.1)), 1)) } }, (x) => { const gain = 10 * (mean(x.list.slice(7)) - mean(x.list.slice(0, 3))); return x.list.every((t, i) => i === x.hot || t <= x.list[9]) && Math.abs(gain - Math.floor(gain) - 0.5) > 0.1 })
        const y = (i: number) => `${2010 + i}`, early = mean(list.slice(0, 3)), late = mean(list.slice(7))
        const rows = Array.from({ length: 5 }, (_, i) => [y(i), list[i].toFixed(1), y(i + 5), list[i + 5].toFixed(1)]), lines = r.shuffle([good(`It fell by ${num(to(list[hot] - list[9], 1))} from ${y(hot)} to 2019, so the lake is cooling.`), opt(`${y(hot)} was far from what’s usual there.`, 'Right. It sticks out by more than 2 degrees.'), opt(`The later three years average ${num(to(late - early, 1))} more than the first three.`, 'Right. Three at a time, no single year decides it.'), opt('Ten years is a short time to judge a climate by.', 'Right. Thirty is the usual length.')])
        return { scene: { text: ['July averages for a made-up lake, in °C.'], rows: [['Year', '°C', 'Year', '°C'], ...rows] }, ask: 'Which claim can’t stand on these numbers?', options: lines, why: `The fall is real, but it starts at the one freak year. Start anywhere else, and the lake is as warm or warmer in 2019.` }
      }]],
    },
    items: `
@predict pause pause nino
1998 was the hottest year on record at the time, with a strong El Niño in the Pacific. For some years after, people drew the line from 1998 and said that warming had stopped.
? What happened next?
- The line stayed flat ~ It looked flat only from that one high start.
= New records came, one after another
- It cooled back to where it was in 1980 ~ No year since has been that cool.
< 2014 beat all the years before it. So did 2015, and 2016.
> By NOAA’s numbers, 1998 to 2012 had warmed about as fast as the average since 1880. A hot start hid it.
@sure lower-than record baseline own
2025 was a little cooler than 2024, by NASA’s numbers.
? So by then the planet had begun to cool.
= false
> 2024 was the hottest on record, and 2025 came close behind. Counting up to 2025, the ten hottest years all came after 2014. One step down isn’t a trend.
@choose above-what baseline
NASA says that 2025 was 1.19°C warmer than “the 1951 to 1980 average”.
? Why compare with an average like that?
= Thirty years even out the odd ones, so it’s a steady place to measure from
- Those were the coldest thirty years since anyone began measuring ~ They weren’t. The years around 1900 were colder.
- Nobody had thermometers in enough places before 1951 or after 1980 ~ The record goes back to 1880, and on to today.
- It’s the temperature that scientists have agreed the planet should have ~ It’s only a place to count from. Another one would move every number by the same amount.
> Any steady base would do. The shape of the line stays the same.
@all check-first own baseline
You see a graph of temperature in a post.
? What’s worth checking before you believe what it says?
= Which year it starts in, and why
= Whether it shows one place or the whole world
= What the numbers up the side are
- Whether you like the person who posted it ~ A good graph can come from anyone, and so can a bad one.
> It works both ways. A graph that starts in a freakishly cold year oversells warming just as badly.
@sure one-summer own
? A record hot day in your town is proof, all by itself, of a warming planet.
= false
> One day in one place proves nothing either way. What counts is thousands of places, over decades. In a climate that isn’t changing, there would still be records now and then.`,
  }),
  skill({
    id: 'earth.warming', title: 'What warms the planet, and who says', facts: 'blanket rise icecore marks sunflat volcano heavywater own',
    idea: 'Sunlight comes through the air and warms the ground. The ground sends out heat, and a few gases hold some of it back, water vapor and carbon dioxide above all. Without them we’d be some 33°C colder. Carbon dioxide is up by half since the 1700s, and the carbon in it carries the mark of coal, oil and gas.',
    hint: 'What would each cause leave behind? Look for its mark.',
    example: `| If the Sun were doing it | What’s measured
| The Sun would be brighter | no rise since 1978
| All of the air would warm | low air warms, high air cools
> Satellites have watched the Sun since 1978. It goes up and down a little every 11 years, with no climb.
> Near the ground, extra carbon dioxide holds heat in. High up, where the air is thin, it sends more heat out to space. So warm below and cool above is its mark, and it’s there.`,
    make: {
      number: [
        sum('more-than', 0, '%', (r) => ({ old: r.int(180, 300) }), ({ old }) => (427 / old - 1) * 100, ({ old }, v) => ({
          scene: { text: [`A bubble in old Antarctic ice holds air from long ago. In it, ${old} of every million molecules are carbon dioxide. In October 2026 it was 427.`] }, ask: 'By what percent is that more than in the bubble?',
          slips: [[427 / old * 100, 'That’s all of it. By how much has it gone up?'], [(1 - old / 427) * 100, 'Compare with what was there first, not with now.'], [427 - old, 'That’s the difference in molecules. Now compare it with the bubble.']],
          why: `427 ÷ ${old} is ${num(to(427 / old, 3))}, so it’s up by ${v}%. In 800,000 years of ice, no bubble has more than 300.` })),
        sum('filling', 0, 'years', (r) => until(r, (x) => ({ now: x.int(42, 48) * 10, add: by(x, 3, 7, 0.5), out: by(x, 1.5, 3.5, 0.5), goal: x.int(50, 60) * 10 }), ({ now, add, out, goal }) => add - out >= 1 && goal - now >= 40), ({ now, add, out, goal }) => (goal - now) / (add - out), ({ now, add, out, goal }, v) => ({
          scene: { text: ['Think of the air as a tub, with a tap and a drain. The numbers count carbon dioxide molecules in every million. Say that these stay the same each year.'], rows: [['In the air now', `${now}`], ['Added by burning', `${num(add)} a year`], ['Soaked up by plants and sea', `${num(out)} a year`]] }, ask: `In how many years will it be ${goal}?`,
          slips: [[(goal - now) / add, 'The drain is open too.'], [(goal - now) / (add + out), 'What’s soaked up slows the rise. It doesn’t add to it.'], [(goal - now) / out, 'Use what’s left over each year: in, less out.']],
          why: `It goes up by ${num(add)} − ${num(out)} = ${num(to(add - out, 1))} a year, and has ${goal - now} to go: ${v} years. Holding the tap steady doesn’t stop the tub from filling.` })),
      ],
    },
    items: `
@all fingerprints marks heavywater rise
? How do scientists know that the extra carbon dioxide is mostly from burning?
= The amount burned is more than enough to account for it
= Carbon from old plants has less carbon-13, and the air’s share of it is falling
= Oxygen in the air is going down, as it does when things burn
- It began to rise after satellites were launched ~ It’s been rising since the 1700s. Satellites only measure it.
> Any one of these could be argued with. All of them point the same way.
@wrong volcano-blame volcano marks
? Which line is wrong?
- Volcanoes give off carbon dioxide. ~ Right: 0.1 to 0.4 billion tons in a year.
= They give off more of it than people do.
- A big eruption can cool the planet for a few years. ~ Right. Pinatubo did in 1991, with a haze that dimmed the Sun.
- Plants and the sea take up about half of what’s added. ~ Right. The rest stays in the air.
> People added over 40 billion tons in 2024, by burning and by clearing land. That’s about a hundred times what all the volcanoes give off, on land and under the sea, or even more.
@predict high-air sunflat
Satellites and balloons have measured the air above 15 km for decades.
? If extra carbon dioxide is doing the warming, what should that high air be doing?
- Warming, like the air below it ~ It would if the Sun were the cause. Then all of it would warm.
= Cooling, while the ground warms
- Staying about the same ~ Up there, extra carbon dioxide sends more heat out to space, so it can’t stay the same.
< It has cooled.
> That was worked out before it was measured. It’s one of the clearest signs that the Sun isn’t behind this.
@sure no-blanket blanket
? With no greenhouse gases at all, the Earth would average about what it does now.
= false
> It would average about −18°C, far below freezing. The effect itself is natural, and life here needs it. What’s new is how fast it’s growing.
@order trapped blanket
? Put the greenhouse effect in order.
+ Sunlight passes through the air
+ The ground soaks it up and warms
+ The ground gives off heat you can’t see
+ Some gases soak up part of the ground’s heat
+ The gases send some of their heat back down
> The gases don’t make any heat. They slow it down on its way out to space.
@sure ice-high icecore rise
? In 800,000 years of ice, no air bubble has shown as much carbon dioxide as there is now.
= true
> It rose and fell with the ice ages, and stayed under 300 parts in a million the whole time. In October 2026 it was 427.
@predict cold-snow heavywater own
Water with heavy oxygen in it falls as rain or snow a little sooner than the rest. Air on its way to Antarctica cools and snows as it goes.
? In a very cold age, what’s in the snow that falls there?
= Even less heavy oxygen than today
- More heavy oxygen than today ~ In colder air, more of it has already fallen on the way.
- The same as today ~ How much falls early depends on how cold it is.
< It has less, and ice from cold ages shows it.
> So a core of ice is a thermometer as well as a bottle of old air. Both can be read from the same few meters.`,
  }),
  skill({
    id: 'earth.sure', title: 'What feeds on itself, and what’s a range', facts: 'vaporloop icecloud certain doubling words venus own',
    idea: 'Warming sets off more. Bright ice melts, and dark sea soaks up more sunlight. Warmer air holds more water vapor, which holds in more heat. But a warmer planet also sends more heat to space. That people have warmed it isn’t in doubt. What a doubling of carbon dioxide brings is a range, mostly because of clouds.',
    hint: 'Does it add to the push that started it, or work against it?',
    example: `| Carbon dioxide doubles | The planet warms by
| Best estimate | 3°C
| Likely | 2.5 to 4°C
| Very likely | 2 to 5°C
> That’s from the UN’s climate panel, in 2021. “Likely” means at least 2 chances in 3, and “very likely” at least 9 in 10.
> A range isn’t a shrug. Zero isn’t in it, and neither is 10.`,
    make: {
      number: [
        sum('loop', 1, '°C', (r) => ({ start: by(r, 0.8, 2, 0.1), back: r.pick([0.2, 0.25, 0.4, 0.5, 0.6]) }), ({ start, back }) => start / (1 - back), ({ start, back }, v) => ({
          scene: { text: [`Something warms a made-up planet by ${num(start)}°C. Then each degree of warming brings another ${num(back)} of a degree: more vapor, less ice. That bit brings its own ${num(back)}, and so on.`] }, ask: 'By how many degrees has it warmed once it settles?',
          slips: [[start * (1 + back), 'That’s one time around. The extra warming brings some of its own.'], [start + back, `It’s ${num(back)} for each degree, and then again.`], [start / back, `Think backward: ${num(start)} is what’s left after ${num(back)} of the total is taken away.`]],
          why: `${num(start)}, then ${num(to(start * back, 3))}, then ${num(to(start * back * back, 4))}: smaller each time, so it settles, at ${num(start)} ÷ ${num(to(1 - back, 2))}, ${v}.`, look: 'The whole warming, less its own echo, is what it started with.' })),
        sum('doublings', 1, '°C', (r) => ({ from: r.pick([280, 200, 250, 300, 350, 400]), k: r.int(1, 3), per: r.pick([[2.5, 'the low end of “likely”'], [3, 'the best estimate'], [4, 'the high end of “likely”']] as const) }), ({ k, per }) => k * per[0], ({ from, k, per }, v) => ({
          scene: { text: [`Each time carbon dioxide doubles, the planet warms by about the same amount in the end. Take ${per[0]}°C for that, ${per[1]}.`] }, ask: `By how many degrees does it warm if carbon dioxide goes from ${from} to ${num(from * 2 ** k)} parts in a million?`,
          slips: [[2 ** k * per[0], 'Count the doublings, not how many times as much.'], [(2 ** k - 1) * per[0], `From ${from} to ${num(from * 2 ** k)}: how many times did it double?`]],
          why: `${Array.from({ length: k + 1 }, (_, i) => num(from * 2 ** i)).join(' to ')}: ${k === 1 ? 'one doubling' : `${k} doublings`}, so ${v}°C.` })),
      ],
      predict: [['push-or-hold', (r): Draft => {
        const [adds, text, why] = r.pick(LOOPS), more = 'It adds to the change', less = 'It works against the change'
        return { scene: { text: [text] }, ask: 'What does that do to the change that set it off?', options: [adds ? good(more) : opt(more, 'Follow it around once. The change ends up smaller, not bigger.'), adds ? opt(less, 'Follow it around once. The change ends up bigger, not smaller.') : good(less)], then: why, why: 'Go around the loop once and see whether the first change grew or shrank. Both kinds are called feedback.' }
      }]],
    },
    items: `
@order how-sure words
? Reports on climate use set words for how likely something is. Order these, most likely first.
+ Virtually certain
+ Very likely
+ Likely
+ About as likely as not
+ Unlikely
> They stand for 99% or more, 90%, 66%, around half, and under a third. So “likely” is a number there, and not a shrug.
@wrong what-known certain icecloud doubling
? Which line gets it wrong?
- People have warmed the planet. The climate panel calls that “unequivocal”. ~ Right. That’s their word for beyond doubt.
- Clouds are the hardest part of the science to work out. ~ Right. They shade the ground, and they also hold heat in.
= Since the forecast is a range, warming might turn out to be zero.
- The biggest unknown is how much gets burned from here on. ~ Right, says NASA. That’s up to people, so no study of the air can settle it.
> For a doubling, even the very likely range starts at 2°C. A range says how much, not whether.
@sure vapor-boss vaporloop
Water vapor holds in more heat than carbon dioxide does.
? So water vapor must be what set off the warming.
= false
> It rains out in about nine days, so it can’t pile up by itself. How much of it stays up depends on how warm the air is. So vapor follows the warming, and adds to it.
@predict cloudy-ways icecloud own
Two layers of cloud. One is low, thick and bright white. The other is high, thin and icy.
? Which one helps to cool the ground?
= The low, bright one
- The high, thin one ~ Sunlight gets through it, and it holds heat in.
- Both do ~ All clouds do some of each. But the high, thin kind mostly lets sun in and keeps heat from leaving.
< The low one sends a lot of sunlight straight back to space.
> So it matters which clouds a warmer world will have. That’s most of what makes the range as wide as it is.
@all runaway vaporloop venus own
? Warming brings more vapor, and vapor brings more warming. Why doesn’t it run away without end?
= Each time around adds less than the time before
= A hotter planet sends off more heat to space
- The water in the sea runs out ~ The air holds only a thin film of it: about 2.5 cm, if it all rained out.
- Vapor stops holding heat once it’s warm ~ It holds heat at any temperature.
> With 0.5 back for each degree, it adds a half, a quarter, an eighth. Those come to one, and no more. Venus is probably where it did run away.`,
  }),
] }
