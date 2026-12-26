// Since 1929: the Depression, the Cold War and space, civil rights, computers
// and the web, and why people live longer.

import { good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { whole } from '../help.ts'

/** Percent of grown people registered to vote, March 1965 and November 1988, from the Department of Justice. */
const REGISTERED = [['Alabama', 19.3, 69.2, 68.4, 75], ['Georgia', 27.4, 62.6, 56.8, 63.9], ['Mississippi', 6.7, 69.9, 74.2, 80.5], ['North Carolina', 46.8, 96.8, 58.2, 65.6], ['South Carolina', 37.3, 75.7, 56.7, 61.8], ['Virginia', 38.3, 61.1, 63.8, 68.5]] as const
const tenth = (n: number): number => Math.round(n * 10) / 10

export const SINCE: Unit = { title: 'The last hundred years', skills: [
  skill({
    id: 'hist.depression', title: 'How a slump feeds itself', facts: 'fed crash banks fdic tariff own',
    idea: 'In 1929 share prices crashed in New York. That hurt, but the deeper trouble went in a circle. People were afraid, so they spent less. Shops sold less and let workers go, and those workers spent less still. People ran to get their savings out. But a bank doesn’t keep them in a drawer: most of the money is lent out. About 9,000 banks shut in four years. By 1933 around one American worker in four had no job.',
    hint: 'One person’s spending is another one’s pay. Follow it around.',
    example: `| A family | Saves every dollar, to be safe
| A shoe shop | Sells half as many shoes
| The shoe factory | Lets a third of its workers go
| Those families | Now they buy nothing either
> Each of them did the careful thing. Together they made what they were afraid of.
> That’s why it took someone outside the circle, in the end the government, to spend when nobody else would.`,
    make: {
      number: [
        whole('bank-run', 'people', (r) => {
          const each = r.pick([50, 100, 200, 250]), pays = r.int(3, 20) * 10, pct = r.pick([5, 10, 20]), total = each * pays * 100 / pct
          return { scene: { rows: [['Savings in it', usd(total)], ['Kept as cash', `${pct}% of that`], ['Lent out', 'All the rest'], ['Each saver has', usd(each)]] }, ask: 'A rumor starts, and everyone wants their savings today. How many people can the bank pay before the cash is gone?', value: pays, slips: [[total / each, 'That’s how many savers it has. It keeps only part of the money.'], [total * pct / 100, 'That’s the cash in dollars. Now see how many savers it covers.']], why: `${pct}% of ${usd(total)} is ${usd(total * pct / 100)}, and ${usd(total * pct / 100)} ÷ ${usd(each)} is ${pays}. It has ${num(total / each)} savers. So once people start to run, it makes sense to be early.` }
        }),
        whole('way-back', '%', (r) => {
          const [down, back] = r.pick([[20, 25], [50, 100], [60, 150], [75, 300], [80, 400], [90, 900]] as const), a = r.int(2, 20) * 20, b = a * (100 - down) / 100
          return { scene: { text: [`A share falls from ${usd(a)} to ${usd(b)}. That’s ${down}% down.`] }, ask: `By how many percent does it have to rise to get back to ${usd(a)}?`, value: back, slips: [[down, `That’s ${down}% of the small number now, and it isn’t enough.`]], why: `It has to gain ${usd(a - b)}, starting from only ${usd(b)}. That’s ${back}%. After 1929, American share prices took 25 years to get back.`, look: 'Start from where it is now, not from where it was.' }
        }),
      ],
    },
    items: `
@predict insured fdic
In 1933, 4,000 American banks shut. Then the government promises to pay people back if an insured bank fails.
? How many insured banks shut in 1934?
= Nine
- About 4,000 again ~ The promise changed what people did, before it paid out much at all.
- About 1,000 ~ It dropped a lot further than that.
< Nine insured banks, and 52 without the insurance.
> If your savings are safe either way, there’s no reason to run. And if nobody runs, the bank lives.
@choose all-save own
In a slump, it’s wise for one family to spend less and save more.
? What happens if every family does it in the same month?
= Shops sell less, and people lose jobs
- Everyone ends the year with more ~ They would, if their pay kept coming.
- Prices in the shops go up ~ With fewer buyers, they tend to fall.
- Banks run out of room for it ~ They’d be glad of it. The trouble starts in the shops.
> What’s right for one can be wrong for all at once. Standing up at a concert works that way too.
@all wall tariff
In 1930 the United States put high taxes on goods from abroad. World trade fell by about two-thirds from 1929 to 1934.
? What’s fair to say?
= American sellers abroad lost customers too
- The tax alone caused the whole fall ~ People everywhere were buying less. Scholars still argue about the tax’s share.
= Trade was falling for more than one reason
- Factories at home gained as many sales as were lost ~ Sales to Europe alone fell by two-thirds.
> A wall works both ways. How much it worsened things is still argued over, and that’s an honest answer.
@wrong failed banks fed
A bank shuts during the Depression.
? Which line is wrong?
- It had lent out most of what people put in. ~ Yes. That’s what banks do.
- Fear alone could bring down a sound bank. ~ It could, if enough people came on one day.
= Someone at the bank must have taken the money.
- Other people’s loans dried up with it. ~ Yes, so shops and farms failed next.
> Most of the money was in houses, farms and shops. You can’t hand that over a counter on a Tuesday.
@order circle own
? Put one turn of the circle in order.
+ People hear that a bank is in trouble
+ They line up to take their money out
+ The bank runs out of cash and shuts
+ Shops with their money in it can’t pay their workers
+ Those workers stop buying
> And then the next bank’s borrowers can’t pay either.
@sure only-crash crash fed banks
? The stock market crash of 1929 is enough by itself to explain the Great Depression.
= false
> Waves of bank failures, less and less money going around, and mistakes by the Federal Reserve turned a slump into a decade.`,
  }),
  skill({
    id: 'hist.cold-war', title: 'A war both sides avoided', facts: 'proxy cuba wall sputnik nasa own',
    idea: 'After 1945 the United States and the Soviet Union each wanted the world to run their way, and each soon had bombs that could end it. So they never fought each other head-on. They raced, they spied, and they backed opposite sides in other people’s wars, from Korea to Angola. In 1957 the Soviets put up Sputnik. In 1969 Americans walked on the Moon. The closest call came over Cuba in 1962, and a deal, part of it secret, ended it.',
    hint: 'Ask what each side feared the other would do.',
    example: `| Points for you | They hold back | They build
| You hold back | 8 | 2
| You build | 10 | 4
> If they hold back, building gets you 10 and not 8. If they build, it gets you 4 and not 2.
> So you build. They think the same way, and you both end up with 4.
> Both holding back would have given each of you 8. That’s an arms race in one table.`,
    make: {
      predict: [
        ['arms-race', (r) => {
          const hold = r.int(6, 9), sucker = r.int(1, 2), both = r.int(3, 5), race = r.bool(), tempt = race ? hold + r.int(1, 4) : hold - r.int(1, 4), alone = race ? sucker : both + r.int(1, 2)
          const say = (t: string, right: boolean, why: string) => (right ? good(t) : opt(t, why)), look = 'Go down each column and see which row gives more.'
          return {
            scene: { rows: [['Points for you', 'They hold back', 'They build'], ['You hold back', String(hold), String(alone)], ['You build', String(tempt), String(both)]], text: ['The other country has the same table. Neither knows what the other will do.'] }, ask: 'Each does what’s best for itself, whatever the other does. Where do they end up?',
            options: [say(`Both build, with ${both} each`, race, look), say(`Both hold back, with ${hold} each`, !race, look), opt('One builds, and the other holds back', 'The two tables are the same, so they come to the same choice.')],
            then: race ? `Building gives more in both columns: ${tempt} over ${hold}, and ${both} over ${alone}.` : `Holding back gives more in both columns: ${hold} over ${tempt}, and ${alone} over ${both}.`,
            why: race ? 'They both wanted the top left corner, and neither could trust the other to stay there.' : 'Here building doesn’t pay. That’s what inspections and treaties try to do: change the numbers in the table.',
          }
        }],
      ],
    },
    items: `
@predict secret cuba
In October 1962 the Soviets are building missile sites in Cuba. After two tense weeks they say that they’ll take the missiles out.
? What did the public not hear?
= That American missiles would leave Turkey
- That the missiles had been fakes ~ They were real, and photos from planes showed the sites.
- That Cuba had asked them to go ~ Cuba’s leaders were angry that they hadn’t been asked.
< An American official told the Soviet ambassador in private. The missiles in Turkey were gone by April 1963.
> Each side needed something to show at home. It worked because one part of the deal stayed quiet.
@all beep sputnik nasa
? Which of these came out of the shock of Sputnik?
= NASA
- The first atomic bomb ~ That was 1945, twelve years before.
= A Pentagon research agency that later linked up computers
- The first long-distance phone call ~ People had been making those for decades.
> A beep from a metal ball got a country to pay for science. The internet is a grandchild of it.
@wrong cold proxy
? Which line about the Cold War is wrong?
- The two big powers never fought each other head-on. ~ Right. They came close.
- They backed opposite sides in Korea and Vietnam. ~ Yes, with weapons, money or soldiers.
= It’s called cold because nobody died in it.
- Smaller countries paid much of the price. ~ They did, in millions of lives.
> It was cold in Washington and Moscow. It was hot in Korea, Vietnam, Angola and Afghanistan.
@order wall wall
? Put the story of the Berlin Wall in order.
+ Germany is split between the winners of the war
+ Over two million people leave the East
+ The East shuts the border in Berlin overnight
+ An official says on live TV that people may cross at once
+ Crowds climb through that same night
> The official had only just been handed the note. The wall had stood for 28 years.
@choose hotline cuba
After Cuba, the two governments set up a direct line between their capitals.
? Why would enemies want that?
= To clear up a mix-up before it became a war
- Because they had decided to be friends ~ They stayed rivals for almost thirty years more.
- To make it easier to spy on each other ~ They had better ways to do that.
- Because ordinary mail had stopped running ~ It ran. It was too slow for a crisis.
> In 1962 messages took hours to arrive and be put into the other language. That’s a long time with missiles waiting.
@sure keep-out wall
? The Berlin Wall was built to keep people from the West out of the East.
= false
> It was built to keep people in. Close to 200,000 had left the East in 1960 alone, many of them young and trained.`,
  }),
  skill({
    id: 'hist.civil-rights', title: 'Courts, crowds and laws', facts: 'brown bus vra reg own',
    idea: 'In 1896 the U.S. Supreme Court allowed “separate but equal”. Separate was enforced, and equal wasn’t. Changing that took three things that leaned on each other. Lawyers brought case after case, until in 1954 the Court ruled that separate schools can’t be equal. People refused to go along: in Montgomery they stayed off the buses for a year. And the pressure brought laws, in 1964 and 1965. The famous days were planned, often by people nobody has heard of.',
    hint: 'Look for the three: a case in court, people in the street, a law.',
    example: `| 1954 | Jo Ann Robinson’s group warns the mayor about the buses
| 1955, March | Claudette Colvin, 15, is arrested on one
| 1955, December 1 | Rosa Parks is arrested
| December 5 | The boycott begins
| 1956 | A court case, with Colvin in it, ends it
> It looks sudden from far away. Up close it’s two years of work.
> About 300 cars drove people to their jobs, on a schedule.`,
    make: {
      number: [
        whole('fares', '$', (r) => {
          const rides = r.int(10, 40) * 1000, pct = r.pick([60, 70, 75, 80, 90]), days = r.int(5, 30), day = rides * pct / 100 * 0.1
          return { scene: { text: ['Riders stop using a city’s buses, to protest how they’re treated. The numbers are made up.'], rows: [['Before', `${num(rides)} rides a day`], ['Fare', '10 cents a ride'], ['Now missing', `${pct}% of the rides`]] }, ask: `How much does the bus company lose in ${days} days?`, value: Math.round(day * days), slips: [[Math.round(rides * 0.1 * days), `Not every rider stopped. It’s ${pct}% of them.`], [Math.round(day), 'That’s one day.'], [Math.round(day * days * 10), 'A fare is 10 cents, so a dollar takes ten rides.']], why: `${pct}% of ${num(rides)} is ${num(rides * pct / 100)} rides, or ${usd(day)} a day. Over ${days} days that’s ${usd(day * days)}. The people treated worst turned out to be the ones the company lived on.` }
        }),
        ['gap', (r) => {
          const [state, b1, w1, b2, w2] = r.pick(REGISTERED), before = tenth(w1 - b1), after = tenth(w2 - b2), late = r.bool()
          const [y, w, b, g] = late ? ['1988', w2, b2, after] as const : ['1965', w1, b1, before] as const
          return { scene: { text: [`${state}. Percent of grown people who were registered to vote.`], rows: [['', '1965', '1988'], ['Black', b1.toFixed(1), b2.toFixed(1)], ['White', w1.toFixed(1), w2.toFixed(1)]] }, ask: `How many points wide was the gap in ${y}? Give one decimal place.`, num: { value: g, unit: 'points', places: 1 }, slips: [[late ? before : after, `That’s the gap in ${late ? '1965' : '1988'}.`], [tenth(Math.abs(b2 - b1)), 'That’s how much Black registration changed. Hold the two groups side by side in one year.']], why: `${w.toFixed(1)} − ${b.toFixed(1)} = ${g.toFixed(1)}. The gap went from ${before.toFixed(1)} points to ${after.toFixed(1)}. The Voting Rights Act became law in August 1965.` }
        }],
      ],
    },
    items: `
@choose fast bus
Rosa Parks was arrested on a Thursday. On Monday most Black riders in Montgomery stayed off the buses.
? How could it start so fast?
= A women’s group had been planning one
- A whole city had the same idea at once ~ It looked that way. Someone printed the leaflets that night.
- The mayor had called for it ~ The mayor had been warned, and had done little.
- Nobody there had ever been arrested before ~ Others had, that same year.
> Jo Ann Robinson and the Women’s Political Council had written to the mayor the year before. They were ready.
@predict ended bus
The boycott has gone on for months. The bus company is losing money.
? What ends separate seating on the buses?
= A ruling in court
- The company changes its rule on its own ~ It might have, for the money. City leaders wouldn’t have it.
- A vote in the city ~ Most Black citizens there weren’t allowed to vote.
< A federal court ruled against the city in June 1956, and in November the Supreme Court agreed.
> The boycott kept the pressure on, and the case made it law. Either one alone could have failed.
@all pressure bus
? What helped the boycott last more than a year?
= About 300 cars shared by riders
= Churches to meet and plan in
- A promise from the city not to punish the leaders ~ The city charged more than 80 of its leaders.
- One famous speaker who did it all ~ Martin Luther King Jr. mattered a great deal. So did thousands who walked.
> People like to remember one hero. It took a schedule, gas money and a lot of worn-out shoes.
@wrong decision brown
? Which line about the school decision of 1954 is wrong?
- All of the justices agreed. ~ Yes, every one.
- It threw out “separate but equal” in public schools. ~ Yes, after 58 years.
- Many states fought it. ~ They did, for years.
= Within a year, schools everywhere were mixed.
> In 1955 the Court said to do it “with all deliberate speed”. Many places heard only “deliberate”.
@order lean brown bus vra
? Put these in order.
+ A court allows separate train cars, if they’re “equal”
+ A court says separate schools can’t be equal
+ Montgomery’s riders stay off the buses
+ Marchers in Selma are attacked, and the country sees it
+ Congress bans the tests that kept people from voting
> From the first to the last is 69 years. The last four fit into eleven.
@sure tired bus
? Rosa Parks was the first person arrested for not giving up a seat on a Montgomery bus.
= false
> Claudette Colvin, who was 15, had been arrested nine months before. Colvin also took the city to court, with others, and won.`,
  }),
  skill({
    id: 'hist.computers', title: 'From punched cards to the web', facts: 'census chips apollo intel sputnik lo web moore own',
    idea: 'Nobody invented the internet in one go. In 1890 the U.S. census had more people than clerks could count, so cards with holes were read by machine. The transistor came in 1947, and by 1960 or so there were ways to put many on one chip. Early chips cost so much that spacecraft and missiles were the main buyers, and big orders helped them get cheap. The Pentagon linked its first two computers in 1969. In 1993 a lab in Switzerland gave the web away.',
    hint: 'Ask who needed it first, and who paid for it.',
    example: `| 1890 | A census needs counting: punched cards
| 1947 | Phone lines need better switches: the transistor
| 1962 | A Moon computer has to be small: chips
| 1969 | Scientists share a few big computers: a network
| 1991 | Physicists share papers: the web
> Each one was built for a dull job. The fun came afterward, from other people.`,
    make: {
      number: [
        whole('doubling', 'transistors', (r) => {
          const start = r.pick([1000, 2000, 2300, 3000, 5000]), y0 = r.pick([1970, 1971, 1972, 1974]), k = r.int(2, 7), v = start * 2 ** k
          return { scene: { text: [`A chip from ${y0} has ${num(start)} transistors. Say the number doubles every two years.`] }, ask: `How many would a chip have in ${y0 + 2 * k}?`, value: v, slips: [[start * 2 * k, `That adds the same each time. Doubling grows on what’s there.`], [start * 2 ** (2 * k), 'It doubles every two years, not every year.'], [start * k, `That’s ${k} times. It should double ${k} times.`]], why: `${2 * k} years is ${k} doublings: ${num(start)} × ${2 ** k} = ${num(v)}. Intel’s first processor, in 1971, had 2,300. Real chips kept close to this for about forty years.` }
        }),
      ],
    },
    items: `
@predict login lo
It’s October 29, 1969. Someone at a computer in Los Angeles starts to type LOGIN to a computer hundreds of miles north. It’s the first message on the network that led to the internet.
? How much gets through?
= The letters LO
- The whole word, and a greeting back ~ That took a second try.
- Nothing at all ~ A little did.
< The other computer crashed on the G.
> So the first word on the network was “lo”. Nobody had thought to prepare a better one.
@choose free web
In 1993 CERN, a physics lab in Switzerland, said that anyone could use the web’s code for free.
? What did that allow?
= Anyone could build a site without asking
- CERN could charge a fee for each page ~ It gave up the chance to do that.
- Scientists alone could get online ~ It was just the other way.
- A single company could own the links ~ That’s what it prevented.
> There were other systems for sharing pages. The one that nobody had to pay for won.
@wrong which-first web lo
? Which line is wrong?
- The internet joins computers. The web is pages that travel on it. ~ Yes. The one carries the other.
= The web came first, and the internet was built to carry it.
- The network that grew into the internet began in 1969. ~ Yes, with two computers.
- The web began at a physics lab. ~ Yes, to help scientists share their work.
> The internet’s roots are twenty years older than the web’s.
@order pile census chips lo web
? Put these in order, each one standing on what came before.
+ Cards with holes count a whole country
+ A transistor replaces a glass tube
+ Many transistors sit on one chip
+ Two computers far apart send a message
+ Pages link to other pages, anywhere
> No single person could have gone from the first to the last. It took about a hundred years.
@sure cheap apollo
? NASA put chips in the Moon computer because they were cheaper than single transistors.
= false
> They cost many times more. NASA paid, because a spacecraft has to be small and light. Orders like that helped to bring the price down for everyone.
@all paid census sputnik apollo own
? Which of these did a government pay for early on?
= Machines to count the census
= The first network between far-off computers
- The first video on a social site ~ That came much later, from a small company.
= Chips for spacecraft
> A government can buy something before it’s good or cheap. Companies often come in once it is.`,
  }),
  skill({
    id: 'hist.long-life', title: 'Why people live longer', facts: 'childhood e0 variol onesimus snow smallpox own',
    idea: 'For most of history, about half of all children didn’t live to grow up. Today it’s around 4 in 100 worldwide. So an old “life expectancy of 40” misleads: people who got through childhood often lived well past it. What changed? Cleaner water, better food, and vaccines. The first vaccine, in 1796, grew out of something older. In parts of Africa and Asia, people had long given a small dose of smallpox to prevent a bad case. By 1980 smallpox was gone.',
    hint: 'An average mixes the very young with the old. Then ask what stopped the germs.',
    example: `| England, 1841 | Expected length of life
| At birth | About 40
| At age 5 | About 55
| At age 50 | About 71
> Read down. The longer someone had lived, the later the age they could expect to reach.
> Today, at birth, it’s over 81 there.`,
    make: {
      number: [
        whole('passes-on', 'people', (r) => {
          const n = r.pick([4, 5, 10, 12, 15, 20]), pct = r.pick([20, 25, 40, 50, 60, 75, 80, 90].filter((p) => n * (100 - p) % 100 === 0)), sick = r.int(2, 9), now = n * (100 - pct) / 100
          return { scene: { text: [`With no vaccine, each person with this illness gives it to ${n} others. Now ${pct}% of people are immune, spread evenly.`] }, ask: `${sick} people have it. About how many do they give it to now?`, value: sick * now, slips: [[sick * n, `${pct}% of those can’t catch it.`], [now, `That’s for one person. There are ${sick}.`], [sick * n * pct / 100, 'Those are the ones who are protected. Who’s left?']], why: `Each would meet ${n} who could catch it, and now it’s ${now}. ${sick} × ${now} = ${sick * now}. ${now < 1 ? 'Fewer each time.' : now === 1 ? 'At one each, it stops growing. A few more immune, and it dies out.' : 'It’s slower, and it still grows.'}` }
        }),
      ],
    },
    items: `
@predict together smallpox
It’s 1967, in the middle of the Cold War. The World Health Organization wants to wipe out smallpox everywhere.
? What do the United States and the Soviet Union do?
= Work on it together
- Each keep the other out ~ In most things they did. Not in this one.
- Leave it to the countries that have it ~ They sent vaccine, money and people.
< Soviet vaccine and experts from both sides went out together. In 1980 it was declared gone.
> It’s still the only human disease ever wiped out.
@all pump snow own
London, 1854. John Snow marks each case of cholera on a map. They crowd around one water pump.
? What would make the case against the water stronger?
= People farther away who drank from it fell ill as well
- The street smelled bad ~ Everybody blamed the smell. That was the old idea.
= People near it who got their water elsewhere stayed well
- The pump was the newest in the area ~ Its age tells you nothing about the water.
> A map shows you where to look. To know why, find people who break the pattern of place and keep the pattern of water.
@wrong forty e0 childhood
“In England in 1841, life expectancy at birth was about 40.”
? Which line gets it wrong?
- It’s an average over everyone who was born. ~ Yes, and that’s the catch.
- A child who reached 5 could expect to see about 55. ~ Yes. The most dangerous years were over.
= Someone of 40 was close to the end of life.
- Children’s deaths pull the number down a long way. ~ Yes. Early deaths count for a lot in an average.
> There were always old people. There were just fewer who got the chance.
@order chain variol onesimus smallpox
? Put this chain in order.
+ In parts of Africa and Asia, people give a small dose of smallpox
+ In Boston an enslaved man, Onesimus, explains how it’s done
+ In England, cowpox is found to protect with far less risk
+ Teams carry vaccine to every country that has smallpox
+ Nobody on Earth catches it anymore
> The first step has no name on it. Many people worked it out, in many places.
@sure english variol onesimus
? Protecting people from smallpox on purpose began with an English doctor in 1796.
= false
> The vaccine did. Before it, people in Africa, India and China had been doing something like it for a long time. In 1721 Onesimus, enslaved in Boston, taught it to people there.
@wrong believed snow
John Snow showed in 1854 that cholera came with the water.
? Which line about what came next is wrong?
= Doctors changed their minds within days.
- The handle was taken off the pump. ~ Yes, so nobody could draw water there.
- London built great new sewers. ~ Yes, after a summer when the river stank.
- An outbreak in 1866 hit streets not yet on the new sewers. ~ Yes, and that settled it for many.
> Being right isn’t the same as being believed. That took twelve years, and another outbreak.`,
  }),
] }
