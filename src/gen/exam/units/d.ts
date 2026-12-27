// A text or a picture as a source: who made it, what it's good for, two that
// disagree, and pictures.

import { good, opt, skill, type Unit } from '../../plain/kit.ts'
import { big, four, whole } from '../help.ts'

/** Made-up sources, a line each on who, when, for whom and why. */
const CARDS = [
  ['A letter', 'Written by Ada Finch, a cook on the ship', 'Dated the week after the storm', 'Addressed to a sister at home', 'Meant to keep the family from worrying'],
  ['A poster', 'Printed by the railroad company', 'From the year the line opened', 'Hung where farmers sold their grain', 'Made to get them to send it by train'],
  ['A report', 'By an inspector the city had hired', 'Handed in two months after the fire', 'For the mayor and the council', 'Meant to show which buildings were unsafe'],
  ['A song', 'By a worker at the mill, name unknown', 'First sung during the strike', 'For the crowd at the gates', 'Meant to keep people from giving up'],
  ['A speech', 'Given by the owner of the mine', 'On the day the mine reopened', 'To the families of the miners', 'Meant to win back their trust'],
] as const
const PARTS = [['who made it', 'That line says who made it. '], ['when it was made', 'That line says when it’s from. '], ['who it was for', 'That line says who it was for. '], ['why it was made', 'That line says what it was meant to do. ']] as const

/** A source, one question it can answer, and three it can't. */
const GOOD_FOR = [
  ['an ad for soap from 1905', 'What did sellers think buyers wanted to hear?', ['Did the soap really clean better than others?', 'An ad says so either way. You’d want a test.'], ['How many people washed with it every day?', 'An ad doesn’t count its buyers.'], ['What did people think of it once they’d used it?', 'You’d need their letters, not the seller’s words.']],
  ['a farmer’s diary from the dry years', 'What was it like to live through them on that farm?', ['How much rain fell across the country?', 'One farm can’t say. Rain gauges can.'], ['What did the government plan to do?', 'The farmer may have wondered about that too.'], ['How did farms in other states get by?', 'It’s one farm, in one place.']],
  ['a town’s tax list from 1790', 'Who owned land there, and how much?', ['How did people feel about paying?', 'A list has names and sums. It has no feelings in it.'], ['How many people lived there in all?', 'Those who owned nothing aren’t on it.'], ['Were the taxes fair?', 'It gives you numbers to argue with. It doesn’t judge.']],
  ['a general’s report to the king after a battle', 'What did the general want the king to believe?', ['How did the soldiers on the other side see it?', 'The general didn’t ask them.'], ['Which side lost more people?', 'It may say so. With a job at stake, it needs a second source.'], ['Was the war worth fighting?', 'One battle, told by one side, can’t settle that.']],
  ['a shop’s list of what it sold in one week of 1931', 'What were people there buying that week?', ['Why did they choose those things?', 'A list says what and how many. It has no reasons in it.'], ['What did people make at home and never buy?', 'What wasn’t sold isn’t on it.'], ['Were the shop’s workers paid well?', 'It’s about what was sold, not about who sold it.']],
  ['a letter from a new settler to a friend at home', 'What did the settler want the friend to know?', ['How did most settlers there get on?', 'It’s one person’s news. Others may have had better luck, or worse.'], ['What did the people who lived there before think?', 'The settler didn’t ask them, or didn’t say.'], ['How many ships came that year?', 'A harbor’s records would know. A friend’s letter wouldn’t.']],
  ['a map of a harbor, drawn for a sea captain in 1760', 'What did a captain need to know to get in safely?', ['What did it look like on land, behind the harbor?', 'It was made for ships, so the land may be left blank.'], ['How rich was the town?', 'Depths and rocks don’t tell you that.'], ['How has the harbor changed since then?', 'It’s from one year. You’d need a later map beside it.']],
  ['a school’s rule book from 1920', 'What did the people in charge want students to do?', ['How well did students behave?', 'A rule says what should happen, not what did.'], ['What did students think of the rules?', 'They didn’t write it.'], ['Did the rules make anyone learn more?', 'You’d need to see what they learned.']],
] as const

export const TEXTS: Unit = { title: 'A text or a picture', skills: [
  skill({
    id: 'src.who', title: 'Who, when, for whom, why', facts: 'primary own',
    idea: 'Four questions fit any source. Who made it? When, and was that at the time or later? For whom? And why? The answers aren’t there to fill a line. Each one changes what you can take from it. A letter to a friend and a speech to a crowd can say different things, by the same person, on the same day.',
    hint: 'Find the four: the maker, the date, the reader, the purpose. Then ask what each one would change.',
    example: `A poster from a made-up town:
| By | The Marden Railway
| When | 1882, the year it opened
| For | Farmers who used the river
| Why | To win their business
> It says that the river is slow and full of rocks. That may be true. But the people saying so sell train tickets.
> So use it for what the railway wanted farmers to think. For the rocks, look for a second source.`,
    make: {
      choose: [['tells-you', (r) => {
        const [what, ...lines] = r.pick(CARDS), at = r.int(0, 3)
        return { scene: { text: [`You’re reading ${what.toLowerCase()} from long ago.`] }, ask: `Which note tells you ${PARTS[at][0]}?`, options: four(lines[at], lines.flatMap((l, i): [string, string][] => (i === at ? [] : [[l, `${PARTS[i][1]}It leaves this one open.`]]))), why: ['Start with the maker. When, for whom and why only make sense once you know who’s talking.', 'It ties the source to a moment. Then you can ask what had just happened.', 'People say things differently to different readers, so this matters.', 'Once you know what it was meant to do, you know where it may lean.'][at] }
      }]],
    },
    items: `
@choose so-what own
A mine’s owner tells a newspaper that the mine is safe.
? Which note says why the speaker matters?
= The owner would lose money if the mine were closed, so has a reason to say so
- The owner is the one who’s speaking in the newspaper, which makes it a source ~ That names the speaker. It doesn’t say what follows from it.
- The owner is probably lying, since the paper had to ask about it ~ You can’t know that. A reason to lean isn’t proof of a lie.
- The owner’s words were printed, so somebody must have checked that they’re true ~ The paper printed what was said. That’s all you know.
> Naming who isn’t enough. Say what it does to what they tell you.
@wrong primary-1 primary own
You’re writing about a flood in 1913.
? Which of these wasn’t made at the time?
= A history of the flood, written in 1990
- A photo of Main Street under water ~ Someone stood there with a camera.
- A telegram asking for boats ~ Sent while the water was up.
- A list of the families in the shelter that week ~ Made then, by someone counting.
> It was written long after, from sources like the others. That doesn’t make it worse. It can see the whole flood, and they couldn’t.
@wrong why-guess own
A notice from 1890 says: “Strong boys wanted for the glassworks. Good pay. No complaints.”
? Which note goes further than the notice?
- It’s from the glassworks, or someone hiring for it. ~ Who else would post it?
= The boys there were beaten every day.
- It was meant for boys who needed work, or their parents. ~ That’s who’s being asked.
- “No complaints” may mean that some had complained. ~ “May” is right. It’s a fair guess, said as one.
> It could be so, and nothing in the notice says it. You’d need another source.
@sure eyewitness own
? Someone who was there always knows better than someone who wasn’t.
= false
> They saw one part, from one spot, and may have been afraid or proud. Someone later can put twenty of them side by side.
@sure date own
? A letter about a battle, written forty years after it, is still useful for some questions.
= true
> It’s good for what the writer had come to think of it. For who stood where, take one from that week.
@all useful-who own
A report says that a new medicine works.
? Which of these would change how you read it?
= The company that sells it paid for the report
= It was written for people who might buy the medicine
- The report is 30 pages long ~ Length isn’t proof of anything.
- It was printed on good paper ~ That tells you about the printer.
> Who paid for it, and whom it was meant to win over: both change how far you’d trust it.
@all aim own
A mayor gives a speech a week before an election.
? Which are likely aims?
= To win votes
= To make the last four years look good
= To answer something the other side has said
- To leave a fair and complete record for people a century later ~ A speech in that week has nearer things to do.
> When it was made tells you a lot about why.
@order nearest own
Four accounts of a storm in 1938.
? Put them in order, from the one made closest to it to the one made last.
+ A captain’s log from that night
+ The newspaper two days later
+ A sailor’s book of memories from 1961
+ A film from 2004
> The first two didn’t yet know how it would end. The later ones do, and that can bend how they tell it.
@order build-note own
? Put this note on a source in order, so that each piece leads to the next.
+ This is a speech by the owner of the mill
+ It was given while the workers were on strike
+ It was meant to get them back to work
+ So it plays down how low the pay was
> Who, when, why, and then what that does to what it says. The last step is the one people leave out.`,
  }),
  skill({
    id: 'src.good-for', title: 'What it’s good evidence for', facts: 'own',
    idea: 'A source that leans isn’t useless. It’s good evidence for something else. An ad may not tell you whether the soap works. It does tell you what the seller thought people wanted. So don’t stop at “it’s biased”. Say which way it leans, what you can’t trust it on, and what you still can.',
    hint: 'Turn it around: what would this source know better than any other?',
    example: `A king’s own account of the king’s victory:
| Did the king win? | Weak. A loss might not be carved in stone
| How did the king want to be seen? | Strong. No one knew that better
> “It’s biased, so we can’t use it” throws away the second one.
> Try this shape: “It’s weak on ___, because ___. But it’s strong on ___.”`,
    make: {
      choose: [['answers', (r) => {
        const [what, right, ...wrong] = r.pick(GOOD_FOR)
        return { scene: { text: [`Your source is ${what}.`] }, ask: 'Which question can it answer best?', options: four(right, wrong), why: 'This one is about what its maker wanted, saw or wrote down. On that, no source is closer.' }
      }]],
    },
    items: `
@choose lean own
A factory’s own newspaper says that its workers are happy.
? Which is the best use of it?
= To show how the factory wanted to be seen
- To show that the workers really were happy with their jobs ~ They didn’t write it. The factory did.
- To show nothing at all, because it’s biased from start to end ~ It leans, and which way it leans is itself worth knowing.
- To show how well the workers in the factory were paid ~ It says that they were happy. It doesn’t say what they earned.
> Put the maker at the center: what did the factory want people to think? For that, it’s a first-rate source.
@wrong ad own
An ad from 1910 shows a family smiling around a new stove.
? Which is a poor use of it?
- To see how a kitchen was drawn at the time ~ The artist had to draw one that people would know.
- To see what the maker promised ~ It’s all there.
- To see whom the maker hoped would buy it ~ Look at who’s in the picture.
= To prove that people with that stove were happier
> The smiles are the maker’s idea. Nobody in the ad ever cooked on it.
@wrong half-said own
? Which sentence is the least use to someone reading your answer?
= It’s biased, like all sources.
- It leans toward the owners, since they paid for it. ~ Which way, and why. Good.
- It’s weak on wages but strong on what the owners feared. ~ What it’s good for and what it isn’t.
- It leaves out the workers, so a letter from one would help. ~ It says what’s missing and how to fix it.
> It could be said of any source ever made, so it says nothing about this one.
@sure lie own
? A source that’s full of lies can still be good evidence.
= true
> Of what someone wanted others to believe, and maybe of what they were afraid would come out.
@sure official own
? A government report can’t lean, because it’s official.
= false
> Someone wrote it, for someone, with something in mind. Ask the four questions of it too.
@all strong-on own
Letters home from a soldier, which officers read before they were sent.
? What are they strong on?
= What the soldier missed about home
= What a soldier thought it was safe to write
- Where the army was going next ~ An officer would have blacked it out.
- How bad things really were ~ The soldier knew who was reading, and may not have wanted to scare anyone.
> The reader in the middle changes what gets said. That’s evidence too.
@all gaps own
A survey about a new pool asked 200 people, all of them at the old pool.
? What can’t it tell you?
= What people who never swim think
= Whether the town as a whole wants it
- What some swimmers think ~ It’s good for that.
- How many of the 200 said yes ~ That’s just what it counted.
> Ask who wasn’t there. The people a source leaves out are the ones it can’t speak for.
@order build-answer own
Is this ship owner’s diary a good source on life aboard?
? Put the answer in order.
+ It’s good on what the owner knew, such as prices and storms
+ But it’s weak on how the crew lived
+ That’s because the owner slept in a cabin and seldom went below
+ A sailor’s letters would fill the gap
> What it can do, what it can’t, why, and what would help.
@predict two-diaries own
A servant and a guest both write about the same dinner.
? Which of the two is more likely to tell you how long it took to get ready?
= The servant
- The guest ~ The guest came when it was ready.
< The servant’s diary says that the fires were lit at five in the morning.
> Neither one is the better source. Each is better on what they saw.`,
  }),
  skill({
    id: 'src.disagree', title: 'Two that disagree', facts: 'kadesh packed own',
    idea: 'When two sources disagree, don’t just pick the one you like. First say exactly what they disagree about. It’s often less than it seems. Then ask why: different day, different place, different purpose. Then look for a third thing that could settle it. What two enemies both say is worth a lot.',
    hint: 'On what exactly do they differ? What do both of them say? What third thing could settle it?',
    example: `Around 1274 BC, Egypt and the Hittites fought at Kadesh. Each side’s records say that it won.
> They disagree on who won. They agree that there was a battle, there, between them.
> Each side had a reason to claim it: a victory looked good at home.
> A third thing helps: who held the town afterward. The Hittites did. That doesn’t fit a great win for Egypt.
> A number can be held against what would fit. A hall with 200 seats, open for 3 nights, can’t have had 900 people in it.`,
    make: {
      number: [whole('would-fit', 'people', (r) => {
        const long = r.pick([25, 30, 35, 40]), wide = r.pick([10, 15, 20, 25]), n = long * wide * 4
        return { scene: { text: [`One paper says that 10,000 people filled the square. Another says 500. The square is ${long} meters by ${wide}. In a packed crowd, about 4 people stand on each square meter.`] }, ask: 'Going by that, how many people fit in the square when it’s packed?', value: n, slips: [[long * wide, 'That’s the square meters. Each one holds about 4 people.'], [(long + wide) * 4, 'That adds the sides. For the ground inside, multiply them.'], [long + wide, 'That adds the two sides. For the ground inside, multiply them.']], why: `${long} × ${wide} = ${big(long * wide)} square meters, and 4 on each is ${big(n)}. So 10,000 couldn’t be right.` }
      })],
      predict: [['which-can', (r) => {
        const seats = r.pick([300, 400, 500, 800]), nights = r.int(3, 6), sold = seats * nights, low = Math.round(sold * r.pick([0.6, 0.7, 0.8]) / 10) * 10, high = Math.round(sold * r.pick([1.5, 2, 2.5]) / 10) * 10, flip = r.bool()
        const a = flip ? high : low, b = flip ? low : high
        return { scene: { text: [`A play ran for ${nights} nights in a hall with ${seats} seats. The theater says that ${big(a)} people saw it. A newspaper says ${big(b)}.`] }, ask: 'Whose number could be right?', options: [flip ? opt('The theater’s', 'There weren’t that many seats in all of the nights together.') : good('The theater’s'), flip ? good('The newspaper’s') : opt('The newspaper’s', 'There weren’t that many seats in all of the nights together.')], then: `${seats} seats on ${nights} nights is ${big(sold)} at most.`, why: 'You don’t have to guess who’s honest. The hall settles it, since it doesn’t take sides.' }
      }]],
    },
    items: `
@wrong agree own
A worker: “We stopped at noon, and the guards hit us.”
The owner: “They stopped at noon, and threw stones at my guards.”
? Which of these do they not agree on?
- Work stopped at noon. ~ Both say so.
- There was a fight. ~ Hitting, stones: both tell of one.
= The guards started it.
- There were guards there. ~ Both mention them.
> Everything else is common ground. So the real question is small and clear: who began?
@wrong because-late own
Two people count the birds on a lake. One says 400, the other says 60.
? Which wouldn’t explain the gap?
- One counted in October, and the other in January. ~ Birds come and go with the seasons.
- One walked around the lake, and the other stood in one place. ~ You’d see fewer from one place.
- One counted ducks only. ~ Then they weren’t counting the same thing.
= Both of them counted in clear weather.
> What was the same for both can’t make their numbers differ. Ask when, where, and what was counted. Most gaps close there, with nobody lying.
@sure one-lies own
? If two sources say different things, then one of them must be lying.
= false
> Both may be telling what they saw. One stood at the front of the crowd, and one at the back.
@sure middle own
? When one source says 100 and another says 500, the truth is likely to be 300.
= false
> The middle isn’t special. One of them may simply be right. Find out how each one counted.
@sure enemies own
? When both sides of a quarrel say the same thing about it, that’s a good sign it’s true.
= true
> Neither would want to help the other. If both admit it, it’s hard to see why it would be made up.
@all settle own
Two neighbors disagree about whether the new bridge brought more trucks.
? What could settle it?
= A count of trucks from before and after
= The toll records
- A third neighbor who also has a strong opinion ~ That’s one more opinion.
- A long letter from each of the two ~ You’d have the same two opinions, in writing.
> Look for something that was counted for another reason. It took no side.
@all said-both kadesh
Two kings each write that they won the same battle.
? What can you take as fairly sure?
= There was a battle
= Both of them wanted to be seen as winners
- One of them won easily ~ Then why would the other dare to claim it?
- Both of them lost about as many soldiers ~ Neither one says so. A king who claims a win may leave that out.
> Take what they share, and take what each one’s boast tells you about the one who made it.
@order method own
? Put these in order, for two sources that disagree.
+ Say exactly what they disagree about
+ Ask when, where and why each was made
+ Look for a third source that takes no side
+ Say which one you believe more, and how sure you are
> You choose at the end. If you start by choosing, the rest only backs you up.`,
  }),
  skill({
    id: 'src.picture', title: 'A picture is a source too', facts: 'fenton own',
    idea: 'A photo shows what was in front of the camera. It doesn’t show what was just outside the edge, what happened a minute before, or who was told to stand there. So treat it like a text. Who took it, when, for whom, why? First say what you see. Only then say what you think it means.',
    hint: 'What do you see, exactly? What might be outside the edge? Who chose this moment?',
    example: `In 1855 Roger Fenton photographed a bare valley in the Crimean War, with cannonballs lying in it.
> There are at least two versions, and one has fewer cannonballs. That makes it look as if they were moved between the two.
> A publisher paid for the trip, and hoped the pictures would answer bad news in the papers.
> So it’s good evidence of what the valley looked like, and of how someone wanted the war to look. It’s poor evidence of just where the balls had landed.
> The words under a picture are part of the source too. Someone chose them, and they can be wrong.`,
    items: `
@choose see-first own
A photo: six children on a step, no shoes, all looking at the camera.
? Which sentence only says what’s in it?
= Six children sit on a step with no shoes on
- Six poor children sit outside the house they live in ~ Poor? Their house? It was maybe a hot day, on someone’s step.
- Six children have been told to look sad for a photo ~ You can’t see who told them what.
- Six children wait for their parents to come home ~ Nothing in it says what they’re waiting for.
> You could count it and point to it. Everything else is a guess, and guesses come second.
@choose crop own
A newspaper photo shows a huge crowd at a speech. It’s taken from low down, and people fill it from edge to edge.
? What would you most want to see?
= The same square from above, at the same time
- The same photo, but bigger and in better color ~ It would still have the same edges.
- A photo of the speaker, taken from close up ~ That says nothing about the crowd.
- Another photo from low down, on the next day ~ It would have the same trouble, on the wrong day.
> Forty people can fill a frame. From above, you’d see where the crowd stops.
@wrong painting own
A painting shows a queen in battle: a white horse, shining armor, the sun behind. The queen paid for it.
? Which can’t you take from it?
- How the queen wanted to be remembered ~ Whoever pays for a picture has a say in it.
= What the queen wore on the day of the battle
- That a white horse stood for something fine ~ The painter chose it for a reason.
- Whom the painter wanted to please ~ The queen paid, and the queen is the one who shines.
> Nobody stood there with a brush during the battle. It shows a wish, not a day.
@wrong before-after own
An ad has two photos of a room, “before” and “after” a coat of paint.
? Which wouldn’t make the change look bigger than it is?
- Taking the first photo at dusk ~ A dark room looks worse.
- Tidying up before the second one ~ Then it’s not only the paint.
= Taking both from the same spot at the same hour
- Standing farther back for the second one ~ The room looks bigger from there.
> To show what the paint did, keep everything else the same. The other three slip something in.
@sure photo own
? A photo that nobody has altered may still mislead.
= true
> By where it’s taken from, what’s cut off, and which of fifty pictures was chosen.
@sure caption own
? The words under a photo are part of the evidence, and may be wrong.
= true
> “A family leaving home” and “A family on vacation” can go under the same picture. Someone chose the words.
@sure staged fenton own
? If a photo was set up, it can’t be used as a source.
= false
> It still shows what the people in it had, wore and wanted to show. You only have to say what it can’t prove.
@all outside own
A photo shows one house standing after a storm, with a flag on it.
? What might be just outside the edge?
= Twenty other houses that also stood
= A street where nothing stood
= A crew setting up lights
- What the family felt when the wind stopped ~ That’s not outside the edge. It isn’t something a photo can hold.
> The person with the camera chose the edges. What’s left out can turn the story around.
@all poster own
A poster from a made-up war: a smiling soldier points at you. “Your town needs you.”
? What can you say from the poster itself?
= It wants the person looking at it to sign up
= Its maker thought that a smile would help
- Many people signed up because of it ~ It can’t tell you whether it worked.
- Soldiers in that war were happy ~ One drawing of a smile is the maker’s choice.
> You can read what it’s trying to do. Whether it worked is a question for another source.
@order read-photo own
? Put these in order, for a picture you’ve never seen.
+ Say what’s in it: people, things, the place
+ Ask who made it, when and for whom
+ Ask what it leaves out, or was set up to show
+ Say what it means, as far as that goes
> What you see comes first. If you begin with what it means, you stop looking.
@order sure-most own
From a photo of a street market. Put these in order, from the surest to the least sure.
? What can you say?
+ There are nine stalls
+ It’s probably a warm day, since nobody has a coat
+ The sellers are hoping for rich buyers
> You can count the stalls. The coats are a clue. For what anyone hopes, there’s nothing to point to.
@predict two-frames fenton
A photographer leaves two pictures of the same road. In one, cannonballs lie all over it. In the other, there are far fewer. There was no fighting in between.
? What does having both tell you?
= That somebody picked some up, or put some down
- That there had been two battles on that same road ~ One battle could have left them all. Two pictures don’t show how many there were.
- That one of the pictures must be of another road ~ The hills and bends would show that. Here they’re the same.
< It looks that way. People argued for years over which was taken first.
> One picture by itself would never have made anyone ask.
@predict edges own
A photo in the paper shows three people cheering at a finish line. It was cut out of a bigger photo.
? What did the cut hide from you?
= How many people had come to watch
- That someone was glad about the race ~ You can see three people cheering.
- That the photo was taken at a finish line ~ The line is in the picture.
< The whole photo turns up. The same three are cheering, with rows of empty seats behind them.
> Someone chose where to cut. What’s left is true, and it still makes the crowd look bigger than it was.`,
  }),
] }
