// Does it follow? Valid against true, an "if" run backward, all, some and none,
// and a word that changes its meaning on the way. Part two of Clear thinking
// starts here. Everyone and everything in here is made up, except the card
// puzzle a source is named for.

import { count, good, opt, skill, type Option, type Unit } from '../../plain/kit.ts'

const FOLLOWS = ['It follows, and both reasons are true', 'It follows, but a reason is false', 'It doesn’t follow, though both reasons are true', 'It doesn’t follow, and a reason is false'] as const
const THINGS = [['box', 'heavy', 'a red tag'], ['jar', 'full', 'a blue lid'], ['locker', 'broken', 'a strip of tape'], ['bag', 'sold', 'a green string'], ['seat', 'taken', 'a paper card'], ['bike', 'fixed', 'a white ribbon'], ['crate', 'open', 'a chalk mark'], ['door', 'locked', 'a yellow light']] as const
/** The three things to say about a second fact, with the right one marked. */
const three = (all: readonly [string, string, string], right: 0 | 1 | 2, why: readonly [string, string, string]): Option[] => all.map((t, i) => (i === right ? good(t) : opt(t, why[i])))
const cap = (s: string): string => s[0].toUpperCase() + s.slice(1)

type Says = (a: string, b: string, c: string, one: (x: string) => string) => string
/** All, no or some of A are B; the same of B and C, or all C are B; then whether any A is C: 0 at least one, 1 none, 2 can't tell. */
const PAIRS: readonly (readonly ['all' | 'no' | 'some', 'all' | 'no' | 'some' | 'back', 0 | 1 | 2, Says])[] = [
  ['all', 'all', 0, (a, b, c, one) => `Every ${one(a)} is ${b}, and every ${one(b)} is ${c}.`],
  ['all', 'no', 1, (a, b, c, one) => `Every ${one(a)} is ${b}, and no ${one(b)} is ${c}.`],
  ['all', 'some', 2, (a, b, c) => `The ones that are ${b} and ${c} might be ${a}, or might be others.`],
  ['some', 'all', 0, (a, b, c, one) => `Take one ${one(a)} that’s ${b}. Every ${one(b)} is ${c}, so that one is.`],
  ['no', 'back', 1, (a, b, c, one) => `Every ${one(c)} is ${b}, and no ${one(a)} is.`],
  ['some', 'some', 2, (a, b, c) => `The ones that are ${a} and ${b} needn’t be the ones that are ${b} and ${c}.`],
  ['all', 'back', 2, (a, b, c) => `Both the ${a} and the ${c} ones are ${b}. They could be the same ones, or not share any.`],
  ['no', 'no', 2, (a, b, c) => `Neither the ${a} nor the ${c} ones are ${b}. That says nothing about the two together.`],
]
const LOOKS = [['boxes', 'box', 'blue', 'heavy', 'open'], ['bikes', 'bike', 'old', 'red', 'broken'], ['shirts', 'shirt', 'striped', 'long', 'on sale'], ['books', 'book', 'thick', 'new', 'on loan'], ['cups', 'cup', 'green', 'chipped', 'dirty']] as const

export const FOLLOW: Unit = { title: 'Does it follow?', skills: [
  skill({
    id: 'logic.follows', title: 'True isn’t enough', facts: 'valid own',
    idea: 'An argument can fail in two ways. A reason can be false. Or the reasons are fine, and the conclusion still doesn’t come out of them. To check the second, pretend every reason is true. Can you still picture the conclusion being false? Then it doesn’t follow. It may even be true. These reasons just don’t show it.',
    hint: 'Pretend the reasons are true. Can you still picture the conclusion being false?',
    example: `| Reason | Every bus on Route 9 is blue.
| Reason | This bus is blue.
| So | This is a Route 9 bus.
> Keep both reasons, and picture a blue bus on Route 4. Nothing rules it out.
> So it doesn’t follow, even if you turn out to be right about the bus.`,
    make: {
      predict: [
        ['numbers', (r) => {
          const [big, small] = r.pick([[10, 5], [6, 3], [9, 3], [8, 4], [12, 6], [20, 10]] as const), forward = r.bool(), swap = forward && r.bool(0.4)
          // "Every multiple of 10 is a multiple of 5" is true. Turned around it's false, and that's only used where the rest follows from it.
          const [a, b] = swap ? [small, big] : [big, small], says = forward ? a : b, end = forward ? b : a
          const n = says * r.int(3, 9) + (r.pick([0, 0, 1]) ? 1 : 0), second = n % says === 0, sound = !swap && second
          const right = (forward ? 0 : 2) + (sound ? 0 : 1)
          const force = forward ? 'Take both reasons as true. Then the conclusion has to be true as well.' : 'Take both reasons as true. The conclusion can still be false.', check = sound ? 'Both reasons are true. Try them out.' : 'One of the reasons is false. Try them both out.'
          const facts = [swap ? `${small} is a multiple of ${small} and not of ${big}` : `every multiple of ${big} is a multiple of ${small}`, `${n} ${second ? 'is' : 'isn’t'} a multiple of ${says}`]
          return {
            scene: { text: [`“Every multiple of ${a} is a multiple of ${b}. ${n} is a multiple of ${says}. So ${n} is a multiple of ${end}.”`] }, ask: 'What’s true of this argument?', options: FOLLOWS.map((t, i) => (i === right ? good(t) : opt(t, i >> 1 === right >> 1 ? check : force))),
            then: `${cap(facts[0])}, and ${facts[1]}.`, look: 'First pretend both reasons are true. Then check them.',
            why: forward ? `If both reasons were true, ${n} would have to be a multiple of ${end}. That’s all “it follows” means.` : `A multiple of ${b} needn’t be a multiple of ${a}. So the conclusion could be false with both reasons true.`,
          }
        }],
      ],
    },
    items: `
@wrong which-leap own
? Take every reason as true. Which argument doesn’t follow?
- “All these lockers have a number. This is one of them. So it has a number.” ~ Try to picture one of them with no number. The first reason won’t let you.
- “It’s in the bag or in the car. It isn’t in the bag. So it’s in the car.” ~ There are two places, and one of them is out.
= “Good cooks taste as they go. Lee tastes everything. So Lee’s a good cook.”
- “It’s Tuesday. The play’s in three days. So it’s on Friday.” ~ Count it: Wednesday, Thursday, Friday.
> Picture someone who tastes all the time and still burns the rice. Both reasons hold, and the conclusion doesn’t.
@wrong so-line own
Four lines from a report on the school play.
? Which “so” doesn’t follow?
- “The hall holds 80 and we sold 95 tickets, so not everyone fits.” ~ 95 people can’t get into 80 places.
- “You have to be 16 to run the lights, so our 15-year-old can’t.” ~ 15 is under 16. That’s all it needs.
- “It starts at 7 and lasts two hours, so it ends at 9.” ~ That’s only adding.
= “Last year’s play was too long, so this one will be.”
> You can picture a long one last year and a short one this year with no trouble at all.
@choose ant valid
“Every insect has eight legs. An ant is an insect. So an ant has eight legs.”
? Where does it go wrong?
= One of its reasons is false
- An ant isn’t an insect ~ It is one. That part’s fine.
- The conclusion doesn’t follow ~ It does. If the reasons were true, an ant would have eight legs.
- Nowhere, so it’s a good argument ~ Count an ant’s legs. There are six.
> Insects have six legs. The steps from the reasons to the conclusion are perfectly good.
@choose penguins valid
“Some birds can’t fly. Penguins are birds. So penguins can’t fly.”
? The conclusion is true. Is the argument a good one?
= No, since “some” doesn’t say which birds
- Yes, since the conclusion is true ~ It’s true, and these reasons don’t show it. Try the same words with robins.
- Yes, since both of the reasons are true ~ They’d be just as true with robins in place of penguins, and robins fly.
- No, since penguins aren’t really birds ~ They are birds.
> “Some birds can’t fly. Robins are birds. So robins can’t fly.” It has the same shape, and it’s false.
@all picture own
“Everyone in the band can read music. Noor can read music. So Noor’s in the band.”
? Which pictures show that it doesn’t follow?
= Noor sings in a choir and has never met the band
= Noor reads music, and left the band last year
- Noor’s the band’s drummer, and reads music ~ Here the conclusion is true. You need a picture where it’s false.
- The band’s singer can’t read music ~ That breaks a reason. You have to keep both of them true.
> Keep the reasons and break the conclusion. One picture like that is enough.
@all ride own
| Sign | No one under 12 may ride.
| The line | Everyone in it is over 14.
? Which of these follow?
= No one in the line is under 12
= No one in the line is 13
- Everyone in the line may ride ~ Being under 12 is one reason to be turned away. There may be others, like height.
- The ride is for teenagers ~ Nothing says that a 40-year-old can’t ride.
> The sign says who can’t. It never says who can.
@choose false-end valid
An argument follows, step by step. Then its conclusion turns out to be false.
? What does that tell you?
= At least one of its reasons is false
- Each of its reasons is false ~ One bad one is enough to do it.
- It can’t have followed after all ~ It can follow perfectly and start from something false.
- Whoever made it was lying ~ They may have believed each word.
> That’s what makes arguments useful even when they come out wrong. They tell you where to look.
@order check own
You’re handed an argument. Put these in order, so that you do no work you don’t need.
? What comes first?
+ Find the conclusion: what does it want you to believe?
+ List the reasons it gives
+ Pretend they’re all true, and try to picture the conclusion false
+ If you can’t, go and check whether the reasons are true
> If it doesn’t follow, true reasons wouldn’t save it. So you can skip the checking.
@order ferry own
Four thoughts on a trip, all mixed up.
? Put them in order, so that each one follows from the one before.
+ The ferry’s two hours late
+ So we won’t reach the station before 6
+ The last train goes at 5, so we’ll miss it
+ So we need a place to sleep tonight
> Take out any one, and the one after it has nothing to stand on.
@wrong rescue own
“Cheap tools break. This saw broke. So it was cheap.”
? Which reply points at the gap?
- “How much did it cost?” ~ That checks the conclusion. The gap’s still there, whatever the price.
= “Expensive ones break too.”
- “Not all cheap tools break.” ~ Maybe not. But let that reason stand, and the conclusion still doesn’t come out.
- “I like that saw.” ~ It’s sad about the saw, and it doesn’t touch the argument.
> Keep both reasons, and picture an expensive saw that broke. That’s the gap.`,
  }),
  skill({
    id: 'logic.backward', title: '“If” run backward', facts: 'converse cards own',
    idea: '“If it rained, the street’s wet.” Now the street’s wet. Did it rain? Maybe. A burst pipe would do it too. An “if” runs one way. There’s one safe turn: the street’s dry, so it didn’t rain. “If A, then B” gives you “no B, so no A”. It never gives you “B, so A”.',
    hint: 'What else could have made the second half true?',
    example: `| Rule | If a box is over 20 pounds, it gets a red tag.
| A box of 26 pounds | It has a red tag.
| A box with no tag | It’s 20 pounds or less.
| A box with a red tag | You can’t tell.
> Boxes with glass in them might get a red tag as well. The rule never said they don’t.`,
    make: {
      predict: [
        ['one-way', (r) => {
          const [thing, adj, mark] = r.pick(THINGS), at = r.int(0, 3), seen = [`It’s ${adj}.`, `It isn’t ${adj}.`, `It has ${mark}.`, `It doesn’t have ${mark}.`][at], about = at < 2
          const right = ([0, 2, 2, 1] as const)[at]
          return {
            scene: { rows: [['Rule', `If a ${thing} is ${adj}, it has ${mark}.`], [`This ${thing}`, seen]] }, ask: about ? `Does it have ${mark}?` : `Is it ${adj}?`,
            options: three(['Yes', 'No', 'You can’t tell'], right, ([
              ['', 'The rule says what one like this has.', 'The rule settles this one. Read it from the first half to the second.'],
              [`The rule is about ones that are ${adj}. This isn’t one.`, `The rule doesn’t say that the others can’t have ${mark}.`, ''],
              [`Something else could have put ${mark} there. The rule only starts from “${adj}”.`, `One that’s ${adj} would look just like this.`, ''],
              [`One that’s ${adj} would have ${mark}.`, '', `Say it is ${adj}. Then what would you see? You don’t see it.`],
            ] as const)[at]),
            then: [`The rule says so.`, `The rule says nothing about ones that aren’t ${adj}.`, `One that isn’t ${adj} may have ${mark} for another reason.`, `If it were ${adj}, it would have ${mark}.`][at],
            why: ['That’s the way an “if” runs: from the first half to the second.', '“If A, then B” leaves you free to have B without A.', 'That would be running the “if” backward.', 'No B, so no A. That’s the one safe way to turn an “if” around.'][at],
          }
        }],
        ['only', (r) => {
          const [thing, adj, mark] = r.pick(THINGS), at = r.int(0, 3), seen = [`It’s ${adj}.`, `It isn’t ${adj}.`, `It has ${mark}.`, `It doesn’t have ${mark}.`][at], about = at < 2
          const right = ([2, 1, 0, 2] as const)[at]
          return {
            scene: { rows: [['Rule', `Only ${adj} ${plural(thing)} have ${mark}.`], [`This ${thing}`, seen]] }, ask: about ? `Does it have ${mark}?` : `Is it ${adj}?`,
            options: three(['Yes', 'No', 'You can’t tell'], right, ([
              ['“Only” keeps the others out. It doesn’t say that each of these has it.', 'The rule lets it have one. It doesn’t say whether it does.', ''],
              [`The rule keeps ${mark} for the ${adj} ones.`, '', 'The rule settles this one. Read “only” again.'],
              ['', `Then one that isn’t ${adj} would have ${mark}, and the rule would be broken.`, 'The rule settles this one. Read “only” again.'],
              ['Nothing says so. One that isn’t would look the same.', `It could be ${adj} and not have it. The rule doesn’t promise it to all of them.`, ''],
            ] as const)[at]),
            then: [`It may. The rule doesn’t say that all the ${adj} ones do.`, `Only the ${adj} ones do, and this isn’t one.`, `Only the ${adj} ones have that.`, `It could be ${adj} and still not have ${mark}.`][at],
            why: `“Only ${adj} ones have it” is the same as “if it has it, it’s ${adj}”. “Only” turns an “if” around.`,
          }
        }],
      ],
      number: [
        ['check', (r) => {
          const [thing, adj, mark] = r.pick(THINGS), [a, na, m, nm] = [r.int(2, 9), r.int(1, 9), r.int(2, 9), r.int(1, 9)]
          return {
            scene: { rows: [['Rule', `If a ${thing} is ${adj}, it has ${mark}.`], [`Known to be ${adj}`, String(a)], [`Known not to be ${adj}`, String(na)], [`Known to have ${mark}`, String(m)], [`Known not to have ${mark}`, String(nm)]] },
            ask: `One thing is known about each ${thing}. How many must you look at to be sure that none breaks the rule?`, num: count(a + nm),
            slips: [[a + m, `One that has ${mark} can’t break the rule, whatever else it is.`], [a, `One without ${mark} breaks the rule too, if it turns out to be ${adj}.`], [a + na + m + nm, 'Some of them can’t break it. Leave those.']],
            look: `What does one that breaks the rule look like? It’s ${adj}, and it doesn’t have ${mark}.`, why: `Only one that’s ${adj} and doesn’t have ${mark} breaks it. That could be any of the ${a}, or any of the ${nm}: ${a} + ${nm} = ${a + nm}.`,
          }
        }],
      ],
    },
    items: `
@all cards cards
Four cards lie on a table. Each has a number on one side and a color on the other. You see 3, 8, blue and red. The rule: if the number is even, the other side is blue.
? Which must you turn over to test the rule?
- The 3 ~ The rule says nothing about odd numbers.
= The 8
- The blue one ~ An odd number behind it breaks nothing. The rule never said odd ones can’t be blue.
= The red one
> The red card can break the rule: there may be an even number behind it. When this was first tried, in 1966, fewer than 1 in 10 people got it.
@all front-seat cards
The rule: if you ride in front, you’re 12 or over. You’re checking a bus, and you know one thing about each person.
? Whom do you need to ask?
= Someone in front, age unknown
- Someone in the back, age unknown ~ The rule is about the front.
= A ten-year-old, seat unknown
- A 15-year-old, seat unknown ~ They may sit wherever they like.
> It’s the puzzle with four cards again, and now it feels easy. In studies, most people got a version about the age for drinking.
@wrong backward-one converse
? Which one runs its “if” backward?
- “If it’s frozen, it’s cold. It’s frozen. So it’s cold.” ~ That’s the way it runs.
= “If the app crashed, the screen’s black. It’s black. So it crashed.”
- “If it’s a square, it has four sides. It has three. So it isn’t one.” ~ No B, so no A. That’s the safe turn.
- “If the lamp’s green, it’s charged. It’s green. So it’s charged.” ~ That’s the way it runs.
> A phone that’s switched off has a black screen, too.
@choose free-entry converse
Members get in free. Ro got in free.
? What do you know about Ro?
= Not enough to say
- Ro’s a member ~ Members do get in free. So might children, or anyone on a Tuesday.
- Ro isn’t a member ~ Nothing here says so.
- Ro sneaked in ~ That’s a story. Nothing here points to it.
> The rule tells you what happens to members. It doesn’t say that nobody else gets in free.
@all only-members own
“Only members can vote.”
? Which of these say the same thing?
= If you can vote, you’re a member
= If you aren’t a member, you can’t vote
- If you’re a member, you can vote ~ Not said. Members under 16 might have to wait.
- Every member votes ~ Being allowed to isn’t the same as doing it.
> “Only” keeps the others out. It doesn’t promise that all the insiders get in.
@wrong lamp converse
“If the fuse blew, the lamp’s out.” The lamp’s out.
? Which reply jumps?
- “It could be the fuse. It could be the bulb.” ~ That leaves both doors open.
- “Is anything else on that fuse out?” ~ A good way to tell the two apart.
- “Try the lamp in another room.” ~ If it works there, it isn’t the lamp.
= “It’s the fuse, then. I’ll buy one.”
> A dead bulb makes the same dark room. One more look costs less than the wrong part.
@word robin own
If it’s a robin, it’s a bird. It isn’t a bird.
? So it isn’t a…
= robin
& a robin
- bird ~ You were told that. What does it rule out?
> No B, so no A. It works each time, however little you know about birds.
@word door own
If the door’s open, the light’s on. The light’s off.
? So what’s the door? One word.
= closed
& shut
& not open
- open ~ If it were, the light would be on.
> You never looked at the door. The light told you.
@choose promise own
“If you finish by 5, I’ll drive you.” You didn’t finish by 5, and you got a ride.
? Was the promise broken?
= No, it only said what happens if you do
- Yes, since you didn’t finish ~ The promise says nothing about that case. It left room for a kind driver.
- Yes, since the ride was only for finishing ~ That’s “only if”. It wasn’t said.
- You can’t tell without the exact time ~ You know it was after 5. That’s enough here.
> The one way to break it is to finish by 5 and get no ride.`,
  }),
  skill({
    id: 'logic.some', title: 'All, some and none', facts: 'middle own',
    idea: '“All” falls to a single case. Find one white crow, and “all crows are black” is done. “Some” is the other way around: a single case is enough to prove it. So hear which one was said before you argue. And the opposite of “all” isn’t “none”. It’s “not all”: there’s at least one that isn’t.',
    hint: 'What’s the smallest thing that would prove it false?',
    example: `| Said | Every shop on Main Street opens on Sunday.
| You walk by on Sunday | 14 open, 1 shut
| Now you know | Not every shop opens on Sunday.
| You don’t know | Whether the next street is the same
> One shut door beats “every”, however many open ones there are.
> And “no shop opens on Sunday” is just as false.`,
    make: {
      predict: [
        ['sets', (r) => {
          const [many, one, a, b, c] = r.pick(LOOKS), [p, q, right, say] = r.pick(PAIRS), word = { all: 'All of', no: 'None of', some: 'Some of' } as const
          const is = (x: string, y: string, w: 'all' | 'no' | 'some') => `${word[w]} the ${x} ${many} are ${y}.`
          const front = (x: string, what: string) => (x.includes(' ') ? `${what} ${x}` : `${x} ${what}`)
          const line2 = q === 'back' ? `All of the ${front(c, many)} are ${b}.` : is(b, c, q)
          return {
            scene: { text: [`A store has ${many} of each sort: ${a}, ${b} and ${c}.`, is(a, b, p), line2] }, ask: `Is any ${a} ${one} ${c}?`,
            options: three(['At least one is', 'None is', 'You can’t tell'], right, ['Can you picture it with none? Then it isn’t forced.', 'Can you picture it with one? Then it isn’t ruled out.', 'Draw three circles, in any way that fits. This part comes out the same each time.']),
            then: say(a, b, c, (x) => front(x, one)),
            look: 'Draw a circle for each sort. Where are you free to put the third circle?', why: right === 2 ? 'Both pictures fit what you were told, so nothing you were told can choose.' : 'However you draw the circles, that part comes out the same. That’s what makes it certain.',
          }
        }],
      ],
      number: [
        ['sink', (r) => {
          const n = r.int(12, 40), k = n - r.int(2, 9), [thing, does] = r.pick([['lights', 'work'], ['chairs', 'are safe'], ['pens', 'write'], ['tickets', 'are real']] as const)
          return {
            scene: { text: [`“At least ${k} of these ${n} ${thing} ${does}.” You test them one by one.`] }, ask: 'How many have to fail before the claim is false?', num: count(n - k + 1),
            slips: [[n - k, `With ${n - k} bad ones, ${k} are left. That’s still “at least ${k}”.`], [1, `One bad one would sink “all ${n}”. This claim gave itself some room.`], [k, 'That’s how many good ones it promises.']],
            why: `${n} − ${k} = ${n - k} may fail, and the claim stands. One more, ${n - k + 1}, and only ${k - 1} are left.`,
          }
        }],
        ['both', (r) => {
          const n = r.pick([20, 25, 30, 40]), a = r.int(Math.ceil(n * 0.6), n - 3), b = r.int(Math.ceil(n * 0.55), n - 4), [x, y] = r.pick([['play a sport', 'play music'], ['walk to school', 'bring lunch'], ['have a sister', 'have a pet']] as const)
          return {
            scene: { text: [`In a group of ${n}, ${a} ${x} and ${b} ${y}.`] }, ask: 'At least how many must do both?'.replace('do both', x.startsWith('have') ? 'have both' : 'do both'), num: count(a + b - n),
            slips: [[Math.min(a, b), 'That’s the most it could be. How far apart can you push the two?'], [0, `Try to keep them apart. ${a} and ${b} don’t fit into ${n} without sharing.`]],
            look: `Give the ${b} to people who aren’t among the ${a} first. How many are left over?`, why: `${n - a} don’t ${x}. Even if all of them ${y}, that leaves ${b} − ${n - a} = ${a + b - n} who must be in both.`,
          }
        }],
      ],
    },
    items: `
@all opposite own
“Everyone finished the race.” You find out that’s false.
? What do you know now?
= At least one person didn’t finish
- Nobody finished ~ That’s a much bigger claim. One person giving up is enough to make “everyone” false.
- Most people didn’t finish ~ It could be most. It could be one.
- One person didn’t finish, and the rest did ~ It could be one. It could be forty.
> The opposite of “everyone” is “not everyone”. How many is another question.
@all locks own
“Every bike in this rack has a lock.”
? Which would show that it’s false?
= One bike in the rack without a lock
- Fifty bikes in the rack with locks ~ They fit the claim. They can’t sink it, and can’t quite prove it.
- A bike without a lock across the street ~ It isn’t in this rack.
- A lock in the rack with no bike ~ The claim’s about bikes.
> One is all it takes, if it’s one the claim is about.
@all keys own
“Some of these ten keys open the shed.” You’ve tried three, and none did.
? What’s true?
= The claim could still be right
= Seven more misses would sink it
- The claim’s false ~ You’ve seen three of ten.
- The claim’s right, since seven are left ~ They’re left to try. Nobody knows about them yet.
> “Some” takes one key to prove and all ten to sink.
@wrong some-not own
A report says: “Some of the phones in our test got hot.”
? Which line doesn’t that tell you?
- At least one got hot. ~ That’s just what “some” says.
- The test had phones in it. ~ It says so.
= Some of them stayed cool.
- It doesn’t give a number. ~ It doesn’t, and that’s worth noticing.
> If every phone got hot, the sentence would still be true. Ask how many there were, and how many got hot.
@wrong falls own
? Which claim can one dog prove false?
- “Some dogs can skate.” ~ One dog can prove that. To prove it false, you’d need to look at all of them.
- “Most dogs like snow.” ~ One that hates it still leaves room for “most”.
- “A few dogs climb trees.” ~ One that can’t doesn’t touch it.
= “No dog can open a fridge.”
> Show one dog, one fridge and a missing sausage, and it’s over.
@order knock own
Four claims about a string of 30 lights.
? From the easiest to prove false to the hardest, put these in order.
+ All 30 of them work
+ At least 25 of them work
+ More than half of them work
+ At least one of them works
> It takes 1 dead light, then 6, then 15, then all 30. The less a claim says, the harder it is to break.
@wrong usually own
“Cats land on their feet.” Your cat just didn’t.
? Which reply helps least?
- “Do you mean all cats, or most?” ~ Good. In everyday talk, “cats” often means “most cats”.
= “One didn’t, so none do.”
- “Then it isn’t true of every cat.” ~ Right, and that’s all one cat can show.
- “How often do they miss?” ~ That’s the question that’s left.
> One cat sinks “all”. It hardly dents “usually”.
@wrong same-bag middle
“Climbers wear these gloves. Jules wears these gloves. So Jules climbs.”
? Which reply shows what’s wrong?
- “Are they good gloves?” ~ It doesn’t matter to whether Jules climbs.
- “Not every climber wears them.” ~ That’s about a reason. Let it stand, and the conclusion still doesn’t follow.
= “Gardeners wear them too.”
- “Jules might climb.” ~ Jules might. The question is whether the gloves show it.
> Two groups that share a pair of gloves don’t have to share anything else.`,
  }),
  skill({
    id: 'logic.two-jobs', title: 'One word, two jobs', facts: 'equivocation theory own',
    idea: 'A word can change its meaning halfway through an argument and look just the same. “It’s a free country, so the ride should be free.” First it’s about what you may do, then about money. When an argument feels slick, find the word it turns on. Say it another way each time it comes up. Does it still follow?',
    hint: 'Find the word it turns on. Say it another way each time.',
    example: `| Said | “You have a right to say it. So you’re right to say it.”
| “A right to” | Nobody may stop you.
| “Right to” | It’s the good thing to do.
| Said again | “Nobody may stop you. So it’s the good thing to do.”
> With the long versions in, the “so” has nothing holding it up.`,
    items: `
@word light equivocation
“Feathers are light. Light goes through glass. So feathers go through glass.”
? Which word changes its meaning?
= light
- glass ~ It’s the same glass both times.
- feathers ~ They’re feathers from start to end.
> First it means “not heavy”. Then it means what comes out of a lamp.
@word sharp own
“Sharp things should be kept away from children. The new teacher is sharp.”
? Which word would take this somewhere silly?
= sharp
- new ~ It’s only used once.
- children ~ They’re the same children.
> A sharp knife cuts. A sharp teacher is quick.
@word hard own
“Hard things take practice. This rock is hard. So this rock takes practice.”
? Which word changes its meaning?
= hard
- practice ~ It means the same both times.
- rock ~ It’s one rock.
> “Not easy”, and then “not soft”. Put those in, and the joke falls apart.
@choose law own
“Laws can be changed by a vote. Gravity is a law. So gravity can be changed by a vote.”
? What’s gone wrong?
= “Law” means two different things in it
- Gravity isn’t a law at all ~ People do call it one. It’s the kind you can’t break.
- No law can be changed by a vote ~ Many can. That’s how a lot of them are made.
- Not enough people would vote for it ~ They could all vote for it, and the apple would still fall.
> One kind tells people what to do. The other tells you what things do.
@choose theory theory
“It’s only a theory, so it’s only a guess.”
? Someone says that about germs making people sick. What’s the best reply?
= “In science, a theory has been tested a lot.”
- “No, it isn’t a theory at all. It’s true.” ~ It’s both. In science a theory can be as solid as anything gets.
- “A guess can turn out to be right too.” ~ It can, and that gives away too much. This one isn’t a guess.
- “You’re no scientist.” ~ Neither are most of us. It says nothing about germs.
> In everyday talk a theory is a hunch. In science it’s an explanation with a lot of evidence behind it.
@wrong natural own
A label says: “100% natural, so it’s good for you.”
? Which reply finds the slide?
- “How much does it cost?” ~ Good to know, and it’s another question.
- “Who wrote the label?” ~ Worth asking, but it isn’t what the word’s doing.
- “I don’t like the taste.” ~ That’s about you and the taste.
= “Poison ivy is natural, too.”
> “Natural” first means “found in nature”. Then it’s made to mean “good”.
@wrong step-back equivocation
Four things Dale said about chess, in one talk.
? Which line is the small one that Dale steps back to when asked for proof?
- “Chess makes you a genius.” ~ That’s the big one, and it’s hard to back up.
- “Every school should make it a rule, since it makes geniuses.” ~ That leans on the big one.
= “I only mean that it makes you think a bit.”
- “As I’ve shown, it makes you a genius.” ~ Now Dale’s back on the big one. Only the small one was defended.
> It’s two claims that take turns. Ask which one is on the table, and stay with it.
@all steady own
? In which of these does the word in “so” keep its meaning?
= “The bank’s shut on Sundays. It’s Sunday. So the bank’s shut.”
- “It’s a cool jacket, so it’ll keep you cool.” ~ First it’s good-looking. Then it isn’t warm.
= “This bag’s light, so it’s easy to lift.”
- “They play in the park, so they’re players for the city.” ~ Children on swings play. Players have a team.
> Swap in the long version. If the sentence still makes sense, the word stayed put.
@all normal own
“It’s normal for a screen to crack when it’s dropped. Things that are normal are fine. So a cracked screen is fine.”
? What could “normal” mean in there?
= That it happens a lot
= That it’s as it should be
- That it’s cheap to fix ~ Nobody said a word about the price.
- That it’s flat ~ That’s a meaning from geometry. It isn’t used here.
> It starts as “happens a lot” and ends as “as it should be”. Lots of things happen a lot and aren’t fine.
@wrong nothing equivocation
“Nothing beats pizza. A dry cracker beats nothing. So a dry cracker beats pizza.”
? What happened?
- Someone doesn’t like pizza ~ Then they wouldn’t have started like that.
- Crackers are better than people think ~ Not by this argument.
- The first line is false ~ Let it be true. The conclusion still doesn’t come out.
= “Nothing” does two jobs
> “Nothing beats pizza” means that no food does. “Beats nothing” means it’s better than an empty plate.
@order untangle own
An argument sounds right, and you don’t trust it.
? Put these in order.
+ Find the word it turns on
+ Write what it means the first time
+ Write what it means the second time
+ Read it again with your two versions in place of the word
> If the two versions are the same, the trouble’s somewhere else.
@all ways-out own
Two friends argue about whether the new café is “good”. One means the food. The other means the prices.
? What would help?
= Each says what they mean by “good”
= Talk about the food and the prices one at a time
- Vote on whether it’s good ~ You’d be counting votes on two different questions.
- Look up “good” in a dictionary ~ It’ll have both meanings, and twenty more.
> They may agree about everything except which thing the word was for.`,
  }),
] }

function plural(thing: string): string { return /x$/.test(thing) ? `${thing}es` : `${thing}s` }
