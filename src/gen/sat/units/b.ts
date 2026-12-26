// What a text says: a word that fits, what a text is for, two texts side by
// side, the main idea and the details. Every text is written for this page.
// The true ones name their source; the rest are plainly made up.

import { skill, type Unit } from '../../plain/kit.ts'

export const SAYS: Unit = { title: 'What a text says', skills: [
  skill({
    id: 'sat.words', title: 'The word that fits', facts: 'frog crossword dust bridge quilts own',
    idea: 'A blank has clues around it. Cover the choices. Say your own plain word for the gap, then find the choice closest to it. Watch for small words like “but” and “even though”. They can turn the meaning around. A choice can suit the topic and still say the wrong thing.',
    hint: 'Cover the choices and say your own word first. Then look for “but”, “since” and “even though”.',
    example: `The critic called the new museum modest. Its architect took that as praise. The aim had been a building that didn’t ____ the old houses around it.
| overshadow | To take the attention away from something
| resemble | To look like something
> “Modest” was the aim, so the building shouldn’t show off next to its neighbors. Your own word might be “outshine”.
> “Overshadow” is the closest to that.
> “Resemble” suits the topic. But a modest building might well look like the old houses.`,
    items: `
@choose frog frog
In winter a wood frog’s heart stops, and it doesn’t breathe. It looks dead. But the state is ____: in spring the frog thaws and hops away.
? Which word fits the blank best?
= temporary
- harmful ~ The frog hops away afterward, so the text doesn’t show any harm.
- final ~ “But” turns away from “dead”, and the frog comes back.
- familiar ~ Nothing here says how well anyone knows it.
> The part after the colon explains the word: it stops, and then it’s over. So it’s something that doesn’t last.
@choose crossword crossword
The first crossword ran in the Fun section of a New York paper in 1913. It was one small diamond of squares, and it hardly looked ____. Yet it took off, and in time papers across the country had one.
? Which word fits the blank best?
= momentous
- simple ~ One small diamond of squares does look simple.
- accidental ~ Nothing here is about whether it came by chance.
- handmade ~ “Yet it took off” needs a word about how much it would matter.
> “Hardly” and “yet” work together. It didn’t look like a big moment, and it turned out to be one.
@choose offset dust
Each year, rain and floods wash some 22,000 tons of phosphorus out of the Amazon’s soil. Dust from the Sahara brings in about the same. In other words, the dust roughly ____ the loss.
? Which word fits the blank best?
= offsets
- causes ~ Rain and floods cause it. The dust puts some back.
- hides ~ Nobody’s being fooled. The two amounts are compared.
- doubles ~ That would make things worse. The dust brings phosphorus in.
> About as much comes in as goes out, so the two balance. To offset is to make up for something.
@choose dismissed bridge
The architect of the Golden Gate Bridge ____ gray and black. An orange red, the architect argued, would go with the hills and be easy to see in fog.
? Which word fits the blank best?
= dismissed
- combined ~ The bridge isn’t gray and black together. It’s orange red.
- admired ~ Someone who admired them wouldn’t argue for another color.
- predicted ~ The text is about a choice, not about what would happen.
> The next sentence argues for something else, so gray and black were turned down.
@choose qualify own
“These results support our claim, and they also qualify it,” wrote the team. “The glue holds, but only when it’s dry.”
? What does “qualify” mean here?
= put a limit on
- prove beyond doubt ~ The part after “but” makes the claim smaller, not surer.
- earn a place for ~ That’s its meaning in sports. Nobody’s trying to get into anything here.
- say again ~ “Only when it’s dry” is something new.
> A common word can have a less common meaning. Here the claim gets smaller: it holds, but not always.
@word contrast own
Most of the crew had given up on the engine. The youngest, however, stayed cheerful, and kept turning the key.
? Which one word tells you to expect something different from the crew’s mood?
= however
- cheerful ~ That’s the different mood itself. Which word warned you it was coming?
> “However” turns the sentence around. If “cheerful” were a blank, that word would tell you what to put there.
@word dwindle own
By August the spring had dwindled. Buckets that once filled in a minute took ten, and the pond it fed had shrunk to a puddle.
? Type the one word in the text that’s closest in meaning to “dwindled”.
= shrunk
& had shrunk
& shrank
- filled ~ The buckets filled, and slowly. “Dwindled” says something about the size of the spring.
> The rest of the text explains the hard word. It often does.
@wrong impartial own
The judge was impartial. Friends and strangers got the same hearing.
? Which word would change what the text says, if it took the place of “impartial”?
- fair ~ That keeps the meaning.
- even-handed ~ It’s nearly the same thing.
= lenient
- unbiased ~ It means the same.
> Someone lenient goes easy on people. This judge treats everyone alike, and might be hard on them all.
@wrong improvise quilts
Quilters in Gee’s Bend, Alabama, often begin with a basic form and improvise from there. People call the results “my way” quilts.
? Which is a wrong idea of “improvise” here?
- Make choices along the way ~ That’s what it means.
= Copy a pattern with care
- Let each piece suggest the next ~ That’s one way to do it.
- Leave the plan open ~ Yes. The quilter starts with little more than a form.
> “My way” is the clue. The quilter works it out while making it.
@all stopgap own
The repair was a stopgap. It would hold until the new part came.
? Which could take the place of “a stopgap”?
= a quick fix
= a temporary measure
- a failure ~ It would hold, so it did its job.
- a lasting solution ~ It only had to last until the part came.
> A stopgap fills a gap for now. The text’s second half says it in other words.
@all meticulous own
The mapmaker was meticulous. Each stream was measured twice, and drawn again if it was off by the width of a hair. The map hung in a hallway for years.
? Which parts help you work out “meticulous”?
= measured twice
= drawn again if it was off
= the width of a hair
- hung in a hallway ~ That’s what happened to the map later.
- for years ~ That says how long it hung there, not how it was made.
> All the clues are about care over small things. That’s what the word means.
@sure candid own
? “The report was candid” and “The report was unkind” say the same thing.
= false
> Candid means honest and open. An honest report can be hard to hear, and still be kindly meant.
@sure bear own
? In “The old bridge can bear ten tons”, the word “bear” means “hold up”.
= true
> It can also mean “put up with” or “carry”. The ten tons tell you which one it is.`,
  }),
  skill({
    id: 'sat.purpose', title: 'What a text is for', facts: 'geyser roebling beaver dust crows trail pony own',
    idea: 'One question asks what a text says. Another asks what it does. A text can describe, explain, argue, correct, or raise a doubt. So start with the verb in each choice. If the verb is wrong, the rest doesn’t matter. Then ask what each sentence is there for.',
    hint: 'Ask what the text does, not what it’s about. Check the verb in each choice first.',
    example: `It’s easy to think that Old Faithful goes off like a clock. It doesn’t. The wait can be 50 minutes, or over two hours. Still, about nine times in ten, the forecast is right to within ten minutes.
> It opens with a wrong idea, says so, and gives numbers to prove it.
> Then “still” brings back some of what it took away: you can’t set a clock by it, but you can plan your visit.
> “To describe a geyser” is true, and too loose. “To correct a common idea, but not all the way” says what it does.`,
    items: `
@choose more-than roebling
When the chief engineer of the Brooklyn Bridge fell ill, Emily Roebling carried instructions to the workers each day. The story often stops there. But Roebling had also studied how materials bear a load and how cables hang, and could answer the workers’ questions.
? What is the text mainly for?
= To show that someone did more than the story tells
- To explain how a bridge can hang from its cables ~ Cables come up. How they work doesn’t.
- To argue that the bridge was built too slowly ~ Nothing here is about when it was built.
- To describe how a sick engineer got well again ~ The illness is only how the story starts.
> “The story often stops there. But…” is where it turns. The rest gives the part that’s left out.
@choose first-job beaver
A beaver dam looks like a wall that keeps a pond in. In one Colorado valley, scientists found more going on. The dams also spread water over the land below them, and kept the ground wet into the dry months.
? What is the job of the text’s opening sentence?
= To give a simple view that the rest adds to
- To sum up what the scientists found in the valley ~ What they found comes after it, and says more.
- To give a reason for taking the dams down ~ Nobody here wants them gone.
- To describe how one valley used to look ~ It’s about beaver dams anywhere.
> “More going on” tells you. The opening isn’t wrong. It’s only part of the story.
@choose letter own
Dear neighbor, your new drums arrived on Saturday. We’ve enjoyed them ever since: at breakfast, at dinner, and once at 2 a.m. We wonder if they’d like a rug under them. Or a basement.
? What does the writer want?
= Less noise from next door
- A turn on the drums ~ Read the times again. Nobody enjoys drums at 2 a.m.
- An invitation to dinner ~ Dinner is one of the times they heard the drums.
- A rug like the neighbor’s ~ The rug is for under the drums.
> The words are polite, and the times of day say the rest. What a text is for can be the opposite of what it seems to say.
@choose stamp pony
The Pony Express could carry a letter from Missouri to California in about ten days. It charged as much as $5 for half an ounce, when a stamp cost ten cents at most. It ran for a year and a half, and never paid its way.
? Why does the text bring up the ten cents?
= To show how much more the fast mail cost
- To show that mail got cheaper later ~ Both prices are from the same years.
- To explain what the riders earned ~ Their pay isn’t in the text.
- To argue that stamps cost too much ~ Next to $5, they look cheap.
> A number often needs another beside it. Five dollars says little until you know that a stamp was a dime at most.
@order dust-build dust
Wind lifts millions of tons of dust out of the Sahara each year. Some of it falls on the Amazon, across 1,600 miles of ocean. Why does that matter? The dust brings phosphorus, which plants need. Why some years bring far more than others isn’t yet clear.
? Put what the text does in order.
+ Tells of something that happens every year
+ Asks why anyone should care
+ Answers with something plants need
+ Says what isn’t known yet
> What happens, why it matters, what’s still open: many short science texts are built this way.
@order garden own
I know the garden looks wild. I haven’t cut it since May, and I don’t plan to. Count the bees by the gate, and you’ll see why. If the height bothers you, I’ll gladly mow a strip along your fence.
? Put what the writer does in order.
+ Admits what the neighbor can see
+ Says that it’s on purpose
+ Points to the reason
+ Offers something in return
> The writer gives a little at each end, and stands firm in the middle.
@wrong crow-does crows
A crow can remember a face. Scientists wore one mask when they caught wild crows, and another when they fed them. Later, seeing each mask set off a different pattern in the birds’ brains.
? Which of these does the text not do?
- Make a claim about crows ~ It opens with one.
- Tell what the scientists did ~ That’s the part about the two masks.
- Give a result ~ It’s the different pattern in the brain.
= Say how the crows were caught
> It says that they were caught, and by people in a mask. How it was done isn’t there.
@wrong cafe own
The café is loud, the chairs don’t match, and the soup took half an hour. I’ve been back four times.
? Which reading misses what the writer is doing?
= The writer is adding one more complaint at the end.
- The writer likes the place. ~ Nobody goes back four times to a place they can’t stand.
- The complaints set up a surprise. ~ They do. Three of them, and then the turn.
- The end changes how the rest sounds. ~ It does. The mismatched chairs turn into part of the charm.
> The writer never says “I like it”. Going back four times says it.
@all trail trail
In 1921, Benton MacKaye proposed a footpath along the Appalachian Mountains. The path was only the center of the plan. Around it, MacKaye pictured protected forests, where people from crowded cities could rest and find work.
? What does the text do?
= Says who had an idea, and when
= Shows that the idea was bigger than a path
= Says who it was meant to help
- Tells how the path was built ~ It stops at the plan.
- Compares it with another trail ~ No other trail comes up.
> “Only the center” is the hinge: after it, the plan gets bigger.
@all coin-verbs own
A text says that a popular way to clean old coins wears them away. Then it gives a safer one.
? Which verbs fit what it does?
= warns
= advises
- celebrates ~ It’s telling you not to do something people like.
- compares two coins ~ It compares two ways to clean them.
> A text can do two things. It warns you off one way, and advises another.
@sure facts own
? A text can be made of nothing but facts and still be arguing for something.
= true
> Which facts are picked, and in what order, can make the whole case.
@sure true-enough own
? If a choice says something true about the text, then it says what the text is for.
= false
> Many true things can be said about a text. Only the one that covers what it does will answer the question.`,
  }),
  skill({
    id: 'sat.two-texts', title: 'Two texts side by side', facts: 'lichen hokulea bridge quilts johnson vineyard own',
    idea: 'Each text has a point of its own. Put each one in a few words before you look at the question. Then ask where they meet, and where they part. Two writers can agree on the facts and still differ on what those facts mean. The answer has to be true to both texts.',
    hint: 'Say each text’s point in a few words. Then ask: where do they agree, and where do they part?',
    example: `Text 1. The library should drop its late fees. When the next town did, more overdue books came back.
Text 2. The next town also began to send reminders that month. We can’t tell which of the two brought the books back.
> Text 1: no fees, more books back. Text 2: yes, but something else changed too.
> They agree that the books came back. They part on why.
> Text 2 doesn’t say that dropping fees failed. That would put words in its mouth.`,
    items: `
@choose lichen-map lichen
Text 1. Lichens take what they need straight from the air. So where lichens grow, the air is clean.
Text 2. Extra nitrogen in the air kills some kinds of lichen, and others thrive on it. What matters is which ones you find.
? What would the writer of Text 2 say about Text 1?
= It should ask which kinds are growing there
- It’s wrong that lichens live on what’s in the air ~ Text 2 takes that for granted.
- It should look at trees and not at lichens ~ Text 2 still wants to use lichens.
- It’s right, and the kinds don’t matter ~ The kinds are the whole point of Text 2.
> Text 2 doesn’t throw the idea out. It adds a condition: some lichens like air that isn’t clean.
@choose drift hokulea
Text 1. The islands of the Pacific are small and far apart. The first people to reach them must have drifted there by luck.
Text 2. In 1976, a crew sailed from Hawaiʻi to Tahiti with no instruments. The navigator, Mau Piailug, read the stars, the waves and the birds.
? How does Text 2 bear on Text 1?
= It shows that skill was enough to do it
- It proves that no one was ever lost at sea ~ One good trip can’t show that.
- It says the islands are close together ~ It says nothing about how far it was.
- It agrees that luck was what counted ~ The crew read the sky and the sea. That’s not luck.
> It doesn’t prove how the first people came. It takes away the reason for saying “must”.
@choose score own
Text 1. Film music works best when you don’t notice it.
Text 2. I hummed the theme all the way home, so of course I noticed it. If that’s a failure, I’d like more films to fail.
? What do the two writers disagree about?
= Whether good film music can stand out
- Whether films need any music ~ Neither one would take it away.
- Whether a theme is hard to write ~ Nobody says a word about writing one.
- Whether people hum in public ~ Only one of them hums. The other has no view on it.
> The one says that good music hides. The other noticed it, and loved it.
@choose plants own
Text 1. Our beans grew taller with music playing. So music helps plants grow.
Text 2. The beans with music stood by the window. The ones without it stood in the hall.
? What is Text 2 doing?
= Pointing to another possible cause
- Giving a second test that agrees ~ It’s the same test. Text 2 looks at how it was set up.
- Saying that plants don’t need light ~ It hints that light is what made the difference.
- Putting Text 1 in other words ~ The window and the hall aren’t in Text 1.
> Light may have done it. Text 2 doesn’t say that music does nothing. It says that this test can’t tell.
@wrong blanket quilts
Text 1. The quilts of Gee’s Bend were made to keep people warm in houses without heat. They’re blankets.
Text 2. A quilt can keep you warm and still be a set of choices: this red, that crooked stripe.
? Which line gets the texts wrong?
- Both allow that the quilts kept people warm. ~ They do. Text 2 says so in passing.
- Text 2 sees more in the quilts than use. ~ That’s its point.
= Text 2 says that the quilts were no use.
- Text 1 stops at what the quilts were for. ~ It does: “They’re blankets.”
> “And still” means both at once. Text 2 adds to Text 1. It doesn’t turn it down.
@wrong sums johnson
Text 1. In 1962 electronic computers were new. Before flying in space, John Glenn asked for Katherine Johnson to check their numbers.
Text 2. Machines took over the sums. They never took over deciding which sums were worth doing.
? Which line gets the texts wrong?
- Text 1 is about one flight. ~ It is: Glenn’s.
= Text 2 says that machines were of little use.
- Text 2 looks at a longer stretch of time. ~ It’s about what happened over the years.
- Both leave something for people to do. ~ Checking in one, and choosing in the other.
> Text 2 lets the machines have the sums. It keeps one job back, and that’s all.
@wrong recipe own
Text 1. Read the whole recipe before you turn on the stove.
Text 2. Cook a dish once from memory, and you’ll learn more than from reading ten recipes.
? Which line gets the texts wrong?
= Text 1 says never to change a recipe.
- Text 1 wants you to be ready. ~ That’s why it tells you to read first.
- Text 2 trusts doing over reading. ~ It says so.
- You could follow both, on different days. ~ You could. They don’t rule each other out.
> Reading it first isn’t the same as sticking to it. Don’t give a writer a stronger view than the one on the page.
@all color bridge
Text 1. The bridge’s color keeps ships safe. Orange stands out in fog.
Text 2. The architect wanted a color that went with the warm hills and stood out from the cool water. It helps the ships too, and so much the better.
? What would both writers accept?
= The color can help ships see the bridge
= The bridge is orange
- Safety was the first reason for the color ~ Text 2 says the hills and the water came first.
- Beauty was the first reason for the color ~ Text 1 speaks only of safety, so you can’t tell.
> They agree on what the color does. Only Text 2 says which reason came first.
@all path own
Text 1. Bikes belong on the river path. It’s the only way to school without cars.
Text 2. The river path is four feet wide. A bike and a walker can’t pass unless one steps off.
? What could the writer of Text 2 accept, and still keep their point?
= Bikes need a safe way to get to school
= The path has no cars on it
= A wider path might work for both
- There’s room for both as it is ~ That’s just what Text 2 says there isn’t.
- If bikes go slowly, nobody has to step off ~ Text 2 says that one of them does. It makes no exception for slow bikes.
> Text 2 has one point: the path is too narrow. Anything that leaves that standing is open.
@all sign vineyard
Text 1. For many years, deaf and hearing people on part of Martha’s Vineyard used sign language with each other.
Text 2. We call deafness a barrier to talk. Where everybody signs, there’s no barrier.
? How do the two fit together?
= Text 1 gives a real case
= Text 2 makes a point that fits that case
- Text 2 doubts that it happened ~ It makes a point that the island backs up.
- Text 1 argues against signing ~ It only tells what people did.
> One tells what happened, and the other says what it means. Pairs of texts are often built like that.
@sure same-facts own
? Two texts that use the same facts have to come to the same conclusion.
= false
> They can weigh the facts differently, or ask different questions of them.
@sure monday own
Text 1. The museum started to open on Mondays, and visits doubled.
Text 2. The museum also opened a new wing that spring.
? Text 2 says that visits didn’t double.
= false
> It leaves the number alone. What it questions is whether Mondays were the reason.`,
  }),
  skill({
    id: 'sat.main', title: 'The whole of it, or one corner?', facts: 'shells owney saguaro wagon frog canal horseshoe syllabary geyser own',
    idea: 'The main idea covers the whole text, not one corner of it. Say it in a sentence of your own. Some choices are true and too small. Some go further than the text does. For a detail, go back and put your finger on the line. If you can’t, it isn’t there.',
    hint: 'For the main idea: does it cover all of it? For a detail: can you put your finger on the line?',
    example: `Hermit crabs need bigger shells as they grow. When an empty one turns up, they may line up beside it by size. The largest moves in, and then each crab takes the shell that the next one up has left.
> Too small: “Hermit crabs line up by size.” It’s true, and it’s only the middle.
> Too big: “Animals help each other find homes.” The text is about one kind, and about swapping.
> The whole of it: “One empty shell can give a row of crabs new homes.”`,
    items: `
@choose owney-main owney
Owney was a dog who rode the mail trains in the 1890s. Clerks thought it brought them luck, since no train with Owney on board was ever wrecked. They hung so many tags on its collar that it was given a harness to hold them.
? Which sentence covers the whole text?
= Mail clerks made a dog their well-loved mascot
- A dog was given a harness for its tags ~ That’s true, and it’s only the end.
- Mail trains were often wrecked in the 1890s ~ The text hints at wrecks. It isn’t about them.
- A dog on board keeps a train from harm ~ That’s what the clerks thought. The text doesn’t say that it’s so.
> The trains, the luck and the tags are all parts of one thing: how the clerks felt about Owney.
@choose saguaro-detail saguaro
A saguaro takes its time. After eight years it may be an inch and a half tall. It first flowers at about 35. Its first arm may come at 50 to 70 years, and in drier places it can take a century.
? What does the text say about a saguaro that’s 45?
= It’s old enough to have flowered
- It has several arms by now ~ The first arm may come at 50, or much later.
- It’s about an inch and a half tall ~ That’s at eight years old.
- It has stopped growing taller ~ The text never says that it stops.
> 45 is past 35 and short of 50. Put your finger on the two numbers it falls between.
@choose wagon-main wagon
In 1905, a county library in Maryland sent out a wagon with shelves in its sides, pulled by two horses. Mary Titcomb, the librarian, thought that people far from town found it hard to get to the books. So the books went to them.
? What is the text mostly about?
= How a library reached people far away
- Why people in the country didn’t read ~ It says the library was hard to get to. That’s a detail, and not the same thing.
- How to put shelves in the side of a wagon ~ The shelves get half a sentence.
- What Mary Titcomb liked to read ~ Titcomb’s own reading isn’t in it.
> The wagon, the shelves and the librarian all serve one thing: getting books to people who couldn’t come.
@all frog-details frog
Wood frogs spend the winter in dead leaves on the forest floor. As ice fills the frog, its liver floods the cells with sugar, which keeps ice from forming inside them. In spring the heart starts first, then the brain, then the legs.
? Which details are in the text?
= The heart is the first part to start again
= Sugar keeps ice out of the cells
- The frogs winter at the bottom of a pond ~ They’re in dead leaves, on land.
- Nobody knows what starts the heart again ~ As it happens, that’s true. But it isn’t in this text.
> A choice can be true in the world and still be wrong here. The question is what the text says.
@all clock own
The school’s clock ran eleven minutes slow for nine years. Buses, bells and lunches all learned to follow it. The week it was fixed, everyone was late.
? Which could be its main idea?
= People had built their days around a wrong clock
= Fixing one thing can upset what grew up around it
- A clock needs looking at each year ~ That’s advice, and the text gives none.
- The buses were never on time ~ They were on time by that clock.
> One tells what happened, and the other tells what it shows. Both cover all three sentences.
@order shells-steps shells
A hermit crab finds an empty shell that’s far too big, so it waits. More crabs gather, and line up by size. At last one comes that the shell fits. In seconds, each crab has moved into the shell of the one ahead.
? Put these in the order they happen.
+ A crab finds a shell that’s too big for it
+ Others gather and line up by size
+ A crab arrives that the shell fits
+ The rest of the line trades up
> The waiting takes a long time, and the swap takes seconds. It can’t start until the biggest crab comes.
@wrong canal-summary canal
The Erie Canal opened in 1825, after eight years of digging. It ran 363 miles, and was only four feet deep. In 1880 it carried over four million tons. Then, as railroads grew, it carried less and less.
? Which line of this summary isn’t in the text?
- It took eight years to dig. ~ That’s in the opening.
- It was shallow. ~ Four feet deep is shallow.
- It lost trade as railroads grew. ~ That’s how the text ends.
= It cost more than anyone had planned.
> It may have, or not. The text says nothing about money.
@wrong boat own
Grandpa said the boat was for sale. Grandpa also oiled its hinges every Sunday, and told each buyer about the leak before they’d asked.
? Which line of this summary goes wrong?
= Grandpa can’t wait to be rid of the boat.
- The boat is for sale, or so Grandpa says. ~ That’s how it starts.
- Grandpa takes good care of it. ~ Hinges, every Sunday.
- Buyers hear about its worst side first. ~ They hear about the leak before they ask.
> What Grandpa says and what Grandpa does pull in two directions. A good summary keeps both.
@sure spider horseshoe
Horseshoe crabs aren’t true crabs. They’re more closely related to spiders and scorpions. Their kind was here more than 200 million years before the dinosaurs.
? The text says that a horseshoe crab is a kind of spider.
= false
> “More closely related to” isn’t “a kind of”. You’re related to your cousin, and you aren’t your cousin.
@sure surprising own
? The most surprising detail in a text is its main idea.
= false
> It may be there to wake you up. The main idea is what all the details, dull ones too, are there to back up.
@number syllabary-years syllabary
Sequoyah began to work out a way to write Cherokee around 1809. By 1821 it was finished: 86 signs, most of them for a whole syllable. In 1826 the Cherokee Council adopted it.
? By these dates, how many years did it take to work out the signs?
= 12 years
- 17 ~ That runs up to 1826, when the Council adopted it. It was finished before that.
- 5 ~ That’s from when it was finished to when it was adopted.
> 1821 − 1809 = 12. The third date is there for another reason, so check what each one is for.
@number geyser-wait geyser
An eruption of Old Faithful lasts from 1.5 to 5 minutes. After one shorter than 3 minutes, the next comes in about 68 minutes. After a longer one, it’s about 94.
? An eruption lasts 4 minutes. About how many minutes until the next one?
= 94 minutes
- 68 ~ That’s after a short one. 4 minutes is longer than 3.
> 4 is more than 3, so it’s the longer wait. The two numbers sit side by side, so go back and check which is which.`,
  }),
] }
