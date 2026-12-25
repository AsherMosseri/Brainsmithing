// Claims and reasons: what's shown, what would change your mind, what's taken
// for granted, and the other side at its best. Everyone and everything in here
// is made up.

import { skill, type Unit } from '../../plain/kit.ts'

export const CLAIMS: Unit = { title: 'Claims and reasons', skills: [
  skill({
    id: 'logic.claim', title: 'What’s shown, and what’s claimed', facts: 'own',
    idea: 'A claim is what someone wants you to believe. The evidence is what they’ve really got. Put the two side by side and look at the gap. “Three people in my class like it” is evidence. “Everyone likes it” is a claim, and a much bigger one. Most bad arguments aren’t lies. They’re a true small thing with a big thing standing on top of it.',
    hint: 'Say what’s claimed, then what was really seen or counted. How big is the gap?',
    example: `| Seen | The new bus was late twice this week.
| Fair | It was late twice this week.
| Too far | The new bus is always late.
| Much too far | They bought cheap buses to save money.
> The second line only repeats what was seen.
> The third is about every week. The fourth is about why, and nobody saw that.`,
    items: `
@wrong plants own
A class grew ten bean plants. Five had music playing. Those five grew 2 cm taller on average.
? Which sentence goes further than what they saw?
- The five with music were taller on average. ~ That’s just what they measured.
- We only tried beans. ~ True, and good to say.
= Plants grow better with music.
- The difference was 2 cm. ~ That’s just what they measured.
> Ten beans in one room can’t speak for plants. It’s a reason to try again with more.
@wrong app own
A homework app says: “Students who used us for a month did better on their next test.”
? Which line is a claim the sentence doesn’t support?
- Some students used the app for a month. ~ That’s in it.
- They took a test afterward. ~ That’s in it.
- Their scores were higher than before. ~ That’s what “did better” says.
= The app is what raised their scores.
> They may have studied more that month in other ways too. “After” isn’t “because”.
@wrong trail own
A hiker writes about a trail.
? Which line is an opinion dressed up as a fact?
= “It’s a fact that this is the best trail in the state.”
- “The trail is 6 miles long.” ~ You could measure that.
- “I counted 14 people on it.” ~ That’s something seen.
- “The sign at the top is missing.” ~ Anyone could go and look.
> Saying “it’s a fact” doesn’t make it one. Ask how you’d check it.
@wrong robot own
A team tests two wheels on its robot, five runs each. Wheel B was faster in four of the five pairs.
? Which note in their notebook goes too far?
- B won four of five. ~ That’s the count.
= B will be faster on any floor.
- We should try it on the real field. ~ That’s a good next step.
- The runs were on the lab’s floor. ~ That’s true, and it matters.
> They saw one floor. The next floor is a new question.
@all fair-claim own
Of 200 people who answered at a farmers’ market, 120 said they cook at home most nights.
? Which claims does that support?
= Most of the people who answered cook at home most nights
- Most people in the city cook at home ~ People at a farmers’ market may cook more than most.
- Cooking at home is getting more common ~ That needs an older number to compare with.
- People who cook at home are healthier ~ Nobody asked about that.
> 120 of 200 is about the people who answered. The rest is somebody’s hope.
@all needs own
Someone says: “Our town’s library is used less every year.”
? What would you want to see?
= Visits for several years
= What they count as “used”
= Whether they counted the online books
- A photo of an empty room ~ It’s one moment. Any library has one.
> “Less every year” is about a line of numbers, so ask to see the line.
@all evidence own
“The new lunch line is faster.”
? Which of these are evidence for it?
= Times from ten days before and ten days after
- The principal said it would be ~ That’s a plan, not a result.
= Fewer people still waiting when the bell rings than last month
- It’s painted blue ~ That can’t tell you about speed.
> Evidence would look different if the claim were false. A plan and a color wouldn’t.
@all bigger own
Four headlines come from one study of 40 office workers who took a short walk at lunch for a week and said they felt better.
? Which go further than the study?
= Walking cures stress
= A lunch walk makes you better at your job
- These 40 office workers said they felt better after a week of lunch walks ~ That’s what they said.
= Everyone should walk at lunch
> The study is 40 people, one week, and how they said they felt. That’s worth something, and not that much.
@order ladder own
Six of the eight dogs in one training class learned to sit in a day.
? From the safest claim to the wildest, put these in order.
+ Six of these eight dogs learned it in a day
+ Many dogs like these could learn it in a day
+ Most dogs can learn it in a day
+ Any dog can learn anything in a day
> Each step covers more dogs than anyone has seen. The first can’t be wrong. The last can’t be right.
@order check own
You hear a surprising claim.
? Put these in order.
+ Say in your own words what’s being claimed
+ Find out what was really seen or counted to back that up
+ Look at the gap between the two
+ Decide how much to believe
> People often jump from the first step to the last.
@choose gap own
“My cousin quit sugar and hasn’t had a cold since. Sugar gives you colds.”
? What’s the evidence here?
= One person had no cold for a while
- Sugar weakens the body ~ Nobody showed that. It’s the claim, in other words.
- Quitting sugar stops colds ~ That’s the claim turned around.
- Many people find the same thing ~ Nobody said so. There’s one cousin.
> Take away the claim, and one person’s luck is all that’s left.
@choose poster own
A poster says: “9 out of 10 users recommend it.”
? What do you need to know first?
= Who the ten were
- What color the box is ~ That won’t tell you about the nine.
- How long the company has been around ~ An old company can ask the wrong people too.
- Whether the tenth one was rude ~ One person’s manners don’t change the number.
> Ten people picked by the company isn’t the same as ten picked by chance.`,
  }),
  skill({
    id: 'logic.change-mind', title: 'What would change your mind', facts: 'wason own',
    idea: 'Before you argue for something, ask yourself: what would I have to see to think I was wrong? If you can name it, you’re holding an idea you can test. If nothing could ever count against it, you aren’t holding evidence. You’re holding on. It works on other people too: “What would change your mind?” is a kinder question than “Prove it”, and it gets a better answer.',
    hint: 'A good test is one your idea could fail.',
    example: `| Idea | My phone’s battery is worn out.
| Would change my mind | It lasts all day once I turn off one app.
| Wouldn’t tell me | It’s low again tonight.
> Low tonight fits both ideas, so it can’t choose between them.
> Turning off the app is a test the idea could fail.`,
    items: `
@all lucky own
Dana thinks a pair of socks brings good luck in games.
? Which results should make Dana less sure?
= Dana’s team wins as often without the socks as with them
= Dana loses five games in a row in those socks
- Dana wins again in the socks ~ That fits the idea, so it can’t count against it.
- A teammate likes the socks too ~ That says nothing about winning.
> If the only results you write down are wins in the socks, you’ll never find out.
@all closed own
? Which of these leave no way to be shown wrong?
= “It works, unless you doubt it.”
= “If you can’t see it, that shows how well it’s hidden.”
- “This bridge can hold 10 tons.” ~ Put 10 tons on it and see.
- “It’ll rain before noon.” ~ At noon you’ll know.
> When every result counts as a yes, a yes means nothing.
@all test-tea own
Someone says they can taste whether the milk went in before or after the tea.
? What would help make the test fair?
= Cups they can’t see being poured, in a mixed order
= Enough cups that guessing right would be hard
- One cup, and they say which it was ~ Half of guessers would get that right.
- They pour the cups themselves ~ Then they know the answer already.
> A fair test is one a guesser would fail.
@all mind own
You think your town should have a skate park. What could honestly make you change your mind?
? Which of these would count?
= It would cost more than the town spends on all its other parks
= Hardly anyone would use it
= The town needs something else more, for the same money
- Someone you don’t like is against it ~ That’s about them, not about the park.
> If the list were empty, that would be worth noticing.
@wrong study own
You think studying with music on helps, and plan a test.
? Which step would spoil it?
- Try ten evenings with music and ten without ~ Good. There’s something to compare.
- Flip a coin to choose which evenings ~ Good. That keeps easy nights from bunching up.
= Leave out any evening that doesn’t fit
- Take the same kind of quiz each time ~ Good. Then the scores can be compared.
> Dropping the nights that disagree makes sure you find what you hoped for.
@wrong ghost own
? Which reply shows that nothing could change this person’s mind?
- “If the noise is there with the heating off, I’ll stop blaming the pipes.” ~ That’s a test they could fail.
- “I’d believe it if two of us heard it at once.” ~ That’s something you could check.
- “I think it’s a ghost, but I’d like to see the recording.” ~ Still looking.
= “The recording is empty? It knows when we’re recording.”
> An idea that explains every result equally well doesn’t explain any of them.
@wrong garden own
A gardener thinks the cat is digging up the bulbs.
? Which thought gets them nowhere?
= “If I never see the cat do it, it must be doing it at night.”
- “I’ll put flour down and look for paw prints.” ~ The prints could be a squirrel’s. Good test.
- “I’ll cover one bed and leave the other.” ~ That gives a comparison.
- “If it goes on while the cat’s indoors, it’s something else.” ~ That’s just the right question.
> Not seeing it can’t be proof that it happens.
@choose best-test wason
A friend has a secret rule for three numbers, and says 2, 4, 6 fits it. You guess the rule is “each is 2 more than the last”. You can name three more, and your friend will say if they fit.
? Which three should you try next?
= 5, 6, 7
- 10, 12, 14 ~ It fits your guess. A yes would tell you nothing new.
- 20, 22, 24 ~ It fits your guess. A yes would tell you nothing new.
- 1, 3, 5 ~ It fits your guess. A yes would tell you nothing new.
> If 5, 6, 7 gets a yes, your guess is wrong, and you’ve learned something. In a famous study from 1960, the rule was only “going up”.
@choose ask own
A friend is sure that a certain brand of shoe is the most comfortable.
? Which question is most likely to open things up?
= “What would make you switch?”
- “Why are you always wrong about shoes?” ~ Now it’s about them, and they’ll dig in.
- “Isn’t that just what the ad says?” ~ Maybe so, and it sounds like an accusation.
- “Can you prove it?” ~ They can’t, and neither could you. It ends the talk.
> It asks them to look at their own reasons, without having to lose.
@wrong plant-water own
You think a plant’s leaves are going yellow because it’s thirsty.
? Which plan could never show you’re wrong?
- Water it for a week and see if new leaves are green. ~ If they’re yellow too, you were wrong.
- Feel the soil before you water. ~ If it’s wet, you were wrong.
- Water one of two yellow plants. ~ If both get better, water wasn’t it.
= Water it, and if it stays yellow, say it needs more.
> With that plan, green means you’re right, and yellow means you’re right too. If it’s something else, you’d never find out.
@order test own
You think your bike is slower because of the tires. Put a good test in order.
? What comes first?
+ Write down what you expect to see if you’re right
+ Next to that, write what you’d see if you’re wrong
+ Ride the same route with each set of tires, a few times
+ Compare the times with what you wrote down
> Writing it first stops you from deciding afterward what the result means.
@order admit own
You turn out to be wrong about something you said in front of friends.
? Put these in order.
+ Notice that you want to argue
+ Look at the new evidence by itself
+ Say “you’re right about that”
+ Use the better idea from now on
> The first step is the hard one. Being wrong for a minute costs a lot less than being wrong for a year.`,
  }),
  skill({
    id: 'logic.assumed', title: 'What’s taken for granted', facts: 'own',
    idea: 'Every argument leans on things it doesn’t say. “It’s cheaper, so we should buy it” leans on “cheaper is what matters most here”. Finding the unsaid part is often the quickest way to see whether an argument holds. Here’s a trick: turn the missing line around. If the argument falls apart when the line is false, it was leaning on it. If nothing changes, it wasn’t.',
    hint: 'Turn the unsaid line around. If the argument breaks, it was leaning on it.',
    example: `| Said | The shop is always full, so its food must be good.
| Unsaid | People go there for the food.
| Turned around | People go there because it’s the only one open late.
> Now “full” doesn’t tell you about the food.
> So the argument was leaning on that line.`,
    items: `
@choose tablets own
“Tablets cost less than textbooks, so the school will save money by switching.”
? What does this take for granted?
= Switching costs little else
- Students like tablets more than they like books ~ They might. The argument is only about money.
- Textbooks are out of date ~ That’s another argument for switching. This one doesn’t use it.
- Other schools have switched ~ It doesn’t matter to whether this one saves.
> Repairs, chargers, apps and lost ones all cost something. If those are big, the saving is gone.
@choose tall own
“Jo is tall, so Jo should play center.”
? Which line gets you from “tall” to “center”?
= Height is what a center needs most
- Jo has played before ~ It may help. The argument never mentions it.
- The team has no other tall players ~ That would be a separate reason.
- Jo wants to play center ~ Good to ask! But the argument goes through without it.
> Turn it around: if quick hands mattered most, being tall wouldn’t settle it.
@all lean own
“Bike lanes went in on Oak Street and shops there sold more. So bike lanes help shops.”
? Which of these is the argument leaning on?
= Nothing else changed on Oak Street at about that time
= Sales on other streets didn’t rise just as much
- Everyone in town owns a bike ~ It would still work with only some.
- The lanes are painted green ~ Any color would do.
> If a new school opened nearby that month, the lanes may have had nothing to do with it.
@all late own
“Kit’s late, so Kit must have missed the bus.”
? What’s being taken for granted?
= Kit comes by bus
= There’s no other likely reason
- The next bus is an hour later ~ That’s how late Kit will be, not why.
- Kit’s often late ~ It doesn’t need that. It’s about today.
> Two unsaid lines, and either one could be false.
@all none own
“It rained all night, and the tent has a hole in the roof. So the floor of the tent is probably wet.”
? Which of these does it need?
= The rain fell on the tent
- The tent is new ~ An old one would be just as wet.
- It’ll rain again tonight ~ It’s about last night.
- Someone was sleeping in it ~ The floor gets wet either way.
> Some arguments lean on very little. Those are the good ones.
@all price own
“The more expensive headphones have more reviews, so they’re the better ones.”
? What’s it leaning on?
= More reviews means people like them more
= The reviews are from real buyers
= Both kinds have been sold for about as long
- The expensive ones are louder ~ Nobody mentioned loudness.
> Old products collect reviews. So do hated ones.
@wrong hidden own
“We should start school later, because teenagers would get more sleep.”
? Which line, if it were false, would break this argument?
- Teenagers like sleep ~ Whether they like it isn’t the point.
= They wouldn’t just go to bed later
- Some schools start at 9 ~ It might be true or not. The argument stands without it.
- Teachers would be happy ~ That’s another question.
> If bedtime slides by the same hour, nobody sleeps more. So that’s the line to check.
@wrong coach own
A coach says: “We won every game when it was hot, so heat helps us.”
? Which unsaid line matters most?
- The team likes warm weather ~ It could be so. It isn’t what the argument needs.
- It’s often hot here ~ That doesn’t help the argument or hurt it.
= The teams we played in the heat weren’t just easier ones
- Heat makes the ball bounce more ~ That would be a reason why, and nobody claimed one.
> Two hot games against weak teams would look just like this.
@wrong sale own
“This one’s 40% off, so it’s the best deal.”
? Which line is it leaning on?
= The price before was a fair one
- The sale ends tonight ~ That hurries you. It doesn’t change the price.
- Lots of people want one ~ That doesn’t make it cheaper.
- You need two of them ~ It’s about one.
> 40% off double the usual price is still a bad deal.
@wrong robot-sensor own
“The robot stopped at the line in all ten practice runs, so it’ll stop at the line on game day.”
? Which unsaid line should the team check?
- The team has practiced more than ten times ~ Ten is all the argument uses.
- The judges will be watching the line ~ They’ll see if it stops. They don’t change it.
- The other teams’ robots have sensors ~ It’s about this robot.
= The light in the gym is like the light in the lab
> Sensors that look for a line can be fooled by brighter lights. That’s the thing that will be different.
@order find own
You want to find what an argument isn’t saying.
? Put these in order.
+ Find what it wants you to believe
+ Find the reasons it gives for that
+ Ask what has to be true to get from the one to the other
+ Turn that line around and see if the argument still stands
> Now you know which line to go and check.
@order meeting own
A club leader says, “Only five people came, so nobody wants the club.” You think there’s a hole in it.
? Put a good reply together, in order.
+ “Five did come, that’s true.”
+ “That only means nobody wants it if everyone knew about it.”
+ “So was it announced?”
+ “Let’s put up a sign and try once more.”
> Agree with what’s so, name the unsaid line, then check it.`,
  }),
  skill({
    id: 'logic.strong-side', title: 'The other side at its best', facts: 'fallacies own',
    idea: 'It’s easy to beat a silly version of what someone thinks. It also teaches you nothing. So before you argue, put their view as strongly and fairly as you can, well enough that they’d say “yes, that’s it”. If you can still answer it, your answer is worth something. If you can’t, you’ve just learned something for free. It also makes people a lot more willing to listen to you.',
    hint: 'Say it so well that they’d nod. Then answer that version.',
    example: `| They think | School should have no homework.
| Weak version | “You’re just lazy.”
| Strong version | “Practice matters, and it can be done in class, where someone can help. At home it depends on who has a quiet table.”
> The weak one is about the person. The strong one is about the idea.
> Only the second one can be answered.`,
    items: `
@choose phones own
Someone thinks phones should stay in lockers all day.
? Which is the fairest way to put their view?
= It’s hard to look away, even for people who want to
- They hate phones, and most other new things ~ That’s a guess about them, not a reason.
- They want students to be bored between classes ~ Nobody holds that view.
- They think phones are evil ~ Hardly anyone would say that’s what they meant.
> Would they say “yes, that’s what I mean”? That’s the test.
@choose dogs own
Someone is against letting dogs into the café.
? Which version is worth answering?
= Some customers are allergic or afraid
- They don’t like animals of any kind ~ That’s about their feelings. It gives you nothing to answer.
- They want the café to fail ~ It’s very unlikely that they do.
- They’ve never had a pet of their own ~ Even if so, their reason could still be good.
> Now you can talk: a corner for dogs? Outside only? The strong version leads somewhere.
@wrong map own
Riley writes down the other side of an argument about keeping paper maps on class trips.
? Which line isn’t fair to them?
- “Batteries run out.” ~ That’s a real reason.
- “You see the whole area at once.” ~ That’s a real reason.
= “They just can’t use a phone.”
- “It’s a skill worth having.” ~ You may not agree, and it’s a real reason.
> A reason can be weighed. That line only makes them look bad.
@wrong uniforms own
? Which of these is the weak version of “our team should have uniforms”?
= “They think clothes win games.”
- “Players would be easier to tell apart.” ~ That’s a reason you can check.
- “Nobody would have to worry about what to wear.” ~ That’s a real reason.
- “New players would feel part of it sooner.” ~ That’s a real reason.
> No one said clothes win games. It’s easy to knock down because nobody’s standing there.
@wrong best own
You’re about to argue against a longer lunch.
? Which step would make your argument worse?
- Ask someone who wants it why they do ~ You can’t do better than hearing it from them.
- Write their best reason at the top of your page ~ Then you have to answer it.
- Say which part of it you agree with ~ It shows you listened, and it’s honest.
= Answer the silliest thing anyone said for it
> You’d win against that one and leave the real reasons standing.
@wrong reply own
Sam said, “We should test the app with real users before we add more.”
? Which reply answers something Sam didn’t say?
- “How many users would be enough?” ~ That takes the idea seriously.
= “So you never want to add anything new.”
- “Testing takes a week. Is it worth it now?” ~ That’s a fair worry about it.
- “Agreed. Who should we ask?” ~ That takes it further.
> Sam said “before”, not “never”.
@all strong own
Your friend thinks the class trip should be to a farm, and you want the science museum.
? Which of these help you put their side at its best?
= Ask what they hope people will get from it
= Think of what a farm has that a museum can’t
- List what went wrong on the last farm trip ~ That’s building your own case. Do it after.
- Remind them that you’ve seen more museums ~ That’s about you.
> You might still want the museum. You’ll know what you’re giving up.
@all signs own
? Which are signs that you’ve been fair to the other side?
= They say, “Yes, that’s what I mean.”
= You could argue it for five minutes yourself
= There’s a part of it you find hard to answer
- You feel sure you’d win ~ That often means you’re facing the weak version.
> If it’s too easy, look for the version that isn’t.
@all why own
? Why bother with the strong version?
= You might be the one who’s wrong
= People listen more once they feel heard
- It’s polite, and changes nothing else ~ It changes what you learn, and often how it ends.
- It makes the talk shorter ~ It usually takes longer. It’s worth it.
> You came to find out what’s true. Winning against a scarecrow doesn’t help with that.
@all fair-words own
Someone wants the school garden turned into parking.
? Which of these state their side fairly?
= “People circle for ten minutes every morning.”
- “They don’t care about nature.” ~ They may care a lot and still need to park.
= “The garden could move to the roof.”
- “They want to pave over everything.” ~ They said one garden.
> The fair ones could be checked, and could even be answered with a yes.
@order fair own
Put a good disagreement in order.
? What comes first?
+ Say their view back to them, at its best
+ Say which parts of it you agree with
+ Then say where you part ways, and why
+ Ask what they think of your reasons
> Most people start at the third step, and wonder why nobody’s listening.
@order essay own
You’re writing an essay for a four-day school week.
? Put these in order.
+ Find the best reason against it
+ Write that reason so its supporters would be happy with it
+ Answer it
+ Say what your answer doesn’t settle
> A reader who disagrees will be looking for that reason. Let them find it already on the page.`,
  }),
] }
