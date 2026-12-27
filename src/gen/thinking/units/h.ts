// What a study can say, and what it can't: small groups that swing, luck, one
// study against many, "twice as likely", and who paid. The hospitals, the
// schools, the 100 studies done again and the review of who paid are real and
// have their sources. Every other study in here is made up.

import { count, good, num, opt, skill, type Unit } from '../../plain/kit.ts'
import { roughly, untied, whole } from '../slips.ts'

const PLACES = [
  ['Two cafés sell tea and coffee, and each customer is as likely to buy one as the other.', 'café', 'tea', 'days'],
  ['Two hospitals count births. A baby is about as likely to be a boy as a girl.', 'hospital', 'boys', 'days'],
  ['Two booths toss a coin for each visitor.', 'booth', 'heads', 'days'],
  ['Two schools ask students to pick a door, left or right. Both are equally popular.', 'school', 'left', 'days'],
] as const

export const STUDIES: Unit = { title: 'What a study can say', skills: [
  skill({
    id: 'logic.small', title: 'Small groups swing', facts: 'small-n schools own',
    idea: 'Toss a coin four times, and all heads won’t surprise you. Toss it 400 times, and you’d check the coin. Small groups land far from the usual just by luck, high and low. So the best places on a list are often small ones, and so are the worst. Before you copy whoever’s on top, ask how big they are.',
    hint: 'How many are in it? With only a few, luck can take it anywhere.',
    example: `| Classes in a reading contest | How many students
| The top three | 9, 11 and 8
| The middle | 28 to 33
| The bottom three | 10, 7 and 12
> Read only the top, and small classes look like the secret.
> Now read the bottom. They’re there as well. Being small is what lets them swing.`,
    make: {
      predict: [
        ['swing', (r) => {
          const [text, place, what, unit] = r.pick(PLACES), small = r.int(6, 10) * 2, big = small * r.int(5, 8), first = r.bool(), far = r.pick([true, true, false]), [a, b] = first ? [small, big] : [big, small]
          const A = `The ${place} with ${a}`, B = `The ${place} with ${b}`, wantA = (a < b) === far, two = 'About the same'
          return {
            scene: { text: [text], rows: [[`One ${place}`, `about ${a} a day`], [`The other ${place}`, `about ${b} a day`]] },
            ask: far ? `Over a year, which has more ${unit} with 70% or more ${what}?` : `Over a year, which has more ${unit} with between 40% and 60% ${what}?`,
            options: [wantA ? good(A) : opt(A, a < b ? 'It’s the one that swings, so it’s often outside of that.' : 'In a big group, luck evens out. It rarely gets that far.'), wantA ? opt(B, b < a ? 'It’s the one that swings, so it’s often outside of that.' : 'In a big group, luck evens out. It rarely gets that far.') : good(B), opt(two, 'The odds for each person are the same. For a whole day they aren’t.')],
            then: far ? `With ${small} a day, a few extra take it past 70%. With ${big}, it would take a great many.` : `With ${big} a day it’s nearly always close to half. With ${small} it’s often far off.`,
            why: 'The fewer there are, the further a day can land from half.',
          }
        }],
      ],
      number: [
        ['one-more', (r) => {
          const n = r.pick([4, 5, 10, 20, 25, 50, 100, 200]), [who, does] = r.pick([['players', 'made the shot'], ['shoppers', 'came back'], ['testers', 'liked it'], ['seeds', 'came up']] as const), x = r.int(1, n - 1)
          return {
            scene: { text: [`${x} of ${n} ${who} ${does}.`] }, ask: 'If one more had, how many percentage points higher would the share be?', num: count(100 / n, 'points', n === 200 ? 1 : 0),
            slips: [[1, 'One more person isn’t one more percent, unless there are 100.'], [Math.round((x + 1) / n * 1000) / 10, 'That’s the new share. How far did it move?']],
            why: `One of ${n} is ${num(100 / n)}%. ${n <= 10 ? 'A single one moves it a lot, so don’t lean on it.' : n >= 100 ? 'One more hardly moves it. That’s what a big group buys you.' : 'It takes a few to move it far.'}`,
          }
        }],
      ],
    },
    items: `
@predict hospitals small-n
A big hospital has about 45 births a day, and a small one about 15. Both count the days when more than 60% of the babies are boys.
? When people were asked which one counts more such days, what did most say?
= That they’d be the same
- The one with 45 births a day ~ About 1 in 5 said so. It has more babies, and each day is closer to half.
- The one with 15 births a day ~ That’s the right answer to the puzzle! Only about 1 in 5 gave it.
< 56% said “about the same”. The small one counts more.
> With 15 babies, a few extra boys are enough. The number per day is the one to look at, and it’s easy to read past.
@predict schools schools
In one state’s math results, the smallest 3% of schools made up 12% of the 50 best schools. That looks like a reason to build small ones.
? What did the 50 worst schools look like?
= They had many of the smallest, too
- They had none of the smallest ~ That’s what you’d expect if being small were the secret.
- They were mostly the biggest ~ In a big school, good and bad luck even out. It stays near the middle.
< 18% of them were among the smallest.
> A small school has few students, so a few strong or weak ones move its whole result.
@wrong tiny-town own
A town of 300 had the fewest flat tires per person in the state.
? Which reply goes wrong?
- “How was it last year?” ~ That would show whether it lasts.
- “Is the town with the most a tiny one too?” ~ The best question of all.
- “With 300 people, one nail changes the result.” ~ That’s how it swings.
= “Let’s find out what they do, and copy it.”
> First see whether there’s anything to copy. Next year another tiny town may be on top.
@choose stars own
Four noodle shops, and their ratings.
? You want a safe bet. Which one?
= 4.7 stars from 900 people
- 5.0 stars from 3 people ~ Three friends could do that.
- 4.8 stars from 6 people ~ One grumpy customer would take it down to about 4.3.
- 3.9 stars from 1,200 people ~ It’s a solid number, and it says the place is so-so.
> A bit less than perfect, from a crowd, beats perfect from a handful.
@wrong which-list own
Four lists of the towns in one state.
? Which list is most likely to have a tiny town at the top?
- Towns by how many dogs live there ~ More people, more dogs. A city wins that.
- Towns by miles of road ~ Big towns have more road.
- Towns by how many bakeries they have ~ Big towns have more of nearly everything.
= Towns by dogs per person
> “Per person” divides by a small number in a small town. A few extra dogs send it to the top, and a few fewer send it to the bottom.
@order surprise own
Someone tosses a coin that’s supposed to be fair, and gets 60% heads each time.
? From the least surprising to the most, put these in order.
+ 6 heads in 10
+ 30 heads in 50
+ 60 heads in 100
+ 600 heads in 1,000
> The first happens all the time: about 4 tries in 10 give 6 or more. With 1,000 tosses, you’d stop and look at the coin.
@all first-week own
In the first week of the season, a player makes 5 shots out of 6.
? What’s fair to say?
= They had a good week
= Their share will probably come down
- They’ll make about 83% this season ~ Six shots can’t promise that.
- It was only luck ~ You can’t know that from six shots either.
> Say it with the count in it: “5 of 6”. Then everyone can hear how small it is.`,
  }),
  skill({
    id: 'logic.luck', title: 'Could luck do that?', facts: 'pvalue own',
    idea: 'Someone calls red or black on ten cards and gets nine. Skill? Ask how often plain guessing would do as well. One time in 100, and it’s worth a second look. One time in three, and it means little. Then count the tries. If 100 people are guessing, somebody’s one-in-a-hundred day will likely turn up. That proves nothing about them.',
    hint: 'How often would guessing do as well? And how many people were guessing?',
    example: `| The claim | “I can tell the two colas apart.”
| The test | 5 cups, and they get 4 right
| Pure guessing gets 4 or 5 | 6 times in 32
> 4 out of 5 sounds like a gift. About one guesser in five does as well.
> Ask for ten more cups. A guesser gets 9 or 10 of those only about once in 90.`,
    make: {
      number: [
        ['all-right', (r) => {
          const [ways, k] = r.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [10, 2]] as const), chance = ways ** k
          return {
            scene: { text: [`A test has ${k} questions with ${ways} choices each. Someone knows nothing, guesses each one, and gets them all right.`] }, ask: 'That happens to 1 guesser in how many?', num: count(chance),
            slips: [[ways * k, `Only 1 in ${ways} gets the first one. Of those, only 1 in ${ways} gets the next. So multiply.`], [ways, 'That’s for one question.']],
            look: `Start with ${chance} guessers. How many get the first question right?`, why: `${Array(k).fill(ways).join(' × ')} = ${chance}. ${chance < 20 ? 'That’s common enough. Ask for more questions before you call it knowing.' : 'That’s rare, unless many people were guessing.'}`,
          }
        }],
        ['tally', (r) => {
          const ten = r.int(0, 1), nine = r.int(1, 2), eight = r.int(3, 6), seven = r.int(10, 13), six = r.int(18, 22), low = 100 - ten - nine - eight - seven - six, at = r.pick([7, 8, 9]), v = [ten, nine, eight, seven], n = v.slice(0, 11 - at).reduce((x, y) => x + y, 0)
          return {
            scene: { text: [`Someone gets ${at} of 10 cards right, red or black. To see what luck does, 100 people guess with their eyes shut.`], rows: [['5 or fewer right', String(low)], ['6 right', String(six)], ['7 right', String(seven)], ['8 right', String(eight)], ['9 right', String(nine)], ['10 right', String(ten)]] },
            ask: `What percent of the guessers did as well as ${at}, or better?`, num: count(n, '%'),
            slips: [[v[10 - at], `That’s only the ones with exactly ${at}. Anyone with more did as well, too.`], [100 - n, 'That’s the ones who did worse.']],
            why: `${v.slice(0, 11 - at).reverse().join(' + ')} = ${n}, out of 100. ${at === 7 ? 'Luck does this often, so 7 is no sign of skill.' : 'Luck does this seldom. It’s worth testing again.'}`,
          }
        }],
        ['crowd', (r) => {
          const k = r.int(3, 6), times = r.int(2, 9), n = 2 ** k * times
          return {
            scene: { text: [`${n} people each call ${k} coin tosses. Nobody has any gift for it.`] }, ask: `About how many will get all ${k} right?`, num: count(times),
            slips: [[0, 'With this many people guessing, some will.'], [n / 2, 'That’s after one toss. Keep going.']],
            why: `Half are left after each toss: ${Array.from({ length: k + 1 }, (_, i) => n / 2 ** i).join(', ')}. Meet one of those ${times} by themselves, and you’d think they had a gift.`,
          }
        }],
      ],
    },
    items: `
@wrong three-in-100 pvalue
A report says: “If the vitamin did nothing, a gap this big would turn up 3 times in 100.”
? Which reading is wrong?
- “Luck alone would seldom do this.” ~ That’s just what it says.
= “So it’s 97% certain that the vitamin works.”
- “It doesn’t say if the gap is a big one.” ~ Right. A tiny gap can be rare too, in a huge study.
- “Someone should try it again.” ~ Always a good idea.
> The 3 in 100 is about luck, in a world where the vitamin does nothing. How likely the vitamin is to work is another question, and it depends on what you knew before.
@choose significant pvalue
A report calls a result “statistically significant”.
? What does that tell you?
= Luck alone would seldom do that
- It’s big enough to matter to you ~ A tiny difference can be “significant” if enough people were in the study.
- It has been proved, once and for all ~ No single study does that.
- Experts voted that it’s important ~ Nobody votes. It comes out of a calculation.
> In everyday talk, “significant” means “it matters”. Here it’s only about luck.
@all twenty-pens own
A company tests whether pen color changes test scores. It tries 20 colors. One of them, green, comes out “better” by a gap that luck gives 1 time in 20.
? What’s fair to say?
= With 20 tries, one like that is about what luck brings
= Test green again, by itself
- Green pens raise scores ~ Then so would any color that had that day’s luck.
- The other 19 don’t matter ~ They’re why this one isn’t surprising.
> Ask how many things were tried. It’s the number the headline leaves out.
@wrong no-gap own
A test with 12 people finds no clear difference between two pillows.
? Which conclusion goes too far?
- “This test couldn’t tell them apart.” ~ That’s exactly what happened.
- “If there’s a difference, it’s probably not huge.” ~ A huge one would likely have shown, even with 12.
- “A bigger test might find one.” ~ It might.
= “So the two are equally good.”
> “We didn’t find it” and “it isn’t there” are two different sentences. With 12 people, you’d miss a lot.
@choose one-of-forty own
Forty people guess 5 coin tosses. One gets all 5.
? What’s the best next step?
= Give that one five new tosses
- Tell everyone about the gift ~ With 40 people, you’d expect about one by luck.
- Test the 39 others again ~ You’d get another lucky one or two, and be no wiser.
- Say that it was cheating ~ Nothing points to that. Luck covers it.
> Luck doesn’t follow anyone home. A gift would.
@order fair-test own
A friend says they can tell which of two cups has the expensive tea.
? Put a fair test in order.
+ Say how many cups there’ll be, and how many right would impress you
+ Check that a guesser would rarely get that many
+ Pour them out of sight, in a mixed order
+ Count every cup, the misses too
> If you choose the passing score afterward, you’ll choose the one they got.`,
  }),
  skill({
    id: 'logic.many', title: 'One study, or many', facts: 'replic pubbias pool own',
    idea: 'One study is one draw. The next may land higher, or lower, or find nothing. So don’t ask “Is there a study?” Ask “What do they say together?” Big, careful ones count for more. And dull results often stay in a drawer, so the pile you can see leans toward “it works”.',
    hint: 'What do they say together? Which ones are big? What might be in the drawer?',
    example: `| Tests of one running shoe | Result
| 20 runners | 6% faster
| 25 runners | 3% slower
| 30 runners | 4% faster
| 400 runners | 1% faster
| 500 runners | No difference
> The ad quotes the first line, and it’s true.
> The small ones jump around. The two big ones sit close to zero. That’s your best guess.`,
    make: {
      number: [
        ['pool', (r) => {
          const n = r.pick([20, 25, 40, 50]), big = r.pick([200, 300, 400, 500]), all = n + big, high = r.pick([80, 90, 100]), x = Math.round(n * high / 100), want = untied(() => r.int(48, 62), (w) => [Math.round(all * w / 100), all]), y = Math.round(all * want / 100) - x, low = whole(y, big), p = whole(x + y, all), plain = Math.round((x / n * 100 + y / big * 100) / 2)
          return {
            scene: { rows: [['Study', 'People', 'Got better'], ['A', String(n), String(x)], ['B', String(big), String(y)]] }, ask: 'Put the two together. What percent got better, to the nearest percent?', num: count(p, '%'),
            slips: [[plain, `That counts the ${n} people as much as the ${big}.`], [whole(x, n), 'That’s study A alone, the small one.']],
            why: `${x} + ${y} = ${x + y} of ${all} people is ${roughly(x + y, all)}. It lands near the big study’s ${low}%, since most of the people were in that one.`,
          }
        }],
        ['drawer', (r) => {
          const all = r.pick([20, 25, 40, 50]), yes = all === 40 ? 2 * r.int(2, 8) : r.int(3, Math.floor(all * 0.4)), shown = yes + r.int(1, 3), p = whole(yes, all)
          return {
            scene: { text: [`${all} studies tested the same memory game. ${shown} were printed, and ${yes} of those say it works. The others found nothing, and were never printed.`] }, ask: `Of all ${all} studies, what percent say it works?`, num: count(p, '%'),
            slips: [[whole(yes, shown), 'That’s out of the printed ones. It’s what a reader would think.'], [whole(shown, all), 'That’s the share that got printed.']],
            why: `${yes} of ${all} is ${roughly(yes, all)}. A reader sees ${yes} of ${shown}, ${roughly(yes, shown)}, and has no way to know about the rest.`,
          }
        }],
      ],
    },
    items: `
@predict done-again replic
A large group of researchers took 100 psychology studies and did each one over. Of the first ones, 97% had found a clear result.
? How many of the second ones did?
= About 36%
- About 90% ~ That’s what many people expected.
- About 65% ~ It was lower still.
< 36%. And the effects were less than half as big, on average.
> It doesn’t prove that the others were false. It does show that one study, by itself, is a first word, with more to come.
@wrong not-again replic
A study found that chewing gum speeds up reading. Someone repeats it and finds nothing.
? Which reply goes too far?
- “Now I’m less sure than I was.” ~ That’s the right size of step.
- “Did they do it the same way?” ~ A good question. Small changes can matter.
= “The first team made it up.”
- “A third try would help.” ~ It would, and a big one most of all.
> Honest studies miss, and honest studies get lucky. You don’t need a villain to explain two different results.
@choose best-source own
You want to know if a certain warm-up works.
? Which would you read first?
= A summary of all 14 tests of it
- The newest test, from last month ~ New is one more draw. It isn’t the last word.
- The test that found the biggest effect ~ That’s the one most likely to have had luck on its side.
- The test that’s been shared the most ~ People share what’s fun, not what’s solid.
> Someone has already laid them side by side. Then you can see what’s usual, and which one is odd.
@all lean pubbias
? Why can the printed studies lean toward “it works”?
= Journals like results that say something new
= Researchers may not bother to write up a dull one
- Studies that find nothing are badly done ~ Some of the best ones find nothing.
- It’s against the rules to print a “no” ~ It’s allowed. It just happens less.
> Nobody has to lie. If only the lucky ones get out of the drawer, the pile’s wrong all the same.
@all plan-first pubbias
Some researchers have to put their plan in a public list before they start.
? What does that help you see?
= Which studies were begun and never printed
= Whether they measured what they said they would
- Whether the result is true ~ A study can follow its plan and still be unlucky.
- How clever the researchers are ~ It isn’t about that.
> It’s a list of what’s in the drawer.
@wrong give-up own
One study says that naps help memory. Another says they don’t.
? Which reply gives up too soon?
- “How many people were in each?” ~ Good. One may be worth a lot more.
- “Did they mean the same kind of nap?” ~ Good. Ten minutes isn’t two hours.
- “Has anyone looked at all of them together?” ~ Good. That’s the best place to go.
= “They can’t agree, so nobody knows anything.”
> Two that differ are normal. They’re two draws from one bowl.
@order weight own
? From the one that should move you least to the one that should move you most, put these in order.
+ One person’s story about it
+ One test with 20 people
+ One test with 2,000 people, sorted by coin toss
+ A dozen big tests that mostly agree
> A story shows that it can happen. The dozen show what usually does.`,
  }),
  skill({
    id: 'logic.times-what', title: '“Twice as likely” as what?', facts: 'risk own',
    idea: '“Twice as likely” sounds big. Twice what? From 1 in 10,000 it only gets to 2. From 3 in 10 it gets to 6 in 10, and you’d notice. A “times” or a “percent more” means little without the number it started from. So turn it into people: out of 1,000, how many before, and how many after?',
    hint: 'Out of 1,000 people, how many before? How many after?',
    example: `| Ad | “Blue helmets cut bee stings by half!”
| White helmets | 2 stings in 1,000 rides
| Blue helmets | 1 sting in 1,000 rides
> “By half” is true. So is “one fewer sting in 1,000 rides”.
> The ad picked the one that shouts.`,
    make: {
      number: [
        ['extra', (r) => {
          const of = r.pick([1000, 10_000]), base = r.pick([10, 20, 40, 60, 80]), up = r.pick([10, 20, 25, 30, 50, 75]), more = base * up / 100, [who, what] = r.pick([['riders', 'get a flat'], ['phones', 'crack'], ['bags', 'get lost'], ['kites', 'tear']] as const), ok = Number.isInteger(more) ? up : 50, add = base * ok / 100
          return {
            scene: { text: [`In a normal month, ${base} of every ${num(of)} ${who} ${what}. A headline says that in windy months it’s “${ok}% more likely”.`] }, ask: `Out of ${num(of)}, how many more is that?`, num: count(add),
            slips: [[of * ok / 100, `That’s ${ok}% of everyone. It’s ${ok}% of the ${base}.`], [base + add, 'That’s how many in all. How many more?'], [ok, `It’s ${ok} percent of ${base}, not ${ok}.`]],
            why: `${ok}% of ${base} is ${add}. So it goes from ${base} to ${base + add}, out of ${num(of)}.`,
          }
        }],
        ['headline', (r) => {
          const a = r.pick([2, 4, 10, 20]), k = r.pick([1, 1.5, 0.5, 2]), b = a * (1 + k), pct = k * 100
          return {
            scene: { rows: [['With the old lock', `${a} bikes in 1,000 stolen`], ['With the cheap lock', `${num(b)} bikes in 1,000 stolen`]] }, ask: 'A headline wants it to sound big. The risk with the cheap lock is how many percent higher?', num: count(pct, '%'),
            slips: [[(b - a) / 10, `That’s in points: from ${num(a / 10)}% to ${num(b / 10)}%. It’s honest, and it wouldn’t make a headline.`], [b - a, 'That’s how many more bikes in 1,000. Compare it with where it began.']],
            look: `It went up by ${num(b - a)}. What part of ${a} is that?`, why: `${num(b - a)} more on top of ${a} is ${pct}% higher. It’s also ${num(b - a)} more ${b - a === 1 ? 'bike' : 'bikes'} in 1,000. Both are true, and the count is the one that helps you choose.`,
          }
        }],
      ],
      predict: [
        ['saves-more', (r) => {
          // Mostly the small cut in the common one wins. Sometimes the big cut does, where both are common enough.
          const close = r.bool(0.35), rare = close ? r.int(4, 8) * 10 : r.pick([1, 2, 4]), often = close ? r.int(10, 14) * 10 : r.int(2, 6) * 50, cut = close ? 10 : r.pick([10, 20]), big = r.pick([50, 100].filter((x) => rare * x % 100 === 0)), a = rare * big / 100, b = often * cut / 100, flip = r.bool(), [x, y] = r.pick([['jams', 'smudges'], ['lost bags', 'late bags'], ['burned loaves', 'flat loaves']] as const)
          const A = `The one that cuts ${x} by ${big}%`, B = `The one that cuts ${y} by ${cut}%`, one = a > b ? good(A) : opt(A, `${big}% of ${rare} is ${a}. What’s ${cut}% of ${often}?`), two = a > b ? opt(B, `${cut}% of ${often} is ${b}. What’s ${big}% of ${rare}?`) : good(B)
          return {
            scene: { rows: [[`${x[0].toUpperCase()}${x.slice(1)}`, `${rare} in every 1,000`], [`${y[0].toUpperCase()}${y.slice(1)}`, `${often} in every 1,000`]], text: ['You can buy one of two fixes. One of either costs you about as much trouble as one of the other.'] }, ask: 'Which one saves you more trouble?', options: flip ? [two, one] : [one, two],
            then: `One saves ${a} in 1,000. The other saves ${b}.`, why: a > b ? 'This time the bigger percent wins. You only know once you’ve turned both into counts.' : 'A small cut in something common can beat a huge cut in something rare.',
          }
        }],
      ],
    },
    items: `
@all same-fact risk
With a new brake, bike crashes go from 4 in 1,000 trips to 3 in 1,000.
? Which of these say the same thing?
= Crashes are down 25%
= One fewer crash in every 1,000 trips
= Trips with no crash go from 996 to 997 in 1,000
- Crashes are down 75% ~ Three quarters of them are left. One quarter is gone.
> Three true ways to put it, and they don’t feel the same at all. Ask for the one with the counts.
@wrong points risk
The share of people who bike to work went from 10% to 15%.
? Which line has it wrong?
- It went up 5 percentage points. ~ 15 − 10 is 5. That’s what points are.
- It went up by half. ~ 5 is half of 10.
= It went up 5 percent.
- For every two bikers before, there are three now. ~ 10 to 15 is 2 to 3.
> 5% more than 10% would be 10.5%. Points and percents get mixed up all the time.
@choose ask-first own
“People who skip breakfast are 40% more likely to lose their keys!”
? What’s the first thing to ask?
= “How many lose them if they do eat it?”
- “Why 40 and not 50?” ~ Somebody counted, let’s hope. The number isn’t the trouble.
- “What did they have for breakfast?” ~ It might matter later. First find out if there’s anything to explain.
- “Who loses their keys at my house?” ~ That’s a very small study.
> 40% more than 1 in 1,000 is nothing much. 40% more than 1 in 3 is a lot of keys.
@order real-size own
A headline and a starting number go together.
? In people out of 1,000, put these from the smallest change to the biggest.
+ “Twice as likely!” It was 1 in 10,000
+ “Up by half!” It was 4 in 1,000
+ “Up 10%.” It was 100 in 1,000
+ “Up 5%.” It was 600 in 1,000
> They come to 0.1, 2, 10 and 30 in 1,000. The loudest headline has the smallest change.
@wrong switch own
An ad for a tooth gadget says: “Cuts stains by 50%! Side effects in only 1 in 100.”
? Which reply spots the trick?
- “50% is a lot more than 1, so that’s good.” ~ They aren’t the same kind of number, so you can’t compare them yet.
- “Is it hard to clean?” ~ Good to know, and it isn’t what’s odd about the ad.
- “Half is a lot of stains.” ~ Half of how many, though?
= “Why a percent here and a count there?”
> The good news gets the kind of number that sounds big. The bad news gets the kind that sounds small. Ask for both in the same kind.`,
  }),
  skill({
    id: 'logic.who-paid', title: 'Who paid, and what got counted', facts: 'sponsor pubbias own',
    idea: 'Money doesn’t make a study false. It makes some things likelier: a weak rival, an easy thing to measure, a dull result on page 9. So find out who paid. Then look where a lean would show. What was it compared with? What did they plan to measure? Is that what the headline’s about?',
    hint: 'Compared with what? Measured what? And is it what they’d planned to measure?',
    example: `| The study | A new pillow and sleep. Its maker paid.
| The plan | Measure hours of sleep
| Page 9 | Hours of sleep: no change
| Page 1 | “Mornings felt 12% better!”
> Every number here is true.
> The thing they set out to measure didn’t move. It’s on page 9.`,
    items: `
@predict quarter sponsor
Researchers put together many studies of drugs and medical devices. The maker had paid for some of them.
? How did those come out, next to the others?
= Good results about a quarter more often
- Good results just as often ~ There was a gap, and it kept showing up.
- Good results in every single case ~ Far from it. Plenty of them found nothing good.
< Good results 1.27 times as often, and good conclusions 1.34 times as often.
> That’s a lean, not a rule. It’s a reason to look closely, and a study’s still worth reading.
@wrong weak-rival own
Four ways to test a new glass cleaner.
? Which one tells you least about whether to buy it?
- Against the one you use now ~ That’s the choice you really have.
- Against soap and water ~ That’s cheap, and it might win.
= Against not cleaning at all
- Against the best-selling one ~ That’s a real rival.
> Nearly anything beats nothing. If the rival’s weak, a win doesn’t say much.
@all page-nine own
A study looks great on page 1.
? Where would you look for a lean?
= What it was compared with
= Who was left out, and why
= Whether the plan named another thing to measure
- How many pages it has ~ Long or short, it can lean.
> Three places, and it takes about five minutes. You may find nothing, and then the study’s worth more to you.
@wrong stand-in own
A shoe ad says: “Proven to make you faster.”
? Which test was about that?
- Runners said they felt lighter ~ Feeling light is nice. It isn’t a time.
- The sole gave back more energy in a machine ~ Machines don’t get tired. Did anyone run?
- Runners used less oxygen at a slow jog ~ That’s closer. It still isn’t a race.
= Runners’ times over a mile, in both shoes
> The others measured a stand-in: something easier to get that might go along with speed.
@all stand-ins own
You want to know if a study app helps people learn.
? Which of these only stand in for that?
= Minutes spent in the app
= How many liked it
- What they still know a month later ~ That’s the thing itself.
= Days in a row that they opened it
> Stand-ins are easy to count, so they get counted. Ask how the real thing went.
@choose two-sides own
Two studies of the same tire. The tire’s maker paid for one, and its rival paid for the other. They disagree.
? What’s the fairest way to go on?
= Ask the same questions of both
- Throw them both out ~ Then you’ve lost two studies, and one may be very good.
- Believe the one with more pages ~ Length won’t tell you which one leans.
- Take the middle of the two ~ One of them may just be right.
> What did each compare it with? What did each measure? One will usually hold up better.
@choose says-so own
A study says on its first page that a tea company paid for it.
? What does that tell you?
= Something fair to weigh, told openly
- That the result is wrong ~ It could be right. You’d have to look at how it was done.
- That the result is right, since they’re honest ~ Honest about the money isn’t the same as right about the tea.
- Nothing, since someone always pays ~ Someone does. It matters who.
> The ones to worry about are the ones that don’t say.
@wrong switched pubbias own
| The plan | Count how many cups people sell
| The result | Cups sold: no change
| The report | “Customers smiled 30% more!”
? Which sentence would be the honest headline?
- “Customers smiled 30% more.” ~ It’s true, and it isn’t what they set out to find.
- “A big success for the new sign.” ~ By their own plan, it wasn’t.
= “The new sign didn’t sell more cups.”
- “More research is needed.” ~ That may be so. It leaves out what they found.
> Measure ten things and one will look good. That’s why the plan comes first.
@all other-leans own
Nobody with something to sell paid for the study.
? What else could make it lean?
= The writer has a book out saying the same thing
= The writer has believed it for 20 years
- The writer says how it was done, step by step ~ That helps you check it.
- The writer lists what might be wrong with it ~ A good sign. It’s hard to do.
> Wanting to be right can pull as hard as money.
@all free-phone own
Someone reviews a phone that they got for free.
? What makes the review worth more?
= It says at the top that the phone was a gift
= It names two things that are bad about it
= People who paid for theirs say much the same
- The reviewer has a million followers ~ That tells you what the review’s worth to the maker.
> A free phone doesn’t make it false. It’s a reason to look for a second view.
@order nearest own
“This snack bar helps you run farther.”
? Put these from the test that’s furthest from that claim to the one that’s nearest.
+ How many people like the wrapper
+ How strong people say they feel after eating it
+ How far they run on a machine in a lab
+ How far they run on their usual road, with it and without
> The first is easy to count. The last is what you were promised.
@order read-it own
You’re handed a study that a company is proud of.
? Put these in order.
+ Find what it set out to measure
+ Find the result for that very thing
+ Check what that result was compared with
+ Then read the headline
> Read the headline first, and you’ll find it everywhere in the text.`,
  }),
] }
