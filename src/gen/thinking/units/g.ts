// Explaining it: choosing between stories, what a clue is worth, and moving a
// belief by a number. The two planets are real and have their source; every
// other case in here is made up.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { roughly, untied, whole } from '../slips.ts'

/** A clue, seen this often in 100 with the thing and this often in 100 without it. */
const CLUES = [
  ['a melon is ripe', 'Ripe ones', 'Others', 'sound hollow', 'smell sweet', 'have a yellow spot'],
  ['a used phone will last', 'Phones that lasted', 'Others', 'had a case', 'had their box', 'had one owner'],
  ['a trail is quiet', 'Quiet trails', 'Others', 'have a dirt lot', 'start uphill', 'have no map'],
  ['a letter is an ad', 'Ads', 'Other letters', 'have a window', 'say “you” on the front', 'have no name on them'],
] as const
/** What someone wants to know, the clue, and how a clue that isn't there is said. */
const DAYS = [
  ['mornings', 'the bus is late', 'late', 'on time', 'there’s fog', 'there’s no fog'],
  ['Saturdays', 'the pool is full', 'full', 'not full', 'the lot is packed by 10', 'the lot isn’t packed by 10'],
  ['games', 'the game goes long', 'long', 'not long', 'it’s tied at the half', 'it isn’t tied at the half'],
  ['prints', 'the print fails', 'fail', 'come out fine', 'the first layer looks rough', 'the first layer looks smooth'],
] as const

export const EXPLAIN: Unit = { title: 'Explaining it', skills: [
  skill({
    id: 'logic.explain', title: 'The better explanation', facts: 'explain neptune own',
    idea: 'Several stories can fit what happened. To choose, ask three things. Does it fit everything you saw, the odd bits too? How much does it have to make up? And does it tell you what else you’d find, so you can go and look? The best story so far is only that: the best so far.',
    hint: 'Does it fit the odd bits? What does it make up? What else should you find?',
    example: `| Seen | The office plant droops on Mondays and is fine by Tuesday.
| “It’s sick” | Then why is it fine on Tuesday?
| “Someone shakes it at night” | It fits, if you make up a someone.
| “Nobody waters it on weekends” | It fits Monday, and Tuesday too.
> The last story also says where to look: feel the soil on Sunday night.
> If the soil’s damp, that story’s out as well.`,
    items: `
@predict neptune neptune
In the 1840s the planet Uranus was drifting off the path it should have had. One astronomer’s story: a planet nobody has seen is pulling on it. The math said where that planet must be.
? What did people find when they looked there?
= A planet, close to the spot
- Nothing, for the next hundred years ~ That was a real risk. This story could have failed, and it didn’t.
- A planet, on the other side of the sky ~ Then the math would have earned no credit at all.
< Neptune was found in 1846, on the first night an observatory in Berlin looked, less than 1 degree from the spot.
> The story didn’t only fit what had been seen. It said where to look.
@predict vulcan neptune
Mercury was off its path too, by a little. The same astronomer told the same kind of story: a hidden planet near the Sun. It even got a name, Vulcan.
? How did that one end?
= It was never there
- It was found within a year ~ Some people thought they’d seen it. Nobody could show it again.
- It turned out to be a moon of Mercury ~ Mercury has no moon.
< In 1915 a new theory of gravity explained Mercury’s path with no extra planet.
> A kind of story that worked once still has to pass its own test.
@choose dry-roofs own
In the morning the street is wet. The parked cars are dry, and so are the roofs.
? Which story fits all of it?
= Someone cleaned the street
- It rained in the night ~ Then the cars and the roofs would be wet.
- The snow melted ~ It would have lain on the cars and the roofs as well.
- Fog came in from the river ~ Fog doesn’t choose the street and skip the cars.
> The dry cars are the odd bit. Any story has to fit those, too.
@all odd-bits own
The cookie jar is empty. A chair stands under the shelf. The lid’s back on the jar.
? What does “the dog did it” leave you to explain?
= The chair
= The lid
- The empty jar ~ A dog could manage that part very well.
- The missing cookies ~ Dogs like cookies. No trouble there.
> A story isn’t beaten by what it explains. Look at what’s left lying around.
@wrong patch own
“My blue pot makes seeds grow faster.” The seeds in the blue pot came up last.
? Which reply only patches the story?
- “Then I was wrong about the pot.” ~ That lets the result count.
- “Was the blue one in the shade?” ~ You can check that. It’s a real reason.
- “Let’s try ten pots of each color.” ~ That’s a better test.
= “You just didn’t believe in it.”
> A patch you can check is fine. This one can’t ever be checked, and it would save any story.
@choose parcel own
A package is two days late.
? Which story needs the least made up?
= It’s held up somewhere on the way
- The shop never sent it and lied about it ~ It could be. Now you need a shop that lies, and a reason.
- A neighbor took it and is keeping quiet ~ You’d need a delivery, a neighbor, and a plan.
- Someone else has the same name and got it ~ It happens. It needs a second person you have no sign of.
> Start with the story that asks for the fewest extras. Then check it with the tracking number.
@all tell-apart own
A lamp keeps flickering. It’s either a loose bulb, or trouble in the whole house.
? What would help you tell which?
= Whether the other lamps flicker too
= Whether it stops with the cooled bulb screwed in tighter
- How bright the lamp is ~ It would be just as bright in both stories.
- How long you’ve had it ~ An old lamp fits both.
> Look for something that one story says you’ll see and the other says you won’t. Switch the lamp off and let the bulb cool first. If the whole house flickers, tell an adult, who can call an electrician.
@wrong simplest explain
“The simplest explanation is the true one.”
? Which reply goes wrong?
- “It’s a good one to try first.” ~ It is. It’s often the easiest to check.
- “It has to fit everything first.” ~ Yes. A simple story that misses the chair is no good.
- “New facts can make the longer one better.” ~ They can, and that isn’t rare.
= “So once I have a simple one, I’m done.”
> Simple is a tiebreaker. It counts when two stories fit equally well.
@wrong no-story own
The bread didn’t rise.
? Which of these explains nothing?
- “The yeast was old.” ~ That’s a reason, and you can read the date on the pack.
- “The kitchen was cold that day.” ~ That’s a reason. Try a warmer spot.
= “It just didn’t want to rise.”
- “I left out the sugar.” ~ It may not be the cause, but you could test it.
> It says the same thing again in more words. You know no more than before, and there’s nothing to try.
@order find-out own
Something odd has happened, and you want to know why.
? Put these in order.
+ Write down what you saw, odd bits too
+ Think of a few stories that could fit it
+ Ask what else you’d find if each one were so
+ Go and look
+ Keep the story that’s still standing
> With only one story in your head, everything you find seems to fit it. So get a few before you look.
@order sock own
A sock is missing after the wash.
? From the story that makes up the least to the one that makes up the most, put these in order.
+ It’s inside the sleeve of a sweater
+ Someone took it by mistake, with their own things
+ Someone took it on purpose, to annoy you
+ Someone takes one sock from each home on the street
> First there’s only a sweater. Then you need a person, then a reason, and then a whole career. Look in the sleeves.
@wrong print own
A 3D print came loose from the bed three times. It happened only near the window, and only in the evening.
? Which story leaves the odd bits out?
- “Cold air comes in there after sunset.” ~ It fits the window and the evening.
= “The plastic’s no good.”
- “Someone opens that window after school.” ~ It fits both, and you could ask.
- “The heat goes off at six, and it’s coldest there.” ~ It fits both.
> Bad plastic would fail anywhere, at any hour. The pattern is the best clue you have.
@all good-story explain
? What makes one explanation better than another?
= It fits the facts that seem not to belong
= It tells you something new that you can go and check
- It’s the one you thought of first ~ First is just first.
- It’s more exciting ~ That makes it fun to tell. It doesn’t make it likelier.
= It needs fewer things you have no sign of
> And if two are still level, you don’t have to choose yet. You can say so.`,
  }),
  skill({
    id: 'logic.clue', title: 'What a clue is worth', facts: 'own',
    idea: 'A clue helps only if you’d see it more often under one story than under the other. Muddy shoes fit “I was gardening”. They fit “I ran in the rain” as well, so they can’t choose. Ask how often you’d see it if it’s so, and if it isn’t. How many times as often? That’s what the clue is worth.',
    hint: 'How often would you see it if it’s so? And if it isn’t?',
    example: `| The question | Will this used bike hold up?
| The clue | “It shines!”
| Bikes that held up | 9 in 10 were shiny when sold
| Bikes that didn’t | 8 in 10 were shiny when sold
> 9 in 10 sounds like strong support. Now look at the other line.
> Sellers polish the bad ones too. The shine tells you next to nothing.`,
    make: {
      number: [
        ['times', (r) => {
          const [what, yes, no, clue] = r.pick(CLUES), k = r.int(2, 8), b = r.int(2, Math.floor(96 / k)), a = b * k
          return {
            scene: { text: [`Someone wants to know if ${what}.`], rows: [[`${yes} that ${clue}`, `${a} in 100`], [`${no} that ${clue}`, `${b} in 100`]] }, ask: 'How many times as often do you see the clue when it’s so?', num: count(k, 'times'),
            slips: [[a - b, 'That’s how many more. Ask how many times as many.'], [a, 'That’s one of the two numbers. A clue is worth what the two are worth side by side.']],
            why: `${a} ÷ ${b} = ${k}. ${k >= 5 ? 'That’s a strong clue.' : 'That’s some help, and it leaves plenty of room to be wrong.'}`,
          }
        }],
      ],
      predict: [
        ['stronger', (r) => {
          const [what, yes, no, x, y] = r.pick(CLUES), big = r.int(7, 9) * 10, low = r.int(3, 4) * 10, often = r.bool(0.35), flip = r.bool()
          // One clue is seen nearly as often without the thing, and the other hardly ever is: mostly the rarer of the two.
          const common = [x, often ? low : big, often ? low - 10 : big - r.int(1, 3) * 10] as const, rare = [y, often ? big : low, (often ? big : low) / r.pick([5, 10])] as const, [first, second] = flip ? [rare, common] : [common, rare], say = (c: readonly [string, number, number]) => `They ${c[0]}`
          return {
            scene: { text: [`Someone wants to know if ${what}. How many of 100 show each clue:`], rows: [['The clue', yes, no], ...[first, second].map(([c, a, b]) => [say([c, a, b]), String(a), String(b)])] },
            ask: 'Which clue tells you more, when you see it?',
            options: [first, second].map((c) => (c === rare ? good(say(c)) : opt(say(c), `You’d see it either way: ${c[1]} in 100, and ${c[2]} in 100.`))),
            then: `${rare[1]} against ${rare[2]} is ${num(rare[1] / rare[2])} times as often. ${common[1]} against ${common[2]} isn’t even twice.`, look: 'Divide the first number of each clue by the second.',
            why: 'How often you see it when it’s so is only half. A good clue is rare when it isn’t so.',
          }
        }],
        ['favors', (r) => {
          const [one, two, clue] = r.pick([['The fox', 'The dog', 'digs under the fence'], ['Bo', 'Mika', 'leaves the light on'], ['The day crew', 'The night crew', 'stacks the chairs'], ['The red printer', 'The gray printer', 'smudges the edge']] as const), low = r.int(1, 4) * 10, gap = r.pick([-1, 0, 1]), a = gap > 0 ? low * 2 : low, b = gap < 0 ? low * 2 : low
          const right = gap > 0 ? 0 : gap < 0 ? 1 : 2, options = [one, two, 'It can’t say'].map((t, i) => (i === right ? good(t) : opt(t, right === 2 ? 'Compare the two numbers again. Neither is ahead.' : i === 2 ? 'The two numbers differ, so it leans one way.' : 'That one does it less often.')))
          return {
            scene: { rows: [[`${one} ${clue}`, `${a} days in 100`], [`${two} ${clue}`, `${b} days in 100`]], text: ['It was one of the two, and to begin with, one is as likely as the other. Now you see the sign.'] }, ask: 'Which one does the sign point to?', options,
            then: gap ? `One does it ${a > b ? a : b} days in 100, and the other ${a > b ? b : a}.` : `Both do it ${a} days in 100.`, why: gap ? 'It points one way without settling it. It could still be the other, which does it too, only less often.' : 'It fits both just as well. So it may be interesting, but it’s no clue to this.',
          }
        }],
      ],
    },
    items: `
@all driver own
Two people drive the same car: Bo, who’s tall, and Mika, who isn’t. Both have a key.
? Which clues help tell who drove it last?
= The seat’s pushed all the way back
= The radio’s on a station only Mika likes
- It was unlocked with a key ~ They both have one.
- It’s parked in its usual spot ~ Either of them would put it there.
> A clue has to be likelier with one of them than with the other.
@choose best-cafe own
You want to know if a café is any good.
? Which clue is worth the most?
= Most people who eat there come back
- It has a sign that says “Best in town” ~ A bad one could hang up the same sign.
- It’s open every day but Sunday ~ Plenty of bad ones are open then as well.
- It has a new coat of paint ~ Paint costs about the same for a good one and a bad one.
> You’d rarely see that with bad food. The others you’d see either way.
@wrong app-reads own
An app says: “You sometimes doubt a choice, and you’re loyal to your friends.” It claims to have read your personality.
? Which reply finds the weak spot?
- “It’s right about me, though.” ~ It is. That’s how it gets you.
- “How long did it take?” ~ Fast or slow, the line would be the same.
= “Would it fit anyone else here?”
- “I’d rather hear something nicer.” ~ Then it would fit even more people.
> If it fits nearly everyone, it isn’t a clue about you.
@order book own
Did Sam read the book?
? From the clue that’s worth least to the one that’s worth most, put these in order.
+ The library has a copy
+ Sam has it checked out
+ Sam can tell you how it ends
+ Sam can tell you what a small character whispers in chapter 9
> Each one is harder to come by without reading it. You could hear the ending from a friend. Hardly anyone would tell you about the whisper.
@wrong no-hair own
Was the dog on the sofa? When it’s been there, it nearly always leaves hair. There’s no hair.
? Which reply is mistaken?
- “Then it probably wasn’t.” ~ That’s what the missing hair is worth.
= “No hair can’t tell us anything.”
- “Did someone clean the sofa?” ~ Good. That’s the other way to get a clean one.
- “With a dog that never sheds, it wouldn’t help.” ~ Right. Then you’d see no hair either way.
> When you’d expect to see something, not seeing it is a clue too.
@all weak own
? When is a clue worth little?
= You’d see it just as often if the story were false
= It’s the same clue again, from someone who heard it from you
- It’s small ~ Small is fine. One hair can settle it.
- It surprises you ~ Often those are the good ones. You wouldn’t have seen it otherwise.
> Size and drama don’t count. What counts is how it splits the two stories.
@wrong reference own
A new helper gives you three names to call. All three say the helper’s great.
? Which thought gets the clue right?
- “Three out of three, so I’m certain.” ~ Who chose the three?
- “Friends lie, so the helper’s bad.” ~ You’d hear “great” about a good helper too.
- “Next time I’ll ask for five names.” ~ The helper would choose those as well.
= “A bad helper could find three, too.”
> It’s a nice thing to hear, and it would sound about the same for a helper who isn’t great.`,
  }),
  skill({
    id: 'logic.update', title: 'Moving by the right amount', facts: 'natfreq own',
    idea: 'New evidence should move you by as much as it’s worth. Picture 100 cases. How many are so, before you know anything? How many of those would show the clue? How many of the others would? Now keep only the ones with the clue. That’s where you stand. The next clue starts from there. Up a bit, down a bit.',
    hint: 'Picture 100. Keep only the ones that show the clue. How many of those are so?',
    example: `| 100 days like this | It rains on 20
| Dark at noon | 16 of those 20
| Dark at noon | 16 of the other 80, too
| So, when it’s dark at noon | 32 days, and it rains on 16
> You go from 20% to 50%. That’s a big move for one clue.
> And “it’s dark, so it’ll rain” is still wrong half the time.`,
    make: {
      number: [
        ['now', (r) => {
          const [many, what, yes, no, clue] = r.pick(DAYS), has = r.pick([10, 20, 25, 40, 50]), rest = 100 - has, [hit, wrong] = untied(() => [r.int(Math.ceil(has * 0.6), has), r.int(Math.max(2, Math.ceil(rest * 0.06)), Math.floor(rest * 0.3))] as const, ([x, y]) => [x, x + y]), now = whole(hit, hit + wrong)
          return {
            scene: { rows: [[`Of 100 ${many}`, `${has} ${yes}, ${rest} ${no}`], [`Of those ${has}`, `${hit} with the clue: ${clue}`], [`Of the other ${rest}`, `${wrong} with the clue`]] }, ask: `This time ${clue}. What’s the chance that ${what}, to the nearest percent?`, num: count(now, '%'),
            slips: [[has, 'That’s where you were before the clue.'], [whole(hit, has), `That starts from the ${has}. You’re starting from the clue.`], [hit, `Divide by all of the ${hit + wrong} that show the clue.`]],
            look: `How many of the 100 show the clue? Of those, how many are among the ${has}?`, why: `${hit} + ${wrong} = ${hit + wrong} show the clue, and ${hit} ÷ ${hit + wrong} is ${roughly(hit, hit + wrong)}. You came from ${has}%.`,
          }
        }],
        ['without', (r) => {
          const [many, what, yes, no, clue, none] = r.pick(DAYS), has = r.pick([20, 25, 40, 50]), rest = 100 - has, [hit, wrong] = untied(() => [r.int(Math.ceil(has * 0.6), has - 2), r.int(Math.ceil(rest * 0.06), Math.floor(rest * 0.3))] as const, ([x, y]) => [has - x, 100 - x - y]), left = has - hit, others = rest - wrong, now = whole(left, left + others)
          return {
            scene: { rows: [[`Of 100 ${many}`, `${has} ${yes}, ${rest} ${no}`], [`Of those ${has}`, `${hit} with the clue: ${clue}`], [`Of the other ${rest}`, `${wrong} with the clue`]] }, ask: `This time ${none}. What’s the chance that ${what}, to the nearest percent?`, num: count(now, '%'),
            slips: [[has, 'That’s if the missing clue told you nothing. It does tell you something.'], [whole(hit, hit + wrong), 'That’s with the clue. This time it isn’t there.'], [0, 'It can happen without the clue as well. How often?']],
            look: 'Count only the ones without the clue, in both groups.', why: `Without the clue there are ${left} and ${others}. ${left} ÷ ${left + others} is ${roughly(left, left + others)}. No clue is news too: you came down from ${has}%.`,
          }
        }],
        ['again', (r) => {
          // After the first clue so many are left on each side. The second clue keeps a share of each.
          const [a, b, p, q] = untied(() => { const books = r.pick([10, 20, 30]); return [books, r.pick([20, 30, 40].filter((n) => n !== books)), r.pick([80, 90]), r.pick([10, 20])] as const }, ([m, n, s, t]) => [m * s, m * s + n * t]), x = a * p / 100, y = b * q / 100, now = whole(x, x + y)
          return {
            scene: { text: ['Is the package a book? One clue is in already, and this is what fits it.'], rows: [['Books that fit so far', String(a)], ['Others that fit so far', String(b)], ['New clue: it’s flat and heavy', `true of ${p}% of the books and ${q}% of the others`]] }, ask: 'It’s flat and heavy. What’s the chance now that it’s a book, to the nearest percent?', num: count(now, '%'),
            slips: [[whole(a, a + b), 'That’s where the first clue left you. Now use the second.'], [p, 'That’s how many books are flat and heavy. Some of the others are too.']],
            look: `How many of the ${a} books are left? And how many of the ${b} others?`, why: `${x} books and ${y} others are left. ${x} ÷ ${x + y} is ${roughly(x, x + y)}. The first clue had you at ${whole(a, a + b)}%.`,
          }
        }],
      ],
    },
    items: `
@choose echo own
You’re 60% sure the game is on. A friend says, “I heard it’s on.” It turns out they heard it from you.
? How sure should you be now?
= 60%
- 70% ~ You’d be counting your own guess as news.
- 85% ~ It feels like a second voice. It’s an echo.
- 99% ~ Nobody has checked anything yet.
> It has to come from somewhere other than you to move you.
@choose turned-around own
You and a friend both start at 50%. You get a good sign first, and then a bad one. Your friend gets the same two the other way around.
? Where should the two of you end up?
= In the same place
- You higher, since yours began well ~ That’s the first thing you heard still pulling.
- Your friend higher, since theirs ended well ~ The latest thing is just the latest.
- Nowhere, since the two cancel out ~ Only if they’re equally strong. They may not be.
> The clues are worth what they’re worth, in any order.
@wrong unmoved own
Did the bus leave already? Four people were 50% sure. A driver who was just there says it did.
? Whose new number shows that it wasn’t used?
- “90%. A driver would know.” ~ That’s a good-sized step for a good source.
- “80%. It might have been another bus.” ~ They moved, and they kept a reason not to go further.
- “95%. I heard it pull out, too.” ~ They have two clues.
= “Still 50%. It either left or it didn’t.”
> Two ways it could be doesn’t mean both are as likely.
@wrong too-far own
You’re 90% sure the museum opens at 9. A site that hasn’t changed since 2015 says 10.
? Which reply overdoes it?
- “Down to 80%. I’ll look at the museum’s own page.” ~ A small step for a weak clue, and then a better one.
= “Then I don’t know a thing about it.”
- “That’s an old site, so I hardly move.” ~ Fair. Old hours are weak evidence.
- “If the museum’s page says 10, I’ll switch.” ~ Good. You’ve said what would do it.
> One weak clue should cost you a little, not all of it.
@all no-fuss own
A friend shows you that you had it wrong.
? Which replies change your mind and leave it at that?
= “Oh, that’s new to me. Then it’s Thursday.”
= “I had 8. With that, I’d say 6.”
- “I’m so stupid.” ~ You went by what you had. Now you have more.
- “That’s what I meant all along.” ~ Then nobody learns what moved you, and that’s the useful part.
> It takes a line. Then you go on with the better number.
@all add-up own
Several weak clues all point the same way.
? What’s true?
= Together they can be strong, if each comes from its own source
= Five people who read one post are one clue
- Weak clues are worth nothing ~ Each one moves you a little. Little steps get somewhere.
- The last one counts the most ~ When you heard it doesn’t change what it’s worth.
> Ask where each one started. Then add up the ones that didn’t start in the same place.
@sure plain-counts natfreq
? Medical students got more problems like these right with plain counts, like “9 of 10”, than with percents.
= true
> In one study it was 45% right with counts and 7% with percents. So turn the percents into people first.
@order count-it own
You have a hunch, and a clue comes in. You want a number.
? Put these in order.
+ Picture 100 cases, and count how many are so
+ Of those, count how many would show the clue
+ Of the others, count how many would show it anyway
+ Divide the first count with the clue by both counts together
> The third step is the one people skip, and it’s where the surprises come from.`,
  }),
] }
