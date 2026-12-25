// Arguments that slip, and how to look at where something comes from. Every
// source, writer and page in here is made up.

import { skill, type Unit } from '../../plain/kit.ts'

export const SLIPS: Unit = { title: 'Arguments that slip', skills: [
  skill({
    id: 'logic.person', title: 'About the person, not the point', facts: 'fallacies own',
    idea: '“Don’t listen to them, they can’t even park.” That may be so, and it says nothing about whether they’re right. Going after the person and not the point is an old trick, called ad hominem. The other side of it is trusting a point because of who says it: a star, a friend, the crowd. Who’s speaking can be a reason to check harder. It can’t make the point true or false.',
    hint: 'Cover the name. Does the point still stand, or still fall?',
    example: `| Said | “The bridge needs repairs.”
| Reply 1 | “You’re not an engineer.”
| Reply 2 | “It was checked in May. Here’s the report.”
> Reply 1 is about the speaker. The bridge might still need repairs.
> Reply 2 is about the bridge.`,
    items: `
@wrong ref own
Someone says the new schedule leaves no time to get between classes.
? Which reply doesn’t deal with that?
- “How far apart are your rooms?” ~ That’s right on the point.
- “It’s four minutes. Let’s walk it and see.” ~ That checks it.
= “You’re late for everything anyway.”
- “Some teachers let you leave early.” ~ It may not fix it, but it’s about it.
> Being late a lot doesn’t make four minutes longer.
@wrong hypocrite fallacies
A coach who never stretches tells the team to stretch.
? Which reply slips?
= “You don’t do it, so it can’t matter.”
- “What does it help with?” ~ A good question about the advice.
- “Is there anything to read on it?” ~ That goes to the reason.
- “You should do it too, then.” ~ Fair, and it doesn’t say the advice is wrong.
> Someone can give good advice and not take it. Most of us do.
@wrong star own
? Which of these is the best reason to buy the bike?
- “The fastest rider in the world is in the ad.” ~ They were paid to be, and would be fast on another.
- “Everyone’s getting one.” ~ They may all be guessing.
- “It’s the one my cousin’s friend swears by.” ~ One person you’ve never met.
= “It’s been tested on hills like the ones here.”
> Somebody tried it where you’d ride it. The rest only tell you who likes it.
@wrong paid own
A study says a certain bread is good for you. The bread’s maker paid for it.
? Which reply goes too far?
- “Let’s look harder at how it was done.” ~ Yes, that’s what the money should make you do.
- “Did anyone else find the same?” ~ That’s the best question here.
= “They paid for it, so it’s false.”
- “It’s good that they said who paid.” ~ It is. Now you know to check.
> Who paid is a reason to look closely. What you find when you look is what counts.
@wrong recipe own
The worst cook you know says, “This soup needs salt.”
? Which reply makes the most sense?
- “You burned the toast last week.” ~ That’s about the cook. Is the soup short of salt or not?
- “You’d say that about any soup.” ~ It’s a guess about the cook, not the soup.
= “Let me taste it.”
- “Nobody else has said so.” ~ Maybe nobody else has tried it.
> The soup is right there. You don’t need to settle who’s a good cook.
@order cover own
You hear a point from someone you can’t stand.
? Put these in order.
+ Write the point down without the name
+ Read it as if a friend had said it
+ Check the reasons it gives
+ Agree with whatever holds up
> It’s annoying when they’re right. It’s worse to be wrong because of them.
@choose best-reply own
“You’re 14. What would you know about it?”
? What’s the strongest reply?
= “Which part of what I said is wrong?”
- “You’re old. What would you know?” ~ That goes after them, just as they went after you.
- “I’m nearly 15.” ~ Now you’re both talking about age.
- “Lots of people my age agree with me.” ~ A crowd isn’t a reason either.
> It walks the talk back to the point without a fight.
@choose expert own
A famous chemist says a certain phone is the best.
? How much should that count?
= As much as any other phone user’s view
- A lot, since scientists are careful ~ In the lab, on chemistry.
- More than a phone repairer’s view ~ The repairer sees hundreds of phones, opened up.
- It’s a reason not to buy it ~ Being a chemist doesn’t make them wrong, either.
> Knowing a lot about one thing doesn’t spread to everything else.
@all when-ok own
? When does it make sense to look at who’s speaking?
= They say “I saw it”, and you wonder if they were there
= They’d make money if you believed them
= They say they’re an expert, and you ask what in
- You don’t like how they dress ~ That can’t tell you anything about the point.
> If you’re asked to take someone’s word, then their word is part of the evidence.
@all slip-ones fallacies
? Which of these are about the person and not the point?
= “Of course you’d say that, you’re a dog owner.”
= “Typical of someone who failed math.”
- “That number’s from 2009.” ~ That’s about the number.
- “I don’t follow your second step.” ~ That’s about the argument.
> “You would say that” feels like an answer. It’s only a guess about why they said it.
@all crowd fallacies
“Two million people can’t be wrong!”
? What’s fair to say back?
= They might all have heard it from the same place
= How did they come to think so?
- Then two million people are foolish ~ That’s about the people again.
- If many believe it, it must be false ~ The crowd isn’t a reason for “no” either.
> A big crowd that checked for itself is worth something. A big crowd that copied is one person.
@order reply own
Someone attacks you and not your point.
? Put a good reply in order.
+ Let the jab go by
+ Say your point again, in one line
+ Ask which part of it they think is wrong
+ Listen to the answer
> You don’t have to win the part about you.`,
  }),
  skill({
    id: 'logic.two-ways', title: 'Only two choices, or one long slide', facts: 'fallacies own',
    idea: '“Either we cut the art class or the school goes broke.” Are those really the only two? Often there’s a third way that nobody mentioned, or a bit of both. This one’s called a false choice. Its cousin is the slide: “If we allow this, then that, and in the end disaster.” Each step has to be likely by itself. A chain of five “maybes” is a small maybe.',
    hint: 'Look for a third way. For a slide, ask how likely each step is.',
    example: `| Said | “If we let one student retake the quiz, soon nobody will study.”
| Step 1 | One retakes it. Sure.
| Step 2 | Everyone asks to. Maybe.
| Step 3 | The teacher always says yes. Not likely.
| Step 4 | Nobody studies. Why would they stop?
> The whole slide is even less likely than its weakest step.
> The teacher can stop at any step.`,
    make: {
      number: [
        ['chain', (r) => {
          const p = r.pick([50, 80, 90]), n = p === 50 ? r.int(2, 4) : 2, right = p === 50 ? 100 / 2 ** n : p * p / 100, places = [0, 0, 0, 1, 2][n]
          return { scene: { text: [`The first thing has happened, and there are ${n} steps to go. Say each step has ${p === 80 ? 'an' : 'a'} ${p}% chance once the one before it has happened.`] }, ask: 'What’s the exact chance of reaching the end, in percent?', num: { value: right, unit: '%', places }, slips: [[p, 'That’s one step. They all have to happen.'], ...(p * n <= 100 ? [[p * n, 'Chances of things that must all happen get multiplied, not added.'] as const] : [])], why: `${Array(n).fill(`${p}%`).join(' × ')} = ${right}%. Every step you add makes the end less likely.` }
        }],
        ['long-chain', (r) => {
          const p = r.pick([[50, 5, 3], [60, 3, 22], [70, 3, 34], [80, 4, 41], [90, 5, 59], [70, 4, 24], [60, 4, 13], [80, 3, 51]] as const)
          return { scene: { text: [`“If this, then that, and then the next thing.” Someone’s story has ${p[1]} steps. You’d give the first ${p[0] === 80 ? 'an' : 'a'} ${p[0]}% chance, and each of the others ${p[0]}% once the one before it has happened.`] }, ask: 'What’s the chance the whole story comes true, to the nearest percent?', num: { value: p[2], unit: '%', places: 0 }, slips: [[p[0], 'That’s for one step. The story needs all of them.']], look: `Multiply ${p[0] / 100} by itself, once for each step.`, why: `${p[0] / 100} multiplied ${p[1]} times is about ${p[2]}%. The whole story is less likely than any one of its steps.` }
        }],
      ],
    },
    items: `
@choose third-way fallacies
“You either love this team or you’re not a real fan.”
? What’s left out?
= Fans who like it and grumble
- People who’ve never seen a game at all ~ They’d agree they aren’t fans.
- Fans of other sports ~ That’s about something else.
- The team’s owner ~ One person, and beside the point.
> Loving something and seeing its faults go together fine.
@choose slide own
“If they build one coffee shop on our street, it’ll be all coffee shops in five years.”
? What’s the best question to ask?
= “Why would a second one open?”
- “Don’t you like coffee?” ~ It’s about the person, not the street.
- “Why five years and not six?” ~ The number isn’t the weak spot.
- “What if it’s a tea shop?” ~ Then you’d have the same slide with tea.
> Ask about one step at a time. That’s where a slide holds or gives.
@all other-ways own
“Either we buy the new printer, or the club can’t make its posters.”
? What else could they do?
= Repair the old one
= Have them printed at a shop
= Borrow one for a day
- Buy the new printer next week ~ That’s the same choice, later.
> “Either, or” is a good moment to stop and count again.
@all real-two own
Sometimes there really are two choices.
? In which of these are there only two?
= The light is on or it isn’t
- You’re with us or against us ~ You can be neither, or agree with half.
= The number of chairs is odd or even
- Dinner’s pizza or nothing ~ There’s bread in the cupboard.
> Two choices is fine when one is just “not” the other.
@all strong-slide own
? Which of these slides has steps that hold?
= “If the pipe bursts, the floor gets wet, and then the rug does.”
- “If you skip one practice you’ll quit the team and leave school.” ~ Two big jumps, and no reason for either.
- “If we allow hats, next it’ll be costumes, then chaos.” ~ Somebody would have to say yes each time.
- “One late homework, and your whole year’s ruined.” ~ One late homework is a small part of a year.
> A chain isn’t wrong for being a chain. Check each link.
@wrong false-choice fallacies
? Which one hides other choices?
- “We could go Friday, Saturday, or some other day.” ~ It leaves room.
- “I can’t do both, so I’ll do the shorter one.” ~ A real choice, with a reason.
= “If you don’t sign, you don’t care.”
- “Do you want to eat inside or outside?” ~ That covers everywhere.
> You can care and still not sign. Maybe you want to read it first.
@wrong middle own
One person says 2 + 2 is 4. Another says it’s 6.
? Which thought goes wrong?
- One of them could just be wrong. ~ One is.
- Count it out. ~ That settles it.
= The truth is probably in the middle, so 5.
- Two sides don’t have to be equally good. ~ They don’t.
> A third way isn’t always the right one. Halfway between right and wrong is still wrong.
@wrong garden-slide own
“If we put a gate on the garden, people will feel shut out. Then they’ll stop coming, and the garden will die.”
? Which reply does the least?
= “That would be sad.”
- “Would a gate that’s never locked shut people out?” ~ It tests the first step.
- “Did people stop coming to the park with a gate?” ~ It checks a step against something real.
- “If fewer come, we could still water it.” ~ It breaks the last step.
> Agreeing that the end is bad doesn’t tell you whether you’d get there.
@order test-slide own
Someone tells you where it’ll “all end up”.
? Put these in order.
+ Write the steps down, one by one
+ Ask how likely each step is by itself
+ Find the weakest one
+ Ask what would stop it there
> Once it’s in steps it usually looks a lot less slippery.`,
  }),
  skill({
    id: 'logic.dodge', title: 'Answering something else', facts: 'fallacies own',
    idea: 'You said, “We should eat less candy.” The answer comes back, “So you want to ban birthday parties?” That’s a straw man: a flimsy copy of what you said, put up because it’s easy to knock down. Others dodge by changing the subject, or by going in a circle, where the reason is just the claim again. The cure is the same each time. Go back to what was really said.',
    hint: 'What was said? Is that what’s being answered?',
    example: `| Said | “I think the trip costs too much.”
| Straw man | “So you hate fun.”
| New subject | “What about last year’s trip?”
| Circle | “It’s worth it because it’s a good trip.”
| An answer | “It’s $40, and there’s help for anyone who needs it.”
> Only the last one is about what this trip costs.`,
    items: `
@word name-1 fallacies
“You want fewer tests? So you think nobody should learn anything.”
? It’s a flimsy copy of what was said, easy to knock down. What’s that called? A straw…
= man
& straw man
& strawman
- argument ~ The name is a figure made of straw: a straw…
> Nobody said that. It’s easier to answer than what they did say.
@word name-2 own
“It’s the best because it’s better than the others.”
? The reason goes around and comes back to the claim. What shape is that, in one word?
= circle
& circles
& circular
& circular reasoning
& loop
& ring
- line ~ A line would get somewhere.
> Take away the claim and nothing’s left. It’s called circular reasoning.
@wrong candy fallacies
Ana says, “I’d like a quiet hour in the library after lunch.”
? Which reply answers something Ana didn’t say?
- “Which hour?” ~ It’s about the idea.
- “Who’d keep it quiet?” ~ It’s a real worry about the idea.
= “We can’t have students sitting in silence all day.”
- “Some people work better with noise.” ~ That’s a reason against it.
> An hour became all day. That’s how a straw man gets built.
@wrong circle-one fallacies
? Which of these goes in a circle?
- “It’s the quickest way, since it has no lights.” ~ No lights is a real reason.
= “It’s the law because it isn’t allowed.”
- “It’s closed because the owner’s sick.” ~ That’s a cause.
- “It’s heavy because it’s made of iron.” ~ That tells you something new.
> “Isn’t allowed” is what “it’s the law” means. You’ve been told one thing twice.
@wrong what-about own
“The kitchen sink is leaking.”
? Which reply changes the subject?
- “Since when?” ~ It’s about the leak.
- “I tightened it, it’ll need a part.” ~ That’s an answer.
- “A bucket will do until Friday.” ~ It’s about the leak.
= “What about the time you broke the lamp?”
> The lamp may be a fair point some other day. The sink’s still leaking.
@wrong feelings own
A store is asked why the refund is late.
? Which part of its reply is an answer?
- “We value every customer.” ~ Nice, and it doesn’t say why.
- “Our team works very hard.” ~ Maybe so. The refund’s still late.
- “We’ve been open since 1987.” ~ That’s a new subject.
= “The bank sent it back on Monday.”
> Three warm lines and one answer. That’s the one to follow up.
@all straw-signs own
? Which are signs that a straw man is being built?
= A “some” has turned into “all”
= It starts with “So you’re saying…” and you weren’t
- They ask you to say more ~ That’s the opposite.
- They disagree with you ~ People can disagree with what you really said.
> “So you’re saying” isn’t always a trick. Sometimes it’s a check, and you can say “not quite”.
@all circle-more own
? Which of these give no reason at all?
= “You should trust me, because I’m trustworthy.”
= “It’s popular because so many people like it.”
- “It’s warm because it’s lined with wool.” ~ Wool is a reason.
- “I’m late because the bus broke down.” ~ A broken bus is a reason.
> Swap the two halves. If nothing changes, you’re in a circle.
@all answers own
“Why does the app need my location?”
? Which of these answer that?
= “To show the weather where you are.”
- “We take privacy seriously.” ~ A nice line. It would fit any question.
- “Other apps ask for more.” ~ That’s about other apps.
= “It doesn’t. You can say no.”
= “It’s for the map on the second screen.”
> An answer says what the location is for, or that it isn’t needed.
@order straw-order own
“We should read one less book this term.” Watch it change.
? Put these in order, from what was said to the flimsiest copy.
+ You’d like one less book this term
+ You’d like fewer books
+ You don’t like books
+ You want to close the library
> Each step is small. That’s why it helps to go back to the first line.
@choose back own
Someone answers a version of your idea that you never said.
? What’s the best thing to say?
= “Here’s what I meant.”
- “Well, you do the same thing.” ~ It may be so, and now there are two dodges.
- “Fine, then let’s talk about your version.” ~ Then you’re stuck holding up a scarecrow.
- “Forget it.” ~ You’re allowed to. But your idea goes unanswered.
> Give them the real one again. Most people didn’t mean to twist it.
@order handle own
You ask, “Did you test it?” and get, “We’ve worked really hard on this.”
? Put these in order.
+ Notice that it wasn’t an answer
+ Say something kind about the hard work
+ Ask again: “And did you test it?”
+ Wait
> Waiting is the part people skip. Silence gets a lot of answers.`,
  }),
] }

export const SOURCES: Unit = { title: 'Checking a source', skills: [
  skill({
    id: 'logic.leave-page', title: 'Stop, then leave the page', facts: 'sift lateral own',
    idea: 'Before you read or share something new, stop. Do you know who’s behind it? If not, don’t study the page. Leave it. Open another tab and find out what others say about the site or the writer. People who check facts for a living do just that. A page can look perfect and be nonsense, since looks are cheap and it’s the page that chose them. A minute of looking around it beats ten minutes of staring at it.',
    hint: 'What do others say about this source? The page itself can’t tell you.',
    example: `| Site | Institute for Better Sleep (made up)
| Looks like | A clean page, a crest, long words
| Its “About” | “A leading research body”
| A new tab says | It’s run by a company that sells mattresses
> Everything on the page was chosen by the page.
> The one thing worth knowing was somewhere else.`,
    items: `
@order moves sift
A surprising story turns up in your feed.
? There are four moves, and their first letters spell SIFT. Put them in that order.
+ Stop before you react or share
+ Investigate who’s behind it
+ Find better reporting on the same thing
+ Trace the quote, number or picture back to where it started
> The word is there to help you remember. Quit as soon as you know enough. The four moves are Mike Caulfield’s.
@order tab own
You land on a site you’ve never heard of.
? Put these in order.
+ Notice that you don’t know it
+ Open a new tab
+ Search for its name, leaving out its own pages
+ Go back and read, if it’s worth it
> Now you’ll read it knowing who’s talking.
@all looks lateral
| Site | “The National Fact Center” (made up)
| Address | Ends in .org
| Design | Neat, with footnotes
| Says | “Trusted by millions”
? Which of these tell you it’s reliable?
- The .org at the end ~ Anyone can buy one.
- The footnotes ~ They could lead nowhere. You’d have to follow one.
- “Trusted by millions” ~ They wrote that themselves.
= Three newspapers that call it careful
> The address, the footnotes and the slogan were all put there by the site. The newspapers weren’t, and that’s why they count.
@all leave lateral
? Why do people who check facts leave the page so fast?
= The page only tells you what it wants to
= Others may have looked into it already
- Pages change while you read them ~ They can. It isn’t the reason.
- The writing there is usually bad ~ It’s often very good. That’s part of the trouble.
> In one small study, fact checkers opened new tabs almost at once. Historians and students stayed and studied the page, and were fooled more.
@all stop-signs sift
? When is it most worth stopping?
= It makes you furious
= You want it to be true
= You’re about to send it to someone
- It’s a bus timetable ~ Unless it’s an old one! It isn’t trying to work on you.
> Strong feelings aren’t a sign that it’s false. They’re a sign that you’re about to skip the check.
@wrong about-page own
| Site | “Clear Water Facts” (made up)
| Claim | Tap water ruins your sleep
| About us | “Independent experts since 2015”
? Which step helps least?
- Search the site’s name in a new tab. ~ That’s the first thing to do.
= Read its “About” page twice.
- Look for who pays for it. ~ Yes. Somebody might sell filters.
- See if any health agency says the same. ~ Good. That’s better coverage.
> “Independent experts” is what they call themselves. Reading it again won’t make it truer.
@wrong picture own
| Post | A shark swimming down a flooded street
| Account | @wow_facts_daily (made up)
| Likes | 210,000
? Which is the weakest reason to believe it?
- A local paper has the same picture, with a name. ~ That’s a good reason.
- The town’s own page mentions it. ~ The town would know, and has its name on it.
- Another photo shows the same street from a window. ~ Better than one picture alone.
= 210,000 people liked it.
> People like a picture because it’s fun. Nobody checks before they tap.
@wrong expert-page own
| Writer | Dr. P. Vane (made up)
| Topic | How to train a puppy
| Doctor of | Music
? Which note would be a mistake?
= “A doctor wrote it, so it’s safe to follow.”
- “What do dog trainers say about this?” ~ A good check.
- “Has Dr. Vane ever trained a dog?” ~ The first thing to ask.
- “It could still be good advice.” ~ It could. You’d just need another reason to think so.
> The title is real, and it’s for something else.
@wrong share-it sift
| Post | “This street closes tomorrow. Tell everyone!!”
| From | A friend, who got it from a friend
? What’s the weakest reason to pass it on?
- The city’s page has the same date. ~ That’s a good reason.
= A friend sent it, and friends don’t lie.
- You walked by and saw the signs. ~ You’ve seen it yourself.
- A driver on that route was told about it. ~ That’s close to the source.
> The friend isn’t lying. The friend didn’t check either.
@all know-enough own
? When can you stop checking?
= You’ve found that the site makes things up
= You don’t need the story for anything
- The page has a date and a writer’s name ~ Good to see, and a page can make up both.
- You’ve read it twice ~ You’ve still only heard from the page.
> Checking takes time, and most posts aren’t worth it. Dropping one is a fine way to finish.
@choose first-move sift
| Post | “Schools to ban backpacks next month!”
| From | A site you don’t know
? What’s the best first move?
= Search for who runs the site
- Read it to the end, twice ~ You’d know the page better, not whether to trust it.
- Ask a friend if it feels true ~ The friend hasn’t checked either.
- Send it with “is this real?” ~ Now more people have seen it, and nobody has looked.
> It takes half a minute, and it often ends right there.
@choose blend own
A news site and a comic site both have a story about a talking dog.
? What’s the fastest way to know what kind of site each one is?
= See what others write about each site
- Count the spelling mistakes ~ Jokes can be spelled very well.
- See which has more ads ~ Both live on ads.
- Check which one was posted first ~ The joke may be the older one.
> A joke site doesn’t say so on every page. Others will tell you in a line.`,
  }),
  skill({
    id: 'logic.trace', title: 'Back to where it started', facts: 'sift own',
    idea: 'Things lose their edges as they’re passed along. “May help some people” becomes “helps”, then “cures”. A photo from one year turns up under another year’s headline. So follow the link, and the link after that, until you get to where it began: the study, the full speech, the first post. Then see if it says what you were told. If you can’t get back there, look for someone careful who has.',
    hint: 'Where did this first appear, and what did it say there?',
    example: `| The study | 24 people slept 9 minutes longer (made up)
| The press note | “Tea linked to better sleep”
| The headline | “Tea fixes sleep!”
| The post | “Doctors say drink tea every night”
> Nobody told a big lie. Each copy stretched it a little more.
> Three copies later there are doctors in it who were never there.`,
    items: `
@order copies own
Four versions of one story.
? Put them in order, from the first to the last copy.
+ “In a test of 30 cooks, 18 liked the new pan better.”
+ “Most cooks in a test liked the new pan.”
+ “Cooks love the new pan.”
+ “The pan every cook wants.”
> First the numbers go, then “most” and “in a test”. By the end it’s an ad.
@order trace-it sift
You see a quote on a picture with a famous-looking face.
? Put these in order.
+ Search for the exact words
+ Find the earliest place they turn up
+ Read what came before and after
+ Decide if they mean what the picture says
> Many quotes stop at the second step, because nobody ever said them.
@wrong grew own
| Study | “Birds near the road sang earlier in the morning.”
| News | “Traffic changes birdsong.”
| Post | “Cars are driving birds crazy.”
? Which statement isn’t backed by the study?
- Birds by the road started earlier. ~ That’s what it says.
= Birds by the road are suffering.
- Something about the road may matter. ~ That’s a careful way to say it.
- The study was about when they sang. ~ Yes, and only that.
> Singing early isn’t the same as suffering. That came in with the post.
@wrong date own
| Photo | Snow on palm trees
| Shared | Today, “Look outside!!”
| First seen | 11 years ago
? Which conclusion is wrong?
- The photo may be real. ~ It may be. It did snow somewhere, once.
- It isn’t from today. ~ Right.
- The person sharing it may not have known. ~ They may have been fooled too.
= It’s snowing on the palm trees now.
> An old picture with a new date is one of the easiest tricks there is.
@wrong cut own
| Clip | “I will not help this school.”
| Full speech | “I’ll never say, ‘I will not help this school.’ Of course I’ll help.”
? Which reply shows that the full version was read?
- “I heard those words myself.” ~ They were said. That’s what makes the clip work.
= “They were saying what they’d never say.”
- “The clip’s not fake, so it’s fair.” ~ The words are real, and the meaning’s been turned around.
- “It’s only one line. How bad can it be?” ~ It’s the opposite of what was meant.
> A cut can lie with nothing but true pieces.
@all better sift
A small site says a bridge in your city is closing.
? Where would you look for better coverage?
= The city’s own page
= A local paper with a reporter’s name on it
- Another site that links to this one ~ It’s passing on the same story.
- The site’s other stories ~ They’re from the same place.
> You’re looking for someone who went and asked, not someone who passed it on.
@all same-root own
Six sites have the same story, and each links to the one before it.
? What do you know?
= They could all rest on one source
- Six people probably checked it ~ They may have only copied.
- It must be big news ~ Easy to copy isn’t the same as big.
- It’s false ~ You don’t know that. You know it’s one voice.
> Follow the links down. If they all end in one place, that’s the place to judge.
@all missing own
A post says, “Scientists have proved that naps make you smarter.”
? What would you want to find at the end of the trail?
= Who the scientists were
= What they measured, and in how many people
= Their own words about how sure they are
- How many times it’s been shared ~ That tells you it’s fun to share.
> “Scientists say” is a trail with the first step missing.
@wrong half own
| Report | “Most tents leaked. The green one stayed dry in all four storms.”
| Ad | “Stayed dry in all four storms!” for a red tent
? Which conclusion is wrong?
- The words are really in the report. ~ They are.
= The report says the red tent stayed dry.
- The green tent did well. ~ It did.
- The ad left out which tent it was about. ~ Yes. That’s the trick.
> Every word is true, and it’s about another tent. One look at the report shows it.
@all worth own
? Which of these should be traced before you use them in a report?
= A quote on a picture
= “90% of people do this”
= A chart with no source under it
- Something you measured yourself ~ You’re the source. Just say how you did it.
> A number or a quote with no address is a rumor in good clothes.
@choose original own
A headline says, “Study: dogs prefer jazz.”
? Which will best tell you if it’s so?
= The study’s own page of results
- A longer article about the headline ~ It might be good. It’s still a copy.
- A video of a dog and a piano ~ One dog, and somebody chose the clip.
- The comments by dog owners ~ They know their dog, not the study.
> You may not follow all of it. You can nearly always find how many dogs there were, and what they did.
@choose cannot own
You try to trace a number, and every page just says “studies show”.
? What’s the fairest thing to say?
= “I couldn’t find where that comes from.”
- “That number’s made up.” ~ It could be. You haven’t shown that either.
- “So many pages can’t be wrong.” ~ They can, if they’ve all copied one.
- “Then I’ll use the average of them.” ~ The average of copies is a copy.
> “I couldn’t find it” is true, useful, and not said enough.`,
  }),
] }
