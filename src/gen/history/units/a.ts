// How we know: who made a source and why, one against another, more than one
// cause, and counting centuries with no year 0.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { nth, whole, year } from '../help.ts'

const PAPERS = ['Star', 'Post', 'Times', 'News', 'Herald', 'Echo'] as const
const COMPARE = [
  { of: 'big fire', ask: 'Which condition was there in every town with a big fire, and missing where there was none?', towns: ['Ashby', 'Corley', 'Denham', 'Marlow'], has: ['A dry summer', 'Strong wind', 'Wooden roofs', 'A market day'] },
  { of: 'bread riot', ask: 'Which condition was there in every town with a riot, and missing where there was none?', towns: ['Arlen', 'Brise', 'Castel', 'Dorne'], has: ['A failed harvest', 'A new tax', 'Soldiers in town', 'A long winter'] },
  { of: 'gold rush', ask: 'Which condition was there in every place with a rush, and missing where there was none?', towns: ['Bell Creek', 'Dry Fork', 'Lone Hill', 'Stony Bar'], has: ['Gold in the river', 'A road nearby', 'News in the papers', 'Land for free'] },
] as const

export const KNOWING: Unit = { title: 'How we know', skills: [
  skill({
    id: 'hist.source', title: 'Who made it, and why?', facts: 'sources kadesh own',
    idea: 'Nobody can go back and look. What’s left is what someone wrote, built, drew or threw away. A thing made at the time is a primary source. One made later, out of those, is secondary. Neither is simply true. So ask who made it, for whom, and what they wanted. A king’s own wall isn’t a fair report of a battle. It’s very good evidence of how that king wanted to be seen.',
    hint: 'Ask who made it, for whom, and what they wanted.',
    example: `| What it is | A sailor’s letter home, 1805
| Who it’s for | A worried parent
| Good for | What sailors ate, and what they missed
| Not so good for | How dangerous it was
> Someone writing to a worried parent may leave the danger out.
> For that, look at the ship’s log, or the doctor’s list. They were written for other reasons.`,
    make: {
      number: [
        whole('how-old', 'years old', (r) => {
          const born = r.int(1770, 1880), age = r.int(6, 19), wrote = born + r.int(45, 80), [what, where] = r.pick([['a flood', 'the flood'], ['a big strike', 'the strike'], ['a long march', 'the march'], ['a hard winter', 'that winter']] as const)
          return { scene: { text: [`A book of memories comes out in ${wrote}. Its writer was born in ${born}, and tells about ${what} in ${born + age}.`] }, ask: `How old did the writer turn in the year of ${where}?`, value: age, slips: [[wrote - born, `That’s how old the writer was when the book came out.`], [wrote - born - age, 'That’s how long they waited to write it down.']], why: `${born + age} − ${born} = ${age}. They wrote it ${wrote - born - age} years later. It’s worth reading, and worth checking.` }
        }),
      ],
      predict: [
        ['could-see', (r) => {
          const event = r.int(1750, 1900), was = r.bool(), born = was ? event - r.int(9, 40) : event + r.int(2, 15), wrote = Math.max(born, event) + r.int(25, 40), thing = r.pick(['The town’s great fire', 'The old bridge falling', 'The king’s visit', 'The miners’ strike'])
          const say = (t: string, right: boolean, why: string) => (right ? good(t) : opt(t, why))
          return {
            scene: { rows: [[thing, String(event)], ['The writer', `Born in the town in ${born}`], ['The book', `Written in ${wrote}`]] }, ask: 'Could the writer have seen it?',
            options: [say('It’s possible', was, `The writer was born ${born - event} years too late.`), say('No, it can’t be', !was, `The writer turned ${event - born} that year, and came from the town.`)],
            then: was ? `The writer turned ${event - born} that year.` : `The writer was born ${born - event} years after it.`,
            why: was ? 'Being there helps. The book still came years later, so look for something written at the time.' : 'The writer had it from someone else. It can still be right, but you’d want to know from whom.',
          }
        }],
      ],
    },
    items: `
@all primary sources
You want to know what school was like in 1920.
? Which of these were made at the time?
= A class photo from that fall
= A teacher’s attendance book
- A history of old schools, printed in 2015 ~ It was put together later, from things like the others.
- A film set in 1920, made in 1995 ~ The film shows what people in 1995 thought it was like.
= A 1919 math book with a student’s notes in it
> A later book can be very good. It stands on things like these, so you can go and look at them too.
@choose wall kadesh
More than 3,000 years ago, a king of Egypt had a battle carved on temple walls. It shows the king beating a whole army almost alone.
? What is it the best evidence of?
= How the king hoped to look
- How many soldiers the enemy had ~ Someone who wants to look brave has a reason to make that number big.
- What the ordinary soldiers thought ~ They weren’t the ones who ordered the carving.
- Who won the battle ~ The other side’s records say something else.
> It was Ramesses II, after the battle of Kadesh. The wall may not tell you what happened. It tells you what the king paid to have said.
@all poster own
A railroad’s poster from the 1880s: “Rich soil! Mild winters! Land for sale!”
? What can you learn from it?
= What the railroad thought people were hoping for
= That there was land for sale along the line
- How cold the winters were ~ The railroad had land to sell. Look for someone who wrote down the weather.
- Whether the farmers did well ~ The poster was made to bring them there, before anyone knew.
> An ad is a poor witness for the winters. It’s a good one for what people wanted.
@wrong diary own
? Someone is working with an old diary. Which thought goes wrong?
- It shows what one person noticed that day. ~ Yes, and what they left out can matter too.
= It was private, so everything in it must be true.
- People can fool themselves in a diary. ~ They can. Nobody’s there to object.
- Another diary from the same week would help. ~ Yes, it gives you something to hold it up against.
> Private means nobody was meant to be fooled. The writer could still be wrong, or guessing.
@wrong silent own
Most people in the past left no writing at all.
? Which thought goes wrong?
- Their tools and their trash can tell us things. ~ They can: what they ate, what they fixed, what they threw out.
- Court and tax records may name some of them. ~ Yes, though someone else was holding the pen.
- What we do have in writing leans toward the rich. ~ It does. They could write, or pay someone who could.
= So there’s nothing we can find out about them.
> A pile of old bones and broken pots has no reason to show off.
@sure one-sided own
? If a source is one-sided, it’s of no use to a historian.
= false
> One-sided is useful once you know which side. A lying ad shows you what the seller thought people wanted to hear.
@order near own
A storm hit a town in 1906.
? Put these in order, starting with the one made closest to the storm.
+ A note written while the roof came off
+ A letter sent the week after
+ A newspaper story for its tenth anniversary
+ A history of the town from 1990
> Close in time means less to forget. It doesn’t mean the writer saw the whole town.`,
  }),
  skill({
    id: 'hist.check', title: 'One source against another', facts: 'sources kadesh own',
    idea: 'Two people see one event and tell two stories. That isn’t hopeless. Line them up. Where they agree, and neither copied the other, you’re on firmer ground. Where they differ, ask who was there and who had something to gain. Watch for copies: ten newspapers that repeat one telegram are one source, not ten. And a claim that makes the writer look bad is worth more. There was little reason to make it up.',
    hint: 'Count the witnesses, not the copies. Then ask who had something to gain.',
    example: `A mill burns down in 1871.
| The owner | Says a worker’s lamp did it
| A worker | Says the pump was broken all year
| The insurer | Paid for a new pump that was never bought
> The owner and the worker each have a reason to blame the other.
> The insurer’s papers back the worker about the pump.
> Nothing here says who started the fire. That stays open.`,
    make: {
      number: [
        whole('witnesses', 'witnesses', (r) => {
          const n = r.int(4, 6), roots = r.int(1, 3), names = r.shuffle(PAPERS).slice(0, n), rows: string[][] = []
          names.forEach((name, i) => rows.push([`The ${name}`, i < roots ? 'Had a reporter there' : `Copied the ${names[r.int(0, i - 1)]}`]))
          return { scene: { text: [`${['', '', '', '', 'Four', 'Five', 'Six'][n]} papers describe the same crash.`], rows: r.shuffle(rows) }, ask: 'How many separate witnesses is that?', value: roots, slips: [[n, 'That counts every paper. Some only repeat another one.'], [n - roots, 'Those are the copies.']], why: `${roots === 1 ? 'One paper' : `${roots} papers`} had someone there. Follow the copies back, and they all end at ${roots === 1 ? 'that one' : 'those'}.`, look: 'For each copy, ask where its story came from in the end.' }
        }),
      ],
    },
    items: `
@choose against own
Two captains each write about the same sea fight.
? Which claim do you have the most reason to believe?
= The winner says that the wind decided it
- The winner says that no crew ever fought harder ~ That makes the winner look good, so it’s cheap to say.
- The loser says that the enemy had twice the ships ~ It’s an excuse. It may be true, so check it.
- The loser says that the powder was wet ~ That may be so. It also takes the blame off the loser.
> Giving the wind the credit costs the winner something. People seldom make up things like that.
@predict other kadesh
Egypt’s king had the battle of Kadesh carved as a great victory. The enemy were the Hittites, from what’s now Turkey.
? What do the Hittites’ own records say?
= That the Hittites won
- That Egypt won ~ If they did, it would settle the matter. They don’t.
- That there was no battle ~ Both sides wrote about it.
< They claim it as their victory. About 15 years later the two made peace, and copies of the treaty survive from both sides.
> Most historians today call the battle a draw. You need both sides to see that.
@all marchers own
In 1893 a mill’s owner counts 200 marchers. The strikers count 2,000.
? What could explain the gap?
= They counted at different hours
= Each wanted a number that would help their side
- One of the two must be exactly right ~ Both can be off. The truth may lie between them, or outside.
= One counted only workers, and the other counted the whole crowd
> Before you call anyone a liar, ask what they were counting, and when.
@wrong copies own
Six websites give the same date for an old bridge, in the very same words.
? Which reply goes wrong?
= Six sites can’t all be mistaken.
- They may all have copied one page. ~ The same words are a strong sign of that.
- The town’s own records would be a better place to look. ~ Yes. Someone paid for that bridge.
- One mistake can spread to all six. ~ It can, and often has.
> The same words, six times over, is one source with five echoes.
@sure liar own
? If two accounts of the same day disagree, at least one of the writers is lying.
= false
> They may have stood in different places, or remembered it differently later. Being wrong isn’t the same as lying.
@order stronger own
Did the river freeze in the winter of 1709?
? Put these in order, from the weakest support to the strongest.
+ A novel from 1900 that’s set in that winter
+ One diary from the town that says so
+ Diaries from two towns that say so
+ The two diaries, and a ferry’s books with no trips for six weeks
> The ferry’s books weren’t written to tell anyone about the ice. That’s why they help so much.`,
  }),
  skill({
    id: 'hist.causes', title: 'More than one cause', facts: 'fire own',
    idea: 'Ask why something happened, and you’ll want one answer. There’s nearly always a pile. Some causes are slow: wooden houses, a dry summer. One is the spark. Take away that spark, and another may come next week. Take away the wood, and it might stay small. So sort them: what made it possible, what made it likely, what set it off. Then look at what came of it. Some things change, and a surprising amount stays.',
    hint: 'Sort them: what made it possible, what made it likely, what set it off.',
    example: `The Great Fire of London, 1666
| Possible | Wooden houses, packed close together
| Likely | A dry summer, and then a strong wind
| Set it off | A fire in a bakery on Pudding Lane
| Changed | New houses had to be brick or stone
| Stayed | Most of the old streets
> About 13,200 houses burned in some four days.
> “It began in a bakery” is true, and it explains very little.`,
    make: {
      choose: [
        ['every-time', (r) => {
          const c = r.pick(COMPARE), names = r.shuffle(c.has), key = names[0], towns = r.shuffle(c.towns)
          // Two with, two without. Each other condition breaks the pattern somewhere.
          const had = [[1, 2], [3], [1, 3], [2]].map((extra, i) => [...(i < 2 ? [0] : []), ...extra]).map((at) => at.map((x) => names[x]))
          const rows = r.shuffle(had.map((h, i) => [`${towns[i]}: ${i < 2 ? c.of : 'none'}`, r.shuffle(h).map((x, n) => (n ? x[0].toLowerCase() + x.slice(1) : x)).join(', ')]))
          const note = (i: number) => { const bad = had.findIndex((h, t) => h.includes(names[i]) !== t < 2); return bad < 2 ? `${towns[bad]} had a ${c.of} without it.` : `${towns[bad]} had it, and no ${c.of}.` }
          return { scene: { text: ['Four towns, one year.'], rows }, ask: c.ask, options: [good(key), ...[1, 2, 3].map((i) => opt(names[i], note(i)))], why: 'It’s the only one that fits all four. Four towns can’t prove it, but they tell you where to look first.' }
        }],
      ],
    },
    items: `
@all slow fire
London, 1666.
? Which causes were there before the night it began?
= Wooden houses, built close together
- A fire starting in a bakery on Pudding Lane ~ That’s what set it off.
= A long dry summer
- Houses pulled down to stop it ~ That came after it began. It was the cure.
> The slow causes had been waiting. Any spark could have found them.
@predict rebuilt fire
After the fire, London has to be built again. Some people draw up plans for a grid of wide, straight streets.
? What gets built?
= The old streets again, now in brick and stone
- The new grid, with wide and straight streets ~ People wanted their own plots back, and soon. The plans stayed on paper.
- The same wooden houses as before ~ New houses had to be brick or stone.
< The street plan stayed much the same. The walls changed.
> Ask both questions of any big event: what changed, and what didn’t?
@wrong inn own
A railroad reached a town in 1870. The town’s old inn closed in 1872.
? Which reply misses something?
- Did inns in other towns on the line close too? ~ That’s a good test.
- What else changed in those two years? ~ Yes. The owner may just have grown old.
= It closed afterward, so it closed because of the railroad.
- Did its guests use to come by stagecoach? ~ If they did, you have a way for the one to cause the other.
> It could well be the railroad. Coming after isn’t enough to show it.
@all bridge own
A town builds a bridge where there was only a ferry.
? Which of these could be effects of the bridge?
= The ferry’s crew look for other work
= Land on the far side costs more
- The river had always been hard to cross ~ That’s a reason to build it. It came first.
= More carts pass through the town
> One event, several effects, and not all of them good for everyone.
@order chain fire
? Put this chain in order.
+ For centuries London builds in wood
+ One dry summer leaves the wood like kindling
+ A fire starts in a bakery at night
+ The wind carries it from street to street
+ New rules ask for brick and stone
> Slow cause, then likely cause, then spark, then spread, then effect.
@sure blame fire
? After the Great Fire, a man was put to death for starting it, so we know who did it.
= false
> Robert Hubert confessed, and wasn’t even in London when it began. How it did begin was never settled. People were looking for someone to blame, and foreigners and Catholics were first in line.`,
  }),
  skill({
    id: 'hist.time', title: 'Centuries, and no year 0', facts: 'zero own',
    idea: 'Years BC count backward: 500 BC is earlier than 100 BC. The year after 1 BC is AD 1. There’s no year 0. So to go from a BC year to an AD year, add the two and take away 1. Centuries sound one too high. The 1800s are the 19th century, because the years 1 to 100 were the 1st. You’ll also see BCE and CE. They’re the same years under other names.',
    hint: 'BC runs backward, and there’s no year 0 in the middle.',
    example: `| 10 BC to AD 10 | 10 + 10 − 1 = 19 years
| 1789 | The 18th century
| 450 BC | The 5th century BC
| 1900 | The last year of the 19th century
> From 10 BC to 1 BC is 9 years. One more takes you to AD 1. Nine more, and it’s AD 10.
> For a century, drop the last two digits and add 1. Years that end in 00 are the exception.`,
    make: {
      number: [
        whole('across', 'years', (r) => {
          const b = r.int(5, 480), a = r.int(5, 480)
          return { scene: { text: [`A road was finished in ${year(-b)}. It was repaired in ${year(a)}, on the same day of the year.`] }, ask: 'How many years later was that?', value: a + b - 1, slips: [[a + b, 'There’s no year 0. The year after 1 BC is AD 1.'], [Math.abs(a - b), 'One is BC and one is AD. They’re on two sides, so add.'], [a + b + 1, 'Take the 1 away, since there’s no year 0.']], why: `${b} + ${a} − 1 = ${num(a + b - 1)}. From ${year(-b)} to 1 BC is ${b - 1}, one more reaches AD 1, and ${a - 1} more reaches ${year(a)}.` }
        }),
        whole('one-side', 'years', (r) => {
          const late = r.int(10, 400), early = late + r.int(15, 390)
          return { scene: { text: [`A city wall went up in ${year(-early)}. It was pulled down in ${year(-late)}.`] }, ask: 'About how many years did it stand?', value: early - late, slips: [[early + late, 'Both are BC, so they’re on the same side. Take one from the other.'], [early - late - 1, 'The missing year 0 only matters when you cross from BC to AD.']], why: `Both are BC, so ${early} − ${late} = ${num(early - late)}. BC years get smaller as time goes on.` }
        }),
        whole('century', '', (r) => {
          const bc = r.bool(0.3), c = bc ? r.int(1, 9) : r.int(2, 20), y = (c - 1) * 100 + r.int(2, 98)
          return { ask: `Which century is ${bc ? `${y} BC` : y < 1000 ? `AD ${y}` : y} in? Type just its number.`, value: c, slips: [[c - 1, `The years 1 to 100 were the 1st century, so it’s one more than that.`], [c + 1, 'That’s one too many.']], why: `The ${nth(c)} century ${bc ? 'BC ' : ''}runs from ${bc ? `${c * 100} BC to ${(c - 1) * 100 + 1} BC` : `${(c - 1) * 100 + 1} to ${c * 100}`}.` }
        }),
      ],
      word: [
        ['scale', (r) => {
          const bc = r.bool(0.35), per = r.pick([20, 25, 50, 100]), k = r.int(3, 9), start = bc ? per * r.int(k + 2, k + 6) : r.pick([1000, 1200, 1400, 1500, 1600]), at = bc ? start - per * k : start + per * k
          return { scene: { text: [`A timeline starts at ${bc ? `${start} BC` : start}. Each centimeter is ${per} years. A dot sits ${k} centimeters along.`] }, ask: `Which year is the dot at${bc ? '? It’s a BC year. Type just its number.' : '?'}`, words: [String(at)], slips: ([[bc ? start + per * k : start - per * k, bc ? 'BC years get smaller as you go along.' : 'That goes backward. Later is further along.'], [per * k, 'That’s how far it is from the start. Now count from there.'], [bc ? start - k : start + k, `Each centimeter is ${per} years, not 1.`]] as const).filter(([x]) => x !== at).map(([x, w]) => [String(x), w] as const), why: `${k} × ${per} = ${num(per * k)} years after ${bc ? `${start} BC, which is ${at} BC` : `${start}, which is ${at}`}.` }
        }],
      ],
      choose: [
        ['earliest', (r) => {
          const bc = r.int(2, 9) * 50, ys = [-(bc + r.int(3, 20) * 10), -bc, r.int(20, 95), r.int(4, 9) * 100 + r.int(1, 90)], [a, b, c, d] = ys.map(year)
          return { ask: 'Which of these years came first?', options: [good(a), opt(b, `BC years count down, so ${b} is later than ${a}.`), opt(c, 'It’s a small number, but it’s AD. Every BC year is before it.'), opt(d, 'That’s AD, after all the BC ones.')], why: `Before the change to AD, a bigger number is longer ago.` }
        }],
      ],
    },
    items: `
@order line own
? Put these years in order, earliest first.
+ 1200 BC
+ 650 BC
+ 90 BC
+ AD 40
+ AD 700
> The BC numbers fall and the AD numbers rise.
@sure seventeen zero
? The 1700s and the 17th century are the same hundred years.
= false
> The 1700s are the 18th century. The 1st century had no hundreds in it at all, so the names run one ahead.
@sure coin own
? A coin comes up for sale, stamped with the date “44 BC”. It’s a fake.
= true
> Nobody living then could know that they were 44 years before anything. The BC count was made up long afterward.
@wrong four zero
? Which of these lines is wrong?
- The year 1492 is in the 15th century. ~ Right: 14, and one more.
- The year 1 BC runs straight into AD 1. ~ Yes. There’s nothing between them.
= The year 300 BC is later than 200 BC.
- AD 80 is in the 1st century. ~ Yes, along with everything up to AD 100.
> BC years count down, so 300 BC is a hundred years earlier.
@all nineteenth zero
? Which of these years are in the 19th century?
= 1804
- 1776 ~ That’s the 18th.
= 1865
- 1904 ~ That’s the 20th.
= 1888
> The 19th century ran from 1801 to 1900.
@wrong march own
“The town’s market began in 40 BC and closed in AD 60.”
? Which line in this working is wrong?
- From 40 BC to 1 BC is 39 years. ~ Right: 40 − 1.
- From 1 BC to AD 1 is one year. ~ Yes, there’s no year between them.
- From AD 1 to AD 60 is 59 years. ~ Right: 60 − 1.
= So it ran for 100 years in all.
> 39 + 1 + 59 is 99. Adding 40 and 60 counts a year 0 that never was.`,
  }),
] }
