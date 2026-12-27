// Time and marks: lettered parts, the clock, what a reader looks for, and
// answers that nearly get there.

import { skill, type Unit } from '../../plain/kit.ts'
import { four, whole } from '../help.ts'

/** What an answer is missing, and what to say to someone who thought it was that. */
const LACKS = [
  ['It’s too vague to check', 'It’s clear enough what it says. The trouble is elsewhere.'],
  ['It only says the question again', 'It does add something to the question. It isn’t the right thing.'],
  ['It says what happened, not why', 'What’s missing here isn’t a reason.'],
  ['It’s turned around: a cause for an effect, or a gain for a cost', 'Nothing in it is turned around.'],
] as const
/** A part, a near miss, and what it lacks. */
const NEAR = [
  ['Explain why the port grew.', 'The port grew from 3 docks to 20 in ten years.', 2], ['Explain why the farmers left.', 'The farmers left in 1934, most of them by truck.', 2], ['Explain why the law was changed.', 'The council changed the law in May, by nine votes to four.', 2],
  ['Describe one effect of the new road.', 'It made things harder for some people.', 0], ['Identify one thing the map shows about rainfall.', 'There’s quite a lot of it in places.', 0], ['Describe one way the city changed.', 'It got nicer in certain areas.', 0],
  ['Explain why the mine closed.', 'The mine closed because it was shut down.', 1], ['Explain why the harvest failed.', 'The harvest failed because the crops didn’t succeed.', 1], ['Explain why the town is crowded.', 'It’s crowded because there are so many people in it.', 1],
  ['Describe one effect of the strike.', 'The strike started because pay had been cut by a fifth.', 3], ['Identify one cost of the dam.', 'The dam made enough power for 40,000 homes.', 3], ['Explain one reason people moved to the city.', 'So many people came that six families shared one house.', 3],
] as const

export const MARKS: Unit = { title: 'Time and marks', skills: [
  skill({
    id: 'src.parts', title: 'Parts A to G, a point each', facts: 'own',
    idea: 'A long question is often several short ones with letters. Each letter has its own point, and no other letter can earn it. Read them all first. Then write the letter, answer just that part, leave a line, and go on. Part D is worth as much as part A, even if it’s harder. No introduction, no ending.',
    hint: 'One letter, one job, one point. What does this letter ask for, and nothing else?',
    example: `One question about a harbor, in four parts:
| A. Identify the busiest month | “July.”
| B. Describe the change from March to July | “It went from 20 ships to 75.”
| C. Explain why | “The ice is gone by May, so big ships can get in.”
| D. Explain one problem | …
> A is done in one word. B has two numbers. C has a reason.
> If D won’t come, leave some room and move on. A, B and C already count.`,
    items: `
@choose where own
You’re writing part B, and you see that you’ve just written a good reason for part C.
? What’s the best thing to do?
= Write it once more under C, in a few words, and go on
- Leave it in B, since the reader will see it there anyway ~ Maybe, and maybe not. Don’t make a reader hunt for it.
- Draw a line through B, and start it again from the top ~ It isn’t wrong there. It’s only that C needs it too.
- Go on to D, since both B and C are finished now ~ C is still empty, for anyone who looks under C.
> Each letter is looked at by itself. A few words under the right one are safe.
@choose one-only own
Part A says: “Identify ONE cause of the fire.”
? You can think of three. What should you write?
= The one that you’re the surest of, and nothing else beside it
- The three of them, in case one turns out to be wrong ~ Many readers look only at the first one, and a wrong one beside it can hurt.
- The one that sounds the most unusual, so that yours stands out ~ Nobody is counting surprise.
- None yet, until you’ve worked out which of them mattered most ~ It says “one cause”, not “the main cause”.
> It asked for one, so one is a full answer. Save the time.
@wrong label own
? Which of these makes an answer harder to mark?
- Writing “C” in front of part C ~ The reader knows at once what it’s for.
- Leaving a blank line between parts ~ It’s easy to see where one stops.
- Saying “the graph shows 75 in July” in place of “it shows more then” ~ It tells the reader where to look.
= Running all of the parts together as one essay
> The points are there, but someone has to dig them out, letter by letter.
@wrong depends own
Part A asks for the year with the most rain, and you’ve read the wrong bar. Part B asks for a reason why rain can flood a town.
? Which of these isn’t so?
- A is lost. ~ It asked for one year, and that isn’t the one.
= B is lost too, since it comes after A.
- B can still be earned. ~ It’s a question of its own.
- It’s worth looking back at A if there’s time. ~ Always.
> Most parts stand by themselves. One slip costs one point, so keep going.
@sure same own
? When each part is worth one point, the hardest part is worth more than the easiest.
= false
> One each. That’s why it pays to do the ones you know first.
@sure order own
? You have to answer the parts in the order they’re printed.
= false
> Unless it says so, do them as they come to you, with the letter on each. Leave room for the ones you’ve skipped.
@sure read-all own
? It helps to read every part before you write any.
= true
> You’ll see which one each idea belongs to. Sometimes a later part gives away something about an earlier one.
@all b-needs own
Part B: “Using the table, describe one difference between the two towns.”
? What does it need?
= Something from the table
= Both towns
- A reason for the difference ~ “Describe” doesn’t ask why. The next part might.
- Every difference you can find ~ It says one.
> Underline the small words: using the table, one, difference, two.
@all skip own
Part D has you stuck.
? Which are sensible?
= Leave room, and do E
= Write one short try before the time is up
- Stay with it until it’s done ~ E, F and G are worth a point each, and they may be easy.
- Give up on the rest ~ Nothing in D says that E is hard.
- Fill the space with what you know about something else ~ It can’t earn D’s point.
> A blank is sure to earn nothing. A short try at the end might.
@order plan own
A question has six parts. Put these in order.
? What would you do first, and what then?
+ Read all six parts and the source
+ Write the parts you’re sure of
+ Go back to the ones you skipped
+ Check that each letter has something under it
> The sure points first. Then the hard ones, with whatever time is left.
@order size own
? Put these parts in order, from the one that needs the fewest words to the one that needs the most.
+ Identify the largest city on the map.
+ Describe where the large cities are.
+ Explain why they’re there.
+ Explain to what extent the map shows where people live today.
> A name, a pattern, a reason, and then a judgment with something on each side.
@predict essay own
Two people know the same things. One writes an introduction of five lines, then runs out of time at part E. The other writes “A.” and starts.
? Who earns more, with one point a part?
= The one who starts at A
- The one with the introduction, since it reads better ~ No letter asked for it, so there’s no point for it.
- The same, since they know the same ~ What’s in your head doesn’t count until it’s under a letter.
< The second one gets to G.
> Good writing still matters: it’s clear and short, and it answers the letter.`,
  }),
  skill({
    id: 'src.time', title: 'Your minutes', facts: 'own',
    idea: 'Before you write, divide. Take off a few minutes to read and a few to look it over. Share out the rest by the parts, and note the time when you should be starting each question. A part that takes three times its share is costing you two others. Leave it, and come back.',
    hint: 'Minutes for reading and checking come off first. Then divide by the number of parts.',
    example: `You have 50 minutes for two questions of 7 parts each.
| Reading | 5 minutes
| Looking it over | 3 minutes
| Writing | 42 minutes
> 42 ÷ 14 parts is 3 minutes a part.
> So the second question starts 26 minutes in: 5 to read, and 7 × 3 for the first.
> “Identify” may take half a minute. That’s where the time for “explain” comes from.
> While you read, mark the parts you’re sure of. Start with those.`,
    make: {
      number: [
        whole('a-part', 'minutes', (r) => {
          const qs = r.int(2, 3), parts = r.pick([4, 5, 6, 7]), each = r.int(2, 4), read = r.pick([4, 5, 6, 8]), n = qs * parts * each + read
          return { scene: { text: [`You have ${n} minutes. There are ${qs} questions, with ${parts} parts each. You keep ${read} minutes for reading and looking it over.`] }, ask: 'How many minutes is that for each part?', value: each, slips: [[(n - read) / qs, `That’s for a whole question. Each one has ${parts} parts.`], [(n - read) / parts, `That leaves out that there are ${qs} questions.`]], why: `${n} − ${read} = ${n - read}, and there are ${qs} × ${parts} = ${qs * parts} parts. ${n - read} ÷ ${qs * parts} = ${each}.` }
        }),
        whole('start-by', 'minutes', (r) => {
          const parts = r.pick([5, 6, 7]), each = r.int(2, 4), read = r.pick([3, 5, 6, 8]), third = r.bool(), before = third ? 2 : 1
          return { scene: { text: [`You read for ${read} minutes. Then you give each part ${each} minutes. Every question has ${parts} parts.`] }, ask: `How many minutes from the start should you begin question ${before + 1}?`, value: read + before * parts * each, slips: [[before * parts * each, 'Add the minutes you spent reading.'], [read + (before + 1) * parts * each, 'That’s when it should be finished.'], [read + parts * each, 'That’s when question 2 begins.']], why: `${read} for reading, and ${before === 1 ? 'one question' : 'two questions'} of ${parts} × ${each} = ${parts * each} minutes${before === 1 ? '' : ' each'}: ${read + before * parts * each}.` }
        }),
      ],
    },
    items: `
@wrong spend own
You have ten minutes left and three parts to go.
? Which is the worst use of them?
- Three minutes on each, and one to look it over ~ That gives every part a try.
- The part you know best, then the other two ~ The surest point first.
= All ten on making the first of them perfect
- A line or two on each, then more on any that needs it ~ Nothing is left blank.
> The first one can’t earn more than its one point. The other two would earn nothing.
@wrong check own
? You have two minutes at the end. Which is the least useful?
= Copy an answer out again in better handwriting
- See that each letter has something under it ~ A missed part is a missed point.
- Read each verb again, and your answer to it ~ You may find an “explain” with no reason.
- See that numbers have their units and years ~ It takes seconds, and it can save a point.
> If it can be read, it can be marked. Two minutes are better spent on what’s missing.
@sure even own
? Every part should get the same number of minutes.
= false
> The share is only a guide. “Identify” takes less and “explain” takes more. What counts is that they even out.
@sure early own
? If you finish early, it’s worth going back to a part you were unsure of.
= true
> With fresh eyes you may see the word you missed the first time. Change it only if you have a reason.
@all behind own
You’re halfway through the time, and a third of the way through the parts.
? What would help?
= Go to the parts that want only a name or a number
= Write shorter
- Skip the reading of the last source ~ Then its parts are guesses.
- Go back and add to part A ~ It’s done.
> Points that take half a minute are the quickest way to catch up.
@all worth-it own
? What’s worth the first few minutes?
= Reading every part before you write
= Reading the title and the heads of the table
= Marking the parts you’re sure of
- Writing a first draft of everything ~ There won’t be time to write it twice.
> Those minutes come back. You won’t answer the wrong question, or start with the hardest part.
@order stuck own
You’ve been on part C for six minutes, and its share was three.
? Put these in order.
+ Finish the sentence you’re in
+ Leave a few lines blank
+ Do the parts after it
+ Come back to C with whatever is left
> A sentence with no end earns nothing, so end it. Then go where the points are.`,
  }),
  skill({
    id: 'src.reader', title: 'What the reader looks for', facts: 'own',
    idea: 'Whoever marks this has a list: for each part, what has to be there. They go down the list and look for it. So make it easy to find. Use the plain word for the thing. Name what you’re pointing at. Nobody gives a point for long words, and nobody can give one for what you meant but didn’t write.',
    hint: 'If someone had ten seconds for this part, would they find the thing it asked for?',
    example: `Part C: “Explain one reason the river town grew.”
| The reader’s list says | A reason, tied to growth
| “It was in a good place” | A good place for what?
| “Boats had to stop there, so inns and shops opened” | There’s the reason, and there’s the growth
> The second takes ten words. The reader can put a finger on both halves.
> Small slips are usually fine. A misspelled word still counts if it’s clear what you meant. If you change your mind, one line through the old answer is enough.
> Don’t leave two answers for the reader to pick from. A second guess can lose the point.`,
    items: `
@choose find own
Part B: “Describe one change in the city’s shape after 1950.”
? Which answer can a reader find the point in fastest?
= It spread out along the new highways
- After 1950, which was a time of many great changes, the city changed too ~ It gets to the end without naming a change.
- There were a number of factors that had an impact on the city’s urban form ~ Long words, and no change named.
- The population of the city, which was already large in 1950, went on growing ~ That’s its size. The part asks about its shape.
> A change, in the city’s shape, in seven words.
@choose they own
“They made them do it, and it caused a lot of problems for them.”
? What’s the quickest way to fix this answer?
= Put names in for “they”, “them” and “it”
- Make it longer, with a few more examples of the same kind ~ More of the same would still leave a reader asking who.
- Put in longer words, so that it sounds more like a book ~ It isn’t the sound that’s wrong.
- Add “in conclusion” before the last part of the sentence ~ That adds two words and no meaning.
> “The owners made the miners live in company houses, and it put the miners in debt.” Now it can be marked.
@wrong contradict own
Part A: “Identify the year sales were highest.” The graph peaks in 2016.
? Which answer could lose the point?
- 2016 ~ That’s the year.
= 2016, or maybe 2018.
- It was 2016. ~ That’s the year, in a whole sentence.
- Sales were highest in 2016, at about 900. ~ The year, and a number that’s on the graph.
> Two answers to one question leave the reader to choose, and that’s your job.
@wrong jargon own
? Which sentence would you cut from an answer?
- Farmers sold less, because the road was under water. ~ Who, what and why.
- Prices doubled between May and July. ~ A fact with its months.
- That hurt the poor most, since food took up more of their pay. ~ It has a reason in it.
= It is important to consider that there are many different sides to this.
> It could go in front of any answer to any question, so it does nothing for this one.
@sure spelling own
? A misspelled word usually costs the point, even when the meaning is clear.
= false
> When it’s marked for what it says, a reader needs to know what you meant. Get the names right if you can, and don’t stop to worry over the rest.
@sure mind own
? If you leave out a step, a reader will usually fill it in for you.
= false
> They may well know it. They still have to mark what’s on the page.
@sure strike own
? If you’ve changed your mind, one clean line through the old answer is enough.
= true
> The reader skips it. Blacking it out only takes longer.
@all easy own
? What makes a point easy to find?
= The letter of the part in front of it
= The answer in the first sentence
= The name of the thing, and not “it”
- An introduction to each part ~ It puts more words in front of the point.
> Think of someone reading the eightieth answer of the day. Be kind to them.
@all list-has own
Part D: “Explain one way the bridge changed daily life on the island.”
? What would be on the reader’s list?
= Something that changed for people there
= How the bridge led to it
- When the bridge was built ~ Nothing in the part asks for it.
- How long the bridge is ~ That’s about the bridge, not about life there.
> Take the part apart, and you can write the list yourself: one way, daily life, and “explain”.
@order clearer own
The part: “Explain one effect of the new law.”
? Put these answers in order, from the hardest to mark to the easiest.
+ It had an effect on them
+ The new law had an effect on workers
+ The new law cut the workers’ day to ten hours
+ The new law cut the workers’ day to ten hours, so they had evenings at home
> First who, then what, then what came of it.
@order trim own
? Put these in order, from the longest way round to the most direct.
+ In my opinion, one could say that it might be argued that the canal was useful
+ I think that the canal was useful to the town
+ The canal cut the cost of coal in half
> The last one doesn’t even say “useful”. It shows it, and that’s stronger.
@predict two-in-one own
Part C asks for one reason. An answer has a good reason, then two lines that say how interesting the subject is.
? What do the two lines earn?
= Nothing
- A little extra, for showing interest ~ There’s no line for that on the reader’s list.
< The reader finds the reason, gives the point, and goes on to D.
> Stop when the part is answered. The time is yours again.`,
  }),
  skill({
    id: 'src.near', title: 'Nearly there', facts: 'own',
    idea: 'Most lost points are near misses, by people who knew the answer. There are four usual kinds. It’s too vague to check. It says the question again. It says what happened when you were asked why. Or it’s turned around: a cause for an effect. Each is cured by one more look at the verb, and usually by one more sentence.',
    hint: 'Check four things: is it exact, is it new, does it do what the verb says, is it about what was asked?',
    example: `Part C: “Explain why the lake shrank.”
| It got smaller over time | The question again
| It lost half its water by 1990 | What, not why
| Because of people | A why, and too vague
| Farms took water from the river that feeds it | There it is
> The third one was close. “What did people do?” is all that was missing.
> Turned around would be: “The lake shrank, so the farms dried up.” That gives what came after. The part asks what came before.
> A gain is turned around too, if the part asks for a cost.`,
    make: {
      choose: [['what-lacks', (r) => {
        const [ask, said, k] = r.pick(NEAR)
        return { scene: { text: [`The part: “${ask}”`, `The answer: “${said}”`] }, ask: 'What’s wrong with it?', options: four(LACKS[k][0], LACKS.flatMap(([t, not], i): [string, string][] => (i === k ? [] : [[t, not]]))), why: ['Harder how? How much is a lot? Nobody could go and see whether it’s so.', 'Take away the words of the question, and nothing is left.', 'You’d read it and still ask “but why?” It needs a reason.', 'It gives what came before for what came after, or what was won for what was lost. Read the part once more.'][k] }
      }]],
    },
    items: `
@wrong which-lands own
Part B: “Explain one reason the market moved.”
? Which answer earns the point?
= The old square was too small for trucks, so sellers couldn’t get in.
- The market moved in 1902. ~ That’s when.
- It moved for a number of reasons. ~ Name one of them.
- The market is on the hill now. ~ That’s where it went.
> There’s one reason, and what it led to. The others are each a sentence short.
@wrong still-vague own
? Which answer is still too vague to check?
- Rents rose from $600 to $950. ~ Two numbers.
- The school lost its two buses. ~ You could count them.
= People’s lives were affected negatively.
- The clinic closed on weekends. ~ That’s exact.
> Whose lives, and how? Put in one thing that got worse, and it’s an answer.
@wrong turned own
Part: “Identify one cost of the new airport.”
? Which answer is turned around?
- Moving the airport had its costs. ~ That’s the question again.
- It was hard on some people nearby. ~ Hard how? That’s too vague to check.
- The noise wakes two villages every night. ~ That’s a cost, and a clear one. It would earn the point.
= It brought 3,000 visitors in its first summer.
> That’s a gain, and the part wants a cost. It’s exact, and it’s the wrong way around.
@sure half own
? “Because of technology” is a full reason why a factory closed.
= false
> Which technology, and what did it do? “Machines could do the work of ten people” is a reason.
@sure add own
? A near miss often needs only a few more words.
= true
> “It’s hot there” becomes “It’s hot there, so crops need water twice a day.” The idea was right all along.
@all fixes own
Part: “Describe one effect of the new school.” The answer: “It had a good effect.”
? Which additions would fix it?
= Children no longer walk four miles
= Forty adults now learn to read there at night
- It was a very good effect ~ That’s the same thing, louder.
- It was built with money from the state ~ That’s how it came about, not what it did.
> Each one is a thing that changed, for someone, that you could go and see.
@all why-missing own
? Which of these say what, where a why was asked for?
= The city grew by a third.
= The river changed its course in 1911.
- The river moved because the flood cut a new channel. ~ A cause and what came of it.
- The city grew, since the mill paid double. ~ “Since” brings in the reason.
> Look for a cause that leads somewhere. If there’s only a change, it’s half of an answer.
@order nearer own
The part: “Explain why the island’s birds died out.”
? Put these answers in order, from the farthest off to the one that gets the point.
+ The island had many beautiful birds
+ The birds died out in the 1700s
+ The birds died out because of ships
+ Rats came on the ships and ate the birds’ eggs
> Off the subject, then what, then a cause with no “how”, then the whole chain.
@order repair own
The part: “Explain one effect of the drought.” The answer: “It was bad for farmers.”
? Put this repair in order.
+ Read the verb again: it says “explain”
+ Ask how it was bad: the wells ran dry
+ Ask what that led to: they had to sell their cows
+ Write it as one sentence: the wells ran dry, so farmers had to sell their cows
> The first answer wasn’t wrong. It stopped two questions too soon.`,
  }),
] }
