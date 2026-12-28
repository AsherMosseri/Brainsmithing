// What a text shows: the fact that backs a claim, the number in a table that
// does, and the end of an argument. The tables in made questions are made up.

import { count, good, opt, skill, type Unit } from '../../plain/kit.ts'
import { apart, until } from '../help.ts'
import type { Diagram } from '../../../diagram/types.ts'

/** Two ways to do a thing, tried by three groups, in minutes. The numbers are dealt, so a name says nothing of who’s quick. */
const TRIALS = [
  { thing: 'to get to school', old: 'Bus', fresh: 'Bike', by: ['by bus', 'by bike'], groups: ['Hill Street', 'Mill Lane', 'Park Road'], who: (g: string) => `students on ${g}` },
  { thing: 'to fold 50 boxes', old: 'By hand', fresh: 'With a jig', by: ['by hand', 'with a jig'], groups: ['Kim', 'Leo', 'Ana'], who: (g: string) => g },
  { thing: 'to solve a puzzle', old: 'Alone', fresh: 'In pairs', by: ['alone', 'in pairs'], groups: ['Puzzle A', 'Puzzle B', 'Puzzle C'], who: (g: string) => `people with ${g}` },
] as const

export const SHOWS: Unit = { title: 'What a text shows', skills: [
  skill({
    id: 'sat.evidence', title: 'The fact that backs the claim', facts: 'owney bristlecone pony own',
    idea: 'A claim needs a fact that fits all of it. Take the claim apart: who, what, how much, compared with what? Then ask of each finding: if this is so, does the claim get stronger? A finding can be true and on the topic, and still leave the claim right where it was.',
    hint: 'Take the claim apart: who, what, how much, compared with what? The finding has to fit every part.',
    example: `The claim: people walk farther on streets with trees.
| Shade makes a street cooler | Nobody walks in it
| Most people like trees | Liking isn’t walking
| The same ten people walked twice as far on Elm Street as on a bare one | It has all the parts
> “Farther” needs a comparison. Only the finding about the ten people has one.
> It’s also the same people both times. So it isn’t that keen walkers happen to live by the trees.`,
    items: `
@choose face own
A scientist thinks that crows remember a person’s face, and not their clothes.
? Which finding would back that up best?
= They scolded one mask, whoever wore it and in any coat
- They scolded people in dark coats more than others ~ That would point to clothes.
- They scolded more in the morning than at night ~ It’s about when, and the claim is about what they look at.
- They could tell a dog from a cat at once ~ That’s about animals, not about faces and clothes.
> The mask stays and everything else changes. If they still scold it, the face is what they know.
@choose month own
A teacher claims that students who teach a lesson to someone else remember it longer.
? Which finding would back that up best?
= A month on, those who taught it knew more of it than those who reread it
- An hour later, those who taught it knew more of it than those who reread it ~ An hour can’t tell you who remembers longer.
- A month on, those who taught it said that they had liked it more ~ Liking it isn’t remembering it.
- A month on, those who taught it still knew some of it ~ Next to whom? There’s nothing to compare with.
> “Longer” needs time to go by, and someone to compare with. Both have to be in the finding.
@choose luck owney
Clerks thought that Owney the dog brought luck. No train that Owney rode was ever wrecked.
? What would you need to know to test that?
= How many of the trains without Owney were wrecked
- How many tags the clerks had hung on Owney ~ That shows how much they liked the dog.
- Which of the train lines Owney rode the most ~ It wouldn’t tell you whether the dog changed anything.
- Whether the clerks were sorry when Owney left ~ That’s about how they felt.
> If other trains hardly ever crashed either, there’s nothing left for luck to explain.
@wrong neighbor own
Someone claims that a poem treats the sea as a neighbor.
? Which line from the poem doesn’t help the claim?
- “Good morning, gray one. You’re up early.” ~ It greets the sea like someone next door.
- “You took my fence again, and brought back half.” ~ That’s how you’d talk about a neighbor who borrows.
= “The wind was from the north, and the water was cold.”
- “We nod, the sea and I, and don’t mention last night.” ~ Two neighbors who’d rather not bring it up.
> It’s a good line, and it’s about the sea. But it could be from a weather report.
@wrong business pony
A historian claims that the Pony Express failed as a business.
? Which fact doesn’t help the claim?
- By July 1861 it was deep in debt. ~ That’s a business in trouble.
= Its riders changed horses every 10 to 15 miles.
- What it took in didn’t cover what it spent. ~ That’s what failing means here.
- It closed after a year and a half. ~ A business that does well doesn’t often close so soon.
> The horses show how it was so fast. The claim is about money.
@sure on-topic own
? If a finding is true and it’s on the topic, then it supports the claim.
= false
> “Trees give shade” is true. It’s about trees, and it still doesn’t back the claim that people walk farther under them.
@sure either-way own
? If you’d have seen the same thing even with the claim being false, then seeing it doesn’t support the claim.
= true
> “The sun rose after I sneezed” would hold on any day. Ask what you’d expect to see if the claim were wrong.
@all hard-life bristlecone
The claim: bristlecone pines live longest where life is hardest.
? Which facts support it?
= The oldest ones grow high up, where it’s cold and windy
= Lower down they grow faster, and rarely get very old
- Their needles grow in bunches of five ~ That helps you spot one. It’s not about age.
- One lived for about 4,900 years ~ It shows how old they get. It leaves out where.
> The claim ties two things together: how old, and how hard. A fact has to have both.
@all bus-stop own
The claim: the new bus stop made the walk shorter for most families on Hill Street.
? Which findings support it?
= 14 of the 20 families there now walk less
- One family’s walk is now half as long ~ One of them isn’t most of them.
- The new stop has a bench and a roof ~ It’s nicer. That isn’t shorter.
- The bus now comes every ten minutes ~ That’s about waiting, not about walking.
> “Most” is a number word, so look for a count of the families.
@all proud own
Someone claims that the person telling a story is proud of a medal and tries to hide it.
? Which lines from the story show that?
= “I said it was nothing. Then I said it again, louder.”
= “I left it on the stairs, where a visitor might trip on it.”
- “It rained all week, and the road was mud.” ~ That sets the scene. It isn’t about the medal.
- “I gave it back, and never thought of it again.” ~ That would go against the claim.
> The claim has two parts, proud and hiding it. In both lines you can hear one through the other.
@order tape own
The claim: this tape holds in the rain.
? Put these in order, from the weakest support to the strongest.
+ The box says that it holds in the rain
+ It once held in a light rain
+ It held in heavy rain ten times out of ten
+ In heavy rain it held ten times out of ten, and the old tape fell off each time
> A promise, then one try, then many tries, then many tries with something to compare.
@order bowl own
The claim: the cat likes the blue bowl better than the red one.
? Put these in order, from the weakest support to the strongest.
+ The cat has eaten from the blue bowl once
+ With both bowls out, it went to the blue one 6 times out of 10
+ With both bowls out, it went to the blue one 19 times out of 20
+ It still went to the blue one 19 times out of 20 when the bowls traded places each day
> Trading places rules out that the cat just likes one corner of the kitchen.`,
  }),
  skill({
    id: 'sat.numbers', title: 'The number that backs the claim', facts: 'days geyser trees own',
    idea: 'Read the title and the heads of the table before any number. Then find the claim you have to back. The right choice does two jobs. Its numbers are really in the table, and they speak to that claim. A true number about something else doesn’t help.',
    hint: 'Two checks: is that number really there, and does it speak to this claim?',
    example: `The claim: the new route helps beginners most. Times are in minutes.
| | Old route | New route
| Beginners | 50 | 38
| Regulars | 30 | 28
> “Beginners saved 12 minutes, and regulars saved 2” backs it. Both numbers come from the table, and “most” gets its comparison.
> “Beginners took 38 minutes on the new route” is true. On its own, it can’t show “most”.
> “Regulars were faster on both” is true too, and it’s about something else.`,
    make: {
      number: [
        ['saved', (r) => {
          const t = r.pick(TRIALS), olds = r.shuffle([30, 36, 44, 52, 60]).slice(0, 3), cuts = r.shuffle([3, 5, 8, 11, 14, 17]).slice(0, 3), at = r.int(0, 2), g = t.groups[at], best = Math.max(...cuts)
          return { scene: { text: [`Minutes ${t.thing}:`], rows: [['', t.old, t.fresh], ...t.groups.map((x, i) => [x, String(olds[i]), String(olds[i] - cuts[i])])] }, ask: `How many minutes less is “${t.fresh}” than “${t.old}” in the row “${g}”?`, num: count(cuts[at], 'minutes'), slips: apart(cuts[at], [[olds[at] - cuts[at], `That’s the time under “${t.fresh}”. The question is how far it is below “${t.old}”.`], [best, 'That’s the biggest saving in the table, from another row.']]), why: `${olds[at]} − ${olds[at] - cuts[at]} = ${cuts[at]}. Find the row, then the two heads, then take one from the other.` }
        }],
        ['chart-gap', (r) => {
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May'] as const, { v, i, j } = until(r, (x) => { const v = months.map(() => x.int(2, 12) * 5), i = x.int(0, 3), j = x.int(i + 1, 4); return v[j] - v[i] >= 10 ? { v, i, j } : null })
          const chart: Diagram = { kind: 'chart', form: 'bars', title: 'Books lent each month', step: 10, along: [...months], values: v }
          const name = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May' }
          return { scene: { chart }, ask: `How many more books were lent in ${name[months[j]]} than in ${name[months[i]]}?`, num: count(v[j] - v[i], 'books'), slips: apart(v[j] - v[i], [[v[j], `That’s all of ${name[months[j]]}. Take ${name[months[i]]} away.`], [v[j] + v[i], 'That adds the two. “More than” asks for the gap.'], [(v[j] - v[i]) / 10, 'That counts the lines. Each one is worth 10.']]), why: `${v[j]} − ${v[i]} = ${v[j] - v[i]}. A bar that ends halfway between two lines is worth 5 more than the lower one.` }
        }],
      ],
      choose: [
        ['backs', (r) => {
          const t = r.pick(TRIALS), olds = r.shuffle([32, 38, 45, 51, 60]).slice(0, 3), cuts = r.shuffle([2, 4, 9, 13, 18]).slice(0, 3), news = olds.map((x, i) => x - cuts[i]), at = cuts.indexOf(Math.max(...cuts)), other = (at + r.int(1, 2)) % 3, third = 3 - at - other, W = (i: number) => t.who(t.groups[i])
          const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
          return {
            scene: { text: [`Minutes ${t.thing}. The claim: “${t.fresh}” helps ${W(at)} the most.`], rows: [['', t.old, t.fresh], ...t.groups.map((x, i) => [x, String(olds[i]), String(news[i])])] },
            ask: 'Which sentence uses the table to back the claim?',
            options: [
              good(`${cap(W(at))} saved ${cuts[at]} minutes, and the others saved ${Math.min(cuts[other], cuts[third])} and ${Math.max(cuts[other], cuts[third])}.`),
              opt(`${cap(W(at))} took ${news[at]} minutes ${t.by[1]}, and the others took ${Math.min(news[other], news[third])} and ${Math.max(news[other], news[third])}.`, 'That’s in the table, but it’s about who’s quick, not about who was helped.'),
              opt(`${cap(W(other))} saved ${cuts[at]} minutes, and the others saved ${Math.min(cuts[other], cuts[third])} and ${Math.max(cuts[other], cuts[third])}.`, `Look at that row again: ${olds[other]} − ${news[other]} is ${cuts[other]}.`),
              opt(`${cap(W(third))} took ${olds[third]} minutes ${t.by[0]}, and ${news[third]} ${t.by[1]}.`, 'That’s true. But it’s about a row that the claim doesn’t name.'),
            ],
            why: `“The most” needs a saving from every row: ${t.groups.map((g, i) => `${g} ${cuts[i]}`).join(', ')}. So take new from old three times, then compare.`,
          }
        }],
      ],
      all: [
        ['true-of', (r) => {
          const t = r.pick(TRIALS), olds = r.shuffle([31, 37, 44, 53, 60]).slice(0, 3), news = olds.map((x) => x + r.pick([-12, -7, -4, 3, 6]))
          const [a, b, c] = r.shuffle([0, 1, 2]), G = t.groups, says = [
            { s: `In the row “${G[a]}”, “${t.fresh}” takes less time than “${t.old}”.`, ok: news[a] < olds[a], why: `Read along the row: ${olds[a]}, then ${news[a]}.` },
            { s: `Under “${t.old}”, “${G[b]}” takes longer than “${G[c]}”.`, ok: olds[b] > olds[c], why: `Read down that column: ${olds[b]} for ${G[b]}, ${olds[c]} for ${G[c]}.` },
            { s: `Under “${t.fresh}”, “${G[a]}” takes longer than “${G[b]}”.`, ok: news[a] > news[b], why: `Read down that column: ${news[a]} for ${G[a]}, ${news[b]} for ${G[b]}.` },
            { s: `The two times for “${G[c]}” differ by ${Math.abs(news[c] - olds[c]) + (r.bool() ? 0 : 2)} minutes.`, ok: false, why: `From ${olds[c]} to ${news[c]} is ${Math.abs(news[c] - olds[c])}.` },
          ]
          says[3].ok = Number(/differ by (\d+)/.exec(says[3].s)![1]) === Math.abs(news[c] - olds[c])
          // One has to be right and one wrong: turn one around where they’d all be alike.
          const flip = says.every((x) => x.ok === says[0].ok)
          if (flip) says[1] = { s: `Under “${t.old}”, “${G[c]}” takes longer than “${G[b]}”.`, ok: olds[c] > olds[b], why: `Read down that column: ${olds[c]} for ${G[c]}, ${olds[b]} for ${G[b]}.` }
          return { scene: { text: [`Minutes ${t.thing}:`], rows: [['', t.old, t.fresh], ...G.map((x, i) => [x, String(olds[i]), String(news[i])])] }, ask: 'Which are true, going by the table?', options: says.map((x) => ({ text: x.s, right: x.ok, why: x.why })), why: 'More minutes means slower. Check each sentence against its own two numbers, one at a time.' }
        }],
      ],
    },
    items: `
@all giants days
The claim: the biggest planets spin faster than Earth does.
| Planet | One spin, in hours
| Jupiter | 10
| Saturn | 11
| Earth | 24
| Mars | 25
? Which rows does the claim need?
= Jupiter
= Saturn
= Earth
- Mars ~ It’s a small planet, so the claim isn’t about it.
> Fewer hours for one spin means a faster spin. Earth has to be there too, since the claim compares the others with it.
@wrong table-wait geyser
The wait after an eruption of Old Faithful:
| The eruption | Next one in about
| Under 3 minutes | 68 minutes
| Over 3 minutes | 94 minutes
? Which sentence misreads the table?
- A longer eruption means a longer wait. ~ It does: 94 is more than 68.
- After a 2-minute eruption, come back in about an hour. ~ That’s the 68, give or take.
= An eruption can last 94 minutes.
- The two waits are 26 minutes apart. ~ 94 − 68 is 26.
> The 94 is a wait, not an eruption. Read the head of a column before you use its numbers.
@wrong tree-money trees
A page on five cities says that each $1 a city spent on its street trees brought about $1.50 to $3.00 in benefits.
? Which claim goes past that number?
= A tree planted in any city will pay for itself.
- In these cities, the trees brought more than they cost. ~ Even $1.50 is more than $1.
- The benefits weren’t the same everywhere. ~ It ran from $1.50 to $3.00.
- For $100 spent, these cities got about $150 to $300 in benefits. ~ It’s the same rate, times 100.
> Five cities aren’t every city, and it’s about all of a city’s trees, not each one.
@sure true-number own
? If a sentence has a number that’s really in the table, it backs the claim.
= false
> That’s one of two checks. The number also has to be about what the claim says.
@sure heads own
? A table’s title and heads can tell you that a small number is the good one.
= true
> With minutes in a race, less is better. With points, more is. The number alone doesn’t say.`,
  }),
  skill({
    id: 'sat.infer', title: 'Finish the argument', facts: 'dust syllabary bridge beaver vineyard saguaro own',
    idea: 'The blank at the end wants what follows from the text, and no more. Add up what you’ve been told. Then take the smallest step from there. A choice that sounds likely but needs a fact you weren’t given is a guess. The dull answer is often the right one.',
    hint: 'Take the smallest step from what you’re told. Does the choice need a fact that isn’t there?',
    example: `Rain and floods wash phosphorus out of the Amazon’s soil. Dust from the Sahara brings in about as much each year. So if the dust stopped, ____
> Too far: “the forest would soon be a desert.” Nothing says how fast, or how much is stored in the soil.
> Off to the side: “the Sahara would grow.” That’s another subject.
> The smallest step: “the soil would lose phosphorus with less coming in to replace it.”`,
    items: `
@choose signs syllabary
Most of Sequoyah’s 86 signs stand for a whole syllable. People who speak Cherokee can say a word slowly and hear its syllables. So a speaker who has learned the signs ____
? Which ending follows best?
= can sound out most of the words they know
- can read any language with an alphabet ~ The signs are for the syllables of Cherokee.
- will write better than people who use letters ~ Nothing here compares how well anyone writes.
- has no more use for speaking slowly ~ Hearing the syllables is how it works.
> They know the words by ear, and the signs match what they hear. That’s all it takes, and all the text gives you.
@choose small-shell own
In a tide pool, someone put down one big empty shell. Ten crabs in a line each moved up to a bigger shell, and the smallest shell was left over. If the new shell had been tiny, then, ____
? Which ending follows best?
= few or none of the ten would have wanted it
- each crab in the line would have moved up one ~ They’d be moving down. A tiny shell is no use to a bigger crab.
- the biggest crab would have climbed into it ~ It wouldn’t fit.
- the crabs would have gone to another pool ~ Nothing in the text says that they leave.
> The chain starts with the biggest crab. With nothing for that one, there’s nothing to pass down.
@choose paint bridge
The paint on the Golden Gate Bridge isn’t only for looks. The sea air is full of salt, which eats away at bare steel. Paint keeps it off. So a plan to save money by leaving worn spots bare would ____
? Which ending follows best?
= let the steel begin to rust there
- save money for as long as the bridge stands ~ It might cost more later. The text gives you a reason to doubt it.
- show that the color never mattered ~ Worn spots wouldn’t show that. It’s about paint of any color.
- make ships harder to see from the shore ~ Ships and shores aren’t in this argument.
> Salt eats bare steel, and the spots would be bare. Put the two together, and stop there.
@choose rancher beaver
Beaver dams raise the water under the ground near a stream. They also keep it from dropping so fast in the dry months. So a rancher who’d like the ground by the stream to stay wet in August might ____
? Which ending follows best?
= leave the beavers’ dams where they are
- take the dams out before the summer ~ That would lose the water the rancher wants.
- put the cattle by another stream ~ That wouldn’t keep this ground wet.
- wait for beavers to dig a well ~ They build dams. Nothing here is about wells.
> The dams hold up the water, and the rancher wants the water. The step is as small as that.
@wrong young saguaro
In one park, a saguaro’s first arm comes at 50 to 70 years. In drier places it can take up to 100.
? Which conclusion goes too far?
- One without arms could be 45 years old. ~ It could. That’s before the first arm comes.
- In dry places, arms seem to come later. ~ That’s what the two numbers show.
= One without arms has to be young.
- One with an arm is likely to be 50 or more. ~ That’s what the text would lead you to expect.
> In a dry place it could be 90 and have none. “Has to” is a strong word, so look for one case that breaks it.
@wrong bakery own
The bakery opens at 7 every day. On Saturdays it sells out by 9. On weekdays there’s still bread at noon.
? Which conclusion goes too far?
- On Saturdays it’s best to come early. ~ It is, if you want bread.
- On weekdays you can take your time. ~ Until noon, at least.
- On Saturdays the bread sells faster, or there’s less of it, or both. ~ It’s gone sooner, so one of those has to be so.
= The Saturday bread is better.
> People may come because it’s Saturday, and they’re free. Nobody has said a word about taste.
@sure team own
Nobody on the team has missed a game. Ravi has missed a game.
? It follows that Ravi isn’t on the team.
= true
> If Ravi were on the team, someone on it would have missed a game, and nobody has.
@sure some own
A sign says: “Some of these lamps are broken.”
? It follows for certain that some of them work.
= false
> All of them could be broken, and the sign would still be true. It leads you to expect that some work. It doesn’t say so.
@all shelf own
Every book on the top shelf is in Italian. Nina reads only English. Nina took home a book from the top shelf.
? Which of these have to be true?
= Nina’s book is in Italian
= Nina can’t read the book
- Nina is learning Italian ~ It would explain it. So would a present for a friend.
- All the library’s Italian books are up there ~ That turns it around. There may be more on other shelves.
> Join two facts, and stop. Why Nina took it is a story you’d be adding.
@all signing vineyard
On part of Martha’s Vineyard, hearing people learned to sign, as their deaf neighbors did. They signed across fields, and from boat to boat, where a voice wouldn’t carry.
? What follows from the text?
= Deaf people there were able to talk with hearing ones
= Signing was of use in places where speech wasn’t
- Hearing people there gave up speaking ~ They signed as well. Nothing says that they stopped.
- Signs are easier to learn than words ~ They learned them. The text doesn’t say how hard it was.
> Each right one adds two parts of the text together, and nothing from outside it.
@order steel bridge
? Put this argument in order.
+ The sea air around the bridge is full of salt
+ That salt eats away at bare steel, so the steel is painted
+ Where the paint wears off, then, rust can start
+ So the crew looks for worn paint first
> Each sentence leans on the one before: “that salt”, “the paint”, “so”.
@order sunday own
? Put this argument in order.
+ The museum is free on Sundays
+ That makes Sunday its busiest day
+ With so many people, the line is an hour long by noon
+ So if you’re going on a Sunday, go early
> “That”, “so many people” and “so” each point back at something. Find what they point to.`,
  }),
] }
