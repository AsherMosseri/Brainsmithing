// Numbers about groups: who was asked, who's missing, what an average hides, how
// common a thing was to begin with, and why extremes don't last. Every survey,
// team and test in here is made up, except the ones a source is named for.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { apart } from '../slips.ts'

const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / v.length
const mid = (v: readonly number[]): number => { const s = [...v].sort((a, b) => a - b), n = s.length >> 1; return s.length % 2 ? s[n] : (s[n - 1] + s[n]) / 2 }

export const GROUPS: Unit = { title: 'Numbers about groups', skills: [
  skill({
    id: 'logic.sample', title: 'Who was asked', facts: 'sample own',
    idea: 'A survey asks some people and talks about everyone. That works when the ones asked are like the ones who weren’t. The surest way is to pick by chance, so nobody gets to choose themselves in. People who answer a poll because they care about it aren’t like the rest. And a bigger crowd doesn’t fix it: ask 10,000 people at a dog show about dogs, and you’ve still only asked dog people.',
    hint: 'Ask how each person came to be in it. Did they, or the place, choose?',
    example: `| Question | Should the pool open earlier?
| Asked at | The pool, at opening time
| Answer | 48 of 50 said yes
| Not asked | Anyone who doesn’t swim early
> The number’s right, for people who were already there.
> A list of the whole town, picked from by chance, would answer the real question.`,
    make: {
      number: [
        ['reach', (r) => {
          const town = r.int(4, 40) * 1000, pct = r.pick([5, 10, 15, 20, 25]), sent = r.int(3, 9) * 200, back = sent * pct / 100
          return { scene: { text: [`A town of ${num(town)} mails a survey to ${num(sent)} people picked by chance. ${num(back)} send it back.`] }, ask: 'What percent of the people who got it answered?', num: count(pct, '%'), slips: [[Math.round(back / town * 1000) / 10, 'That’s out of the whole town. Most of them were never sent one.'], [100 - pct, 'That’s the share who didn’t answer.']], why: `${num(back)} ÷ ${num(sent)} = ${pct}%. The other ${100 - pct}% may think something quite different, so ask who they are.` }
        }],
        ['tagged', (r) => {
          const tag = r.int(2, 6) * 10, share = r.pick([5, 10, 20, 25]), per = r.int(2, 5), caught = per * 100 / share
          return { scene: { text: [`To count the fish in a pond, a class catches ${tag}, tags them and puts them back. A week later it catches ${caught}, and ${per} have tags.`] }, ask: 'About how many fish are in the pond?', num: count(tag * 100 / share, 'fish'), slips: [[tag + caught, 'That just adds the two catches. The tags tell you about the rest.'], [tag * caught, `Divide by the ${per} that had tags, too.`]], why: `${per} of ${caught} had tags, so the ${tag} tagged ones are about ${share}% of the pond. It only works if tagged fish are as easy to catch as the others.` }
        }],
      ],
    },
    items: `
@all chance sample
A school of 900 wants to know how students get there each morning.
? Which ways of asking would give a fair picture?
= Pull 90 names out of a hat with all 900 in it
= Ask in every homeroom at the same time
- Ask everyone in the parking lot at 8:00 ~ They came by car. You’d miss the walkers and the bus.
- Put a link in the car club’s newsletter ~ You’d hear mostly from people who like cars.
> With names from a hat, or every homeroom at once, how you travel doesn’t change your chance of being asked.
@all self sample
A radio show asks listeners to call in about late buses. 300 call, and 270 are angry.
? Why isn’t that “90% of riders are angry”?
= People who are annoyed are more likely to call
= Riders who don’t listen to the show can’t call
- 300 is too few to learn anything ~ 300 picked by chance would tell you a lot. It’s how they got in that hurts.
- 270 of 300 isn’t 90% ~ It is. The arithmetic’s fine.
= Someone could call and not ride the bus
> Callers choose themselves. So the show has measured how many angry people will pick up a phone.
@all size sample
An online poll about games has 80,000 votes. A survey of 800 people picked by chance says something different.
? What’s true?
= The 800 can be closer to the truth
- 80,000 beats 800, so the poll wins ~ More of the same crowd is still the same crowd.
- Both must be wrong if they differ ~ One can be right.
- The survey should be redone until they match ~ Then you’d just be copying the poll.
> Size helps only when the way of picking is fair.
@all who-missing own
A gym asks its members at the door, on a Saturday morning, how often they work out.
? Who’s missing from the answers?
= People who joined and stopped coming
= People who only come on weekdays
= People who only come in the evening
- People who came in that morning ~ They’re the ones who were asked.
> The gym would hear that its members work out a lot. The ones who don’t weren’t there to say so.
@wrong plan own
A class plans a survey about lunch.
? Which step spoils it?
- Number every student and draw 60 numbers ~ That’s picking by chance.
- Ask the same question the same way each time ~ Good. The words can change the answer.
= Swap anyone who’s hard to find for a friend
- Write down how many didn’t answer ~ Good. A reader will want to know.
> Friends think like friends. The one who’s hard to find may be the one who skips lunch.
@wrong claim-from own
40 people picked by chance from a list of all 2,000 library members answered a survey. 30 want longer hours.
? Which sentence isn’t fair?
- Many members want longer hours. ~ It’s fair. 30 of 40 were picked by chance.
- It’s about members, not the whole town. ~ Right, and worth saying.
- The true share could be a bit off 75%. ~ Right. It was only 40.
= Exactly 1,500 members want longer hours.
> A sample gives you “about”. “Exactly” would take asking all 2,000.
@wrong best-place own
You want to know how much sleep students at your school get.
? Which place to ask would be the worst?
- The lunch line, over a whole week ~ Most people pass through it. Not bad.
- A list of names, picked by chance ~ That’s the best of these.
= The first ten to reach school in the morning
- Every fifth person through the front door ~ Fair, as long as it’s all morning.
> The earliest ones got up the earliest. Their sleep is the thing you’re asking about.
@order survey own
? Put a good survey in order.
+ Decide who you want to know about
+ Get a list of them
+ Pick from the list by chance
+ Ask, and go back to the ones who didn’t answer
+ Say how many answered when you give the result
> Most trouble starts when someone skips the first two and asks whoever’s nearby.
@choose fix sample
A poll asked 5,000 people leaving a skate shop whether the town needs a skate park.
? What would make it fairer?
= Ask people picked by chance from the whole town
- Ask another 5,000 at the same shop ~ Twice as many skaters isn’t the town.
- Ask people at two skate shops ~ Now it’s skaters from two places.
- Ask the same 5,000 again next year ~ You’d get the same view, a year older.
> What was wrong was where they stood. Standing there longer won’t help.`,
  }),
  skill({
    id: 'logic.missing', title: 'Who’s missing', facts: 'survivor own',
    idea: 'Often the numbers you can see have already been through a filter. You meet the bands that made it, not the thousands that broke up. In the 1940s, people could count the holes only in planes that got home. Abraham Wald saw what that hid: a plane hit in a weak spot was less likely to come back, so few holes there could be bad news. So ask what you’d never get to see, and why.',
    hint: 'What would have to happen for something not to show up here?',
    example: `Wald’s point, made simple, with made-up planes.
| Planes that came back | Holes in the wings and the body
| Few holes | The engines
| Planes that didn’t | Nobody could look
> Few holes in the engines doesn’t mean engines weren’t hit.
> It may mean that planes hit there didn’t get home. Then that’s where armor would help most.`,
    make: {
      number: [
        ['all-tries', (r) => {
          const won = r.int(2, 9), per = r.pick([10, 20, 25, 50]), all = won * per
          return { scene: { text: [`An article praises ${won} people who quit their jobs to sell art and got rich. It leaves out that ${num(all)} people in the same town tried it that year, and only those ${won} got rich.`] }, ask: 'What percent of those who tried got rich?', num: count(100 / per, '%'), slips: apart(100 / per, [[100, 'That’s what you’d think from the article: everyone in it got rich.'], [won, `That’s how many. Divide by the ${num(all)} who tried.`]]), why: `${won} ÷ ${num(all)} = ${100 / per}%. The article isn’t false. It just never met the others.` }
        }],
        ['finish', (r) => {
          const start = r.int(2, 8) * 100, left = r.pick([10, 20, 30, 40]), stayed = start * left / 100, share = r.pick([50, 60, 80, 90]), good1 = stayed * share / 100
          return { scene: { text: [`${start} people start an online course. ${stayed} finish it, and ${good1} of those say they learned a lot. The ad says “${share}% learned a lot”.`] }, ask: 'What percent of everyone who started said they learned a lot?', num: count(left * share / 100, '%'), slips: [[share, 'That’s the ad’s number, out of the ones who finished.'], [left, 'That’s the share who finished.']], why: `${good1} ÷ ${start} = ${num(left * share / 100)}%. The ad leaves out the ${start - stayed} who quit.` }
        }],
      ],
    },
    items: `
@all old-houses own
“Houses from 1900 are still standing. They built things better then.”
? Which houses from 1900 don’t you get to see?
= The houses from 1900 that fell down
= The ones that were pulled down because they were bad
- Houses built this year ~ They aren’t from 1900.
- The ones people still live in ~ Those are still standing. You can see them.
> The ones still standing are the best of 1900. They aren’t a picture of 1900.
@all songs own
“Music was better 40 years ago. Listen to an oldies station!”
? Who chose what you’re hearing?
= People who kept playing the ones they liked
= The station, which picks what still sounds good
- Everyone who made a song back then ~ Most of those songs nobody plays now.
- Chance ~ Chance would play you some bad ones too.
> Forty years threw out the dull ones. Today’s dull ones are still on the radio.
@all reviews own
A phone case has 200 five-star reviews on the maker’s own site, and nothing lower.
? What might you not be seeing?
= Reviews the maker didn’t put up
= People who sent it back and said nothing
- The price ~ That’s on the page.
- How it looks ~ The page has pictures of it.
> 200 is a lot. But if bad ones can’t get in, 200 good ones tell you about the door.
@all alarm own
A company says none of the customers who called had trouble canceling.
? Who might be missing?
= People who couldn’t find the number
= People who gave up while they waited
= People who tried only online
- People who called and got through ~ They’re the ones who were counted.
> To be counted, you had to get through. That’s the very thing in question.
@wrong helmet own
In a made-up country, every bike rider starts wearing a helmet. Hospitals then treat more head wounds than before.
? Which conclusion is wrong?
- More riders with head wounds are reaching a hospital. ~ That fits what they saw.
- You’d want to count deaths too, before you judge. ~ Yes. Those are the missing ones.
= The helmets are causing head wounds.
- A wound that’s treated may be a death that didn’t happen. ~ That’s the point of the story.
> Someone who’d have died before may now be in a hospital bed, and counted there for the first time.
@wrong ceo own
A book studies 30 rich founders and finds that most got up before 6.
? Which line says more than the count can show?
- It asked rich founders about their mornings. ~ That’s fine, as far as it goes.
- It counted how many got up early. ~ Counting is fine.
= It says getting up early is what did it.
- It printed the count. ~ Good. You can check it.
> Nobody asked the founders who failed. If most of them got up early too, the alarm clock isn’t the secret.
@wrong plane-armor survivor
Say the planes that get home have many holes in the wings and few in the engines.
? Which reply misses the point?
= “Put the armor on the wings, where the holes are.”
- “We’ve only seen the planes that got home.” ~ That’s just what to notice.
- “Planes can fly with holes in the wings.” ~ These ones did, so yes.
- “What happened to the ones hit in the engine?” ~ That’s the right question.
> Holes in a plane that came back show where a plane can be hit and still fly.
@choose advice own
A famous actor says: “I never had a backup plan, and it worked. Don’t have one.”
? What would you want to know?
= What happened to others with no plan
- How many films the actor has been in ~ It tells you they did well. You knew that.
- Whether the actor is an honest person ~ They can be honest and still be the lucky one.
- How long ago it was ~ The gap in it would be the same in any year.
> Actors who had no plan and no luck aren’t asked for advice.
@order spot own
You see a list of “habits of people who made it”.
? Put these in order.
+ Ask how someone gets onto the list
+ Picture the people who tried and aren’t on it
+ Ask whether they had the same habits
+ Decide how much the habits tell you
> If both groups had the habit, the habit isn’t what made the difference.`,
  }),
  skill({
    id: 'logic.average', title: 'What an average hides', facts: 'simpson own',
    idea: 'An average squeezes many numbers into one, and some of the story gets lost. A few huge numbers can pull it far away from everybody. Two very different groups can give an average that fits no one. And a mix can turn a result around: one choice can win in each group and still lose in the total. So ask for the middle one, the spread, and the groups.',
    hint: 'Look at the numbers underneath. Is anybody close to the average?',
    example: `| Five people’s pay for a day | $80, $90, $100, $110, $1,120
| Average | $300
| The middle one | $100
> Nobody makes anything like $300.
> One big number pulled the average up. The middle one (the median) barely noticed it.`,
    make: {
      number: [
        ['pull', (r) => {
          const base = r.int(4, 12) * 10, v = [base - 20, base - 10, base, base + 10], out = r.shuffle([...v, r.int(5, 12) * 100 + 50])
          return { scene: { text: [`What five people paid for concert tickets: ${out.map((x) => `$${x}`).join(', ')}.`] }, ask: 'What’s the middle one, the median?', num: count(mid(out), '$'), slips: [[mean(out), 'That’s the average. One big number has pulled it up.'], ...(out[2] !== mid(out) ? [[out[2], 'Put them in order first, then take the middle one.'] as const] : [])], why: `In order, the middle one is $${mid(out)}. The average is $${mean(out)}, more than four of the five paid.` }
        }],
        ['join', (r) => {
          const n = r.int(3, 9), avg = r.int(12, 20), add = avg + (n + 1) * r.int(2, 5)
          return { scene: { text: [`${n} friends have an average age of ${avg}. Someone who is ${add} joins them.`] }, ask: 'What’s the average age now?', num: count((n * avg + add) / (n + 1), 'years'), slips: [[(avg + add) / 2, `That counts the new person as much as all ${n} others together.`]], why: `${n} × ${avg} + ${add} = ${n * avg + add}, shared by ${n + 1} is ${(n * avg + add) / (n + 1)}. The first ${n} still average ${avg}.` }
        }],
      ],
      predict: [
        ['mix', (r) => {
          // One shop is better on easy and hard ones, and the other looks better in total because it mostly got easy ones.
          const easyA = r.pick([90, 95]), easyB = easyA - r.pick([5, 10]), hardA = r.pick([40, 50]), hardB = hardA - r.pick([10, 20]), totalA = (20 * easyA + 80 * hardA) / 100, totalB = (80 * easyB + 20 * hardB) / 100, flip = r.bool(), best = flip ? 'Shop B' : 'Shop A', most = flip ? 'Shop A' : 'Shop B'
          const at = (x: string, y: string): string[] => (x === 'Shop A' ? [x, y] : flip ? [y, x] : [x, y])
          return { scene: { text: ['Two repair shops fix easy and hard phones. Each shop did 100.'], rows: [['', ...at('Shop A', 'Shop B')], ['Easy ones fixed', ...at(`${20 * easyA / 100} of 20`, `${80 * easyB / 100} of 80`)], ['Hard ones fixed', ...at(`${80 * hardA / 100} of 80`, `${20 * hardB / 100} of 20`)]] }, ask: 'Which shop fixed more of its 100?', options: [good(most), opt(best, 'It’s better at each kind. But most of what it got was hard.'), opt('The same number', 'Add each shop’s two numbers.')], then: `${best} fixed ${totalA}, ${most} ${totalB}. Yet ${best} is better at easy ones (${easyA}% to ${easyB}%) and at hard ones (${hardA}% to ${hardB}%).`, why: 'The totals compare what each shop was given as much as how good it is.' }
        }],
      ],
    },
    items: `
@all two-humps own
In a class, half the students got about 50 on a quiz and half got about 90. The average is 70.
? What does 70 tell you?
= Very little about any one student
= That the total is the same as if all had 70
- That most students got about 70 ~ Nobody did.
- That the quiz was about right for the class ~ Half found it hard and half found it easy.
> The interesting thing is the two groups, and the average is what hides them.
@all better own
“Our workers make $90,000 on average.”
? What would tell you more?
= The middle worker’s pay
= The pay at each kind of job
= Whether the owner’s pay is in there
- The average to the nearest cent ~ More digits on the same number don’t say more.
> One person making a million can lift a small company’s average a long way.
@choose lake own
A sign says: “Average depth: 3 feet.”
? Is it safe to wade across if you can’t swim?
= The sign can’t tell you that
- Yes, 3 feet is shallow ~ Some of it may be 10 feet deep and most of it 1.
- No, it’s 3 feet everywhere ~ An average doesn’t say that.
- Yes, if you’re taller than 3 feet ~ It’s the deepest place that matters.
> For safety, you want the biggest number, and an average hides exactly that.
@wrong stones simpson
In a real study of two treatments for kidney stones, A worked for 81 of 87 small ones and 192 of 263 large ones. B worked for 234 of 270 small ones and 55 of 80 large ones.
? Which statement is wrong?
- A did better on small stones. ~ 93% to 87%. That’s right.
- A did better on large stones. ~ 73% to 69%. That’s right.
- B did better in the total. ~ 83% to 78%. That’s right.
= So B is the better treatment for any stone.
> A got most of the large, hard ones. The mix pulls its total down, though it did better on each kind.
@wrong family own
“The average family here has 1.8 children.”
? Which line gets it wrong?
- Some families may have none. ~ They could, and it would fit.
- Some may have four or more. ~ They could, and the average would still be 1.8.
- No family has 1.8. ~ Right, and nobody thinks so.
= So most families must have two.
> 1.8 could come from lots of families with none and lots with four. It doesn’t say which.
@wrong temp own
Two towns both average 60 degrees over a year. One goes from 55 to 65. The other goes from 10 to 105.
? Which bit of advice is bad?
- Ask for the coldest month before you pack. ~ That’s the thing to ask.
- They could need very different houses. ~ They would.
= Take the same clothes to both.
- The averages are the same. ~ They are. It just isn’t much help.
> Same average, very different places. It’s the spread you’d feel.
@choose riches own
Nine people in a café make about $50,000 a year. Someone who makes $10 million walks in.
? What happens to the middle one’s pay?
= It hardly moves
- It goes up to about a million ~ That’s what the average does.
- It doubles ~ The middle person still makes about $50,000.
- It falls ~ Someone richer coming in can’t lower it.
> The average jumps to about $1 million, and nobody there got any richer.
@order dig own
Someone gives you an average to settle an argument.
? Put these in order.
+ Ask what’s being averaged, and over whom
+ Ask for the middle one and the spread
+ If the spread is wide, ask whether there are groups in it that differ
+ Compare like with like, group by group
> By the last step you often have a different answer, or a better question.`,
  }),
  skill({
    id: 'logic.base-rate', title: 'How common was it to start with?', facts: 'base-rate own',
    idea: 'A test that’s right 90% of the time beeps. Is the thing there? You can’t tell yet, because it depends on how common the thing is. If it’s rare, most beeps are false alarms, since there are so many more chances to be wrong. The easy way to see it is to stop using percents and count people. Picture 1,000 of them, and work out who’d beep and why.',
    hint: 'Picture 1,000. How many really have it, and how many beep anyway?',
    example: `| Bags | 1,000
| With a lost phone inside | 10
| Beep, of those 10 | 9
| Beep by mistake, of the other 990 | 99
> The scanner beeps 108 times, and 9 of those are phones.
> It’s right 90% of the time, and still 11 of 12 beeps are wrong.`,
    make: {
      number: [
        ['false-ones', (r) => {
          const all = 1000, has = r.pick([20, 40, 60, 100]), miss = r.pick([5, 10, 20])
          return { scene: { text: [`Of ${num(all)} parcels, ${has} hold a battery. A scanner beeps for ${miss}% of the parcels that don’t.`] }, ask: 'How many parcels with no battery set it off?', num: count((all - has) * miss / 100, 'parcels'), slips: [[all * miss / 100, `That’s ${miss}% of all ${num(all)}. Take the ${has} with batteries out first.`], [has * miss / 100, 'That’s a share of the ones that do have a battery.']], why: `${num(all - has)} have no battery, and ${miss}% of ${num(all - has)} is ${num((all - has) * miss / 100)}.` }
        }],
        ['beeps', (r) => {
          const has = r.pick([10, 20, 40]), hit = r.pick([80, 90, 100]), no = 1000 - has, wrong = r.pick([49, 98, 196]), caught = has * hit / 100
          return { scene: { rows: [['Phones tested', '1,000'], ['Broken', `${has}`], ['Broken, and flagged', `${caught}`], ['Fine, but flagged', `${wrong}`]] }, ask: 'A phone is flagged. What’s the chance it’s broken, to the nearest percent?', num: count(Math.round(caught / (caught + wrong) * 100), '%'), slips: [[hit, 'That’s how many broken ones get flagged. The question starts from a flag.'], [has / 10, 'That’s the chance before the test.']], why: `${caught + wrong} are flagged and ${caught} of them are broken: ${caught} ÷ ${caught + wrong} is about ${Math.round(caught / (caught + wrong) * 100)}%. Most of the ${no} fine ones weren’t flagged, but enough were.` }
        }],
      ],
      predict: [
        ['which', (r) => {
          const [person, common, one, rare, other] = r.pick([['is quiet and likes poetry', 'store clerks', 'A store clerk', 'poets', 'A poet'], ['is very neat and loves maps', 'office workers', 'An office worker', 'map makers', 'A map maker'], ['is strong and loves the sea', 'builders', 'A builder', 'lighthouse keepers', 'A lighthouse keeper']] as const), per = r.pick([60, 100, 200, 500]), a = r.pick([80, 90]), b = r.pick([5, 10])
          const from = per * b / 100, to = a / 10
          return { scene: { text: [`Someone ${person}. Their town has ${per} ${common} and 10 ${rare}. That description fits ${a}% of the ${rare} and ${b}% of the ${common}.`] }, ask: 'Which is this person more likely to be?', options: from > to ? [good(one), opt(other, 'The description fits them well. But count how many people of each kind it fits.')] : [opt(one, 'There are more of them. This time the description fits too few of them to make up for it.'), good(other)], then: `The description fits ${from} of the ${common} and ${to} of the ${rare}.`, why: 'How well the words fit is half of it. How many there are to begin with is the other half.' }
        }],
      ],
    },
    items: `
@all what-need base-rate
A smoke alarm goes off in your building.
? What would help you judge how likely a real fire is?
= How many times it’s gone off with no fire
= How many fires there are in buildings like this
- How loud it is ~ It’s just as loud either way.
- What color the alarm is ~ That can’t matter.
> Leave the building first. Then you can do the arithmetic outside.
@all rare base-rate
A test for a rare fault in cars is right 95% of the time, and one car in 1,000 has the fault. Your car’s test says yes.
? What’s true?
= It’s still more likely to be fine
= A second, different test is worth doing
- There’s a 95% chance it has the fault ~ Of 1,000 cars, 1 has it, and about 50 fine ones get a yes.
- The test was a waste of time ~ It took you from 1 in 1,000 to about 1 in 50. That’s a lot.
> A yes moves you up a long way, from very unlikely to still not likely.
@wrong near-home own
“Most car crashes happen within a few miles of home, so roads near home are the most dangerous.”
? Which reply misses what’s going on?
- People drive near home a lot. ~ That’s the key to it.
- You’d want crashes for each mile driven. ~ Yes, that’s a fair comparison.
= It’s safer to park far away and walk the rest.
- A road nobody uses has no crashes. ~ True, and it shows the problem.
> The more you drive on a road, the more of everything happens to you there, crashes too.
@wrong lefty own
Ten percent of a team is left-handed. In a list of 20 players who got hurt, 2 were left-handed.
? Which conclusion is wrong?
- 10% of the hurt players were left-handed. ~ 2 of 20 is 10%.
= Being left-handed protects you, since only 2 were hurt.
- Left-handers were hurt about as often as others. ~ That’s what it shows.
- You need to know how many left-handers there are. ~ Right. That’s what to compare with.
> Two sounds like few until you know they’re only a tenth of the team.
@choose two-numbers base-rate
A bag scanner “catches 99% of knives”.
? What else do you need, to know what a beep means?
= How many bags have one, and how many others beep
- How many knives are made and sold each year ~ Few of them will be in this line.
- How long the scanner takes on each bag ~ That’s about the line, not about the beep.
- How many beeps there were yesterday, and the day before that ~ It won’t tell you which ones were real.
> Without those two, 99% tells you about knives and nothing about beeps.
@order count own
A test beeps. Put the counting in order.
? What comes first?
+ Picture 1,000
+ Work out how many of them really have it
+ Work out how many of those would beep, and how many of the others would beep anyway
+ Compare the real beeps with all the beeps
> Counting people gives the same answer as the percents, and you can see why.`,
  }),
  skill({
    id: 'logic.regression', title: 'After an extreme, something ordinary', facts: 'regression own',
    idea: 'Most results are part skill and part luck. A very good day usually had good luck in it, and luck doesn’t come back on request. So the next one is likely to be closer to normal, whatever you do. The same goes for a very bad day. It’s easy to give the credit to what you did in between: the scolding, the new shoes, the tea. This is called regression to the mean.',
    hint: 'What usually happens next, if nobody does anything?',
    example: `| Usual score | About 70
| Last week | 52, a terrible day
| Then | A long talk with the coach
| This week | 69
> 69 is just a usual week.
> It would probably have come without the talk. To know, you’d need players who had a bad week and no talk.`,
    make: {
      number: [
        ['usual', (r) => {
          const u = r.int(12, 30), off = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)], four = [...off, -(off[0] + off[1] + off[2])], top = u + r.int(16, 22), list = four.map((x) => u + x)
          return { scene: { text: [`Points a player scored in four usual games: ${list.join(', ')}. Then came a game with ${top}.`] }, ask: 'With only this to go on, what’s your best guess from the usual games for the next one?', num: count(u, 'points'), slips: [[top, 'That game was far from usual. It’s the least likely one to happen again.'], [top + (top - u), 'One big game isn’t a climb.']], look: 'Take the average of the four usual games.', why: `The four usual games average ${u}. One great game might nudge your guess up a little, but the next one will likely be nearer ${u} than ${top}.` }
        }],
        ['skill-part', (r) => {
          const avg = r.int(5, 7) * 10, up = r.pick([10, 12, 16, 20]), keep = r.pick([50, 25, 75])
          return { scene: { text: [`Class average on a quiz: ${avg}. In past years, students who were above average on the first quiz kept about ${keep}% of that lead on the next one. Someone gets ${avg + up}.`] }, ask: 'What would you guess for their next quiz, if the class average stays the same?', num: count(avg + up * keep / 100, '', Number.isInteger(up * keep / 100) ? 0 : 1), slips: [[avg + up, 'That keeps the whole lead. Part of it was luck.'], [avg, 'That gives up the whole lead. Part of it was real.']], why: `${keep}% of ${up} is ${num(up * keep / 100)}, so ${avg} + ${num(up * keep / 100)} = ${num(avg + up * keep / 100)}. Still good, and closer to the middle.` }
        }],
      ],
      predict: [
        ['next', (r) => {
          const [what, hi, lo, usual] = r.pick([['A runner’s usual time for a mile is about 7:00.', 'faster', 'slower', '7:00'], ['A shop usually sells about 40 cups a day.', 'more', 'fewer', '40'], ['A bowler usually scores about 120.', 'higher', 'lower', '120']] as const), up = r.bool()
          const one = { '7:00': up ? '6:10' : '7:55', 40: up ? '95' : '6', 120: up ? '210' : '55' }[usual]
          return { scene: { text: [`${what} Today it was ${one}, and nothing special had changed.`] }, ask: 'What’s most likely next time?', options: [good(`Somewhere nearer ${usual}`), opt(`About ${one} again`, 'Days like that are rare. That’s why it stood out.'), opt(`Even ${up ? hi : lo}`, 'One day isn’t a direction.')], then: `Most days are near ${usual}, so most next days are too.`, why: 'An unusual day is usually followed by a more usual one.' }
        }],
      ],
    },
    items: `
@all what-else regression
A town puts up a warning sign at the corner with the most crashes last year. This year there are fewer.
? What could explain it?
= The sign worked
= Last year was unusually bad, and this one’s ordinary
- The corner was picked because it was typical ~ It was picked because it was the worst.
- Signs always cut crashes ~ That’s what we’re trying to find out.
> Choose the worst of anything, and it’ll probably look better next time. That alone doesn’t mean the sign failed, either.
@all test-it regression
How could the town find out whether signs work?
? Which of these would help?
= Take the ten worst corners and put signs at five, chosen by chance
= Look at several years, not only the worst one
- Put a sign at the worst corner and wait ~ It would probably improve either way.
- Ask the company that makes the signs ~ It’ll say yes.
> The five corners without signs show what would have happened anyway.
@all where own
? Where might you see this happen?
= A new star’s second season
= The day after your worst headache
= The second quiz of whoever came top in the first
- Counting the stairs in your house twice ~ There’s no luck in it, so there’s nothing to drift back.
> It needs some luck in the result. The more luck, the bigger the slide back.
@wrong pilots regression
A flight teacher found that after praise for a great landing, the next one was usually worse, and after a scolding for a bad one, the next was usually better.
? Which conclusion is wrong?
- Great landings are usually followed by more ordinary ones. ~ That’s what happens with luck in it.
- Bad landings are usually followed by better ones. ~ Yes. Bad luck doesn’t last either.
= Praise hurts and scolding helps.
- You’d want to see what happens with neither. ~ Yes. That’s how you’d find out.
> It’s from a true story told by a psychologist. The next landing was going to be more ordinary either way.
@wrong tea own
You had the worst cold of your life on Tuesday, drank a special tea, and felt better by Friday.
? Which thought goes wrong?
- Colds get better by themselves. ~ They usually do.
- I took it when I was at my worst. ~ That’s the thing to notice.
- I’d need people who had a cold and no tea. ~ Right. That’s a comparison.
= The tea must be what did it.
> You reach for a cure at the bottom, and from the bottom the only way is up.
@choose top-ten own
Ten players have the best scores in week 1. In week 2, most of the ten do worse.
? What’s the most likely reason?
= Some of week 1 was luck
- They stopped trying ~ It could happen to one or two. Not to most, every time.
- Fame made them nervous ~ It’s a good story. You’d see the same drop with nobody watching.
- The others cheated ~ There’s no sign of that, and it isn’t needed.
> Being in the top ten takes skill and a good day. The skill comes back.
@choose bad-first own
The students with the lowest scores on a quiz get a new workbook. Their next scores go up.
? What’s the best next step?
= Compare with low scorers who didn’t get one
- Buy the workbook for the whole school ~ The scores might have gone up without it.
- Throw it out, since it was luck ~ Maybe it helped. You don’t know yet.
- Give it to the top students too ~ Their scores will probably fall, and that won’t mean much either.
> Low scores tend to rise next time anyway. The question is whether these rose more.
@order explain own
The worst team last year is better this year, and it has a new coach.
? Put these in order.
+ Notice that it was picked out because it was the worst
+ Guess where it would be with no change at all
+ Compare that with where it really is
+ Give the coach credit for some of the difference, at most
> Most people jump right to the last step and give the coach all of it.`,
  }),
] }
