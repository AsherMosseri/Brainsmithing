// Rough numbers and plans: whether a number can be right, why rare things turn
// up all the time, why plans run late, and looking back from a failure that
// hasn't happened. The opera house and the study of reasons are real and have
// their sources. Everything else is made up.

import { count, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'

const JOBS = [
  ['A school play', ['Write the script', 'Learn the lines', 'Dress rehearsal'], ['Build the set', 'Paint the set'], 'Print tickets'],
  ['A robot arm', ['Draw the arm', 'Print the parts', 'Put it together'], ['Order the motor', 'Test the motor'], 'Label the wires'],
  ['A street party', ['Ask the city', 'Tell the street', 'Collect the names'], ['Find a band', 'Rent speakers'], 'Buy cups'],
  ['A short film', ['Write the scenes', 'Film them', 'Cut the film'], ['Find music', 'Fit the music'], 'Make a poster'],
] as const
/** Three chains of jobs: one of them is clearly the longest. */
function plan(r: { int: (a: number, b: number) => number; pick: <T>(x: readonly T[]) => T; bool: (p?: number) => boolean }) {
  const [title, long, two, one] = r.pick(JOBS), main = r.bool(0.65), a = [r.int(2, 5), r.int(2, 5), r.int(1, 3)], sumA = a[0] + a[1] + a[2]
  // The chain of two is either shorter by 2 days or more, or longer by 2 or more.
  const total = main ? r.int(3, Math.max(3, sumA - 2)) : sumA + r.int(2, 4), first = r.int(Math.ceil(total / 3), Math.floor(total * 2 / 3)), b = [first, total - first], c = r.int(1, 3)
  const rows = [['Job', 'Days', 'Waits for'], [long[0], String(a[0]), 'Nothing'], [long[1], String(a[1]), long[0]], [long[2], String(a[2]), long[1]], [two[0], String(b[0]), 'Nothing'], [two[1], String(b[1]), two[0]], [one, String(c), 'Nothing']]
  const end = Math.max(sumA, total), chain = main ? long : two, days = main ? a : b
  return { title, rows, end, chain, days, off: [...(main ? two : long), one], all: sumA + total + c, big: Math.max(...a, ...b) }
}

export const ROUGH: Unit = { title: 'Rough numbers and plans', skills: [
  skill({
    id: 'logic.rough', title: 'Could that number be right?', facts: 'own',
    idea: 'You can test a number with no source at all. Break it into pieces you can guess: how many people, how often, how much each. Multiply. You only want the right size, so being off by double is fine. If you get 500 and the claim says 5 million, one of you is badly wrong, and it’s worth a look.',
    hint: 'How many people, how often, how much each? Or share the big number out: how much is that for one?',
    example: `| Claim | “Our town of 20,000 throws out 5 million paper cups a day.”
| For one person | 250 cups a day
| More like it | 1 or 2 at most
> No search needed. Nobody uses 250 cups a day.
> Try 5 million a year: that’s 250 each, a bit under one a day. Maybe somebody mixed up the two.`,
    make: {
      number: [
        ['each', (r) => {
          const people = r.pick([20, 40, 50, 80, 200, 500]) * 1000, each = r.pick([3, 5, 12, 25, 40, 150]), total = people * each, [thing, per] = r.pick([['plastic bags', 'day'], ['text messages', 'hour'], ['pizzas', 'month'], ['bottles', 'day']] as const)
          return {
            scene: { text: [`“The ${num(people)} people of our city go through ${num(total)} ${thing} ${per === 'hour' ? 'an' : 'a'} ${per}!”`] }, ask: `Share it out. How many is that for one person, each ${per}?`, num: count(each),
            slips: [[each * 10, 'One zero too many. Cross off the same number of zeros from both.'], [each / 10, 'One zero too few. Cross off the same number of zeros from both.']],
            look: `Cross off three zeros from each: ${num(total / 1000)} for ${num(people / 1000)}.`, why: `${num(total)} ÷ ${num(people)} = ${each}. That’s a number you can picture. ${each >= 25 ? 'It’s worth asking where the claim came from.' : 'Now ask yourself if that sounds like anyone you know.'}`,
          }
        }],
        ['build', (r) => {
          const [who, some, thing, pack] = r.pick([['students', 'eat pizza at lunch on Fridays', 'slices', 'pizzas'], ['visitors', 'buy lemonade at the fair', 'cups', 'jugs'], ['neighbors', 'come to the cookout', 'hot dogs', 'packs']] as const), share = r.int(2, 5), each = r.int(2, 3), per = 8, packs = r.int(3, 12) * each, eaters = packs * per / each, people = eaters * share
          return {
            scene: { text: [`There are ${num(people)} ${who}. About 1 in ${share} ${some}, and they take about ${each} ${thing} each. There are ${per} ${thing} in ${pack === 'pizzas' ? 'a pizza' : pack === 'jugs' ? 'a jug' : 'a pack'}.`] }, ask: `About how many ${pack} is that?`, num: count(packs),
            slips: [[packs * per, `That’s how many ${thing}. Now put them in ${pack}.`], [people * each / per, `Only 1 in ${share} of them take any.`]],
            look: `First, how many people? Then how many ${thing}? Then how many ${pack}?`, why: `${num(people)} ÷ ${share} = ${num(eaters)} people. Times ${each} is ${num(eaters * each)} ${thing}, and ÷ ${per} is ${packs} ${pack}.`,
          }
        }],
      ],
      predict: [
        ['size', (r) => {
          const people = r.pick([10, 20, 40, 50]) * 1000, one = r.pick([5, 10, 20]), real = people / one, k = r.pick([-1, 0, 1]), claim = k > 0 ? real * r.pick([50, 100]) : k < 0 ? real / r.pick([50, 100]) : real * r.pick([0.8, 1.2, 1.5]), [thing, does] = r.pick([['coffees', 'buys a coffee'], ['bus rides', 'takes one bus ride'], ['bagels', 'buys a bagel']] as const)
          const right = k > 0 ? 1 : k < 0 ? 2 : 0, all = ['It’s about the right size', 'It’s much too big', 'It’s much too small'] as const
          return {
            scene: { text: [`A town has ${num(people)} people, and on a normal day about 1 in ${one} ${does}. Someone says: “That’s ${num(claim)} ${thing} a day.”`] }, ask: 'What do you make of that number?',
            options: all.map((t, i) => (i === right ? good(t) : opt(t, [`Work it out: ${num(people)} ÷ ${one}. The claim isn’t near it.`, `Work it out: ${num(people)} ÷ ${one}. Is the claim many times bigger?`, `Work it out: ${num(people)} ÷ ${one}. Is the claim many times smaller?`][i]))),
            then: `${num(people)} ÷ ${one} is ${num(real)}.`, why: k ? `The claim’s about ${num(k > 0 ? claim / real : real / claim)} times too ${k > 0 ? 'big' : 'small'}. Being off by double is fine. Being off by ${num(k > 0 ? claim / real : real / claim)} times isn’t.` : 'A rough guess can’t tell those two apart, and it doesn’t need to. The size is right.',
          }
        }],
      ],
    },
    items: `
@wrong shaky own
How many pizzas does a school of 600 eat in a year? You guess at four pieces.
? Which piece is the shakiest?
- “There are 600 students.” ~ You were told that one.
- “A pizza has 8 slices.” ~ It may be 6 or 10. That won’t hurt you much.
- “There are about 40 school weeks.” ~ It might be 36. That’s close.
= “Each one eats 3 slices a week.”
> It could be 1, and it could be 6. So if you check a single piece, check that one.
@all pieces own
You want a rough number for how many dogs live in your town.
? Which pieces would get you there?
= How many homes the town has
= About how many homes in 10 have a dog
- What a dog weighs ~ You’d need it for dog food. Here it doesn’t come in.
- How many dogs there are in the world ~ Then you’d have to know your town’s share, and you’d be back at the start.
> Homes, times the share with a dog, times a little more than one dog each.
@order rough-steps own
Someone says your city has 90,000 pizza shops.
? Put a quick test in order.
+ Say how many people live there
+ Guess how many people it takes to keep one shop busy
+ Divide, to get a rough number of shops
+ See if the claim is anywhere near it
> With a million people and 3,000 to a shop, you’d get about 300. No need to be exact: 90,000 isn’t close.
@choose too-far-out own
Your rough answer is 400. The real number turns out to be 650.
? How did you do?
= Fine, since it’s the right size
- Badly, since it’s off by 250 ~ For a number you built out of guesses, that’s close.
- Badly, since a guess is no use unless it’s exact ~ It already told you it wasn’t 40, and it wasn’t 40,000.
- You can’t tell without a calculator ~ 650 is less than twice 400. That’s all you need.
> A rough number’s job is to catch the wild ones. Less than double is a good day.
@wrong slip-of-size own
| Report | “The library lent 30 million books last year.”
| Town | 60,000 people
? Which reply uses its head?
- “It’s printed, so somebody checked it.” ~ Somebody typed it. That’s all you know.
- “Reading’s popular, so why not?” ~ Popular enough for 500 books each?
= “That’s 500 each. Did they mean 300,000?”
- “I’d need to visit the library to say anything.” ~ You can say a lot from your chair.
> 300,000 would be 5 books each. That’s a number you can believe. It’s easy to slip a couple of zeros.
@choose both-ends own
How long would it take to walk across your state? You really don’t know.
? What’s a good way to start?
= Name one too small and one too big
- Say “I have no idea” and leave it at that ~ You know it isn’t an hour, and it isn’t ten years. That’s already something.
- Guess one exact number, like 211 hours ~ It sounds good. Nobody could say where it came from, or how far off it may be.
- Ask three friends and use the middle answer ~ They’re guessing too. Give them something to go on.
> “More than two days, less than three months.” Now squeeze it from both ends.`,
  }),
  skill({
    id: 'logic.rare', title: 'Rare things happen all the time', facts: 'large own',
    idea: 'Something that happens to one person in a thousand happens to a thousand people in a city of a million. It’s rare for you, and it’s sure to happen to somebody. So when you hear an amazing story, don’t ask how likely it was for that one. Ask how many people could have been the one with the story.',
    hint: 'How many people, or how many tries, could have had this story?',
    example: `| Six days in a row | A stranger’s email says who’ll win tonight, and it’s right.
| What it feels like | The stranger knows something.
| Day 1 | 6,400 people got an email. Half were told one team, half the other.
| Each day after | Only the ones who’d been told right got another.
> After six days, 100 people have seen six right out of six.
> Someone had to. You’re only hearing from the end of the line.`,
    make: {
      number: [
        ['how-many', (r) => {
          const n = r.pick([100, 200, 500, 1000, 2000, 5000]), k = r.int(3, 40), all = n * k, [who, what] = r.pick([['people', 'finds money on the street'], ['runners', 'loses a shoe'], ['packages', 'goes to the wrong door'], ['callers', 'dials an old friend by mistake']] as const)
          return {
            scene: { text: [`On any day, about 1 of every ${num(n)} ${who} ${what}. There are ${num(all)} ${who}.`] }, ask: 'About how many times will it happen today?', num: count(k),
            slips: [[1, `That’s for ${num(n)} ${who}. How many times does that fit into ${num(all)}?`], [0, 'It’s rare for one of them. Count all of them.']],
            why: `${num(all)} ÷ ${num(n)} = ${k}. Each of those is a story for somebody. With this many ${who}, a day without one would be the strange thing.`,
          }
        }],
        ['tipster', (r) => {
          const k = r.int(3, 7), left = r.pick([5, 10, 20, 25, 50]), start = left * 2 ** k
          return {
            scene: { text: [`A trickster emails ${num(start)} people. Half are told “up”, half “down”. The next day only those who were told right get another email, half “up” and half “down”. It goes on like that.`] }, ask: `After ${k} days, how many people have seen ${k} right out of ${k}?`, num: count(left),
            slips: [[start / 2, 'That’s after one day.'], [left * 2, 'That’s one day too early. Halve it once more.']],
            look: 'Halve it once for each day.', why: `${Array.from({ length: k + 1 }, (_, i) => num(start / 2 ** i)).join(', ')}. Those ${left} would bet on the next one. The trickster knew nothing.`,
          }
        }],
        ['pairs', (r) => {
          const n = r.int(5, 30), pairs = n * (n - 1) / 2
          return {
            scene: { text: [`${n} people are in a room. Two of them find out that they were born in the same small town.`] }, ask: 'How many different pairs of people are there, that could have found that out?', num: count(pairs, 'pairs'),
            slips: [[n, 'That’s people. Each of them pairs up with all the others.'], [n * (n - 1), 'That counts each pair twice, once from each side.'], [n - 1, 'That’s the pairs with you in them. It could have been any two.']],
            look: `Each of the ${n} pairs with ${n - 1} others. How often does that count each pair?`, why: `${n} × ${n - 1} ÷ 2 = ${pairs}. That’s how many chances the room had. You’d have told the story about any one of them.`,
          }
        }],
      ],
    },
    items: `
@predict jam large
A printer jams once in every 100 pages, on average and by pure luck. You print 100 pages.
? What’s the chance that it jams at least once?
= About 63%
- About 1% ~ That’s for one page.
- 100% ~ Some runs of 100 get no jam, and others get two or three.
- About 50% ~ It’s a fair guess. It comes out a bit higher.
< About 63 runs in 100 have a jam in them, and about 37 have none.
> Something that’s unlikely each time gets likely when you keep on trying.
@wrong dream own
“I dreamed about my old teacher, and the next day we met!”
? Which reply forgets to count?
- “How many people do you dream about in a year?” ~ That’s how many chances there were.
- “How often do you meet someone and no dream came first?” ~ That’s the side that nobody tells stories about.
= “What are the odds? It has to mean something.”
- “It’s a good story anyway.” ~ It is! It doesn’t need to be a sign.
> Hundreds of dreams a year, and lots of people. One of them had to match some day.
@choose twice large
Someone in another state has won a lottery twice.
? What explains it best?
= Lots of people play, again and again
- They’d found a way to pick numbers ~ Then you’d expect them to win more than twice.
- The lottery’s fixed ~ It could happen, and a double winner doesn’t show it. You’d expect some by luck.
- They’d been owed some good luck ~ Luck doesn’t keep accounts.
> For one person you name in advance, it’s next to impossible. For somebody, somewhere, it’s only a matter of time.
@all count-chances own
Your phone rings just as you’re thinking of the one who’s calling.
? What would you need, to know how strange that is?
= The times you think of someone and no call comes
= The calls from people who weren’t on your mind
- What the call was about ~ It may be a great call. It doesn’t change the odds.
- Whether your friend felt it too ~ They’d remember it for the same reason you do.
> The hits stand out. You have to go and look for the misses.
@wrong record own
A drummer in a crowd of 50,000 fans catches three balls in one game.
? Which thought gets it right?
- “They must have paid someone.” ~ You’d need some sign of that.
- “It’s a one-in-a-million, so it can’t be true.” ~ One in a million, times all the seats in all the games.
= “With this many games and fans, somebody will.”
- “They’ll catch three next time.” ~ Luck doesn’t come along to the next game.
> You’d never bet on this fan on this day. You could bet on some fan, some day.
@all really-strange own
? Which of these would still be strange after you count the chances?
- Someone in the country is hit by lightning this year ~ With hundreds of millions of people, it would be strange if nobody were.
= You name the next four cards in a shuffled deck, on your first try
- In a school of 900, two people share a birthday ~ There are only 366 to go around.
- A coin tossed all year long comes up heads ten times in a row ~ In a year of tosses, it’ll happen again and again.
> You said it before it happened, and there was one try. That’s the test: named in advance, with nowhere to hide the misses.
@order amazing own
You hear a story that seems too strange to be luck.
? Put these in order.
+ Ask what would have made just as good a story
+ Count how many people or tries could have led to one
+ Work out how many such stories luck would make
+ Only then decide if this one needs another explanation
> Most amazing stories stop being strange at the second step, and stay good stories.`,
  }),
  skill({
    id: 'logic.late', title: 'Why plans run late', facts: 'late own',
    idea: 'A plan is done when its last piece is done. Pieces that wait for each other add up, and one slow one holds up all that come after. Being early somewhere else doesn’t help. So find the longest chain of waiting. That’s how long the plan takes. To finish sooner, shorten that chain. Your spare days belong at its end.',
    hint: 'Which jobs wait for which? Add up each chain. The longest one decides.',
    example: `| Job | Days | Waits for
| Draw the poster | 2 | Nothing
| Print it | 3 | The drawing
| Hang it | 1 | The printing
| Buy snacks | 1 | Nothing
> The chain is 2 + 3 + 1, so it takes 6 days. The snacks fit in anywhere.
> Buy the snacks twice as fast, and it still takes 6. Draw a day faster, and it takes 5.`,
    make: {
      number: [
        ['finish', (r) => {
          const p = plan(r)
          return {
            scene: { rows: p.rows, text: [`${p.title}. Jobs that don’t wait for each other can go on at the same time.`] }, ask: 'What’s the smallest number of days it can take?', num: count(p.end, 'days'),
            slips: [[p.all, 'That does them one after another. Some can go on side by side.'], [p.big, 'That’s only the longest job. Some jobs have to wait for it, or it waits for them.']],
            look: 'Follow each chain from “Nothing” to its end, and add up its days.', why: `The longest chain is ${p.days.join(' + ')} = ${p.end} days. Everything else fits in beside it.`,
          }
        }],
        ['spare', (r) => {
          const p = plan(r), spare = r.int(1, 5), have = p.end + spare
          return {
            scene: { rows: p.rows, text: [`${p.title}, due in ${have} days. Jobs that don’t wait for each other can go on at the same time.`] }, ask: 'If you start today, how many spare days do you have?', num: count(spare, 'days'),
            slips: [[have - p.big, 'You took off the longest job. Take off the longest chain.'], [0, 'Some of the jobs can go on side by side, so there’s room.']],
            look: 'How long is the longest chain?', why: `The longest chain takes ${p.days.join(' + ')} = ${p.end}. ${have} − ${p.end} = ${spare}. Anything on that chain can slip by ${spare} in all, and no more.`,
          }
        }],
      ],
      predict: [
        ['shorten', (r) => {
          const p = plan(r), at = r.int(0, p.chain.length - 1), x = p.off[0], y = p.off[p.off.length - 1]
          return {
            scene: { rows: p.rows, text: [`${p.title}. You can make one job a day shorter.`] }, ask: 'Which one makes the whole thing finish sooner?',
            options: r.shuffle([good(p.chain[at]), opt(x, 'It’s on a shorter chain. The long one still holds up the end.'), opt(y, 'Nothing waits for it, and it was never what you were waiting for.')]),
            then: `The longest chain has ${p.days.join(' + ')} = ${p.end} days, and “${p.chain[at]}” is on it.`, why: 'A day saved off the longest chain is a day saved. Anywhere else, it’s only a longer wait.',
          }
        }],
      ],
    },
    items: `
@predict opera late
A famous opera house in Sydney was planned to open in 1963, for 7 million dollars.
? When did it open?
= 1973
- 1964 ~ A year late would have been a good result.
- 1983 ~ Not that late. It took ten years more than planned.
< It opened ten years late, as a smaller version. It cost 102 million.
> The people behind it weren’t fools. Big plans have long chains, and each delay hands itself on.
@sure parts late
? Asked how long a whole job will take, people often say less than the parts add up to.
= true
> So write down the parts first and add them up. The total is usually a surprise.
@all left-out own
Someone plans a science video: write it, film it, cut it.
? Which jobs are missing that the plan will have to wait for?
= Charging the camera
= Asking for the lab for a day
= Doing one scene again after the sound went wrong
- Thinking of a name for the channel ~ It can happen at any time. Nothing waits for it.
> The jobs you forget aren’t big. They sit in the chain, and that’s enough.
@wrong spare-place own
You have two spare days in a ten-day plan.
? Which is the worst place for them?
- At the end ~ Good. Then whatever slips can use them.
- Right after the job you’re least sure of ~ That’s fair, if that job is on the longest chain.
- Before the thing that can’t move, like the show ~ Good. That’s the date you’re guarding.
= After a job that nothing waits for
> Spare time helps only where someone would be waiting.
@wrong early-snacks own
The posters are two days behind, and the show can’t happen without them. A friend has a free afternoon.
? What’s the best use of it?
- Set up the chairs now, to be ahead there ~ Being ahead with the chairs won’t bring the posters.
- Make the plan prettier, with colors ~ A nicer plan has the same chain in it.
= Help with the posters
- Start on next month’s show ~ It’ll keep. This one won’t.
> When things slip, look at the longest chain and nowhere else.
@order lay-out own
? Put these in order, to find out how long a plan takes.
+ Write down all the jobs
+ For each one, write what it has to wait for
+ Add up the days along each chain
+ Take the longest one, and put the spare days at its end
> Four lines on paper. You can’t hold the chains in your head, and you don’t have to.`,
  }),
  skill({
    id: 'logic.look-back', title: 'It’s gone wrong. Why?', facts: 'premortem own',
    idea: 'Before you start, jump ahead. Say that the plan has failed. Now write down why. More reasons come for a sure thing than for a maybe. Then choose two, by how likely each is and how much it would hurt. Do something about those today. Two, not twenty. After that, the list has done its job, and you start.',
    hint: 'It has failed. What happened? Fix the one or two that matter most, and start.',
    example: `| The plan | A bake sale, Saturday at noon
| Now it’s Sunday, and it flopped | It rained. Nobody had change for a $20. All five of us made brownies.
| Fix today | Ask for the covered walkway. Get $40 in small bills.
| Leave alone | The brownies. People like brownies.
> “What could go wrong?” gets a shrug. “It flopped. Why?” gets a list.
> Two fixes, and the list goes in the recycling.`,
    make: {
      predict: [
        ['costly', (r) => {
          const [plan, a, b, c, fa, fb, fc] = r.pick([
            ['A yard sale', 'It rains', 'The street’s closed that day', 'The sign has the wrong day', 'Borrow a tent', 'Ask the city about the street', 'Read the sign twice'],
            ['A car wash', 'The hose splits', 'Nobody sees you', 'The lot’s taken that day', 'Bring a second hose', 'Put up a sign', 'Call about the lot'],
            ['A school concert', 'The sound fails', 'The tickets don’t sell', 'Someone’s sick', 'Bring a spare cable', 'Start selling early', 'Have a second singer'],
          ] as const), k = r.shuffle([0, 1, 2]), sizes = r.pick([
            // The one in the middle on both comes out on top, or the rare one that ends the day, or the likeliest.
            () => [[r.int(4, 6) * 10, r.int(12, 16) * 10], [r.int(1, 2) * 10, r.int(17, 20) * 10], [r.int(7, 8) * 10, r.int(2, 4) * 10]],
            () => [[r.int(3, 4) * 10, r.int(3, 5) * 10], [r.int(1, 2) * 10, r.int(25, 30) * 10], [r.int(7, 8) * 10, r.int(1, 2) * 10]],
            () => [[r.int(4, 5) * 10, r.int(3, 5) * 10], [r.int(1, 2) * 10, r.int(17, 20) * 10], [r.int(7, 8) * 10, r.int(9, 12) * 10]],
          ])(), v = k.map((i) => sizes[i]), worth = v.map(([p, d]) => p * d / 100), best = worth.indexOf(Math.max(...worth)), names = [a, b, c], fixes = [fa, fb, fc]
          return {
            scene: { rows: [[plan, 'Happens', 'Would cost'], ...names.map((n, i) => [n, `${v[i][0]} times in 100`, usd(v[i][1])])], text: ['There’s time for one fix. All three take about as long.'] }, ask: 'Which fix is worth the most?',
            options: fixes.map((f, i) => (i === best ? good(f) : opt(f, v[i][0] < 30 ? 'It would cost a lot, but it doesn’t happen often enough. Multiply.' : v[i][0] > 60 ? 'It happens often, but it doesn’t cost enough when it does. Multiply.' : 'Multiply how often by how much. Another one comes out higher.'))),
            then: `Over 100 tries, that one costs ${usd(worth[best] * 100)}. The others cost ${worth.filter((_, i) => i !== best).map((x) => usd(x * 100)).join(' and ')}.`, look: 'Multiply how often by how much.', why: 'How bad and how often are two questions. It’s the two together that you’d pay for.',
          }
        }],
      ],
    },
    items: `
@predict asked-why premortem
In a study from 1989, some people were asked why something might happen. Others were told that it had happened, or was sure to, and to say why.
? What did being told it was certain change?
= They came up with more reasons
- They came up with fewer reasons ~ You might think that it closes the mind. It opened it.
- They came up with about as many ~ There was a clear gap, and a second try found it again.
< More reasons, both times. It made little difference if it was in the past or still to come.
> So say “it failed”, not “it might fail”. It’s a cheap way to a longer list, and you still have to choose from it.
@wrong too-long own
The list of reasons is done. It has 14 lines.
? Which next step wastes the most time?
- Mark the two that matter most ~ That’s the step that comes next.
- Do one thing about each of those two ~ That’s what the list is for.
- Start, and keep the list in a drawer ~ Fine. It has done its work.
= Go on until nothing could go wrong
> Something always could. Two fixes are plenty to begin with, and starting teaches you the rest.
@all useful-reasons own
A club trip to a cave is over, and it was a mess. That’s the game. Why was it a mess?
? Which reasons can you use?
= Nobody checked if the cave is open on Mondays
= Three people had no way home
- We had bad luck ~ With what? There’s nothing here to fix.
- It just didn’t work out ~ That says it again. It doesn’t say why.
> A good reason points at something you could do this week.
@choose which-two own
Your list for a talk: “I ran out of time. The screen didn’t work. A bear came in.”
? Which do you do something about?
= The time and the screen
- All three, to be safe ~ What would you do about the bear?
- The bear, since it’s the worst ~ It’s the worst, and it isn’t coming.
- Neither the screen nor the time, since it hasn’t happened ~ The screen is real, and a paper copy takes a minute.
> Both could really happen, both would hurt, and both are cheap to fix.
@order run-it own
A team is about to start a project.
? Put these in order.
+ Say it out loud: “It’s June, and it failed.”
+ Everyone writes down why, alone
+ Read them all out, one each in turn
+ Choose two to fix, and fix them
+ Start
> Writing alone comes before talking. Otherwise everyone writes what the first person said.
@order ask-why own
The game: your cardboard boat sank in the race. Keep on asking why.
? Put these in order, from what happened back to what you can fix.
+ The boat sank
+ Water came in along a seam
+ The glue there was still wet
+ The glue went on that same morning
> “It sank” is no help. “Glue it two days before” is something you can do.
@wrong quiet-one own
Before a big plan starts, the leader asks, “Any worries?” Nobody speaks.
? Which would get the most out of the group?
- “Come on, one of you has something.” ~ Now the one who speaks looks like the gloomy one.
- “Good, then that’s settled.” ~ Quiet isn’t the same as agreeing.
= “Say it failed. Write down why.”
- “Tell me later if you think of any.” ~ Few people will. They’ll think it’s too late, or too small.
> Now finding a problem is the job, so nobody has to be brave to name one.
@all when-worth own
? When is this worth ten minutes?
= Before a trip for thirty people
= Before you spend most of the club’s money
- Before choosing a sandwich ~ If it’s bad, you’ve lost one sandwich.
- After you’ve already begun on your two fixes ~ You’ve done it once. Now go.
> Save it for things that are big, or that you can’t take back. For the rest, just start.`,
  }),
] }
