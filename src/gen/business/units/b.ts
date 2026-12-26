// Trying it and pricing it: the smallest version, a test you can fail, a price
// that goes by what it's worth, and what a customer costs. The shops and the
// numbers are made up, apart from the Dropbox video and the sticky notes, which
// have their sources.

import { count, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'

export const TRYING: Unit = { title: 'Trying it, and pricing it', skills: [
  skill({
    id: 'biz.first-version', title: 'The first version', facts: 'dropbox postit own',
    idea: 'The first version has one job: to find out if you’re right about the thing that matters most. So pick the guess that would sink you if it’s wrong, and build only what tests that. It can be a drawing, a video, one page with a phone number, or you doing the work by hand and calling it a service. It can look rough. It can’t be broken at the one thing it’s for.',
    hint: 'What would sink the idea if it’s not true? Test that, and leave the rest out.',
    example: `| The idea | An app that matches students with tutors
| What would sink it | Tutors might not show up
| First version | A form, a phone, and you matching ten people by hand
| Left out | Accounts, ratings, payments, the app
> By hand is slow, and for ten people slow is fine.
> If tutors don’t show up, no app would have saved it.`,
    make: {
      number: [
        ['cut-to-core', (r) => {
          const core = r.int(4, 10), extra = [r.int(3, 9), r.int(5, 12), r.int(2, 8)], all = core + extra.reduce((a, b) => a + b)
          const rows = [['Take an order', `${core} hours`], ['Log in', `${extra[0]} hours`], ['Dark mode', `${extra[1]} hours`], ['Order history', `${extra[2]} hours`]]
          return { scene: { text: [`A first version only has to show whether people will order.`], rows }, ask: 'How many hours of building can wait until after the test?', num: count(all - core, 'hours'), slips: [[all, 'That’s all of it. Taking an order can’t wait. It’s what you’re testing.'], [core, 'That’s what you do need. The question is about what can wait.'], ...(all - extra[1] !== all - core ? [[all - extra[1], 'Keep only the part the test needs.'] as const] : [])], why: `Only “Take an order” is needed, at ${core} hours. ${extra.join(' + ')} = ${all - core} can wait, and may never be needed.` }
        }],
      ],
    },
    items: `
@all left-out own
You want to know if people will pay to have a skateboard fixed right at the skate park.
? What does the first version need?
= The tools to fix one
= A way to pay you
- An app that shows where you are ~ You’ll be standing next to them.
- Loyalty points ~ Those are for people who come back. Nobody’s come yet.
- A list of twelve repairs ~ Two would tell you if they’ll pay. Twelve would mostly be waste.
> Anything that isn’t part of “a fixed board for money” can wait.
@all by-hand own
? Which of these are fair first versions?
= A page that says “Text me your order”, for a bakery with no shop
= A drawing on paper that you ask people to tap, for an app
= Picking each customer’s book yourself, for a site that will one day do it by code
- A page that takes money for a thing you can’t make ~ That’s taking their money for nothing. Say it isn’t ready, and take names.
> Rough is fine, and so is doing it by hand. Not telling people is where it stops.
@wrong riskiest own
A plan for a dog-walking service has four guesses in it.
? Which guess would you test first?
- People like dogs. ~ You know that already.
- The flyers can be blue. ~ If you’re wrong, you print them in green.
- We’ll get faster with practice. ~ Probably. And if not, it’s slower, not over.
= Strangers will hand us a key to their home.
> If that one’s wrong, there’s no service. The rest can be fixed on the way.
@wrong too-much own
The guess: “People will pay $5 to have a game picked for their party.”
? Which part of the plan doesn’t test it?
- Offer it to eight people who have a party coming up ~ That’s who you’re guessing about.
= Build an account page with a password
- Ask for the $5 before you pick ~ That’s the guess itself, being tested.
- Pick the games yourself, from a list ~ Slow, and it’s fine for eight.
> You’d learn that you can build an account page.
@choose broken own
Your first version is a website where people order one kind of cookie.
? Which flaw can’t wait?
= The order button fails one time in five
- The logo is a photo of your handwriting ~ It’s rough, and it still works. Some will like it.
- It looks plain on a big screen ~ They can still order.
- There’s no page about you ~ Someone may ask. You can answer by hand.
> Now you can’t tell “they didn’t want it” from “it didn’t work”.
@choose what-taught own
You spend five months building in secret, launch, and get three users.
? What did building in secret cost you most?
= Five months of learning
- The hosting bill ~ It was real, and small next to the time.
- Your secret ~ Few people steal ideas. Most are busy with their own.
- A bigger launch party ~ More people hearing about it wouldn’t make them need it.
> Three users in the first week would have told you the same, with five months left to do something about it.
@order make own
You’ve got an idea for a service.
? Put these in order.
+ Write down what has to be true for this to work
+ Circle the guess you’re least sure of
+ Build the least that would test it
+ Put it in front of people who have the problem
+ Keep the guess, change it, or drop it
> Building comes third. That’s earlier than it feels, and smaller.
@order rough own
You’d like to run a class on fixing bikes.
? From the cheapest test to the most expensive, put these in order.
+ Tell six friends about it and see who asks for a date
+ Put up a page where people can sign up
+ Teach one class in a garage, with borrowed tools
+ Rent a room for a season and buy your own tools
> Each one costs more and tells you more. Go up only when the one before says yes.
@sure dropbox dropbox
? A three-minute video took Dropbox’s waiting list from about 5,000 people to 75,000, almost overnight.
= true
> It showed the program at work, back when it was hard to let people try it. The video tested whether they’d want it.
@sure embarrass own
? If your first version has things missing, you put it out too soon.
= false
> Things are supposed to be missing. It’s too soon only if the one thing you’re testing doesn’t work.`,
  }),
  skill({
    id: 'biz.test', title: 'A test you can fail', facts: 'plan-first own',
    idea: 'Before a test, write down what would count as a yes. “If 10 of 50 people order, I go on. Fewer, and I change something.” Do it first, because afterward you’ll want to like whatever you got. Six orders will sound like “a good start”. Then change one thing at a time. If you change the price and the photo together and sales jump, you won’t know which one did it.',
    hint: 'What number did you say would be enough, before you looked?',
    example: `| The guess | People at the market will pay $8 for a hand-drawn map of the town
| The bar, set on Friday | At least 12 of the first 60 who pick one up
| Saturday | 7 of 60
> 7 isn’t 12. So $8, here, isn’t a yes.
> Without the 12, Saturday would have been “seven sales on the first day!”`,
    make: {
      number: [
        ['bar', (r) => {
          const pct = r.pick([5, 10, 15, 20, 30]), n = r.int(2, 9) * 20, need = n * pct / 100, got = Math.max(1, need - r.int(1, Math.max(1, Math.min(6, need - 1))))
          return { scene: { text: [`Before the test you wrote: “At least ${pct}% of visitors sign up, or I change the page.” ${n} people visited, and ${got} signed up.`] }, ask: 'How many more would you have needed?', num: count(need - got, 'sign-ups'), slips: [[need, `That’s how many in all. ${got} did sign up.`], [n - got, `Your bar was ${pct}%, not everybody.`]], why: `${pct}% of ${n} is ${need}, and ${got} signed up. You said you’d change the page, so change it.` }
        }],
        ['rate', (r) => {
          const n = r.pick([20, 25, 40, 50, 80, 200]), pct = r.pick([5, 10, 15, 20, 25, 35, 45].filter((x) => x * n % 100 === 0)), hit = n * pct / 100
          return { scene: { rows: [['Flyers handed out', String(n)], ['People who came', String(hit)]] }, ask: 'What percent of the flyers worked?', num: count(pct, '%'), slips: [[hit, `That’s how many people. Divide by ${n}.`], [100 - pct, 'That’s how many didn’t.']], why: `${hit} ÷ ${n} = ${pct}%. Keep the percent, not just the ${hit}, so you can compare it with the next try.` }
        }],
      ],
      predict: [
        ['pass', (r) => {
          // Hundreds of people and ten points or more, so the gap isn’t luck. The new sign always sells more, and not always a bigger share.
          const a = r.pick([200, 250, 400]), p = r.int(11, 19) * 2, x = a * p / 100, b = a * r.pick([3, 4, 5]), up = r.bool(), y = b * (p + (up ? 1 : -1) * r.pick([10, 12])) / 100, pc = (p: number, q: number) => Math.round(p / q * 1000) / 10
          return { scene: { rows: [['', 'Saw it', 'Bought'], ['Old sign', num(a), num(x)], ['New sign', num(b), num(y)]] }, ask: 'Which sign worked better on the people who saw it?', options: [up ? opt('The old sign', `It sold to a smaller share: ${pc(x, a)}%.`) : good('The old sign'), up ? good('The new sign') : opt('The new sign', `It sold more, because ${num(b)} people saw it. The share is ${pc(y, b)}%.`)], then: `The old one sold to ${pc(x, a)}% of them, the new one to ${pc(y, b)}%.`, why: 'Compare shares, not counts, whenever different numbers of people saw them. With hundreds of people, a gap this wide is hard to put down to luck.' }
        }],
      ],
    },
    items: `
@wrong after own
You set a bar of 20 sign-ups. You got 11.
? Which thought moves the bar after the fact?
- “I said 20, and it’s 11. What do I change?” ~ That’s the test doing its job.
- “I’ll ask three who didn’t sign up why not.” ~ Good. That’s where the answer is.
= “Honestly, 11 is great for a rainy week.”
- “Was the page even loading on phones?” ~ Worth checking. If it was broken, run it again with the same bar.
> If rain mattered, it was worth saying on Monday. After the count, any number has an excuse.
@wrong one-thing own
You want to know if a photo on the page brings more orders.
? Which step spoils the test?
- Run it on two weeks that are much alike ~ Good. Then the weeks don’t explain the difference.
- Count visitors as well as orders ~ Good. You need the share.
- Write down what you’d call a win ~ Good, and do it before you look.
= Cut the price too, while you’re at it
> If orders go up, was it the photo or the price? You’d have to start over.
@all real-yes own
You’re testing whether people want a homework planner you designed.
? Which of these count as a real yes?
= They paid for one
= They came back for a second
- They said it’s lovely ~ It costs nothing to say.
- They clicked the heart under your post ~ That’s half a second of their time.
- They asked how you made it ~ They’re interested in you, or in making things. Maybe not in a planner.
> A real yes costs them something: money, time, or a promise with a date in it.
@all bar-good plan-first
? Which of these are bars you could fail?
= “At least 5 of 25 come back within a week”
= “No fewer than 8 orders by Sunday”
= “More than half of them finish it without asking me for help”
- “People respond well” ~ Whatever happens, you could say they did.
- “We learn a lot” ~ You will either way. It doesn’t tell you what to do next.
> A good bar has a number and an end, so a stranger could tell you if you made it.
@choose small-count own
Three people try your game. Two love it.
? What’s the fairest thing to say about that?
= Two people love it
- 67% of players love it ~ It’s the same two people, dressed up as a crowd.
- Most kids will love it ~ You’ve met three.
- It’s ready to launch ~ Ask what the one who didn’t love it would change. That may be the best thing you hear.
> With three people, say it in people. A percent makes a tiny count sound big.
@order run plan-first
You want to find out if a lower price would sell more.
? Put these in order.
+ Say what you think will happen
+ Write down the number that would prove you right
+ Run it for as long as you said you would
+ Count
+ Do what you said you’d do
> The number goes on paper before the counting starts. That’s what makes it a test and not a story.
@sure stop-early own
? If a test goes well on the first morning, it’s fine to stop and call it a win.
= false
> Early counts jump around. Stop at the good moment, and you’ve picked your answer. Run it as long as you planned.
@sure failed plan-first
? A test that comes out “no” can be worth the money.
= true
> It’s the cheapest “no” you’ll get. The expensive one comes a year later.`,
  }),
  skill({
    id: 'biz.worth', title: 'A price that goes by what it’s worth', facts: 'value-price own',
    idea: 'What it cost you to make is the floor: go below it and you lose money. It isn’t the price. The buyer doesn’t care that it took you nine hours. They care what it does for them. So find the top as well: what does the problem cost them now, or what would they pay for the next-best fix? A fair price sits in between, where you’re both glad you did it.',
    hint: 'The floor is your cost. The top is what it’s worth to them.',
    example: `| A café loses about $200 a month | People don’t turn up for tables they booked
| Your reminder tool stops most of that | Worth about $150 a month to them
| It costs you | $6 a month to run
| $9 a month | You’d hardly notice you were paid
| $50 a month | They keep about $100 of the $150
> The $6 told you where not to go. The $150 told you what’s possible.
> At $50, both sides would do it again.`,
    make: {
      number: [
        ['saves', (r) => {
          const h = r.int(3, 12), rate = r.pick([15, 18, 20, 25, 30]), half = r.pick([1, 2])
          const saved = half === 2 ? h * 2 : h
          return { scene: { text: [`A shop owner spends ${half === 2 ? h * 4 : h} hours a month on ${r.pick(['typing in receipts', 'answering the same question by email', 'making the work schedule'])}. Your tool would ${half === 2 ? 'cut that in half' : 'do all of it'}. The owner counts an hour as worth ${usd(rate)}.`] }, ask: 'What’s the tool worth to the owner each month?', num: count(saved * rate, '$'), slips: [...(half === 2 ? [[h * 4 * rate, 'That’s the whole job. Your tool only takes half of it.'] as const] : []), [saved, 'That’s hours. Turn them into dollars.'], [rate, 'That’s one hour.']], why: `${saved} hours saved × ${usd(rate)} = ${usd(saved * rate)}. That’s the top. Ask for less than that, so they come out ahead.` }
        }],
        ['they-keep', (r) => {
          const worth = r.int(6, 30) * 10, price = Math.round(worth * r.pick([0.2, 0.3, 0.4, 0.5]) / 5) * 5, cost = price > 10 ? r.int(1, 2) * 5 : 5, both = r.bool()
          return both
            ? { scene: { rows: [['Worth to the buyer, a month', usd(worth)], ['Your price', usd(price)], ['Costs you to run', usd(cost)]] }, ask: 'How much better off is the buyer each month?', num: count(worth - price, '$'), slips: [[price - cost, 'That’s how much better off you are.'], [worth, 'They have to pay you out of that.'], [worth - cost, 'They pay your price, not your cost.']], why: `${usd(worth)} − ${usd(price)} = ${usd(worth - price)} for them, and ${usd(price)} − ${usd(cost)} = ${usd(price - cost)} for you. Both sides gain, so both will want to go on.` }
            : { scene: { rows: [['Worth to the buyer, a month', usd(worth)], ['Your price', usd(price)], ['Costs you to run', usd(cost)]] }, ask: 'How much better off are you each month?', num: count(price - cost, '$'), slips: [[worth - price, 'That’s how much better off the buyer is.'], [price, 'It costs you something to run.'], [worth - cost, 'That’s what you’d share between you. You only get your price.']], why: `${usd(price)} − ${usd(cost)} = ${usd(price - cost)} for you, and ${usd(worth)} − ${usd(price)} = ${usd(worth - price)} for them. Both sides gain, so both will want to go on.` }
        }],
      ],
      choose: [
        ['fair-range', (r) => {
          const cost = r.int(2, 6) * 10, worth = cost * r.pick([5, 6, 8]), mid = Math.round((cost + worth) / 2 / 10) * 10
          return { scene: { text: [`A job costs you ${usd(cost)} in materials and time. It would save the customer ${usd(worth)}.`] }, ask: 'Which price leaves you both better off?', options: [good(usd(mid)), opt(usd(cost - 10), 'You’d lose money on it.'), opt(usd(worth + 20), 'They’d pay more than it saves them.'), r.bool() ? opt(usd(cost), 'You’d break even, and the customer would get all of it.') : opt(usd(worth + 60), `That’s ${usd(60)} more than it saves them.`)], why: `Anything between ${usd(cost)} and ${usd(worth)} works for both. Where in between is what you talk about.` }
        }],
      ],
    },
    items: `
@all raises own
A student makes websites for local shops.
? Which facts make the same website worth more to a shop?
= The shop gets most of its orders online
= The old site breaks on phones, and loses orders each week
- The student stayed up all night on it ~ The shop never sees the night, only the site.
- The student’s laptop was expensive ~ That’s the student’s cost. It doesn’t bring the shop an order.
> Worth lives on the buyer’s side. Ask about their week, not yours.
@all top own
? Which questions help you find out what it’s worth to a customer?
= “What does it cost you when this goes wrong?”
= “What did you pay the last person who did it?”
- “Would you like it to be cheap?” ~ Nearly everyone would. That’s about the price, not the worth.
- “Do you think I’m worth $20 an hour?” ~ Now you’re both talking about you.
> Look for the cost of the problem, and the price of the next-best fix.
@wrong reason own
You charge $120 for a poster that brings people to a show.
? Which reason would mean the least to the client?
- “The last one filled 40 more seats.” ~ That’s worth to them, in seats.
= “It took me nine hours.”
- “You’ll have it on Thursday, before tickets go on sale.” ~ On time is worth a lot here.
- “You can use it again next year.” ~ It’s worth more if it lasts.
> Nine hours is your business. If you’d done it in two, the seats would still be full.
@wrong slip own
A photographer tells you how they set a price.
? Which step goes wrong?
- “I worked out what a day costs me.” ~ That’s the floor. You need it.
- “I asked what they’d use the photos for.” ~ That’s how to find the worth.
- “I looked at what others charge for the same thing.” ~ It’s what the customer will compare you with.
= “Then I charged my cost plus a few dollars, to be safe.”
> All that good digging, and then the price went by cost anyway.
@choose faster own
You got so good that a logo takes you two hours, not eight. You charge by the hour.
? What happens to your pay for the same logo?
= It drops to a quarter
- It stays as it was ~ It would with a price for the job. By the hour, fewer hours means less pay.
- It goes up, since you’re better ~ The logo may be better, but the bill counts hours.
- It drops by half ~ Eight hours to two is more than that.
> That’s the trouble with selling hours. A price for the job pays you for being good at it.
@order set own
A client asks what you’d charge.
? Put these in order.
+ Find the floor and the top: what it costs you, and what it’s worth to them
+ Check that there’s room between the two
+ Pick a price in that room
+ Say it, and say what they’ll get for it
> If there’s no room, there’s no deal in it, and it’s better to know that early.
@sure low-price own
? A very low price can put a buyer off.
= true
> They may wonder what’s wrong with it. If the job matters to them, “cheapest” can sound like a risk.
@sure greedy value-price
? If your price is well over what it cost you, the customer must be losing out.
= false
> Say it cost you $10, they paid $40, and it saved them $100. They’re $60 ahead.`,
  }),
  skill({
    id: 'biz.customer', title: 'What a customer costs, and brings', facts: 'customer own',
    idea: 'Customers aren’t free. You pay for ads, flyers, samples and your own time. Divide all that by the new customers it brought, and you have what each one cost. Then count what one leaves you over all the times they buy, after your costs. If they leave more than they cost, growing helps. If they leave less, each new customer makes the hole deeper, however busy it looks.',
    hint: 'What did each new one cost? What does one leave you, over all their orders?',
    example: `| Flyers and samples | $90, and 15 new customers
| Each one cost | 90 ÷ 15 = $6
| Each order leaves you | $4, after your costs
| People order about | 3 times
| Each one brings | 3 × $4 = $12
> $12 in for $6 out. Hand out more flyers.
> If people ordered once, it would be $4 in for $6 out. Then more flyers would hurt.`,
    make: {
      number: [
        ['cost-each', (r) => {
          const each = r.int(3, 15), n = r.int(6, 30), all = each * n, ads = Math.round(all * r.pick([0.4, 0.5, 0.6, 0.7])), seen = r.int(5, 20) * 100
          return { scene: { rows: [['Ads', usd(ads)], ['Free samples', usd(all - ads)], ['People who saw it', num(seen)], ['New customers', String(n)]] }, ask: 'What did each new customer cost?', num: count(each, '$'), slips: [[Math.round(ads / n * 100) / 100, 'The samples cost money too.'], [all, 'That’s for all of them together.']], why: `(${usd(ads)} + ${usd(all - ads)}) ÷ ${n} = ${usd(each)}. The ${num(seen)} who only saw it didn’t become customers.` }
        }],
        ['brings', (r) => {
          const price = r.int(8, 25), cost = r.int(3, price - 3), times = r.int(2, 9), won = r.int(2, Math.min(12, times * (price - cost) - 1))
          return { scene: { rows: [['Price of an order', usd(price)], ['Cost of making it', usd(cost)], ['Orders per customer', `about ${times}`], ['Cost of winning one', usd(won)]] }, ask: 'What does a new customer leave you in the end, with everything paid?', num: count(times * (price - cost) - won, '$'), slips: [[times * price - won, `Each order costs ${usd(cost)} to make.`], [times * (price - cost), `It cost ${usd(won)} to win them.`], [price - cost - won, `That’s one order. They come back, about ${times} in all.`]], why: `${times} × (${usd(price)} − ${usd(cost)}) = ${usd(times * (price - cost))}, less ${usd(won)} to win them, is ${usd(times * (price - cost) - won)}.`, look: 'What does one order leave? How many are there? What came first?' }
        }],
        ['pay-back', (r) => {
          const m = r.int(3, 9), n = r.int(3, 10), won = m * n - r.int(0, m - 1)
          return { scene: { text: [`A lawn service spends ${usd(won)} to win a customer. Each month a customer leaves it ${usd(m)}, after costs.`] }, ask: 'After how many months has a new customer paid for themselves?', num: count(n, 'months'), slips: [[n - 1, `After ${n - 1}, they’ve brought ${usd(m * (n - 1))}. That’s not ${usd(won)} yet.`]], why: `${n} × ${usd(m)} = ${usd(n * m)}, which covers ${usd(won)}. If they leave before that, winning them lost money.` }
        }],
      ],
      predict: [
        ['grow', (r) => {
          const each = r.int(3, 9), times = r.int(1, 3), won = each * times + r.pick([-2, -1, 2, 3, 4]), up = won < each * times, n = r.pick([50, 100])
          return { scene: { text: [`Each new customer costs ${usd(won)} to win. They buy ${times === 1 ? 'once' : `${times} times`}, and each order leaves ${usd(each)} after costs. The owner wants to double the ads and win ${n} more, at the same cost each.`] }, ask: 'What does that do to the profit?', options: [up ? good('It goes up') : opt('It goes up', `More sales, yes. But each customer brings ${usd(each * times)} and costs ${usd(won)}.`), up ? opt('It goes down', `Each customer brings ${usd(each * times)} and costs ${usd(won)}.`) : good('It goes down')], then: `${n} more customers ${up ? 'add' : 'lose'} ${usd(n * Math.abs(each * times - won))}.`, why: `Each one is worth ${usd(each * times)} − ${usd(won)} = ${usd(each * times - won)}. Growing multiplies that, whatever it is.` }
        }],
      ],
    },
    items: `
@all count own
? Which of these belong in what it costs to win a customer?
= The ad
= The free first box
= The hour you spend answering each new person’s questions
= Letters to people who never answered
- The flour in their fifth order ~ They’re a customer already. That’s the cost of an order.
> If you’d stop paying it the day you stopped looking for new people, it belongs.
@all fix-it own
Each new customer costs $9 and brings $7.
? Which of these could turn that around?
= Giving people a reason to order again
= Asking happy customers to tell a friend
- Buying twice as many of the same ads ~ Twice as many customers, each one $2 short.
- Counting likes instead of customers ~ It would look better. It wouldn’t be better.
> Win them for less, or be worth coming back to.
@wrong channel own
| | Spent | New customers
| Posters | $60 | 12
| Online ads | $200 | 20
| Market stall | $90 | 18
? Which reading of this is wrong?
- The stall and the posters cost the same for each customer. ~ $90 ÷ 18 and $60 ÷ 12 are both $5.
= Online ads work best, since they brought the most.
- An online customer cost $10. ~ $200 ÷ 20 is $10.
- We’d need to know who comes back. ~ True. A $10 customer who stays may beat a $5 one who doesn’t.
> They brought the most because the most was spent. Each one cost twice as much.
@wrong leak own
A box club wins 30 new members a month and loses 30.
? Which idea does the least about the real trouble?
- Call five who left, and ask why ~ That’s where the answer is.
- Look at which box people quit after ~ It might be one bad box.
= Spend more on ads
- Fix the thing three of them mentioned ~ A leak you can name is one you can fix.
> The bucket has a hole in it. More water won’t fill it.
@choose free-customer own
? Why can an old customer be worth more than a new one, on the same order?
= You’ve already paid to win them
- They pay a higher price ~ Usually it’s the same price.
- They tend to order bigger things ~ Perhaps, but here the order’s the same.
- New ones don’t count until next year ~ An order counts the day it’s paid for.
> The $6 or $60 it took to find them is behind you.`,
  }),
] }
