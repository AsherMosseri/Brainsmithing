// Saving and borrowing: interest, APY and APR, inflation, a credit card month by
// month, and what a credit score looks at.

import { cent, count, dollars, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'

const pct = (n: number) => `${num(n)}%`
/** What an amount becomes, rounded once at the end. */
const grown = (start: number, rate: number, years: number): number => cent(start * (1 + rate / 100) ** years)
/** Months to clear a card at a flat payment, a cent-rounded month at a time, and the interest it took. */
export function payoff(balance: number, apr: number, pay: number): { months: number; interest: number; first: number } {
  let left = balance, months = 0, interest = 0, first = 0
  while (left > 0 && months < 1200) { const i = cent(left * apr / 1200); if (!months) first = i; interest = cent(interest + i); left = cent(left + i - Math.min(pay, left + i)); months++ }
  return { months, interest, first }
}

/** A loan's payment, to the dollar, for so many months at an APR. */
const monthly = (borrowed: number, apr: number, months: number): number => { const i = apr / 1200; return Math.round(borrowed * i / (1 - (1 + i) ** -months)) }

export const BORROWING: Unit = { title: 'Saving and borrowing', skills: [
  skill({
    id: 'mo.interest', title: 'Interest that earns interest', facts: 'own',
    idea: 'Interest is rent on money. Leave it in and next year’s interest is worked out on a bigger amount: that’s compounding. So multiply, don’t add. At 5%, $100 becomes 100 × 1.05 × 1.05 after two years: $110.25, not $110. The extra looks like nothing at first. Given many years it becomes most of the total. It works the same way when you’re the one who owes.',
    hint: 'Multiply by 1 plus the rate, once for each year.',
    example: `| | Balance at 5%
| Start | $1,000.00
| After 1 year | $1,050.00
| After 2 years | $1,102.50
| After 10 years | $1,628.89
| After 40 years | $7,039.99
> Year 1 adds $50. Year 40 adds $335.
> Plain interest, $50 a year, would only have reached $3,000.`,
    make: {
      number: [
        ['years', (r) => {
          const start = r.int(2, 20) * 100, rate = r.pick([2, 3, 4, 5, 6]), n = r.int(2, 4), right = grown(start, rate, n)
          return { scene: { text: [`${usd(start)} earns ${rate}% a year, added once a year, and nobody touches it.`] }, ask: `How much is there after ${n} years? Go to the cent.`, num: dollars(right, 2), slips: [[cent(start * (1 + n * rate / 100)), 'That adds the same interest each year. Later years earn interest on the earlier interest too.'], [cent(right - start), 'That’s the interest alone. The start is still there.']], why: `${usd(start)} × ${1 + rate / 100}${` × ${1 + rate / 100}`.repeat(n - 1)} = ${usd(right, true)}.` }
        }],
        ['extra', (r) => {
          const start = r.int(1, 10) * 1000, rate = r.pick([3, 4, 5, 6]), n = r.pick([5, 10, 20]), right = cent(grown(start, rate, n) - start * (1 + n * rate / 100))
          return { scene: { rows: [['Start', usd(start)], ['Plain interest', usd(start * (1 + n * rate / 100), true)], ['Interest on interest', usd(grown(start, rate, n), true)]], text: [`${rate}% a year for ${n} years, worked out two ways.`] }, ask: 'How much of it did compounding add?', num: dollars(right, 2), slips: [[cent(grown(start, rate, n) - start), 'That’s all the interest. Take the plain interest away too.']], why: `${usd(grown(start, rate, n), true)} − ${usd(start * (1 + n * rate / 100), true)} = ${usd(right, true)}, all of it earned by interest.` }
        }],
        ['double', (r) => {
          const rate = r.pick([2, 3, 4, 6, 8, 9])
          return { scene: { text: [`A rough rule: divide 72 by the yearly rate to get the years it takes money to double. The rate is ${rate}%.`] }, ask: 'About how many years to double?', num: count(72 / rate, 'years'), slips: [[100 / rate, 'That’s how long plain interest takes. Compounding gets there sooner.']], why: `72 ÷ ${rate} = ${72 / rate}. Worked out exactly it’s ${num(Math.round(Math.log(2) / Math.log(1 + rate / 100) * 10) / 10)} years.` }
        }],
      ],
      predict: [
        ['early', (r) => {
          const each = r.pick([100, 200, 500]), rate = r.pick([5, 6, 7]), run = (from: number, to: number) => { let v = 0; for (let y = 0; y < 40; y++) v = (v + (y >= from && y < to ? each : 0)) * (1 + rate / 100); return v }, a = run(0, 10), b = run(10, 40), first = a > b
          return { scene: { text: [`One person puts in ${usd(each)} a year for the first 10 years, then stops. Another starts when the first one stops, and puts in ${usd(each)} a year for 30 years. Both earn ${rate}% a year.`] }, ask: 'Who has more after 40 years?', options: [first ? good('The one who stopped after 10') : opt('The one who stopped after 10', `At this rate the 30 years of payments win. The early ${usd(each * 10)} still grew to ${usd(Math.round(a))}.`), first ? opt('The one who paid in for 30', 'They put in three times as much, and still end behind. The early money had longer to grow.') : good('The one who paid in for 30')], then: `10 early years make ${usd(Math.round(a))}, from ${usd(each * 10)} put in. 30 later years make ${usd(Math.round(b))}, from ${usd(each * 30)}.`, why: 'Early money gets the most years. That’s why time matters about as much as the amount.' }
        }],
        ['half', (r) => {
          const rate = r.pick([4, 5, 6, 7]), n = r.pick([10, 20, 30]), one = (1 + rate / 100) ** n - 1, two = (1 + rate / 100) ** (2 * n) - 1
          return { scene: { text: [`Money grows ${rate}% a year. After ${n} years it has earned some interest.`] }, ask: `Leave it for ${n} more. How much interest is there then?`, options: [good('More than twice as much'), opt('Twice as much', 'That’s what plain interest would do.'), opt('Less than twice as much', 'Growth speeds up here. It doesn’t slow down.')], then: `$100 earns ${usd(Math.round(one * 100))} in ${n} years, and ${usd(Math.round(two * 100))} in ${2 * n}.`, why: 'The second half starts from a bigger number, so the same percent adds more.' }
        }],
      ],
    },
    items: `
@order rank own
$1,000, left alone. Put these in order, from the least at the end to the most.
? Which order is right?
+ 3% a year for 10 years
+ 6% a year for 10 years
+ 3% a year for 30 years
+ 6% a year for 30 years
> About $1,344, $1,791, $2,427 and $5,743. Three times the years beat twice the rate here.
@order rank2 own
$1,000, left alone. Put these in order, from the least at the end to the most.
? Which order is right?
+ 10% a year for 1 year
+ 5% a year for 3 years
+ 4% a year for 5 years
+ 2% a year for 20 years
> About $1,100, $1,158, $1,217 and $1,486. A small rate with enough time passes a big one without it.`,
  }),
  skill({
    id: 'mo.apy', title: 'APY and APR', facts: 'apy apr',
    idea: 'Both are yearly rates, and they answer different questions. APY is for money you keep in a bank: what you’d really earn in a year, interest on interest included. APR is for money you borrow: the yearly cost, and on many loans it counts some fees too. APR usually leaves compounding out. So compare APY with APY and APR with APR. When you save, higher is better. When you borrow, lower is.',
    hint: 'APY is what savings earn in a year with compounding. APR is what borrowing costs.',
    example: `| Savings, 4% added monthly | $1,000 becomes $1,040.74
| Its APY | 4.07%
| A loan at 24% APR | 2% a month
| Unpaid for a year | 26.8% more owed
> 4% ÷ 12 each month, twelve times, comes to a bit over 4%.
> The same thing makes a debt grow faster than its APR sounds.`,
    make: {
      number: [
        ['apy', (r) => {
          const rate = r.pick([3, 4, 5, 6, 12, 18, 24]), n = r.pick([2, 4, 12]), right = ((1 + rate / 100 / n) ** n - 1) * 100, often = { 2: 'twice a year', 4: 'four times a year', 12: 'every month' }[n as 2 | 4 | 12]
          return { scene: { text: [`A rate of ${rate}% a year, added ${often}: ${num(rate / n)}% each time.`] }, ask: 'What does it come to over a year, as a percent? Go to two decimal places.', num: count(Math.round(right * 100) / 100, '%', 2), slips: [[rate, 'That’s before interest earns interest.']], why: `${num(1 + rate / 100 / n)} multiplied by itself ${n} times is ${(1 + right / 100).toFixed(4)}, so ${right.toFixed(2)}%.` }
        }],
        ['month', (r) => {
          const apr = r.pick([12, 18, 21, 24, 27, 30]), owe = r.int(2, 20) * 100, right = cent(owe * apr / 1200)
          return { scene: { text: [`A card charges ${apr}% APR. The balance is ${usd(owe)}.`] }, ask: 'About how much interest is one month? Use a twelfth of the APR.', num: dollars(right, 2), slips: [[owe * apr / 100, 'That’s a whole year of it.']], why: `${apr}% ÷ 12 = ${num(apr / 12)}% a month, and that share of ${usd(owe)} is ${usd(right, true)}.` }
        }],
        ['earn', (r) => {
          const apy = r.pick([0.5, 1.5, 2.25, 3.5, 4, 4.5]), have = r.int(2, 30) * 100, right = cent(have * apy / 100)
          return { scene: { text: [`A savings account pays ${apy}% APY. You leave ${usd(have)} in it for a year.`] }, ask: 'How much interest do you earn?', num: dollars(right, 2), slips: [[have + right, 'That’s the whole balance. The question is the interest.'], [cent(have * apy / 1200), 'APY is for a whole year already. There’s nothing to divide.']], why: `${apy}% of ${usd(have)} is ${usd(right, true)}. APY has the compounding in it, so that’s all there is to do.` }
        }],
      ],
    },
    items: `
@all which apy apr
? Which of these is a fair comparison?
= The APY of two savings accounts
= The APR of two car loans of the same length
- One account’s APY and another’s plain interest rate ~ The plain rate leaves out compounding, so it looks smaller than it is.
- A savings account’s APY and a card’s APR, to see which bank is better ~ One is what you earn and one is what you pay. They aren’t about the same thing.
> Same kind of rate, same kind of product. Otherwise the two numbers don’t measure the same thing.
@all true apy apr
? What’s true?
= With monthly compounding, APY is a little above the plain rate
= A lower APR makes the same loan cheaper
- A higher APY means a bigger fee ~ APY is what the account pays you.
- APR tells you what a loan costs in dollars ~ It’s a yearly rate. The dollars depend on how much and how long.
> One letter apart, and they point in opposite directions: one pays you, one charges you.
@choose saving apy
Four accounts, no fees on any of them, and the money stays for a year.
? Which earns the most?
= 4.10% APY
- 3.90% interest, added daily ~ That comes to about 3.98%.
- 4.00% interest, added monthly ~ That comes to about 4.07% over the year.
- 4.00% interest, added daily ~ That comes to about 4.08%. More often helps, but only a little.
> Compounding more often adds hundredths of a percent. The rate itself matters more.`,
  }),
  skill({
    id: 'mo.inflation', title: 'Inflation', facts: 'cpi',
    idea: 'Prices as a group drift up. That’s inflation, and in the U.S. it’s measured by pricing the same big basket of things people buy, month after month. If prices rise 3% and your money earns 1%, you have more dollars and can buy less with them. For a quick answer, subtract inflation from the rate: 1% − 3% is about −2% a year. That’s the number that matters for savings.',
    hint: 'Your money’s real growth is about its rate minus inflation.',
    example: `| A basket costs | $100
| A year of 4% inflation | $104
| $100 in a drawer | still $100, short by $4
| $100 at 4% interest | $104, just enough
> The drawer lost nothing you can count, and still lost.
> Earning the same as inflation only keeps you level.`,
    make: {
      number: [
        ['later', (r) => {
          const cost = r.int(4, 40) * 5, rate = r.pick([2, 3, 4, 5]), n = r.pick([2, 3, 10]), right = grown(cost, rate, n)
          return { scene: { text: [`Something costs ${usd(cost)} today, and its price rises ${rate}% every year.`] }, ask: `What will it cost in ${n} years? Go to the cent.`, num: dollars(right, 2), slips: [[cent(cost * (1 + n * rate / 100)), 'Each year’s rise is on top of the last one, so it compounds.']], why: `${usd(cost)} × ${1 + rate / 100}, ${n} times, is ${usd(right, true)}. Inflation compounds just as interest does.` }
        }],
        ['real', (r) => {
          const earn = r.int(0, 12) / 2, up = r.int(3, 16) / 2, right = earn - up
          return { scene: { text: [`Savings earn ${pct(earn)} a year. Prices rise ${pct(up)} a year.`] }, ask: 'About how much does what you can buy change in a year, in percent? Use a minus sign if it shrinks.', num: count(right, '%', Number.isInteger(right) ? 0 : 1), slips: [[earn + up, 'Rising prices work against you, so take them away.'], [-right, 'That’s the right size, the wrong way around.']], why: `${pct(earn)} − ${pct(up)} = ${pct(right)}. ${right < 0 ? 'More dollars, and they buy less.' : right > 0 ? 'The money is growing for real.' : 'It keeps you exactly level.'}` }
        }],
        ['raise', (r) => {
          const pay = r.pick([12, 14, 15, 16, 18, 20]), up = r.pick([3, 4, 5, 6]), right = cent(pay * (1 + up / 100))
          return { scene: { text: [`A job pays ${usd(pay)} an hour. Over the year, prices rise ${up}%.`] }, ask: 'What would the pay have to be now, to buy the same as before?', num: dollars(right, 2), slips: [[pay, 'The same number buys less than it did.'], [pay + up, `${up}% isn’t ${usd(up)}.`]], why: `${usd(pay)} × ${1 + up / 100} = ${usd(right, true)}. A smaller raise than that is really a cut.` }
        }],
      ],
      predict: [
        ['drawer', (r) => {
          const n = r.pick([10, 15, 20, 24]), rate = r.pick([3, 4]), left = Math.round(100 / (1 + rate / 100) ** n)
          return { scene: { text: [`$100 goes in a drawer for ${n} years. Prices rise ${rate}% a year.`] }, ask: 'What will it buy then, in today’s prices?', options: [good(`About ${usd(left)} worth`), opt(`About ${usd(Math.min(97, left + 24))} worth`, 'It’s lower. Each year takes its share of what’s left.'), opt('$100 worth', 'The bill still says 100. What it buys has shrunk.'), opt(`About ${usd(Math.max(5, left - 26))} worth`, 'It isn’t that bad. The loss is on a smaller amount every year.')], then: `$100 ÷ ${1 + rate / 100}, ${n} times over, is about ${usd(left)}.`, why: 'Cash feels safe because the number never drops. Inflation is how it drops anyway.' }
        }],
        ['level', (r) => {
          const up = r.int(2, 6), earn = up + r.pick([-1, 0, 1]), right = earn > up ? 'A little more' : earn < up ? 'A little less' : 'The same'
          return { scene: { text: [`You save $500 at ${earn}% for a year. Prices rise ${up}% in that year.`] }, ask: 'What can the money buy at the end, against the start?', options: ['A little more', 'The same', 'A little less'].map((x) => (x === right ? good(x) : opt(x, `Set ${earn}% against ${up}%.`))), then: `The $500 is ${usd(500 * (1 + earn / 100))}. What cost $500 is now ${usd(500 * (1 + up / 100))}.`, why: 'Only the gap between the two rates changes what you can buy.' }
        }],
      ],
    },
    items: `
@all basket cpi
? What’s true of how inflation is measured?
= It follows the price of a whole basket of things
= One thing can get cheaper while inflation goes up
- Your own costs rise by just that number ~ It’s an average. If you buy different things, yours is different.
- It counts how much people earn ~ It’s about prices paid. Pay is measured apart.
> An average over everyone’s basket is a good guide, and nobody’s exact bill.
@all slows cpi
Inflation falls from 6% to 2%.
? What does that mean?
= Prices are still rising
= They’re rising more slowly than before
- Prices are going back down ~ That would need inflation below zero.
- Things cost what they did before the 6% ~ That rise stays in. The 2% goes on top.
> It’s like a car easing off from 60 to 20. It’s still moving forward.`,
  }),
  skill({
    id: 'mo.card', title: 'A credit card, month by month', facts: 'grace min-pay',
    idea: 'Pay a card’s whole statement by the due date and most cards charge no interest on what you bought. Pay less, and interest runs on what’s left: about a twelfth of the APR each month. A small payment goes to that interest first, so little of it touches the debt. That’s why a minimum payment can take years. If you carry a balance, the bill has to print how long, and what it costs in all.',
    hint: 'Each month: add a twelfth of the APR, then take off the payment.',
    example: `| | Owed | Interest at 24% APR | Paid
| Month 1 | $500.00 | $10.00 | $25
| Month 2 | $485.00 | $9.70 | $25
| Month 3 | $469.70 | $9.39 | $25
> 24% ÷ 12 is 2% a month, and 2% of $500 is $10.
> Of the first $25, only $15 went to the debt.
> At $25 a month it takes 26 months. At $50, 12.`,
    make: {
      number: [
        ['next', (r) => {
          const owe = r.int(3, 15) * 100, apr = r.pick([18, 24, 30]), pay = r.int(3, 12) * 10, i = cent(owe * apr / 1200), right = cent(owe + i - pay)
          return { scene: { rows: [['Owed', usd(owe, true)], ['APR', `${apr}%, so ${apr / 12}% a month`], ['Payment', usd(pay, true)]] }, ask: 'After one month’s interest and the payment, how much is owed?', num: dollars(right, 2), slips: [[owe - pay, 'That leaves out the month’s interest.'], [cent(owe * (1 + apr / 100) - pay), 'That adds a whole year of interest.']], why: `${apr / 12}% of ${usd(owe)} is ${usd(i, true)}. ${usd(owe + i, true)} − ${usd(pay)} = ${usd(right, true)}.` }
        }],
        ['toward', (r) => {
          const owe = r.int(4, 20) * 100, apr = r.pick([18, 21, 24]), i = cent(owe * apr / 1200), pay = Math.ceil(i / 5) * 5 + r.int(1, 6) * 5, right = cent(pay - i)
          return { scene: { text: [`${usd(owe)} is owed at ${apr}% APR, so ${apr / 12}% a month. This month’s payment is ${usd(pay)}.`] }, ask: 'How much of the payment goes to the debt itself?', num: dollars(right, 2), slips: [[i, 'That’s the part that goes to interest.'], [pay, 'Interest takes its share first.']], why: `Interest is ${usd(i, true)}, so ${usd(pay)} − ${usd(i, true)} = ${usd(right, true)} comes off the debt.` }
        }],
        ['months', (r) => {
          const owe = r.int(2, 5) * 100, pay = r.pick([50, 60, 80, 100, 120]), { months, interest } = payoff(owe, 24, pay)
          return { scene: { text: [`${usd(owe)} is owed at 24% APR: 2% is added each month, then ${usd(pay)} is paid, until nothing’s left.`] }, ask: 'How many payments does it take, the last smaller one included?', num: count(months, 'payments'), slips: [[Math.ceil(owe / pay), 'That’s without interest.'], [months - 1, 'There’s a little left after that one.']], why: `Month by month it takes ${months}, and ${usd(interest, true)} of what’s paid is interest.`, look: 'Work down a list: add 2%, take off the payment, and again.' }
        }],
      ],
      predict: [
        ['minimum', (r) => {
          const owe = r.pick([1000, 1500, 2000, 3000]), apr = r.pick([21, 24]), pay = owe / 40, slow = payoff(owe, apr, pay), fast = payoff(owe, apr, pay * 2), times = slow.months / fast.months
          return { scene: { text: [`${usd(owe)} is owed at ${apr}% APR. Paying ${usd(pay)} a month clears it in ${slow.months} months.`] }, ask: `What if you pay twice as much, ${usd(pay * 2)}?`, options: [good('Well under half the time'), opt('Half the time', 'The extra all goes to the debt, so it does better than half.'), opt('Nearly as long', 'It’s much quicker. The interest was eating most of the small payment.')], then: `It takes ${fast.months} months in place of ${slow.months}, about 1/${Math.round(times)} of the time. Interest falls from ${usd(Math.round(slow.interest))} to ${usd(Math.round(fast.interest))}.`, why: 'The first month’s interest is the same either way, so every extra dollar goes straight to what you owe. Then the next month’s interest is smaller.' }
        }],
        ['stuck', (r) => {
          const owe = r.int(5, 30) * 100, apr = r.pick([24, 30]), i = owe * apr / 1200
          return { scene: { text: [`${usd(owe)} is owed at ${apr}% APR, and ${usd(i)} is paid every month. Nothing new is bought.`] }, ask: 'What happens to the debt?', options: [good('It never changes'), opt('It shrinks slowly', `A month’s interest is ${usd(i)}, the whole payment.`), opt('It grows', `The interest is ${usd(i)} a month, and all of it gets paid.`)], then: `${apr / 12}% of ${usd(owe)} is ${usd(i)}. The payment covers that, and nothing more.`, why: `After a year ${usd(i * 12)} is gone, and ${usd(owe)} is still owed.` }
        }],
      ],
    },
    items: `
@all free grace
A card has a grace period, and last month’s bill was paid in full. This month’s bill is $180.
? How does it stay free of interest?
= Pay the $180 by the due date
- Pay the $180 a week late ~ Then there’s a late fee, and interest too.
- Pay the minimum by the due date ~ That avoids a late fee. Interest starts on the rest.
- Pay $90 now and $90 next month ~ The second half starts to cost.
> In full and on time: then the bank lends you the money for nothing.
@all bill min-pay
? You carry a balance on a U.S. card. What does the bill have to tell you about paying only the minimum?
= How long it would take
= What it would cost in all
- How to borrow more ~ It may offer. It isn’t part of the warning.
- What your friends pay ~ Nobody’s bill has that.
> It’s an estimate, in a box on the bill, and one of the most useful things on it.`,
  }),
  skill({
    id: 'mo.score', title: 'Loans and credit scores', facts: 'fico reports score',
    idea: 'A credit score guesses how likely you are to pay back what you borrow. In FICO’s, the most used kind, paying on time counts about 35% and how much you owe against your limits about 30%. The rest is how long you’ve had credit, new accounts, and the mix. Income isn’t in it. A better score usually means a lower rate, and on a long loan that’s a lot of money.',
    hint: 'Pay on time, and keep what you owe well under the limit. Those two are most of it.',
    example: `| Paying on time | 35%
| What you owe, against your limits | 30%
| How long you’ve had credit | 15%
| New credit | 10%
| The mix of kinds | 10%
> The weights are for people in general. For one person they can differ.
> Your reports are free once a week at AnnualCreditReport.com.`,
    make: {
      number: [
        ['used', (r) => {
          const limit = r.pick([500, 1000, 1500, 2000, 2500]), part = r.int(1, 18) * 5, owe = limit * part / 100
          return { scene: { text: [`A card has a ${usd(limit)} limit, and ${usd(owe)} is owed on it.`] }, ask: 'What percent of the limit is in use?', num: count(part, '%'), slips: [[100 - part, 'That’s the part that isn’t used.']], why: `${usd(owe)} ÷ ${usd(limit)} = ${part / 100}, so ${part}%. Scores tend to like a low number here.` }
        }],
        ['loan', (r) => {
          const n = r.pick([24, 36, 48, 60]), borrowed = r.int(20, 150) * 100, pay = monthly(borrowed, r.int(6, 16), n), interest = pay * n - borrowed
          return { scene: { rows: [['Borrowed', usd(borrowed)], ['Payment', `${usd(pay)} a month`], ['Length', `${n} months`]] }, ask: 'How much of the total paid is interest?', num: dollars(interest), slips: [[pay * n, 'That’s everything paid. Take away what was borrowed.']], why: `${n} × ${usd(pay)} = ${usd(pay * n)}. Less the ${usd(borrowed)} borrowed, that’s ${usd(interest)}.` }
        }],
        ['longer', (r) => {
          const borrowed = r.int(8, 20) * 1000, short = 36, long = 72, apr = r.int(5, 12), x = monthly(borrowed, apr, short), y = monthly(borrowed, apr, long)
          return { scene: { rows: [['', 'Loan A', 'Loan B'], ['Borrowed', usd(borrowed), usd(borrowed)], ['Months', String(short), String(long)], ['Each month', usd(x), usd(y)]] }, ask: 'How much more does loan B cost in all?', num: dollars(y * long - x * short), slips: [[x - y, 'That’s how much lower B’s payment is. Multiply each by its months.']], why: `A is ${short} × ${usd(x)} = ${usd(x * short)}. B is ${long} × ${usd(y)} = ${usd(y * long)}. The smaller payment is the bigger bill.` }
        }],
      ],
    },
    items: `
@all lowers score fico
? Which of these are likely to lower a score?
= Paying a bill a month late
= Running a card close to its limit
= Applying for five cards in one month
- Checking your own report ~ Looking at your own never counts against you.
> The score is about borrowing and paying back, not about how much you make.
@all in fico
? Which of these are part of a FICO score?
= How long you’ve had your oldest account
= How much of your limits you’re using
- Your salary ~ It isn’t in there.
- Your savings balance ~ Savings aren’t borrowing, so the score doesn’t see them.
> You can have plenty of money and no score at all, if you’ve never borrowed.
@choose report reports
Someone wants to see their credit reports without paying.
? Where should they go?
= AnnualCreditReport.com, by typing the address
- The first ad for “free score” ~ Many of those sign you up for something paid. The free reports are at one address.
- A link in a text that says the score has dropped ~ That’s a common way to steal a login.
- Their school’s website ~ A school doesn’t keep these.
> Each of the three big bureaus gives you one free every week there.`,
  }),
] }
