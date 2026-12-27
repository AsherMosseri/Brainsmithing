// Settling it: finding the one thing two people really disagree on, stopping
// at good enough, and telling what you know from what you've heard of. The
// photo prints, the bicycles and the study of explaining are real and have
// their sources. Everyone else in here is made up.

import { count, skill, usd, type Unit } from '../../plain/kit.ts'

const BUYS = [
  ['a backpack', 'it fits a laptop', 'Fits a laptop', 30, 80],
  ['headphones', 'they come with a spare cable', 'Spare cable', 20, 70],
  ['a desk lamp', 'it can be dimmed', 'Can be dimmed', 15, 50],
  ['a birthday present for a cousin', 'it can be returned', 'Can be returned', 10, 40],
] as const

export const SETTLE: Unit = { title: 'Settling it', skills: [
  skill({
    id: 'logic.crux', title: 'The one thing you disagree on', facts: 'crux own',
    idea: 'Two people can argue for an hour and agree on nearly everything. Look for the crux: the one line that would change a mind. Is it a fact? Go and check it. Is it a word that you each use your own way? Say it differently. Is it about what matters more? No fact settles that, so make a trade.',
    hint: 'What would have to change for one of you to say “oh, all right then”?',
    example: `| Ana | “Let’s take the train.”
| Ben | “No, the bus.”
| Both think | Cheap is good. Late is bad.
| Ana thinks | The bus is late a lot.
| Ben thinks | The bus is hardly ever late.
> It isn’t train against bus. It’s how often the bus is late.
> And that’s written down somewhere.`,
    items: `
@wrong fact-one own
Four arguments between friends.
? Which one could be settled by looking something up?
- Which of two songs is sadder ~ People hear it differently, and no list will say.
- If a trip should be fun or useful ~ That’s about what matters more to them.
= If the last bus leaves before the film ends
- If a cereal bar is “breakfast” ~ That’s about the word.
> Do these first. It’s a pity to argue about something that’s printed on a sign.
@wrong word-one own
? Which of these is an argument about a word?
- “It’s 5 miles.” “No, 7.” ~ That’s a fact. A map knows.
= “Chess is a sport.” “No, it isn’t.”
- “We should save the money.” “No, let’s spend it on the trip.” ~ That’s about what matters more.
- “It opened in May.” “No, in June.” ~ That’s a fact you can look up.
> They agree about everything that happens at a chess table. Ask what each one means by “sport”, and the argument’s nearly gone.
@wrong matters-one own
? In which of these do they agree on the facts, and want different things?
- “The road’s closed.” “No, it’s open.” ~ One of them has the facts wrong.
- “That isn’t a lake, it’s a pond.” ~ That’s about where one word stops and the next begins.
- “The blue tent has more room.” “No, the green one does.” ~ Measure them.
= “It costs more, and it’s quieter.” “I’d rather have the money.”
> No fact’s missing here. They could split the difference: quiet on some nights, cheap on others.
@choose pool own
Mia wants the pool open later at night. Theo says no. Mia thinks that few people come early. Theo thinks that nobody would come late. Both want it to be used more.
? What’s the crux?
= When people would come
- Whether pools are a good thing ~ Neither of them doubts it.
- Whether it should be used more ~ Both want that. It’s what they share.
- Who knows more about swimming ~ That’s about them. The pool doesn’t care.
> Open it late for two weeks and count. Then one of them can say, “All right, you had it.”
@all find-it crux
? Which questions help to find the crux?
= “What would make you change your mind?”
= “If it cost half as much, would you say yes?”
- “How can you think that?” ~ It sounds like a question. It’s a poke.
- “Shall we just agree to disagree?” ~ You may, later. First find out about what.
= “Which part of my reasons do you not buy?”
> Take out one reason at a time, and see if the answer changes. The one that changes it is the one.
@all if-not-crux crux
Lee says the club should meet on Mondays, “because the room’s free”. You find out that it isn’t, and Lee still wants Mondays.
? What do you know now?
= The room wasn’t Lee’s real reason
= There’s another reason, worth asking for
- Lee was lying ~ People often give the reason that’s easiest to say. They may not have noticed.
- Mondays are a bad idea ~ The real reason may be a very good one.
> “What else do you like about Monday?” gets you further than winning the one about the room.
@order dig-in own
You and a friend keep going around in circles.
? Put these in order.
+ Say what you both agree on
+ Say what each of you thinks that the other doesn’t
+ Ask which of those would change a mind if it turned out false
+ Go and check that one thing
> It turns “you against me” into “the two of us against a question”.
@wrong moved-crux crux own
Kai won’t lend Jo the good camera. “It could get wet.” Jo says it’ll stay in a dry bag, and Kai says yes.
? What was the crux?
- Whether Jo is careful ~ It never came up. Kai didn’t ask.
- Whether the camera’s a good one ~ Both of them think so.
- Whether friends should lend things ~ Kai was willing the moment the water was dealt with.
= Whether it could get wet
> One thing changed, and the answer changed with it. That’s how you know you’ve found it.
@order narrow own
Two friends try to say what they disagree about.
? Put these from the widest to the one they can settle tonight.
+ “We don’t agree about the trip.”
+ “We don’t agree about how to get there.”
+ “We don’t agree about taking the bus.”
+ “We don’t agree on whether the bus runs on Sundays.”
> The first could take all evening. The last takes one look at a timetable.
@choose trade own
Two friends share a room for a week. One wants it dark and quiet at 10. The other wants to talk until midnight. Neither has a fact wrong.
? What’s the most useful thing to do?
= Split it: quiet nights and late nights
- Look up how much sleep people need ~ The late one might agree with every word, and still want to talk.
- Argue until one of you gives in ~ By then it’s midnight, and nobody has slept or had a good talk.
- Work out who’s right ~ They want different things. Nobody’s wrong.
> When it’s about what matters to each of you, stop looking for a winner and look for a swap.
@wrong same-side own
Two people plan a garden. “We need a fence, or the rabbits will eat it all.” “A fence is ugly. Plant things that rabbits don’t like.”
? What do they already agree on?
- That a fence is worth how it looks ~ That’s the thing they differ on.
- That rabbits are nice to have around ~ Nobody said so.
= That the rabbits are the problem
- That gardens are too much work ~ They’re both planning one.
> Start there. Now it’s two ways to do one job, and they could try both on half a bed each.
@choose shift own
You’ve found the crux: is the climbing hall open on Sundays? You’d said yes, and your friend had said no. You look it up. It’s closed.
? What’s a good thing to say?
= “You were right. Bowling?”
- “Well, it should be open.” ~ Perhaps. The door’s still locked.
- “You were only lucky.” ~ Lucky or not, it’s closed. Now you’re arguing about luck.
- “I said it might be open.” ~ You said yes, and your friend was there.
> Three words and a new plan. That’s all it costs to change your mind.`,
  }),
  skill({
    id: 'logic.enough', title: 'Good enough, and stop', facts: 'satisfice closed own',
    idea: 'Looking longer costs something too: your time. So before you look, say what would be good enough. Take the first one that passes, and stop looking. You don’t have to find the best one. You need one that does the job. Afterward, it’s settled. A new fact can open it again. A nagging feeling isn’t a new fact.',
    hint: 'What did you say was enough? Does this one pass? Then you’re done.',
    example: `| Good enough | A backpack under $50 that fits a laptop
| Bag 1 | $62
| Bag 2 | $38, too small for a laptop
| Bag 3 | $44, fits a laptop
| Bags 4 to 90 | Not looked at
> Bag 3 passes, so you’re done.
> One of the other 87 may be a bit nicer. Finding it would cost the evening.`,
    make: {
      number: [
        ['first-pass', (r) => {
          const [what, need, head, lo, hi] = r.pick(BUYS), limit = r.int(Math.ceil(lo / 5) + 2, Math.floor(hi / 5) - 1) * 5, at = r.int(2, 4), n = 6
          // Before the first that passes, each one fails in one way. After it, one more passes, and it's cheaper.
          const rows = Array.from({ length: n }, (_, i) => {
            const pass = i === at || (i === n - 1), dear = !pass && r.bool(), price = i === n - 1 ? limit - r.int(6, 9) : dear ? limit + r.int(2, 15) : limit - r.int(1, 5)
            return { price, has: pass || dear }
          })
          const first = rows.findIndex((x) => x.price < limit && x.has) + 1, cheap = rows.findIndex((x) => !x.has && x.price < limit) + 1
          return {
            scene: { text: [`You need ${what}. Good enough is: under ${usd(limit)}, and ${need}. You look at them in this order.`], rows: [['Number', 'Price', head], ...rows.map((x, i) => [String(i + 1), usd(x.price), x.has ? 'Yes' : 'No'])] }, ask: 'Which number do you take?', num: count(first),
            slips: [[n, `It’s ${usd(rows[first - 1].price - rows[n - 1].price)} cheaper, and you’d have had to look at all of them. You were done at number ${first}.`], ...(cheap && cheap < first ? [[cheap, 'The price is fine. Check the other thing you asked for.'] as const] : [])],
            look: 'Go down the list, and stop at the first one that passes both.', why: `Number ${first} is the first one that passes both, so the looking’s over. The rest could be anything, and you don’t need them.`,
          }
        }],
        ['worth-looking', (r) => {
          const hours = r.int(2, 4), save = r.int(3, 9), pay = r.int(10, 16)
          return {
            scene: { text: [`You’ve found a used desk that will do. If you look for ${hours} more hours, you’ll probably find one like it for ${usd(save)} less. You could spend those hours on a job that pays ${usd(pay)} an hour.`] }, ask: 'How far behind would the looking leave you?', num: count(hours * pay - save, '$'),
            slips: [[hours * pay, `You did save ${usd(save)}. Take that off.`], [pay - save, `That’s for one hour. You’d look for ${hours}.`]],
            why: `${hours} × ${usd(pay)} = ${usd(hours * pay)}, less the ${usd(save)} you’d save, is ${usd(hours * pay - save)}. And if you’d spend the time resting, that’s worth something, too.`,
          }
        }],
      ],
    },
    items: `
@predict two-prints closed
Students in a photo class each chose one of their two best prints to keep. Some were told that they could swap it later. Others were told that it was final.
? A few days later, who liked their print better?
= The ones for whom it was final
- The ones who could swap ~ It sounds better to have a way out. It left them less happy with what they had.
- Both the same ~ That’s what other students guessed, too.
< The ones who couldn’t swap had come to like theirs more.
> With the door shut, they got on with liking it. So for small things, shut the door yourself.
@predict which-class closed
In a study like that one, people read about both ways: choose a poster and keep it, or choose one and be free to swap.
? Which did most people say they’d rather have?
= The one where you can swap
- The one where it’s final ~ That’s the one that made people happier. Few saw it coming.
- Nobody minded which ~ About two in three leaned the same way.
< About 66% wanted to be able to swap.
> People ask for the open door, and enjoy the shut one more.
@wrong reopen own
You bought a bike last week.
? Which is a reason to look at that choice again?
- You keep wondering about the blue one ~ That’s a feeling. The bike’s the same as it was.
- A friend has a different one ~ There are a lot of bikes. Yours still does the job.
- You saw an ad for a new one ~ There’ll be an ad next week, too.
= The maker says that its brakes are faulty
> That’s a new fact, and it changes what’s true about the bike. The others are only noise.
@all done-signs own
You’re writing a report. You said it’s done when it answers the question, names its sources and has been read through once.
? It does all three. Which are good next steps?
= Hand it in
= Go outside
- Read it through six more times ~ You said once. You chose that when your head was clear.
- Change the font, and see if it feels better ~ The font wasn’t on the list.
> You set the line before you started, and you’re over it. That’s what done looks like.
@wrong best-in-town own
You want lunch, and you’re in a new town for one day. There are 60 places.
? What’s a good way to choose?
- Read the reviews of all 60 ~ By then they’ve stopped serving lunch.
- Find the best one and go there ~ Nobody knows which that is. You’d be reading all day.
= Take the first one that’s open, cheap and smells right
- Skip lunch, since you can’t be sure ~ You don’t need to be sure. You need a sandwich.
> It isn’t giving up on a good lunch. It’s how you get one.
@order close-it own
You have to choose something, and there are lots of them.
? Put these in order.
+ Write down what would be good enough
+ Look at them one at a time
+ Take the first one that passes
+ Close the list, and do something else
> The line comes first. If you draw it while you’re looking, it moves.
@wrong too-low satisfice
? For which of these is “the first one that passes” a poor plan?
- A pencil case ~ It holds pencils. Nearly any will do.
- A film for tonight ~ If it’s dull, there’s another one tomorrow.
= Which of two surgeons will fix your knee
- A place to eat ~ You’ll eat again in a few hours.
> For a few big things that can’t be undone, it’s worth looking longer. Then you set a higher line, and you still stop when you reach it.
@all why-stop satisfice
? Why does it make sense to stop at good enough?
= The looking takes time that’s worth something
= You often can’t tell which one’s best, even at the end
- The first one is the best one ~ It may not be. It does the job, and that’s what you needed.
- Caring about quality is silly ~ Not at all. You set the line, and you can set it high.
> The idea has a name that’s half “satisfy” and half “suffice”: satisficing. The word is from 1956.`,
  }),
  skill({
    id: 'logic.know-how', title: 'Knowing it, and having heard of it', facts: 'depth bikes own',
    idea: 'You can see bikes all your life and get stuck drawing one. Knowing of a thing feels a lot like knowing how it works. To tell them apart, explain it in five steps, out loud or on paper. Where you get stuck is what to look up. That isn’t bad news. It’s a very short list of what to learn.',
    hint: 'Say it in steps. Where do you get stuck? And how did you come to know the rest?',
    example: `| “I know how a toilet flushes.” | 8 out of 10 sure
| Step 1 | You push the handle.
| Step 2 | Water runs from the tank into the bowl.
| Step 3 | And then it all goes down, because…
| So look up | What makes the bowl empty?
> You knew two steps, and now you know which one’s missing.
> One question is a lot quicker to answer than “how do toilets work?”`,
    items: `
@predict draw-bike bikes
People who don’t ride were asked to draw the pedals, the chain and the frame on a sketch of a bicycle.
? How many put the chain in a place where it couldn’t work?
= Nearly half
- Hardly any ~ Everybody has seen a bike. Seeing isn’t the same as noticing.
- Nearly all ~ It wasn’t that bad. More than half got it right.
< 44% got the chain wrong. Of people who ride, 6% did.
> Everyone had seen hundreds of bikes. The riders had needed to know where the chain goes.
@predict after-steps depth
Students said how well they understood things like a zipper. Then they wrote down, step by step, how each one works, and said again how well they understood it.
? What happened to their numbers?
= They went down
- They went up ~ Writing it out does help you learn. First it shows you the holes.
- They stayed the same ~ The writing changed something.
< They thought less of what they knew than before they’d tried to explain it.
> They knew just as much as before. Now they could see where it stopped.
@all where-it-works depth
This surprise, “I thought I knew that”, is strong for some kinds of knowing and hardly there for others.
? Where would you expect it?
= How a lock works
= Why the tide comes in
- The capital of France ~ You know it or you don’t, and you can tell at once.
- How to make toast ~ You’ve done it, step by step. There’s no hidden part.
> It’s strongest for how and why. There you can have the outside of it and miss the inside.
@wrong saw-it own
Four things Ida says about the fire in the old mill.
? Which one does Ida know at first hand?
- “It started in the kitchen.” ~ Who told Ida that? Ida came later.
- “They say that everyone got out.” ~ “They say” is a name for “I’ve heard”.
= “When I came by at 8, the roof was gone.”
- “I bet it was the wires.” ~ That’s a guess, and Ida says so.
> All four may be true. But if someone asks, only one of them is Ida’s to swear to.
@all sort-it own
? Which of these are ways of saying how you know?
= “I counted them.”
= “I read it on the box.”
= “I’m guessing, from the smell.”
- “It’s obvious.” ~ To whom? It tells you nothing about how.
- “Everybody knows that.” ~ That’s how a thing sounds when nobody has looked.
> With one of the good ones, the other person knows how hard to lean on it.
@choose test-it own
You think you’ve understood how a rainbow comes about.
? What’s the best quick test?
= Tell it to someone, step by step
- Read the page about it once more ~ It’ll feel even clearer. That’s the feeling you’re trying to test.
- Ask yourself if it makes sense ~ It does, as long as nobody asks the next question.
- Look at a photo of a rainbow ~ It’s pretty, and it won’t ask you anything.
> Wherever you say “and then it sort of…”, there’s your next thing to look up.
@wrong too-much own
? Which of these claims more than its speaker could know?
- “I saw smoke over the shed.” ~ They saw it, and they stop there.
- “The sign on the door says ‘closed’.” ~ That’s what the sign says. They don’t say it’s true.
- “I think it was about 8.” ~ “I think” and “about” tell you how far to trust it.
= “The dog next door did it, and everyone knows.”
> Try “How do you know?” on each one. Only that one has nothing to say back.
@wrong stuck-reply own
You’re explaining how a fridge gets cold, and you get stuck at step 3.
? Which thought is no help?
- “Step 3 is the one to look up.” ~ Yes. One question, not ten.
= “So I don’t understand anything.”
- “I’ve got the first two.” ~ You have, and they’re yours.
- “I’ll ask someone who has fixed one.” ~ Good. They’ll know that step by hand.
> You’re missing one step out of five. That’s all it says.
@order from-heard own
You’ve heard that bees dance to tell each other where the flowers are. You’d like to really know it.
? Put these in order.
+ Say what you think they do, in a few steps
+ Mark the step you can’t fill in
+ Look up that step
+ Say the whole thing again without looking
> Trying first makes the looking-up quick. You know what you’re looking for.
@order how-close own
“The gym’s closed today.” How do you know?
? From the weakest reason to the strongest, put these in order.
+ Someone said something like that
+ A friend who went last week thinks so
+ The gym’s own page says so, with today’s date
+ You’re standing at the door, and it’s locked
> Each one is a step nearer to the thing itself.
@choose heard-twice own
You’re sure that you know a fact. Then someone asks, “Where from?”, and nothing comes.
? What’s a fair answer?
= “I’ve only heard it.”
- “Then it’s false.” ~ It may be quite true. You’ve only lost the address.
- “I just know.” ~ That’s how it feels. It doesn’t help the one who’s asking.
- “From everywhere.” ~ That’s often one place, heard many times.
> It’s true, it’s quick, and the other person can decide whether to look.
@all what-counts own
? You’ve explained something to the end with no gaps. What do you know now?
= You can use it without the page in front of you
= The next question about it will be a better one
- There’s nothing left to learn about it ~ There’s always a next step down. You don’t need it today.
- You’re right about it ~ It holds together. Check one step against a source, and then you’ll know.
> Good enough for today, and you can stop there.`,
  }),
] }
