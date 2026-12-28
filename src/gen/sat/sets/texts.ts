// Texts of 60 to 120 words with one question each, for the mixed sets. The
// lessons' texts are shorter. The true ones stand on facts in
// data/lessons/sat.json, by the names after the lesson. The rest ("own") are
// plainly made up: a cat with two homes, a town that turned off its lights.

import { rng } from '../../../engine/rng.ts'
import type { Option } from '../../plain/kit.ts'
import type { Area, Item, Level } from './kit.ts'

/**
 *   @ name|lesson|area|level|facts
 *   A paragraph, or a line starting | for a row of a table.
 *   ? What's asked
 *   = right
 *   - wrong ~ why it's wrong
 *   > why
 */
const FILE = `
@ doors|infer|ideas|3|own
A library timed the visitors in its two reading rooms for a month. In the silent room, people stayed for 52 minutes on average. In the room where talking is allowed, they stayed for 31. The staff got ready to make both rooms silent.
Then someone looked at a map of the building. The talking room is next to the children’s section. Parents drop in there while a child picks out a book.
? What does the map suggest about the staff’s plan?
= The short visits may have a cause that silence wouldn’t change
- The visits were short because the talking bothered the parents ~ The map gives another reason: they’re waiting for a child.
- The silent room would be better off beside the children’s section ~ Nothing says that. It would only move the parents’ short visits.
- The visitors in one of the rooms must have been timed wrongly ~ The times can be right. What’s in doubt is what they mean.
> The staff took the talking to be the reason. The map offers another one, so silence might change nothing.

@ recipe|main|ideas|2|own
My grandparents wrote recipes the way other people leave phone messages. “Flour, until it looks right.” “Bake, but not too long.” For years I thought they were guarding a secret.
Last winter I made their bread every Sunday. By March I could feel through the spoon when there was enough flour. I sat down to write it out properly for my cousin. I got as far as “until it looks right,” and laughed out loud.
? What does the writer come to see?
= The recipe already said as much as words could say
- The recipe had left out a step to guard a secret ~ That’s what the writer thought for years, and then stopped thinking.
- The bread turns out better in winter than in spring ~ The months only say how long the learning took.
- The cousin will need a recipe with exact amounts ~ The writer tries to write one, and ends up with the same words.
> The writer learns it by feel, tries to put it into words, and gets the grandparents’ own words.

@ regret|words|craft|3|own
The mayor’s apology was a careful piece of work. It regretted “any inconvenience.” It thanked the neighbors for their patience, which nobody had offered. It named no cause, no cost and no date.
One reporter called it a complete sentence about nothing. Another, who had covered the mayor for twenty years, was more ____. From this mayor, that reporter wrote, the word “regret” was a small earthquake.
? Which word fits the blank best?
= generous
- severe ~ The second reporter finds something in it. That’s kinder than the first.
- puzzled ~ Someone who has watched for twenty years knows just what the word is worth.
- predictable ~ Nothing says the reporter always writes this way. It’s the mayor who has a habit.
> “Small earthquake” says that the word was a big step for this mayor. So the second reporter gives more credit than the first.

@ meadow|purpose|craft|2|beaver
Ask someone what a beaver dam does, and you’ll hear about the pond. On the Colorado River in Rocky Mountain National Park, scientists looked under the ground as well. The dams had spread river water across the valley floor. They had raised the water below the surface, and kept it from dropping so fast in the dry months.
Most of this happened downstream of the dams, not in the ponds behind them. A visitor there would have seen a green meadow, and thought nothing of it.
? Why does the writer bring in the visitor?
= To show how easy the dams’ main effect is to miss
- To show that a meadow is of more use than a pond ~ The text doesn’t set one against the other for use.
- To suggest that visitors do harm to the valley ~ This one only looks, and walks on.
- To explain why the scientists picked that river ~ It doesn’t say why they picked it.
> The effect is under the ground and away from the pond. Someone could stand right on it and not know.

@ lights|two-texts|craft|3|own
Text 1. Our town turned off half its streetlights to save money, and people feared the worst. A year later, there were no more crashes at night than before. The lights, it seems, were never doing much.
Text 2. Drivers who can’t see far slow down. So a dark road can have as few crashes as a bright one. But a count of crashes has no line for the people who used to walk there after dinner, and now stay in.
? How would the writer of Text 2 most likely answer the end of Text 1?
= The lights may have done something that crash numbers don’t show
- The number of crashes at night was probably written down wrong ~ Text 2 takes the number as it is, and explains it.
- The lights made drivers slow down, so the town should put them back ~ It’s the dark that slows them down, by Text 2.
- The town would have saved more money by turning off every light ~ Text 2 has nothing to say about money.
> Text 2 grants the count, and names what it leaves out: people who have stopped walking.

@ robins|evidence|ideas|3|own
The robins by one school sing in the middle of the night. A class put it down to the lamps in the parking lot: the birds take the light for dawn.
One student isn’t so sure. By day, the road beside the school is so loud that a robin can hardly be heard. Maybe the birds know very well that it’s night, and sing when somebody can hear them.
? Which finding would back up that student’s idea best?
= By a quiet road with lamps as bright, robins don’t sing at night
- By a loud road with brighter lamps, more robins sing at night ~ Light would explain that just as well.
- By this road, the robins that sing at night sing in the day too ~ It doesn’t tell you why they sing at night.
- By this road, there’s much less traffic at night than in the day ~ The student’s idea takes that for granted. It doesn’t test it.
> Keep the light and take away the noise. If the singing stops too, it was about the noise.

@ reminders|numbers|ideas|2|own
A small town’s library tried three ways to get late books back. Each kind of reminder went to 200 people who had one book out. Then the staff counted the books that came home within a week.
| | Books back | Cost
| Letter | 96 | $120
| Text message | 80 | $4
| Phone call | 110 | $300
The text message brought back the fewest books of the three. Even so, the director wants to keep it, and drop the other two.
? Which sentence uses the table to make the director’s case?
= A text brought back 80 books for $4, and a letter 96 for $120.
- A phone call brought back 110 books, the most of the three. ~ That’s a reason to keep the calls.
- A text brought back 80 books, which is 16 fewer than a letter. ~ That’s true, and it’s the case against the text.
- A letter cost the library $120, and a phone call cost it $300. ~ It leaves out the text, and what any of them brought back.
> The case is that a text is nearly as good and costs almost nothing. It takes both columns to say so.

@ biscuit|purpose|craft|3|own
To whoever is feeding our cat: it now has two breakfasts, and answers to a second name, which stings a little. The vet says that one breakfast is plenty.
But a neighbor tells me that you live alone behind the blue door, and that seven o’clock is the best part of your day. So Biscuit will be over at seven, as usual. We’ll keep our bowl empty until noon.
? What’s the writer doing in this note?
= Giving up the cat’s breakfast at home so that the visits can go on
- Asking the neighbor to stop feeding the cat before it gets too big ~ That’s where it seems to be going, until “But”.
- Trying to find out who has been feeding the cat in the morning ~ By the end, the writer knows about the blue door.
- Offering the neighbor the cat, since it likes the blue door better ~ Biscuit only visits, “as usual”.
> One breakfast has to go. The empty bowl at home says whose.

@ cedars|words|craft|2|own
In the family’s first winter on the farm, every storm carried off soil. They planted two rows of cedars along the west side, and waited. For six years the trees were too short to arrest much more than a stray paper bag.
In the seventh, the dust was gone from the kitchen table. Neighbors drove over to look. None of them said that the trees were handsome. They asked how far apart to plant them.
? What does “arrest” mean here?
= hold back
- take away ~ It’s the storms that take soil away. The trees are there to stop that.
- draw the eye of ~ “Arresting” can mean good to look at. Nobody here is looking at the trees for that.
- grow around ~ They were planted against the wind and the soil it carries, not to close something in.
> Once the trees are tall enough, the dust stops coming in. So to arrest is to stop something on its way.

@ syllables|infer|ideas|2|syllabary
Around 1809, Sequoyah set out to give Cherokee a way to be written. It took until 1821. The result was 86 signs, and most of them stand for a consonant and a vowel together, as in “ga” or “lo.”
An alphabet gets by with fewer signs than that. But its reader has a step to learn: how to run a “g” and an “a” together into “ga.” With Sequoyah’s signs, someone who speaks the language and has learned the signs ____
? Which ending follows best?
= can mostly do without that step.
- will hardly ever misread a word. ~ The text says nothing about mistakes.
- can pick up any alphabet quickly. ~ An alphabet needs a step that these signs don’t teach.
- has fewer signs to learn than usual. ~ It’s the other way about: an alphabet has fewer.
> The step is putting a consonant and a vowel together. Most of these signs hold both already.

@ bristlecone|main|ideas|3|bristlecone
You might look for the oldest trees where life is easy. Bristlecone pines teach the opposite. The ones near the tree line stand in cold and wind, and they put on wood a little at a time. One of them had 4,862 rings, a ring for each year.
Farther down the mountain, the same kind of tree has it better. The wind is kinder, and the tree grows faster. It also seldom gets very old.
? Which sentence says what the whole text says?
= For these trees, a hard place goes with a long life
- A tree near the tree line can have thousands of rings ~ That’s true, and it’s only one half. What about the trees lower down?
- Trees of any kind live longer when they grow slowly ~ The text is about one kind.
- Cold and wind keep these trees from growing fast ~ That says how they grow. The text’s point is how old they get.
> High up they’re slow and old, and lower down quick and seldom old. The point needs both.
`

export interface Text { name: string; lesson: string; area: Area; level: Level; facts: string[]; text: string[]; rows: string[][]; after: string[]; ask: string; options: Option[]; why: string }
export const TEXTS: readonly Text[] = FILE.trim().split(/^@ /m).slice(1).map((block) => {
  const [head, ...lines] = block.trim().split('\n'), [name, lesson, area, level, facts] = head.split('|')
  const got = (sign: string) => lines.filter((l) => l.startsWith(`${sign} `)).map((l) => l.slice(2)), said = lines.filter((l) => !/^[?=>-] /.test(l)), first = said.findIndex((l) => l.startsWith('|')), rows = said.filter((l) => l.startsWith('|'))
  return {
    name, lesson: `sat.${lesson}`, area: area as Area, level: Number(level) as Level, facts: facts.split(' '),
    text: first < 0 ? said : said.slice(0, first), rows: rows.map((l) => l.slice(1).split('|').map((c) => c.trim())), after: first < 0 ? [] : said.slice(first + rows.length),
    ask: got('?')[0], why: got('>')[0], options: [...got('=').map((text): Option => ({ text, right: true })), ...got('-').map((l): Option => { const [text, why] = l.split(' ~ '); return { text, right: false, why } })],
  }
})

export const TEXT_ITEMS: readonly Item[] = TEXTS.map((t) => ({
  from: `new.${t.name}`, lesson: t.lesson, area: t.area, level: t.level, types: false, same: true, v: 1,
  // What comes after a table is said before it: a table is always last on the screen.
  make: (seed) => ({ text: [...t.text, ...t.after], ...(t.rows.length ? { rows: t.rows } : {}), ask: t.ask, options: rng(`sat.set.${t.name}:${seed}`).shuffle(t.options), why: [t.why], mark: `new.${t.name}` }),
}))
