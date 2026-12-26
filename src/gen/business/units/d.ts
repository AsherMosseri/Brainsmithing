// Asking for a yes: a pitch, an email to someone who doesn't know you, what to
// do when no one answers, and what a "no" is about. People, shops and emails are
// made up. The rules on selling by email are the US ones, from the FTC.

import { count, skill, type Unit } from '../../plain/kit.ts'

export const ASKING: Unit = { title: 'Asking for a yes', skills: [
  skill({
    id: 'biz.pitch', title: 'A pitch in five parts', facts: 'pitch own',
    idea: 'A pitch answers five questions, about in the order a listener has them. What’s the problem? Who has it? What’s your answer? Why you? And what do you want from me? The last one gets forgotten the most. People nod, say “nice”, and nothing happens, since nobody asked them for anything. Make it one ask, small enough to say yes to on the spot. And start with the problem, since that’s the part they know from their own life.',
    hint: 'Problem, who has it, your answer, why you, and one ask.',
    example: `| Problem | “Every Friday the food shelf throws out bread.”
| Who | “Forty volunteers find out too late to come and get it.”
| Answer | “We send one text at noon: what’s left, and until when.”
| Why us | “We both volunteer there, and we tried it for three weeks.”
| Ask | “Could we try it at your place next Friday?”
> It takes about twenty seconds to say.
> The ask has a day in it, and one try is easy to say yes to.`,
    make: {
      number: [
        ['clock', (r) => {
          const all = r.pick([60, 75, 90]), a = r.int(2, 3) * 5, b = r.int(1, 2) * 5, d = r.int(1, 2) * 5, left = r.int(1, 3) * 5, c = all - a - b - d - left
          return { scene: { rows: [['Problem', `${a} seconds`], ['Who has it', `${b} seconds`], ['Our answer', `${c} seconds`], ['Why us', `${d} seconds`], ['The ask', '?']] }, ask: `You have ${all} seconds in all. How many are left for the ask, and for a breath?`, num: count(left, 'seconds'), slips: [[a + b + c + d, 'That’s what the rest takes.'], [left + d, 'Why us takes time too.']], why: `${all} − ${a} − ${b} − ${c} − ${d} = ${left}. Whatever runs long, it’s the ask at the end that gets cut. Keep its time safe.` }
        }],
      ],
    },
    items: `
@wrong missing-ask own
A pitch to a shop owner, and then it’s over.
? Which line is where an ask belongs?
- “Your window gets 500 people a day walking past.” ~ It starts in the owner’s world. Good.
- “Most of them can’t tell you’re open.” ~ That’s the problem, in one line.
- “We paint window signs that light up at dusk.” ~ That’s the answer.
= “So, yeah, that’s what we do.”
> “Can we paint one this Saturday? You pay only if you keep it.” Now the owner has something to say yes to.
@wrong too-early pitch
A pitch goes like this.
? Which line comes too early?
= “We’re called LoopLace, and we were founded by two brothers.”
- “One in three kids on our team plays with a loose shoe.” ~ The problem. That could go first.
- “We make a lace that can’t come undone.” ~ The answer. It needs the problem before it.
- “Could we put it on ten pairs for your next game?” ~ The ask, in its place at the end.
> Who you are matters once they care about the problem. Before that, it’s just names.
@all small-ask own
You’ve pitched a chess club to the head of a library.
? Which asks could get a yes on the spot that you can act on?
= “Can we use the back room once, on the 12th?”
= “Shall I send you a one-page plan tonight?”
- “Will you support us?” ~ With what? You may get a quick yes, and still not know what you’ve got.
- “Can we have $2,000 and a room for the year?” ~ Few people can say yes to that standing up. It comes after a good try.
> Small, with a day or a thing in it. A big yes is often made of small ones.
@all why-you own
You pitch a tool that helps bus riders with heavy bags.
? Which of these answer “Why you?”
= “I’ve ridden that bus for six years, with a cello.”
= “We built one, and eleven riders use it.”
- “We’re very passionate about buses.” ~ Everyone who pitches says that. It can’t be checked.
- “Buses carry millions of people.” ~ That’s about the market. Anyone could say it.
> Something you’ve lived or something you’ve done. Both can be checked.
@choose opening pitch
You’re pitching a homework timer to a room of parents.
? Which opening gets them listening?
= “It’s nine at night, and the essay’s just been mentioned.”
- “Hi, I’m so nervous, please be nice!” ~ They’ll be nice. Now they’re thinking about you, and not about the evening.
- “Our app has four modes and a color picker.” ~ They don’t know yet what it’s for.
- “Studies show time management is important.” ~ They’ve heard it, and nobody disagrees. There’s nothing to picture.
> They’ve all been in that kitchen. You have their attention before you’ve named a thing.
@choose interrupted own
You have two minutes. After thirty seconds the owner says, “OK, what do you need from me?”
? What’s the best move?
= Give the ask
- Say, “I’m getting to that,” and go on ~ They were ready. You’re making them wait for something they asked for.
- Start over, a bit faster ~ They’ve heard it. They want the next thing.
- Say, “Oh, nothing, just your thoughts” ~ You did want something. Now you’ve got thoughts.
> They skipped to the end because the start worked. Go there with them.
@order five pitch
? Put this pitch in order.
+ “Our theater sells out, and one seat in ten sits empty.”
+ “That’s forty people a night who’d have loved to come.”
+ “We text a waiting list when someone can’t make it.”
+ “We ran it by hand for two shows and filled 61 seats.”
+ “Can we do it at your opening night?”
> The problem, who has it, the answer, why us, the ask.
@order trim own
Your pitch is too long. You want to cut it and keep what works.
? Put these in order.
+ Write down the ask
+ Cross out each line that doesn’t lead to it
+ Read out loud what’s left, with a clock
+ Try it on someone who’s never heard it
+ Ask them to tell it back to you
> Whatever they can’t tell back didn’t land. That’s the line to fix.
@sure ask-once pitch
? A pitch for money and a pitch for a meeting room can end with the very same words.
= false
> Each one ends with an ask. What you ask for changes with who’s listening and what they can give.`,
  }),
  skill({
    id: 'biz.cold-email', title: 'Emails to people who don’t know you', facts: 'email canspam own',
    idea: 'A stranger gives your email a few seconds, often on a phone. So it answers three things fast: why them, what’s in it for them, and what you’re asking. Say one true thing that shows you looked. Offer one thing they can use. Ask one question they can answer in a line. If you’re selling, US law asks for more, even in one email: an honest subject line, a postal address and a way to say “no more”.',
    hint: 'Why them, what’s in it for them, one easy question.',
    example: `| Subject | Your Saturday hours show as “closed”
| Line 1 | I tried to visit Bao’s Bikes this Saturday, and your page said closed. You were open!
| Line 2 | I fix small things like that for shops, $40 each, done in a day.
| Line 3 | Want me to fix it this week?
| Under the name | A mailing address (a post office box is fine), and “Tell me if you’d rather not hear from me.”
> It could only be to Bao’s Bikes.
> The problem is theirs, the price is there, and “yes” is a whole answer.`,
    make: {
      number: [
        ['replies', (r) => {
          const n = r.pick([25, 50, 75, 100]), rate = r.pick([4, 8, 12]), better = rate === 12 ? 2 : r.pick([2, 3]), now = n * rate / 100
          return { scene: { text: [`You sent the same email to ${n} shops, and ${rate}% of them wrote back. Then you wrote ${n} more, each with one line about that shop. ${rate * better}% wrote back.`] }, ask: 'How many more replies did the second batch get?', num: count(now * better - now, 'replies'), slips: [[now * better, 'That’s how many wrote back the second time. Take away the first.'], [rate * better - rate, 'That’s the gap in percent. Turn each one into people.'], [now, 'That’s the first batch.']], why: `${rate}% of ${n} is ${now}, and ${rate * better}% of ${n} is ${now * better}. The gap is ${now * better - now}, for a line each.` }
        }],
      ],
    },
    items: `
@wrong which-line own
An email to a bakery.
? Which line could have been sent to anyone?
- “Your sourdough was gone by ten on Sunday.” ~ That’s about this bakery, and it’s good news too.
- “I can set up a page where people order ahead, for $90.” ~ What’s in it for them, with a price.
= “I hope this finds you well in these busy times.”
- “Shall I send you a picture of how it would look?” ~ One easy question.
> It takes the best spot in the email and says nothing about them.
@wrong too-many own
? Which ending is the hardest to answer?
- “Is Thursday at four any good?” ~ Yes, no, or another day. One line does it.
- “Want me to send the sketch?” ~ A yes is enough.
= “What are your goals, your budget, and your thoughts?”
- “Who’s the right person to ask about this?” ~ A name is enough.
> That’s an hour’s work for a stranger. They’ll save it for later, and later doesn’t come.
@all subject canspam
You’re offering to take new photos for a restaurant’s menu.
? Which subject lines are honest and useful?
= “New photos for your lunch menu?”
= “Two of your menu photos won’t load”
- “Re: our call yesterday” ~ There wasn’t a call. It gets opened, and then it gets you blocked.
- “URGENT: your account” ~ It’s made to scare them. A false subject on a sales email is also against US law.
- “Hi” ~ It’s honest. It gives them no reason to open it today.
> If you write that two photos won’t load, look first. It has to be so.
@all law canspam
A freelancer emails one shop to sell a website.
? What does US law ask of that email?
= A subject line that isn’t misleading
= A postal address for the sender
= A way to ask for no more emails
- A discount for replying ~ That’s up to you. No law asks for it.
- A lawyer’s name at the bottom ~ No. It’s an email, not a court case.
> It counts even if it’s one email, and even from one business to another. It also has to be plain that you’re selling. A post office box will do for the address.
@choose first-line own
You’re writing to a photographer you’d like to help on weekends.
? Which first line is best?
= “Your shot of the ferry in fog made me stop and look.”
- “My name is Sam and I’m a hard-working student.” ~ Your name’s at the bottom. This spot is for why them.
- “I know you must be busy, so sorry to bother you!” ~ It’s kind, and it starts by saying this is a bother.
- “I’ve admired your amazing work for a long time.” ~ Which work? It would fit any photographer alive.
> It names one picture. Nobody could have sent it to someone else.
@choose attach own
? You want a café to see your work. What do you put in the first email?
= One link, to the piece most like theirs
- A folder with all 45 pieces ~ They won’t dig. They’ll look at the first, and it may not be the right one.
- “Let me know if you’d like to see some of my work” ~ Now it takes them an email to find out if you’re any good.
- Three attached files ~ Files from a stranger look risky, and many people won’t open them.
> Do the choosing for them. It shows you thought about what they need, too.
@order shape own
Rui paints murals, and writes to a restaurant.
? Put this email in order.
+ “Hi Ms. Okafor,”
+ “The wall by your back door faces the park, and it’s blank.”
+ “I’d paint it for free, to have a big one to show people.”
+ “Shall I send you three sketches of how it could look?”
+ “Thanks, Rui”
> Why them, what’s in it for them, one easy question.
@order send own
You’d like to find a few shops to work for.
? Put these in order.
+ Pick ten shops you could really help
+ Find one true thing to say about each
+ Write each email around that thing
+ Read it on a phone before it goes
+ Note what got answers, and pick the next ten
> Ten that fit teach you more than two hundred that don’t. And you can answer ten.
@sure b2b canspam
? The US rules on sales emails don’t count when you write to a business.
= false
> They count there too. And if someone says no more, you have ten business days at most. Do it the same day.`,
  }),
  skill({
    id: 'biz.follow-up', title: 'When nobody answers', facts: 'asking asking-email email canspam own',
    idea: 'No answer isn’t always a no. Sometimes they meant to write back, and then the day happened. So write once more, about a week later, shorter than before, with something new in it or an easier question. Then once more, to close it kindly. After that, stop. And ask in person when you can. In studies, people who asked face to face got more yeses than they’d guessed, and people who asked by email got far fewer.',
    hint: 'Wait a week, be brief, bring something new, and know when to stop.',
    example: `| Mon, March 2 | “Could I help at your booth in April?”
| Mon, March 9 | “Me again, about April. I can do set-up at 7 a.m., if that’s the hard part to fill.”
| Mon, March 23 | “I’ll guess the booth is full, and won’t write again about April. If the fall one needs hands, I’d love to.”
> The second one is easier to say yes to than the first.
> The third one lets them off the hook and leaves the door open.`,
    make: {
      number: [
        ['asks-needed', (r) => {
          const yes = r.int(3, 9), real = r.pick([2, 3, 4]), guess = real * 2
          return { scene: { text: [`You need ${yes} people to fill in your survey, and you ask in person. You guess that 1 in ${guess} will say yes. It turns out to be 1 in ${real}.`] }, ask: 'How many people did you need to ask, as it turned out?', num: count(yes * real, 'people'), slips: [[yes * guess, 'That’s by your guess.'], [yes * guess - yes * real, 'That’s how many fewer you had to ask.']], why: `${yes} × ${real} = ${yes * real}, not ${yes * guess}. Face to face, people often guess too low, and then they don’t ask at all.` }
        }],
      ],
      word: [
        ['which-day', (r) => {
          const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], at = r.int(0, 4), n = r.int(3, 8), day = days[(at + n) % 5], plain = ['Sunday', ...days, 'Saturday'][(at + 1 + n) % 7]
          return { scene: { text: [`You wrote on a ${days[at]}. You want to give them ${n} business days, so weekends don’t count, and write again on the last of those days. The next business day is day 1.`] }, ask: 'What day of the week do you write?', words: [day, day.slice(0, 3)], slips: plain === day ? [] : [[plain, 'That counts the weekend. Skip Saturday and Sunday.']], why: `Count ${n} from ${days[at]}, skipping the weekend: ${day}. They’ve had ${n} working days, and a quiet inbox isn’t always a no.`, look: 'Say the days out loud, and leave out Saturday and Sunday.' }
        }],
      ],
    },
    items: `
@wrong guilt own
? Which follow-up makes a reply less likely?
- “In case it got buried: is the 14th still free?” ~ Easy to answer, and nobody’s in trouble.
- “I found one more photo that might suit the cover.” ~ Something new. A good reason to write.
= “I’ve written twice now and haven’t heard a thing from you.”
- “If it’s easier, just answer with a number: 1, 2 or 3.” ~ You made it smaller. That often does it.
> Now they owe you an apology before they can answer, so they put it off again.
@wrong stop-now own
? Who has gone past the point where it helps?
- Ines wrote once, eight days ago, and is about to write again. ~ That’s a good time for it.
- Pavel wrote twice, with something new the second time. ~ Fine. One more, to close it.
= Joy has written five times and is thinking about calling their house.
- Sol got “not right now” and noted a date in the fall. ~ That’s a person who listens.
> After three with no answer, the answer is no for now. More of it costs you the next chance as well.
@all second-email email
? What makes a good second email?
= It’s shorter than the first
= It repeats the one thing you’re asking
- It copies in their boss ~ That’s a complaint, and all they did was not answer an email.
- It says you’re disappointed ~ They don’t know you. It’s your plan that slipped, not theirs.
- It goes out the next morning ~ They may not have opened anything yet. Give it a week if nothing’s on fire.
> They may never have seen the one before, so the ask has to be in here as well.
@all closing own
? Which of these close it kindly?
= “I’ll leave it here. If the spring show needs hands, I’m around.”
= “No need to answer. Thanks for reading, and good luck with the move.”
- “I guess you’re not interested in good work.” ~ It feels good for a minute, and it’s what they’ll remember.
- “Last chance to say yes!” ~ To what? You’re the one who’s asking.
> You may meet again. Leave them thinking you’d be easy to work with.
@choose got-no canspam
A shop answers your offer: “No thanks. Please don’t email us again.”
? What do you do?
= Take them off your list today
- Send one last note to explain ~ They asked for no more. This is more.
- Wait half a year and try again ~ They didn’t say “not now”. They said don’t.
- Write from another address ~ It’s the same you, and now it’s sneaky.
> For sales emails it’s the law too, with ten business days at the longest. Don’t write back to say so. Just stop.
@choose not-now own
Someone answers: “Looks good, but we’re swamped until June.”
? What’s the best reply?
= “Thanks! I’ll write in the second week of June.”
- “It would only take ten minutes of your time, though.” ~ They told you how full it is. You’re telling them they’re wrong.
- “No worries, forget I asked.” ~ They said it looks good. You just threw away a maybe.
- “When exactly in June?” ~ They don’t know yet. Pick a week, and spare them the work.
> Then do write in the second week of June. Few people do, so you’ll stand out.
@order chase own
You’re writing to someone about a summer job.
? Put these in order.
+ Send the first email, and note the date
+ A week later, send a shorter one with something new
+ Two weeks after that, close it kindly
+ Stop writing to this one
> Three tries, then stop. Write to other places the whole time, so you’re never waiting on one.
@sure ask-yes asking asking-email
? In studies where people asked strangers for a favor face to face, more said yes than the askers had expected.
= true
> The askers thought about how much trouble it was. They forgot how awkward it is to say no to someone’s face. By email it went the other way: far fewer said yes than they’d guessed.
@sure hint asking
? Dropping a hint works better than asking straight out.
= false
> In one set of studies the askers thought so too. The people they asked said a plain request was more likely to get their help.`,
  }),
  skill({
    id: 'biz.objections', title: 'What a “no” is about', facts: 'objections own',
    idea: '“It’s too expensive” can mean many things. Too much for what? Not in the budget till fall? The last one broke? You can’t answer until you know which. So don’t defend. Ask: “Too much compared with what?” Then say back what you heard, and answer that one thing. Sometimes the honest answer is that they’re right, and it isn’t for them. Say so. They’ll trust you next time, and tell others.',
    hint: 'Ask what’s behind it before you answer it.',
    example: `| They say | “We don’t need a new sign.”
| You ask | “What’s the one you have doing well?”
| They say | “It’s fine. It’s just that the last installer left us with holes in the wall.”
| You say | “So it’s the wall. Mine hangs from the rail. No holes.”
> It was never about the sign.
> An answer about how good yours looks would have missed.`,
    items: `
@all behind own
A parent says your tutoring is “too expensive”.
? Which questions find out what’s behind that?
= “Too much for the budget, or too much for what it is?”
= “What would you compare it with?”
- “Do you want your child to do well?” ~ That’s a jab. They do, and now they’re annoyed.
- “What if I knock off ten dollars?” ~ You’re paying before you know what’s wrong.
- “Isn’t it cheaper than failing?” ~ That’s an argument with a question mark on it.
> Budget and worth need different answers. One is a date or a smaller plan. The other is a better reason.
@all real-or-stall objections
? Which replies most likely have something else behind them, unsaid?
= “I’ll have to think about it.”
- “Not before the new budget, in July.” ~ That’s a date. Write it down, and call in July.
- “We signed with someone else on Monday.” ~ That’s a plain fact, and an end to it.
- “I can’t spend over $50 without my partner.” ~ That tells you just what to do: talk to both.
> Ask gently: “Of course. What would you want to be sure of first?”
@wrong reply own
A gym owner says, “I’m worried people won’t use the app.”
? Which reply is the weakest?
- “What did they stop using last time?” ~ There may be a story there, and it’s the one you need.
- “Would it help to try it with ten members first?” ~ It makes the worry small enough to test.
- “So the worry is that you’d pay and it would sit there?” ~ Saying it back shows you heard, and lets them fix it.
= “Oh, they will! It’s super easy.”
> It’s a promise about people you’ve never met. The worry’s still there, and now it’s been waved away.
@wrong honest own
? Which seller handled it worst?
- “You’re right, for two people it’s more than you need.” ~ They lost a sale and won someone who’ll send others.
= “Nobody else has complained about the price.”
- “It is slower than theirs. It’s also half the noise.” ~ They owned the weak side and said what you get for it.
- “I don’t know. Can I find out by tomorrow?” ~ Far better than guessing.
> It says, “The trouble is you.” Even if it’s true, it doesn’t answer the question.
@choose discount own
You ask $100. They say, “That’s a lot.” Then they’re silent.
? What’s the best thing to do first?
= Ask, “What were you expecting?”
- Say, “OK, $70” ~ They hadn’t asked. Now they’ll wonder why it was ever $100.
- List your costs one by one ~ That’s your side. It doesn’t change what it’s worth to them.
- Say, “Take it or leave it” ~ They may leave it, over a thing you could have cleared up.
> Silence is hard, and it’s where many people talk themselves out of $30. One question is plenty.
@choose not-fit own
A customer describes what they need, and you see that a rival’s cheaper tool does it better.
? What helps you most over the next few years?
= Tell them so
- Sell them yours, with a big discount ~ They’ll find out, and they’ll remember who didn’t say.
- Say that yours will do the same soon ~ Will it? You’d be selling a promise.
- Talk about something else yours does ~ They’ll notice that you changed the subject.
> You lose one sale you’d have had to refund. They’ll believe you the next time you say, “Mine’s right for this.”
@order handle objections
Someone says, “I’m not sure this is for us.”
? Put these in order.
+ Let them finish the sentence
+ Ask what’s behind it
+ Say back what you heard
+ Answer that one thing
+ Check: “Does that settle it?”
> The answer comes fourth. Most people put it first.
@order dig own
? Put this talk in order.
+ “I don’t think we need it.”
+ “Fair enough. How do you keep track of orders now?”
+ “On paper. We lost two last week.”
+ “What did those two cost you?”
+ “About $80. Hm.”
> You never said they were wrong. The number came from them, so they believe it.
@wrong budget own
A club leader says, “We’d love it, but we’ve spent this year’s money.”
? Which reply doesn’t fit?
- “When does the new year’s money start?” ~ The no may have a date on it.
- “Is there a smaller piece of it you could do now?” ~ It fits the money that’s there.
= “But you just said you’d love it!”
- “Shall I send you a price to put in next year’s plan?” ~ Handy for them, and you’re in the plan.
> They do love it, and the money’s gone. Both are true, so work on the second.
@sure silence objections
? A question back is often a better first answer to an objection than a good reason.
= true
> You don’t know yet which reason they need. The question finds out.
@sure price-first own
? When people say “too expensive”, a lower price is always what they’re after.
= false
> Sometimes it is. Often it’s “I can’t see what I’d get for that”. A lower price doesn’t fix that one.
@predict pushy own
Two people sell the same bike rack. To “Hm, I’m not sure it fits my car,” Ana says, “It fits every car!” Dev says, “Which car is it?”
? Who’s more likely to make the sale, and not get the rack back?
= Dev
- Ana ~ It sounds sure. If the buyer’s car is the odd one, the rack comes back with a bad review.
< Dev. It takes ten seconds to look up, and then “it fits” is about their car.
> A real answer to a small worry sells more than a big promise.`,
  }),
] }
