// Listening and meeting people, then asking, and saying no. Everyone in here is
// made up, and nothing in it is about real danger: that isn’t a quiz.

import { skill, type Unit } from '../../plain/kit.ts'

export const MEETING: Unit = { title: 'Listening and meeting people', skills: [
  skill({
    id: 'life.say.listen', title: 'What they said, and what they meant', facts: 'listening own',
    idea: 'It’s easy to spend their turn getting your own answer ready. Try this: let them finish, then say back what you heard, in a few words. “So it isn’t the game. It’s that nobody told you.” If you’re right, they’ll go on. If you’re wrong, they’ll fix it, which is just as good. Listen for what’s missing too, and for what gets said twice.',
    hint: 'What’s it about for them? Say that back in one line, and see if they nod.',
    example: `| Priya | “They moved the game, and I found out from the poster.”
| Reply 1 | “I hate it when games get moved.”
| Reply 2 | “So nobody told you.”
> Reply 1 caught the topic. Reply 2 caught what bothers Priya.
> It’s four words long, and Priya will keep talking.`,
    items: `
@word twice own
“The party was fine. The music was fine. Everyone was fine. So, how was your weekend?”
? Which word tells you that something’s up?
= fine
- weekend ~ That’s them changing the subject. What did they keep saying before that?
- party ~ That’s what it was about. How did they say it went?
> When someone uses the same flat word three times, there’s often more. “Just fine?” is all you need to ask.
@wrong slides own
Soo-ah says: “I made all the slides again, and Ravi got thanked for them.”
? Which reply shows you heard it?
- “I can’t stand making slides.” ~ It’s about slides. Soo-ah’s wasn’t.
- “Ravi’s nice, though.” ~ Maybe so. It takes Ravi’s side of something Soo-ah hasn’t finished saying.
= “So you did the work and nobody noticed.”
- “Next time you need to just tell them no.” ~ That’s advice, and Soo-ah didn’t ask for any yet.
> It says the thing under the thing. Now Soo-ah knows you got it.
@wrong room own
Chidi says: “I can’t believe we’re changing rooms again.”
? Which reply jumps ahead?
- “Again? What happened?” ~ It asks for the rest.
- “That’s the third time this year, isn’t it?” ~ It shows you’ve been keeping up.
- “You sound worn out by it.” ~ It’s a guess at how it feels, and Chidi can fix it if it’s off.
= “Just get your brother to carry it all.”
> It may even be a good idea. But Chidi was still telling you about it.
@wrong airport own
Nadia says: “They canceled my flight, and I slept at the airport.”
? Which reply takes the story away from Nadia?
= “That’s nothing. For me it was two nights.”
- “The whole night? On the floor?” ~ It wants to know more.
- “Oh no. Did you get home OK?” ~ It goes to how it turned out for Nadia.
- “What do you even do there at 3 a.m.?” ~ It’s curious, and it keeps Nadia talking.
> Yours can come later. It’ll go down better once Nadia’s has been heard.
@all phone own
You ask Luca which film to see. “Whatever you want,” says Luca, eyes on the phone.
? What could be going on?
= Luca really doesn’t mind
= Luca minds, and doesn’t feel like saying so
= Luca’s reading something and only half heard
- Luca has said yes to the horror film ~ Nobody named a film. You’d be filling that in yourself.
> Three words, three meanings. When it matters, ask: “Any you’d hate to see?”
@all signs own
? What shows someone that you’re listening?
= Asking about something they said a minute ago
= Waiting a second after they stop
- Saying “uh-huh” while you type ~ They can see your thumbs.
- Finishing their sentences for them ~ Even when you guess right, it says “hurry up”.
> Both of them take a little time. That’s what people notice.
@all tryout own
Emeka says: “I’m not even going to try out. What’s the point?”
? Which replies check what Emeka means?
= “Does it feel like they’ve already picked?”
= “You think you wouldn’t make it?”
- “You’ll be sorry if you don’t.” ~ That’s pushing, before you know what it’s about.
- “OK, it’s your choice.” ~ It is, and that ends the talk right there.
> They’re guesses, with a question mark on them. Emeka can say “no, it’s more that…”
@predict helper listening
In a study, people chatted with a stranger who’d been trained in one way of answering.
? Who made people feel most understood?
= The ones who said back what they’d heard, in their own words
- The ones who gave advice about whatever they’d been told ~ People liked them about as well, and felt less understood.
- The ones who said “OK” and “I see” and let the other one talk ~ They kept out of the way, and that wasn’t enough.
< It was the ones who said it back.
> Feeling understood isn’t the same as getting a fix. Often it’s what people wanted first.
@order tells own
A friend starts to tell you something that matters to them.
? Put these in order.
+ Put your phone away
+ Let them get to the end
+ Say back what you heard, in a line
+ Ask if that’s about right
> The last step is the one that catches mistakes. It’s fine if there was one.
@choose cook own
Tessa, who loves to cook, says: “Oh, I don’t really cook these days.”
? What’s a good thing to say?
= “How come? You used to love it.”
- “Same here. I just have toast.” ~ Now you’re talking about you, and Tessa’s line went by.
- “You need to get back into it.” ~ You don’t know yet why it stopped.
- “I’ve got a great soup recipe.” ~ Tessa has recipes. Something else is missing.
> Something changed, and Tessa mentioned it. That’s often a small open door.
@sure wrong-back own
? If you say back what you heard and get it wrong, you’ve made things worse.
= false
> “No, it’s not that, it’s…” is where you find out what it is. They can tell that you’re trying.
@sure silence own
? When someone stops talking, they may not be done.
= true
> Count to two before you start. The real thing often comes after the pause.`,
  }),
  skill({
    id: 'life.say.next-question', title: 'The next question', facts: 'followup own',
    idea: 'A good question is often sitting in what they just said. “I’ve been at my aunt’s in Lagos.” You could say “nice”. Or you could ask what they do first when they get there. That’s a follow-up question, and it shows you were listening. Ask things that need more than a yes. One at a time. And put in something of your own now and then, so it stays a chat.',
    hint: 'Pick one word they just said, and ask about that.',
    example: `| Kwame | “I started fixing old radios.”
| New topic | “Cool. Do you play any sports?”
| Follow-up | “Where do you even find them?”
> The first one drops the radios. Kwame may think you didn’t care.
> The second picks them up, and Kwame has a story about a basement.`,
    items: `
@predict nine followup
Strangers chatted online for 15 minutes. Some had been told to ask nine questions or more, and some to ask four or fewer.
? Which ones did their partners like more?
= The ones who asked more
- The ones who asked fewer ~ You might think nine questions gets annoying. In these chats it didn’t.
- It made no difference ~ It did, and follow-up questions seemed to do the most.
< The people who asked more were liked more.
> They came across as more interested. A question about what someone just said is hard to fake.
@wrong painting own
Kofi says: “I sold my first painting on Saturday.”
? Which reply isn’t a follow-up?
- “Who bought it?” ~ It’s right on what Kofi said.
- “What’s it a painting of?” ~ It asks for the picture.
= “Do you have any brothers or sisters?”
- “How did you decide what to ask for it?” ~ It’s a good one, and Kofi had to think about it.
> It’s a fair question for another day. Here it says “next, please”.
@wrong short own
? Which question will get you the shortest answer?
= “Did you have a good summer?”
- “What did you end up doing this summer?” ~ They have to say a thing they did.
- “What was the best day of it?” ~ They have to pick a day and tell you.
- “How was it, working with your uncle?” ~ They could go anywhere with that.
> “Yeah, you?” And now it’s your turn again.
@wrong quiz own
You’re getting to know Aiko.
? Which line turns the chat into a quiz?
- “I’ve never been there. What’s it like?” ~ It gives a little and asks a little.
- “Wait, you built that? How?” ~ That’s what being curious sounds like.
= “Where were you born, what do your parents do, and how are your grades?”
- “Same here, I gave up on coffee last year. When did you stop?” ~ It has a bit of you in it, too.
> It’s three at once, and none of them comes from anything Aiko said.
@all open own
? Which can’t be answered with just “yes” or “no”?
= “How did you learn to do that?”
= “What was the hardest part?”
- “Was it hard?” ~ “Yep.”
- “Did you like it?” ~ “Sure.”
= “What happened after that?”
> Questions that start with “how” or “what” nearly do the work for you.
@all chess own
“My grandmother taught me chess on the night train, and now I can’t stop.”
? Which questions come from what was said?
= “Have you ever beaten your grandmother?”
= “Where was the train going?”
= “Who do you play with now?”
- “What’s your favorite subject?” ~ It could be asked of anybody, at any time.
> One sentence, and there are at least three ways in. Pick the one you really wonder about.
@all enough own
? When is it time to stop asking?
= They’ve given you one-word answers three times
= They changed the subject when you asked about it
- They stopped to think about it ~ That’s often a sign of a good question.
- You’ve asked two questions already ~ There’s no limit, if they’re enjoying it.
> You can say something about yourself, or let it be quiet. Not everyone feels like talking, and it may have nothing to do with you.
@order oaxaca own
? Put this chat in order.
+ “I just got back from Oaxaca.”
+ “Oh, nice. What took you there?”
+ “My cousin opened a bakery.”
+ “A bakery! What did you eat first?”
> Each question grabs a word from the line before it.
@order closer own
? From one you could ask anybody to one for a close friend, put these in order.
+ “Have you been here before?”
+ “What do you do when you’re not at school?”
+ “What are you most proud of this year?”
> Start easy, and go a step closer only when they do.
@choose plumber own
A plumber is fixing the sink, and you’re curious about the job.
? Which question will get you a good story?
= “What’s the strangest thing you’ve pulled out of a pipe?”
- “Do you like your job?” ~ “It’s all right.” And that’s that.
- “How much money do you make a week, if you don’t mind me asking?” ~ They may well mind.
- “Is it hard to be a plumber?” ~ “Sometimes.” It can be answered in one word.
> It’s one they’ll enjoy answering. People know things you’d never guess.
@sure limit followup
? The more questions you ask, the better a chat gets. There’s no such thing as too many.
= false
> Rude ones, or the same one over and over, put people off. And a chat needs something from you as well.
@sure clever own
? To be good company, you have to have something clever to say.
= false
> A real question does it. They’ll remember a good talk, even if they did most of the talking.`,
  }),
  skill({
    id: 'life.say.small-talk', title: 'Small talk, and joining in', facts: 'gap own',
    idea: 'Small talk isn’t really about the weather. It’s how two people find out if they’d like to talk. Start with something you can both see: the line, the music, a dog. To join a group, stand near, listen for a minute, and come in on what they’re already talking about. Save your own news for later. And when you go, say so: “I’m going to find Hana. This was fun.”',
    hint: 'Use what’s in front of both of you, or what they’re already talking about.',
    example: `| In line | “Do you know if it’s worth the wait?”
| Joining in | “Wait, is that the film with the train?”
| Leaving | “I’m going to grab some water. Good talking to you!”
> Not one of them is clever. They don’t need to be.
> Each one gives the other person an easy next move.`,
    items: `
@predict after-chat gap
Strangers talked for five minutes. Then each one said how much they liked the other, and guessed how much the other liked them.
? How good were the guesses?
= Too low
- About right ~ They’d just been talking for five minutes, and still got it wrong.
- Too high ~ People do overrate themselves at plenty of things. Not here.
< People were liked more than they thought.
> It held for longer talks too, and for roommates over months. So if you walk off thinking “that was awkward”, you may be the only one who does.
@wrong line own
You’re in line for a concert.
? Which opener gives the other person the least to work with?
- “Have you seen them live before?” ~ They can say yes, no, or tell you about it.
- “Do you know if there’s a second band?” ~ It’s useful, and it’s about tonight.
= “So. This is a line.”
- “I love that jacket. Where’s it from?” ~ It’s kind, and it’s easy to answer.
> It’s true, and there’s nothing to say but “yes”.
@wrong film own
Three people are talking about a film.
? Which way in would stop the talk?
= “Anyway, guess what happened to me today.”
- “Is that the one with the train?” ~ You’re in, and on the subject.
- “I haven’t seen it. Is it any good?” ~ They’d love to tell you.
- “I liked the start more than the end.” ~ That gives them something to agree or argue with.
> It may be a great story. Get on their train first, and change it at the next stop.
@wrong leaving own
You’d like to end a chat at a party.
? Which way of leaving stings a bit?
- “I’m going to say hi to Elif. This was fun!” ~ They know where you’re going and that you liked it.
- “I’ve got to catch my bus. See you Thursday?” ~ It has a reason and a next time.
- “I’m going to get some food. Do you want any?” ~ They can even come along.
= “Well, I’d better find someone to talk to.”
> They thought that they were someone to talk to.
@all gym own
You’re at a robotics meet in another school’s gym. 
? Which openers use something you can both see?
= “How does the arm on yours do that?”
= “Is it always this loud in here?”
- “What do you want to be when you grow up?” ~ That’s a big one to get from a stranger.
= “Do you know where they got the pizza?”
- “Do you get good grades?” ~ It feels like being graded.
> You already have this room in common. That’s enough to start with.
@all space own
? Which are signs that a group has room for you?
= Somebody looks over and smiles
= They shift a bit to make a gap
- They lower their voices as you come near ~ That sounds private. Try again in a while.
- They’re in close, with their heads together ~ They’re in the middle of something.
> If there’s no gap now, there may be one in ten minutes. Often it’s got nothing to do with you.
@all name own
You’re talking to someone whose name you’ve forgotten.
? What are good things to do?
= “I’m sorry, tell me your name again?”
= “I remember the goat story. What was your name?”
- Say a name that might be right ~ If it’s wrong, you’ve got two things to say sorry for.
- Keep away from them for the rest of the night ~ They’ll notice that more than a forgotten name.
> Everyone’s done it. It takes three seconds, and then it’s over.
@order join own
You’d like to join a group you half know.
? Put these in order.
+ Stand near them, and listen
+ Work out what they’re talking about
+ Say something about that
+ Say your name, once there’s a gap
> If you begin with your name, everything stops. If you begin with their subject, it goes on with you in it.
@order leave own
It’s time to go, and you’ve been having a good chat.
? Put these in order.
+ Wait for a gap
+ Say you liked talking, and where you’re off to
+ Go
> The last one’s the hard one. Saying bye and then staying ten more minutes is a skill of its own.
@choose green own
Someone’s standing alone by the food, and you’d like to say hi.
? Which would you say?
= “Is the green one spicy?”
- “Why are you standing here alone?” ~ Now they have to explain themselves.
- “You look really bored.” ~ They might be, and it isn’t a fun thing to hear.
- “You’re so quiet!” ~ They know, and it gives them nothing to answer.
> It’s easy to answer, and it’s about the food, not about them. The rest can grow from there.
@sure silence own
? A short silence means that the talk is over.
= false
> It’s just a gap. Look around, take a sip, and one of you will think of something.
@sure weather own
? It’s fine to start with something as dull as the weather.
= true
> The first line just opens the door. Nobody remembers what the door looked like.`,
  }),
] }

export const ASKING: Unit = { title: 'Asking, and saying no', skills: [
  skill({
    id: 'life.say.ask-help', title: 'Asking for help', facts: 'help own',
    idea: 'People say yes more often than you’d think, and they help better when you make it easy. Say what you’re making, where you’re stuck, what you’ve tried, and the one thing you need. “Can you help with my app?” is hard to answer. “Could you look at this one screen for ten minutes?” is easy. Ask one person by name. And tell them later how it went.',
    hint: 'One person, one thing, and how long it’ll take.',
    example: `| Vague | “Can anyone help me with my shelf?”
| Clear | “Tomás, could you hold the shelf while I screw it in? Five minutes.”
> With the first, everyone waits for someone else.
> With the second, Tomás knows what it is, how long it takes, and who’s being asked.`,
    items: `
@predict strangers help
Students had to get strangers on campus to do them a favor, like filling in a form. First they guessed how many people they’d have to ask.
? How were the guesses?
= Too high: it took fewer people
- Too low: it took more people ~ That’s what it feels like it would be. Strangers were nicer than that.
- About right ~ They were off by a lot.
< They thought they’d have to ask a lot more people than they did: for some favors, about twice as many.
> It’s hard to say no to someone who asks you nicely, to your face. People who ask tend to forget that.
@wrong vague own
? Which of these is the hardest to say yes to?
- “Could you read my first page by Thursday?” ~ It’s one page and one day.
- “Would you show me how you hold the brush?” ~ They can do that right now.
= “Could you help me with, like, everything?”
- “Have you got ten minutes to test this with me?” ~ They know what they’re in for.
> There’s no edge on it. They can’t tell if it’s ten minutes or their whole weekend.
@wrong mentor own
Zainab’s code won’t run, and Zainab writes to a mentor.
? Which line can go?
- “It stops at line 12, with this error.” ~ That’s where the mentor will look first.
- “I’ve checked the spelling and started it again.” ~ That saves the mentor from asking.
- “Could you look at that line with me?” ~ That’s the ask.
= “I’m so dumb, this is probably obvious.”
> It isn’t true, and it doesn’t help find the bug. Everybody’s been stuck on something obvious.
@word somebody own
“Could somebody look at this today, please?”
? You send that to nine people, and none of them answers. Which word let each of them wait for the others?
= somebody
- today ~ That’s a good word to have in there. It says when.
- please ~ That one never hurt.
> Ask one person by name, in a message of their own. If they can’t, ask the next.
@all include own
? What helps the person who’s helping you?
= What you’re trying to make
= What you’ve tried so far
= When you need it by
- How bad you’ve always been at this ~ One hard problem doesn’t mean that, and it says nothing about what’s stuck.
- Everything else that’s gone wrong this week ~ Keep it to the thing they can help with.
> It all fits in four lines. Then they can start helping and not asking.
@all easy-no own
? What makes it easy for someone to say no?
= “No problem if you can’t.”
= Asking them a week ahead
- “You’re my last hope!” ~ Now a no would feel cruel.
- Asking them in front of all their friends ~ With everyone looking, they’re stuck.
> It sounds backward. But a yes from someone who could have said no is worth having.
@all after own
Linh spent an hour helping you fix a bike.
? What’s worth doing afterward?
= Telling Linh how it rides now
= Thanking Linh, and saying which part helped
- Asking for another hour that evening ~ An hour’s a lot. Give it some time.
- Waiting for Linh to ask how it went ~ Linh may wonder about it and never ask.
> People who hear how it turned out are glad they helped. It costs you one message.
@order shelf own
You’ve been building a shelf, and it leans.
? Put your message in order: what it is, what you’ve tried, what you need, and the way out.
+ “I’m building a shelf, and it keeps leaning.”
+ “I’ve measured the legs twice, and they match.”
+ “Could you come and look for five minutes after school?”
+ “If you can’t, who would you ask?”
> The last line’s a good one to keep. Even a no can send you to the right person.
@order stuck own
You’re stuck on something hard.
? Put these in order.
+ Try it yourself for a while
+ Write down where it goes wrong
+ Ask one person who’d know
+ Tell them later how it turned out
> Sometimes writing it down fixes it, and you never have to ask.
@choose ladder own
You need someone to hold a ladder at four. There are six friends you could text.
? Which text works best?
= “Tomás, could you hold the ladder at four?”
- “Could you help me out with a thing?” ~ A thing? They can’t tell what they’d be saying yes to.
- “I guess I’ll have to do it on my own.” ~ That’s a hint. They have to guess that you’re asking.
- “Are you around later on today, at all?” ~ Around for what? They’ll want to know first.
> A name, a job and a time. If Tomás can’t, pick another name.
@sure hint help
? With people who don’t know you well, a hint works as well as asking straight out.
= false
> Askers in the study thought so. The people being asked said they’d be likelier to help if someone asked them directly. At home, people may read your hints just fine.
@sure notes own
? If you’ve written down where you’re stuck, you’ve done a good part of the asking.
= true
> They can see the problem at once. Half an hour of “so what happened?” is already over.`,
  }),
  skill({
    id: 'life.say.more-time', title: 'More time, or another look', facts: 'extension grade own',
    idea: 'These two go the same way: early, short, and with a plan. For more time, ask before it’s due, name a day you can really make, and show what’s done. For a grade, wait a day, read the comments, and then ask about one thing: “Could you show me where question 4 lost points?” You’re asking how it works. You’re not putting anyone on trial. It may be a no, and that’s an answer too.',
    hint: 'What exactly, by when, and what have you already done?',
    example: `| More time | “Could I have until Thursday for the essay? Two pages are done, and I was out sick Monday.”
| A grade | “Could we look at question 4? I don’t see where the points went.”
> Both ask for one thing, and say why in a few words.
> The first has a day in it. The second has a question number.`,
    items: `
@wrong whenever extension
Jun writes to ask for more time on a report.
? Which line needs to change?
- “Could I have more time for the history report?” ~ It’s clear, and the ask comes first.
- “I was out sick on Monday and Tuesday.” ~ That’s enough of a reason.
= “I’ll get it to you when I can.”
- “I’ve attached the two pages I have.” ~ That shows it’s under way.
> When’s that? Give a day: “I’ll have it to you on Thursday.” Then there’s something to say yes to.
@wrong why-c grade
? Which line opens the door to a good talk about a grade?
- “Why did you give me a C?” ~ It sounds like something was done to you.
- “I need an A in this class.” ~ That’s about what you want, not about the paper.
- “Everyone says you grade too hard.” ~ Now it’s a fight, with a crowd.
= “Could we look at question 4 together?”
> It’s about one place on the page. The two of you can stand on the same side and look at it.
@wrong moment grade
? Which is the worst moment to ask about a grade?
- A day later, after you’ve read the comments ~ You know what you’re asking by then.
= While the teacher’s handing back thirty papers
- In an email that asks for five minutes ~ The teacher can pick a good time.
- At the start of the teacher’s free period ~ There’s time to look, and nobody’s listening in.
> Nobody can think about question 4 with a line of people waiting. Ask when there’s a chair to sit in.
@word by-when own
“I’ll hand it in soon, after the tournament, by Friday, I hope.”
? Which word can the teacher plan on?
= Friday
& by Friday
- soon ~ That’s tomorrow to one person and next month to another.
- hope ~ That one takes a bit back.
> “I’ll hand it in by Friday.” It’s shorter, and it says more.
@all before grade
You think a grade’s too low.
? What’s worth doing before you ask?
= Reading the comments
= Checking that the points add up
= Letting a day go by
- Collecting other people’s grades ~ Those tell you about their papers. Yours is the one you’ll talk about.
> Quite often the comments answer it. If they don’t, now you know what to ask.
@all belongs extension
? What belongs in a message asking for more time?
= Which assignment it is
= The day you’ll have it done
= A line about why
- A full account of your week ~ One line does it. They can ask if they need more.
- A promise that it’ll be perfect ~ They need to know when, not how good.
> A request, a date and a reason. It’s still a request, so it can get a no.
@all another-look own
? When does a grade really need another look?
= The points add up to 88, and the top says 78
= One of your pages has no marks on it at all
- You worked on it all weekend ~ That’s worth saying. It isn’t a mistake in the grade.
- Your friend got more for theirs ~ It may have been a different paper in ways you can’t see.
> Those are things anyone can check. Start there, and it’s a two-minute talk.
@order extension-note extension
? Put this message in order: hello, the ask, the reason, what happens next.
+ “Hi Ms. Adeyemi, it’s Jun from sixth period.”
+ “Could I have until Thursday for the history report?”
+ “I was out sick for two days.”
+ “I’ll send what I have tonight, so you can see where it is.”
> The ask is in the second line. A busy teacher could answer from there.
@order grade-steps grade
You’ve got a grade that surprised you.
? Put these in order.
+ Let a day go by
+ Read the comments next to your answers
+ Write down the one thing that still isn’t clear
+ Ask for five minutes to go over it
> By the third step, you may find that there’s nothing left to ask. That’s a good outcome too.
@choose told-no own
You ask for two more days. The teacher says, “I’m sorry, I can’t move this one.”
? What’s the best reply?
= “OK, thanks. I’ll turn in what I have.”
- “But you gave Noor two more days.” ~ You don’t know why. And now it’s about Noor.
- “Then I won’t bother doing it.” ~ Half a report is worth more than none.
- “Can I ask you again tomorrow?” ~ They’ve told you. A day won’t change it.
> You’ve still got what’s done, and it was worth asking. It’s one no, about one paper.
@sure early extension
? It’s better to ask for more time before something’s due than after.
= true
> There’s more they can do for you before. If the day’s gone by, asking late still beats not asking.
@sure up own
? If you ask for a second look at a grade, it can only go up.
= false
> A second look can turn up a mistake either way. So ask when there’s something that you really think is off.`,
  }),
  skill({
    id: 'life.say.no', title: 'Saying no', facts: 'own',
    idea: 'A good no is short, kind and clear. “Thanks for asking. I can’t this time.” You don’t owe anyone a list of reasons, and a long one gives them something to argue with. “Maybe” feels softer, but it leaves them waiting. If there’s something else you’d be glad to do, offer that. If they push, say the same thing again, just as calmly.',
    hint: 'Could they plan around your answer? If not, it isn’t a no yet.',
    example: `| Fuzzy | “Umm, I’ll see. I’ve got kind of a lot going on, but maybe?”
| Clear | “Thanks for asking. I can’t this weekend.”
> After the first one, they’ll ask again on Friday, and you’ll have to do it all over.
> After the second they can go and ask someone else.`,
    items: `
@wrong bike own
Paulo wants to borrow your bike for a week. You don’t want to lend it.
? Which answer makes trouble for later?
- “No, sorry. I need it.” ~ It’s short, and Paulo knows.
- “I don’t lend it out. I could give you a ride on Tuesday.” ~ It’s a no, with something real beside it.
- “Not this time.” ~ It’s three words, and it’s enough.
= “Umm, let me see how the week goes.”
> Paulo will be back, with a helmet on.
@wrong camping own
Hana doesn’t want to go camping.
? Which no is asking for an argument?
= “I’d come, but I haven’t got a sleeping bag.”
- “Thanks, but camping isn’t for me.” ~ There’s nothing in it to fix.
- “I’ll pass this time. Send me pictures!” ~ It’s friendly, and it’s done.
- “I can’t make it. Have fun!” ~ It doesn’t give a reason, and it doesn’t need one.
> Somebody has a spare sleeping bag. Then Hana has to find another reason, or go camping.
@wrong push own
Someone’s asking you for the third time to join their team. You’ve said no twice.
? Which answer starts it all over again?
- “Still no, sorry.” ~ It’s the same answer. That’s its strength.
- “I know you’re short of people. It won’t be me, though.” ~ It’s kind, and it hasn’t moved.
= “OK, well, which days was it again?”
- “I’ve thought about it, and it’s a no.” ~ That one’s hard to misread.
> That sounds like a yes being born. You don’t need a new answer because they asked a new time.
@word door own
“I’d love to come, but I probably can’t make it.”
? You already know that you’re not going. Which word leaves them hoping?
= probably
- love ~ That’s just kind. It doesn’t say you’re coming.
- can’t ~ That’s the clear part.
> Leave it out, and it’s still friendly: “I’d love to, but I can’t make it.”
@all clear own
? Which of these are a clear no?
= “I can’t, but thanks for thinking of me.”
- “I’ll try.” ~ They’ll save you a seat.
= “That’s not for me.”
- “We’ll see.” ~ What’ll they see, and when?
= “I’ve got too much on, so I’ll pass.”
> You could plan around any of the three. You can’t plan around “we’ll see”.
@all offer own
You’re asked to work on Saturday, and you can’t.
? Which answer offers something real?
= “Not Saturday. I could do Sunday morning.”
- “No, but maybe I could some other time.” ~ It sounds nice, and nobody can use it.
- “No, but I feel terrible, so ask me for anything.” ~ There’s nothing to feel terrible about, and “anything” is a lot to promise.
- “I can’t. Sorry, sorry, sorry.” ~ You did nothing wrong. And there’s no offer in it.
> You don’t have to offer anything. If you do, make it something you’d be fine with.
@all short own
? When is a quick “no, thanks” all you need?
= A cashier asks if you want a bag
= A store asks for your email address
- You promised to help today, and now you can’t ~ They were counting on you. Say why, and what you can do.
= Someone offers you a flyer on the street
> For most things in a day, a short one is fine. The more someone was counting on you, the more you say.
@order club own
You’re asked to run the bake sale.
? Put your answer in order: thanks, the no, and something else.
+ “Thanks for thinking of me.”
+ “I can’t run it this spring.”
+ “I could bake two trays of rolls, though.”
> The no comes early, and it’s one plain sentence. The rest is there so it lands softly.
@order clearer own
? From the haziest to the clearest, put these in order.
+ “Let me think about it.”
+ “I probably won’t be able to.”
+ “I can’t.”
> If you do need to think, say until when: “I’ll tell you by Thursday.” Then it isn’t hazy.
@choose copy own
A friend wants to copy your homework, and you don’t want that.
? What would you say?
= “No, but I’ll go through number 3 with you.”
- “I haven’t done it yet either, sorry about that.” ~ If you have, that’s one more story to keep straight.
- “Ask Bilal. Bilal always does it.” ~ That moves the problem to Bilal.
- “Fine, but don’t tell anyone.” ~ That’s a yes with a worry attached.
> It’s a real no, and a real offer. They may even take you up on it.
@sure reason own
? Every time you turn down an invitation, you owe a reason.
= false
> You can give one if it helps. “I can’t” is a whole sentence. If you’d promised, that’s different: say why.
@sure kinder own
? A quick, clear no can be kinder than a slow maybe.
= true
> They can go and ask someone else while there’s still time.`,
  }),
] }
