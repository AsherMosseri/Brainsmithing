// Getting it across: the point first, one idea a sentence, explaining to
// someone new, and the exact word. Everyone in here is made up.

import { skill, type Unit } from '../../plain/kit.ts'

export const ACROSS: Unit = { title: 'Getting it across', skills: [
  skill({
    id: 'life.say.point', title: 'The point first', facts: 'plain own',
    idea: 'Say the answer, the ask or the news in your first sentence. Then the reasons. It’s natural to tell things in the order they happened, but then the listener has to hold every detail and guess where it’s going. Once they know the point, the details have somewhere to go. And if they stop you after ten seconds, they still got what matters.',
    hint: 'If they could hear one sentence and no more, which one would you pick? Start there.',
    example: `| As it happened | “So I was at practice, and Kofi’s mom called, and the van’s full, and…”
| Point first | “Can you pick me up at 6? The van’s full.”
> The first one makes you wait to find out if it’s news, a story or a problem.
> In the second you know what’s needed, and then why. The practice and the phone call weren’t missed.`,
    items: `
@wrong projector own
You run the film club and need the school’s projector. You’ve got one minute with the office manager.
? Which opening makes them wait for the point?
- “Could the film club borrow the projector on Thursday?” ~ The ask is right there.
= “So our club started in the fall, and we’ve grown a lot since.”
- “We’d like the projector on Thursday. You’d have it back by 4.” ~ It says what you want and when they’ll have it again.
- “Is the projector free on Thursday? It’s for the film club.” ~ They can answer that straight away.
> The club’s history may be nice to hear, once they know what you came for.
@wrong news own
Linh’s group is waiting to hear if their project got into the fair.
? Which message would drive them up the wall?
- “We’re in!! I’ll tell you all about it tonight, I’m at work.” ~ They can cheer before they’ve read the rest.
- “We got in. Set-up’s at 8 on Saturday.” ~ The news, then what to do about it.
- “It’s a no this year. I’ll send what they said.” ~ It’s bad news, and nobody has to dig for it.
= “OK so I just opened the email and there’s a lot in it.”
> Good or bad, they want to know which one it is before anything else.
@wrong which-line own
Tomás writes to a teacher. These four lines come in the order they happened.
? Which one is the point?
- “I’ve been working on the lab report since Monday.” ~ That’s how it began.
- “The printer at home stopped last night.” ~ That’s the reason.
= “Could I turn it in by email instead?”
- “I’ve checked, and the library printer is down too.” ~ Good to know, once the teacher sees what it’s for.
> Put it right after hello. Then everything else reads as the reason for it.
@choose coach own
A coach asks Zainab, “Can you play on Saturday?” The game’s at 2. Zainab is at a cousin’s wedding until noon.
? What’s the best first sentence?
= “Yes, I’m free from noon.”
- “My cousin’s getting married.” ~ The coach has to work out what that means for the game.
- “It’s kind of a complicated day.” ~ Now the coach is worried and still doesn’t know.
- “How long will it take?” ~ That’s fair to ask, after the coach has an answer.
> It was a yes-or-no question. Give them that, then the wedding.
@order tell own
The room for tonight’s meeting has changed, and you have to tell everyone.
? Put these in order.
+ Work out the one thing they need to know
+ Say it in your first sentence
+ Give the reason, in a line or two
+ Stop, and see what they ask
> The first step happens in your head. It’s the one that’s easy to skip.
@order meeting own
You speak for the chess club at a library meeting, and you may get cut off.
? Put your lines in order: what you want, why, the proof, and what you can live without.
+ “Please keep the library open until 5 on Fridays.”
+ “The chess club meets then, and we’ve got nowhere else.”
+ “Twenty-two of us came last week.”
+ “We’ve even got our own mugs now.”
> Cut it off after any line, and what they’ve heard still works.
@all bury own
? Which of these bury the point?
= “Tell me if this is a bad time, but I had sort of a question.”
= “First you have to know what happened back in March.”
- “I can’t make it tonight. My shift runs late.” ~ The news takes five words.
= “There’s a lot going on that got me thinking about the schedule.”
- “Can we swap shifts on Friday?” ~ It’s nothing but the point.
> Each of the three could be said and you’d still have no idea what they want.
@all answer own
Someone asks, “How did the meeting go?”
? Which are good first sentences?
= “They said yes to the garden.”
= “Not well. We have to ask again in May.”
- “Well, we got there at about ten to four.” ~ That’s where it began, not how it went.
- “There were eleven people.” ~ It may be true, and it isn’t what was asked.
> They asked how it ended. Start from the end.
@sure later plain
? The US National Archives has ten tips for clear writing. One of them is to save your key point for the end.
= false
> It says to lead with your key points and leave the details for later. It works for talking too.
@sure reasons own
? Putting the point first means leaving your reasons out.
= false
> The reasons stay. They just come second, when people know what they’re reasons for.
@sure joke own
? Some things are spoiled if you say the point first.
= true
> A joke, a mystery, a surprise party. When the fun is in not knowing, hold it back.
@word door own
“I know it’s late, and you’re busy, and the bus was slow, and I think my key’s at school, so I’m locked out.”
? What’s the news? Type the two words that hold it.
= locked out
& I’m locked out
- bus slow ~ That’s part of how it happened. What’s the trouble now?
- key’s at school ~ That’s the reason. What did it lead to?
> “I’m locked out. My key’s at school.” It’s the same story, turned around.`,
  }),
  skill({
    id: 'life.say.one-idea', title: 'One idea a sentence', facts: 'plain speeches own',
    idea: 'When you talk, nobody can go back a line. So give each sentence one job. Say it, stop, say the next one. Long strings held together with “and”, “which” and “because” make people keep the start in mind while you’re still adding to it. Short ones feel plain to you and clear to them. A longer one now and then is fine, as long as it holds one idea.',
    hint: 'Count the things each sentence says. Where there are two, make a stop.',
    example: `| One breath | “The meeting’s Tuesday, which is new because of the concert, and bring a laptop if you have one.”
| Three | “The meeting’s Tuesday this week. The concert took Monday. Bring a laptop if you have one.”
> The facts are the same, and now each one lands before the next arrives.
> All that went was the glue.`,
    items: `
@number jobs own
“Grab the cones, lock the shed, tell Ravi we’re starting, and fill the big bottle.”
? How many things were you just asked to do?
= 4
- 3 ~ Go through it once more: cones, shed, Ravi, bottle.
- 5 ~ “We’re starting” is what you tell Ravi. It isn’t a job of its own.
> Four jobs in one breath, and it’s easy to lose one on the way. Two sentences would help, or a list.
@wrong two-jobs own
? Which of these is doing two jobs at once?
- “The bus leaves at seven.” ~ It’s one fact.
- “If it rains, we’ll meet in the gym.” ~ Two parts, and one idea: where to go in the rain.
= “Bring a lunch, and by the way the forms were due yesterday.”
- “We still need three more drivers for the trip on Friday morning.” ~ How many and for when are parts of one ask.
> The forms would slip right past. They need a sentence to themselves.
@wrong cards own
Amara explains a card game to someone new.
? Which sentence is likeliest to lose them?
- “Everyone gets five cards.” ~ One thing to know.
- “On your turn, play one or draw one.” ~ One choice, short and clear.
- “The first person with no cards wins.” ~ It’s all about how you win.
= “Reds beat blues, unless it’s a seven, which can’t start, but can go on a blue.”
> That’s three rules in one go. Give the one they need now, and save the sevens for when one turns up.
@word this speeches
Hana says: “The club lost its room, and two members left. This is why we need your help.”
? Which word could mean either of two things?
= this
- help ~ That one’s broad, but nothing here gives it two meanings.
- room ~ There’s one room in the story, and it’s gone.
> Is it the room or the members? Someone reading can look back. Someone listening can’t, so say it: “Losing the room is why we need you.”
@all split own
? Which of these would you make into two sentences?
= “The show’s at eight, and my uncle used to play the trumpet.”
= “Turn left at the bank, and the code for the door is 4417.”
- “It’s raining, so take the umbrella.” ~ That’s one idea: what to do about the rain.
- “I’ll come if I finish by six.” ~ The “if” is part of the answer.
> “And” can join two things that belong together. It can also just hide a missing stop.
@all runup own
“What I’m basically trying to say is that, at the end of the day, the pump is broken.”
? Which parts could go, with nothing lost?
= “What I’m basically trying to say is that”
= “at the end of the day”
- “the pump” ~ Then nobody knows what to go and look at.
- “is broken” ~ That’s the news.
> It’s fourteen words of run-up for four words of news.
@all easier speeches plain
? What makes a sentence easier to follow when you hear it?
= The one doing it and what they do are close together
= It ends before the next idea starts
= The key word comes back, not a new word for it
- It’s said faster, so it’s over sooner ~ They have to take in just as much, with less time to do it.
- It has a longer word where a short one would do ~ Longer to hear, and it says no more.
> In writing you may swap words for variety. Out loud, a new word can sound like a new thing.
@order lost own
A sentence has gotten away from you, in front of people.
? Put these in order.
+ Stop, even in the middle
+ Take a breath
+ Say the main thing again, in a few words
+ Go on to the next thing
> Nobody minds a sentence that starts over. It’s the ones that never end that lose people.
@order oven own
“Because the oven’s slow, put the tray in at five, since we eat at six, but heat it first.”
? Say that as three steps, in the order someone would do them.
+ “Turn the oven on now. It’s slow.”
+ “Put the tray in at five.”
+ “Take it out at six, and we’ll eat.”
> The long version had it all, in an order nobody could cook from.
@sure advice plain
? US government advice on plain language says to put one idea in each sentence.
= true
> It’s on digital.gov, for the people who write the government’s websites. It helps ears even more than eyes.
@sure sound own
? Short sentences make you sound as if you don’t know much.
= false
> “The bridge is safe. We tested it twice.” That sounds like someone who knows.
@choose sunday own
“We need to move the show to Sunday because the hall’s booked and Saturday’s the game and more parents are free anyway.”
? Which version works best out loud?
= “Let’s move the show to Sunday. The hall’s booked on Saturday, and there’s a game.”
- “I feel like Sunday would probably be better for quite a number of different reasons.” ~ Which ones? The reasons are what would win people over.
- “Given the hall and the game and how busy the parents are, it’d better be Sunday.” ~ It’s still one lump, and you wait to the end to hear the plan.
- “Sunday. Hall. Game. Parents.” ~ That’s a note to yourself. They can’t tell what goes with what.
> First the plan, and then the reasons in a sentence of their own.`,
  }),
  skill({
    id: 'life.say.newcomer', title: 'Explaining to someone new', facts: 'tappers own',
    idea: 'Once you know something, it’s hard to remember not knowing it. That’s called the curse of knowledge. You skip steps that feel obvious and use words you forgot you had to learn. So ask what they know already, and start from something they’ve seen. Say what it’s for before how it works. Then let them try it, since it’s easy to say yes to “does that make sense?”',
    hint: 'What did you have to learn first? Start there, with something they already know.',
    example: `| To a teammate | “Push it to the repo and I’ll merge.”
| To a newcomer | “Save your work in the shared folder online. I’ll add it to everyone’s copy.”
> “Repo” and “merge” are gone, and nothing they need today went with them.
> If they stick around, teach them the two words next week.`,
    items: `
@predict taps tappers
In a study from 1990, people tapped out the rhythm of famous songs on a table. Listeners had to name the song. The tappers thought about half would be guessed.
? How many were?
= About 3 in 100
- About 1 in 4 ~ Even that would have been far too hopeful.
- About half ~ That’s what the tappers thought.
- About 3 in 4 ~ It can feel that easy, if you’re the one who hears the tune.
< Out of 120 songs, the listeners got 3.
> The tappers heard the music in their heads, and couldn’t hear how bare the tapping was. The same thing can happen when you explain what you know well.
@wrong wifi own
Dmitri tells a neighbor why the Wi-Fi is slow.
? Which sentence needs to be swapped for another?
- “Think of a road with too many cars.” ~ They know roads. It’s a good place to start.
- “The box by the door sends out the signal.” ~ They can see the box.
- “If you sit closer to it, it gets faster.” ~ They can try that right now.
= “Your channel’s congested on the lower band.”
> It may be exactly right, and it’s no use to the neighbor. Save it for someone who asks.
@wrong tea own
Rosa writes down how to make tea for someone who never has.
? Which step can’t be followed by a beginner?
- Boil a cup of water. ~ They can do that as it’s written.
- Pour it over the tea bag. ~ There’s nothing to guess here.
= Take the bag out when it’s ready.
- Let it cool until you can sip it. ~ They’ll know when that is.
> Ready when? Rosa knows the color by heart. A beginner needs “after about four minutes”.
@all landed own
You’ve just shown Kwame how to set up the tent.
? What tells you whether it went in?
= Kwame sets up the next one while you watch
= Kwame tells you the steps back in other words
= Kwame asks what to do if the ground’s too hard
- Kwame nods the whole way through ~ A nod can be manners.
- You went through it twice ~ That’s you talking. It doesn’t show what got through.
> A good question is a sign, too. You can’t ask about hard ground until you’ve pictured the pegs.
@all start own
Your aunt asks what some app does.
? Which are good places to start?
= Something it would do for your aunt
= Something it’s like, that your aunt uses already
- How it was built ~ That may be the part you love. It can come later.
- What changed in the last update ~ That’s news for people who know the old one.
> Start in their world, and walk over to yours.
@all recipe own
You’re writing a recipe for someone who’s never cooked.
? Which lines need a few more words?
= “Cook until done”
= “Fold in the egg whites”
- “Add one cup of water” ~ They can do that as it stands.
= “Season to taste”
- “Stir for two minutes” ~ It says what to do and for how long.
> “Done” and “fold” are words you pick up by standing next to someone who cooks.
@order game own
Someone wants to learn a board game you love.
? Put these in order.
+ Ask which games they’ve played before
+ Say how you win this one
+ Show them one turn
+ Play, and explain the odd rules when they come up
> People can follow a lot of rules once they know what they’re all for.
@order passwords own
You’re telling a grandparent about a password manager.
? Put this in the order that’s easiest to follow.
+ “You know how you’ve got thirty passwords?”
+ “This remembers them for you.”
+ “You learn one long one, and it fills in the rest.”
+ “Want to try it with one account?”
> It goes from what they know, to what it’s for, to how, to trying it.
@choose fork own
Elif bakes a lot, and asks what a “fork” is in coding.
? What would you say?
= “It’s like copying a recipe, so you can change it and leave the old one alone.”
- “It’s when you fork a project and then work on your own branch of it.” ~ That explains “fork” with “fork”, and adds “branch”.
- “It’s pretty hard to explain to someone who doesn’t write any code.” ~ That shuts the door on someone who was curious.
- “It’s a copy of a repository, with its full history, under your account.” ~ It’s true, and it brings three new questions.
> You don’t need the whole truth in one go. You need a first piece that holds.
@sure forget tappers
? The better you know something, the easier it is to forget which parts were hard.
= true
> That’s the curse of knowledge. A newcomer’s questions are the best cure, so write them down.
@sure simple own
? It’s fair to say “that’s the simple version” and leave the rest for later.
= true
> It’s honest, and it tells them there’s more if they want it.
@sure gotit own
? If someone says “yep, got it”, you can be sure they’ve got it.
= false
> They may think so too. You both find out when they try.`,
  }),
  skill({
    id: 'life.say.exact', title: 'Saying exactly what you mean', facts: 'own',
    idea: 'The strong word is the exact one. “Bad” could mean late, unfair, broken or boring, so it leaves people guessing. A curse does the same: it says that you feel something, and not what. “That was careless” tells them, and it’s harder to shrug off. When you feel a big word coming, ask what it really was. Late? Unfair? Scary? Then say that one.',
    hint: 'What was it, really? Pick the word that fits this, and wouldn’t fit ten other things.',
    example: `| Easy | “This app is trash.”
| Exact | “This app loses what you typed when you switch screens.”
> The first one can only be argued with. The second can be checked, and fixed tomorrow.
> It’s the stronger one, too. There’s nothing in it to wave away.`,
    items: `
@word least own
“The ref was late, the field was wet, and honestly the whole day was bad.”
? Which word tells you the least?
= bad
- late ~ You could check that with a clock.
- wet ~ You can picture that.
> “Late” and “wet” say what happened. “Bad” says there was a feeling, and stops.
@word cook own
Someone tells the cook: “The soup’s cold, salty and weird.”
? Which word gives the cook nothing to fix?
= weird
- cold ~ Heat it up. That one’s easy.
- salty ~ Now the cook knows to thin it, or to use less next time.
> Weird how? Sour? Lumpy? Any of those would help more.
@choose driver own
A driver looking at a phone nearly hits Marisol’s bike.
? Which word fits what the driver did?
= Reckless
- Unlucky ~ Luck is what happens to you. Looking at the phone was a choice.
- Annoying ~ A slow driver is annoying. This one was dangerous.
- Rude ~ Cutting in line is rude. This could have put someone in the hospital.
> It says they could see the risk and took it anyway. Marisol can say it to the driver, a parent or the police, and mean the same thing each time.
@wrong promise own
Four people have been let down by someone who fixes bikes.
? Which one says the least?
- “You said Friday, and it’s Tuesday.” ~ It names both days, and nobody can argue with that.
- “I walked to work all week because of it.” ~ That says what it cost.
- “I can’t plan if I don’t know when.” ~ That says what’s needed.
= “This is absolutely unbelievable.”
> It’s the loudest one and the emptiest. It would fit a lost bike, a parade or a magic trick.
@wrong review own
? Which line in a review of a phone case helps a buyer least?
= “Worst thing I’ve ever bought.”
- “The clip broke on day three.” ~ That’s something you can look out for.
- “It covers half the charging port.” ~ You’d want to know that before you paid.
- “It’s slippery when it’s wet.” ~ It’s short, and you can picture it.
> It’s the strongest feeling and the weakest review. What was wrong with it?
@wrong refund own
Yusuf’s new headphones have died, and Yusuf wants the money back.
? Which line does the least at the counter?
- “They stopped working after a week. Here’s the receipt.” ~ It’s the whole case in two sentences.
= “This place is a total joke.”
- “I’d like my money back, or a pair that works.” ~ They know what would settle it.
- “Who decides about refunds here?” ~ It gets Yusuf to the right person.
> It gives the clerk something to be hurt by, and nothing to do.
@all froze own
A game freezes just before it saves. Someone lets out a word that says how loud the feeling is, and nothing else.
? Which would say what they mean?
= “There goes an hour of work.”
= “I’m furious. I was one minute from saving.”
- “This game is so, so, so bad.” ~ That’s louder, and no clearer.
- “Whatever.” ~ That says it doesn’t matter, and it does.
> Say how big it is and why, and people get it. They might even help.
@all disaster own
“The meeting was a disaster.”
? What could that mean?
= Nobody showed up
= Two people stopped speaking to each other
= The projector died, and so did the talk
- Everybody agreed, and they went home early ~ That’s about the one thing it rules out.
> They’re three problems with three different fixes, under one word.
@all stronger own
You’re angry at a friend.
? Which lines are hard to wave away?
= “You read my message out loud to the whole table.”
- “You’re the worst.” ~ The worst at what? They can laugh that off.
= “You left me in the rain for forty minutes.”
- “I just can’t with you.” ~ It’s a feeling with the reason missing.
> They can’t say it didn’t happen. That’s where a real talk can start.
@order anger own
? From the mildest to the strongest, put these in order.
+ Annoyed
+ Angry
+ Furious
> All three are fine to feel. Save the biggest word for the biggest feeling, and people will know.
@order rain own
? From the least sure to the most sure, put these in order.
+ “It might rain.”
+ “It’ll probably rain.”
+ “It’s going to rain, no question.”
+ “It’s raining on my shoes.”
> They sound alike, and each one is surer than the one before. People plan by that word.
@order big-word own
You feel a big word coming.
? Put these in order.
+ Notice it before it’s out
+ Ask yourself what really happened
+ Say that, in one sentence
+ Say what you’d like to happen next
> You keep the anger. You just aim it.
@sure curse own
? A curse on its own tells people that you feel something, and leaves out what.
= true
> So they have to guess, and they may guess wrong. The “what” is the useful half.
@sure long own
? A longer word is a more exact one.
= false
> “Residence” is no more exact than “home”. Exact means that it fits, not that it’s long.
@sure both own
? You can be exact and angry at the same time.
= true
> “I’m angry, because you promised.” That’s both, in five words.`,
  }),
] }
