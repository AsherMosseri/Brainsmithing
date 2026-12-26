// Work and trade: where factories go and how things get moved, why places
// trade, and what the measures of a country's wealth leave out.

import { good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { sum, to } from '../help.ts'

export const TRADE: Unit = { title: 'Work and trade', skills: [
  skill({
    id: 'geo.supply-chain', title: 'How a thing gets to you', facts: 'box sea-share suez weber phone own',
    idea: 'A factory goes where the total bill is lowest: for materials, for people, and for moving things. If a job makes things lighter, like getting copper out of ore, do it by the mine. If it makes them heavier, like adding water to syrup, do it near the buyers. Then came the steel shipping box, in 1956. Loading a ship went from about $6 a ton to 16 cents, and a factory’s distance came to matter much less.',
    hint: 'Which weighs more to move, what goes in or what comes out?',
    example: `| To load a ton on a ship, 1956 | Cost
| Sacks and crates, by hand | $5.83
| In a steel box, by crane | $0.16
> The box can go from ship to train to truck without being opened.
> More than 80% of the world’s traded goods, by weight, go by sea.`,
    make: {
      number: [
        sum('each-item', 1, 'cents', (r) => ({ c: r.int(8, 60) * 100, n: r.pick([4000, 5000, 6000, 7000, 8000, 10000]) }), ({ c, n }) => c * 100 / n, ({ c, n }, v) => ({
          scene: { text: [`Sending one steel box across the ocean costs $${num(c)}. It holds ${num(n)} pairs of sneakers.`] }, ask: 'How many cents of the trip does each pair pay for?',
          slips: [[c / n, 'That’s in dollars. The question asks for cents.'], [n / c, 'That’s how many pairs go for a dollar. Divide the cost by the pairs.']],
          why: `$${num(c)} ÷ ${num(n)} is ${v} cents a pair. Split over a full box, an ocean is cheap.` })),
        sum('detour', 1, 'days', (r) => ({ km: r.int(70, 95) * 100, kn: r.int(28, 42) }), ({ km, kn }) => km / kn / 24, ({ km, kn }, v) => ({
          scene: { text: [`A canal is blocked, so a ship sails around a continent: ${num(km)} km farther. It goes ${kn} km an hour, day and night.`] }, ask: 'How many days does the detour add?',
          slips: [[km / kn, 'That’s in hours. A day has 24.'], [km / 24, `The ship covers ${kn} km in each of those hours.`]],
          why: `${num(km)} ÷ ${kn} ÷ 24 is ${v} days, and the ship burns fuel for each one.` })),
      ],
      predict: [['plant', (r) => {
        const lose = r.bool(), [what, into, where] = lose ? r.pick([['copper ore', 'copper', 'Next to the mine'], ['logs', 'boards', 'Next to the forest'], ['sugar cane', 'raw sugar', 'Next to the cane fields']] as const) : r.pick([['drink syrup', 'bottled soda', 'Next to the syrup works'], ['paint powder', 'cans of paint', 'Next to the powder mill'], ['bread mix', 'fresh bread', 'Next to the flour mill']] as const), b = lose ? r.int(2, 12) : r.int(30, 90), a = lose ? r.int(4, 9) * b : r.int(3, 9), rate = r.int(2, 8)
        return { scene: { rows: [['Goes in', `${a} tons of ${what}`], ['Comes out', `${b} tons of ${into}`], ['Moving a ton', `$${rate} for each 10 miles, either one`]] }, ask: 'Where should the plant go, to spend the least on moving?', options: [lose ? good(where) : opt(where, `Then you’d haul all ${b} tons to the buyers.`), lose ? opt('Next to the buyers', `Then you’d haul all ${a} tons there, and most of it isn’t what they want.`) : good('Next to the buyers'), opt('Halfway between', `Then you’d haul both, each for half the way. That’s never the cheapest of the three here.`)], then: `By the supply you move ${b} tons the whole way. By the buyers you move ${a}.`, why: lose ? 'When the job makes a thing lighter, do it before you haul it.' : 'When the job makes a thing heavier, haul the light part and finish it near the buyers.' }
      }]],
    },
    items: `
@all suez-week suez
In March 2021 one huge ship got stuck across the Suez Canal for six days.
? What followed?
= Hundreds of ships had to wait, or go around Africa
= Goods ran late in Europe, far from where it happened
- World trade stopped ~ About 12% of it passes through there. The rest went on.
- Only Egypt lost money ~ Everyone with goods on those ships did.
> A long chain is cheap when nothing goes wrong. A few narrow places, like Suez and Panama, carry a large part of it.
@wrong phone-made phone
In 2010, phones were put together in China from parts made in several countries.
? Which line about one well-known phone is wrong?
- The dearest parts came from places like South Korea and Germany. ~ Right. Memory and screens were worth more than the putting together.
= Since it was sent from China, most of its price went to China.
- The company that designed and sold it kept the biggest share. ~ Right, about 45%.
- “Made in” names the last stop. ~ Right. It says where the pieces came together.
> Only about 3% of its value was added in China. Look for who made the parts and who owns the design.
@sure sea-cheap sea-share box own
? Moving goods by ship is an old-fashioned way that planes have mostly replaced.
= false
> More than 80% of traded goods, by weight, still go by sea. Planes carry what’s light, dear or in a hurry, like medicine and phones.
@all cluster weber own
Many firms that make the same kind of thing set up in one small region, though land there is dear.
? What do they gain?
= Workers who know the job already live there
= Makers of parts and tools are close by
- They have fewer rivals ~ They’re surrounded by them.
- Rent is lower ~ It climbs, since everyone wants in.
> It’s called agglomeration. Film, chips and watches have all done it. When rents climb too far, some firms move out again.
@order shirt own
? Put a cotton shirt’s trip in order.
+ Cotton is picked and pressed into bales
+ A mill spins it to thread and weaves cloth
+ The cloth is cut and sewn, often in another country
+ Boxes of shirts cross the ocean to a warehouse
> Each step goes where that step is cheapest. Spinning takes machines, and sewing still takes many hands.`,
  }),
  skill({
    id: 'geo.trade', title: 'Why places trade', facts: 'gives-up tariff own',
    idea: 'Say your country is better at everything than its neighbor. Should it make everything? No. An hour spent on one thing is an hour not spent on another. So each place gains by making what costs it the least of the other thing, and trading for the rest. Both can end up with more. That’s comparative advantage. But “the country gains” isn’t “everyone gains”: a town that made what’s now bought abroad can lose its work.',
    hint: 'Don’t ask who’s faster. Ask what each gives up.',
    example: `| In one day | Fish | Baskets
| Ana’s village | 40 | 20
| Tomo’s village | 10 | 10
> Ana’s is better at both. A basket costs it 2 fish, and costs Tomo’s 1.
> So Tomo’s makes baskets and Ana’s fishes. If they swap at 3 fish for 2 baskets, each gets more than it could alone.`,
    make: {
      number: [
        sum('gives-up', 1, 'tons of rice', (r) => { const cloth = r.int(2, 12); return { cloth, rice: cloth * r.int(1, 4) + r.int(1, cloth), days: r.pick([1, 10]) } }, ({ cloth, rice }) => rice / cloth, ({ cloth, rice, days }, v) => ({
          scene: { text: [`With ${days === 1 ? 'a day’s' : 'ten days’'} work, a country can grow ${rice} tons of rice or weave ${cloth} rolls of cloth.`] }, ask: 'How many tons of rice does each roll of cloth cost it?',
          slips: [[cloth / rice, 'That’s how much cloth a ton of rice costs. Turn it over.'], [rice, 'That’s what all of the cloth costs. How much for one roll?']],
          why: `${rice} ÷ ${cloth} is ${v}, so that’s how many tons each roll costs. It’s the price you pay in what you didn’t make.` })),
        sum('tariff', 0, '$', (r) => ({ p: r.int(3, 40) * 10, t: r.pick([5, 10, 15, 20, 25]), n: r.pick([100, 200, 500]) }), ({ p, t, n }) => p * t / 100 * n, ({ p, t, n }, v) => ({
          scene: { text: [`A shop owner orders ${n} bikes from abroad, at $${p} each. Their own country charges a ${t}% tariff on bikes brought in.`] }, ask: 'How many dollars does the owner’s firm owe in tariff when the bikes land?',
          slips: [[p * t / 100, 'That’s for one bike.'], [p * n * (1 + t / 100), 'That’s bikes and tariff together.'], [p * n, 'That’s for the bikes. The tariff is on top.']],
          why: `${t}% of $${num(p * n)} is $${v.replace('about ', '')}. The one who brings the goods in pays it. After that, the shop, the maker abroad and the customer can each end up bearing some.` })),
      ],
      predict: [['who-makes', (r) => {
        // One is better at both, and the other still has something it gives up less for.
        const a1 = r.int(6, 12) * 2, b1 = r.int(2, 5) * 2, f = r.int(2, 4), a2 = a1 * f, b2 = b1, swap = r.bool(), [x, y] = r.pick([['Wool', 'Honey'], ['Tiles', 'Rope'], ['Cheese', 'Lamps']] as const)
        // In a day the first makes a1 of x or a2 of y, the second b1 of x or b2 of y. So x costs the first f of y, and the second only 1.
        const asksX = r.bool(), rows = [['Crates a day', x, y], ['Northland', String(swap ? b1 : a1), String(swap ? b2 : a2)], ['Southland', String(swap ? a1 : b1), String(swap ? a2 : b2)]], weak = swap ? 'Northland' : 'Southland', strong = swap ? 'Southland' : 'Northland'
        return { scene: { rows }, ask: `If both want to end up with more, which should make the ${(asksX ? x : y).toLowerCase()} and trade for the rest?`, options: [asksX ? good(weak) : opt(weak, `Each crate of it costs ${weak} a whole crate of ${x.toLowerCase()}. It costs ${strong} less.`), asksX ? opt(strong, `It’s faster at it. But each crate costs it ${f} crates of ${y.toLowerCase()}, and costs ${weak} only 1.`) : good(strong), opt('Neither: they shouldn’t trade', 'Each gives up something different, so there’s a gain to share.')], then: `A crate of ${x.toLowerCase()} costs ${strong} ${f} crates of ${y.toLowerCase()}. It costs ${weak} 1.`, why: `${strong} is better at both and still gains, by making ${y.toLowerCase()} and trading for ${x.toLowerCase()}.` }
      }]],
    },
    items: `
@all who-tariff tariff
A country puts a tax on steel from abroad.
? Who’s likely to be worse off?
= Firms there that make cars and tractors
= People there who buy a washing machine
- Steel mills in that country ~ They can charge more, now that the rival costs more.
- The government’s tax office, which has to pay the tariff ~ It collects it.
> It helps one trade that everyone can see and costs many others a little each. Other countries may answer with tariffs of their own.
@wrong trade-talk gives-up own
? Someone argues about trade. Which line doesn’t hold up?
- “We buy coffee because growing it here would cost far more.” ~ It holds. That’s the whole idea.
- “My town lost its shoe factory when shoes came from abroad.” ~ That happens, and it’s a real loss.
= “In any trade, what one country wins, the other must lose.”
- “Cheaper imports leave people money for other things.” ~ It holds. That’s part of the gain.
> Both sides can come out ahead, when both are free to say no. That doesn’t mean every person in both does.
@sure best-at-all gives-up
? A country that’s the best in the world at making everything has no reason to trade.
= false
> It can’t do everything at once. Each hour on the thing it’s least good at is taken from the thing it’s best at.
@all risk own
? What might a country want to be able to make at home, even if it’s cheaper abroad?
= Basic medicines, in case shipping stops
= Enough food to get through a bad year
- Coffee, in a land with snow ~ It would cost a fortune, and nobody’s safety hangs on it.
- Whatever its neighbors make ~ That gives up the gain for no reason.
> Cheap and safe can pull apart. How much to pay for safe is a choice, and people argue about where to draw the line.
@order chain-town own
? A factory town’s buyers turn to cheaper goods from abroad. Put what often follows in order.
+ Orders drop, and the factory lays people off
+ Shops nearby lose their customers
+ With shops closing too, young people move away for work
+ The school closes a wing for lack of children
> The gain is spread thin over the whole country. The loss lands on one place, and it can last.`,
  }),
  skill({
    id: 'geo.development', title: 'Measuring how a country is doing', facts: 'gdp hdi ppp life-gdp own',
    idea: 'The usual number is GDP per person: what a country makes in a year, divided by its people. It leaves a lot out. Cooking and caring for your own family count as nothing. It doesn’t say who got the money. A dollar buys more in some places than in others. So people also look at how long lives are, how many years children go to school, and how many babies live. Ask what a measure can’t see.',
    hint: 'What goes into this number, and who or what isn’t in it?',
    example: `| 2023 | Costa Rica | U.S.
| GDP per person | $17,000 | $83,000
| Length of life | 80.8 years | 78.4 years
> About a fifth of the money for each person, and longer lives.
> The UN’s Human Development Index mixes three things: health, schooling and income.`,
    make: {
      number: [
        sum('per-person', 0, '$', (r) => { const p = r.int(3, 90); return { g: r.int(Math.max(12, p), Math.min(900, p * 90)), p } }, ({ g, p }) => g * 1000 / p, ({ g, p }, v) => ({
          scene: { text: [`A country makes $${g} billion worth of goods and services in a year. It has ${p} million people. A billion is 1,000 million.`] }, ask: 'What’s its GDP per person, in dollars?',
          slips: [[g / p, 'A billion is 1,000 million. That’s in thousands.'], [p * 1000 / g, 'That’s upside down. Share the money among the people.']],
          why: `$${num(g * 1000)} million ÷ ${p} million people is ${v.replace(/^(about )?/, '$1$')} each. Nobody has to be earning that. It’s only the average.` })),
        sum('buys', 0, '$', (r) => { const here = r.int(8, 20) * 5, there = r.int(3, 12) * 5; return { here: Math.max(here, there + 20), there, pay: r.int(8, 40) * 1000 } }, ({ here, there, pay }) => pay * here / there, ({ here, there, pay }, v) => ({
          scene: { rows: [['The same basket', 'What it costs'], ['In the U.S.', `$${here}`], ['In Country B', `$${there}`]].map((x, i) => (i ? x : ['', x[1]])), text: [`Someone in Country B earns $${num(pay)} a year. The table shows what the same basket of food and rides costs.`] }, ask: 'How many dollars would they need in the U.S. to live as well?',
          slips: [[pay * there / here, 'Things cost more in the U.S., so they’d need more there, not less.'], [pay, 'That would buy fewer baskets in the U.S.']],
          why: `${num(pay)} ÷ ${there} is ${num(to(pay / there, 1))} baskets, and at $${here} each that’s ${v.replace(/^(about )?/, '$1$')}. Comparing this way is called purchasing power parity.` })),
      ],
    },
    items: `
@all counted gdp
? Which of these add to a country’s GDP?
= A haircut
= Building a hospital
= Cleaning up after a flood, by a paid crew
- A grandparent looking after a baby all year ~ Nobody’s paid, so it isn’t counted. A paid sitter would be.
- Selling a ten-year-old car to a neighbor ~ It was counted when it was new.
> It counts what’s made and paid for, good or sad. A flood can push it up.
@wrong says gdp own
Country X’s GDP per person doubled in ten years, with prices held steady.
? Which line can’t be read from that?
- Twice as much was made for each person. ~ That’s just what it says.
= Most people there became twice as rich.
- It grew by about 7% a year. ~ It works out: 70 ÷ 7 is 10 years to double.
- Its GDP grew faster than its population. ~ It had to, or each person’s share wouldn’t rise.
> The average can double while the gain goes to a few. Look at what a person in the middle earns.
@sure swap-chores gdp own
? Two neighbors start cleaning each other’s houses for $50 a week, instead of their own. That adds to GDP, though no more cleaning gets done.
= true
> It’s the same work, but now it’s paid for, so it counts. The number measures what goes through the market.
@sure rich-long life-gdp
? The country with more money per person is always the one where people live longer.
= false
> In 2023, people in Costa Rica could expect longer lives than people in the U.S., on about a fifth of the GDP per person. Money helps most when there’s little of it, and how it’s used matters too.
@all better own hdi
You want to know if life for ordinary people in a country is getting better.
? Which would tell you the most?
= How many babies live to be five
= What a family in the middle earns
- How tall its tallest building is ~ That tells you about one building.
- How much it sells to other countries ~ That can grow with nobody at home better off.
> A baby’s chances depend on clean water, food, roads, nurses and the mother’s schooling. That one number carries many others.
@predict hdi-low hdi
The Human Development Index multiplies three scores together, for health, school and income, and takes a cube root.
Two countries have the same total. One has three even scores. The other has a very low one for school.
? Which has the lower index?
= The one with the very low score
- They’re the same, since the totals are ~ They would be if the scores were only added up.
- The one with even scores ~ Even scores multiply to the most.
< For example, 0.6 × 0.6 × 0.6 is 0.216, and 0.9 × 0.7 × 0.2 is 0.126.
> It’s built so that a lot of money can’t fully make up for no schools.`,
  }),
] }
