// Moving people, fairly: a reason with proof, what other people do, three
// questions to ask before you persuade, the tricks apps and ads use, and credit,
// blame and keeping your word. The shops and people are made up. What the FTC
// said about Epic Games, and the studies, have their sources.

import { cent, count, num, skill, usd, type Unit } from '../../plain/kit.ts'

export const FAIR: Unit = { title: 'Moving people, fairly', skills: [
  skill({
    id: 'biz.reasons', title: 'A reason, and proof', facts: 'ad-proof own',
    idea: '“It’s the best” moves nobody. A reason says why it matters to this person. Proof lets them check. “It’s light” is a claim. “It’s light, so you can carry it up to the third floor” is a reason. “Pick it up” is proof. The best proof is something they can see, try or count. And one strong reason often beats five, because a weak one drags the others down.',
    hint: 'Why would it matter to them, and how could they check?',
    example: `| Claim | “Our club is great.”
| Reason | “You’d get to build something that moves by the second week.”
| Proof | “This one’s from last week. Here, drive it.”
> The claim could be about any club.
> Once they’re holding the thing, you can stop talking.`,
    items: `
@all proof own
You say your bike lights last all night. What counts as proof?
? Pick every one a buyer could check or count.
= A photo each hour, from dusk till six
= “Take it home, and bring it back if it goes out”
= One that’s been on, at your table, since last night
- “Trust me, they really do” ~ That’s the claim again, with feeling.
- “They’re made with quality in mind” ~ Nobody could check what’s in your mind.
> Let them see it, try it or count it. Then it isn’t your word against their doubt.
@all for-this-one own
You want the principal to let your club use the gym on Mondays.
? Which reasons are about what the principal cares about?
= “Thirty kids would have somewhere to be till five.”
= “A teacher has agreed to stay and lock up.”
- “We’d really love it.” ~ That’s about you. It’s nice, and it doesn’t help the principal decide.
- “The gym floor’s good for our robots.” ~ That’s your reason. A principal hears “wheels on the floor”.
> Same ask, two ears. Pick the reasons that would work on you if you had their job.
@wrong weakest own
Your aunt runs a café. You’d like it to sell your handmade cards.
? Which reason would you drop?
- “Your customers often ask where to buy a card.” ~ It comes from the café’s own day.
- “I’d refill the rack on Mondays and Thursdays.” ~ It answers how it would work.
= “The rack is a really cool color.”
- “I’ll take back what you don’t sell.” ~ That takes the risk off the café.
> Three good ones, and then this. The talk will be about the rack.
@wrong claims ad-proof
A flyer makes four claims.
? Which one has a reason and no proof behind it?
- “Open till nine. Come and see.” ~ Easy to check.
- “4 of our last 5 students passed. Two are here today.” ~ A count, and people you can ask.
= “Best tutors in town, so your grades will jump!”
- “First hour free. See if it helps.” ~ That’s proof you can sit in on.
> “Best” is only noise. “Your grades will jump” is a promise, and in the US a business needs proof of a claim like that before the ad runs.
@choose number own
? Which line is the easiest to believe?
= “We cut the line from 14 minutes to 6.”
- “We made the line much, much shorter.” ~ How much is much? The reader has to guess.
- “We cut the line by 100%.” ~ Then there’d be no line. It sounds made up, and the rest will too.
- “Our line is a whole new experience.” ~ What is it, though? Nobody can picture it.
> Two plain numbers that someone could go and time. They didn’t need a single big word.
@choose for-whom own
You’re selling one used guitar to three people. One is a parent buying for a kid who’s starting out.
? Which reason fits the parent?
= “It holds its tune, so practice isn’t a fight.”
- “It has the pickups everyone wanted in the 1990s.” ~ A player might light up. The parent will wonder if that’s old.
- “Three people want it.” ~ It may be so. It isn’t about the kid.
- “It looks great on stage.” ~ There’s no stage yet. There’s a bedroom.
> The guitar’s the same. What it does for each one isn’t.
@order build own
? Turn a claim into something people believe. Put these in order.
+ “Our pens are great.”
+ “Our pens don’t smear.”
+ “Our pens don’t smear, so lefties can write without a blue hand.”
+ “Are you a lefty? Try it on this card.”
> A nice word, then a claim you could test, then why it matters, then the test itself.
@order lead own
You have two minutes with a busy person, and four good reasons.
? Put these in order.
+ Ask what matters most to them
+ Give the one reason that fits it
+ Show the proof for that reason
+ Stop, and let them talk
> If they need another reason, they’ll ask. If they don’t, you’d have talked them out of it.
@sure more-reasons own
? Adding a weak reason to a strong one makes the whole case stronger.
= false
> Often it does the opposite. The weak one is what people will argue with.
@sure weak-side own
? Saying what your product isn’t good at can help you sell it.
= true
> “It’s slow, and it never breaks.” Once they’ve heard you say the first half, they’ll believe the second.
@predict guarantee own
Two sellers at a market have the same jam. One says, “Everyone loves it!” The other has a spoon out and says, “Taste it.”
? Who most likely sells more?
= The one with the spoon
- The one who says everyone loves it ~ It’s cheerful, and it asks people to take a stranger’s word.
< The one with the spoon. The jam does the talking.
> If you have something people can try, let them. It beats anything you could say.`,
    make: {
      sure: [
        ['back-up', (r) => {
          const n = r.pick([8, 10, 20, 25, 40, 50]), k = r.int(2, n - 1), claim = r.pick([['Most', 0.5, 'More than half'], ['More than 3 in 4', 0.75, 'More than three quarters'], ['At least 9 in 10', 0.9, 'Nine tenths or more']] as const), ok = claim[0].startsWith('At least') ? k * 10 >= n * 9 : k > n * claim[1], pct = Math.round(k / n * 1000) / 10
          return { ask: `You asked ${n} customers, and ${k} said they’d buy again. The sign can fairly say: “${claim[0]} of the ${n} customers we asked would buy again.”`, truth: ok, look: `Turn ${k} of ${n} into a percent.`, why: `${k} of ${n} is ${pct}%. “${claim[0]}” needs ${claim[1] === 0.9 ? '90% or more' : `more than ${claim[1] * 100}%`}.` }
        }],
      ],
    },
  }),
  skill({
    id: 'biz.crowd', title: 'What others do, and real deadlines', facts: 'neighbors reviews dark persuasion own',
    idea: 'Two things push people hard. One is what others like them are doing. The other is that a thing will be gone soon. Both are useful when they’re so: a full class does tell you something, and a deadline helps people choose. Both get faked a lot, for the same reason. So use real numbers, about people like the listener, and dates you’ll stick to. If the clock starts again at midnight, it was never a deadline.',
    hint: 'Is the number real? Is the date real? Would you stick to it?',
    example: `| Real | “32 of the 40 seats are taken. We don’t have a bigger room.”
| Fake | “Only 2 left!” on a file anyone can download
| Real | “Sign up by Friday. We order the shirts on Saturday.”
| Fake | “Offer ends in 09:59”, and then 09:59 again
> The real ones come with a reason why.
> You can’t run out of a file.`,
    make: {
      number: [
        ['small-many', (r) => {
          const homes = r.int(2, 9) * 1000, use = r.pick([800, 900, 1000, 1100]), saved = homes * use * 0.02
          return { scene: { text: [`A power company mails ${num(homes)} homes a letter that shows how their use compares with their neighbors’. Before it, each used about ${num(use)} units a month. Then use falls by 2%.`] }, ask: 'How many fewer units a month is that, for all the homes together?', num: count(saved, 'units'), slips: [[use * 0.02, `That’s one home. There are ${num(homes)}.`], [homes * use, 'That’s all they used before.'], [homes * use * 0.98, 'That’s what they still use.']], why: `2% of ${num(use)} is ${use * 0.02}, times ${num(homes)} homes is ${num(saved)}. In a real study of about 600,000 homes, letters like that cut use by 2% on average.` }
        }],
        ['seats', (r) => {
          const room = r.pick([20, 24, 30, 40, 50]), gone = r.int(Math.ceil(room * 0.5), room - 3), hold = r.int(1, Math.min(3, room - gone - 2))
          return { scene: { rows: [['Seats in the room', String(room)], ['Signed up', String(gone)], ['Saved for helpers', String(hold)]] }, ask: 'Your poster says “Only __ seats left”. What number is honest?', num: count(room - gone - hold), slips: [[room - gone, 'Some of those are saved for helpers. Take them off.'], [2, 'It would hurry people up. It isn’t the number.'], [gone, 'That’s how many are taken.']], why: `${room} − ${gone} − ${hold} = ${room - gone - hold}. Then change it when it changes.` }
        }],
      ],
    },
    items: `
@all honest own
You’re selling tickets to a school play.
? Which lines are fair to use?
= “Friday’s sold out. There are 18 left for Saturday.”
= “Tickets are $2 more at the door, since we need the count for chairs.”
- “Almost gone!”, on the first day ~ Almost none are gone. Someone will count the empty chairs.
- “Everybody’s coming” ~ They aren’t, and the one who hears it knows someone who isn’t.
> The number is real in one, and the reason is real in the other.
@all reviews reviews
A student sells phone stands online, and wants good reviews.
? Which of these are OK?
= Asking every buyer for an honest review
= Showing the 3-star ones along with the 5-star ones
- Having a cousin who never bought one write a review ~ It’s a fake, and US rules ban those.
- A free stand for each 5-star review ~ That’s paying for praise. US rules ban it, even if the review says so.
- Taking down the bad ones and saying “all our reviews” ~ Then “all” isn’t true, and the rules cover hiding them too.
> You can ask for a review. You can even give something for one, if readers are told and it doesn’t depend on what they say.
@wrong clock dark
Four offers with a deadline.
? Which one is a trick?
- “Order by the 15th and it gets there for the holiday.” ~ The mail sets that date.
- “The early price ends on the 1st. After that it’s $30.” ~ Fine, as long as it’s $30 on the 2nd.
- “We close the list when we have 12.” ~ A small group is a real limit.
= “This price ends in 10 minutes!”, each time you open the page
> A clock that starts over isn’t counting down to anything. The FTC lists it among the tricks it looks for.
@wrong like-you own
You want people at your school to bring their own cups.
? Which line will do the least?
- “In your grade, 6 in 10 already bring one.” ~ People like them, doing it now. Strong, if it’s counted.
- “Ms. Achterberg’s class went a week with no paper cups.” ~ People they know, and it can be done.
= “Hardly anyone brings a cup. It’s a disgrace!”
- “Last month it was 20 a day. Now it’s 45.” ~ It’s growing, and people can see it.
> It’s meant to shame people. What they hear is that hardly anyone does it, so they’re fine.
@choose few own
Your club has 4 members, and you want more to come.
? What’s true, and helps?
= “We’re four now. The first ten pick what we build.”
- “Everyone’s joining!” ~ They’ll walk in, see four people and wonder what else isn’t so.
- “Don’t miss out on the biggest club in the whole school!” ~ They’d find out at the door.
- “Sorry that we’re so small.” ~ It’s true, and it tells them small is bad.
> Small has something big doesn’t: a say in it.
@order deadline own
You run a bake sale by order, and want people to order in time.
? Put these in order.
+ Work out the last day you can still buy flour
+ Make that the deadline
+ Tell people the date, and the reason for it
+ When it’s past, stop taking orders
> The flour comes first, so the date has a reason. And if you let one in late, there’s no deadline next time.
@sure neighbor-letters neighbors
? In a big US study, letters that compared a home’s power use with the neighbors’ cut it by about a third.
= false
> It was about 2%. That’s small for each home and a lot over hundreds of thousands. Be careful with anyone who promises you a third.
@sure disclose reviews
? If a friend gives you their product and you praise it online, US rules want your readers told that you got it free.
= true
> That goes for gifts, for pay, and for being someone’s friend or family. It changes how much people will lean on what you say.`,
  }),
  skill({
    id: 'biz.fair-check', title: 'Three questions before you persuade', facts: 'dark ad-proof aware own',
    idea: 'The same tools can help someone choose or trick them. Three questions tell the two apart. Is it true, and is anything big left out? Would it still work if they knew what you were doing? Does it do something for them, too? “Only 12 seats, and here’s the room” passes. It works better once they see the room. A fake clock works only while nobody notices. If you’d hate for them to find out, that’s your answer.',
    hint: 'True? Would it still work if they knew? Good for them as well?',
    example: `| You say | “Most people take the medium.”
| Is it true? | Yes: 61 of the last 100
| If they knew why you said it? | Still helps. They wanted to know.
| Good for them? | Yes. The large goes to waste for one person.
> Three times yes. Say it.
> If the medium were wrong for them, and you said it because it makes you the most, the third question would trip you up.`,
    items: `
@wrong trick own
Four ways to get someone to back up their photos.
? Which one fails the question “Would it still work if they knew?”
- “I lost two years of mine. It took ten minutes to set up.” ~ It works just as well if they know why you’re telling them.
- “Want me to sit with you while you do it?” ~ Open, and kind.
= “Your phone’s about to die, I can tell.” (You can’t.)
- “Let’s do it now, so it doesn’t slip.” ~ You’ve said out loud what you’re doing.
> Once they know you made it up, it stops working. So does the next thing you tell them.
@wrong left-out ad-proof
You sell a used laptop.
? Which line isn’t a lie, and still misleads?
- “The battery lasts about two hours.” ~ Bad news, plainly told.
- “There’s a dent on the lid. See the photo.” ~ They know before they come.
= “The screen and the keys are like new.” (It shuts off when it gets warm, and you don’t say so.)
- “I’ve had it for four years.” ~ They can work out the rest.
> Each word is true. The big thing is what’s missing. Ads can break US rules that way, too.
@all passes own
? Which of these pass all three?
= Telling a new runner, “Week two is hard for a lot of people. Shall we go together?”
= Putting the class people learn most from at the top of the list, and saying so
- Hiding the “no thanks” button, since the plan’s good for them ~ It can’t survive them noticing. If it’s good for them, show it.
- “Everyone else said yes”, when two did ~ It isn’t true, so it’s out at the first question.
> Good for them isn’t enough by itself. It has to be true, and out in the open.
@all which-fails dark
An app you want to close shows: “No thanks, I like wasting money.”
? Which questions does that fail?
= Is it true?
= Would it still work if they knew?
= Does it do something for them, too?
- Is it spelled right? ~ It is. That isn’t one of the three.
> You don’t like wasting money. It wants you to feel silly for saying no, and it works only if you don’t see that.
@choose fix-it own
Your friend’s poster says “LAST CHANCE!” for a class that runs every month.
? Which change keeps the push and makes it true?
= “March class: sign up by the 3rd. The next is in April.”
- “LAST CHANCE!!! (at least for this month, maybe)” ~ Now it isn’t true and it isn’t sure.
- “Second-to-last chance! After this, one more!” ~ Still not true. There’s one each month.
- “Come whenever you like, there’s no rush at all” ~ True, and now nobody has a reason to pick March.
> There’s a real date in there already. Use that one.
@choose good-cause own
You’re raising money for a pool. You could say the pool will close without it. It won’t. But more people would give.
? What’s the trouble with saying it?
= They’d decide on a false story
- It might not raise as much ~ It may well raise more. That isn’t the trouble.
- It’s too short to explain ~ A longer one wouldn’t make it so.
- Pools aren’t a good cause ~ They may be. That’s for the giver to say, with the facts in hand.
> They’d be giving to save a pool that isn’t in danger. That takes the choice away from them, and they wouldn’t know it.
@order check own
You’ve written an ad and it feels a bit pushy.
? Put these in order.
+ Read it as the person who’ll get it
+ Mark anything you’d hate for them to find out
+ Change it to something you’d gladly explain
+ Show the new version to someone who’ll be honest with you
> The mark in step two does most of the work. You knew already.
@order kinds own
? From the fairest to the least fair, put these in order.
+ “Here’s who it’s for, and who it isn’t for.”
+ “Here’s who it’s for.” (You know who it isn’t for, and don’t say.)
+ “It’s for everyone!” (You know it isn’t.)
+ “It’s for everyone! Money back!” (There’s no money back.)
> All of it told, then something left out, then something false, then something false that costs them money.
@sure emotion own
? A persuasive story that makes people feel something is a trick.
= false
> It’s a trick if the story isn’t true, or isn’t like most. A true one about a real person helps people see what the numbers mean.
@sure self-gain own
? It’s fair to persuade someone of a thing that’s good for you as well.
= true
> Most good deals are like that. Just say so: “I earn a bit if you sign up. I’d still tell you to.”
@predict told aware
A shop puts its most expensive coffee machine at the top of its page, to make the next one look cheap. A buyer knows that trick, so they look up what the cheaper machine costs in two other shops.
? What most likely happens to the trick?
= It works less well
- It works better ~ Now the price sits next to two like it, and not next to a huge one.
- It gets the shop a fine ~ Showing an expensive one first is allowed. It’s a nudge, not a lie.
< It works less well. The buyer has a fair price to hold it against.
> Knowing about a trick often isn’t enough. Looking up the price is what did it. A trick that can’t stand that fails the question “Would it still work if they knew?”
@predict open-hand own
A tutor tells a family, “For this test, the free videos would do. If you get stuck on fractions, call me.”
? If this family needs a tutor one day, what’s most likely?
= They call this one
- They stay away from this one ~ They got good advice for free. That’s a nice thing to be given.
- They pick any name from a list ~ Few people tell you not to spend money. It sticks.
< They call this one, or send a friend. They know this tutor won’t sell them what they don’t need.
> It cost one sale. Being believed is worth more, and it lasts longer.`,
  }),
  skill({
    id: 'biz.push', title: 'How ads and apps push you', facts: 'dark epic aware fees search-ads own',
    idea: 'Some screens are built so that the easy tap is the one that pays them. The big bright button and the small gray one. The price that grows at checkout. The box that’s already checked. Joining takes a tap, and leaving takes six pages. These have a name, dark patterns, and US regulators go after some of them. Naming the trick doesn’t make you safe from it. It tells you when to slow down and read the button.',
    hint: 'Which tap is made easy, and who does it pay?',
    example: `| On the screen | YES, KEEP MY PERKS
| Under it, small and gray | No, I don’t like saving money
| Already checked | Send me offers from partners
| Page 1 said | $19
| Page 4 says | $31.50, with fees
> The size, the words, the check mark and the price all push the same way.
> Ask what you’d pick if both buttons looked alike.`,
    make: {
      number: [
        ['drip', (r) => {
          const p = r.int(8, 40), a = r.int(4, 16) * 0.5, b = r.int(3, 12) * 0.5, n = r.int(2, 4), one = cent(p + a), all = cent(one * n + b)
          return { scene: { rows: [['Page 1', `Tickets from ${usd(p)}`], ['Page 3', `+ ${usd(a, true)} service fee, per ticket`], ['Page 4', `+ ${usd(b, true)} order fee`]] }, ask: `You buy ${n} tickets. How much more is that than page 1 made you think?`, num: { value: cent(all - p * n), unit: '$', places: 2 }, slips: [[all, 'That’s all you pay. The question is about the extra.'], [cent(a + b), `The service fee comes on each of the ${n}.`], [cent((a + b) * n), 'The order fee comes once.']], why: `${n} × ${usd(a, true)} + ${usd(b, true)} = ${usd(all - p * n, true)}. By page 4 you’ve picked your seats, and that’s why it’s there. For live shows and games, US rules have said since May 2025 that the first price has to include fees like these.` }
        }],
        ['steps', (r) => {
          const inn = r.int(1, 2), out = r.int(6, 12), each = r.pick([20, 30, 40])
          return { scene: { rows: [['To join', `${inn} ${inn === 1 ? 'screen' : 'screens'}`], ['To leave', `${out} screens`], ['Each screen takes', `${each} seconds`]] }, ask: 'How many seconds longer does it take to leave than to join?', num: count((out - inn) * each, 'seconds'), slips: [[out * each, 'That’s leaving. Take away the time to join.'], [out - inn, 'That’s how many more screens. Turn them into seconds.']], why: `${out} − ${inn} = ${out - inn} more screens, at ${each} seconds: ${(out - inn) * each}. That isn’t how you’d build it for the person leaving.` }
        }],
      ],
      word: [
        ['name-it', (r) => {
          const [line, key, also] = r.pick([
            ['“24 people are looking at this right now!” The number is made up.', 'crowd', ['the crowd']],
            ['“Offer ends in 04:59.” It’s back at 05:00 when you load the page again.', 'clock', ['the clock']],
            ['A box that says “Yes, send me offers” is checked before you get there.', 'box', ['the box']],
            ['The button for “no” reads: “No, I’d rather pay more.”', 'shame', ['shaming']],
          ] as const)
          return { scene: { text: [line], rows: [['clock', 'a deadline that isn’t one'], ['crowd', 'other buyers who aren’t there'], ['box', 'a choice made for you'], ['shame', 'words that make “no” feel silly']] }, ask: 'Which of the four is it? Type its one word.', words: [key, ...also], slips: [], why: { crowd: 'It leans on what others do, and there aren’t any others.', clock: 'It hurries you toward a time that never comes.', box: 'Most people leave a box the way they find it, and the maker knows.', shame: 'It’s written so you’d rather not press it. Press it. It’s only a button.' }[key] }
        }],
      ],
    },
    items: `
@all tricks dark
? Which of these are tricks?
= A “cancel” link that goes to a page of offers, then another one
= “Not now” as the only way to say no
- A free sample, with the price of a full box on the next page ~ The sample really is free, and you see the price before you choose to buy.
- “Save 10% if you pay for the year”, with both prices shown ~ It’s a push, and an open one. You can do the math.
> A push you can see and work out is fair. A trick needs you to be tired, or in a hurry.
@all your-moves own
A site’s pushing you to buy tonight.
? Which moves put you back in charge?
= Close it, and see if you still want it tomorrow
= Go to the last page and read the full price first
= Find out how you’d cancel before you join
= See what the same thing costs somewhere else
- Look for the brightest button ~ It’s bright because it’s the one they want.
> If the offer’s gone tomorrow, fine. If it’s still there, the hurry wasn’t real.
@wrong which-honest own
Four checkout pages.
? Which one is pushing with a trick?
- “Total: $31.50. That’s everything.” ~ The full price, before you pay.
= “Added for you: gift wrap, $4.”
- “Add gift wrap for $4?” with an empty box ~ It asks. You choose.
- “You’ll be charged on the 5th of each month.” ~ That’s what you need to know.
> You didn’t ask for it. They’re hoping you won’t look.
@wrong biggest-button own
You want to stay on the free plan.
? Which of these buttons would take you somewhere else?
- “Stay on Free” ~ That’s the one, however small it is.
- “No thanks” ~ It says no.
= “Continue”, in green
- “Skip” ~ It goes past the offer.
> Continue with what? The word says nothing, and the green says “press me”. Read the line over it.
@choose why-works own
? Why does a box that’s checked in advance work so well?
= Most people leave things as they are
- People like getting offers ~ Then they’d check an empty one. Far fewer do.
- The site stops working if you clear it ~ It hardly ever does. Go ahead and clear it.
- They can’t see it at all on that page ~ It’s often in plain sight. It just doesn’t ask to be read.
> So whoever sets the start decides for a lot of people. It works for good things, too, like automatic backups.
@sure epic epic
? US regulators said that a game’s confusing buttons led players to buy things with one press by mistake.
= true
> That was the FTC on Fortnite. Its maker, Epic Games, agreed to pay $245 million to settle, and refunds went out to players.
@sure smart aware
? Tricks like these only work on careless people.
= false
> They can work on anyone who’s tired, busy or in a hurry, and that’s all of us by evening. In one survey, people mostly knew about them, and knowing wasn’t enough to resist.
@order leave search-ads
You want to leave a service that makes it hard.
? Put these in order.
+ Open your account on its own site or app, and find the page to cancel
+ Go through it to the very end, saying no each time
+ Save the message that says you’ve left
+ Check that the next charge doesn’t come
> The next-to-last page often looks like the last one. You’re done when you get the message. And don’t trust a phone number from a search. Some are fake.`,
  }),
  skill({
    id: 'biz.word', title: 'Credit, blame, and your word', facts: 'overclaim planning own',
    idea: 'People work with you again for three plain reasons. You say who did what, by name, when they can hear it. When it’s your slip, you say so first, with what you’ll do about it. And what you promise gets done. That last one is mostly about promising less. Things take longer than we think, so name a day you’re nearly sure of. And if it’s going to slip, tell them while they can still do something about it.',
    hint: 'Name who did it, own your part early, and promise what you can keep.',
    example: `| Thursday, 9 a.m. | “The video won’t be ready on Friday. I lost a day to the sound.”
| Same message | “You’ll have a rough one Friday, and the real one Monday at noon.”
| Monday, 11 a.m. | It’s there
> The bad news came a day early, with a new plan in it.
> They’ll remember Monday at 11 longer than Friday.`,
    make: {
      number: [
        ['over-hundred', (r) => {
          // In the study it stands on, three people came to about 104%.
          const total = r.int(103, 115), a = r.int(7, 9) * 5, b = r.int(6, 8) * 5, extra = [a, b, total - a - b]
          return { scene: { text: ['Three people made a film together. Each says, in private, how much of the work was theirs.'], rows: [['Nia', `${extra[0]}%`], ['Sven', `${extra[1]}%`], ['Paolo', `${extra[2]}%`]] }, ask: 'By how many percentage points do they claim more than there is?', num: count(total - 100, 'points'), slips: [[total, 'That’s what they claim in all. There’s 100 to claim.']], why: `${extra.join(' + ')} = ${total}. Nobody’s lying. Each one saw all of their own work, and only some of the rest.` }
        }],
        ['slack', (r) => {
          const guess = r.pick([4, 6, 8, 10, 12, 20]), over = r.pick([50, 100]), real = guess * (100 + over) / 100
          return { scene: { text: [`You think a job will take ${guess} hours. You look back at your last five jobs. On average they took ${over}% longer than you’d guessed.`] }, ask: 'If this one’s like the rest, how many hours will it take?', num: count(real, 'hours'), slips: [[guess, 'That’s your guess again. Your last five guesses were too low.'], [real - guess, 'That’s how much longer. Add it to the guess.']], why: `${guess} + ${over}% of ${guess} = ${real}. Promise by what happened, not by how it feels today.` }
        }],
      ],
    },
    items: `
@all own-it own
You sent the flyer out with the wrong date.
? What belongs in the first message about it?
= “I put the wrong date on it. It’s the 14th.”
= “The right one goes out in ten minutes.”
- “Nobody checked it for me, though.” ~ Maybe so. Now the talk is about who didn’t check.
- “I’m the worst, I ruin everything.” ~ Now they have to cheer you up, and the date’s still wrong.
> What happened, and what happens next. That’s short, and it’s hard to be angry with.
@all credit own
Your team’s app wins a prize. You’re the one with the microphone.
? Which lines give credit people will remember?
= “Rosa found the bug that sank us twice.”
= “The idea for the map was Dmitri’s, back in September.”
- “I couldn’t have done it without my team.” ~ It’s kind, and it still says you did it. Who did what?
- “We all worked equally hard.” ~ It’s hardly ever so, and those who did the most know it.
> A name and a thing. It takes four seconds, and they’ll tell their family about it.
@wrong late own
You told a client “Tuesday”. On Monday you see that it can’t be done.
? Which plan will cost you the most trust?
- Write on Monday: “It’ll be Thursday, and here’s why.” ~ They can still move things around.
- Send what’s ready on Tuesday, and say when the rest comes ~ They have something in hand.
= Say nothing, and send it on Thursday with an apology
- Call on Monday and ask which part they need first ~ You might still save their Tuesday.
> Late is a problem. Late with no word is a surprise as well, and it’s the surprise they’ll remember.
@wrong blame own
A booth ran out of change at noon. The group talks about it afterward.
? Which line helps the least with next time?
- “I counted the ones and thought $40 would do. It didn’t.” ~ That’s a fact, and it comes with its owner.
- “Who’s nearest to a bank on Saturday morning?” ~ That’s already the fix.
- “Let’s write ‘$100 in ones’ on the list.” ~ Now next year’s group won’t run out either.
= “Well, somebody clearly didn’t think.”
> Now everyone’s working on not being Somebody. The list didn’t get any better.
@choose promise own
A client asks, “When can I have it?” You think Wednesday, if all goes well.
? What’s the best answer?
= “Friday.” Then aim for Wednesday.
- “Wednesday!” ~ It’s what you hope. One bad evening, and you’ve broken your word.
- “As soon as I can.” ~ It sounds eager. They can’t plan a thing around it.
- “Wednesday, or maybe Friday, or next week.” ~ That’s honest, and they still don’t have a day.
> Early on a Friday promise is a gift. Late on a Wednesday one is a broken promise, with the same work done.
@choose got-credit own
In front of the group, the coach praises you for a fix that Imani made.
? What do you do?
= Say right there, “That was Imani’s”
- Tell Imani later that you feel bad ~ Imani hears it. The coach still has it wrong.
- Keep quiet, since you helped a bit ~ Imani noticed. You may not hear about it, and it’ll matter.
- Wait until the coach asks you ~ Nobody will. They think they know.
> It takes three words. You look better for saying them than you did for the fix.
@order slip own
You broke something that others are waiting for.
? Put these in order.
+ Tell the people it touches, before they find out
+ Say when it’ll be fixed
+ Fix it
+ Show them that it works
+ Write down what would have caught it sooner
> The telling comes before the fixing. They can plan around a problem they know about.
@sure thesis planning
? In a study, students guessed when they’d finish a big paper. On average they took about three weeks longer than they’d said.
= true
> They guessed about 34 days, and it took about 56. Even the date they gave for “if everything goes wrong” was early for about half of them.
@sure share overclaim
? When everyone on a team says what share of the work they did, the shares often add up to more than 100%.
= true
> And the bigger the team, the more they go over. In one study it helped to think about what the others did first.`,
  }),
] }
