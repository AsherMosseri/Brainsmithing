// Spending: comparing prices, tax at the register, sales, subscriptions, a budget.

import { cent, count, dollars, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'

/** What's sold by size: how it's said, one of its units, the sizes it comes in, and about what one costs, in cents. */
const GOODS: readonly (readonly [(n: number) => string, string, readonly number[], readonly [number, number]])[] = [
  [(n) => `A ${n}-pound bag of rice`, 'pound', [2, 5, 10], [90, 210]], [(n) => `A ${n}-ounce jar of peanut butter`, 'ounce', [16, 28, 40], [14, 28]], [(n) => `A ${n}-ounce bottle of olive oil`, 'ounce', [17, 25, 34], [40, 85]],
  [(n) => `A pack of ${n} sheets of paper`, 'sheet', [100, 250, 500], [1, 3]], [(n) => `A pack of ${n} batteries`, 'battery', [4, 8, 20], [40, 110]], [(n) => `Laundry soap for ${n} loads`, 'load', [32, 64, 96], [14, 30]],
  [(n) => `A ${n}-ounce bag of trail mix`, 'ounce', [6, 14, 26], [38, 70]], [(n) => `A box of ${n} pencils`, 'pencil', [12, 24, 72], [8, 22]],
]
/** Cents for one, to the tenth. */
const tenth = (price: number, size: number): number => Math.round(price / size * 1000 + 1e-7) / 10
/** What's in hand, the tax, and the highest price it pays for. Only where a register that rounds to the nearest cent agrees with dividing and rounding down: at $50 and 8%, a $46.30 tag rings up at $50.00. */
const MOST: readonly (readonly [max: number, pct: number, price: number])[] = [4, 5, 6, 7, 8].flatMap((pct) => Array.from({ length: 19 }, (_, i) => 30 + i * 5).flatMap((max) => {
  const price = Math.floor(max * 10_000 / (100 + pct)), over = Math.floor(((price + 1) * (100 + pct) + 50) / 100)
  return over > max * 100 && max * 10_000 % (100 + pct) !== 0 ? [[max, pct, price / 100] as const] : []
}))
const SPACE = ['a jacket', 'headphones', 'a backpack', 'a keyboard', 'a tent', 'a lamp', 'a pair of cleats'] as const

export const SPENDING: Unit = { title: 'Spending', skills: [
  skill({
    id: 'mo.unit-price', title: 'Unit price', facts: 'own',
    idea: 'To compare two sizes, find what one ounce, sheet or load costs in each: divide the price by the amount. The bigger box is often cheaper that way, but not every time, and stores know you assume it is. Shelf tags often print the unit price in small type. Check that both tags use the same unit. And a cheap ounce you throw away wasn’t cheap.',
    hint: 'Divide the price by the amount, for each size, in the same unit.',
    example: `| | Small | Large
| Size | 16 ounces | 40 ounces
| Price | $3.20 | $8.80
| One ounce | 20¢ | 22¢
> $3.20 ÷ 16 = $0.20, and $8.80 ÷ 40 = $0.22.
> Here the small one wins.`,
    make: {
      number: [
        ['one', (r) => {
          const [said, unit, sizes, [lo, hi]] = r.pick(GOODS), size = r.pick(sizes), price = cent(size * r.int(lo, hi) / 100 + r.int(0, 9) / 100), right = tenth(price, size)
          return { scene: { text: [`${said(size)} costs ${usd(price, true)}.`] }, ask: `How much is one ${unit}, in cents? Go to the nearest tenth of a cent.`, num: count(right, 'cents', 1), slips: [[Math.round(size / price * 10) / 10, 'That’s how much a dollar buys. Divide the price by the amount.']], why: `${usd(price, true)} ÷ ${size} is about ${num(right)} ${right === 1 ? 'cent' : 'cents'}.` }
        }],
        ['saves', (r) => {
          const small = r.pick([2, 4, 5]), times = r.pick([2, 3, 4]), big = small * times, one = r.int(6, 30) / 4, off = r.int(1, 6) / 2, priceSmall = cent(one * small / 2), priceBig = cent(priceSmall * times - off)
          return { scene: { rows: [['', 'Small bag', 'Big bag'], ['Pounds', String(small), String(big)], ['Price', usd(priceSmall, true), usd(priceBig, true)]] }, ask: `You need ${big} pounds. How much does the big bag save over small ones?`, num: dollars(off, 2), slips: [[cent(priceBig - priceSmall), `Compare the same amount: ${times} small bags against one big one.`]], why: `${times} small bags cost ${usd(priceSmall * times, true)}. The big one is ${usd(priceBig, true)}, so it saves ${usd(off, true)}.` }
        }],
      ],
      choose: [
        ['cheapest', (r) => {
          // Four sizes, one of them a clear winner, and not always the biggest.
          const base = r.int(16, 30), win = r.int(0, 3), sizes = [8, 12, 20, 32], cents = sizes.map((_, i) => (i === win ? base - r.int(3, 5) : base + r.int(0, 6)))
          const tag = (i: number) => `${sizes[i]} ounces for ${usd(sizes[i] * cents[i] / 100, true)}`
          return { ask: 'Which box costs the least for each ounce?', options: sizes.map((_, i) => (i === win ? good(tag(i)) : opt(tag(i), `That’s ${cents[i]}¢ an ounce. One of the others is ${cents[win]}¢.`))), why: `${usd(sizes[win] * cents[win] / 100, true)} ÷ ${sizes[win]} is ${cents[win]}¢ an ounce, the lowest of the four.` }
        }],
      ],
    },
    items: `
@all fair own
A 10-pound bag of oranges is cheaper by the pound than a 3-pound bag.
? When is the small bag still the better buy?
= Half of the big bag would go bad before you got to it
= You only want oranges this once
- The small bag has a brighter label ~ That’s what a label is for. It doesn’t change the price of an orange.
- The big bag is heavier to look at ~ Its weight is what you’re paying for.
> Unit price compares what you use. Fruit you throw out raises the price of the rest.
@all tags own
Two shelf tags show unit prices: “$3.52 per pound” and “28¢ per ounce”.
? What do you need, to compare them?
= That a pound is 16 ounces
= Both in the same unit
- The size of each package ~ The unit price has that worked out already.
- Which brand is better known ~ That may matter to you, but it isn’t part of the price.
> $3.52 ÷ 16 = 22¢ an ounce. So the one priced by the pound is cheaper, though its number looks bigger.
@wrong shelf own
| Tag | Price | Amount | Unit price
| A | $4.00 | 20 ounces | 20¢ an ounce
| B | $6.30 | 30 ounces | 21¢ an ounce
| C | $2.40 | 10 ounces | 24¢ an ounce
| D | $9.00 | 50 ounces | 18¢ an ounce
| E | $5.50 | 25 ounces | 20¢ an ounce
? One tag has its unit price wrong. Which?
- A ~ $4.00 ÷ 20 = 20¢. That’s right.
- B ~ $6.30 ÷ 30 = 21¢. That’s right.
- C ~ $2.40 ÷ 10 = 24¢. That’s right.
- D ~ $9.00 ÷ 50 = 18¢. That’s right.
= E
> $5.50 ÷ 25 = 22¢.`,
  }),
  skill({
    id: 'mo.sales-tax', title: 'Sales tax', facts: 'sales-tax own',
    idea: 'In most of the U.S. the price on the shelf isn’t what you pay. Sales tax is added at the register, and the rate depends on where you are and sometimes on what you buy. To add 7% in one step, multiply by 1.07. To go backward from a total, divide by 1.07. Taking 7% off the total doesn’t work, because 7% of a bigger number is bigger.',
    hint: 'Multiply by 1 plus the rate to add tax. Divide by the same number to take it back out.',
    example: `| Price on the tag | $40.00
| Sales tax, 7% | $2.80
| At the register | $42.80
> $40 × 1.07 = $42.80, in one step.
> Backward: $42.80 ÷ 1.07 = $40.`,
    make: {
      number: [
        ['total', (r) => {
          const price = r.int(6, 90), pct = r.pick([4, 5, 6, 7, 8]), right = cent(price * (1 + pct / 100))
          return { scene: { text: [`The tag says ${usd(price)}. Sales tax here is ${pct}%.`] }, ask: 'What do you pay at the register?', num: dollars(right, 2), slips: [[cent(price * pct / 100), 'That’s the tax alone. Add it to the price.'], [price + pct, `${pct}% isn’t ${usd(pct)}. It’s ${pct} cents on each dollar.`], [cent(price * (1 - pct / 100)), 'Tax goes on, not off.']], why: `${usd(price)} × ${1 + pct / 100} = ${usd(right, true)}.` }
        }],
        ['back', (r) => {
          const price = r.int(2, 16) * 5, pct = r.pick([5, 6, 8, 10]), total = cent(price * (1 + pct / 100))
          return { scene: { text: [`A receipt’s total is ${usd(total, true)}, with ${pct}% sales tax in it.`] }, ask: 'What was the price before tax?', num: dollars(price, 2), slips: [[cent(total * (1 - pct / 100)), `That takes ${pct}% of the total. The tax was ${pct}% of the price, which is smaller.`], [cent(total * (1 + pct / 100)), 'That adds the tax a second time.']], why: `The total is ${100 + pct}% of the price, so divide: ${usd(total, true)} ÷ ${1 + pct / 100} = ${usd(price)}.`, look: `The total is ${100 + pct}% of what?` }
        }],
        ['most', (r) => {
          const [max, pct, right] = r.pick(MOST)
          return { scene: { text: [`You have exactly ${usd(max)}, and sales tax is ${pct}%.`] }, ask: 'What’s the highest price tag you can afford, to the cent?', num: dollars(right, 2), slips: [[cent(max * (1 - pct / 100)), `Close, but that leaves money over. Divide by ${1 + pct / 100}.`], [max, 'Then there’s nothing left for the tax.']], why: `${usd(max)} ÷ ${1 + pct / 100} is ${usd(right, true)}, rounded down. One cent more on the tag, and the total goes over ${usd(max)}.` }
        }],
      ],
    },
    items: `
@wrong receipt own
| Notebook | $4.00
| Pens | $6.00
| Subtotal | $10.00
| Sales tax, 8% | $0.80
| Total | $11.80
? Which line is wrong?
- Subtotal ~ $4 + $6 = $10.
- Sales tax ~ 8% of $10 is 80 cents.
= Total
> $10.00 + $0.80 = $10.80. A dollar too much is easy to miss when the cents look right.
@wrong receipt2 own
| Poster | $12.00
| Frame | $18.00
| Subtotal | $30.00
| Sales tax, 6% | $2.40
| Total | $32.40
? The local rate is 6%. Which line goes wrong first?
- Subtotal ~ $12 + $18 = $30.
= Sales tax
- Total ~ It adds up the lines above it, so the trouble starts higher up.
> 6% of $30 is $1.80. The register used 8%.
@all differ sales-tax
The same mug costs $10 on the shelf in two towns, and more at the register in one of them.
? What could explain it?
= The towns have different sales tax rates
- One store rounds its shelf prices to the dollar ~ The shelf price is $10 in both, so that changes nothing here.
- One mug is a year older ~ The rate doesn’t look at the mug’s age.
- The tax is worked out on a bigger mug ~ It’s the same mug at the same price.
> A state, a county and a city can each add their share, so the rate changes when you cross a line on a map.
@all true own
Sales tax is 5% here.
? Which of these are true?
= The tax on $20 is $1
= A $100 item and a $50 item together are taxed the same as if you’d bought them apart
- A total of $105 has $5.25 of tax in it ~ The tax was 5% of the price, $100, so it’s $5.
- Two trips to the register double the rate ~ Each trip taxes only what’s in it.
> The rate sticks to the price, not to the total and not to the trip.`,
  }),
  skill({
    id: 'mo.discounts', title: 'Discounts that stack, and fake ones', facts: 'former-price own',
    idea: 'Two discounts in a row don’t add up. 20% off and then 10% off leaves 80% and then 90% of that: 72% of the price, so 28% off, not 30%. The order doesn’t matter. And a sale is only as good as the price it starts from. A “was” price the store never really offered is a trick, and U.S. rules call it deceptive. Judge the price you’d pay, not the size of the discount.',
    hint: 'Multiply what’s left each time: 20% off is × 0.8, then 10% off is × 0.9.',
    example: `| Price | $50.00
| 20% off leaves | $50 × 0.8 = $40
| 10% off that leaves | $40 × 0.9 = $36
| Saved | $14, which is 28%
> 30% off at once would have been $35.
> The second discount is 10% of a smaller number.`,
    make: {
      number: [
        ['stack', (r) => {
          const price = r.int(2, 12) * 10, a = r.pick([10, 20, 25, 30, 40, 50]), b = r.pick([5, 10, 15, 20]), right = cent(price * (100 - a) * (100 - b) / 10_000)
          return { scene: { text: [`The price is ${usd(price)}. It’s ${a}% off, and a coupon takes ${b}% off what’s left.`] }, ask: 'What do you pay, before tax?', num: dollars(right, 2), slips: [[cent(price * (100 - a - b) / 100), `That adds the discounts. The coupon is ${b}% of the lower price.`], [cent(price - right), 'That’s what you save.']], why: `${usd(price)} × ${(100 - a) / 100} = ${usd(price * (100 - a) / 100)}, and × ${(100 - b) / 100} is ${usd(right, true)}.` }
        }],
        ['percent', (r) => {
          const a = r.pick([10, 20, 30, 40, 50]), b = r.pick([10, 20, 30, 50]), right = 100 - (100 - a) * (100 - b) / 100
          return { scene: { text: [`A sign says “${a}% off, plus an extra ${b}% off at the register.”`] }, ask: 'What’s that as one discount, in percent?', num: count(right, '%'), slips: [[a + b, 'The second one is a share of what’s left, so they don’t add.'], [100 - right, 'That’s what you still pay.']], why: `You pay ${(100 - a) / 100} × ${(100 - b) / 100} = ${num((100 - a) * (100 - b) / 10_000)} of the price, so ${num(right)}% comes off.` }
        }],
        ['bogo', (r) => {
          const price = r.int(4, 30) * 2, off = r.pick([50, 100])
          return { scene: { text: [off === 100 ? 'Buy one, get one free.' : 'Buy one, get one half off.', `Each costs ${usd(price)}, and you take two.`] }, ask: 'What does each one come to?', num: dollars(price * (200 - off) / 200, 2), slips: [[price * (200 - off) / 100, 'That’s for the pair. Split it over two.'], ...(off === 50 ? [[price / 2, 'Only the second one is half off.'] as const] : [])], why: `Two cost ${usd(price * (200 - off) / 100)}, so each is ${usd(price * (200 - off) / 200)}. That’s ${off / 2}% off, and only if you wanted two.` }
        }],
      ],
      predict: [
        ['up-down', (r) => {
          const p = r.pick([10, 20, 25, 40, 50]), price = r.pick([40, 60, 80, 100, 200]), up = price * (1 + p / 100), end = up * (1 - p / 100)
          return { scene: { text: [`A store raises ${r.pick(SPACE)} from ${usd(price)} by ${p}%. A week later it’s “${p}% off!”`] }, ask: 'Where does the price end up?', options: [good(`Below ${usd(price)}`), opt(`Back at ${usd(price)}`, `The ${p}% off is taken from a bigger number than the ${p}% that went on.`), opt(`Above ${usd(price)}`, 'The cut is bigger than the raise was, in dollars.')], then: `Up ${p}% makes ${usd(up)}. ${p}% off that is ${usd(up * p / 100)}, which leaves ${usd(end)}.`, why: 'The same percent of a bigger number is bigger. The store loses a little, and looks generous.' }
        }],
        ['order', (r) => {
          const a = r.pick([20, 25, 30, 40]), b = r.pick([5, 10, 15]), price = r.pick([40, 80, 100, 200]), end = cent(price * (100 - a) * (100 - b) / 10_000)
          return { scene: { text: [`${usd(price)}, with ${a}% off and a ${b}% coupon.`] }, ask: 'Which should the store take off first, for the lowest price?', options: [good('It makes no difference'), opt(`The ${a}%`, 'Multiplying works the same in either order.'), opt(`The ${b}%`, 'Multiplying works the same in either order.')], then: `Either way it comes to ${usd(end)}: ${(100 - a) / 100} × ${(100 - b) / 100} is the same as ${(100 - b) / 100} × ${(100 - a) / 100}.`, why: 'It would matter with a coupon for dollars off. Then you’d want the percent first.' }
        }],
      ],
    },
    items: `
@all real former-price
A site says “WAS $120, NOW $60”.
? What would tell you if it’s really half price?
= What price it was offered at over the last few months
- That the page says “half price” twice ~ Saying it again doesn’t make it so.
- How big the red letters are ~ Big letters cost nothing.
- How many hours are left on the timer ~ A timer hurries you. It says nothing about the old price.
> The “was” price means something only if the store really offered it at that price for a good while.
@all tricks former-price own
? Which of these make a sale look better than it is?
= Raising the price for a day so it can be “cut”
= Printing the discount in huge type and the final price in small
= Counting “free shipping” as money saved when it’s always free
- Listing the final price first ~ That helps you. It’s the number that matters.
> Ask one thing: would I pay this price if there were no sign?`,
  }),
  skill({
    id: 'mo.subscriptions', title: 'Subscriptions and free trials', facts: 'trials own',
    idea: 'A small monthly price is easy to agree to and easy to forget. Multiply by 12 before you decide. A free trial usually asks for a card first, so that it can charge you when you say nothing. Before you start one: find out when it ends, what it costs after, and how to cancel. Then put the end date in your calendar a day or two early.',
    hint: 'Multiply by 12 to see the real price, and note the day a trial ends.',
    example: `| Music | $6 a month
| Storage | $3 a month
| Game pass | $10 a month
| Together | $19 a month
| A year | $228
> $19 × 12 = $228.
> The question isn’t “is $10 a lot?” but “is this worth $120 a year to me?”`,
    make: {
      number: [
        ['year', (r) => {
          const a = r.int(3, 12), b = r.int(4, 16), right = (a + b) * 12
          return { scene: { rows: [['Music', `${usd(a, true)} a month`], ['Video', `${usd(b, true)} a month`]] }, ask: 'What do the two cost in a year?', num: dollars(right), slips: [[a + b, 'That’s one month.'], [a * 12, 'That’s only the first one.'], [b * 12, 'That’s only the second one.']], why: `${usd(a + b)} a month × 12 = ${usd(right)}.` }
        }],
        ['annual', (r) => {
          const month = r.int(5, 15), free = r.pick([2, 3, 4]), year = month * (12 - free) - r.pick([0, 1]), uses = month * 12
          return { scene: { text: [`An app costs ${usd(month)} a month, or ${usd(year)} for a year.`] }, ask: 'What’s the smallest number of months where paying by the month costs more than the yearly plan?', num: count(Math.floor(year / month) + 1, 'months'), slips: [[12, `At 12 months the monthly plan has cost ${usd(uses)}. The yearly one wins sooner.`], [Math.floor(year / month), `After ${Math.floor(year / month)} months the monthly plan has cost ${usd(Math.floor(year / month) * month)}, which isn’t past ${usd(year)} yet.`]], why: `${Math.floor(year / month) + 1} months at ${usd(month)} is ${usd((Math.floor(year / month) + 1) * month)}, just past ${usd(year)}. If you’d quit before that, pay by the month.` }
        }],
        ['trial', (r) => {
          const price = r.int(6, 20), n = r.int(3, 11)
          return { scene: { text: [`A free trial turns into ${usd(price)} a month. Someone forgets it for ${n} months after the trial ends.`] }, ask: 'What did “free” cost?', num: dollars(price * n), slips: [[price, 'It charges again every month.'], [price * (n + 1), 'The trial itself was free. Count only the months after it.']], why: `${n} × ${usd(price)} = ${usd(price * n)}.` }
        }],
      ],
    },
    items: `
@order start trials
You want to try an app that has a free trial.
? Put these in the safest order.
+ Read what it costs after the trial, and how to cancel
+ Decide whether you’d want it at that price
+ Sign up, uncheck any boxes ticked for you, and note the exact day the trial ends
+ Put a reminder a day or two before that day
+ Check the card’s next statement for a charge
> The reminder does the real work. These plans count on people forgetting.
@order drop own
You want to spend less on subscriptions.
? Put these in order.
+ List every one, from the last two card statements
+ Write what each costs in a year
+ Cross out the ones you wouldn’t sign up for again today
+ Cancel those, and keep the message that says so
+ Look at the next statement to see that they stopped
> Starting from statements finds the ones you’ve forgotten, which are the ones worth finding.
@all signs trials
? Which of these should make you slow down before a free trial?
= The price after the trial is hard to find
= Canceling means calling during office hours
= A box for extra offers is already ticked
= The word “free” is large and “then $29.99” is tiny
- It tells you the day the trial ends ~ That’s what an honest one does.
> If the way out is hidden, that’s a choice someone made.
@all silence trials
A trial ends. You did nothing, and you were charged.
? What’s true?
= Many trials treat saying nothing as a yes
= The terms you accepted probably said so
- A charge needs a new yes from you each month ~ Not with these. One yes at the start covers them until you cancel.
- Deleting the app cancels it ~ The plan is with the company, not with the app on your phone.
> Silence is how these make money. Canceling is something you have to do.
@choose worth own
A $9-a-month app: you used it twice in the last month.
? Which question helps most in deciding?
= Is this worth $108 a year to me?
- Is $9 really a lot of money? ~ $9 always sounds small. That’s why it’s priced by the month.
- How much have I paid for it already? ~ That’s spent either way. Look at what comes next.
- Do my friends still have it? ~ They might use it more than you do.
> A year’s price, against how you really use it, is a fair comparison.`,
  }),
  skill({
    id: 'mo.budget', title: 'A budget by what matters', facts: 'own',
    idea: 'A budget is only a plan for money before it’s gone. Start with what comes in. Take off what has to be paid. Put aside what you’re saving, first and not last. What’s left is yours to spend on what you care about, without guilt. A budget that cuts everything you like won’t last a month. One that cuts what you don’t care about can.',
    hint: 'In, less must-pays, less savings, is what’s left to spend.',
    example: `| Comes in each month | $240
| Bus pass and phone | −$55
| Put aside for a laptop | −$80
| Left to spend | $105
> $240 − $55 − $80 = $105.
> At $80 a month, a $480 laptop is 6 months away.`,
    make: {
      number: [
        ['left', (r) => {
          const come = r.int(12, 60) * 10, must = r.int(2, 9) * 5, save = r.int(2, 9) * 5
          return { scene: { rows: [['Comes in each month', usd(come)], ['Has to be paid', usd(must)], ['Savings', usd(save)]] }, ask: 'How much is left to spend?', num: dollars(come - must - save), slips: [[come - must, 'Take the savings off too. They come first, not last.'], [must + save, 'That’s what’s spoken for. The question is what’s left.']], why: `${usd(come)} − ${usd(must)} − ${usd(save)} = ${usd(come - must - save)}.` }
        }],
        ['months', (r) => {
          const each = r.int(3, 16) * 5, n = r.int(4, 14), have = r.int(1, 8) * 10, goal = each * n + have - r.pick([0, 0, 1, 2])
          return { scene: { text: [`The goal is ${usd(goal)}. There’s ${usd(have)} already, and ${usd(each)} more goes in every month.`] }, ask: 'How many months until it’s there?', num: count(n, 'months'), slips: [[Math.ceil(goal / each), `Start from the ${usd(have)} that’s there already.`], [n - 1, `After ${n - 1} months there’s ${usd(have + each * (n - 1))}, which isn’t quite it.`]], why: `${usd(goal - have)} to go, at ${usd(each)} a month, takes ${n} months.` }
        }],
        ['each', (r) => {
          const n = r.int(4, 12), each = r.int(5, 40), have = r.int(0, 6) * 10
          return { scene: { text: [`Something costs ${usd(n * each + have)}, and you want it in ${n} months.${have ? ` You have ${usd(have)} so far.` : ' You’re starting from zero.'}`] }, ask: 'How much do you put aside each month?', num: dollars(each, 2), slips: have ? [[cent((n * each + have) / n), `Take off the ${usd(have)} you have first.`]] : [], why: `${usd(n * each)} ÷ ${n} months = ${usd(each)}.` }
        }],
      ],
    },
    items: `
@order build own
? Put these in order, to make a budget from nothing.
+ Write down everything that comes in and goes out for a few weeks, without changing it
+ From those notes, add up what comes in
+ Take off what has to be paid
+ Decide how much to put aside
+ Split what’s left between the things you care about most
> You can’t plan for money you haven’t watched. That’s why the notes come first.
@order short own
The month went over by $30.
? Put these in order.
+ Look at where the $30 went
+ Decide if it was a one-time thing or happens every month
+ If it happens every month, give it its own line
+ Make that room by shrinking a line you care about less
> A plan that was wrong once isn’t a failure. It’s now a better plan.
@all real own
? Which of these make a budget more likely to last?
= Some money you don’t have to explain
= A line for things that come once a year
- Each line cut to the least you could manage ~ That works for about two weeks.
- A plan for a month where nothing unusual happens ~ There isn’t one. Leave room for the odd thing.
> A little slack is what keeps the rest standing.
@all first own
Someone means to save whatever is left at the end of the month. Most months, nothing is.
? What would really change that?
= Moving the savings out the day the money comes in
= Having it moved automatically, so there’s nothing to remember
- Promising to try harder next month ~ That’s the same plan again.
- Checking the balance more often ~ Seeing it go doesn’t stop it.
> Savings that go first happen. Savings that wait for leftovers mostly don’t.`,
  }),
] }
