// Making a deal: what each side needs under what it asks for, what you'll do if
// there's no deal, and trades where each gives what's cheap for them. All of it
// is made up; the ideas have their sources.

import { count, good, opt, skill, usd, type Unit } from '../../plain/kit.ts'

export const DEALS: Unit = { title: 'Making a deal', skills: [
  skill({
    id: 'biz.needs', title: 'What they ask for, and what they need', facts: 'interests own',
    idea: 'What someone asks for is one way to get what they need, and hardly ever the only one. “I want Saturday off” might be about a wedding, or sleep, or a bus that doesn’t run. If two of you want the same Saturday, you’re stuck. If one of you needs the morning and the other the evening, you’re done. So ask “What would that do for you?” And say what’s under your own ask, too.',
    hint: 'Ask what it would do for them. There may be a second way to get it.',
    example: `| Hana says | “I need the big table.”
| Leo says | “I need the big table.”
| Hana needs | Room to cut out a banner
| Leo needs | A plug for the laptop
> One table, and two people who can’t both have it.
> A floor to cut on and a table by the plug: nobody gave up a thing.`,
    items: `
@all under own
A client says, “I need the video by Friday.”
? Which of these could be what’s under that?
= They’re showing it to their boss on Monday
= Someone was late last time, and they’re nervous
- They want it by Friday ~ That’s the ask again. Look for the reason.
- They need it by the end of the week ~ That’s Friday in other words.
> If it’s Monday, Saturday would do. If it’s nerves, a rough cut on Wednesday would help more than speed.
@all ask-why interests
? Which questions get at the need, without a fight?
= “What would having it on Friday make possible?”
= “If we couldn’t do that, what would come closest?”
- “Why on earth do you need that?” ~ It’s a fair question with a slap in it. They’ll defend the ask.
- “Is that your final offer?” ~ It’s about the ask, and it nails them to it.
> People tell you what they need when it doesn’t sound like a trap.
@wrong position own
Two bands share one practice room.
? Which line is only an ask, with no need in it?
- “Our drummer has to be home by six.” ~ That’s a need. You could plan around it.
- “We play too loud for the late slot, with the neighbors.” ~ A need, and a useful one.
= “We want Tuesdays, and that’s that.”
- “We have a show in two weeks, so it’s only till then.” ~ A need with an end to it.
> What’s Tuesday for? Until you know, there’s nothing to work with but yes or no.
@wrong hide own
You’re asking your boss for a different shift.
? Which way of asking gives your boss the least to work with?
= “I can’t do Thursdays anymore.”
- “My class moved to Thursday nights. Could I swap to Wednesday?” ~ The reason, and a way out.
- “I need to be gone by five on Thursdays. How can we do that?” ~ There may be three ways.
- “Thursday nights are out for me until May.” ~ It says how long, and which part of the day.
> It’s true. But your boss can’t help with a problem that hasn’t been said.
@choose orange interests
Two cooks want the last lemon. They cut it in half. One squeezes the juice and throws out the peel. The other grates the peel and throws out the juice.
? What would have got both of them more?
= Asking what each one wanted it for
- Tossing a coin for the whole lemon ~ It’s fair, and one of them gets nothing.
- Finding out who asked for it first ~ Then one gets it all, and half of it is thrown out.
- Cutting it more exactly ~ Two very even halves, and the same waste.
> All the juice for one, all the peel for the other. “Half each” hid that from them.
@choose their-need own
The library won’t let your club stay past six. You ask why, and hear that someone has to lock up, and goes home at six.
? Which offer fits what they need?
= “Can one of us learn how to lock up?”
- “We’ll be very quiet.” ~ Noise wasn’t the problem.
- “Other libraries let clubs stay later.” ~ It may be so. Somebody still has to lock this one.
- “It’s only fifteen more minutes.” ~ Those are fifteen of someone’s evening.
> You can only solve the problem they really have. That took one question to find.
@order untangle interests
You and a friend both want to run the booth on Saturday.
? Put these in order.
+ Each of you says what you want
+ Each of you says what that would do for you
+ Think of a few ways to get both
+ Pick the one you’d both say yes to
> Think of a few before you pick. The first idea is often “half each”.
@order meet own
? Put this talk in order.
+ “We can’t pay $300 for the mural.”
+ “OK. Is it the $300, or paying it right now?”
+ “Right now. We’re closed for repairs till April.”
+ “What if half waits until you’re open?”
+ “That we can do.”
> It sounded like the price. It was the date.
@sure same-want own
? When two people want opposite things, one of them has to lose.
= false
> Sometimes, yes. But what they ask for can clash while what they need doesn’t, and you can’t tell until you’ve asked.
@sure tell-yours interests
? Telling the other side why you want something always makes you weaker.
= false
> It often helps you. They can’t offer you another way if they don’t know what it’s for. Keep the lowest price you’d take to yourself, though.
@all their-side own
Your cousin won’t lend you the camera. “You’ll lose it.” You ask, and hear that the last one they lent got lost, and they had to pay for it.
? Which offers fit what’s under that?
= “I’ll use it here, and it never leaves the house.”
= “Hold on to my game system till it’s back.”
= “If I lose it, I pay for it. I’ll write that down.”
- “It’s only for one afternoon.” ~ It can get lost in one afternoon.
> The no was about being left with the bill. Each of these takes that away.
@predict guess-need own
A neighbor asks you to stop practicing the trumpet at eight. You ask what’s going on at eight, and it’s when the baby goes to sleep. You offer to play from six to seven.
? What most likely happens?
= They agree
- They ask you to stop for good ~ It wasn’t about the trumpet. It was about eight o’clock.
- They say that eight’s fine after all ~ The baby still goes to bed at eight.
< They agree, and you get a full hour.
> “Stop at eight” sounded like a fight about noise. It was a bedtime.`,
  }),
  skill({
    id: 'biz.walk-away', title: 'Your next-best option', facts: 'batna own',
    idea: 'Before you talk about a deal, know what you’ll do if there isn’t one. That’s your next-best option, and it tells you where to stop. If another shop would buy your bike for $80, anything under $80 is worse than walking away, however friendly the talk. It gives you nerve as well, since you don’t need this one. So the best preparation often isn’t a clever line. It’s going out and finding a better second option.',
    hint: 'What will you do if there’s no deal? Take nothing worse than that.',
    example: `| You’re selling | A used amp
| Next-best option | A shop will give you $90
| Their next-best option | The same amp costs $140 elsewhere
| So a deal could land | Anywhere from $90 to $140
> At $85 you’d say no thanks and go to the shop.
> At $150 they would. In between, you’re both better off with a deal.`,
    make: {
      number: [
        ['room', (r) => {
          const lo = r.int(6, 30) * 10, k = r.int(2, 12), gap = k * 5, mine = r.int(1, k - 1) * 5, item = r.pick(['bike', 'keyboard', 'desk', 'kayak'])
          return { scene: { text: [`A shop will give you ${usd(lo)} for your ${item}. Kai wants to buy it, and could get one just like it elsewhere for ${usd(lo + gap)}. You settle on ${usd(lo + mine)}.`] }, ask: 'How much better off are you than with the shop?', num: count(mine, '$'), slips: [[lo + mine, 'That’s the price. You’d have had the shop’s money anyway.'], [gap - mine, 'That’s what Kai saves.'], [gap, 'That’s all there is to share between you and Kai.']], why: `${usd(lo + mine)} − ${usd(lo)} = ${usd(mine)}. And Kai saves ${usd(gap - mine)}, so you’re both glad.` }
        }],
        ['least', (r) => {
          const other = r.int(12, 25), h = r.int(3, 8), bus = r.int(3, 9)
          return { scene: { text: [`A neighbor offers you ${h} hours of yard work on Saturday at ${usd(other)} an hour. A shop wants you for the same hours, for a fixed sum. You haven’t said yes to either. Getting to the shop costs you ${usd(bus)}.`] }, ask: 'You like both jobs the same. What sum from the shop would leave you just as well off?', num: count(other * h + bus, '$'), slips: [[other * h, `You’d be ${usd(bus)} behind. The trip costs you something.`], [other * h - bus, 'The trip makes the shop job worth less to you, so the sum has to be higher.']], why: `${h} × ${usd(other)} = ${usd(other * h)} at the neighbor’s, plus ${usd(bus)} for the trip. Anything over ${usd(other * h + bus)} is worth a talk.` }
        }],
      ],
      predict: [
        ['deal', (r) => {
          const lo = r.int(8, 30) * 10, hi = lo + r.pick([-40, -30, -20, 20, 30, 40, 50]), ok = hi > lo
          return { scene: { rows: [['The seller won’t go under', usd(lo)], ['The buyer won’t go over', usd(hi)]] }, ask: 'They only talk about the price. Can they make a deal?', options: [ok ? good('Yes') : opt('Yes', `The buyer stops at ${usd(hi)}, and the seller needs ${usd(lo)}. No price suits both.`), ok ? opt('No', `Any price from ${usd(lo)} to ${usd(hi)} suits both.`) : good('No')], then: ok ? `There’s ${usd(hi - lo)} of room between them.` : `They’re ${usd(lo - hi)} apart, and each does better elsewhere.`, why: ok ? 'They may still miss it, if neither one asks enough questions.' : 'No deal can be the right result. Shake hands, or find something else to trade than price.' }
        }],
      ],
    },
    items: `
@all better-option own
You want a better deal on a phone plan next month.
? Which of these make you stronger before you call?
= Getting a real offer from another company
= Finding out what it costs to leave your plan
- Practicing an angry voice ~ They hear those all day. It gives you nowhere to go.
- Deciding you can’t live without this company ~ Then you’ll take whatever they say.
> You’re only as strong as what you’d do after “no”.
@all know-it batna
? Which of these are a next-best option?
= “If they say no, I’ll sell it to the shop for $60.”
= “If they say no, I’ll keep it and use it.”
- “If they say no, I’ll be upset.” ~ You may be. It isn’t something you can do instead.
- “If they say no, I’ll ask again, louder.” ~ That’s the same talk, still going on.
> It’s a thing you can do without them. Keeping it counts, if you’d be happy to.
@wrong bluff own
You’ve got no other offer. The buyer asks if you have one.
? Which answer could cost you the deal and your name?
- “I’m still looking around.” ~ It’s true, if you are. So do.
- “I’d keep it before I’d take $50.” ~ If that’s so, it’s a real option, and it’s fair to say it.
= “Yes, somebody offered me $200.”
- “Not yet. What would you pay?” ~ Honest, and it’s their turn.
> “Then take it,” they say. Now you’ve lost the sale, or you’re caught.
@wrong under own
A band could play a party for $150, or a street fair that pays $200. They can’t do both, and like both the same.
? Which thought will lose them money?
- “The party has to beat $200.” ~ That’s the line, and it comes from the fair.
- “We could ask the party for $250.” ~ They can ask. The worst answer is no.
- “If the party stays at $150, we’ll thank them and do the fair.” ~ That’s walking away, done nicely.
= “They’ve been so friendly, let’s just take the $150.”
> Friendly is worth something. It cost them $50, and they never counted it.
@choose reveal batna
Your only other option is a poor one. The buyer hasn’t asked about it.
? What’s wise?
= Say nothing, and work on finding a better one
- Tell them, so that they feel for you and pay more ~ They may. They may also offer you a bit more than “poor”.
- Take their first offer, fast ~ It could be a fine one. You don’t know what they’d have gone to.
- Tell them you’ve got a great one ~ It’s not so, and they can ask about it.
> Keeping quiet isn’t lying. If they ask, you don’t have to answer, and you can’t make one up.
@order ready batna
You’re about to sell your old drum set.
? Put these in order.
+ List what you could do if there’s no deal
+ Pick the best of those
+ Work out the least you’d take here to beat it
+ Then go and talk
+ Say yes only to something better than that
> The number’s decided in a quiet room, not in the middle of the talk.
@sure any-deal batna
? A deal is better than no deal.
= false
> Only if it beats what you’d do without it. Walking away from a bad one is a good result.`,
  }),
  skill({
    id: 'biz.trade', title: 'Trade what’s cheap for you', facts: 'logroll own',
    idea: 'If you only talk about price, each dollar you win is one they lose. So put more on the table: when, how long, who carries it, what’s included. Two people rarely care about these in the same way. A shop with an empty Tuesday can give you Tuesday for nearly nothing, and it may be all you wanted. Give what’s cheap for you and worth a lot to them, and ask for the same back.',
    hint: 'What costs you little and helps them a lot? Offer that, for something back.',
    example: `| You want | $20 more for the job
| They want | It done by Friday
| Friday costs you | One evening. You had nothing on.
| $20 costs them | Not much, next to a late opening
> “I can have it by Friday, for $20 more.”
> Haggle over $20 alone, and one of you loses it. Put Friday beside it, and you both win.`,
    make: {
      number: [
        ['both-gain', (r) => {
          const a = r.int(1, 4) * 5, b = a + r.int(2, 8) * 5, pay = a + r.int(1, (b - a) / 5 - 1) * 5
          return { scene: { text: [`Delivering on Sunday would cost you ${usd(a)}. To the customer it’s worth ${usd(b)}. They pay you ${usd(pay)} extra for it.`] }, ask: 'Add your gain and the customer’s. How much did this one trade make?', num: count(b - a, '$'), slips: [[pay - a, 'That’s your gain. Add theirs.'], [b - pay, 'That’s the customer’s gain. Add yours.'], [b + a, 'What it costs you comes off. It doesn’t add on.']], why: `You gain ${usd(pay)} − ${usd(a)} = ${usd(pay - a)}, they gain ${usd(b)} − ${usd(pay)} = ${usd(b - pay)}. That’s ${usd(b - a)}, whatever price you settle on.` }
        }],
        ['points', (r) => {
          const hi1 = r.int(6, 9) * 10, lo1 = 100 - hi1, hi2 = r.int(6, 9) * 10, lo2 = 100 - hi2
          return { scene: { text: ['Two partners each share out 100 points by how much they care.'], rows: [['', 'Name on the sign', 'Choosing the hours'], ['Yuki', `${hi1}`, `${lo1}`], ['Femi', `${lo2}`, `${hi2}`]] }, ask: 'Each gets the thing they care about more. How many points is that, added together?', num: count(hi1 + hi2, 'points'), slips: [[100, 'That’s what you get if they split each thing down the middle.'], [lo1 + lo2, 'That’s if each gets the thing they care about less.'], [hi1, 'That’s Yuki’s. Add Femi’s.'], [hi2, 'That’s Femi’s. Add Yuki’s.']], why: `Yuki takes the sign (${hi1}) and Femi the hours (${hi2}): ${hi1 + hi2}. Half of each for both would come to 100.` }
        }],
      ],
      choose: [
        ['give-which', (r) => {
          const names = r.shuffle(['Lending your tent', 'Setting up early', 'Coming back on Sunday', 'Painting the back as well']), at = r.int(4, 6) * 10
          const nums = [[r.int(1, 4), r.int(35, 45)], [r.int(8, 12), r.int(14, 18)], [at, at - r.int(5, 15)], [r.int(20, 30), r.int(4, 9)]], list = names.map((t, i) => ({ t, you: nums[i][0], them: nums[i][1], best: i === 0 }))
          return { scene: { rows: [['You could offer', 'Costs you', 'Worth to them'], ...r.shuffle(list).map((x) => [x.t, usd(x.you), usd(x.them)])] }, ask: 'What makes the best thing to trade?', options: list.map((x) => (x.best ? good(x.t) : opt(x.t, x.them > x.you ? `It’s worth only ${usd(x.them - x.you)} more to them than it costs you.` : `It costs you ${usd(x.you)}, and it’s worth ${usd(x.them)} to them.`))), why: 'Look for the biggest gap between what it does for them and what it costs you. That gap is what you can share.' }
        }],
      ],
    },
    items: `
@all cheap-dear own
A new print shop talks to a school about a big order. The machines stand idle in the mornings.
? What could the shop offer that costs it little?
= A lower price for work done in the mornings
= Letting the art class watch it being printed
- Doing it tonight, with extra staff ~ That could be worth a lot to the school. It isn’t cheap for the shop.
- Paper that costs twice as much ~ It comes straight out of the shop’s pocket.
> The machines are there in the morning, busy or not. That’s what cheap for you looks like.
@all more-things own
You and a client are stuck: $400 or $500.
? What could you put on the table besides the price?
= When it’s due
= How many rounds of changes there are
= Half paid up front
= Whether you may show it to other clients
- $450 ~ That’s still only the price. It may work, and it’s all you’ll have found.
> “$400, if it’s paid today and has one round of changes.” Now each side has something to like.
@wrong for-free own
? Who gave something away and got nothing for it?
- “I can do Friday, if you send the photos today.” ~ A trade, said in one line.
- “We’ll drop the price if you order for both schools.” ~ They got a bigger order for it.
= “You’re right, $20 less. And I’ll throw in delivery.”
- “I’ll take less now, if I may put you on my page.” ~ A name on the page can bring more work.
> “If” is the word that does it. “If you…, then I…” Nothing goes over the table alone.
@wrong same-care own
Two friends are planning a shared table at a market.
? Which fact helps them least in finding a trade?
- Gil wakes up at five anyway. ~ Then the early set-up is cheap for Gil.
- Asha hates talking to customers. ~ Then not having to is worth a lot to Asha.
= They both want half the money.
- Gil’s aunt has a van. ~ The ride’s cheap for Gil and worth a lot to Asha.
> Where you want the same thing equally, you can only split it. Trades come from where you differ.
@choose one-by-one logroll
You have to settle the price, the date and the photos with a client.
? What’s the best way to go about it?
= Talk about them together, and offer packages
- Settle the price first, for good ~ Then you’ve nothing to trade for the date.
- Start with whatever you’ll fight about most ~ You may never get to the easy ones that could pay for it.
- Let the client choose one, and you two ~ That sounds fair. It isn’t linked to who cares about what.
> “This price with that date, or this one with that.” Nothing’s fixed until it all is.
@choose bet-on-it logroll
Your client thinks the new page will bring 10 orders a week. You think 30. You can’t agree on a price.
? Which offer uses that?
= “Less now, and $100 more if it passes 20.”
- “Let’s say 20, and price it by that.” ~ Neither of you believes in 20.
- “Trust me, it’ll be 30.” ~ They don’t know that, and neither do you.
- “Then find someone who thinks 10.” ~ You’d lose a deal you could both have liked.
> By their guess they’ll pay less, and by yours you’ll earn more. Both of you like it, and in a month you’ll know.
@order find-trade logroll
You and a client are working out a deal.
? Put these in order.
+ Before you meet, list what you care about, and how much
+ Ask what matters most to them
+ Look for something cheap for you that they rated high
+ Offer it, with an “if”
> You can’t see the trade until you have both lists.
@sure half-way own
? Meeting in the middle on each point gives both sides the most.
= false
> It’s quick, and it’s fair. But if you care about the date and they care about the price, you’d both rather have all of one.`,
  }),
] }
