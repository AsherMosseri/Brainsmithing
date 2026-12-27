// When it’s tense: disagreeing, criticism, apologizing, and someone upset. Then
// day to day: tone in a text, one message for three readers, small kindness, and
// what a mistake can teach. Everyone is made up but NASA. Nothing here is about
// real danger, and where a thing is too big for a friend, the lesson says so.

import { skill, type Unit } from '../../plain/kit.ts'

export const TENSE: Unit = { title: 'When it’s tense', skills: [
  skill({
    id: 'life.say.disagree', title: 'Disagreeing without a fight', facts: 'ilanguage own',
    idea: 'Start by saying their side so well that they nod, or say what they’re right about. Then say yours as yours: “I see it another way”, and why. Go for the plan, the number, the idea, and leave the person out of it. If you’re stuck, look for something small you could both try. And you can stop without agreeing. “Let’s do it your way till Friday” counts too.',
    hint: 'Is the sentence about the plan, or about the person?',
    example: `| Tessa | “Practice at 6 a.m. The gym’s empty then.”
| A fight | “Nobody wants that, Tessa.”
| No fight | “The empty gym would be great. Half of us come by bus, though, and the first one’s at 6:20.”
> The second reply takes what’s good in the plan, and then shows where it breaks.
> Now it’s the two of them against the bus schedule.`,
    items: `
@predict opener ilanguage
People read different ways to open a talk about a disagreement, and rated how defensive each one would make someone.
? Which kind did best?
= “I see why you feel that way. I feel it’s unfair.”
- “You’re being unfair about this, you know.” ~ It starts with “you” and a charge, so the other person starts with a defense.
- “I feel that this is just really unfair.” ~ It’s better than “you”. What’s missing is any sign that you’ve seen their side.
< The ones that began with “I” and had both sides in them did best.
> They were reading, not arguing, so real life may be messier. Still, it’s a good one to have ready.
@wrong plan own
A team is choosing a color for its robot.
? Which line is about a person, and not the robot?
- “Blue won’t show up under those lights.” ~ It’s a reason, and they could test it.
- “What if we paint one side of each?” ~ That’s a way to find out.
= “You always have to get your way.”
- “I still like red better, because it’s easy to spot.” ~ It’s an opinion with its reason beside it.
> Now they’re arguing about last month. The robot’s still gray.
@wrong six-am own
Bilal wants to spend all the club’s money on one big trip. You don’t agree.
? Which reply will make Bilal dig in?
= “That’s a silly idea, and you know it.”
- “It’d be a great day. What about the people who can’t come?” ~ It likes the good part and asks about the weak one.
- “How much would be left for the rest of the year?” ~ The numbers can do the arguing.
- “I’d split it: a small trip, and new tools.” ~ It gives Bilal something to answer.
> People who are told that they’re silly don’t often say “good point”.
@word absolute own
“I like the plan, but you never ask us before you change it.”
? Which word is the easiest to prove wrong?
= never
- like ~ That’s the good part. Nobody will argue with it.
- change ~ They did change it. That one’s safe.
> One time that they did ask, and the whole line falls over. “You changed it on Monday without asking us” stays up.
@all level own
? Which of these disagree, and keep things calm?
= “I’m not sure that works when it rains.”
= “Can I push back on one part?”
- “No offense, but that makes no sense.” ~ “No offense” is a warning that some is coming.
- “Fine. Whatever you say.” ~ That isn’t disagreeing. It’s walking out while sitting down.
> Each one points at a part. The rest of the plan is still on the table, and so is the other person.
@all break own
? What tells you it’s time for a break?
= You’ve both said the same thing three times
= It’s moved from the plan to who forgot what last year
= You’ve stopped listening, and you’re only waiting to talk
- One of you said “good point” ~ That’s it working.
> “Can we pick this up after lunch?” isn’t giving in. It’s how you get back to the plan.
@order talk own
You and a friend want different things.
? Put these in order.
+ Let them say all of it
+ Say back what they want, and why
+ Say where you see it differently
+ Suggest one thing you could both try
> If you skip the second step, they’ll keep explaining it to you.
@order early own
? Put this reply in order: their side, your worry, a way forward.
+ “You want to start early, so we’re done by lunch.”
+ “I’m worried that half of us will still be asleep.”
+ “What if we start at nine and skip the long break?”
> The last line keeps what they cared about, which was lunch.
@choose date own
In class, a teacher gives a year that you think is wrong.
? What would you say?
= “I’d read 1912 somewhere. Can we check?”
- “That’s wrong. It was 1912, not 1921.” ~ You may be right, and now it’s a contest in front of the class.
- “Are you sure that you looked that up?” ~ It’s about the teacher’s homework, not about the year.
- Nothing now, and then a joke about it at lunch ~ The teacher never hears it, and nobody finds out who’s right.
> It says where you got it, and leaves room for you to be the one who’s off. After class is fine too.
@sure end own
? A disagreement isn’t finished until one of you changes your mind.
= false
> You can try one way for a week, or do half of each, or just know where you both stand.
@sure weaken own
? If you say what the other person’s right about, you weaken your own side.
= false
> It shows that you’ve looked at all of it. What you say next sounds fairer for it.
@sure like own
? You can like someone a lot and still think their plan is bad.
= true
> And you can say both. “I’m glad you’re running this. I’d change the date.”`,
  }),
  skill({
    id: 'life.say.criticism', title: 'Giving criticism, and taking it', facts: 'feedback own',
    idea: 'Talk about the work, not the person, and make it something they can use. “The middle drags. What if you cut the second story?” beats “It’s kind of boring.” Pick one or two things, not ten, and say what works, so they keep it. When it’s your turn, say thanks, ask one question, and decide later. You don’t have to agree with it to get something out of it.',
    hint: 'Could they do something with it tomorrow morning?',
    example: `| No use | “It’s kind of boring.”
| Useful | “The start’s great. I drifted off in the second story. Could it be shorter?”
> The first is a verdict. There’s nothing in it to work on.
> The second says what to keep, where it slipped, and one thing to try.`,
    items: `
@predict worse feedback
Researchers put together about 600 results on what happens when people are told how they’re doing. On the whole, it helped.
? How often did it make people do worse?
= More than a third of the time
- Hardly ever ~ It can’t hurt, right? It did, and often.
- About one time out of every ten ~ It was a lot more than that.
< It was more than one in three.
> It seemed to work less well when it turned people’s minds to themselves and away from the job. “The date’s hard to read” is about the job.
@wrong poster own
Emeka asks four friends about a poster.
? Which answer can’t Emeka use?
- “I can’t read the date from the back.” ~ Make it bigger. That’s five minutes’ work.
- “The map pulled me right in.” ~ So the map stays.
- “Two of the photos show the same thing.” ~ One can go.
= “Something about it feels off to me.”
> It may even be right. “What were you looking at when you felt that?” could turn it into something to use.
@wrong passes own
Leilani asks how to get better at passing.
? Which answer is about Leilani, and not the passes?
- “The last three went behind people.” ~ It’s what happened, and it can be fixed.
= “You’re a selfish player.”
- “Try looking up before you kick.” ~ That’s something to do at the next practice.
- “The long one in the first half was great.” ~ Now Leilani knows what a good one feels like.
> How would you practice that on Tuesday? If there’s no way to, it’s a label.
@wrong song own
Someone tells you that your song’s too long.
? Which answer shuts the door?
= “You just don’t get what I was going for.”
- “Where did you start to drift?” ~ That gets you the exact spot.
- “Thanks. I’ll listen to it again tonight.” ~ You’ve agreed to nothing, and they’d tell you things again.
- “Huh. Which part would you cut?” ~ Now they have to think harder, and you get an idea out of it.
> They may not get it, and that’s news too. But they may not tell you next time.
@all speech own
Ingrid gave a speech, and asks what you thought of it.
? Which answers could Ingrid do something with?
= “The story about the boat was the best part.”
= “I got lost after the second number.”
- “It was good!” ~ It’s nice to hear, and there’s nothing to do with it.
- “You could try being funnier.” ~ Where? How? There’s nothing to start on.
> One says what to keep, and the other says where to look. Neither took more than ten words.
@all first own
? What’s good to know before you tell someone what’s wrong with their work?
= Whether they want to hear it now
= What they were trying to do
= Whether there’s still time to change it
- Whether you’d have done it better ~ It isn’t about you.
> If it’s being printed as you speak, the most useful thing to say is what you liked.
@all when own
A teammate forgot their lines in the show.
? When’s a good time to talk about it?
= The next day, with just the two of you
- In the group chat, that night ~ Now it’s about looking bad in front of everyone.
- Right before they go on again ~ They’ll walk out thinking about the lines they forgot.
- In front of the director ~ It sounds like telling on them.
> The same words can help on a quiet walk and hurt in a crowd.
@order give own
A friend’s written a story. One part doesn’t work.
? Put these in order.
+ Ask if they’d like to hear what you think
+ Say what works
+ Say what doesn’t, and where
+ Suggest one way to fix it
> “Where” matters most. “Page 3, when the dog talks” is worth more than “some bits”.
@order take own
Someone’s telling you what’s wrong with your app.
? Put these in order.
+ Listen to the end
+ Ask about anything that wasn’t clear
+ Decide later what to use
> You don’t have to agree or argue on the spot. A “thanks, I’ll think about it” gives you till tomorrow.
@choose confusing own
Someone says your app is “confusing”.
? What’s the best thing to say?
= “Which screen were you on?”
- “It isn’t, once you get used to it.” ~ They didn’t, and new people won’t either.
- “I’m so bad at design.” ~ One confusing screen doesn’t mean that. And you still don’t know which screen.
- “OK. I’ll start over.” ~ It may be one button.
> It turns a feeling into a place. You can go and look at a place.
@sure obey own
? If someone criticizes your work, you have to change it.
= false
> You have to hear it. Then it’s your work, and you choose.
@sure praise own
? Telling someone exactly what worked is just as much a part of it as telling them what didn’t.
= true
> Otherwise they may fix the best part by accident.`,
  }),
  skill({
    id: 'life.say.sorry', title: 'Apologizing', facts: 'apology own',
    idea: 'Name it, own it, repair it. “I told Hana what you said. That was wrong of me. I’ve asked Hana not to pass it on.” Leave out “if” and “but”: “sorry if you were hurt” hands it back to them. You can explain, as long as it isn’t an excuse. Then give them time. You’re not asking to be let off. You’re putting right what you can.',
    hint: 'What did you do, whose fault was it, and what will you do about it?',
    example: `| Slips away | “I’m sorry you got upset.”
| Holds | “I read your message out loud. I had no right to. I’ve told them all to forget it, and I won’t do it again.”
> The first one’s sorry about their feelings, not about what you did.
> The second names it, owns it, and says what you’ve done since.`,
    items: `
@predict counted apology
Researchers had people read apologies with different parts in them, and rate them.
? Which part counted the most?
= Saying that it was your fault
- Asking to be forgiven ~ It counted least of the six parts they looked at.
- Saying how bad you feel ~ It helped some. It was in the middle.
- Explaining how it happened ~ It counted for something, though less than owning it.
< Owning it came first. Offering to fix it came second.
> They were reading, so a real voice may change things. But it’s a good order to remember: my fault, and here’s what I’ll do.
@word but own
“I’m sorry I yelled, but you were late.”
? Which word takes the apology back?
= but
- late ~ They may well have been. That’s a talk for another time.
- sorry ~ That’s the good part. Something comes along and undoes it.
> Everything before a “but” gets thinner. Stop after “yelled”.
@word if own
“I’m sorry if I hurt your feelings.”
? Which word makes it sound as if nothing may have happened?
= if
- sorry ~ That one’s doing its job.
- feelings ~ It’s a bit vague, but it isn’t the one that casts doubt.
> Swap one word: “I’m sorry that I hurt your feelings.” Better still, say how you did it.
@wrong juice own
You knocked your juice over Elif’s drawing. You say four things.
? Which one takes it back?
- “I knocked the cup over. That’s on me.” ~ It names it and owns it.
- “I’m sorry. You spent days on it.” ~ It shows that you know what it was worth.
- “Can I help you make it again?” ~ You can’t undo it, but you can offer to do something.
= “It was kind of close to my cup, though.”
> Now it’s partly the drawing’s fault. Leave it out, and you’ve got a good apology.
@wrong owns own
Four people forgot to meet a friend.
? Which one owns it?
- “Mistakes were made.” ~ By whom? The sentence won’t say.
- “I’m sorry that you feel that way about it.” ~ It’s about their feeling, not about the hour.
= “I forgot, and you stood there for an hour.”
- “I’m sorry. I’m just the worst.” ~ Forgetting doesn’t make you the worst. And it doesn’t say what happened.
> It says what you did and what it cost them. That’s why it’s hard to say, and good to hear.
@all photo own
You posted a photo of a friend, and they hate it.
? What puts it right?
= Taking it down
= Asking anyone who saved it to delete it
= Asking first, next time
- Posting a nicer one of them ~ It’s still a photo they never said yes to.
> Two of them mend this one, and one looks after the next. “Sorry” alone leaves the photo up.
@all explain own
You missed a friend’s show.
? Which explain it without making excuses?
= “I mixed up the days. I didn’t check.”
- “Anyone could have forgotten.” ~ Maybe. You’re the one who did.
- “You didn’t remind me.” ~ That makes it their job.
- “I’ve been so tired, so it isn’t really my fault.” ~ The first half’s an explanation. The second half’s the excuse.
> An explanation says how it happened. An excuse says that it doesn’t count.
@order secret apology
You told someone a friend’s news.
? Put this in order: what you did, whose fault it was, the repair, and room for them.
+ “I told Hana about your audition.”
+ “It wasn’t mine to tell. That’s my fault.”
+ “I’ve asked Hana not to pass it on.”
+ “You don’t have to say it’s OK.”
> It starts with the thing itself. If you start with “you’re going to be mad”, they have to wait for it.
@order headphones own
You broke the headphones someone lent you. They don’t know yet.
? Put these in order.
+ Go to them before they find out
+ Tell them that you broke them
+ Say how you’ll replace them, and by when
+ Do it by that day
> The last one’s the apology they’ll remember.
@choose after own
You’ve said sorry, and meant it. They said “OK”. They’re still a bit quiet.
? What now?
= Give them some room, and keep your word
- Say sorry again each time you see them ~ They heard you the first time. What you do next will say more.
- Ask them why they’re still mad at you ~ They may not be mad. They may just need a bit longer.
- Go on as if it had never come up at all ~ They may think that you’ve forgotten what you said you’d do.
> “OK” can mean “I heard you”. The rest comes back slowly, and mostly by what you do.
@sure owed own
? If you’ve said sorry properly, the other person owes you a “that’s all right”.
= false
> An apology isn’t a trade. They can take a week, or not say it at all.
@sure both own
? You can say sorry for your part even if the other person did something wrong too.
= true
> “I yelled, and I’m sorry.” You can bring up their part too, in a talk of its own.`,
  }),
  skill({
    id: 'life.say.upset', title: 'When someone’s upset', facts: 'friend own',
    idea: 'If they’re upset with you, hear all of it before you explain, and answer the part that’s true. If it’s about something else, ask: “Do you want ideas, or do you want me to listen?” A walk or some food can help. If it’s too big for the two of you, go with them to an adult. And if you think they could get hurt, tell an adult you trust right away, even if they asked you not to.',
    hint: 'Are they upset with you, or near you? Listen first, either way.',
    example: `| A friend | “I didn’t get the part.”
| Too fast | “You’ll get the next one!”
| Better | “Oh, no. You worked so hard on it. Want to walk home the long way?”
> The first is kind, and it skips over how they feel today.
> The second stays with them. The next part can wait till next week.`,
    items: `
@wrong news-out own
Soo-ah’s upset with you: “You told everyone my news before I could.”
? Which reply makes it worse?
- “I did. I’m sorry.” ~ It’s short, and it’s all true.
= “Relax. They’d have found out anyway.”
- “I didn’t think. It was yours to tell.” ~ It says what was wrong about it.
- “I’m sorry. Is there anyone you’d still like to tell yourself?” ~ There may still be someone Soo-ah can tell first.
> It says that it doesn’t matter. It did, and now you’re upsetting Soo-ah twice.
@wrong cheer own
Your friend’s team lost the final an hour ago.
? Which line’s in too much of a hurry?
- “Oh, that hurts. You were so close.” ~ It says what they’re feeling, or near it.
- “Do you feel like talking about it?” ~ It lets them choose.
- “I got you a hot chocolate.” ~ You don’t need the right words when you’ve got that.
= “Cheer up! It’s only a game.”
> Today it isn’t only a game to them. They can cheer up tomorrow.
@wrong true-part own
Someone’s angry: “You’re always late, and you don’t even care!” You were twenty minutes late today.
? Which reply answers the part that’s true?
= “I was late today, and you were stuck here waiting.”
- “I’m not always late.” ~ It may be so. Now they’ll start listing the days.
- “I do care!” ~ You may well. It goes over better after a word about the wait.
- “You were an hour late in May, and I didn’t say a thing.” ~ Then you’re both angry, and it’s May.
> You haven’t agreed to “always”. You’ve agreed to today, and that’s the part you can put right.
@all hard-day own
A friend’s had a rough day at school.
? What’s likely to help?
= “Do you want ideas, or just company?”
= Sending them a message the next morning
- Telling them about your day, which was worse ~ Yours counts too. Let theirs go first.
- Telling the others all about it ~ They told you. They didn’t tell the others.
= Bringing over some food
> You don’t have to fix it. You just have to be there for a while.
@all louder own
Someone’s angry with you, and getting louder.
? What helps?
= Talking a bit slower and quieter yourself
= “I want to hear this. Can we sit down?”
- “Calm down.” ~ It’s a fine idea, and a terrible sentence.
- Answering each thing before they’ve finished it ~ They’ll say it again, louder.
> If it doesn’t get any calmer, you can say “I’ll talk to you later”, and go.
@all next-day own
Your friend was cut from the team yesterday, and was going to talk to the coach today.
? What’s good to send today?
= “Thinking of you. No need to answer.”
= “How did the talk with your coach go?”
- “Are you over it yet?” ~ That sounds like there’s a deadline.
- “It could’ve been worse!” ~ It may be true. It doesn’t help today.
> It’s probably still on their mind, and now they know you remembered.
@order with-you own
Someone’s upset with you, and they’re partly right.
? Put these in order.
+ Let them say all of it
+ Say which part’s true
+ Say sorry for that part
+ Ask what would help now
> There’s a place for your side of it, too. It goes over better after these four.
@order quiet friend own
You think something’s up with a friend.
? Put these in order.
+ Notice that they’re quieter than usual
+ Ask them, when it’s just the two of you
+ Listen, without fixing it
+ Check in again the next day
> “I’m fine” may be all you get the first time. Now they know that you noticed. If you’re still worried about them, tell an adult you trust.
@choose moving own
A friend’s family is moving house, and it’s a lot.
? Which offer is the most use?
= “I’m free on Saturday. I can carry boxes.”
- “Let me know if you need anything.” ~ It’s kind, and it gives them one more job: thinking of something.
- “Moving’s the worst. I’d hate to be you.” ~ They know.
- “You’re so strong. You’ll be fine.” ~ They may not feel strong, and the boxes are still there.
> All they have to do is say yes.
@sure solve own
? When a friend’s upset, the kindest thing is to solve it as fast as you can.
= false
> Sometimes they know what to do already, and want someone to be there first. So ask which it is.
@sure snap own
? Someone who snaps at you may be upset about something else.
= true
> That doesn’t make it OK. It does mean that “are you all right?” may get you further than snapping back.
@sure explain own
? If someone’s angry with you, it’s best to start with why you did it.
= false
> While they’re still telling you, it sounds like a reason not to listen. Let them finish, and then they can hear it.`,
  }),
] }

export const DAILY: Unit = { title: 'Every day', skills: [
  skill({
    id: 'life.say.tone', title: 'Tone in a text, and group chats', facts: 'email own',
    idea: 'A text has no voice and no face, so whoever reads it fills those in. A joke can land as a jab, and “Fine.” as a door closing. We think that our tone comes through far better than it does. So say it: “kidding”, or “not mad, just asking”. If you’ve explained it twice, call. And before you post in a group chat, picture it on the phone of someone who wasn’t meant to see it.',
    hint: 'Read it as if you were tired, and as if somebody else had sent it.',
    example: `| You typed | “Nice of you to show up”
| You heard | A friendly tease
| They may hear | You’re angry that they were late
| Fixed | “You made it! I saved you a slice”
> The words didn’t have the smile in them. You were the only one who could hear it.`,
    items: `
@predict sarcasm email
In a study, people sent each other short emails, some serious and some sarcastic. The senders thought the reader would tell which was which 78% of the time.
? How often did the readers get it right?
= About 56%
- About 78% ~ That’s what the senders expected.
- About 90% ~ It would be nice.
- About 30% ~ They did better than that. Even a coin would.
< It was 56%. Flipping a coin would get you 50%.
> When you write it, you hear your own voice in it. The reader gets the words.
@wrong cold own
You ask a friend, “Is 5 OK?”
? Which answer is likeliest to be read as angry?
- “ok! see you at 5” ~ The mark after “ok” does a lot of work.
- “5 works for me, thanks for asking” ~ It’s warm, and there’s nothing to wonder about.
= “Fine.”
- “yep, see you there” ~ It’s short, and it sounds like a friend.
> It may only mean yes. One word and a period can look like a slammed door, so give it one word more.
@wrong team-chat own
There are fourteen people in the team’s chat.
? Which message belongs somewhere else?
= “Kwame, why weren’t you at practice?”
- “The bus leaves at 7:15 tomorrow.” ~ Everybody needs that.
- “We’re in the small gym today.” ~ They’d all like to find it.
- “Great game today, all of you.” ~ That’s a good one for everyone to hear.
> Kwame has to answer in front of thirteen people. Ask Kwame alone, and you may get the real reason.
@wrong screenshot own
A friend texts you something private.
? Which of these breaks something?
- Answering the next morning ~ People sleep. You can say so.
- Asking “is it OK if I tell Rosa?” ~ They get to choose.
= Sending a screenshot of it to two people
- Calling them back, and not typing an answer ~ They may like that better.
> Two people have it now, and each of them has friends.
@all scary own
“We need to talk.” That could scare anyone.
? Which would do the job without the scare?
= “Can we talk about Saturday’s plan? Nothing bad.”
= “Got a question about the snacks. Call me?”
- “We need to talk!!!” ~ Now it’s scarier.
- “Call me. Now.” ~ They’ll think that something’s on fire.
> Both say what it’s about. It takes a few more words, and saves someone a bad afternoon.
@all call own
? When’s a call better than a text?
= You’ve both typed a page, and it’s getting worse
= You’ve got something big to say sorry for
= It’s news that’ll upset them
- They need your address ~ They’ll want that written down.
> When the feeling matters more than the facts, a voice often helps.
@all pile own
In the group chat, everyone’s joking about Dmitri, who’s gone quiet.
? What are good things to do?
= Text Dmitri alone: “You OK?”
= Write in the chat: “OK, new topic. Who’s in on Saturday?”
- Add one small joke, to fit in ~ Dmitri sees one more name on the pile.
- Tell Dmitri to lighten up ~ It’s light for everyone but Dmitri.
> It often takes one person to stop it. The others may have been waiting for someone to do it.
@order angry own
You get a text that makes you mad.
? Put these in order.
+ Put the phone down for a few minutes
+ Read it again, as if they meant it kindly
+ If you still can’t tell, ask what they meant
+ Answer what they really said
> You can always send the angry one later. You can’t always take it back.
@order about own
You want to post something about a friend in the group chat.
? Put these in order.
+ Picture your friend reading it
+ If you aren’t sure they’d like it, ask them
+ Post it, or don’t
> They’ll see it. If they aren’t in the chat, someone will show them.
@choose landed own
You sent a joke, and your friend wrote “wow ok”.
? What do you send?
= “That came out wrong. I was kidding. Sorry!”
- “It was a JOKE. Why are you like this?” ~ Now it’s their fault, in capitals.
- “lol relax, it wasn’t even that mean” ~ It tells them how to feel. They’d told you how they do.
- Nothing, and hope that it goes away by itself ~ They’re looking at your last message, and that’s the joke.
> It takes ten seconds. If you only see it tomorrow, it still works tomorrow.
@sure good-judge email
? If you wrote it, you’re the best judge of how it’ll sound to someone else.
= false
> You’re the only one who knows how you meant it, and that makes it hard to judge. In the study, senders were far too sure.
@sure hear email
? People are better at catching sarcasm in a voice than in an email.
= true
> In the study they got it right about 75% of the time by voice, and 56% by email. So call, if it matters.
@sure gone own
? If you delete a message from a group chat, nobody will have seen it.
= false
> Somebody may have had it open, or had it pop up on their screen. If it hurt someone, a quick sorry does more than deleting it.`,
  }),
  skill({
    id: 'life.say.readers', title: 'One message, three readers', facts: 'emails own',
    idea: 'The facts stay the same. What changes is how much they know already, how well you know each other, and what they have to do about it. A friend gets “running late, start without me”. A coach needs to know how late. A teacher gets a subject line, your name and your class. It isn’t being fake. You don’t wear the same shoes to the beach and in the snow.',
    hint: 'Who’s reading, what do they know already, and what do they have to do next?',
    example: `| A friend | “hurt my wrist, no game saturday, come watch it with me?”
| A coach | “I’ve hurt my wrist, so I can’t play Saturday. I’ll know on Monday about next week.”
| A teacher | “I’ve hurt my writing hand. Could I type Friday’s quiz?”
> It’s the same wrist three times.
> Each of them gets what they need to do their part.`,
    items: `
@wrong to-teacher emails
You’re writing an email to a teacher you don’t know well.
? Which line belongs in a text to a friend?
- “Hello Dr. Mensah,” ~ It’s the right name and a clear hello.
- “I’m in your Tuesday biology class.” ~ With five classes, that helps.
= “so like the lab link is broken lol”
- “Could you send it again when you have time?” ~ It’s an ask, and a polite one.
> The news is fine. Put it this way: “The link to the lab isn’t working for me.”
@wrong to-friend own
You’re texting your oldest friend.
? Which line’s wearing a suit?
= “I am writing to ask if you are available on Saturday.”
- “you free saturday?” ~ It’s all they need.
- “movie saturday? my cousin’s coming too” ~ It has the plan in it, and they know your cousin.
- “ok what time works” ~ It’s quick, and nobody’s confused.
> They’d wonder if you were OK. Too stiff can feel just as odd as too loose.
@wrong to-coach own
You can’t be at practice on Thursday, and you’re writing to the coach.
? Which line does the job?
- “There’s just so much going on right now.” ~ The coach still doesn’t know if you’re coming.
= “I’ll miss Thursday. I’ll be back on Saturday.”
- “Sorry, sorry, sorry!” ~ You’ve done nothing wrong. The coach just needs to know the day.
- “You know how it is.” ~ Not from that, no.
> The coach has to plan the practice. Two dates do it.
@word change own
“Dear Ms. Ito, I’m gonna miss Friday’s quiz. Could I take it on Monday?”
? One word doesn’t fit with the rest. Which one?
= gonna
- miss ~ That’s a plain word, and it’s clear.
- quiz ~ That’s what it’s called.
> “I’m going to miss Friday’s quiz.” It’s the same news, dressed for the same party as “Dear Ms. Ito”.
@all subjects emails
? Which make good subject lines for an email to a teacher?
= “Question about Friday’s lab, period 3”
- “hey” ~ It could be anything from anybody.
- “URGENT!!! PLEASE READ” ~ They still don’t know what it is. And it sounds like an order.
= “Absent Monday: Amara Cole, period 2”
> They could find either of those again in a week. That’s a good test.
@all stays own
You can’t play on Saturday, and you’re telling a friend, a coach and a grandparent.
? What stays the same, whoever you tell?
= That you can’t play
= Which day it is
- How you say hello ~ “Yo” and “Hi, Coach” are both fine, each in its place.
- How much you explain ~ Your grandparent may want the whole story. The coach wants the dates.
> The facts stay put. How you say them, and how much of the story you tell, can change.
@all running-late own
“running 10 late, start without me!”
? Who is that fine for?
= A friend you’re meeting for lunch
= Your study group
- Someone who’s about to interview you for a job ~ They need a sentence, a sorry and a new time.
- A judge who’s waiting to see your project ~ They can’t start without you.
> It works for people who know you, and who can start.
@order dress own
The same ask, four ways.
? From the most relaxed to the most formal, put these in order.
+ “got the notes?”
+ “Hey, could you send me the notes?”
+ “Hi Ms. Ortiz, could you share the notes, please?”
+ “Dear Ms. Ortiz, I’d be grateful if you could share the notes.”
> All four are polite, to the right person. The third works for almost anyone.
@order email-parts emails
? Put this email in order, from the subject line down.
+ “Absent Friday, period 4”
+ “Hello Mr. Diallo,”
+ “I’ll miss class on Friday. What should I read to keep up?”
+ “Thank you, Marisol Vega”
> It’s four short parts. The teacher knows who, when and what before finishing a sip of coffee.
@choose shop own
You’re writing to someone who runs a shop. You’d like to work there on weekends.
? Which first line would you use?
= “I’m Jun, and I’d like to ask about the weekend job.”
- “Hey!! You guys got any jobs going or what?” ~ It’s cheerful. It’s also how you’d ask a friend.
- “To whom it may concern, I send you my greetings.” ~ It’s stiff, and they still don’t know what you want.
- “You probably get tons of these, so sorry to bother you.” ~ Don’t say sorry for something they’re hoping to get.
> Who you are and what you’re after, in one line. It’s friendly, and it isn’t chatty.
@sure fake own
? If you talk one way to a teacher and another to a friend, one of them is getting a fake you.
= false
> They’re both you. You’re just thinking about who’s listening.
@sure hey emails
? The learning center at the University of North Carolina says “Hey” is a fine start for an email to a professor.
= false
> It says to go with “Dear Professor” and their name. You can always loosen up later, once they do.
@sure warm own
? A message can be formal and friendly at the same time.
= true
> “Thank you for staying late to help me with this.” There’s no slang in it, and it’s warm.`,
  }),
  skill({
    id: 'life.say.kind', title: 'Kind, small and specific', facts: 'compliment own',
    idea: '“You’re great” is nice to hear. “You stayed to stack the chairs when everyone else had gone” stays with people, because it could only be about them. Say what they did, and what it changed. It takes ten seconds. It can feel awkward, and people who give a compliment tend to think it’ll mean less than it does. So say it while you still remember the chairs.',
    hint: 'What did they do, exactly, and what was better because of it?',
    example: `| Nice | “You’re the best!”
| Sticks | “You explained it three times, and you never made me feel slow. I passed.”
> You could say the first to a dog, and people do.
> The second could be about one person on one day.`,
    items: `
@predict stranger compliment
People had to give a stranger a compliment. First they guessed how good it would make the stranger feel.
? How were the guesses?
= Too low: it felt better than they thought
- Too high: it didn’t mean all that much ~ That may be why people keep a nice thing to themselves. It’s the wrong way around.
- About right ~ They were off, and even after seeing it go well they still guessed too low.
< The strangers felt better than people expected, and were less bothered too.
> If you notice something good and it’s true, there’s not much to lose by saying it.
@wrong anybody own
Four thank-you notes to the same neighbor.
? Which one could have been to anybody?
- “Thanks for feeding the cat while we were away.” ~ It says just what the neighbor did.
= “Thanks for everything! You’re amazing!”
- “The soup lasted us three days. Thank you.” ~ You can tell that it was eaten.
- “You found my keys in the snow. I still can’t believe it.” ~ There’s one neighbor who did that.
> It’s warm, and it’s good to get. One true detail would make it theirs.
@wrong sting own
? Which of these has a sting in it?
- “Your questions make the whole group think.” ~ It’s about what they do, and what it does.
- “I’ve started doing it your way.” ~ You can’t say it more plainly than that.
- “I heard you laughing with the new kid. That was good to see.” ~ You noticed something small.
= “That was really good, for you.”
> Two words at the end turn it around. Now they’re wondering what you thought before.
@wrong show own
Someone new is sitting alone at lunch.
? Which of these is more about you than about them?
= Filming yourself while you say hi
- Asking if you can sit there ~ They can say yes or no.
- Telling them which line is faster ~ It’s small, and they’ll use it every day.
- Remembering their name on Tuesday ~ That one’s worth a lot.
> Would you still do it if nobody ever knew? Then it’s for them.
@all minute own
? Which take less than a minute?
= Telling the cook which part you liked
= Asking how to say someone’s name, and getting it right
= Sending someone the song they were trying to remember
- Planning a surprise party ~ It’s lovely, and it’ll take you a month.
> You could do all three before the bell. Small ones are easy to do often.
@all only-one own
? Which could only be about one person?
= “You saw that I was lost, and walked me all the way there.”
- “You’re so nice.” ~ It fits a lot of people, and a few golden retrievers.
- “Best friend ever!!” ~ It’s loud and sweet, and it doesn’t say why.
- “Thanks, you’re a star.” ~ You could write it on anyone’s card.
> There was a day, a hallway and a walk. That’s what they’ll keep.
@all tray own
Freya drops a full tray in the lunchroom.
? What’s kind, and doesn’t make a show of it?
= Picking things up with Freya
= Fetching some napkins, and talking about something else
- “Everyone, give Freya some space!” ~ Now the people who missed it are looking too.
- Clapping ~ The whole room does that. Freya won’t have liked it from them either.
> A good test: would Freya want everyone to see it?
@order chairs own
Someone helped you out last week, and you want to thank them.
? Put these in order.
+ Think of one thing they did
+ Write down what it was
+ Say what it changed for you
+ Send it, even if it’s a few days late
> A late one’s fine. It says that you were still thinking about it a week on.
@order exact own
? From the one that says the least to the one that says the most, put these in order.
+ “You’re cool.”
+ “You’re good with people.”
+ “You’re good with people who are new.”
+ “You got Linh laughing on the first day, when nobody else had said hello.”
> Each one has a bit more in it that could only be them.
@choose librarian own
A librarian found you just the right book.
? Which one tells the librarian that the book was right?
= “That book you found me? I finished it in two days.”
- “Thank you for all of your hard work here at the library.” ~ It’s kind, and good to hear. It’s about all the work, not this book.
- “You’re the best librarian in the whole wide world.” ~ It’s sweet. It doesn’t say how the book was.
- “I really owe you one for that, big time.” ~ It’s a thank-you. They still don’t know if you liked it.
> They got it right, and now they know it.
@sure bother compliment
? People who give a compliment tend to think that it’ll bother the other person more than it does.
= true
> In a study, they expected more awkwardness than there was. Most people are just glad.
@sure cost own
? Something kind only counts if it was hard to do.
= false
> Holding the elevator counts. Ask the person with the boxes.`,
  }),
  skill({
    id: 'life.say.mistakes', title: 'What a mistake can teach you', facts: 'debrief orbiter own',
    idea: 'Once it’s gone wrong, you’ve paid for the lesson, so you may as well take it home. Go through it like someone who’s curious:\n- What did I think would happen, and what did?\n- Where did the two split?\n- What will I do next time?\nLook for the step, not for something wrong with you. “I’m an idiot” stops the search just when it was getting useful. One change is enough. Write it where you’ll see it.',
    hint: 'Find the step where it went wrong, and change that one step.',
    example: `| I expected | The bread would rise in an hour
| What happened | It was flat after two
| Where they split | The kitchen was cold, and I went by the clock
| Next time | Put it by the heater, and go by its size
> There’s nothing in there about being bad at baking.
> The last line’s one thing to do. It fits on a note on the flour.`,
    items: `
@predict units orbiter
In 1999, NASA lost a spacecraft at Mars. For one key job, one team had worked in English units and the other in metric.
? Afterward, what did NASA’s head of space science call the real problem?
= Their checks didn’t catch the mix-up
- One person was careless with the numbers ~ People slip sometimes, NASA said. That’s why there are checks.
- The spacecraft was too old for the trip ~ It was on its first trip.
- It was just bad luck ~ With a check in the right place, it could have been found.
< People sometimes make mistakes, NASA said. What failed was the way of catching them.
> “Be more careful” would have fixed nothing. A better check can stop the same slip, whoever makes it.
@predict talk-over debrief
Teams and people sat down after a job and talked over what happened and what to change. Researchers put together 46 groups who’d tried it.
? How much better did they do, on average?
= By about a quarter
- Hardly at all ~ It’s only talking, so that’s a fair guess. It was worth a lot more.
- By about double ~ That would be something. It’s a good result, not a magic one.
< They did about 25% better than those who hadn’t.
> The talks took about 18 minutes on average. They looked at what happened, not at who to blame.
@wrong crash own
Amara’s app crashed in front of the whole class. Amara has four thoughts about it.
? Which one teaches nothing?
- “It ran on my laptop, and the school’s is older.” ~ That’s a clue to why.
- “I never tried it on this one.” ~ That’s the missing step.
= “I always mess things up.”
- “Next time, I’ll test it there the day before.” ~ That’s the fix, with a day on it.
> It feels like being honest. But you can’t do anything with it, and it isn’t even true.
@wrong whose own
The club’s sale went badly, and you’re all talking it over.
? Which question will make people go quiet?
- “What did we think would happen?” ~ It’s a good first question.
- “When did we first notice?” ~ That finds the moment.
- “What would have caught it sooner?” ~ That’s where the fix is.
= “OK, whose idea was this?”
> If the answer gets someone in trouble, you won’t get the answer. Then you can’t fix it.
@wrong careful own
You missed the bus, and you’ve made some plans for next time.
? Which one won’t change anything?
- “I’ll set an alarm for 6:15.” ~ It’ll ring, however you feel.
= “I’ll try to be more careful.”
- “I’ll pack my bag the night before.” ~ That takes ten minutes out of the morning.
- “I’ll put my shoes by the door.” ~ You won’t have to look for them.
> How would you do that at 6:30 tomorrow? A plan’s something you can see yourself doing.
@all rice own
Paulo burned the rice.
? What can Paulo use next time?
= “The heat was still on high.”
= “I didn’t set a timer.”
- “I can’t cook.” ~ One burned pot doesn’t mean that. And there’s nothing in it to change.
- “That’s a stupid pan.” ~ Someone else made rice in it on Sunday.
> Turn it down, and set a timer. Both of them are about a step.
@all kinder own
A friend made the same mistake that you just made.
? Which would you say to them, and could say to yourself?
= “It’s one bad day.”
= “What tripped you up?”
- “Wow. Again?” ~ You’d hardly say that to a friend. You don’t have to take it from yourself.
- “That’s what you get.” ~ It’s a punishment, and nobody needs one for a mistake.
> Both are kind, and neither pretends that nothing happened. “What tripped you up?” also finds the step.
@all others own
Your mistake has made extra work for other people.
? What helps?
= Telling them early
= Asking who else it’s going to touch
= Saying what you’ll do about it
- Waiting to see if anyone notices ~ They will, and later is worse for them.
- Explaining at length why it wasn’t your fault ~ They need to know what to do now.
> The mistake’s already there. How soon they hear about it is still up to you.
@order review debrief
Your team’s robot lost, and you want to learn from it.
? Put these questions in order.
+ What did we think would happen?
+ What did happen?
+ Where did the two come apart?
+ What’s one thing we’ll do differently?
> It’s tempting to jump to the last one, and then you can end up fixing the wrong thing.
@order wrong-file own
You sent the wrong file to the whole club. The right one’s on the computer at home.
? Put these in order.
+ Tell everyone that it’s the wrong one
+ Send the right one when you’re home
+ Look at how the two got mixed up
+ Name your files so that it can’t happen again
> Help the people first, and then the problem.
@choose bar own
You’re learning a song on the piano, and you trip in the same place each time.
? What’s the best use of ten minutes?
= Play that one place, slowly, over and over
- Start again from the top each time you trip ~ You’ll get very good at the part you know already.
- Play it a bit faster, to get past the place ~ Fast is where it goes wrong.
- Leave that place out, and play the rest ~ It’ll be waiting for you next time.
> The mistake’s showing you where to practice. The rest is fine already.
@sure terrible own
? You have to feel terrible about a mistake to learn from it.
= false
> You need to know which step went wrong. Feeling terrible can make it harder to look.
@sure worth own
? Finding out that something doesn’t work is worth writing down.
= true
> Then you don’t have to find it out again in March.`,
  }),
] }
