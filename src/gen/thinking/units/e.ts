// Deciding: money that's gone, the first number you hear, looking for a yes,
// what you'd give up, what can be undone, and how sure to be. The true or false
// facts are real and each has its source; everything else is made up.

import { count, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { apart } from '../slips.ts'

export const DECIDING: Unit = { title: 'Deciding', skills: [
  skill({
    id: 'logic.sunk', title: 'What’s spent is spent', facts: 'biases own',
    idea: 'You’re an hour into a film you don’t like. “I’ve watched this much, so I’ll finish it.” But that hour’s gone whether you stay or leave. The only thing you still have is the next hour. Money, time and work that you can’t get back are called sunk costs, and they shouldn’t get a vote. Ask this instead: if I were starting now, with things as they are, what would I do?',
    hint: 'Cross out what’s gone either way. Compare what’s left.',
    example: `| | Finish the old bike | Buy a used one
| Already spent | $90 | $90
| Still to pay | $70 | $50
> The $90 is in both columns, so it can’t help you choose.
> From here, the used one costs $20 less.`,
    make: {
      number: [
        ['from-here', (r) => {
          const gone = r.int(4, 20) * 10, a = r.int(5, 12) * 10, b = a - r.int(1, 4) * 10
          return { scene: { text: [`You’ve spent ${usd(gone)} fixing an old laptop. Another ${usd(a)} would finish it. A used one that’s just as good costs ${usd(b)}.`] }, ask: 'From here on, how much do you save by buying the used one?', num: count(a - b, '$'), slips: [[gone + a - b, `The ${usd(gone)} is gone either way.`], ...(gone + b - a > 0 && gone !== 2 * (a - b) ? [[gone + b - a, `Leave the ${usd(gone)} out of it. It’s spent in both cases.`] as const] : [])], why: `${usd(a)} − ${usd(b)} = ${usd(a - b)}. The ${usd(gone)} is the same in both, so it drops out.` }
        }],
        ['resell', (r) => {
          const paid = r.int(6, 15) * 10, offer = r.int(2, 5) * 10
          return { scene: { text: [`You paid ${usd(paid)} for a coat you never wear. The shop won’t take it back. Someone offers you ${usd(offer)} for it.`] }, ask: 'How much better off are you, in money, if you say yes?', num: count(offer, '$'), slips: apart(offer, [[paid - offer, `That’s what you’ve lost since the shop. Keeping the coat doesn’t bring back the ${usd(paid)}.`], [-(paid - offer), `The ${usd(paid)} is gone either way. Compare a coat you don’t wear with ${usd(offer)}.`]]), why: `Say no, and you have a coat you don’t wear. Say yes, and you have ${usd(offer)}. The ${usd(paid)} is gone in both.` }
        }],
      ],
      predict: [
        ['go-on', (r) => {
          const gone = r.int(3, 9) * 100, more = r.int(2, 6) * 100, back = more + r.pick([-150, -100, 100, 150, 200]), go = back > more
          return { scene: { text: [`A club has spent ${usd(gone)} on a play. It needs ${usd(more)} more to put it on, and then it will sell about ${usd(back)} in tickets.`] }, ask: 'Only the money counts. What should they do?', options: [go ? good('Put it on') : opt('Put it on', `${usd(more)} more brings back only ${usd(back)}.`), go ? opt('Stop now', `${usd(more)} more brings back ${usd(back)}. That’s better than nothing back.`) : good('Stop now')], then: `Stopping leaves them down ${usd(gone)}. Going on leaves them ${gone + more - back > 0 ? 'down' : 'up'} ${usd(Math.abs(gone + more - back))}.`, why: `From here it’s ${usd(more)} out and ${usd(back)} in. The ${usd(gone)} doesn’t come into it, whichever way it goes.` }
        }],
      ],
    },
    items: `
@wrong movie own
You paid $12 for a film. It’s terrible, and there’s an hour to go.
? Which reason to stay is no reason?
- “My friend loves it, and I want to be here.” ~ That’s about the next hour. Fair.
= “I paid $12.”
- “It’s raining, and it’s warm in here.” ~ That’s about how the next hour will be.
- “I hear the end is great.” ~ A real reason, if it’s so.
> The $12 is gone if you stay and gone if you leave.
@wrong essay-start own
You’ve written two pages and seen that the idea doesn’t work.
? Which thought should you let go of?
- “Is there a bit I can still use?” ~ Good. That’s about what’s left.
- “How long would a new start take?” ~ Good. That’s the cost from here.
- “I know more now than when I began.” ~ True, and you take that with you.
= “I can’t waste two pages.”
> The two pages did their job. They showed you the idea doesn’t work.
@all which-sunk own
You’re deciding whether to go on with a robot arm that keeps breaking.
? Which of these are sunk?
= The 30 hours you’ve put in
= The $40 of parts that are glued on
- The hours it would take to fix it ~ You haven’t spent those yet.
- The parts you could take off and use again ~ You still have those, so they count.
> If you can still save it, it isn’t sunk.
@all fair-reasons own
? Which of these are good reasons to keep going with something you’ve put years into?
= You still enjoy it
= You’re close to something you want
- You’ve put years into it ~ That’s the past. It’s the same whether you stay or go.
- Stopping would mean the years were for nothing ~ They weren’t. You had them.
> Quitting isn’t the answer each time. Just decide on what’s ahead.
@choose question own
You can’t decide whether to drop a club you joined in the fall.
? Which question helps most?
= “If I weren’t in it, would I join it today?”
- “How many meetings have I been to?” ~ That’s behind you.
- “What did the shirt cost?” ~ You own the shirt either way.
- “What will people say about me?” ~ It may matter a little. It’s not much to choose a club by.
> It puts you at the start line again, with everything you now know.
@order decide own
You’re halfway into something and have doubts.
? Put these in order.
+ List what’s gone and can’t come back
+ Cross it out
+ Compare what going on costs from here with what it brings
+ Decide
> Crossing it out on paper helps. It’s hard to do in your head.`,
  }),
  skill({
    id: 'logic.anchor', title: 'The first number you hear', facts: 'biases own',
    idea: 'The first number sticks. If someone says “$200” and then “for you, $120”, then $120 feels cheap, though you still don’t know what the thing is worth. That first number is called an anchor. It pulls your guess toward it even when it’s got nothing to do with the question. You can’t switch the pull off. But you can write down your own number before you hear theirs.',
    hint: 'What would you have said if you hadn’t heard that number?',
    example: `| Tag | Was $200, now $120
| Feels like | $80 saved
| Same jacket, two other shops | $95 and $105
> The $200 set the scale, and $120 looked small on it.
> On a scale made of real prices, $120 is the dearest one.`.replace('the dearest one', 'the highest one'),
    make: {
      number: [
        ['real-save', (r) => {
          const usual = r.int(6, 14) * 5, tag = usual * 2 + r.int(1, 4) * 5, now = usual - r.int(1, 3) * 5
          return { scene: { rows: [['Tag', `Was ${usd(tag)}`], ['Now', usd(now)], ['Same thing at three other shops', usd(usual)]] }, ask: 'How much do you really save by buying it here?', num: count(usual - now, '$'), slips: [[tag - now, 'That’s measured from the tag. Nobody else asks that price.']], why: `${usd(usual)} − ${usd(now)} = ${usd(usual - now)}. The tag wants you to think it’s ${usd(tag - now)}.` }
        }],
        ['pulled', (r) => {
          const own = r.int(4, 12) * 10, first = own * 3, half = r.pick([20, 30, 40, 50]), said = own + (first - own) * half / 100
          return { scene: { text: [`Alone, people guess that a jar holds ${own} beads. Others are first asked, “Is it more or less than ${first}?” and then guess ${num(said)}.`] }, ask: 'How far did that first number pull the guess?', num: count(said - own, 'beads'), slips: apart(said - own, [[first - said, 'That’s how far they stayed from the first number.'], [first - own, 'That’s the whole gap. They only moved part of it.']]), why: `${num(said)} − ${own} = ${num(said - own)}. That’s ${half}% of the way to a number that told them nothing.` }
        }],
      ],
      predict: [
        ['two-groups', (r) => {
          const [thing, lo, hi, unit] = r.pick([['the length of a river', 100, 5000, 'miles'], ['the number of books in a library', 500, 90_000, 'books'], ['the weight of a truck', 1000, 90_000, 'pounds'], ['the height of a tower', 40, 2000, 'feet']] as const), up = r.bool(), a = up ? hi : lo, b = up ? lo : hi
          return { scene: { text: [`Two groups guess ${thing}. Group A is asked, “Is it more than ${num(a)} ${unit}?” Group B is asked, “Is it more than ${num(b)} ${unit}?” Then each person guesses.`] }, ask: 'Which group’s guesses will usually be higher?', options: [up ? good('Group A') : opt('Group A', 'The low number they heard pulls them down.'), up ? opt('Group B', 'The low number they heard pulls them down.') : good('Group B'), opt('About the same', 'You’d hope so! The question told them nothing. It still pulls.')], then: `The group that heard ${num(hi)} usually guesses higher.`, why: 'The first number you hear becomes the place you start from.' }
        }],
      ],
    },
    items: `
@all guard biases
A seller has just named a price.
? What helps against the pull of that number?
= Go back to the number you wrote down before
= Look up what others charge
= Think of reasons their number is too high
- Tell yourself not to be fooled ~ People who’ve been warned still get pulled.
- Answer fast, before you think ~ Then the only number in your head is theirs.
> Another number helps, and so do reasons. Willpower alone does little.
@all anchors own
? Which of these can work as anchors?
= A crossed-out price above the real one
= A $90 steak at the top of a menu where most plates are $30
= “Most people give $50” on a form
- “Make me an offer” on a sign ~ No number, so nothing to pull you.
> The $90 steak doesn’t have to sell. It can make $45 look reasonable.
@wrong haggle own
At a yard sale, the seller asks $80 for a lamp. You’d thought about $20.
? Which thought has already been pulled?
- “I came in thinking $20.” ~ That’s your own number. Hold on to it.
- “Lamps like it go for $25 online.” ~ That’s a real price to compare with.
= “I’ll offer $60, that’s a fair bit off.”
- “I can walk away.” ~ You can, and it’s good to remember.
> $60 is a lot less than $80, and three times what you thought it was worth.
@wrong time own
A friend says, “It’ll take an hour, right?” You were about to say three.
? Which reply shows the anchor at work?
- “I’d have said three.” ~ That’s your own number, still in one piece.
- “What are you counting in that hour?” ~ A good way to find out who’s closer.
- “Last time it took three.” ~ That’s a real number.
= “Maybe an hour and a half.”
> You slid most of the way to a number that was only a guess.
@choose first own
You’re selling your old bike.
? Why might it help to name a price first?
= Their offer will start from your number
- It shows that you’re in a hurry ~ It doesn’t show that, and it wouldn’t help you.
- The first price is the legal one ~ There’s no such rule.
- They’ll have to say yes ~ They can say no to any price.
> It works on them just as it works on you. So name a price you could explain.
@order before own
You’re going to buy something from a person who’s good at selling.
? Put these in order.
+ Look up what it usually costs
+ Write down the most you’d pay
+ Hear their price
+ Compare it with your paper, not with their first number
> Your number has to be there first, or it won’t be yours.`,
  }),
  skill({
    id: 'logic.confirm', title: 'Looking for a yes', facts: 'biases wason own',
    idea: 'Once you think something, you start to notice what fits. You search for “why cats are smart”, and find it. You remember the times the bus was late and forget the times it wasn’t. This pull is called confirmation bias, and everyone has it. So go looking for the no. Search for the opposite. Count the times it didn’t happen. Ask someone who disagrees. An idea that comes through that is worth more.',
    hint: 'What did you look for: a yes, or the truth?',
    example: `| You think | “It rains each time I wash the bike.”
| Washed, then rain | 4 times. You remember these.
| Washed, no rain | 11 times. You don’t.
| Not washed, rain | 30 times. You never thought of counting.
| Not washed, no rain | 70 times. You never counted these either.
> It rained after 4 of 15 washes, and on 30 of the 100 other days. That’s about the same.
> You need all four boxes to see it.`,
    make: {
      number: [
        ['count-all', (r) => {
          const hit = r.int(2, 9), n = r.pick([10, 20, 25, 50]), all = n < hit + 5 ? 20 : n
          return { scene: { text: [`“When I think of a friend, they text me!” For a month you write it down. You thought of a friend ${all} times, and ${hit} times they texted within the hour.`] }, ask: 'In what percent of the times did it happen?', num: count(hit * 100 / all, '%'), slips: [[100, 'That’s how it feels, since you remember the ones that came true.'], [hit, `That’s how many times. Divide by ${all}.`]], why: `${hit} ÷ ${all} = ${hit * 100 / all}%. The other ${all - hit} times nothing happened, and nothing is easy to forget.` }
        }],
        ['same-rate', (r) => {
          const pct = r.pick([10, 20, 25, 40]), a = r.pick([20, 40]), b = r.pick([60, 80, 120]), x = a * pct / 100, y = b * pct / 100
          return { scene: { rows: [['', 'Days', 'Headache'], ['Ate cheese', `${a}`, `${x}`], ['Didn’t', `${b}`, `${y}`]] }, ask: 'On what percent of the days without cheese was there a headache?', num: count(pct, '%'), slips: [[y, `That’s how many days. Divide by ${b}.`]], why: `${y} of ${b} is ${pct}%, and with cheese it’s ${x} of ${a}: ${pct}% too. If you only counted the ${x} headaches after cheese, you’d blame the cheese.` }
        }],
      ],
    },
    items: `
@all search biases
You think plastic cutting boards are cleaner than wooden ones, and want to check.
? Which searches give the “no” a fair chance?
- “why plastic boards are cleaner” ~ It asks only for pages that agree.
= “plastic or wooden cutting board, tests”
= “are wooden boards safe”
- “wooden cutting board dangers” ~ It asks for bad news about wood, and will get it.
> The words you type choose the answers you’ll see.
@all habits own
? Which of these help you see the no?
= Keep a list of the times it didn’t happen
= Ask a friend to argue the other side
- Read more by the writer who convinced you ~ You’ll get the same view, in more words.
- Look for ten more cases that fit ~ You’ll find them. You could find ten for nearly anything.
> It takes some effort, since the no doesn’t come looking for you.
@wrong diary own
You think the coach picks on you, and keep a diary to find out.
? Which rule for the diary would spoil it?
- Write down every time the coach speaks to anyone. ~ That gives you all the boxes.
= Write down each time the coach is unfair to you.
- Decide first what counts as “picking on”. ~ Good. Then it can’t grow later.
- Ask a teammate to keep one too. ~ Good. A second pair of eyes.
> You’d fill pages, and still not know if others get the same.
@wrong hire own
You’ve decided in the first minute that you like someone for the job.
? Which question only looks for a yes?
- “Tell me about something that went wrong.” ~ It could change your mind.
- “What would your last boss want you to work on?” ~ It could change your mind.
- “Which part of this job would you like least?” ~ It could change your mind.
= “You’re good with people, aren’t you?”
> They’ll say yes, and you’ll feel you were right.
@choose rule wason
A game: 2, 4, 6 follows a secret rule. You can try sets of three and hear yes or no. You think it’s “even numbers going up”.
? Which set would teach you the most?
= 3, 5, 9
- 8, 10, 12 ~ You expect a yes, and you’d learn little from one.
- 20, 40, 60 ~ You expect a yes, and you’d learn little from one.
- 2, 6, 10 ~ You expect a yes, and you’d learn little from one.
> A yes to 3, 5, 9 sinks “even”. In the real study, people mostly tried sets they thought would fit.
@choose friend own
You’re about to spend a lot on a used car you love.
? Who’s the best person to ask?
= A friend who thinks it’s a bad idea
- The friend who found it for you ~ They’d like it to have been a good find.
- Someone who drives the same one happily ~ That’s one happy owner. You’d hear a yes.
- The seller ~ They know the most, and want you to buy.
> You can already make the case for it. You need someone who’ll make the case against it.
@order fix own
You notice that you’re sure of something you’ve never checked.
? Put these in order.
+ Write down what you think
+ Write down what you’d see if it were false
+ Go and look for that
+ Change your mind, or keep it with better reason
> Looking for the false version is the step that does the work.`,
  }),
  skill({
    id: 'logic.choose', title: 'What you’d give up, and what you can undo', facts: 'opportunity own',
    idea: 'The real cost of a choice is the best thing you can’t do because of it. An hour on this is an hour not on that, even when it’s free. So don’t ask “is this good?” Ask “is it better than my next-best option?” Then ask if you can undo it. If you can, try it soon and learn. If you can’t, slow down. People often agonize over the small ones and rush the big ones.',
    hint: 'What’s the next-best thing you could do with it? And can you go back?',
    example: `| Free ticket to a show | Saturday, 7 to 10
| The next-best thing | Three hours of work at $15
| What the show costs | $45 you won’t make
| Can you undo it? | No, but it’s one evening
> Free isn’t free. You might still go, and that’s fine.
> It’s a small thing you can’t undo, so don’t lose sleep over it.`,
    make: {
      number: [
        ['next-best', (r) => {
          const a = r.int(4, 9) * 10, b = a - r.int(1, 3) * 10, c = b - 5, list = r.shuffle([['Mow lawns', a], ['Walk dogs', b], ['Wash cars', c]] as [string, number][])
          return { scene: { rows: [['Saturday’s choices', 'You’d make'], ...list.map(([n, v]) => [n, usd(v)])] }, ask: 'You have time for one, and you mow lawns. In money, what do you give up?', num: count(b, '$'), slips: [[b + c, 'You could only have done one of them. Count the best one.'], [c, 'There’s a better one than that on the list.']], why: `The best of the rest was walking dogs, ${usd(b)}. You’re ${usd(a - b)} ahead of that, not ${usd(a)}.` }
        }],
        ['free-thing', (r) => {
          const line = r.int(2, 4), pay = r.int(10, 18), gift = pay * line - r.int(1, 3) * 5
          return { scene: { text: [`A shop gives a T-shirt worth ${usd(gift)} to people who wait ${line} hours in line. You could be working for ${usd(pay)} an hour.`] }, ask: `Count the shirt as ${usd(gift)}. How far behind are you if you wait?`, num: count(pay * line - gift, '$'), slips: [[pay * line, `You did get a shirt. Subtract its ${usd(gift)}.`], [0, 'The shirt’s free. The hours aren’t.']], why: `${line} hours at ${usd(pay)} is ${usd(pay * line)}. The shirt is worth ${usd(gift)}. ${usd(pay * line)} − ${usd(gift)} = ${usd(pay * line - gift)}.` }
        }],
      ],
    },
    items: `
@order undo own
? From the easiest to undo to the hardest, put these in order.
+ Trying a new way to school
+ Cutting two inches off your hair
+ Quitting a team that takes people once a year
+ Telling a friend’s secret
> A route is back to normal tomorrow, hair in some months, and a team in a year. A secret never goes back in.
@order steps own
A decision has you stuck.
? Put these in order.
+ Ask if you could undo it
+ If you can, pick one and set a day to look at it again
+ Look at how it went
+ Keep it, or go back
> For things you can undo, trying is the cheapest way to find out.
@wrong slow own
? Which of these gets too much time?
= Forty minutes choosing a film
- A week thinking over a two-year phone contract ~ It’s hard to get out of. A week’s fine.
- A night’s sleep before an angry email ~ You can’t unsend it.
- Two visits before renting a room ~ You’ll live there for a year.
> If the film’s bad, you can turn it off. The others hold on to you.
@wrong free-app own
A game is free and you play it two hours a day.
? Which line about its cost is wrong?
- It costs the best other thing you’d do with two hours. ~ Right. That’s the cost.
- If the other thing is staring at a wall, it costs little. ~ True.
= It costs nothing, since it’s free.
- You may decide it’s worth it. ~ You may. Now you know the price.
> Hours are the one thing you can’t earn back.
@wrong good-enough own
? Which way of choosing goes wrong here?
- “It’s good, but is it better than my next choice?” ~ That’s the right question.
- “I can bring it back, so I’ll try it.” ~ Good. It can be undone.
= “It’s good, so I’ll take it.”
- “I can’t bring it back, so I’ll sleep on it.” ~ Good. It can’t be undone.
> Lots of things are good. Taking one means leaving the others.
@all when-fast own
? For which of these is it fine to decide quickly?
= Which of two shirts to wear today
= Whether to try a class you can drop in the first week
- Whether to quit a team that won’t take you back ~ That door shuts behind you.
- Whether to sign something you haven’t read ~ You may be held to it.
> Ask how long the choice will last, and if there’s a way back.
@all costs own
You spend Saturday helping a friend move.
? What did it cost you?
= The best thing you’d have done instead
- The other things you could have done, added up ~ You could only have done one.
- Nothing, since you weren’t paid and didn’t pay ~ You spent a Saturday.
- What the movers would have charged ~ That’s what your friend saved.
> It can be well worth it. It just isn’t free.
@choose small-test own
You wonder if you’d like living in a big city.
? What’s the best first step?
= Spend an ordinary week there
- Rent a place there for a year ~ That’s hard to undo, and you don’t know yet.
- Read ten lists of the best cities ~ They’re about other people’s taste.
- Wait until you’re sure ~ Waiting won’t tell you. Trying will.
> Find a small piece of the big choice that you can undo, and try that.`,
  }),
  skill({
    id: 'logic.sure', title: 'As sure as you should be', facts: 'calibration overconfident space wall ocean sound lightning bats iceberg water seasons states',
    idea: 'Saying “I’m 90% sure” is a claim you can test. Out of ten things you’re 90% sure of, about nine should turn out right. If only six do, you aren’t bad at facts. You’re too sure of yourself, which people often are. It’s a skill, and you get better by saying a number each time and looking back. 50% means it’s a coin toss to you, and that’s a perfectly good answer.',
    hint: 'If you had ten questions like this one, how many would you get?',
    example: `| You said | How many times | Right
| 50% | 10 | 5
| 70% | 10 | 7
| 90% | 10 | 6
> The first two rows are just right.
> In the last one, “90%” really meant about 60%. So next time it feels like 90, say 60 or 70.`,
    make: {
      sure: [
        ['product', (r) => {
          const a = r.int(13, 39), b = r.int(12, 29), p = a * b, near = Math.round(p / 50) * 50 + r.pick([-50, 0, 50]), line = near === p ? near + 50 : near
          return { ask: `${a} × ${b} is more than ${num(line)}.`, truth: p > line, look: 'Round both numbers and see which way that pushes it.', why: `${a} × ${b} = ${num(p)}.` }
        }],
        ['days', (r) => {
          const n = r.int(3, 12) * 1000, d = Math.floor(n / 24), line = Math.round(d / 25) * 25 + r.pick([-50, -25, 25, 50])
          return { ask: `${num(n)} hours is more than ${line} days.`, truth: n > line * 24, look: 'A thousand hours is a bit under 42 days.', why: `${num(n)} ÷ 24 is ${n % 24 ? 'about ' : ''}${num(Math.round(n / 24))} days.` }
        }],
        ['percent-of', (r) => {
          const p = r.pick([15, 35, 45, 65, 85]), n = r.int(5, 19) * 20, v = p * n / 100, line = Math.round(v / 10) * 10 + r.pick([-10, 0, 10]), at = line === v ? line + 10 : line
          return { ask: `${p}% of ${n} is less than ${at}.`, truth: v < at, look: 'Start from 10% or 50% of it.', why: `${p}% of ${n} is ${num(v)}.` }
        }],
      ],
      number: [
        ['expect', (r) => {
          const n = r.pick([10, 20, 50, 100]), pct = r.pick([60, 70, 80, 90])
          return { scene: { text: [`Someone is just as sure as they should be. They say “${pct}%” about ${n} different things.`] }, ask: 'About how many of those should turn out right?', num: count(n * pct / 100, 'of them'), slips: [[n, `Then they should have said 100%. At ${pct}%, expect some to be wrong.`], [n - n * pct / 100, 'That’s how many should turn out wrong.']], why: `${pct}% of ${n} is ${n * pct / 100}. If all of them came out right every time, they weren’t sure enough.` }
        }],
        ['gap', (r) => {
          const n = r.pick([20, 50]), said = r.pick([80, 90]), was = said - r.pick([10, 20, 30]), hit = n * was / 100
          return { scene: { rows: [['Said', `${said}% sure`], ['Times', `${n}`], ['Right', `${hit}`]] }, ask: 'How many percentage points too sure was this person?', num: count(said - was, 'points'), slips: [[n * said / 100 - hit, 'That’s how many answers. Turn it into a percent first.'], [was, 'That’s how often they were right.']].filter(([x]) => x !== said - was) as [number, string][], why: `${hit} of ${n} is ${was}%, and they’d said ${said}%.` }
        }],
      ],
    },
    items: `
@sure venus space
? Mercury is the closest planet to the Sun, and the hottest one.
= false
> It’s the closest, but Venus is hotter, about 870 degrees Fahrenheit. Its thick air holds the heat in.
@sure venus-day space
? On Venus, one turn of the planet takes longer than one trip around the Sun.
= true
> One turn is 243 Earth days, and a trip around the Sun is 225.
@sure wall wall
? You can see the Great Wall of China from the Moon with your own eyes.
= false
> You can’t see it from there. It’s hard to make out even from the space station.
@sure pacific ocean
? The Pacific Ocean is bigger than all the land on Earth put together.
= true
> It’s over 60 million square miles, more than all the continents together.
@sure sound-water sound
? Sound travels faster in water than in air.
= true
> It’s more than four times as fast: about 4,900 feet a second in water, and 1,100 in air.
@sure lightning lightning
? Lightning doesn’t strike the same place twice.
= false
> It does, and tall things get it most. The Empire State Building is hit about 23 times a year.
@sure bats bats
? Bats are blind.
= false
> They can see. Their eyes are small and good in very dim light.
@sure iceberg iceberg
? More than three quarters of an iceberg is under the water.
= true
> It’s about 90%.
@sure fresh water
? Most of the world’s fresh water is in lakes and rivers.
= false
> More than two thirds is locked up in ice, and most of the rest is under the ground.
@sure january seasons
? Earth is closest to the Sun in January.
= true
> It is, in the middle of the northern winter. Seasons come from the tilt of the Earth, not from how far away the Sun is.
@sure alaska states
? Alaska is more than twice the size of Texas.
= true
> About 665,000 square miles to 269,000.
@all good-sign calibration
? Which of these are signs that someone’s about as sure as they should be?
= Half of their “50%” answers are right, give or take
= Some of their “90%” answers are wrong
- They’re right every time they say “70%” ~ Then they could have said more than 70.
- They say “100%” a lot ~ Then every one of those has to be right.
> Being wrong now and then at 90% isn’t a failure. It’s what 90% means.
@all better-at calibration
? What helps you get better at knowing how sure to be?
= Write the number down before you find out
= Look back at how your 90s turned out
- Stay away from questions you might get wrong ~ Then you’d never learn where your 60s are.
- Say 50% for everything, to be safe ~ On things you know well, that’s not true either.
> You need a guess, a number, and a look back. Without the look back it’s just talk.
@wrong forecast calibration
The forecast said a 30% chance of rain, and it rained.
? Which reply is mistaken?
- It rains on about three of ten days like that. ~ Yes. That’s what 30% means.
= The forecast was wrong.
- One day can’t show if a forecast is good. ~ Right. You need many.
- Look at the other days they said 30%. ~ That’s how you’d check.
> It would be wrong if it rained on eight of ten “30%” days.
@wrong words own
? Which of these is the least use to someone who has to decide?
- “I’m 60% sure it opens at 9.” ~ Now they know to check.
- “It opened at 9 last week.” ~ That’s what you know, and no more.
- “It’s 9. I just called.” ~ That’s sure, with a reason.
= “It’ll be fine.”
> A number or a reason lets the other person decide how much to lean on you.`,
  }),
] }
