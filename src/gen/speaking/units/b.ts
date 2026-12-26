// In front of people: a story with a turn, both ends of a talk, pace and
// pauses, slides, questions, and nerves. The talks in here are made up. The
// studies and Lincoln’s speech are real, and named in data/lessons/speaking.json.

import { count, skill, type Unit } from '../../plain/kit.ts'

/** Words a minute, all of them a pace someone talks at. */
const PACE = [120, 125, 130, 140, 150] as const

export const TALKS: Unit = { title: 'In front of people', skills: [
  skill({
    id: 'life.say.story', title: 'A story with a turn', facts: 'own',
    idea: 'A list of things that happened isn’t a story yet. A story has someone who wants something, something in the way, and a turn: the moment it stopped going the way they thought. Start as close to the turn as you can. Give one or two details people can see. Then say what was different afterward, and stop.',
    hint: 'What did they want, what got in the way, and when did it change?',
    example: `| A list | “We went to the lake, we swam, we had lunch, we came back.”
| A story | “We rowed out to see the sunset. Then the oar snapped.”
> In the second one they wanted something, and it stopped going to plan. You want to know what’s next.
> Lunch is gone, and nobody asks about it.`,
    items: `
@wrong turn own
Paulo tells how the team got its robot to the match.
? Which line is the turn?
- “We’d practiced for a month.” ~ That sets it up.
- “We carried the robot to the gym.” ~ It’s all still going to plan.
= “It wouldn’t fit through the door.”
- “So we took its arms off and ran.” ~ That’s what they did about it.
> Up to there it’s a plan. From there it’s a story.
@wrong cut own
Sana tells how the lost dog came home.
? Which line can go?
- “The gate was open and the yard was empty.” ~ You can see it, and you know what’s wrong.
= “It was a Wednesday, or maybe a Thursday.”
- “We put up thirty posters.” ~ That shows how much they wanted the dog back.
- “On the third night, something scratched at the door.” ~ That’s the turn.
> The day changes nothing, and working it out brings the story to a stop.
@wrong start own
You want to tell the story of a cake that fell.
? Which line would you open with?
- “I’d bought the flour the week before, at the shop by the station.” ~ Nothing’s at stake yet.
- “I looked up four ways to make icing.” ~ It’s true, and nobody’s worried.
- “I got up around eight that day.” ~ Most days start like that.
= “I was on the stairs with the cake when the lights went out.”
> You can fill in the flour later, if anyone needs it.
@choose museum own
“I took the bus to the museum, and it was closed.”
? What would turn that into a story?
= Why you had to get in that day
- What color the bus was that day ~ They can see a bus without it.
- How long the museum’s been there ~ That’s about the building, not about you.
- What you had for lunch afterward ~ It’s one more thing that happened.
> A closed door only matters if someone badly wanted to be on the other side.
@order song own
? Put this story in order.
+ Ingrid wants to surprise a friend with a song
+ An hour before, the guitar loses a string
+ Ingrid sings it with no guitar at all
+ Now the friend asks for it that way every year
> Someone wants something, there’s trouble, they do something about it, and something’s different.
@order build own
Something funny happened to you, and you want to tell it well.
? Put these in order.
+ Find the moment it changed
+ Work out what people have to know before that moment
+ Tell it up to there, and through it
+ Say what was different after, and stop
> You find the middle first, though you’ll tell it from the front.
@all has-turn own
? Which of these have a turn in them?
= “I went to return the jacket, and found forty dollars in the pocket.”
= “I knew every word. Then they handed me someone else’s part.”
- “We drove for six hours, and it was so pretty.” ~ It’s nice all the way through. Nothing changes.
- “My grandfather’s store sold just about everything.” ~ That’s a good place for a story. It needs one to happen there.
= “The test was easy. Then I turned the page over.”
> Listen for the place where you’d lean in.
@all details own
You’re telling about a night when the bus broke down in the snow.
? Which details help people see it?
= The driver handing out blankets
= The windows slowly going white
- The name of the bus company ~ They can’t see a name, and it changes nothing.
- That it was really, really cold ~ “Really” asks them to take your word for it.
> One or two things to look at will do. The listener builds the rest.
@all last-line own
You got lost on a hike, and you’ve told how you were found.
? Which make a good last line?
= “These days I carry a paper map.”
- “So, yeah.” ~ The air goes out of it.
- “And then we had dinner, and then we drove home.” ~ The story’s over, and you’re still talking.
- “I guess you had to be there.” ~ That tells them they missed it.
> It says what’s different now. And it’s short, so people know it’s the end.
@word brings own
“We were ahead for the whole game, until the last ten seconds.”
? Which word brings the turn?
= until
- ahead ~ That’s how it was going before anything changed.
- last ~ It says when. Another word tells you that things are about to change.
> “Until”, “but” and “then” are the hinges of a story. Slow down when you reach one.
@sure happened own
? You have to tell a story in the order it happened.
= false
> You can open with the lights going out, and go back for the cake. Just make sure people can tell where they are.
@sure three own
? A whole story can fit in three sentences.
= true
> Someone wanted something. It went wrong. Here’s what changed.`,
  }),
  skill({
    id: 'life.say.ends', title: 'Opening and ending a talk', facts: 'speeches own',
    idea: 'The first line has one job: to make them want the second. Start with a picture, a question, a number that surprises, or the thing itself. The last line has one job too: it’s what you’d like them to walk out with. Learn both by heart. If the middle wanders a bit, nobody minds. A strong start and a clear end hold it together.',
    hint: 'First line: would you want the next one? Last line: what do they take home?',
    example: `| Usual start | “Hi, um, so my topic is the garden.”
| Better | “Last spring, our garden went quiet.”
| Usual end | “So, yeah, that’s it.”
| Better | “Plant one thing this week. The bees will find it.”
> “Went quiet” makes you ask why. That’s all a first line has to do.
> The last line gives them one small thing to do.`,
    items: `
@wrong cinema speeches
You’re giving a talk about saving the town’s old cinema.
? Which opening does the least work?
- “The last film you saw there may have been the last one.” ~ That’s news to them, and a bit of a shock.
- “How many of you had a birthday at the Rialto?” ~ Hands go up, and they’re in it with you.
- “It’s 1962, and there’s a line around the block.” ~ They can see it already.
= “My talk is about the cinema, which is my topic for today.”
> They knew that when they sat down. It uses up the moment when everyone’s listening.
@wrong fizzle speeches
A talk about riding to school is almost over.
? Which ending lets it fizzle?
= “So, yeah. I think that’s everything I had.”
- “Try it one day next week. Just one.” ~ It’s small, and they could really do it.
- “We’ve got the bikes. We need the racks.” ~ Two short lines, and the ask is clear.
- “I asked who gets driven four blocks. Ask again on Monday.” ~ It comes back to how the talk began.
> It tells them you ran out. The others tell them what to do with what they heard.
@wrong one-minute own
Someone holds up a card: “1 minute left”. You’ve got three more points.
? Which plan goes wrong?
- Pick the best point, then give your last line ~ They get one thing whole, and an ending.
- Go straight to your last line ~ You lose the points and keep the end.
= Say all three points at double speed
- Say your last line, and offer the rest to anyone who stays ~ Nobody’s rushed, and nothing’s lost.
> Three points crammed into a minute is about the same as no points. And the end gets cut off anyway.
@choose bus own
You’re telling a parents’ group why the school bus needs to come later.
? Which first line would you use?
= “At 6:10 this morning, my bus stop was pitch dark.”
- “Thank you all so much for this great opportunity.” ~ It’s polite, and it could open any talk in the world.
- “A dictionary will tell you a bus is a large vehicle.” ~ They know what a bus is.
- “There are many reasons why a bus schedule matters.” ~ That’s a promise of a list.
> Now they’re standing there with you. The reasons can come next.
@order bridge speeches
? Put this short talk in order.
+ “This bridge has a hole I can put my hand through.”
+ “There are two reasons nobody’s fixed it.”
+ “One is money. The other is that nobody’s asked.”
+ “So here’s the number. Call, and tell them about the hole.”
> The end goes back to the hole. When a talk lands where it took off, people can feel that it’s done.
@order landing own
You’re at the end of a talk.
? Put these in order.
+ Finish your last point
+ Say “Here’s what I hope you’ll remember”
+ Say your last line
+ Stop, and let it be quiet for a second
> The quiet at the end is part of it. If you fill it with “so, yeah”, that’s your last line.
@all hooks speeches
? Which could open a talk about noise in the lunchroom?
= Ten seconds of a recording from Tuesday
= “Who here has given up on a conversation at lunch?”
- “I’m not very good at this, sorry.” ~ They wouldn’t have thought so. Start with the lunchroom.
- “I was told to talk for five minutes.” ~ It says you’d rather not be up there.
= “On Tuesday, forty people ate outside in the rain.”
> A sound, a question, a picture. Each one puts them in that room.
@all last speeches
? What can a good last line do?
= Come back to where you opened
= Say the one thing you want them to remember
= Ask for something they could really do
- Bring in a point you forgot ~ There’s no time left to explain it.
> It can’t do all three at once. Pick one before you start writing.
@sure heart own
? If you use notes, it’s still worth knowing your first and last lines by heart.
= true
> Then you can look at people when it counts, and you know how you’re getting out.
@sure build speeches
? The University of North Carolina’s Writing Center says to build up slowly before you get to your topic.
= false
> It says to get from the opening to the main part quickly, while people are still with you.
@sure think own
? If you open with a question, it helps to wait a moment before you go on.
= true
> If you rush on, they can tell you didn’t really want an answer.
@word keep own
“Hello everyone, my name is Bilal, and today I’m going to be talking about sharks.”
? One word in there is what they came for. Which one?
= sharks
& shark
- Bilal ~ They may like to know. It isn’t what’ll keep them listening.
- talking ~ They can see that.
> So start with one: “Last July, a shark swam under my uncle’s boat.” Your name can come after.`,
  }),
  skill({
    id: 'life.say.pace', title: 'Pace, and a pause for “um”', facts: 'rate um pauses lincoln own',
    idea: 'Most people talk at about 125 to 150 words a minute. Up front it’s easy to race, so plan for a calm pace and write fewer words. Where you’d say “um”, try saying nothing. “Um” isn’t a crime. It tells people that more is coming. A pause does that too, and gives them a second to think. It feels long to you and fine to them.',
    hint: 'Minutes times words a minute gives the words. Silence takes time too, and it’s worth it.',
    example: `| Your talk | 520 words
| Your pace | 130 words a minute
| Time | 520 ÷ 130 = 4 minutes
> To know your own pace, read for a minute and count the words.
> Those 4 minutes have no pauses in them yet. Leave room for some.`,
    make: {
      number: [
        ['how-long', (r) => {
          const pace = r.pick(PACE), mins = r.int(3, 9)
          return { scene: { rows: [['Your talk', `${(pace * mins).toLocaleString('en-US')} words`], ['Your pace', `${pace} words a minute`]] }, ask: 'How many minutes will it take, with no pauses?', num: count(mins, 'minutes'), look: 'How many times does one minute’s worth of words go into the whole talk?', why: `${(pace * mins).toLocaleString('en-US')} ÷ ${pace} = ${mins}. With pauses it’ll run a little longer, so time it out loud.` }
        }],
        ['how-many-words', (r) => {
          const pace = r.pick(PACE), all = r.int(4, 10), keep = r.int(1, 2), mins = all - keep
          return { scene: { text: [`You’ve got ${all} minutes. You want to keep ${keep === 1 ? '1 minute' : `${keep} minutes`} for pauses and laughs. You talk at ${pace} words a minute.`] }, ask: 'How many words can you write?', num: count(pace * mins, 'words'), slips: [[pace * all, 'That fills every second. Take the pauses out first.']], why: `${mins} ${mins === 1 ? 'minute' : 'minutes'} of talking × ${pace} = ${(pace * mins).toLocaleString('en-US')} words.` }
        }],
        ['cut', (r) => {
          const pace = r.pick(PACE), mins = r.int(3, 6), over = r.int(3, 16) * 10, all = pace * mins + over
          return { scene: { text: [`Your talk is ${all.toLocaleString('en-US')} words long. You talk at ${pace} words a minute, and the limit is ${mins} minutes.`] }, ask: 'How many words have to go?', num: count(over, 'words'), slips: [[pace * mins, 'That’s how many fit. How many are over?']], look: 'First work out how many words fit in the time.', why: `${mins} × ${pace} = ${(pace * mins).toLocaleString('en-US')} words fit, and ${all.toLocaleString('en-US')} − ${(pace * mins).toLocaleString('en-US')} = ${over}. Cutting beats talking faster.` }
        }],
        ['your-pace', (r) => {
          const secs = r.pick([30, 40, 90, 120] as const), pace = r.int(11, 19) * 10, words = pace * secs / 60
          return Number.isInteger(words) ? paceOf(secs, pace, words) : paceOf(secs, 150, 150 * secs / 60)
        }],
        ['with-pauses', (r) => {
          const pace = r.pick([120, 150] as const), mins = r.int(1, 3), stops = r.int(4, 9), each = r.int(2, 4), talk = mins * 60
          return { scene: { text: [`You have ${pace * mins} words, at ${pace} words a minute. You also want ${stops} pauses of ${each} seconds each.`] }, ask: 'How many seconds will it take in all?', num: count(talk + stops * each, 'seconds'), slips: [[talk, 'That’s the talking. The pauses take time as well.'], [stops * each, 'That’s the pauses. The words take time as well.']], why: `The words take ${talk} seconds and the pauses ${stops * each}, so ${talk + stops * each}. All that quiet costs you ${stops * each} seconds.` }
        }],
      ],
    },
    items: `
@predict lincoln lincoln
At Gettysburg in 1863, Edward Everett gave the main speech, and it ran two hours. Then Abraham Lincoln got up.
? How long did Lincoln’s speech take?
= About two minutes
- About twenty minutes ~ That would have been short for the day, and it was a lot shorter still.
- About an hour ~ That’s half of Everett’s.
- About three hours ~ Longer than the main speech? No.
< It was two minutes or so, for 272 words.
> That’s about 136 words a minute, an ordinary calm pace. It’s the short one that people remember.
@sure noise um
? “Um” is just noise. It doesn’t tell a listener anything.
= false
> Two researchers went through recordings of people talking. “Um” tended to come before a longer wait, and “uh” before a short one. It’s a signal, so a few do no harm.
@sure longer pauses
? A pause tends to feel longer to the person talking than to the people listening.
= true
> You’re up there counting the seconds. They’re thinking about what you just said.
@sure limit rate
? Nobody can follow a voice that goes faster than 150 words a minute.
= false
> People can take in speech a good deal faster, and speed up recordings to prove it. It’s live talk about something new that needs the time.
@all where pauses own
? Where does a pause do some good?
= Right before your main point
= After a question you want them to think about
= Where an “um” was about to come out
- Halfway through somebody’s name ~ There it sounds as if you’ve forgotten it.
> A pause makes the next thing you say sound bigger. So put it in front of something big.
@all slow own
You notice that you’re racing. 
? What slows you down?
= Taking a breath at the end of each sentence
= Looking at one person until your sentence is done
- Saying “sorry, I’m going so fast” ~ That’s one more thing to say, and now they’re thinking about your speed.
- Leaving out the examples ~ That makes it shorter, not slower.
> Both of them give the sentence an end. Racing is mostly missing ends.
@order um-drill pauses
You’d like fewer “um”s.
? Put these in order.
+ Record yourself talking for one minute
+ Listen back, and mark where each “um” comes
+ Talk about the same thing again, with a breath in those spots
+ Compare the two recordings
> They tend to turn up in the same places, like the start of a sentence. Once you know yours, you can breathe there.`,
  }),
  skill({
    id: 'life.say.slides', title: 'Slides that help', facts: 'slides mri saying own',
    idea: 'It’s hard to read a slide and listen to someone at the same time, so don’t make people try. Put one idea on each. Let the headline say it in a full sentence: “Buses run late when it rains”, not “Bus data”. Under it, show the picture or chart that backs it up. The rest comes from you. If the slides could give the talk without you, they’re a handout.',
    hint: 'What’s the one thing this slide is for? Write that at the top, and show it below.',
    example: `| Slide 1 | “Bus data”, and six lines of text
| Slide 2 | “Buses run late when it rains”, and one chart
> With slide 1, people read while you talk, and miss one or the other.
> With slide 2, they’ve got the point in a second, and then they look at you.`,
    make: {
      number: [
        ['each', (r) => {
          const slides = r.int(4, 12), secs = r.pick([30, 45, 60, 75, 90] as const)
          return slides * secs % 60 ? each(slides, 60) : each(slides, secs)
        }],
        ['fit', (r) => {
          const mins = r.pick([8, 10, 12, 15, 20] as const), keep = r.pick([2, 3, 5] as const), secs = r.pick([30, 60] as const), right = (mins - keep) * 60 / secs
          return { scene: { text: [`Your slot is ${mins} minutes, and the last ${keep} are for questions. You spend about ${secs} seconds on a slide.`] }, ask: 'How many slides is that?', num: count(right, 'slides'), slips: [[mins * 60 / secs, 'That leaves no time for questions.']], why: `${mins} − ${keep} = ${mins - keep} minutes to talk, at ${secs === 60 ? 'one slide' : 'two slides'} a minute: ${right}. One or two fewer gives you room to breathe.` }
        }],
      ],
    },
    items: `
@predict test mri
Two groups watched the same 6-minute talk. One saw short headings with lists. The other saw a full-sentence headline over a picture.
? Who did better on the harder parts of a test afterward?
= The group with sentences and pictures
- The group with headings and lists ~ They had far more words to read, and it didn’t help them.
- Both groups did just as well ~ The talk was the same, but the slides made a difference.
< The group with sentences and pictures did, right after the talk and again a week later.
> It was one study with 111 people, on one topic. The plainer slides gave them more, with fewer words on them.
@wrong headline slides
A talk about lunch at your school needs a headline for its main slide.
? Which one tells people something?
- “Lunch: An Overview” ~ They know the topic. What about it?
- “Results of the Lunchroom Survey, Spring” ~ And what were they?
= “Half of us eat lunch in under ten minutes”
- “Some Thoughts on Lunch” ~ It makes them wait for the thought.
> If they look down for the next minute, they’ve still got your point.
@wrong too-much slides
? Which one is too much for one slide?
- One photo, and four words under it ~ They’ll look, and then they’ll listen.
- A chart with one line on it ~ You can say what it shows in a sentence.
- A question in big letters ~ It gives them something to think about while you wait.
= Everything you’re about to say, in full
> They’ll read ahead of you and stop listening. Those are your notes, so keep them in your hand.
@all belongs own
You’re giving a talk about the school garden.
? What belongs on a slide?
= A photo of the same bed in March and in June
= A chart of how many pounds you picked each month
- The words you’re going to say about it ~ Say them. That’s what you’re there for.
- A joke, so nobody notices the numbers ~ If the numbers are dull, show fewer of them.
> Use a slide for what words are bad at: how something looks, and how it changed.
@all died own
The projector dies two minutes in.
? What still works?
= Telling them the story of the first tomato
= Drawing the chart on the board, big and rough
= Passing one of the tomatoes around
- “As you can see on this slide…” ~ They can’t.
> If your talk works with the lights out, the slides are a bonus.
@order chart slides
You’re about to show a chart nobody’s seen before.
? Put these in order.
+ Put it up, and give them a moment to look
+ Say what each axis shows
+ Point to the part that matters
+ Say what it means for them
> You’ve looked at it for a week. They’ve had it for three seconds.
@order rescue own
A slide is full of text.
? Put the rescue in order.
+ Find the one thing it’s there to say
+ Write that at the top, as a sentence
+ Find a picture or chart that shows it
+ Move whatever’s left into your notes
> Nothing’s lost. It just moves from the wall to your mouth.
@choose paragraph slides saying
There’s a long quote on your slide, and it has to stay.
? What’s the best way to handle it?
= Be quiet while they read, then talk about it
- Read every word of it out to them as it’s shown ~ They read faster than you talk, so they’re done and waiting.
- Go on with your next point while it’s up ~ Now they have to pick between it and you.
- Make the letters small, so it looks neater ~ The back rows get nothing.
> Eyes or ears: give them one job at a time. Then tell them what it says, for anyone who can’t see it.
@sure aloud slides saying
? Reading your slides out word for word helps people take them in.
= false
> Carnegie Mellon’s advice says not to. The same words by eye and by ear get in each other’s way. Do tell them what’s on it, in your own words, for anyone who can’t see it.
@sure without own
? A good talk can have no slides at all.
= true
> People managed for a few thousand years. Use a slide when it shows something you can’t say.`,
  }),
  skill({
    id: 'life.say.questions', title: 'Questions, and “I don’t know”', facts: 'questions own',
    idea: 'Hear the whole question before you answer. If the room’s big, say it again so everyone has it. Answer in a sentence or two, and stop. When you don’t know, say so, and say what you’ll do about it: “I don’t know. I’ll check, and tell you tomorrow.” Then do it. A guess can cost more than a gap, since somebody may build on it.',
    hint: 'Short answer first. If you don’t have one, say what you’ll do to find out.',
    example: `| Asked | “How much would it weigh?”
| Guess | “Probably around two tons.”
| Honest | “I don’t know. I’ll ask the builder, and write to you by Monday.”
> The guess might get written down and used.
> The honest one gives them a day to expect an answer. That’s worth more than a shaky number.`,
    items: `
@wrong roof questions
Yusuf wants a garden on the school roof. Someone asks what the soil would weigh, and Yusuf has no idea.
? Which reply is the risky one?
- “I don’t know. I can find out by Monday.” ~ It’s honest, and it comes with a day.
- “Good question. Does anyone here know?” ~ Someone might, and it’s honest.
= “Oh, not much. A ton or so.”
- “I haven’t got the weight. I do know the walls were checked.” ~ It’s clear about what’s known and what isn’t.
> Somebody may plan with that number, on a roof.
@wrong jab questions
After your talk someone says, “This sounds like a waste of money.”
? Which reply makes things worse?
- “Which part costs more than it’s worth?” ~ It takes them seriously, and asks for the detail.
= “Well, you clearly weren’t listening.”
- “It’s $300. Here’s what it buys.” ~ It gives them numbers to look at.
- “You may be right about the posters. We do need the lights.” ~ It takes what’s fair and holds on to the rest.
> Everyone else is watching to see how you take it. Answer the point, and let the jab go by.
@wrong straight own
Someone asks, “Is it open on Sundays?”
? Which answer would you be glad to get?
- “We’ve talked about Sundays a lot, actually.” ~ And what did you decide?
- “So the history of our hours is interesting.” ~ Maybe later.
= “No. Monday to Saturday, nine to five.”
- “It depends how you look at it.” ~ A door is open or it isn’t.
> The answer, one useful detail, and stop.
@all again questions
? When does it help to say a question again before you answer?
= The room’s big, and the person asked from the front row
= It’s being recorded, and they had no microphone
= You aren’t sure you got it right
- You want everyone to hear how silly it was ~ They’ll remember that about you, not about the question.
> It’s for the people who missed it. It also buys you a breath.
@all dont-know questions
? Which are good ways to say you don’t know?
= “I don’t know. What I can tell you is what we tried.”
= “I haven’t looked at that. I will, and I’ll write to you.”
- “That’s not really important.” ~ It was to the person who asked.
- “Well, it’s complicated.” ~ It may be, and that hides the fact that you don’t know.
> Both say it out loud, and then give something: what you do know, or when you will.
@all quiet own
You ask if there are any questions. Nobody moves.
? What could you do?
= Wait a few more seconds
= Ask them one: “What would you change first?”
- Go back to slide 4 and start again ~ They’re quiet, not lost.
- Say “OK, bye” and hurry off ~ Someone was just getting a question ready.
> The first question is the hard one. After that they come more easily.
@order guard own
A question catches you off guard.
? Put these in order.
+ Let them get to the end of it
+ Take a breath before you say anything
+ Say it back in your own words
+ Answer it, or say that you don’t know
> By the time you’ve said it back, you’ve had five seconds to think. Nobody noticed.
@order wrap questions
Time’s nearly up, and hands are still in the air.
? Put these in order.
+ “We’ve got time for one more.”
+ Answer that one, in a line or two
+ Say your own last line again
> If you end on the last question, a stranger picks your ending. So finish with yours.
@choose three own
Someone asks, all at once: “What does it cost, who pays, and why weren’t we asked?”
? What’s the best way to begin?
= “That’s three things. Let me start with the cost.”
- “Sorry, what was the question again, exactly?” ~ They’ll say all three again, a bit louder.
- “It’s a long story, so let’s talk afterward.” ~ Everyone else wanted to know too.
- “The parents’ group is going to pay for it.” ~ It’s a good answer to a third of it.
> You’ve shown that you heard all of it, and now you can take it piece by piece.
@sure later questions
? “I’ll get back to you on that” is a fine answer, if you really do.
= true
> Write down who asked and what. The second half is the part people remember.
@sure expert own
? If you’re meant to be the expert, it’s better to guess than to say you don’t know.
= false
> An expert who says where their knowledge stops is easier to trust on the rest.
@sure waste questions
? In a big room, saying a question again before you answer is a waste of time.
= false
> The people at the back may not have heard it. An answer without a question makes no sense.`,
  }),
  skill({
    id: 'life.say.nerves', title: 'Nerves', facts: 'transparency spotlight fear practice breath own',
    idea: 'A fast heart and shaky hands before a talk are ordinary, and they show less than it feels. What helps is practice out loud, in front of someone, so the day itself isn’t the first time. It helps to know your first line cold, too. You don’t have to feel calm to do it well. And if speaking scares you so much that it stops you, that’s common, and there’s help that works.',
    hint: 'They see less than you feel. Make the real thing the second time, not the first.',
    example: `| Inside | Heart racing, hot face, sure that everyone can tell
| Outside | Someone standing up and starting to talk
> In one study, people who gave a talk rated their own nerves higher than the audience did.
> So you don’t need to hide it, or say sorry for it. Just start.`,
    items: `
@predict shirt spotlight
In a study, students had to walk into a room wearing an embarrassing T-shirt. They guessed that nearly half the people there would notice what was on it.
? How many did?
= Around a quarter
- Nearly everyone ~ That’s how it feels from inside the shirt.
- Nearly half ~ That was their guess.
- Hardly anyone ~ Some did. It just wasn’t as many as they feared.
< It was 23%. The students had guessed 46%.
> You watch yourself closely. Everyone else is mostly busy being themselves.
@predict told transparency
Before giving a speech, one group was told that nerves show much less than they feel. Another group wasn’t told.
? How did it go for the group that was told?
= Better, and the audience thought so too
- Worse, since it made them think about nerves ~ It’s a fair worry. It went the other way.
- The same, since you can’t talk nerves away ~ They didn’t go away, but knowing it took some weight off.
< They rated their own speeches higher, and so did the people listening.
> It’s one study, and it costs nothing to try. Tell yourself: they can’t see most of this.
@sure outside transparency
? If your heart’s pounding, the people in the front row can tell.
= false
> Mostly they can’t. In studies, speakers think their nerves show a lot more than the audience says they do.
@sure common fear
? Speaking in front of people is one of the most common fears there is.
= true
> In surveys, somewhere between a fifth and a third of people have it. And help works: across 30 trials, people who got some were a good deal less afraid.
@sure calm own
? You have to get rid of your nerves before you can give a good talk.
= false
> You can do it with a thumping heart. Plenty of good speakers do, every time.
@wrong practice-how practice
You’ve got a talk on Friday.
? Which way of practicing helps least?
- Saying it to a friend at the kitchen table ~ Someone’s watching, so it’s a lot like the real thing.
= Reading it through in your head ten times
- Standing up and saying it at full volume ~ That’s how you find the words you trip on.
- Saying it in the room where you’ll give it ~ On Friday the room won’t be new.
> In your head it all goes smoothly. Your mouth finds out later.
@wrong night-before own
It’s the night before your talk.
? Which thought can you let go of?
- “I know my first line.” ~ That’s the best one to have.
- “If I get lost, I can look at my notes.” ~ You can, and people do.
- “They’d like this to go well.” ~ Most people in a room do.
= “One forgotten word, and it’s ruined.”
> They don’t have your script. If you skip a line, hardly anyone will know.
@wrong friend own
Freya’s about to go on, and looks pale.
? Which line helps least?
= “Don’t be nervous!”
- “I’ll be in the second row.” ~ Now there’s a face to look for.
- “What’s your first line?” ~ Freya gets to say it once before it counts.
- “You’ve said it out loud six times.” ~ It’s true, and it’s worth hearing.
> Nobody can do that on command. Give Freya something to look at, or something to say.
@all ten-minutes practice breath
You’re on in ten minutes.
? What’s worth doing?
= Saying your first line out loud, once or twice
= Breathing out slowly a few times
- Rewriting the middle ~ Now the part you know has changed.
- Asking everyone if you look nervous ~ They’ll start to look.
> Your first line is the way in. As for breathing: across a dozen trials, people who practiced breathing exercises felt a little less stressed. A few slow breaths cost nothing.
@all blank own
Halfway through, your mind goes blank.
? What gets you going again?
= Looking down at your notes
= Saying your last point again, in other words
= Taking a slow sip of water
- Telling them how embarrassing this is ~ Until then they thought it was a pause.
> From the outside, a blank looks just like someone thinking.
@order steps fear
You’d like to get used to speaking in front of people.
? From the smallest step to the biggest, put these in order.
+ Say it out loud, alone in your room
+ Say it to one friend
+ Say it to four or five people you know
+ Say it to a full room
> Stay on a step until it’s a bit boring. Then take the next.
@choose paper own
Your hands are shaking, and so is the paper with your notes. There’s a table in front of you.
? What helps?
= Put the paper down on the table
- Hold on to it as hard as you can ~ That makes it rattle more.
- Tell them all that you’re shaking ~ Most hadn’t seen it.
- Put the paper away and go from memory ~ That’s one more thing to worry about, right when you don’t need it.
> The shaking’s no problem. It’s the paper that shows it.`,
  }),
] }

/** So many words in so many seconds, at a whole number of words a minute. */
function paceOf(secs: number, pace: number, words: number) {
  return { scene: { text: [`You read out loud for ${secs} seconds and count ${words} words.`] }, ask: 'How many words a minute is that?', num: count(pace, 'words a minute'), slips: [[words, `That’s in ${secs} seconds. A minute has 60.`]] as const, look: 'Work out how many words go into one second, or into 30. Then go up to 60.', why: `${words} ÷ ${secs} × 60 = ${pace}. ${pace > 150 ? 'That’s faster than most people talk. In front of a room, leave more air.' : pace < 125 ? 'That’s slow and easy to follow.' : 'That’s an ordinary, easy pace.'}` }
}
/** So many slides at so many seconds each, in whole minutes. */
function each(slides: number, secs: number) {
  const mins = slides * secs / 60
  return { scene: { text: [`Your talk is ${mins} minutes long, and you have ${slides} slides.`] }, ask: 'How many seconds is that for each slide?', num: count(secs, 'seconds'), slips: [[mins * 60, 'That’s the whole talk in seconds. Share it out.']] as const, look: 'Turn the minutes into seconds first.', why: `${mins} × 60 = ${mins * 60} seconds, and ${mins * 60} ÷ ${slides} = ${secs}. ${secs < 45 ? 'That’s quick. Is every slide needed?' : 'That’s time enough to look and to listen.'}` }
}
