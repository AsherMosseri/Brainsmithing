// Sentences that hold together: where one ends, the marks inside it, verbs,
// pronouns, linking words, and notes put to a goal. The made questions draw on
// short lists of clauses and pairs, each typed a second time in check.ts.

import { count, good, opt, skill, type Unit } from '../../plain/kit.ts'
import { apart } from '../help.ts'

/** Whole sentences that can’t take in the words after them. */
const CLAUSES = ['the kettle whistled', 'the lights went out', 'a dog barked twice', 'rain fell all night', 'the bus was late', 'my shoes got wet', 'nobody laughed', 'the door swung open', 'the soup was cold', 'our tent fell down', 'the crowd cheered', 'the last train left'] as const
const LEANING = ['when the bell rang', 'because the wind was strong', 'after the show ended', 'although it was June'] as const

const up = (s: string): string => s[0].toUpperCase() + s.slice(1)

/** What stands at the front, one of it or more, and what comes between it and its verb. */
const HEADS = [
  ['The box', 'The boxes', 'of old letters'], ['The key', 'The keys', 'to the two sheds'], ['The color', 'The colors', 'of the curtains'], ['The list', 'The lists', 'of names'], ['The path', 'The paths', 'between the houses'],
  ['The price', 'The prices', 'of the tickets'], ['The bridge', 'The bridges', 'over the rivers'], ['The noise', 'The noises', 'from the machines'], ['The box', 'The boxes', 'by the door'], ['The key', 'The keys', 'to the front gate'], ['The path', 'The paths', 'behind the school'], ['The list', 'The lists', 'on the wall'],
] as const
const VERBS = [['is', 'are', 'new'], ['was', 'were', 'a surprise'], ['has', 'have', 'changed since May'], ['seems', 'seem', 'odd to me']] as const

const THINGS = [
  ['The jar of pickles is full, so hold ____ with both hands.', 'it', 'jar'], ['The keys to the shed were gone until Mia found ____.', 'them', 'keys'], ['The bag of apples has a hole, so don’t put sand in ____.', 'it', 'bag'],
  ['The wheels of the cart wobbled, so we tightened ____ one by one.', 'them', 'wheels'], ['The box of crayons was open, so I closed ____.', 'it', 'box'], ['The strings on the guitar are old, so I’ll change ____ one at a time.', 'them', 'strings'],
  ['The stack of plates is ten high, so don’t make ____ any taller.', 'it', 'stack'], ['The pages of the book were loose, so I glued ____ back in.', 'them', 'pages'], ['The list of songs is one long page, so fold ____ in half.', 'it', 'list'], ['The doors of the van stuck, so we took ____ off one by one.', 'them', 'doors'],
] as const

type Tie = 'against' | 'result' | 'example' | 'adding'
/** Two sentences, and how the second goes with the first. The last word is a note on what they do. */
const TIES: readonly (readonly [first: string, second: string, tie: Tie, why: string])[] = [
  ['The violin cost more than the car.', 'nobody locked the room it was kept in.', 'against', 'You’d expect a lock on something so costly.'],
  ['The bread looked burnt.', 'it was the best we’d had all week.', 'against', 'Burnt bread isn’t what you’d expect to like.'],
  ['The map was torn and out of date.', 'it got us to the lake.', 'against', 'You’d expect a map like that to let you down.'],
  ['The team had never practiced together.', 'they played as if they’d known each other for years.', 'against', 'You’d expect strangers to play like strangers.'],
  ['The bridge was closed for repairs.', 'the bus had to go the long way around.', 'result', 'The bus went around because the bridge was closed.'],
  ['The clock in the hall ran ten minutes fast.', 'the whole class got to lunch early.', 'result', 'They were early because the clock was fast.'],
  ['The cook left out the baking powder.', 'the cake came out as flat as a plate.', 'result', 'The cake was flat because the powder was missing.'],
  ['Nobody had watered the plants since June.', 'only the cactus was still green.', 'result', 'The rest dried up because nobody watered them.'],
  ['Not every berry is sweet.', 'a cranberry can make your whole face fold.', 'example', 'A cranberry is one berry that isn’t sweet.'],
  ['Birds nest in odd places.', 'one pair raised its chicks in a traffic light.', 'example', 'A traffic light is one odd place.'],
  ['Small habits save a cook a lot of time.', 'hanging the knives in one spot means never hunting for them.', 'example', 'Hanging up the knives is one small habit.'],
  ['People measure things in strange ways.', 'my uncle gives every distance in songs.', 'example', 'Counting in songs is one strange way.'],
  ['The new lamp is easy on the eyes.', 'it folds flat.', 'adding', 'They’re two good things about one lamp, and neither explains the other.'],
  ['The trail is closed to cars.', 'it’s closed to bikes.', 'adding', 'They’re two rules, one after the other.'],
  ['The cabin has no heat.', 'the nearest shop is an hour away.', 'adding', 'They’re two drawbacks of one cabin.'],
  ['The seats in the hall are hard.', 'the screen is too small.', 'adding', 'They’re two complaints about one hall.'],
]
const LINKS: Readonly<Record<Tie, readonly string[]>> = { against: ['Even so', 'However', 'Nevertheless'], result: ['As a result', 'Therefore', 'For this reason'], example: ['For example', 'For instance'], adding: ['In addition', 'What’s more', 'Besides that'] }
const SAYS_OF: Readonly<Record<Tie, string>> = { against: 'That says you wouldn’t expect what comes after it.', result: 'That says one thing made the other happen.', example: 'That calls what follows one case of what came before.', adding: 'That only adds one more thing to a list.' }

export const SENTENCES: Unit = { title: 'Sentences that hold together', skills: [
  skill({
    id: 'sat.ends', title: 'Where one sentence ends', facts: 'canal saguaro own',
    idea: 'Look for each part that could stand alone. It says who or what, and what they did. Two such parts need a strong join: a period, a semicolon, or a comma with a word like “and”, “but” or “so”. A comma by itself is too weak. “However” isn’t strong enough either.',
    hint: 'Could each side stand alone? Then a comma by itself is too weak between them.',
    example: `The crew had painted all summer, the bridge still wasn’t done.
> Both sides of the comma can stand alone. So the comma is too weak.
> A period or a semicolon would hold them. So would a comma with “but”.
> There’s one more way. “Though the crew had painted all summer” can’t stand alone, so then a comma is enough.`,
    make: {
      number: [
        ['how-many', (r) => {
          const k = r.int(2, 4), cs = r.shuffle(CLAUSES).slice(0, k), lean = r.bool(0.65) ? r.pick(LEANING) : '', at = r.int(0, k - 1), out = cs.map((c, i) => (lean && i === at ? `${c} ${lean}` : c))
          return { scene: { text: [`Someone typed this with no marks: “${out.join(' ')}”`] }, ask: 'How many whole sentences are in it, once the marks go in?', num: count(k, 'sentences'), slips: apart(k, [...(lean ? [[k + 1, `“${up(lean)}” can’t stand alone. It goes with the part beside it.`] as const] : [[k + 1, 'Say each one out loud as a sentence of its own. One of yours is missing who, or what they did.'] as const]), [1, 'It only looks like one, because the marks are gone.']]), why: `${cs.map((c) => `“${up(c)}”`).join(', ')}: that’s ${k}.${lean ? ` “${up(lean)}” leans on one of them.` : ''}` }
        }],
      ],
      wrong: [
        ['weak-join', (r) => {
          const [a, b, c, d, e, f, g, h] = r.shuffle(CLAUSES), lean = r.pick(LEANING), off = r.pick([
            [`${up(a)}, ${b}.`, 'Each side of that comma can stand alone, so the comma is too weak.'],
            [`${up(a)}, however ${b}.`, '“However” can’t join two sentences. It needs a period or a semicolon in front.'],
            [`${up(lean)}.`, 'It leans on something that never comes: what happened then?'],
          ] as const)
          const fine = [opt(`${up(c)}, and ${d}.`, 'A comma with “and” is strong enough to join two.'), opt(`${up(e)}; ${f}.`, 'A semicolon can join two that could stand alone.'), opt(`${up(LEANING.find((x) => x !== lean)!)}, ${g}.`, 'The part up front leans on the rest, so a comma will do.'), opt(`${up(h)}.`, 'It’s short, and it’s whole.')]
          const lines = r.shuffle([good(off[0]), ...r.shuffle(fine).slice(0, 3)])
          return { ask: 'Which one doesn’t hold together as it stands?', options: lines, why: off[1] }
        }],
      ],
    },
    items: `
@choose dig canal
The Erie Canal took eight years to dig ____ it opened in 1825.
? What goes in the blank?
= A semicolon
- A comma ~ Each side can stand alone, so a comma is too weak.
- Nothing at all ~ Then two whole sentences run into each other.
- A comma and “although” ~ That would say the opening is a surprise after the digging.
> “It opened in 1825” is a whole sentence, short as it is.
@choose however own
The first boat leaked ____ however, nobody wanted to say so.
? What goes in the blank?
= A semicolon
- A comma ~ “However” can’t join two sentences, even with a comma on each side.
- Nothing at all ~ Two sentences would run together.
- A comma and “and” ~ “And however” is one linking word too many.
> Take “however” out: “The first boat leaked. Nobody wanted to say so.” There are two sentences, so they need a strong join.
@choose although saguaro
Although a saguaro can live for 150 years ____ it may be only an inch and a half tall when it’s eight.
? What goes in the blank?
= A comma
- A period ~ “Although a saguaro can live for 150 years” would be left hanging.
- A semicolon ~ Both sides of a semicolon have to be able to stand alone.
- A comma and “but” ~ “Although” has done the joining. “But” would do it twice.
> “Although” makes the front part lean on the rest. Then a comma is enough.
@all whole own
? Which of these hold together as they stand?
= Although it rained, we stayed.
= We stayed; it rained anyway.
= Stay here.
- Although it rained all night and the tent leaked. ~ “Although” promises more, and it never comes.
- The rain stopped, we packed. ~ A comma can’t hold two whole sentences together.
> Length has nothing to do with it. “Stay here” is whole, since the “you” is understood.
@all bus-walked own
The bus was late ____ we walked.
? Which could go in the blank?
= A comma and “so”
= A semicolon
= A period, with a capital for “We”
- A comma ~ Too weak: each side can stand alone.
- The word “therefore” ~ “Therefore” can’t join two sentences without a stronger mark in front.
> All three are right. They sound different: the period is the blunt one.
@sure long own
? If a sentence is very long, it’s a run-on.
= false
> A run-on is two sentences with too weak a join, or none. “It rained we stayed” has only four words.`,
  }),
  skill({
    id: 'sat.inside', title: 'Marks inside a sentence', facts: 'hokulea own',
    idea: 'Some words can be lifted out, and the sentence still stands. Put a matching mark on each side: two commas, two dashes or two parentheses. A colon points to what comes next. It needs a whole sentence in front. Never put just one comma between a doer and its verb.',
    hint: 'Lift the words out. If the rest still stands, they need a matching mark on each side.',
    example: `The clock, which the whole town set its watches by was eleven minutes slow.
> Lift out the middle: “The clock was eleven minutes slow.” That stands.
> So the middle needs a mark at each end. There’s a comma after “clock” and none after “by”.
> Two dashes would do as well. One comma and one dash wouldn’t.`,
    items: `
@choose navigator hokulea
Mau Piailug ____ a navigator from the island of Satawal, guided the canoe by the stars.
? What goes in the blank?
= A comma
- A dash ~ The words end with a comma, and the two marks have to match.
- Nothing at all ~ Then only one side of the lifted-out part is marked.
- A semicolon ~ What’s in front of it couldn’t stand alone.
> Lift out “a navigator from the island of Satawal”, and the rest still stands. So it has a comma on each side.
@choose shells-verb own
The shells that the crabs had left behind on the wet sand ____ were gone by morning.
? What goes in the blank?
= Nothing at all
- A comma ~ It would cut the shells off from what happened to them.
- A colon ~ What’s in front isn’t a whole sentence.
- A semicolon ~ Neither side could stand alone.
> It’s a long way from “the shells” to “were”. You might take a breath there. The sentence doesn’t need a mark.
@choose one-thing own
The wagon carried only one thing ____ books.
? What goes in the blank?
= A colon
- A semicolon ~ “Books” can’t stand alone as a sentence.
- Nothing at all ~ “One thing books” runs together.
- A comma and “and” ~ Then the books would be a second thing.
> “The wagon carried only one thing” is whole, and it makes you ask what. A colon answers.
@number two-commas hokulea
Hōkūleʻa which carried no instruments reached Tahiti in 1976.
? How many commas are missing?
= 2 commas
- 1 ~ The part in the middle has two ends. Mark both.
- 0 ~ Lift out “which carried no instruments”. The rest still stands.
> “Hōkūleʻa, which carried no instruments, reached Tahiti in 1976.” The name already says which canoe, so the rest can be lifted out.
@number no-commas own
Everyone who forgot a raincoat stood under the one tree by the gate.
? How many commas are missing?
= 0 commas
- 2 ~ Lift out “who forgot a raincoat”, and it says that everyone stood there. That isn’t so.
- 1 ~ That would come between “everyone” and “stood”.
> “Who forgot a raincoat” tells you which people. You can’t lift it out, so it gets no marks.
@number list own
We packed a tent a stove two maps and a kettle.
? Say you put a comma before “and” as well. How many commas does it need?
= 3 commas
- 2 ~ That leaves out the one before “and”.
- 4 ~ None goes after “packed”: the list is what was packed.
> “A tent, a stove, two maps, and a kettle.” There are four things, with three gaps between them.
@number apostrophes own
The teams two captains said that its the refs call.
? How many apostrophes are missing?
= 3 apostrophes
- 2 ~ There’s the team’s, the ref’s, and one more that stands for a missing letter.
- 4 ~ “Captains” is only more than one captain. Nothing belongs to them here.
> The team’s two captains, it’s for “it is”, and the ref’s call.
@all pairs own
The bell ____ cracked since 1840 ____ still rings.
? Which could fill the two blanks?
= Two commas
= Two dashes
= Two parentheses
- A comma and a dash ~ The two have to match.
- Two semicolons ~ A semicolon goes between parts that could stand alone.
> Commas are the quiet pair, dashes are the loud one, and parentheses whisper.
@all marked-right own
? Which of these are marked right?
= My friend Omar, who fixes clocks, lives here.
= It needs two things: oil and time.
- The clock that Omar fixed, stopped again. ~ The comma cuts the clock off from what it did.
- It needs: oil, time and luck. ~ “It needs” isn’t whole, so a colon can’t follow it.
> Try the test each time. What can be lifted out? And is the part in front of the colon whole?
@wrong kite own
? Which line has a mark missing?
- The kite, a red one, was mine. ~ “A red one” has a comma on each side.
- It had one fault: it hated wind. ~ What’s in front of the colon is whole.
= My brother, who had built it said nothing.
- We flew it anyway. ~ There’s nothing to lift out.
> Lift out “who had built it”. It needs a comma after “it” to match the one after “brother”.
@wrong hole own
? Which line has a mark it shouldn’t have?
= The reason that the boat sank, was a hole.
- The hole was small. ~ It’s short, and it needs nothing.
- It was, my aunt said, the size of a pea. ~ “My aunt said” can be lifted out, and it’s marked on both sides.
- Small holes win: water has all day. ~ The front is whole, and the colon points to why.
> “The reason that the boat sank” is the doer, and “was” is its verb. A single comma can’t come between them.
@sure breath own
? A comma goes wherever you’d take a breath.
= false
> You might breathe in the middle of “The shells on the wet sand were gone”. It takes no comma. Ask what can be lifted out.`,
  }),
  skill({
    id: 'sat.verbs', title: 'A verb and its owner', facts: 'wagon pony own',
    idea: 'A verb goes with its owner, not with the word beside it. In “the box of keys is heavy”, it’s the box that’s heavy. So cross out what stands between them, and read it again. Time has to hold as well. A story told in the past stays in the past. Change only where the time really changes.',
    hint: 'Cross out what stands between the verb and its owner. Then read the two together.',
    example: `The speed of the winds that cross these deserts ____ every spring.
| rises | One thing does it
| rise | Several things do it
> “Deserts” and “winds” are nearer to the blank, and both are more than one.
> Cross out “of the winds that cross these deserts”. What’s left is “The speed ____ every spring.”
> A speed is one thing, so it rises.`,
    make: {
      word: [
        ['owner', (r) => {
          const [a, b, of] = r.pick(HEADS), many = r.bool(), head = many ? b : a, [one, more, rest] = r.pick(VERBS), right = many ? more : one, other = many ? one : more
          return { scene: { text: [`${head} ${of} ____ ${rest}.`] }, ask: `Type “${one}” or “${more}”.`, words: [right], slips: [[other, `Cross out “${of}”. What’s left is “${head}”.`]], why: `“${head} ${right} ${rest}.” The words “${of}” don’t change that.` }
        }],
      ],
    },
    items: `
@choose reached wagon
The first book wagon, pulled by horses and lined with shelves, ____ readers who lived far from town.
? Which fits the blank?
= reached
- reaching ~ Then the wagon has no verb, and the sentence never gets going.
- to reach ~ That says what it was for. The sentence still needs a verb.
- having reached ~ That leads up to something else, and nothing else comes.
> Cross out the part between the commas: “The first book wagon ____ readers.” It needs a verb that can stand up by itself.
@choose by-the-time pony
By the time the telegraph line was finished, in October 1861, the Pony Express ____ mail for a year and a half.
? Which fits the blank?
= had carried
- carries ~ That’s now, and this was over 150 years ago.
- has carried ~ That reaches up to now. It stopped in 1861.
- will have carried ~ That looks ahead. The story is in the past.
> One past thing came before another past thing. “Had” marks the earlier one.
@choose geese own
Every spring the geese land on the pond, feed for two weeks, and ____ north.
? Which fits the blank?
= fly
- flew ~ It comes after “land” and “feed”, so it has to match them.
- flying ~ “Land, feed, and flying” doesn’t match.
- to fly ~ “Land” and “feed” have no “to”.
> Three things in a row take one form: land, feed, fly.
@wrong cello own
A story is told in the present.
? Which line slips out of its time?
- The train stops at noon. ~ That’s the present, like the rest.
- A child gets on with a cello. ~ That’s the present too.
= Nobody offered the child a seat.
- The cello gets one. ~ That’s the present.
> “Offered” is in the past, and nothing in the story has moved back in time. “Nobody offers” would fit.
@wrong names own
? Which sentence has the wrong verb?
= The list of names are on the door.
- Each of the keys fits. ~ “Each” takes them one at a time.
- The twins have their own rooms. ~ There are two of them, so “have”.
- There are two ways in. ~ The ways are what there are, and there are two.
> Cross out “of names”. What’s on the door is the list.
@all team own
The team of climbers ____ tired.
? Which could go in the blank, in American English?
= is
= was
= looks
- are ~ Cross out “of climbers”. In American English, a team is one thing.
- were ~ It’s one team, so “was”.
> All three go with one thing. In Britain you’ll often see “the team are”.
@all takes-is own
? Which of these go with “is”?
= Each of the doors
= The key to the two rooms
= Everyone in the building
- The door and the key ~ With “and”, that’s two things.
- Both of the keys ~ Both is two.
> “Each” and “everyone” think of people or things one at a time, so they take “is”. And it’s one key, whatever it opens.
@sure nails own
? In “A box of nails was on the stairs”, the verb goes with “nails”.
= false
> It goes with the box. The nails would take “were”.
@sure must-change own
? A story in the past can’t have a verb in the present.
= false
> It can, where the time really changes: “The mill closed in 1950, and its wheel still turns when the river is high.”`,
  }),
  skill({
    id: 'sat.pronouns', title: 'What does “it” point to?', facts: 'wave own',
    idea: 'A pronoun stands in for a noun. Put your finger on that noun, and check that they match: “it” for one thing, “them” for several. A phrase at the front of a sentence points too. It describes whatever comes right after its comma. If that’s the wrong thing, the sentence says something silly.',
    hint: 'What does it point to? For a phrase at the front, look right after the comma.',
    example: `Covered in melted cheese, the waiter carried the fries to our table.
> Who’s covered in cheese? Look right after the comma: the waiter.
> Move the fries up: “Covered in melted cheese, the fries came to our table.”
> Or put the phrase beside them: “The waiter carried the fries, covered in melted cheese, to our table.”`,
    make: {
      word: [
        ['points', (r) => {
          const [text, right, noun] = r.pick(THINGS), other = right === 'it' ? 'them' : 'it'
          return { scene: { text: [text] }, ask: 'Type “it” or “them”.', words: [right], slips: [[other, `Put your finger on the word it stands for: “${noun}”. Is that one, or several?`]], why: `It points to “${noun}”, and that’s ${right === 'it' ? 'one thing' : 'more than one'}. The words after “${noun}” don’t change that.` }
        }],
      ],
    },
    items: `
@choose owl own
Walking home in the dark, ____
? Which ending says what it means to?
= I heard an owl call from the barn.
- an owl called to me from the barn. ~ Then the owl was the one walking home.
- the call of an owl came from the barn. ~ A call can’t walk home.
- there was an owl calling from the barn. ~ Nobody’s left to do the walking.
> Whoever is walking has to come right after the comma.
@choose blocks wave
Printed from carved blocks of wood, ____
? Which ending says what it means to?
= Hokusai’s picture could be made again and again.
- Hokusai could make the picture again and again. ~ Then Hokusai was printed from wood.
- it was easy to make Hokusai’s picture again. ~ That “it” isn’t anything that was printed.
- buyers could get Hokusai’s picture again and again. ~ Then the buyers were printed from wood.
> What was printed? The picture. So the picture comes right after the comma.
@choose like-with-like own
The streets of the old town are narrower than ____
? Which ending says what it means to?
= those of the new town.
- the new town. ~ That sets streets beside a whole town.
- that of the new town. ~ Streets are several, so “that” is too few.
- the new town is. ~ Now it’s the town that isn’t so narrow, not its streets.
> Streets go beside streets. “Those” stands for “the streets”, so nothing has to be said twice.
@wrong tail own
? Which sentence has the wrong form?
- It’s late, and the shop is shut. ~ That’s “it is late”, so the apostrophe belongs.
- The dog wants its bowl. ~ The bowl belongs to the dog. No apostrophe, as with “our” and “their”.
= The cat chased it’s own tail.
- Who’s at the door? ~ That’s “who is at the door”.
> Read it out in full: “The cat chased it is own tail.” That can’t be right, so it’s “its”.
@wrong socks own
? Which sentence says something silly?
- Tired and wet, the hikers sat down. ~ The hikers were tired and wet. That works.
= Full of holes, Priya threw the socks away.
- Priya threw away the socks, which were full of holes. ~ “Which” is right beside the socks.
- Full of holes, the socks went in the trash. ~ The socks come right after the comma.
> It says that Priya was full of holes.
@all plate own
When the glass hit the plate, it broke.
? Nobody can tell what broke. Which of these make it clear?
= The plate broke when the glass hit it.
= The glass broke when it hit the plate.
- It broke when the glass hit the plate. ~ “It” could still be either one.
- When the glass hit the plate, that broke. ~ “That” is no clearer than “it”.
> “It” has to come where only one thing makes sense. Saying the noun, “the plate broke”, always works.
@all matched own
? In which of these does the pronoun match its noun?
= Each of the clubs has its own room.
= The clubs share their rooms.
- A robot can run all day once they’re charged. ~ It’s one robot, so “once it’s charged”.
- The keys are here, but I didn’t see it. ~ “Keys” are more than one, so “them”.
> Find the noun each one points to, and count. “Each of the clubs” takes them one at a time.
@sure one-they own
? “They” can stand for one person.
= true
> “Someone left their umbrella” is good English. It’s handy when you don’t know who, or when that’s the word a person goes by.
@sure hat own
? “Running for the bus, my hat fell off” says that the hat was running.
= true
> You know what’s meant. But “my hat” comes right after the comma, so that’s what the sentence says.`,
  }),
  skill({
    id: 'sat.transitions', title: 'The word that links', facts: 'geyser hokulea crows own',
    idea: 'A linking word says how two ideas go together. Cover it. Then ask: does the second idea go against the first, follow from it, add to it, or give an example? Name the link yourself, and only then pick the word. If two choices do the same job, neither can be the answer.',
    hint: 'Cover the word. Is the second idea a turn, a result, one more thing, or an example?',
    example: `The wait for Old Faithful can be 50 minutes, or over two hours. ____, the forecast is usually right to within ten minutes.
| Even so | A turn: you wouldn’t expect it
| Therefore | A result: the first makes the second happen
| For example | One case of the first
> A wait that changes so much should be hard to forecast. And yet it isn’t.
> That’s a turn, so “Even so” fits.
> “Therefore” would say that it’s easy to forecast because it changes.`,
    make: {
      choose: [
        ['link', (r) => {
          const [first, second, tie, why] = r.pick(TIES), others = (['against', 'result', 'example', 'adding'] as const).filter((t) => t !== tie)
          return { scene: { text: [`${first} ____, ${second}`] }, ask: 'Which link fits the blank best?', options: [good(r.pick(LINKS[tie])), ...others.map((t) => opt(r.pick(LINKS[t]), SAYS_OF[t]))], why }
        }],
      ],
    },
    items: `
@wrong stars hokulea
? Which line has the wrong link?
- The canoe carried no instruments. ~ It’s the start. There’s nothing to link to yet.
- Even so, it reached Tahiti. ~ You wouldn’t expect it to, so “even so” fits.
= For example, its navigator knew the stars.
- They were enough to steer by. ~ It needs no link. “They” does the work.
> Knowing the stars isn’t an example of reaching Tahiti. It’s the reason: “After all, its navigator knew the stars.”
@wrong cake own
? Which line has the wrong link?
- The bakery opened in May. ~ It’s the start.
= However, it sold its first cake that morning.
- By June, people stood in line. ~ “By June” says when, and that’s all it needs.
- As a result, the owner bought a second oven. ~ The oven came because of the line. That fits.
> A new bakery selling a cake is no surprise, so there’s nothing to turn against. It needs no link at all.
@all glue own
The glue held in the heat. ____ it failed in the cold.
? Which could go in the blank?
= However,
= By contrast,
= But
- Therefore, ~ Holding in the heat didn’t make it fail in the cold.
- For instance, ~ Failing isn’t an example of holding.
> The second goes against the first. Three of these do that job, so on a test only one of the three could be there.
@all seats own
We’d saved seats for six. ____ nine people came.
? Which could go in the blank?
= As it turned out,
= But
- In other words, ~ That’s for saying the same thing again.
- For this reason, ~ Saving six seats didn’t bring nine people.
> Nine is a surprise after six. Either of these can turn that corner.
@order bread own
? Put these in order.
+ The bakery used to throw out its old bread
+ Then someone dried it and made crumbs
+ These sold better than the bread had
+ As a result, it now bakes extra loaves just for crumbs
> “Then”, “these” and “as a result” each point back. Find what each one points to.
@order masks crows
? Put these in order.
+ Scientists wanted to know if crows remember a face
+ To find out, they used two masks
+ One was worn by people who caught wild crows
+ The other was worn by people who fed them
+ Later, each mask set off a different pattern in the crows’ brains
> “To find out” needs a question before it. “The other” needs “one”.
@sure therefore own
? “Therefore” fits when the second idea is a surprise.
= false
> It fits when the second follows from the first. For a surprise, there’s “however”, “still” or “even so”.
@sure none own
? Sometimes the best link between two sentences is no link at all.
= true
> “The door opened. A cat walked in.” The order says it all.`,
  }),
  skill({
    id: 'sat.notes', title: 'Notes put to a goal', facts: 'saguaro wave horseshoe owney pony geyser lichen trees rivets days own',
    idea: 'You get a few notes and a goal, and the goal is the whole question. What does it want: a likeness, a reason, a beginning, a number? Look for the sentence that does just that. Every choice may be true to the notes. That isn’t enough. It has to do the job.',
    hint: 'Read the goal again. What kind of sentence would do that job?',
    example: `The goal: show how slowly a saguaro grows.
| It can reach 50 feet
| After eight years, it may be an inch and a half tall
| It can live 150 years or more
> “A saguaro can reach 50 feet and live 150 years” is true. It shows how big and how old, not how slow.
> “After eight years, a saguaro may be an inch and a half tall” does the job. It puts a long time beside a small size.`,
    items: `
@choose old-new wave
| Hokusai’s print of a great wave is from around 1831
| It uses Prussian blue, which was new then
| It also uses indigo, an older blue
| It’s part of a set of pictures of Mount Fuji
? The goal: show how the wave joins something new to something old. Which sentence does that?
= The wave gets its color from a new blue laid with an old one.
- The wave is one of a set of pictures of Mount Fuji. ~ It’s true, and there’s nothing new or old in it.
- The wave was printed around 1831, in Prussian blue. ~ That has the new blue. Where’s the old one?
- The older of the two blues is called indigo. ~ That has the old one. It leaves out the new one, and the wave.
> The goal has two halves. The sentence needs both blues, and what they did together.
@choose medicine horseshoe
| Horseshoe crabs are more closely related to spiders than to crabs
| Their blood is blue
| It clots when it meets the poisons of some bacteria
| Labs use it to check vaccines
? The goal: tell someone why the animal matters to people’s health. Which sentence does that?
= Their blood shows labs whether a vaccine is clean.
- Their blood is blue, where the blood of people is red. ~ It’s striking, but it doesn’t help anyone’s health.
- They’re closer to spiders than to the crabs they’re named for. ~ That’s about their family.
- They have blood that clots when it meets some bacteria’s poisons. ~ Close. It stops before it says what use that is.
> Health is the goal, so the sentence has to get as far as the vaccine.
@choose meet-owney owney
| Owney was a dog
| It rode mail trains in the 1890s
| Clerks thought it brought them luck
| It wore a harness full of tags
? The goal: introduce Owney to someone who’s never heard the name. Which sentence does that?
= Owney was a dog that rode the mail trains of the 1890s.
- Owney’s harness was made to carry a great many tags. ~ Someone new would ask: who’s Owney?
- The clerks thought that Owney brought them luck. ~ It leaves out that Owney was a dog.
- Of all the dogs of the 1890s, Owney had the most tags. ~ The notes don’t say that.
> To introduce something, say what it is first. The tags can wait.
@choose likeness days
| One spin of Mars: about 25 hours
| One spin of Earth: about 24 hours
| One spin of Jupiter: about 10 hours
| One spin of Venus: about 5,832 hours
? The goal: stress a likeness between two planets. Which sentence does that?
= Mars and Earth take about the same time to spin once.
- Jupiter takes less than half as long as Earth to spin once. ~ That’s a difference.
- Venus takes about 5,832 hours to spin around once. ~ That’s one planet, and a likeness needs two.
- Mars and Jupiter take about the same time to spin once. ~ It sounds like a likeness, but the notes say 25 hours and 10.
> A likeness needs two things and something they share. Only Mars and Earth are close.
@all cost-notes pony
The goal: show that the Pony Express cost far more than ordinary mail.
? Which notes do you need?
= It charged as much as $5 for half an ounce
= A stamp cost ten cents at most
- Its first trip took ten days ~ That’s about how fast it was.
- It closed in October 1861 ~ That’s about how it ended.
> “Far more than” needs both sides: the one price, and the other.
@all forecast-notes geyser
The goal: explain how to tell when Old Faithful will go off again.
? Which notes do you need?
= After an eruption under 3 minutes, the next comes in about 68 minutes
= After one over 3 minutes, it comes in about 94 minutes
- It was named in 1870 ~ A name won’t tell you when.
- It can reach about 180 feet ~ That’s how high, not when.
- It’s in Yellowstone ~ That’s where, not when.
> Time the eruption, and look up the wait. Those two notes are all it takes.
@wrong partners lichen
The goal: show that a lichen is two living things working together.
? Which sentence doesn’t serve the goal?
- The fungus gives the alga a place to live. ~ That’s one half of the deal.
- The alga makes food for the fungus. ~ That’s the other half.
- Each one gets something from the other. ~ That sums up the deal.
= Some lichens die where the air isn’t clean.
> It’s true, and it’s about lichens. It doesn’t say a thing about the two partners.
@wrong street-trees trees
The goal: talk a town into planting trees along its streets.
? Which sentence doesn’t serve the goal?
= Many street trees lose their leaves in the fall.
- Shade can keep a surface 20 to 45 degrees Fahrenheit cooler. ~ On a hot day, that’s a good reason.
- Pavement in the shade wears out more slowly. ~ That saves the town money.
- In five cities, the trees brought more in benefits than they cost. ~ A town would want to know that.
> It’s true, and if anything it’s a reason not to: someone has to rake.
@order work own
? Put the work in order.
+ Read the goal
+ Decide what kind of fact would meet it
+ Look through the notes for that kind of fact
+ Check that the sentence you like is true to those notes
> Most people start with the notes. Start with the goal, and most of the notes drop out.
@order pants rivets
The goal: tell how riveted pants came about, from start to finish.
? Put the notes in order.
+ Someone asks for work pants that won’t tear
+ Jacob Davis tries metal rivets on the corners of the pockets
+ Davis gets a patent for pants with rivets
+ Davis and a partner go to court over a copy of the patented idea
> Each step needs the one before. You can’t go to court over a patent that you don’t have.
@sure all-notes own
? The sentence that uses the most notes is the best one.
= false
> Extra facts can bury the one that the goal asks for.
@sure both-true own
? Two sentences can both be true to the notes, and only one of them can meet the goal.
= true
> That’s how most of these questions work. Being true gets a sentence in the door. The goal decides.`,
  }),
] }
