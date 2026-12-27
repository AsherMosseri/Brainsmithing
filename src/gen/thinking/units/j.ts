// What you're shown, and why: rules people get around, feeds, chatbots that are
// wrong in the same smooth voice, and real pictures in the wrong place. The
// rats, the bones, the court, and the studies are real and have their sources.
// Every post, page and account in here is made up. The moves for checking are
// SIFT, by Mike Caulfield (CC BY 4.0), as in units/d.ts.

import { count, good, num, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { untied, whole } from '../slips.ts'

const CONTESTS = [
  ['A reading contest gives points for each book.', 'Which kind will fill the list of someone who only wants to win?', ['Picture books', 'Comic books', 'Short novels']],
  ['A clean-up day gives points for each thing picked up.', 'Which will someone who only wants points go for?', ['Bottle caps', 'Cans', 'Broken chairs']],
  ['A help desk gives its workers points for each question answered.', 'Which will a worker who only wants points choose?', ['Easy questions', 'Medium questions', 'Hard questions']],
  ['An art club gives points for each thing you make.', 'What will someone who only wants points make?', ['Stickers', 'Sketches', 'Clay cups']],
] as const
const POSTS = ['Two strangers shouting', 'A friend’s lunch', 'How to fix a zipper', 'A dog on a skateboard', 'The new bus times', '“You won’t believe this”'] as const

export const SHOWN: Unit = { title: 'What you’re shown', skills: [
  skill({
    id: 'logic.get-around', title: 'Rules people get around', facts: 'incentive goodhart own',
    idea: 'Pay for something, and you’ll get more of just that, whether or not it’s what you meant. Pay by the page, and the letters get bigger. So before you like a rule, play it. What’s the cheapest way to score well? If that way helps nobody, the rule needs a second number beside the first, or a different first one.',
    hint: 'What’s the cheapest way to score well? Does that way help anyone?',
    example: `| Hanoi, 1902 | A payment for each rat killed. Bring the tail.
| Wanted | Fewer rats
| Paid for | Tails
| Seen in the streets | Live rats with no tails
> People cut off the tail and let the rat go, to have more rats.
> The city paid for tails, and tails are what it got.`,
    make: {
      predict: [
        ['favorite', (r) => {
          const [rule, ask, kinds] = r.pick(CONTESTS), minutes = [r.pick([5, 10]), r.pick([15, 20, 30]), 60], rates = r.shuffle([r.int(1, 3), r.int(4, 6), r.int(8, 12)]), points = minutes.map((m, i) => Math.max(1, Math.round(rates[i] * m / 10))), hour = points.map((p, i) => p * 60 / minutes[i]), best = hour.indexOf(Math.max(...hour))
          return {
            scene: { text: [rule], rows: [['', 'Minutes each', 'Points each'], ...kinds.map((k, i) => [k, String(minutes[i]), String(points[i])])] }, ask,
            options: kinds.map((k, i) => (i === best ? good(k) : opt(k, `That earns ${hour[i]} ${hour[i] === 1 ? 'point' : 'points'} an hour. Something else on the list earns more.`))),
            then: `${kinds[best]} earn ${hour[best]} points an hour. The others earn ${hour.filter((_, i) => i !== best).join(' and ')}.`, look: 'How many points does each kind bring in an hour?', why: 'That’s what the rule asks for, whatever the poster says. If it isn’t what you want more of, change the points.',
          }
        }],
      ],
      number: [
        ['by-the-page', (r) => {
          const [small, big] = r.pick([[300, 200], [400, 200], [500, 250], [300, 150], [400, 250], [500, 200]] as const), words = small * big / 50 * r.int(1, 3), pay = r.int(2, 6), a = words / small, b = words / big
          return {
            scene: { text: [`A writer is paid ${usd(pay)} a page. In small letters, a page holds ${small} words. In big letters, it holds ${big}. The story has ${num(words)} words.`] }, ask: 'How much more does the writer make with big letters?', num: count((b - a) * pay, '$'),
            slips: [[b * pay, 'That’s all of the pay with big letters. How much more is it?'], [b - a, `That’s how many more pages. Each one pays ${usd(pay)}.`]],
            why: `${num(words)} words fill ${a} small pages or ${b} big ones. ${b - a} more at ${usd(pay)} is ${usd((b - a) * pay)}, for the same story. Pay by the word, and that trick is gone.`,
          }
        }],
      ],
    },
    items: `
@predict bones incentive
A scientist on the island of Java was looking for very old skulls, and paid local people for each piece they brought.
? What did the scientist find out later?
= Whole skulls were being broken into pieces
- People brought in the biggest pieces first ~ A small one paid the same, so why look for big ones?
- People kept the best ones back ~ They may have. What came out was something odder.
< People had broken skulls into small pieces, to be paid more often.
> Pay for a whole one, and the hammers stay at home.
@predict two-minutes own
A help line starts to reward workers for short calls: under two minutes, and you get a point.
? What’s likely to happen first?
= Some calls end before the problem’s solved
- Workers get twice as good at solving problems ~ That takes training. Hanging up takes a finger.
- Callers start to have smaller problems ~ The callers haven’t heard of the rule.
< Short calls go up, and so do people who call back.
> The rule never mentions solving anything. So count the ones who don’t have to call again.
@wrong best-rule own
A team wants its app to have fewer bugs.
? Which rule is hardest to cheat?
- A prize for each bug you fix ~ Then it pays to have plenty of bugs to fix.
- A prize for each bug you report ~ Then one bug becomes five reports.
- A prize for the most lines written ~ More lines are more places for bugs.
= A prize if users hit fewer bugs
> It pays for the thing itself, as the users feel it. It’s slower and harder to count, and it’s worth it.
@all second-number own
A shop counts how many boxes each packer fills in an hour.
? Which second number would keep that honest?
= How many boxes come back with the wrong things in them
= How many things arrive broken
- How many hours each packer works ~ It’s already per hour. Hours don’t show what’s in the box.
- How many boxes the shop owns ~ That’s about the shop.
> Fast alone can be cheated by being careless. Fast and right is much harder.
@wrong target goodhart
“When a measure becomes a target, it stops being a good measure.”
? Which story isn’t an example of that?
- A school is judged by attendance, and marks people present who aren’t. ~ It is one. The number’s up, and the seats are empty.
= A runner times each run, and sees that it’s hot days that are slow.
- A site wants more clicks, so each story is cut into nine pages. ~ It is one. More clicks, and no more reading.
- A driver paid by the trip makes two trips with half a load each. ~ It is one. Twice the trips for the same load.
> Nobody’s paid by the stopwatch, so there’s no reason to bend it. It just tells the runner something.
@choose who-harmed own
A new rule: each student who borrows a book gets a star. Now books go out and come back the same afternoon.
? What’s the smallest fix?
= Give the star for talking about a book
- Stop lending books for a month or two ~ That fixes the stars and ruins the library.
- Give two stars for each book ~ Now it pays twice as well to do the same thing.
- Tell everyone to be honest about it ~ It’s kind, and the star still pays for the trip to the desk.
> Move the reward closer to what you wanted. You wanted reading.
@order play-it own
You’ve thought of a rule with a reward in it.
? Put these in order.
+ Say what you want more of
+ Say what the rule pays for, word for word
+ Find the cheapest way to get paid
+ If that way isn’t what you want, change the rule
> Do it before the rule starts. Someone will do the third step for you afterward.
@all not-cheats own
? A rule gets bent by nearly everyone. What’s fair to think?
= The rule may be paying for the wrong thing
= Even good people drift toward what’s counted
- They’re all cheats ~ If nearly everyone does it, look at the rule first.
- Rules don’t work ~ This one worked very well. It got what it paid for.
> Change the rule, and the same people will do something else.`,
  }),
  skill({
    id: 'logic.feed', title: 'What a feed is for', facts: 'feed-study false-news controls own',
    idea: 'A feed guesses what you’ll stop for, and shows you more of it. It isn’t trying to show what’s common, or true. What stops people is often odd, or makes them angry. So a feed is a fair picture of what gets taps, and a poor picture of the world. To know how things are, go and look.',
    hint: 'Is it here because it’s common, or because people stop for it?',
    example: `| 1,000 posts about the new bus | Taps
| 900 are fine with it | 10 each, 9,000 in all
| 100 are furious | 300 each, 30,000 in all
| The top of your feed | Nearly all furious
> It feels as if everyone’s furious. 1 post in 10 is.
> The feed didn’t lie. It counted taps, and you were counting people.`,
    make: {
      number: [
        ['taps', (r) => {
          const angry = r.pick([5, 10, 20]), calm = 100 - angry, [a, c] = untied(() => [r.int(10, 40) * 10, r.int(1, 4) * 5] as const, ([x, y]) => [angry * x, angry * x + calm * y]), p = whole(angry * a, angry * a + calm * c)
          return {
            scene: { rows: [['Out of 100 posts', 'Taps on each'], [`${angry} are angry`, String(a)], [`${calm} are calm`, String(c)]] }, ask: 'What percent of all the taps go to the angry ones, to the nearest percent?', num: count(p, '%'),
            slips: [[angry, 'That’s their share of the posts. Count the taps.'], [whole(a, a + c), `There are ${angry} of one and ${calm} of the other. Count all the taps for each.`]],
            why: `${angry} × ${a} = ${num(angry * a)}, and ${calm} × ${c} = ${num(calm * c)}. So ${angry}% of the posts get about ${p}% of the taps, and a feed goes by taps.`,
          }
        }],
        ['real-share', (r) => {
          const all = r.pick([200, 400, 500, 1000]), p = r.pick([2, 4, 5, 10, 15].filter((k) => all * k >= 1000)), x = all * p / 100, seen = r.int(6, 9), say = r.pick(['the new gym is ugly', 'the lunch is awful', 'the game was fixed', 'the bridge isn’t safe'])
          return {
            scene: { text: [`${num(all)} people posted about something today, and ${x} of them say that ${say}. Your feed shows you ten of those posts. ${seen} of the ten say it.`] }, ask: 'What percent of all the posts say so?', num: count(p, '%'),
            slips: [[seen * 10, 'That’s your feed. It chose those ten.'], [x, `That’s how many. Divide by ${num(all)}.`]],
            why: `${x} of ${num(all)} is ${p}%. In your ten it’s ${seen * 10}%. Both are true, and only one is about the ${num(all)} people.`,
          }
        }],
      ],
      predict: [
        ['first', (r) => {
          const names = r.shuffle(POSTS).slice(0, 3), v = r.pick([[[60, 5], [20, 40], [35, 10]], [[70, 4], [15, 30], [30, 6]], [[50, 20], [80, 5], [20, 25]], [[40, 30], [90, 6], [10, 60]]] as const), k = r.shuffle([0, 1, 2]), rows = k.map((i) => v[i]), stay = rows.map(([a, b]) => a * b / 100), best = stay.indexOf(Math.max(...stay))
          return {
            scene: { text: ['A feed puts first whatever it expects to hold you longest.'], rows: [['Post', 'How many of 100 stop', 'Seconds they stay'], ...names.map((n, i) => [n, String(rows[i][0]), String(rows[i][1])])] }, ask: 'Which one goes on top?',
            options: names.map((n, i) => (i === best ? good(n) : opt(n, `${rows[i][0]} of 100 stop, for ${rows[i][1]} seconds: ${num(stay[i] * 100)} seconds in all. Something else holds them longer.`))),
            then: `100 people give it ${num(stay[best] * 100)} seconds in all.`, look: 'Multiply how many stop by how long they stay.', why: 'Nothing in that sum asks if it’s true, or useful, or if you’re glad you saw it.',
          }
        }],
      ],
    },
    items: `
@predict ten-newest feed-study
Researchers compared the ten posts a big site’s feed chose for each person with the ten newest from the people they follow.
? What did the feed’s ten have more of?
= Anger
- Useful news ~ It may have had some. What stood out was something else.
- Posts by close friends ~ Those would have been in the other ten as well.
< Of all the feelings they asked about, anger went up the most.
> And people didn’t like the political posts it chose any better. The feed learns from what you stop for, and that isn’t always what you’d choose.
@predict false-fast false-news
Researchers looked at how news stories, some true and some false, were passed on at one site. They followed about 126,000 chains of sharing, over more than ten years.
? How did the false ones do?
= They were passed on more often
- They were passed on less often than true ones ~ You’d hope so. It went the other way.
- They were passed on about as often ~ There was a clear gap.
< They were about 70% more likely to be passed on, and they went further and faster.
> They seemed newer and more surprising. That’s easy to manage when it doesn’t have to be true.
@sure bots false-news
? In a study of ten years of sharing, false stories spread faster than true ones, and bots were the main reason.
= false
> With the bots taken out, the gap was still there. It was people passing them on.
@wrong everyone own
Your feed is full of people quitting their jobs to travel.
? Which thought mixes up the feed and the world?
- “I must have watched one of these to the end.” ~ Very likely. That’s how it learns.
- “Nobody posts ‘I went to work today’.” ~ Right. The usual thing doesn’t get posted.
= “Everyone’s quitting these days.”
- “How many people really do quit in a month?” ~ That’s a question with an answer, somewhere else.
> A feed is full of what makes people stop. Going to work doesn’t.
@all chosen own
? Which of these help to decide what you see next?
= How long you looked at the last one
= What people a bit like you stopped for
- Whether the last one was true ~ Mostly it can’t tell. It’s built to guess what you’ll stop for.
= What you opened yesterday
- Whether you felt better afterward ~ It sees your thumb. It can’t see that.
> You vote with your time, even while you’re grumbling at the screen.
@wrong go-look own
You want to know what people in your town think of the new library.
? What’s the best way to find out?
- Read the top posts about it ~ Those are the ones that got taps.
= Look for a survey of people picked by chance
- Count the hearts on the library’s own page ~ Those are people who follow the library.
- Wait for it to come up in your feed ~ If it comes up, it’ll be because someone’s mad.
> A feed brings you things. For a fair picture you have to go and get it.
@all take-back controls own
You’d like your feed to show you less of something.
? Which of these are likely to help?
= Scroll past it fast
= Tell it not to show an account that posts it
- Write an angry reply under it ~ That’s a stop, a tap and a minute. It counts as “more, please”.
= Follow a few things you do want
> It goes by what you do. Do more than one: on YouTube in 2022, blocking a channel like that stopped fewer than half of the unwanted videos, and “not interested” only about 1 in 9.
@wrong who-pays own
An app is free. It makes its money from ads.
? Which of these does it have the least reason to show you?
- A post you’ll argue with ~ An argument’s good for ten minutes, and some ads.
- A video that stops right before the best part ~ You’ll stay to find out.
- A surprise ~ Surprises stop thumbs.
= A line that says you’re all caught up
> More time is more ads. So when an app does tell you that you’re done, it’s giving something up.`,
  }),
  skill({
    id: 'logic.smooth', title: 'Smooth, sure and wrong', facts: 'confab court own',
    idea: 'A chatbot writes what’s likely to come next. Often that’s right. When it isn’t, it sounds just the same, so the tone tells you nothing. It can make up a book, a page and a quote, all very neat. Use it for what you can check yourself. For a fact that matters, go to the place where that fact lives.',
    hint: 'Where does this fact live? Look there, not at how sure it sounds.',
    example: `| You ask | Who wrote “The tide keeps its own books”?
| The chatbot | “R. Hale, The Long Shore, 1962, page 114.”
| You ask | Are you sure?
| The chatbot | “Yes. It’s on page 114.”
| The library’s list | No book by that name
> The page number made it feel checked. It was made up along with the rest.
> The second yes came from the same place as the first answer.`,
    items: `
@predict real-cases court
In 2023, two lawyers in New York gave a court papers that named old cases a chatbot had found. The judge couldn’t find the cases. The lawyers had asked the chatbot whether they were real.
? What had it said?
= That they were real
- That it wasn’t sure ~ That would have saved a lot of trouble.
- That it had made them up ~ It doesn’t keep track of that, so it can’t tell you.
< It said that they existed, and where to find them. The court fined the lawyers 5,000 dollars.
> Asking it again is asking the same source twice. A list of real court cases would have settled it in a minute.
@sure steps confab
? If a chatbot shows its steps one by one, its answer is right.
= false
> It can write neat steps that lead to a wrong answer. The good thing about steps is that you can check each one, so do.
@all makes-up confab
? Which of these can a chatbot make up, and sound sure of?
= The title of a book that doesn’t exist
= A link that goes nowhere
= A quote that somebody never said
- A page that you’ve opened and read yourself ~ That one you’ve seen with your own eyes.
> It writes what a good answer looks like. Titles, links and quotes are part of the look.
@all good-uses own
? In which of these can you tell right away if it’s wrong?
= It suggests ten names for your robot
= It finds the typo in your sentence
- It tells you which mushroom is safe to eat ~ You’d find out in the worst way.
= It writes a line of code, and you run it on a case you know
- It gives you the year an old bridge was built ~ 1911 and 1923 look equally good.
> Where you can see for yourself, it’s a fast helper. Where you can’t, it’s a rumor.
@wrong report-card own
| Claim in your report | Where it’s from
| Oak Lake is 40 feet deep | The state’s lake map
| It froze in May 1954 | “A chatbot told me”
| It has 11 kinds of fish | A 2024 count, linked
? Which line isn’t ready to hand in?
- Oak Lake’s depth ~ The state measures its lakes. That’s where the fact lives.
= The ice in May 1954
- The 11 kinds of fish ~ Somebody counted, and anyone can open the link.
> It may be right! Look in an old newspaper or a weather record, and then name that.
@wrong surest own
A chatbot gives you a date for a battle.
? What’s the best way to check it?
- Ask it how sure it is ~ It’ll write you a sentence about being sure. That isn’t a check.
- Ask it again in other words ~ If it’s wrong twice the same way, it looks right.
= Look it up in an encyclopedia
- See if it gave the exact day ~ Exact is easy to make up.
> You need a source that didn’t come out of the same machine.
@wrong tone-tells own
? Which is a good reason to trust an answer from a chatbot?
- “It didn’t say ‘maybe’.” ~ It’s just as smooth when it’s wrong.
- “It was long, clear and very well written.” ~ That’s the part it does best, right or wrong.
= “I read the page it named. It’s there.”
- “It answered at once.” ~ Fast is how it works. Fast isn’t a check.
> Then you aren’t trusting the chatbot at all. You’re trusting the page, and you’ve read it.
@wrong summary-miss own
You ask a chatbot to sum up a long article. The summary says: “The trial was a success.”
? Which would show you if that’s so?
= Reading the part with the results
- Asking for a shorter summary ~ It’ll leave out more, not less.
- Asking for a longer one ~ More words from the same place.
- Checking the summary for spelling mistakes ~ A wrong summary can be spelled perfectly.
> A summary can turn “a success in one of three towns” into “a success”. The results are often half a page.
@predict own-sum confab own
You ask a chatbot for the total of 48 prices. It writes “$1,312.60”, neat and to the cent. You add them yourself.
? Before you look: what can you say about its total?
= It may be off, however exact it looks
- It’s right, since computers can’t add wrong ~ A calculator adds. A chatbot may only write what a total tends to look like.
- It’s probably right to the dollar, at least ~ If it’s off, it can be off by any amount.
< Yours comes to $1,287.10. The neat cents were part of the look.
> For sums, use something that really adds. A chatbot that runs a program for it is fine, if you can see the program.
@choose half-right own
You know a lot about old bikes. You ask a chatbot about them, and two of its ten facts are wrong. Then you ask it about whales.
? What should you expect?
= Some mistakes there too, that you won’t spot
- No mistakes, since the whale answer looks fine ~ The bike answer looked fine too, to anyone else.
- All of it wrong ~ Eight of ten were right. It’s a mix, and that’s what makes it tricky.
- Fewer mistakes, since whales are well known ~ Maybe. You’d need to check a few to say so.
> Test it on something you know well. It tells you how much to check on things you don’t.
@order use-it own
You use a chatbot to help with a report on bridges.
? Put these in order.
+ Ask it for the main ideas, to know what to look for
+ List the facts you’d like to use
+ Find each one in a source of its own
+ Write it in your words, and name those sources
> It’s good at “where do I start?” It’s no good as the name at the bottom of the page.
@all check-first own
You have time to check three things in a chatbot’s answer.
? Which three?
= The number you’re going to quote
= The name of the study it leans on
= The thing that surprised you
- That it said hello ~ It did.
- The part you already know well ~ You’ve just checked that, by reading it.
> Check what would hurt the most if it’s wrong. That’s a short list.`,
  }),
  skill({
    id: 'logic.wrong-place', title: 'Right picture, wrong place', facts: 'sift image-check ai-eye drift own',
    idea: 'A picture can be real and still mislead: it’s from another day, or another town. A quote can be real, with the wrong name under it. Staring won’t tell you much. Search with the picture itself. Find its oldest copy, and read what it says there. Then look for something in it that can’t be here and now.',
    hint: 'Where did it first turn up? And what in the picture can’t be here and now?',
    example: `| Post | “Our river this morning!” and a flooded bridge
| Oldest copy found | 2016, on another country’s news page
| In the picture | Bare trees, and snow on the hills
| Here today | July
> The flood’s real. It just isn’t ours, and it isn’t this morning.
> Either clue would do. The trees took five seconds.`,
    items: `
@wrong snow-post own
| Post | “Snow in our town at nine this morning!!”
| Date | January 12
| In the picture | A snowy street, and a bank
| The sun | High up, with very short shadows
? Which of these gives it away?
- There’s a street in it ~ Every town has some.
- There’s a bank in it ~ Plenty of towns have one.
= The shadows are short
- The post has two exclamation points ~ People do that when it’s true, too.
> At nine on a winter morning the sun’s low and shadows are long. So it wasn’t taken when the post says.
@wrong plates own
| Post | “Crash on Highway 12 near us, right now”
| In the picture | Cars on the left side of the road
| Signs | In a language you can read
| Weather | Cloudy, as it is today
? You live where cars drive on the right. Which clue counts?
- The clouds ~ Clouds fit nearly anywhere, on nearly any day.
- The signs ~ Lots of countries share a language.
= The side of the road
- That it’s a highway ~ That fits the story. It can’t sink it.
> The crash may be real, and in another country. One thing that can’t be here is enough.
@predict by-eye ai-eye
In an online game, more than 12,500 people looked at pictures and said which were real photos and which were made by AI.
? How often were they right?
= About 62% of the time
- About 95% of the time ~ People feel this sure. They weren’t this good.
- About 10% of the time ~ That would take skill. You’d get half by guessing.
< About 62%. A coin gets 50%.
> So looking hard isn’t much of a test. Finding out where it came from is a better one.
@order search-it image-check sift
A picture in your feed looks too good to be true.
? Put these in order.
+ Stop, and don’t pass it on yet
+ Search with the picture itself, to find other copies
+ Open the oldest one you can find
+ Read what that page says it shows
> Most image searches will take a picture in place of words. It takes about a minute.
@choose moved-quote drift own
A clever line has a very famous name under it. You search the exact words, and the oldest copy you find is from 30 years after that person died.
? What’s most likely?
= Someone less famous said it
- They said it, and it took 30 years to get out ~ It happens. Then someone would say where it had been.
- It was never said by a living person ~ Somebody did. You’re reading it.
- The search is broken ~ It could miss something. It’s still the best evidence you have.
> Quotes drift from little-known people to famous ones. There’s even a name for it, Churchillian drift.
@wrong caption own
| The photo | A long line outside a shop
| Caption 1 | “Hundreds wait for new phone”
| Caption 2 | “Shop closes, crowds say goodbye”
| Caption 3 | “Free soup draws a line”
? Which of these could the photo prove by itself?
- That they want the new phone ~ The photo can’t show what they want.
- That the shop is closing ~ You’d need a sign, a date or a person to tell you.
= That many people stood there
- That the soup was free ~ Lines look the same for free things and expensive ones.
> A picture shows that something looked like this, once. The caption tells you the rest, so check the caption.
@all what-in-it image-check
You’re trying to find out where a photo was taken.
? What in the picture can help?
= A shop sign
= The shape of the hills behind the town
= The weather, if you know which day it was
- How many people liked it ~ That isn’t in the picture, and it doesn’t say where.
> Signs, skylines, plants, weather, which side the cars drive on. Any one of them can say “not here”.
@wrong cut-out own
A photo shows a mayor alone in a huge empty hall. Caption: “Nobody came.”
? Which would change what it means the most?
- A sharper copy of the same photo ~ You’d see the same empty chairs, better.
= The hall an hour later, full
- The name of the camera ~ Any camera can take it.
- The same photo in black and white ~ It would look sadder, and show the same.
> Ask what’s just outside the edge, and what happened just before and after.
@wrong shot own
Someone sends you a screenshot of a message that a shop is said to have posted.
? What’s the best check?
- See if the letters look like the shop’s ~ Anyone can use the same letters.
- Ask the sender if it’s real ~ They got it the same way you did.
- Zoom in on it ~ A made-up one looks fine up close.
= Look on the shop’s own page for it
> A screenshot is a picture of words, and anyone can type words. Go to where the words should be.
@all fine-to-pass own
? Which of these are fine to pass on as they are?
= A photo you took this morning, with the place and the day
= A cartoon that’s plainly a cartoon
- An old flood photo, marked “today” ~ It would scare someone for nothing.
- A sad picture, marked “I don’t know if it’s true, but share!” ~ Then it’ll be shared by everyone else who doesn’t know, too.
> “I don’t know if it’s true” is a good reason to look, and a poor reason to share.
@order wearing-off own
One photo, four captions.
? Put them in order, from the first copy to the last.
+ “Flood on Mill Road, May 2014. Photo by L. Ortiz.”
+ “Flood on Mill Road, May 2014.”
+ “Terrible flood!”
+ “Terrible flood in our town today!”
> First the name goes, then the place and the date. The last copy makes up new ones, and by then nobody can tell.
@wrong same-pic own
| Post A | “Oak Park after the picnic. Shame on the visitors!”
| Post B | “River Park after the concert. Shame on the fans!”
| Both | The same photo of a lawn covered in trash
? What do you know for sure?
- The visitors at the picnic left the trash ~ That’s what post A says. Post B says something else.
- The fans at the concert left the trash ~ That’s what post B says. Post A says something else.
= At least one of the captions is wrong
- The photo is a fake ~ It may be a real lawn, on a real bad day.
> One lawn can’t be in two parks. It may well be in neither. Look for the oldest copy.`,
  }),
] }
