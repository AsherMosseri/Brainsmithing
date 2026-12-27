// Accounts and scams, what investments are, and running a small business.

import { cent, count, dollars, num, skill, usd, type Unit } from '../../plain/kit.ts'

const SELLS = ['phone stands', 'stickers', 'tote bags', 'candles', 'custom mugs', 'enamel pins', 'plant pots', 'printed shirts'] as const

export const SAFE: Unit = { title: 'Accounts and scams', skills: [
  skill({
    id: 'mo.accounts', title: 'Debit, credit, and insured money', facts: 'fdic lost-card cards',
    idea: 'A debit card spends money you have. A credit card borrows, and you pay it back. That matters when a card is stolen: on a credit card the law caps what you can lose at $50. On a debit card it depends on how fast you report it, and your money is gone meanwhile. If an FDIC-insured bank fails, your deposits are safe, up to $250,000 for each person at each bank. Stocks, funds and crypto aren’t deposits.',
    hint: 'Debit is your money, credit is borrowed, and a stolen debit card gets worse with every day you wait.',
    example: `| | Credit card | Debit card
| Reported before it’s used | $0 | $0
| Within 2 business days | up to $50 | up to $50
| Later, within 60 days of the statement | up to $50 | up to $500
| After that | up to $50 | maybe all of it
> These are the most the law lets them ask of you. Many banks ask nothing.
> The 2 days start when you learn the card is gone. The 60 start when the statement is sent.`,
    make: {
      number: [
        ['balance', (r) => {
          const start = r.int(6, 40) * 10, a = r.int(5, 40), b = r.int(5, 60), c = r.int(2, 12) * 10, right = start - a - b + c
          return { scene: { rows: [['Balance', usd(start, true)], ['Debit card, lunch', `−${usd(a, true)}`], ['Debit card, shoes', `−${usd(b, true)}`], ['Deposit', `+${usd(c, true)}`]] }, ask: 'What’s in the account now?', num: dollars(right, 2), slips: [[start - a - b - c, 'A deposit goes in.'], [start - a - b, 'Don’t forget the deposit.']], why: `${usd(start)} − ${usd(a)} − ${usd(b)} + ${usd(c)} = ${usd(right)}.` }
        }],
        ['insured', (r) => {
          const a = r.int(6, 12) * 50_000, b = r.int(1, 4) * 50_000, right = Math.min(a, 250_000) + Math.min(b, 250_000)
          return { scene: { text: [`One person has ${usd(a)} in savings at one FDIC-insured bank, and ${usd(b)} at another. Each account is in their name alone.`] }, ask: 'How much of it is insured?', num: dollars(right), slips: [[a + b, 'The limit at each bank is $250,000.'], [Math.min(a + b, 250_000), 'The limit is for each bank, so two banks are two limits.']], why: `${usd(Math.min(a, 250_000))} at the first and ${usd(Math.min(b, 250_000))} at the second. The limit is $250,000 for one person at one bank, for each kind of ownership.` }
        }],
        ['fee', (r) => {
          const buy = r.int(3, 30), have = buy - r.int(1, 2), fee = r.pick([25, 30, 35])
          return { scene: { text: [`An account has ${usd(have)}. A debit purchase of ${usd(buy)} goes through anyway, and the bank charges a ${usd(fee)} overdraft fee.`] }, ask: 'What does the balance say? Use a minus sign if it’s below zero.', num: dollars(have - buy - fee), slips: [[have - buy, 'The fee comes off as well.'], [buy + fee - have, 'That’s how far below zero it is. Put the minus sign in.']], why: `${usd(have)} − ${usd(buy)} − ${usd(fee)} = ${usd(have - buy - fee)}. ${usd(buy - have)} short cost ${usd(fee)}.` }
        }],
      ],
    },
    items: `
@all covered fdic
A bank is FDIC insured.
? Which of these, at that bank, are covered?
= A savings account
= A CD (savings locked in for a set time)
- Mutual funds the bank sold you ~ Those can lose money, and FDIC insurance doesn’t cover them, wherever you bought them.
- Crypto bought through its app ~ That isn’t a deposit, so it isn’t covered.
> It covers deposits. It doesn’t cover investments, even ones sold at the same desk.
@all stolen lost-card
A wallet with a debit card in it was lost this morning.
? What helps most?
= Reporting it today
= Freezing the card in the bank’s app
= Looking through recent charges for ones that aren’t yours
- Waiting a week, to see if it turns up ~ After two business days, what you could lose goes from $50 to $500.
> Charges made after you report it aren’t yours to pay. So call soon.
@order lost lost-card
Charges you never made show up on a debit card.
? Put these in order.
+ Lock the card, so nothing more goes out
+ Call the bank, on the number on their site or your statement
+ Say which charges aren’t yours
+ Follow up in writing, and keep a copy
+ Check the next statement
> Stop it, report it, prove it. The clock is running from the moment you know.
@order pay cards
? From the least borrowing to the most, put these in order.
+ Paying with cash you have
+ A credit card paid in full on the due date
+ A credit card with half of the bill left for next month
+ A five-year car loan
> Paid in full, a card is a short loan with no interest. Leave some, and it’s a longer one with plenty.`,
  }),
  skill({
    id: 'mo.scams', title: 'How scams work', facts: 'scam checks',
    idea: 'Scams change their story and keep their shape.\n- Someone says they’re from a place you know.\n- There’s a problem, or a prize.\n- You have to act now.\n- You have to pay in one certain way: gift cards, a wire, crypto, a payment app.\nEach step is there to stop you thinking, or to make the money impossible to get back. So slow down, hang up, and contact the real place yourself.',
    hint: 'Pretending, a problem or prize, pressure, and a certain way to pay. Any two together, stop.',
    example: `| From | “Your Bank Security Team”
| Message | Someone is using your account!
| | Move your money to this safe account in the next 10 minutes.
| | Don’t tell anyone at the bank. They may be in on it.
> Pretending: a name you trust.
> Pressure: 10 minutes, and a secret.
> A certain way to pay: a transfer you can’t undo.`,
    items: `
@order check-scam checks
? Put a fake check scam in the order it happens.
+ A buyer sends a check for more than the price
+ You deposit it, and the money shows in your account
+ They ask you to send back the extra
+ The bank finds out the check was fake
+ The bank takes the money back, and what you sent is gone
> A bank shows the money before it knows the check is good. The whole trick lives in that gap.
@order react scam
A text says your account is locked, with a link.
? Put these in order.
+ Leave the link alone
+ Open the company’s app or type its address yourself
+ Look for a message about it there
+ If there’s nothing, report the text and delete it
> If it’s real, it’ll be waiting for you in the real place too.
@wrong text scam
A message arrives:
? Which line shows that it can’t be the electric company?
- “This is about the account at your address.” ~ A real one could say that.
- “Your last bill was due Tuesday, and it hasn’t come in.” ~ A real one could say that too, and could be right.
= “Pay with a gift card from any store in the next hour.”
- “Questions? Our number is printed on your last bill.” ~ That’s ordinary, and easy to check.
> No real company or office asks to be paid in gift cards. Once you read out the number, the money’s gone.
@wrong job checks
A job offer that came by email:
? Which line gives it away?
- “You’ll work from home, five hours a week.” ~ Real jobs can be like that.
- “We pay every two weeks.” ~ That’s ordinary.
= “We’ll mail you a check to buy supplies. Send back the extra.”
- “We’ll send forms to fill in on your first day, and a schedule.” ~ A real job has both.
> That’s the fake check scam in work clothes. The check bounces after your own money has left.
@wrong seller scam
Someone selling a game console online sends these messages.
? Which one should end it?
- “It’s two years old and works fine.” ~ That’s a normal thing to say.
- “I can meet at the library on Saturday, any time before noon.” ~ A public place in daytime is a good sign.
= “Pay it all by payment app in ten minutes and it’s yours.”
- “Do you want the box too?” ~ Nothing wrong there.
> A rush, and money sent before you’ve seen anything. Payment apps are built for people who know each other.
@all undo scam
? Which kinds of payment are very hard to get back?
= A gift card, once the number’s been read out
= A wire transfer
= Crypto
- A credit card charge ~ You can dispute that with the card company.
> That’s the reason scammers ask for these three.
@all signs scam
? Which of these are signs of a scam?
= You’re told to stay on the phone while you pay
= The only way to pay is a wire or crypto
= You’re told not to tell anyone
- They tell you to look up the company’s number yourself and call that ~ A real one is happy with that. A scammer can’t be.
> Real people let you hang up, check, and think.
@all real scam
? You get a call from “the bank”, and the name on the screen matches. What proves it’s them?
- The name on the screen ~ That can be faked.
- They know your address ~ Plenty of people can find that out.
= Nothing they say, so you hang up and call the number on your card
- They sound kind and professional ~ That’s part of the job for a scammer.
> A call you made to a number you looked up is the only one you can trust.
@choose why scam
? Why do scammers want gift cards, wires or crypto?
= That money is hard to get back
- Those come with the lowest fees ~ They don’t care about fees. It isn’t their money.
- Stores give them a share ~ No. The store is being used too.
- They count as a donation ~ That’s only another story someone might tell you.
> With a credit card you could dispute the charge. They choose ways that leave you no way back.
@choose refund scam
Someone who lost money to a scam gets a call: for $200, a “recovery office” will get it back.
? What is this, most likely?
= A second scam
- A service the bank set up ~ A bank wouldn’t ask for a fee by phone to do it.
- A court handing out refunds ~ You don’t pay in advance to get those.
- A mix-up over the first payment ~ They know about it because lists of victims get sold.
> People who paid once get called again. Paying to get a prize, a refund or a loan is the old sign.
@predict deposit checks
A stranger’s check for $900 is deposited on Monday. On Tuesday the account shows $900 more.
? Is the check good?
= Nobody knows yet
- Yes, the bank has checked it ~ It hasn’t. Banks have to let you use the money before the check is settled.
- No, a real one takes longer to show ~ Real and fake ones show up just as fast.
< Two weeks later it comes back as fake, and the bank takes $900 out of the account.
> Money you can see isn’t money you have, when it came from a check.
@predict number scam
You call back the number in a voicemail from “your bank”. Someone answers with the bank’s name.
? Who are you talking to?
= Whoever left the message
- Your bank, since they said its name ~ Anyone can answer a phone that way.
- Nobody, since fake numbers don’t work ~ Theirs works. They want you to call it.
< They “verify” you by asking for the code that was just texted to you, and use it to log in.
> Get the number from somewhere the caller had no hand in: your card, your statement, a site you typed.`,
  }),
] }

export const WORK: Unit = { title: 'Money at work', skills: [
  skill({
    id: 'mo.funds', title: 'Stocks, bonds and index funds', facts: 'invest index',
    idea: '- A stock is a small piece of a company. If it does well, your piece may be worth more. If it fails, it can be worth nothing.\n- A bond is a loan you make. You’re promised interest, and your money back on a date.\n- An index fund holds a little of everything on a list, or a good sample. No one company can sink you.\nNone of the three is a savings account. All can lose money.',
    hint: 'Stock: you own a piece. Bond: you lent money. Index fund: a little of everything on a list, or nearly.',
    example: `| | You are | You hope for
| Stock | a part owner | a higher price, maybe a share of profit
| Bond | a lender | interest, and your money back
| Index fund | a part owner of many | about what the whole list does
> If a company goes broke, lenders are paid before owners.
> A fund still falls when nearly everything on its list falls.`,
    make: {
      number: [
        ['piece', (r) => {
          const shares = r.pick([1000, 2000, 5000, 10_000]), own = r.int(1, 40) * 10
          return { scene: { text: [`A company has ${num(shares)} shares in all. Someone owns ${num(own)}.`] }, ask: 'What percent of the company is that?', num: count(own * 100 / shares, '%', (own * 100 / shares).toString().split('.')[1]?.length ?? 0), slips: [[shares / own, 'Divide what they own by all the shares.']], why: `${num(own)} ÷ ${num(shares)} = ${num(own / shares)}, so ${num(own * 100 / shares)}%. They own that share of the profits and the losses.` }
        }],
        ['bond', (r) => {
          const lent = r.int(1, 10) * 1000, rate = r.pick([2, 3, 4, 5]), n = r.pick([2, 5, 10]), right = lent * (1 + n * rate / 100)
          return { scene: { text: [`A ${n}-year bond costs ${usd(lent)}. It pays ${rate}% of that every year, then gives the ${usd(lent)} back.`] }, ask: 'If every promise is kept, how much comes back in all?', num: dollars(right), slips: [[right - lent, 'That’s the interest. The loan itself comes back too.'], [lent * (1 + rate / 100), 'It pays that every year, not once.']], why: `${n} × ${usd(lent * rate / 100)} of interest and the ${usd(lent)}: ${usd(right)}. The risk is that whoever borrowed it can’t pay.` }
        }],
        ['spread', (r) => {
          const n = r.pick([20, 50, 100, 500]), put = r.int(1, 10) * 1000
          return { scene: { text: [`A fund holds ${n} companies, the same amount of each. Someone has ${usd(put)} in it. One company fails completely, and the others don’t change.`] }, ask: 'How much is lost?', num: dollars(put / n), slips: [[put, 'Only the part in that one company is lost.']], why: `${usd(put)} ÷ ${n} = ${usd(put / n)}. With everything in that one company, it would have been all ${usd(put)}.` }
        }],
      ],
    },
    items: `
@all stock invest
Someone owns ten shares of a company.
? What’s true?
= They own a tiny part of it
= They could lose all of what they paid
- The company has to buy them back at that price ~ No one does. They’re worth what someone will pay.
- They’ll owe money if the company fails ~ They can lose what they put in, and no more than that.
> An owner shares the good and the bad, up to what they paid.
@all index index
? What’s true of an index fund?
= It follows a list of companies or bonds made by someone else
= It can fall when the market falls
- It picks the companies most likely to win ~ It goes by the list, winners and losers alike.
- It’s insured, like a savings account ~ Funds aren’t FDIC insured, even at a bank.
> It’s spread out, and that’s different from being safe.
@wrong talk invest index
? Someone explains investing to a friend. Which line is wrong?
= “An index fund can’t lose money, because it owns so many companies.”
- “A bond is a loan, and I’m the one lending.” ~ That’s what a bond is.
- “With stock I’m an owner, so I’m paid last if it goes broke.” ~ Lenders do come first.
- “More possible gain usually comes with more risk.” ~ That’s the usual trade.
> Spreading out protects you from one company failing. It doesn’t help when they all fall together.
@wrong promise invest
? Which line in this ad should end the conversation?
- “Investments can go down as well as up.” ~ That’s true, and honest ads say so.
- “Our fee is 0.5% a year.” ~ That’s a real thing to know, and good that they say it.
- “Past results don’t tell you what comes next.” ~ True, and honest ads say so.
= “Earn 3% a month, guaranteed, with no risk.”
> Nobody can promise 3% a month. A high return with “no risk” is the usual sign of a fraud.`,
  }),
  skill({
    id: 'mo.fees', title: 'What a fee does over time', facts: 'fees invest index',
    idea: 'A 1% fee sounds like nothing. But a fund takes it every year, from the whole amount and not only from what it gained, and money taken out stops growing. Over 20 or 30 years a point can eat a good part of what you’d have had. Time cuts both ways: it gives growth room, and it gives fees room. More time also means a bad year can be followed by better ones, though nothing promises it.',
    hint: 'Take the fee off the growth rate, then compound. Do that for both fees and compare.',
    example: `| $10,000 for 30 years | Growth 5% a year, fee taken off the rate
| No fee | $43,219
| A fee of 0.1% | $42,001
| A fee of 1% | $32,434
> 1% a year took about a quarter of the end result.
> Rough way: growth of 5% with a 1% fee grows like 4%.`,
    make: {
      number: [
        ['grow', (r) => {
          const put = r.int(1, 10) * 1000, g = r.pick([4, 5, 6, 7]), fee = r.pick([0.5, 1, 1.5, 2]), n = r.pick([10, 20, 30]), right = put * (1 + (g - fee) / 100) ** n
          return { scene: { text: [`${usd(put)} grows ${g}% a year before a ${fee}% yearly fee. Take the fee off the rate: ${num(g - fee)}%.`] }, ask: `About how much is there after ${n} years? Go to the nearest dollar.`, num: dollars(right, 0), slips: [[Math.round(put * (1 + g / 100) ** n), 'That’s with no fee.'], [Math.round(put * (1 + n * (g - fee) / 100)), 'It compounds: multiply each year.']], why: `${usd(put)} × ${num(1 + (g - fee) / 100)}, ${n} times, is about ${usd(Math.round(right))}. With no fee it would be ${usd(Math.round(put * (1 + g / 100) ** n))}.` }
        }],
        ['first', (r) => {
          const have = r.int(2, 60) * 1000, fee = r.pick([0.05, 0.1, 0.5, 0.75, 1, 1.25])
          return { scene: { text: [`A fund takes ${fee}% a year. There’s ${usd(have)} in it.`] }, ask: 'How much is this year’s fee?', num: dollars(have * fee / 100, 2), slips: [[have * fee, 'That’s the number without the percent. Divide by 100.']], why: `${fee}% of ${usd(have)} is ${usd(cent(have * fee / 100), true)}. It’s taken in good years and bad.` }
        }],
        ['back', (r) => {
          const down = r.pick([10, 20, 25, 50]), put = r.int(2, 20) * 100, left = put * (1 - down / 100), right = (put / left - 1) * 100, places = Number.isInteger(right) ? 0 : 1
          return { scene: { text: [`${usd(put)} falls ${down}% in a bad year.`] }, ask: `What percent does it have to gain to get back to ${usd(put)}?${places ? ' One decimal place.' : ''}`, num: count(Math.round(right * 10) / 10, '%', places), slips: [[down, `It’s climbing back from ${usd(left)}, a smaller number, so it needs a bigger percent.`]], why: `It’s down to ${usd(left)}, and needs ${usd(put - left)} more. ${usd(put - left)} ÷ ${usd(left)} is ${num(Math.round(right * 10) / 10)}%.` }
        }],
      ],
    },
    items: `
@wrong math fees
$10,000 is in a fund with a 1% fee for 20 years.
? Which step of this thinking goes wrong?
- “The fee is 1% of what’s in there each year.” ~ That’s how it works.
= “So in 20 years I pay 20% of my $10,000, which is $2,000.”
- “If it grows, the fee grows too.” ~ Yes: it’s 1% of a bigger amount.
- “Money taken out can’t grow any more.” ~ Yes, and that’s the hidden part.
> At 5% growth it costs about $4,600, more than twice their guess. Two things are missing: the fee grows as the money does, and what’s taken out stops growing.
@wrong time invest
? Which line of this plan doesn’t fit the rest?
- The money is for a car next summer. ~ That’s the goal. It’s close.
- It has to be there, all of it. ~ Fair, for a car.
= So it all goes into stocks, since they grow the most over time.
- Any extra can wait longer. ~ That part has time.
> Stocks have good and bad years. With so little time to go, one bad stretch and there’s no car. Time is what makes the risk bearable.
@all compare fees index
Two funds follow the same index. One charges 0.05% a year, the other 0.75%.
? What’s likely?
= They hold about the same things
= The cheaper one leaves you with more
- The one that costs more does better, since you get what you pay for ~ Both follow the same list. The fee is the main difference.
- After a year or two the fee stops ~ It goes on for as long as you’re in.
> When two things are the same inside, the price is the thing to look at.
@all risk invest
? Which of these make an investment’s ups and downs easier to live with?
= Not needing the money for a long time
= Spreading it over many different things
- Checking the price every hour ~ That makes them feel bigger. It doesn’t make them smaller.
- Choosing whatever rose most last year ~ Last year’s winner is often this year’s ordinary one.
> Time and spreading are the two that really change the risk.`,
  }),
  skill({
    id: 'mo.margin', title: 'Revenue, cost, profit, margin', facts: 'own',
    idea: 'Revenue is everything customers paid. Cost is what it took to make and sell. Profit is what’s left. Margin is profit as a share of the price: a $20 thing that costs $12 has $8 of profit and a 40% margin. Markup sounds the same and isn’t. It’s profit as a share of the cost, here about 67%. Mix those two up and you’ll price things too low.',
    hint: 'Profit is price minus cost. Margin divides it by the price, markup by the cost.',
    example: `| Price | $20
| Cost to make and ship | $12
| Profit on each | $8
| Margin | 8 ÷ 20 = 40%
| Markup | 8 ÷ 12, about 67%
> 50 sold: revenue $1,000, cost $600, profit $400.
> “We made $1,000” is revenue. It isn’t what you get to keep.`,
    make: {
      number: [
        ['profit', (r) => {
          const n = r.int(8, 60), price = r.int(8, 30), cost = r.int(2, price - 3), fee = r.int(1, 4) * 5
          return { scene: { rows: [[`${r.pick(SELLS)} sold`, String(n)], ['Price of each', usd(price)], ['Cost of each', usd(cost)], ['Table at the fair', usd(fee)]] }, ask: 'What’s the profit?', num: dollars(n * (price - cost) - fee), slips: [[n * price, 'That’s revenue. Costs come off.'], [n * (price - cost), 'The table cost money too.'], [n * price - fee, 'Each one cost something to make.']], why: `${n} × ${usd(price)} = ${usd(n * price)} came in. ${n} × ${usd(cost)} and the ${usd(fee)} table went out. ${usd(n * (price - cost) - fee)} is left.` }
        }],
        ['margin', (r) => {
          const price = r.pick([10, 20, 25, 40, 50]), m = r.int(2, 16) * 5, cost = price * (100 - m) / 100
          return { scene: { text: [`Something sells for ${usd(price)} and costs ${usd(cost)} to make.`] }, ask: 'What’s the margin, in percent?', num: count(m, '%'), slips: [[Math.round((price - cost) / cost * 1000) / 10, 'That divides by the cost, which is markup. Margin divides by the price.'], [Math.round((price - cost) / cost * 100), 'That divides by the cost, which is markup. Margin divides by the price.'], [100 - m, 'That’s the cost’s share of the price.'], [price - cost, 'That’s the profit in dollars.']], why: `${usd(price)} − ${usd(cost)} = ${usd(price - cost)}, and ${usd(price - cost)} ÷ ${usd(price)} = ${m}%.` }
        }],
        ['price', (r) => {
          const m = r.pick([20, 25, 40, 50, 60, 75]), price = r.int(2, 12) * 20, cost = price * (100 - m) / 100
          return { scene: { text: [`It costs ${usd(cost)} to make. You want a ${m}% margin.`] }, ask: 'What price gives that?', num: dollars(price, 2), slips: [[cent(cost * (1 + m / 100)), `That’s a ${m}% markup. The margin is a share of the price, not of the cost.`]], why: `The cost has to be ${100 - m}% of the price: ${usd(cost)} ÷ ${(100 - m) / 100} = ${usd(price)}.`, look: `If ${m}% of the price is profit, what percent is cost?` }
        }],
      ],
    },
    items: `
@all counts own
Someone sells shirts online.
? Which of these are costs?
= The blank shirts
= The card company’s fee on each sale
= Postage
- The money customers paid ~ That’s revenue.
- What’s left at the end ~ That’s profit.
> Small fees on every sale are the ones people forget, and they come off each shirt.
@all better own
? Which of these raise the margin on each one sold?
= Finding the same material for less
- Selling twice as many at the same price and cost ~ That raises profit. The margin on each stays the same.
- Halving the price to sell more ~ Each one then leaves less, or nothing.
- Giving away stickers with each order ~ That’s another cost on each.
> Margin is about each one. Profit is about all of them.
@wrong report own
| Revenue | $900
| Cost of materials | $420
| Shipping | $80
| Profit | $480
| Margin | about 53%
? Which line goes wrong first?
- Cost of materials ~ Nothing here says it’s off.
- Shipping ~ It’s a cost like any other, and it’s listed.
= Profit
- Margin ~ It fits the profit above it, so the trouble starts there.
> $900 − $420 − $80 = $400. Someone left out the shipping, and the margin is really about 44%.
@wrong claim own
? Which line mixes up margin and markup?
- “It cost $10 and sold for $15, so I made $5.” ~ That’s the profit.
- “That’s a markup of 50%.” ~ $5 ÷ $10 is 50%. Right.
= “So half of every sale is profit.”
- “I’d have to sell 20 to make $100.” ~ 20 × $5 = $100. Right.
> $5 of a $15 sale is a third. A 50% markup is only a 33% margin.`,
  }),
  skill({
    id: 'mo.break-even', title: 'Breaking even', facts: 'break-even',
    idea: 'Some costs come once, sold or not: a website, a table, a mold. Others come with each one you make. Each sale leaves its price minus its own cost, and those leftovers pay off the one-time costs. Divide the one-time costs by what each sale leaves, and round up. That’s how many you have to sell before you make a cent. If each sale leaves nothing, selling more never helps.',
    hint: 'One-time costs ÷ (price − cost of each), rounded up.',
    example: `| Website and a table | $120, once
| Price | $15
| Cost of each | $7
| Each sale leaves | $8
| Break even at | 120 ÷ 8 = 15 sales
> Sale 15 brings you to zero. Sale 16 is the first $8 you keep.`,
    make: {
      number: [
        ['units', (r) => {
          const each = r.int(3, 15), cost = r.int(2, 12), n = r.int(8, 60), fixed = each * n - r.int(0, each - 1)
          return { scene: { rows: [['One-time costs', usd(fixed)], ['Price of each', usd(each + cost)], ['Cost of each', usd(cost)]] }, ask: 'How many have to be sold to break even?', num: count(n, 'sales'), slips: [[Math.ceil(fixed / (each + cost)), 'That uses the whole price. Each sale only leaves the price minus its cost.'], [Math.floor(fixed / each), `${Math.floor(fixed / each)} leaves you ${usd(fixed - Math.floor(fixed / each) * each)} short, so round up.`]], why: `Each leaves ${usd(each)}. ${usd(fixed)} ÷ ${usd(each)} is ${num(Math.round(fixed / each * 100) / 100)}${Number.isInteger(fixed / each) ? '' : `, so ${n}`}.` }
        }],
        ['after', (r) => {
          const each = r.int(4, 15), cost = r.int(2, 10), fixed = r.int(4, 20) * 10, n = Math.ceil(fixed / each) + r.int(5, 40)
          return { scene: { rows: [['One-time costs', usd(fixed)], ['Price of each', usd(each + cost)], ['Cost of each', usd(cost)], ['Sold', String(n)]] }, ask: 'What’s the profit?', num: dollars(n * each - fixed), slips: [[n * each, 'The one-time costs come off too.'], [n * (each + cost) - fixed, 'Each one cost something to make.']], why: `${n} × ${usd(each)} = ${usd(n * each)}, less ${usd(fixed)} is ${usd(n * each - fixed)}.` }
        }],
        ['invoice', (r) => {
          const h = r.int(3, 20), rate = r.pick([20, 25, 30, 35, 40]), part = r.int(1, 9) * 5, paid = r.int(1, 4) * 25
          return { scene: { rows: [['Website design', `${h} hours at ${usd(rate)}`], ['Stock photos', usd(part)], ['Paid in advance', `−${usd(paid)}`], ['Amount due', '?']] }, ask: 'What should “Amount due” say on this invoice?', num: dollars(h * rate + part - paid), slips: [[h * rate + part, 'Some of it was paid already.'], [h * rate + part + paid, 'What was paid in advance comes off.'], [h * rate - paid, 'The photos are on the bill too.']], why: `${h} × ${usd(rate)} = ${usd(h * rate)}, plus ${usd(part)}, less ${usd(paid)}: ${usd(h * rate + part - paid)}.` }
        }],
      ],
      predict: [
        ['cut', (r) => {
          const cost = r.pick([5, 6, 8, 10]), each = r.pick([4, 6, 8, 10]), price = cost + each, less = each / 2, fixed = each * r.int(10, 30)
          return { scene: { text: [`A thing sells for ${usd(price)} and costs ${usd(cost)} to make. One-time costs were ${usd(fixed)}. You cut the price by ${usd(less)}.`] }, ask: 'How many do you have to sell now, to break even?', options: [{ text: 'Twice as many', right: true }, { text: `About ${Math.round(less / price * 100)}% more`, right: false, why: 'That’s how much the price fell. What each sale leaves fell by half.' }, { text: 'The same number', right: false, why: 'Each sale leaves less now, so it takes more of them.' }], then: `Each sale left ${usd(each)}, so ${num(fixed / each)} were enough. Now each leaves ${usd(each - less)}, and it takes ${num(fixed / (each - less))}.`, why: 'A small cut in the price can be a big cut in what each sale leaves.' }
        }],
        ['below', (r) => {
          const cost = r.int(6, 14), price = cost - r.int(1, 3)
          return { scene: { text: [`Each one costs ${usd(cost)} to make and sells for ${usd(price)}. “We’ll make it up by selling more.”`] }, ask: 'What happens as sales go up?', options: [{ text: 'The loss gets bigger', right: true }, { text: 'It breaks even at some point', right: false, why: 'Every sale takes it further away.' }, { text: 'The loss stays the same', right: false, why: `Each sale adds another ${usd(cost - price)} to it.` }], then: `10 sold loses ${usd(10 * (cost - price))}. 1,000 sold loses ${usd(1000 * (cost - price))}.`, why: 'Volume multiplies what each sale leaves. If that’s below zero, it multiplies the hole.' }
        }],
      ],
    },
    items: `
@all kinds break-even
Someone sells mugs at a fair.
? Which are one-time costs, the same however many are sold?
= The table for the day
= A sign
- The blank mugs ~ Each one sold needs another, so those come with each sale.
- The box each mug goes in ~ One box a mug, so it comes with each sale.
> Ask: if I sold one more, would this go up?
@all on-bill own
An invoice is the bill you send a customer.
? Which of these belong on one?
= What was done, and the price of each part
= The date, and when payment is due
= How to pay
- How much profit you’re making ~ That’s yours to know. It doesn’t go on the bill.
> Someone who’s never met you should be able to pay it without asking a question.`,
  }),
] }
