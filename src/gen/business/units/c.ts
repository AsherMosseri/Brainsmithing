// Running it: money that comes too late, who does what, the few lines of a
// contract that matter, and a meeting that ends with something. The people and
// the deals are made up. What the law says is told for the US, and only as far
// as the pages in data/lessons go.

import { count, good, opt, skill, usd, type Unit } from '../../plain/kit.ts'

export const RUNNING: Unit = { title: 'Running it', skills: [
  skill({
    id: 'biz.cash', title: 'Cash runs out before profit does', facts: 'cash own',
    idea: 'Profit says whether a job was worth doing. Cash is what’s in the account today. They come apart because of timing: you buy the shirts on Monday, and the school pays you in a month. On paper you’re ahead. On Friday you can’t buy lunch. So for any job, ask two things: does it make money, and can I get to the day the money comes? A deposit up front often fixes the second one.',
    hint: 'Write down each date money goes out, and each date it comes in.',
    example: `| In the account | $300
| May 1: buy shirts | −$280
| May 10: pay the printer | −$90
| May 31: the school pays | +$600
> The job earns $230. It’s a good job.
> But on May 10 the account is $70 short, and nobody gets paid with May 31 money.
> A $100 deposit on May 1 would have carried you over.`,
    make: {
      number: [
        ['lowest', (r) => {
          const start = r.int(20, 50) * 10, a = r.int(8, 18) * 10, b = r.int(4, 12) * 10, c = r.int(2, 6) * 10, paid = a + b + c + r.int(8, 30) * 10, low = start - a - b - c
          return { scene: { rows: [['In the account', usd(start)], ['June 2: materials', `−${usd(a)}`], ['June 9: a helper', `−${usd(b)}`], ['June 16: delivery', `−${usd(c)}`], ['June 30: the client pays', `+${usd(paid)}`]] }, ask: 'What’s in the account at its lowest? Put a minus sign if it’s below zero.', num: count(low, '$'), slips: [[start - a - b, 'Delivery goes out too, before the client pays.'], [low + paid, 'That’s after the client pays. Look at the days before.'], ...(low < 0 ? [[-low, 'It’s below zero, so it needs a minus sign.'] as const] : [])], why: `${usd(start)} − ${usd(a)} − ${usd(b)} − ${usd(c)} = ${usd(low)}, from June 16 to June 30. ${low < 0 ? 'The job makes money, and you can’t get to payday without help.' : 'You make it. Now you know how close it is.'}` }
        }],
        ['deposit', (r) => {
          const have = r.int(4, 20) * 10, need = have + r.int(3, 20) * 10, price = need + r.int(6, 20) * 10
          return { scene: { text: [`You’re offered a job that pays ${usd(price)} when it’s done, in a month. The materials cost ${usd(need)}, and you need them today. You have ${usd(have)}.`] }, ask: 'What’s the smallest deposit that lets you start?', num: count(need - have, '$'), slips: [[need, `You have ${usd(have)} of it already.`], [price - need, 'That’s what the job earns. The question is about today.'], [price / 2, price / 2 < need - have ? 'Half is a common deposit. Here, with what you have, it still wouldn’t cover the materials.' : 'Half is a common deposit, and it would do. A smaller one would do as well.']], why: `${usd(need)} − ${usd(have)} = ${usd(need - have)}. Asking for it isn’t rude. You’d be lending them the materials otherwise.` }
        }],
      ],
      predict: [
        ['can-pay', (r) => {
          const have = r.int(10, 40) * 10, sale = r.int(20, 60) * 10, day = r.pick([30, 45, 60]), due = r.pick([15, 20, 25]), bill = have + r.pick([-60, -40, 40, 80]), ok = bill <= have
          return { scene: { rows: [['In the account', usd(have)], ['A sale, made today', `${usd(sale)}, paid in ${day} days`], ['A bill', `${usd(bill)}, due in ${due} days`]] }, ask: 'Nothing else comes in. Can you pay the bill on time?', options: [ok ? good('Yes') : opt('Yes', `The ${usd(sale)} is yours, but it comes ${day - due} days too late.`), ok ? opt('No', `You have ${usd(have)}, and the bill is ${usd(bill)}. You don’t need the sale for it.`) : good('No')], then: ok ? `The bill takes ${usd(bill)} of the ${usd(have)}.` : `On day ${due} you have ${usd(have)}, and you owe ${usd(bill)}.`, why: 'A sale isn’t cash until it’s paid. Compare the two dates, then the amounts.' }
        }],
      ],
    },
    items: `
@all brings-sooner own
? Which of these bring cash in sooner?
= Asking for part of the price up front
= Sending the bill the day the job’s done
= “Payment due in 7 days” on the bill, not 30
- Raising your price ~ You’d get more, on the same day as before.
- Taking on two more jobs like it ~ Now you’re buying materials for three.
> Those three hardly touch the profit. They change the day.
@all trouble cash
A small print shop is growing fast, and it makes a profit on every order.
? Which of these could still leave it with no cash?
= It pays for paper now, and customers pay in 60 days
= One big customer hasn’t paid for two months
- It uses less ink than it planned to ~ That leaves it with more cash.
- Customers pay when they order ~ Then the cash comes first. That’s the best way round.
> Growing makes it worse: more paper to buy today, for money that comes in two months.
@wrong statement cash
? Who has mixed up profit and cash?
- “We made $900 on that job, and we’ll see it in March.” ~ That’s both, kept apart.
= “We sold $5,000 this month, so we can pay the $4,000 rent.”
- “We’re short this week, though the year looks good.” ~ That can be true, and it’s common.
- “The customer has paid the bill, so that’s in the bank.” ~ Paid is cash. Right.
> Sold isn’t paid. Ask how much of the $5,000 has come in.
@choose first-look own
You can take one of two jobs. Both earn $200. One pays in two days, the other in two months.
? What does the slow one cost you?
= The use of your money for two months
- Half of the profit ~ The profit’s the same $200.
- A day more of work ~ The work is the same. The wait is what differs.
- The right to complain if they’re late ~ You have that in both.
> The money you spent on materials is tied up until they pay. You can’t start the next job with it.
@order plan own
You’ve been offered a big order. Can you get to the day it pays?
? Put these in order.
+ List each date money goes out, and each date it comes in
+ Add it up, day by day
+ Find the lowest day
+ If that day’s below zero, ask for a deposit or a later bill
> The lowest day is the one that decides. The last day looks fine on nearly every job.`,
  }),
  skill({
    id: 'biz.agree', title: 'Who does what, in writing', facts: 'partners own',
    idea: 'Friends start things together and leave the hard questions out, since asking feels like not trusting. But everyone remembers a chat in their own way. So write it down while you all like each other:\n- who does what\n- how the money’s split\n- who decides when you can’t agree\n- what happens if someone stops\nOne page is plenty. If you can’t agree on the page, you’ve found that out on a good day.',
    hint: 'Who, what, by when, what share, who decides, and what if someone leaves?',
    example: `| Mina | Makes the soap, two evenings a week
| Mateo | Sells it, and answers messages
| Money | Costs come off first. Then half each.
| Can’t agree? | Mina decides on the soap, Mateo on selling
| If one of us stops | The other keeps the name, and pays for the soap that’s left
> Five lines, and none of them is about not trusting each other.
> The last line is much easier to write before anyone wants to go.`,
    make: {
      number: [
        ['by-hours', (r) => {
          const rate = r.int(6, 15), a = r.int(4, 12), b = r.int(5, 14), costs = r.int(2, 9) * 10, first = a === b ? a + 1 : a, total = (first + b) * rate + costs
          return { scene: { text: [`Two friends agreed: costs come off first, and the rest is split by hours worked. They took in ${usd(total)} and spent ${usd(costs)}. Jun worked ${first} hours, and Ada ${b}.`] }, ask: 'How much does Jun get?', num: count(first * rate, '$'), slips: [[b * rate, 'That’s Ada’s part.'], [(total - costs) / 2, 'That’s half each. They agreed to go by hours.'], [Math.round(total * first / (first + b) * 100) / 100, `The ${usd(costs)} comes off first.`]], why: `${usd(total)} − ${usd(costs)} = ${usd(total - costs)}, over ${first + b} hours, is ${usd(rate)} an hour. ${first} × ${usd(rate)} = ${usd(first * rate)}.` }
        }],
        ['keep-in', (r) => {
          const n = r.int(2, 4), each = r.int(3, 15) * 10, keep = r.pick([10, 20, 25, 50]), pot = each * n * 100 / (100 - keep)
          const ok = Number.isInteger(pot), p = ok ? pot : each * n * 2, k = ok ? keep : 50
          return { scene: { text: [`${n === 2 ? 'Two' : n === 3 ? 'Three' : 'Four'} partners wrote down: “${k}% of the profit stays in the business. We split the rest evenly.” The profit is ${usd(p)}.`] }, ask: 'How much does each partner take home?', num: count(each, '$'), slips: [[Math.round(p / n * 100) / 100, `${k}% stays in first.`], [p * (100 - k) / 100, 'That’s for all of them together.']], why: `${100 - k}% of ${usd(p)} is ${usd(p * (100 - k) / 100)}. Split ${n} ways, that’s ${usd(each)}.` }
        }],
      ],
    },
    items: `
@all belongs partners
Three friends are starting a car wash.
? Which of these belong on their page?
= What each one puts in
= How the money’s split
= What happens if one of them quits
= Who decides when they can’t agree
- Why it’s going to be a success ~ That’s for the poster. It settles nothing between them.
> Each line answers something they’d argue about later. Settle it on a day when nobody’s mad.
@all clear own
? Which of these are clear enough to save an argument?
= “Lena posts the photos by Friday noon.”
- “Big costs need a yes from both of us.” ~ How big is big? Put a number on it, and it’s a good line.
- “We’ll all pitch in with the photos.” ~ Then each one thinks it’s somebody else’s turn.
- “We’ll be fair about costs.” ~ Everyone agrees with that. They just mean different things by it.
> A clear line has a name, a thing, and a day or a number.
@wrong gap own
| Omar | Builds the website
| Tess | Finds customers
| Split | Costs come off first, then 50% each
| Decide | Together
? Which line sounds settled, and settles nothing?
- Omar ~ A name and a job. You’d know whom to ask about the site.
- Tess ~ It says whose job it is. If no customers come, you know where to start.
- Split ~ It’s plain, and it leaves nothing to guess. Fair or not is theirs to say.
= Decide
> There are two of them. The first time they disagree, “together” has no answer. Say who has the final word on what.
@wrong when own
? Who’s picking the worst time to settle the split?
- Two friends, before they’ve sold a thing ~ Best time there is. Nobody knows yet who’ll do more.
- Two friends, when a third asks to join ~ Good. It’s changing anyway.
- Two friends, each New Year, over pizza ~ A date you picked in advance isn’t a fight.
= Two friends, the day after the first big check
> Now each one has a number in mind, and a story about who earned it.
@choose bring-up own
You’d like to write things down with a friend, and don’t want it to sound like you don’t trust them.
? Which way of saying it works best?
= “Let’s write it down, so we don’t have to remember.”
- “I’ve been burned before, so sign here.” ~ Now they’re paying for what somebody else did.
- “My parents say we need a contract.” ~ It makes it sound like a thing neither of you wants.
- “Just so you can’t change your mind later.” ~ That says you expect them to.
> It’s true, too. Memory’s the problem, not the friend.
@choose slipping own
Your partner agreed to post twice a week. It’s been three weeks with no posts.
? What’s the best first message?
= “We wrote down two posts a week. What’s getting in the way?”
- “I guess I’ll do everything myself, then.” ~ It’s not what you want, and it doesn’t ask for a thing.
- “No worries at all about the posts!” ~ You do have worries, and now they don’t know.
- “You’re out. We had a deal, and you broke it three weeks in a row.” ~ Three weeks isn’t the end. You don’t know what happened yet.
> The page does the hard part for you. You point at it together, and the question is a real one.
@order write partners
Four friends want to sell a zine.
? Put these in order.
+ Each one says what they want out of it
+ Talk through where those don’t match
+ Write down what you agreed
+ Everyone reads it, signs it, and keeps a copy
+ Look at it again in three months
> If one wants a hobby and one wants a business, better to find out before the page than after.
@sure even own
? When two people start something together, half each is the only fair split.
= false
> It’s one fair split. If one puts in the money, or three times the hours, another may be fairer. What matters is that both said yes to it.`,
  }),
  skill({
    id: 'biz.contract', title: 'The few lines that matter', facts: 'contract signed minors work-owner terms in-writing outside own',
    idea: 'A contract is a promise the law can hold you to. Before you sign, find six things:\n- What exactly will be done, and by when?\n- How much, and when is it paid?\n- Who owns the work?\n- How do changes happen?\n- How does it end?\nIf one’s missing, ask. If someone promised you something out loud, ask for it to go in. And if you’re under 18, have a parent read it with you.',
    hint: 'What, when, how much, who owns it, how it changes, and how it ends.',
    example: `| 1. Work | One logo
| 2. Date | March 14
| 3. Pay | $200: $100 now, $100 within 14 days of the finished logo
| 4. Ownership | Goes to the client once the last $100 is paid
| 5. Changes | Two rounds. After that, $20 each.
| 6. Ending | Either side may stop, and work done so far is paid for
> Line 5 often saves the most arguments.
> In line 4, you keep the logo until you’re paid in full, and then it’s theirs.`,
    make: {
      number: [
        ['end-early', (r) => {
          const month = r.int(3, 12) * 5, term = r.pick([12, 24, 36]), used = r.int(2, term - 4), fee = r.int(4, 20) * 10
          return { scene: { rows: [['Price', `${usd(month)} a month`], ['Length', `${term} months`], ['Ending early', `You pay ${usd(fee)}, and nothing more`]] }, ask: `You stop after ${used} months. How much have you paid in all?`, num: count(month * used + fee, '$'), slips: [[month * used, 'There’s a line about ending early.'], [month * term, 'That’s if you stayed to the end.'], [month * term + fee, `You only stayed ${used} months.`]], why: `${used} × ${usd(month)} = ${usd(month * used)}, plus ${usd(fee)} to leave, is ${usd(month * used + fee)}. Look for the way out before you go in.` }
        }],
        ['notice', (r) => {
          const n = r.int(5, 25), [mon, days] = r.pick([['May', 31], ['June', 30], ['August', 31], ['September', 30]] as const)
          return { scene: { text: [`“This agreement renews for a year on ${mon} ${days}, unless you tell us at least ${n} days before.”`] }, ask: `What’s the latest day in ${mon} you can tell them? Type the number of the day.`, num: count(days - n), slips: [[days, 'By then it has renewed.'], [n, `That’s how many days before. Count back from ${mon} ${days}.`]], why: `${days} − ${n} = ${days - n}. Put it in your calendar the day you sign, with a week to spare.` }
        }],
      ],
    },
    items: `
@all find-six terms
| Work | One website
| Pay | $400
| Signed | Both
? What’s missing that you’d ask for before signing?
= When the $400 is paid
= What counts as finished
= What happens if they want changes
= Who owns the site at the end
- How many computers you own ~ It’s no concern of theirs, and it won’t settle an argument.
> “One website” could mean three pages or thirty.
@all out-loud in-writing
On the phone, the seller said, “You can cancel any time.” The contract says three years.
? Which of these are good moves?
= Ask them to put “cancel any time” in the contract
= Say you’ll sign when it matches the call
- Sign, and remember what they said ~ The paper’s what you signed. It’ll be your memory against it.
- Sign quickly, before the offer ends ~ Hurry is a reason to slow down.
> If they mean it, it takes one line. If they won’t write it, that’s your answer.
@wrong vague own
? Which line will cost a freelance designer the most sleep?
- “Two rounds of changes are included.” ~ A number. After two, you talk about money.
- “Payment is due 14 days after delivery.” ~ A day you can point to.
= “The designer will make changes until the client is happy.”
- “Either side can end this in writing.” ~ There’s a way out for both.
> There’s no end to it. The client may mean well, and still not be happy in June.
@wrong claims contract signed
? Which of these is wrong?
- A deal made out loud can count as a contract. ~ It often does. It’s harder to show what was said.
= If you didn’t read it, it doesn’t count.
- Some kinds of deals have to be in writing. ~ Yes, such as selling land.
- You can ask for a line to be changed. ~ You can always ask. They can say no, and so can you.
> As a rule, signing says you agree to what’s there, read or not. So read all of it, and the six lines twice.
@choose logo work-owner
A freelancer draws a logo for a bakery. Nobody writes anything down about who owns it.
? In the US, who usually holds the copyright?
= The freelancer
- The bakery, since it paid ~ Paying for the work doesn’t move the copyright. A signed paper does.
- Both, half each ~ They’d have to have made it together.
- Nobody, until it’s registered ~ It starts when the logo is made.
> That surprises both sides. One signed line saying who gets it, and when, saves the trouble.
@sure minor-undo minors
? In most US states, someone under 18 can often back out of a contract they signed.
= true
> That’s why a client may want a parent to sign too. It isn’t about whether they trust you.
@sure long own
? The longer a contract is, the better it protects you.
= false
> Six clear lines beat twelve pages you didn’t read. And long ones are good places to put a line you’d mind.
@order before-sign outside
Someone sends you a contract for a job.
? Put these in order.
+ Read all of it, and mark what you don’t understand
+ Ask about what you marked
+ Get the changes you agreed on put into the text
+ Read it again, sign it, and keep a copy
> If you agreed on it in an email and it isn’t in the contract, it may not count.
@order pay-line terms
A contract says: half up front, half within 14 days of the finished work, and the client owns it once all is paid.
? Put what happens in order.
+ The client pays the first half
+ You finish the work and hand it over
+ The client pays the second half
+ The work belongs to the client
> Money, work, money, owner. Each side always has a reason to do the next step.`,
  }),
  skill({
    id: 'biz.meeting', title: 'A meeting that ends with something', facts: 'meeting brainstorm own',
    idea: 'A meeting costs everyone’s time at once, so it needs a reason to exist. Say up front what will be different when it’s over: “By four, we’ve picked the date.” If you can’t finish that sentence, send a message instead. When you need ideas, have each person write some down alone first, then share. And don’t get up until you’ve said out loud who’s doing what, and by when.',
    hint: 'What will be decided, who does what next, and by when?',
    example: `| Plan A | “Let’s meet about the fair.”
| Plan B | “Tuesday, 20 minutes. We pick a table design and who builds it.”
| Ended with | “Wei builds it by Saturday. Rosa buys paint tomorrow.”
> Plan A could go on until dinner.
> In plan B, everyone knows when it’s done, and so does the person who can’t come.`,
    make: {
      number: [
        ['people-hours', (r) => {
          const n = r.int(5, 12), m = r.pick([15, 30, 45, 60, 90]), k = n * m / 60
          return { scene: { text: [`${n} people meet for ${m} minutes to hear news that would fit in a text.`] }, ask: 'How many hours of people’s time did that take, all together?', num: { value: k, unit: 'hours', places: String(k).split('.')[1]?.length ?? 0 }, slips: [[m / 60, `That’s one person’s time. There were ${n}.`], [n * m, 'That’s in minutes. Divide by 60.']], why: `${n} × ${m} = ${n * m} minutes, or ${k} hours. A text would have taken each of them ten seconds.` }
        }],
        ['time-left', (r) => {
          const all = r.pick([40, 45, 60]), a = r.int(1, 2) * 5, b = r.int(1, 3) * 5, end = 5, left = all - a - b - end
          return { scene: { rows: [['Meeting', `${all} minutes`], ['News', `${a} minutes`], ['Budget', `${b} minutes`], ['Pick the route', '?'], ['Who does what', `${end} minutes, at the end`]] }, ask: 'How many minutes are there for picking the route?', num: count(left, 'minutes'), slips: [[left + end, 'You’d have none left to say who does what.'], [all - a - b + end, 'The end comes out of the time too.']], why: `${all} − ${a} − ${b} − ${end} = ${left}. If ${left} minutes won’t do, move the news to a message.` }
        }],
      ],
    },
    items: `
@all needs-meeting meeting
? Which of these are worth a meeting?
- Finding a date that suits six people ~ A poll does that in a minute, and nobody has to be there.
= A plan went wrong, and nobody’s sure why
- Telling people the new door code ~ One message. They’ll want to look it up anyway.
- Showing a chart that changes nothing ~ Send the chart.
> Meet when people have to answer each other. Send a message when they have to know.
@all ending meeting
? Which endings leave no doubt about what happens next?
= “Ben calls the hall tomorrow, and texts us what they said.”
- “The poster will go to print soon.” ~ Who takes it, and when’s soon?
- “So, somebody needs to call the hall.” ~ Nobody’s name is Somebody.
- “Great talk. Let’s keep thinking about it.” ~ In a week you’ll have the same talk.
- “We’re all going to work on the poster.” ~ That’s often how nobody does.
> A name, a thing, and a day.
@wrong opening own
? Which first sentence sets up the worst meeting?
- “We have 20 minutes to choose a name.” ~ Everyone knows when they’re done.
- “I need a yes or no on the van by five.” ~ Clear, and quick.
- “I’m stuck on two things. Here’s the first.” ~ Good. They know how they can help.
= “I thought we’d all just check in.”
> With no end in sight, whoever likes talking most decides when it’s over.
@wrong agenda meeting
| 4:00 | Pick a T-shirt color
| 4:05 | What it costs to enter the contest
| 4:10 | Decide if we enter the contest
| 4:25 | Who does what
? The contest entry closes tonight. Which line would you move to the end, or drop?
= Pick a T-shirt color
- What it costs to enter the contest ~ They need that to decide.
- Decide if we enter the contest ~ It has to be settled tonight. If anything, move it up.
- Who does what ~ Without it, nobody sends the entry.
> Everyone has a view on colors. It’ll run over, and the contest will get what’s left.
@choose quiet own
Two people do nearly all the talking. You run the meeting.
? What’s the best way to hear from the rest?
= Give everyone two minutes to write, then go around
- Say, “You two, let someone else talk” ~ It’s true, and it stings. They may go silent, and so may everyone else.
- Ask, “Any other thoughts?” ~ The same two will have some.
- Call on the shyest person by surprise ~ They’d have an answer, given a minute. This gives them none.
> Writing first gives the slow thinkers time. Going around means nobody has to fight to get in.
@predict ideas brainstorm
Four people need ideas for a fundraiser. Plan A: sit together and call them out for ten minutes. Plan B: each writes alone for ten minutes, then they put the lists together.
? Which plan usually gives more different ideas?
= Plan B
- Plan A ~ It feels livelier. But one person talks at a time, and the others wait and forget.
- About the same ~ You’d think so. In most studies, the ones who worked alone came up with more.
< Plan B, in most studies. In one early study it was nearly twice as many.
> While one talks, three can’t. Write first, then get together to build on what’s there.
@order run meeting
You’re running a meeting for the first time.
? Put these in order.
+ Work out what has to be decided
+ Tell people the plan, before the day
+ Start by saying what you’ll have at the end
+ Talk, and decide
+ Say who does what, and by when
> The plan goes out early, so people can think before they walk in.
@sure late own
? If two of ten people are late, waiting for them costs nobody anything.
= false
> It costs eight people their time. Start with something the late ones can catch up on.`,
  }),
] }
