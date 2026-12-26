// Machines, empires and war: factories and the towns around them, railways and
// what they did to noon, empires and their ends, and the two world wars.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { whole } from '../help.ts'

/** Members of the United Nations at the end of the year, from the UN's own list. */
const MEMBERS: readonly (readonly [number, number])[] = [[1945, 51], [1950, 60], [1955, 76], [1960, 99], [1965, 117], [1970, 127], [1975, 144], [1980, 154], [1984, 159], [1990, 159], [1994, 185], [2000, 189], [2006, 192]]
const LANDS = ['Arda', 'Belmar', 'Corin', 'Dorna', 'Esk', 'Falland', 'Garlund'] as const
const TOWNS = ['Millbrook', 'Eastport', 'Harlow', 'Westfield', 'Cedar Falls', 'Union City'] as const
const clock = (mins: number): string => `${(Math.floor(mins / 60) + 11) % 12 + 1}:${String(mins % 60).padStart(2, '0')}`
const pence = (n: number): string => `${n} ${n === 1 ? 'penny' : 'pence'}`

/** Who most of the new members were. Few were colonies before 1956. From 1970 on, the seats of 1991 to 1994 weigh as much as the colonies do. */
const joinedWhy = (from: number, to: number): string =>
  to <= 1955 ? `Many who joined in these years were older countries, like ${from === 1950 ? 'Italy and Spain' : to === 1950 ? 'Sweden and Thailand' : 'Sweden and Italy'}.`
    : from >= 1970 && to >= 1994 ? 'Around 1991 the Soviet Union and Yugoslavia broke up. That alone added 16 members by 1994.'
      : 'Most of the new members had been colonies.'

export const MACHINES: Unit = { title: 'Machines, empires and war', skills: [
  skill({
    id: 'hist.factories', title: 'Why factories, and why there', facts: 'coal watt morecoal manchester factoryact own',
    idea: 'Why did factories start in Britain, and not somewhere else? Historians still argue. One answer: pay was high and coal was cheap, so a machine that burned coal and saved work was worth buying. Others doubt that pay was so high. Watt’s engine, patented in 1769, burned about two-thirds less coal, so it paid in more places. People followed the work. Manchester more than tripled in fifty years. Cloth got cheap, the days were long, and the drains came later.',
    hint: 'Would the machine save more than it costs, with that town’s pay and that town’s coal?',
    example: `| | Costly work, cheap coal | Cheap work, costly coal
| Work it saves | 40 pence a day | 15 pence a day
| Coal it burns | 10 pence a day | 30 pence a day
| So it | Saves 30 a day | Loses 15 a day
> The machine is the same. Only the prices around it differ.
> People in the second town aren’t behind the times. They can do sums.`,
    make: {
      predict: [
        ['pays-here', (r) => {
          const w = r.int(2, 8), pay = r.int(3, 14), saves = w * pay, coal = r.int(5, 30), gap = r.pick([-1, 1]) * r.int(3, 15), rest = saves - coal - gap
          const fee = rest > 0 ? rest : r.int(2, 9), pays = saves > coal + fee, tie = saves === coal + fee, f = tie ? fee + 2 : fee, ok = tie ? false : pays
          return { scene: { rows: [['It does the work of', `${w} people`], ['Each one’s pay', `${pence(pay)} a day`], ['Coal for it', `${pence(coal)} a day`], ['Renting it', `${pence(f)} a day`]] }, ask: 'A mill can rent a machine. Does it save money here?', options: [ok ? good('Yes') : opt('Yes', `It saves ${w} × ${pay} in pay. Now add up what it costs.`), ok ? opt('No', `It saves ${w} × ${pay} in pay. Now add up what it costs.`) : good('No')], then: `It saves ${saves} pence a day and costs ${coal + f}.`, why: ok ? 'A machine spreads where the work it saves costs more than the coal it burns.' : 'Here people cost less than the machine, its coal and its rent. So it doesn’t catch on here.' }
        }],
      ],
      number: [
        whole('over-limit', 'hours', (r) => {
          const start = r.int(5, 7), end = r.int(6, 9), young = r.bool(), age = young ? r.int(10, 12) : r.int(14, 17), limit = young ? 9 : 12, rest = r.pick([1, 2]), day = 12 - start + end - rest, off = day - limit
          const back = off > 0 ? end : end + (1 - off), work = 12 - start + back - rest
          return { scene: { text: ['By a British law of 1833, children of 9 to 12 could work 9 hours a day in most mills, and those of 13 to 17 could work 12.'], rows: [['Worker’s age', String(age)], ['Starts at', `${start} in the morning`], ['Stops at', `${back} at night`], ['Meals', `${rest} ${rest === 1 ? 'hour' : 'hours'} off`]] }, ask: 'How many hours a day over the limit is that?', value: work - limit, slips: [[work, 'That’s the working day. Now take off the limit.'], [work + rest - limit, 'Time off for meals doesn’t count as work.']], why: `From ${start} to ${back} is ${work + rest} hours, less ${rest} for meals: ${work}. The limit is ${limit}. The first four inspectors went out with sums like this.` }
        }),
      ],
    },
    items: `
@predict less-coal watt morecoal
Watt’s engine does the same work with about a third of the coal.
? Over the next hundred years, what happens to the coal dug in Britain?
= It goes up and up
- It falls by about two-thirds ~ It would, if nobody had bought more engines.
- It stays about where it was ~ Look at who can afford an engine now.
< Coal dug in Britain grew fast all through the 1800s, and peaked in 1913.
> When an engine is cheap to run, it’s worth using for a hundred new jobs. Saving on each one can mean more in all.
@all backward factoryact
Britain’s Factory Act of 1833: nobody under nine may work in most textile mills. No one under eighteen may work there at night.
? What does the law tell you about the years before?
= Children under nine had been working in mills
- Most mill owners had asked for this law ~ The law doesn’t say that. A few did back limits, and many fought them.
= Children had been working through the night
- From then on, every mill obeyed ~ A law tells you what was wanted. The fines tell you what went on.
> People seldom ban what isn’t being done. Laws are good evidence for what they forbid.
@wrong unhealthy manchester
Early factory towns were unhealthy places to live.
? Which reason is wrong?
- People came faster than clean water did. ~ Yes. Pipes and drains take years, and money.
- Whole families shared damp cellars. ~ They did, and Manchester was known for it.
= Builders had put up more houses than people needed.
- Sewage ran near the houses. ~ It did, and it got into the water.
> Nobody planned those towns. They filled up first and got fixed later.
@order pumps coal watt manchester
? Put this chain in order.
+ Coal mines fill with water
+ Steam engines pump the mines dry
+ Watt makes engines that burn far less coal
+ Engines pay their way in cotton mills too
+ Towns grow up around the mills
> It began as a way to get more coal out of the ground, right where coal was cheapest.
@choose elsewhere coal own
In this story, a spinning machine costs the same everywhere. It sells well where pay is high, and hardly at all where pay is low.
? What’s the likeliest reason?
= It costs more than the work it saves there
- Nobody there is able to learn to run it ~ People learn to run a machine that’s worth buying.
- People there have no use for more cloth ~ Everyone needs cloth. They make it another way.
- The other places have more inventors ~ That may help to make one. It doesn’t explain who buys.
> “Why didn’t they use it?” often has a good answer, and it’s often a price.`,
  }),
  skill({
    id: 'hist.railways', title: 'How trains changed noon', facts: 'time1883 gwr meridian transcon own',
    idea: 'Before trains, noon was when the sun stood highest over your town. One degree to the west, it came 4 minutes later, and nobody minded. Then trains ran between towns, and a timetable needs one clock. Britain’s Great Western line put its stations on London time in 1840. On November 18, 1883, the railroads split the United States into zones, and some towns had noon twice that day. The law caught up in 1918.',
    hint: 'The sun reaches the east first. Each degree is 4 minutes.',
    example: `| Town | Degrees west | By the sun
| Eastport | 0 | 12:00
| Harlow | 3 | 11:48
| Westfield | 10 | 11:20
> When it’s noon in Eastport, the sun has 12 minutes to go in Harlow.
> A rider with a watch would have to reset it at every stop.`,
    make: {
      number: [
        whole('sun-gap', 'minutes', (r) => {
          const [a, b] = r.shuffle(TOWNS).slice(0, 2), d = r.int(2, 14)
          return { scene: { text: [`It’s 1870, and each town keeps time by its own sun. ${b} is ${d} degrees west of ${a}. Each degree is 4 minutes.`] }, ask: `It’s noon in ${a}. How many minutes before noon is it in ${b}?`, value: d * 4, slips: [[d, 'That’s the degrees. Each one is 4 minutes.'], [d * 15, 'The Earth turns 15 degrees in an hour, so one degree is 4 minutes.']], why: `${d} × 4 = ${d * 4}. In ${b} the clocks say ${clock(720 - d * 4)}, and they’re right too.` }
        }),
        whole('real-trip', 'minutes', (r) => {
          const [a, b] = r.shuffle(TOWNS).slice(0, 2), d = r.int(2, 8), leave = r.int(7, 10) * 60 + r.int(0, 5) * 10, ride = r.int(10, 30) * 5 + r.int(0, 4), at = leave + ride - d * 4, seems = ride - d * 4
          return { scene: { text: [`${b} is ${d} degrees west of ${a}. Each town keeps its own sun time, 4 minutes for each degree.`], rows: [['Leaves', `${a} at ${clock(leave)}, by the clock there`], ['Arrives', `${b} at ${clock(at)}, by the clock there`]] }, ask: 'How many minutes did the trip really take?', value: ride, slips: [[seems, 'That trusts both clocks. They don’t agree.'], [seems - d * 4, `${b}’s clock is behind, so the trip took longer than it looks.`]], why: `The clocks say ${seems}. ${b}’s is ${d * 4} minutes behind, so add those: ${ride}. Now think of doing that for every train and every town.`, look: `When it’s ${clock(at)} in ${b}, what do clocks in ${a} say?` }
        }),
      ],
    },
    items: `
@predict two-noons time1883
It’s November 18, 1883. In one town the clocks strike noon by the sun. The new railroad time there is nine minutes behind.
? What happens nine minutes later?
= The clocks strike noon again
- The town skips ahead an hour ~ Zones an hour apart came in that day, but this town’s change is nine minutes.
- Nothing, until the law of 1918 ~ Railroads didn’t wait for a law, and most towns went along.
< They called it the day of two noons.
> Noon had always belonged to the sun. That day it began to belong to the timetable.
@all after-1869 transcon
In 1869 a railroad joined the two sides of the United States. The trip had taken months. Now it took about a week.
? What followed?
= Goods from Asia went east by train from California
- People gave up ships ~ Ships still carried the heavy things across the sea.
= Hunters came by train, and killed buffalo by the million
= Many more settlers came west
> The same line brought tea to New York and ruin to the Native nations who lived from the buffalo.
@wrong first time1883
? Which line about time zones is wrong?
- Towns used to have their own time. ~ Yes, by the sun.
= Congress drew the zones, and the railroads followed.
- Railroads used dozens of different times before 1883. ~ Yes, about 80 of them.
- The law came in 1918. ~ Yes, 35 years after the railroads.
> A company needed it, so it was done. The law wrote down what people were already doing.
@choose crash own
One track, with trains running both ways. The clocks in the stations at each end are six minutes apart.
? What’s the worst that can come of it?
= Two trains on one stretch at once
- Riders who miss their dinner in town ~ That would happen. It isn’t the worst.
- Tickets that cost more than they did ~ Not because of the clocks.
- A station that opens a little late ~ That’s a bother. Think about the track.
> For a long time the timetable was all that kept trains apart. It has to mean the same thing at both ends.
@order one-clock gwr time1883
? Put this chain in order.
+ Each town sets its clock by the sun
+ A railway links the towns
+ The railway puts all its stations on one time
+ The towns set their own clocks to match
+ A law makes it official
> It went that way in Britain, and again in the United States.
@sure greenwich meridian
? The line through Greenwich, England, counts as 0 degrees because it’s special in nature.
= false
> The equator is set by how the Earth turns. For lines that run north and south, any would do. A meeting in Washington in 1884 agreed on that one.`,
  }),
  skill({
    id: 'hist.empires', title: 'Empires, and how they end', facts: 'berlin adwa decol unlist india own',
    idea: 'An empire is many peoples under one ruler, and most of them weren’t asked. It lives on what it takes: taxes, land, crops, soldiers. In 1884 European powers met in Berlin to agree on rules for claiming Africa, and no African ruler was there. By 1914 they held nearly all of it. After 1945 it came apart fast. War had shaken the rulers. The ruled had organized, and wanted what the winners said they’d fought for.',
    hint: 'Who pays, who decides, and what does it cost to hold on?',
    example: `| 1884 to 1885 | A meeting in Berlin. No Africans are asked
| By 1914 | Only Liberia and Ethiopia are independent
| 1945 | The United Nations starts with 51 countries
| 1960 | 17 new members in a single year, 16 of them African
> Europe took most of Africa in about thirty years, and lost most of it in about thirty.
> The borders stayed. Many of them had been drawn by people who’d never seen the place.`,
    make: {
      number: [
        whole('joined', 'countries', (r) => {
          const i = r.int(0, 7), j = r.int(i + 1, 12), [y1, a] = MEMBERS[i], [y2, b] = MEMBERS[j]
          return { scene: { text: ['Members of the United Nations, at the end of each year.'], rows: [[String(y1), String(a)], [String(y2), String(b)]] }, ask: 'By how many did it grow?', value: b - a, slips: [], why: `${b} − ${a} = ${b - a}. ${joinedWhy(y1, y2)}` }
        }),
      ],
      choose: [
        ['fastest', (r) => {
          for (;;) {
            const i = r.int(0, 3), five = MEMBERS.slice(i, i + 5), grew = five.slice(1).map(([, n], k) => n - five[k][1]), most = Math.max(...grew)
            if (grew.filter((g) => g === most).length > 1) continue
            return { scene: { text: ['Members of the United Nations, at the end of each year.'], rows: five.map(([y, n]) => [String(y), String(n)]) }, ask: 'When did it grow the most?', options: grew.map((g, k) => { const t = `${five[k][0]} to ${five[k + 1][0]}`; return g === most ? good(t) : opt(t, `It grew by ${g} then.`) }), why: `It grew by ${most}. ${most === 23 ? 'In 1960 alone 17 countries joined, and nearly all of them were in Africa.' : 'Most of the new members had been colonies.'}` }
          }
        }],
      ],
    },
    items: `
@predict line india
In 1947 Britain leaves India in a hurry. A commission gets a few weeks to draw a border through two regions where people of different faiths, Hindus, Muslims and Sikhs among them, have long lived side by side.
? What happens when it’s announced?
= Millions leave home to cross it
- Hardly anyone moves ~ Overnight, millions were on the side where they no longer felt safe.
- The line is redrawn until all agree ~ There was no time, and no line would have suited everyone.
< More than 15 million people moved, with terrible violence on the way.
> India and Pakistan were free. The line that made them two was drawn in weeks, and people live with it still.
@all why-then decol
? What helped so many colonies in Asia and Africa become free between 1945 and 1960?
= In the war, Japan had driven European rulers out of much of Asia
= Movements for independence had organized, and wouldn’t go back
- The rulers all agreed that it was time ~ Some went quietly. France and the Netherlands fought to stay.
= New countries in the United Nations spoke up for the rest
> Each country that won made it harder to say no to those still waiting.
@wrong straight berlin own
Many borders in Africa run in straight lines.
? Which line about them is wrong?
- They were drawn on maps, by people far away. ~ Yes, and some had never been there.
- A line like that can cut one people in two. ~ It can, and it did.
= They follow the rivers and languages there.
- No African ruler was at the Berlin meeting. ~ Right. Not one.
> Rivers bend, and so do the edges of a language. A ruler on a desk doesn’t.
@sure all-africa berlin adwa
? By 1914 all of Africa was ruled from Europe.
= false
> Two countries weren’t. Ethiopia had beaten an Italian army in 1896, and Liberia was a republic. That’s close to all, and those two mattered to everyone else.
@order life own
? Put the life of an empire in order.
+ An army takes over a region
+ The people there are taxed to pay for the army
+ Those who pay and have no say begin to organize
+ Holding them down costs more than it brings in
+ The army goes home
> It can take ten years or five hundred. Watch the fourth step.`,
  }),
  skill({
    id: 'hist.wars', title: 'How one war led to another', facts: 'war1914 ww1after ww2 holocaust own',
    idea: 'In June 1914 the heir to Austria-Hungary was shot. By August most of Europe was at war, as each promise to help pulled in another country. Four empires fell. Germany lost, was given the blame and was made to pay. When the Depression came, millions voted for the Nazis. Japan attacked China in 1937, and Germany attacked Poland in 1939. During that war Nazi Germany and its helpers murdered six million Jews. That was the Holocaust.',
    hint: 'Follow the promises first. Then follow what the peace left behind.',
    example: `| July 28, 1914 | Austria-Hungary declares war on Serbia
| August 1 | Germany, on Russia, which is backing Serbia
| August 3 | Germany, on France, Russia’s ally
| August 4 | Britain, on Germany, for marching into Belgium
> Eight days. Old promises and plans pushed each step along, but people still chose it.
> The second war took longer to come. In 1945, 51 countries started the United Nations to keep there from being a third.`,
    make: {
      number: [
        whole('pulled-in', 'countries', (r) => {
          const lands = r.shuffle(LANDS).slice(0, 6), [a, b, ...rest] = lands, chain = r.int(1, 4), rows: [string, string][] = [], inside = [a, b]
          rest.forEach((land, i) => { const out = i >= chain, spare = rest.slice(chain); const on = out ? (spare.length > 1 ? spare[(i - chain + 1) % spare.length] : null) : i === 0 ? r.pick([a, b]) : inside[r.int(1, inside.length - 1)]; if (!out) inside.push(land); rows.push([land, on ? `Will join if ${on} is at war` : 'Has made no promises']) })
          const first = rows.filter(([, t]) => t.includes(` ${a} `) || t.includes(` ${b} `)).length
          return { scene: { text: [`${a} attacks ${b}. All the others keep their promises.`], rows: r.shuffle(rows) }, ask: `How many countries end up at war, counting ${a} and ${b}?`, value: inside.length, slips: [[2 + first, 'Follow it further. The ones who join pull in others.'], [inside.length - 2, `Count ${a} and ${b} too.`], [6, 'Not everyone here has a promise that reaches the war.']], why: `Start with two and go around until nobody new joins: ${inside.join(', ')}. In 1914, promises like these turned one quarrel into a war of continents.`, look: 'Each time a country joins, go through the list again.' }
        }),
      ],
    },
    items: `
@predict belgium war1914
It’s August 1914. To get at France, Germany marches through Belgium, which Britain has promised to protect.
? What does Britain do?
= Goes to war with Germany
- Stays out of it ~ Many there wanted to. The promise to Belgium tipped it.
- Joins in on Germany’s side ~ It had been drawing closer to France and Russia for ten years.
< Britain declared war on August 4. Its empire came in with it, from Canada to India.
> German planners wanted to get around France’s defenses, by way of Belgium. It cost them another enemy.
@all gone ww1after
? Which empires were gone soon after the First World War?
= The Ottoman Empire
- The British Empire ~ It was still there, and it lasted for decades more.
= Austria-Hungary
= The Russian Empire
> The German one fell as well. New countries came out of them, from Poland to Turkey, and new quarrels over where they end.
@wrong one-shot war1914
? Why did the First World War start? Which reply is wrong?
= A shooting in Sarajevo was the whole cause.
- Promises to help spread one quarrel to many countries. ~ Yes. Think of the list of dates.
- Germany backed Austria-Hungary against Serbia. ~ It did, and that made war likelier.
- Once Russia called up its army, Germany moved too. ~ Yes. Each feared being the slow one.
> The shooting was the spark. Historians still argue over who’s most to blame. None of them says it was only the shot.
@order between ww1after ww2
? Put the road from one war to the next in order.
+ The peace treaty blames Germany and makes it pay
+ The Depression leaves millions of Germans with no work
+ The Nazis win votes, and Hitler comes to power
+ Germany takes land from its neighbors, and nobody stops it
+ Germany invades Poland, and Britain and France go to war
> No step made the next one certain. At each of them, people could have done something else.
@sure asia ww2
? Japan was already at war in China before Germany invaded Poland.
= true
> Japan attacked in 1937, two years earlier. So when did the Second World War start? It depends on where you’re standing.
@choose league ww2 ww1after
The League of Nations was meant to stop wars. Every member had to agree, and the United States never joined. In 1931 Japan took Manchuria from China.
? What could the League do?
= Object, and not much more
- Send in its own army ~ It had none.
- Order the American navy to help ~ The United States wasn’t even a member.
- Vote Japan out of China ~ A vote doesn’t move an army, and Japan had a vote too.
> A rule that nobody will stand behind is only advice. Others were watching.`,
  }),
] }
