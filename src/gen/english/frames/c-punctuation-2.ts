// Strand C, the rest: punctuation inside a sentence.

import { cap, gap, MARKS, w, type EnglishSkill, type Wrong } from './kit.ts'

/** What a title's form says about it. */
const TITLE = { i: 'Italics', q: 'Quotation marks', b: 'Both', n: 'Neither, just capitals' }

export const C2: readonly EnglishSkill[] = [
  {
    id: 'en.g.c06',
    lesson: {
      idea: 'Some verbs pull a whole clause after them: “noticed that”, “asked why”. The clause can be long, so it’s tempting to pause first. Leave the pause unmarked. The verb is still reaching for what it acts on. If a detail cuts in, give it two commas.',
      pair: [
        ['The survey found that the hill had moved.', 'What it found, with no stop.'],
        ['The survey found, by luck, a new cave.', 'A detail with a comma on each side.'],
      ],
    },
    // n: nothing between the verb and what it acts on. i: a detail between.
    low: [
      'n|The ranger |explained|why| some of the trees have flat tops.',
      'n|Our neighbors |forgot|that| the clocks had changed.',
      'n|The label |says|how| long the jam will keep.',
      'n|Nobody |noticed|that| the piano was missing a key.',
      'n|The recording |proves|that| the frogs sing in turns.',
      'n|We |asked|where| the old ferry used to land.',
      'i|The divers |found|to their surprise|a| working lamp.',
      'i|The first map |showed|by mistake|two| north poles.',
      'i|The cook |added|at the last minute|a| whole lemon.',
      'i|The twins |painted|without asking|the| front door orange.',
      'i|The new clock |gained|for no clear reason|ten| minutes a day.',
    ],
    high: [
      'n|The oldest logbook |records|what| the crew ate on the longest day of the voyage.',
      'n|A pause in the second act |lets|the| audience guess who hid the letter.',
      'n|The engineers |measured|how| far the tower leaned in a strong wind.',
      'n|Few visitors |realize|that| the round ceiling is painted on flat boards.',
      'n|The editor |wondered|whether| the last chapter should come first.',
      'n|One careful reader |discovered|that| every chapter opens with a question.',
      'i|The inspection |revealed|to everyone’s relief|that| the old tunnel was dry.',
      'i|The sculptor |decided|after a week of doubt|to| leave the crack showing.',
      'i|The experiment |showed|once and for all|that| the two powders were the same.',
      'i|The translator |kept|for good reason|the| one joke that nobody understood.',
      'i|The pilot |chose|in the end|the| longer and calmer route.',
    ],
    make: ([kind, pre, verb, x, y, z]) => ({
      text: gap(pre, kind === 'n' ? y : z), ask: MARKS,
      ...(kind === 'n' ? {
        key: `${verb} ${x}`, why: `What follows “${verb}” is the thing it acts on, so nothing comes between them.`,
        wrong: [w(`${verb}, ${x}`, 'object-comma'), w(`${verb}: ${x}`, 'object-mark'), w(`${verb}; ${x}`, 'object-mark')],
      } : {
        key: `${verb}, ${x}, ${y}`, why: 'The detail has a comma on each side, so the verb still reaches what it acts on.',
        wrong: [w(`${verb}, ${x} ${y}`, 'one-comma'), w(`${verb} ${x}, ${y}`, 'one-comma'), w(`${verb}; ${x}, ${y}`, 'half-semi')],
      }),
    }),
  },
  {
    id: 'en.g.c09',
    lesson: {
      idea: 'An interruption is a side trip, and readers need to see where it ends. Close it with the same mark that opened it: comma and comma, dash and dash, or two parentheses. Marks inside the side trip don’t count. Look back for the one that opened it.',
      pair: [
        ['Two tools—a saw and a file—were gone.', 'Dash and dash.'],
        ['Two tools—a saw and a file, were gone.', 'It opens one way and closes another.'],
      ],
    },
    // Before, with its opening mark | last word of the interruption | next word | rest
    low: [
      'The library’s oldest book, a guide to the |stars|rests| in a glass case.',
      'The ferry (the one with the blue |stripe|leaves| at noon.',
      'Our tallest sunflower—a gift from a |neighbor|leaned| against the shed.',
      'The second verse (my favorite |part|has| only nine words.',
      'A gray cat, its tail held |high|crossed| the stage during the solo.',
      'Two of the chess pieces—a rook and a |pawn|are| made of glass.',
      'The village well, dry since |spring|filled| in one night.',
      'This trail (closed in |winter|passes| three waterfalls.',
      'The drummer, late as |usual|slipped| in by the side door.',
      'The final clue—a torn |ticket|turned| up in a library book.',
      'The spare key (it opens both |doors|hangs| behind the clock.',
    ],
    high: [
      'Three metals—copper, tin, and |silver|were| melted down to cast the bell.',
      'The architect’s plan (parks, paths, and a new |pool|would| take six years.',
      'The oldest house on the street, the one with the crooked |chimney|was| once a bakery.',
      'The author’s notebooks—forty of them, all |green|fill| a single shelf.',
      'The machine (a tangle of belts, gears, and |springs|folds| a thousand letters an hour.',
      'The island, which sailors once called the |Thumb|shrinks| a little every winter.',
      'Every instrument in the band—even the tuba, a loan from a |school|arrived| in one taxi.',
      'The longest scene (eleven minutes, with no |words|was| filmed in a real kitchen.',
      'The comet, first seen by a farmer with a homemade |telescope|comes| back every ninety years.',
      'What the divers brought up—two cups, a bell, and a |boot|fits| in one small box.',
      'The winning design, a chair bent from a single |plank|weighs| less than a cat.',
    ],
    make: ([pre, last, next, post]) => {
      // The opening mark is the first dash or parenthesis, or else a comma.
      const mark = pre.includes('(') ? ')' : pre.includes('—') ? '—' : ','
      const closes: Record<string, string> = { ')': `${last}) ${next}`, '—': `${last}—${next}`, ',': `${last}, ${next}` }
      const name = { ')': 'a parenthesis', '—': 'a dash', ',': 'a comma' }[mark]!
      return {
        text: gap(pre, post), ask: MARKS, key: closes[mark], why: `The interruption opened with ${name}, so ${name} closes it.`,
        wrong: [...Object.keys(closes).filter((m) => m !== mark).map((m) => w(closes[m], 'mark-mismatch')), w(`${last} ${next}`, 'mark-open')],
      }
    },
  },
  {
    id: 'en.g.c10',
    lesson: {
      idea: 'Parentheses lower your voice for an aside. The sentence around them keeps its own marks, as if the aside weren’t there. So a comma or period waits until the parenthesis closes. An aside that is a sentence by itself, outside any other, keeps its period inside.',
      pair: [
        ['The hall seats fifty (sixty, if you squeeze).', 'The period ends the outer sentence.'],
        ['The hall is full. (We squeezed.)', 'The aside stands alone.'],
      ],
    },
    // e: at the end of a sentence. w: a sentence of its own. o: after an opener.
    low: [
      'e|The hike is four miles |long|five if you stop at the falls',
      'e|The soup needs one more |thing|salt, probably',
      'e|Our robot has a |name|Pickle',
      'e|The show lasts two |hours|three with the encore',
      'w|The shop opens at |nine|The bakery next door opens at six',
      'w|The recipe calls for two |onions|One large one also works',
      'w|The first trains were slow and |loud|Some riders put cotton in their ears',
      'o|When they reached the last |song|an old sea shanty|the| lights came up.',
      'o|While the crew swaps the |scenery|about five minutes|the| band keeps playing.',
      'o|If the train is |late|it usually is|take| the number 9 bus.',
      'o|When you reach the end of the |pier|past the bait shop|look| for a bronze seal.',
    ],
    high: [
      'e|The tower has 294 |steps|count them on the way up',
      'e|Only one of the maps is |signed|on the back, in pencil',
      'e|The film was shot in eleven |days|and edited in eleven months',
      'e|The museum owns two of the three |copies|the third was lost at sea',
      'w|The glider stayed up for twelve |seconds|A paper one thrown from the roof stayed up for thirty',
      'w|The orchestra plays without a |conductor|The first violinist gives the beat with a nod',
      'w|Honey keeps for |years|It may turn grainy, but warm water fixes that',
      'w|The statue faces the |harbor|An earlier version faced the town',
      'o|When we asked the |captain|a careful person|the| answer was no.',
      'o|Once the glue has |set|overnight is best|sand| the edges smooth.',
      'o|If you trust the oldest |drawing|dated 1611|the| tower once had no roof.',
      'o|Although the path is |short|less than a mile|it| climbs the whole way.',
    ],
    make: ([kind, pre, last, aside, next, post]) => (kind === 'e' ? {
      text: gap(pre, ''), ask: MARKS, key: `${last} (${aside}).`, why: 'The aside sits inside the sentence, so the sentence’s period comes after it.',
      wrong: [w(`${last} (${aside}.)`, 'paren-in'), w(`${last}, (${aside}).`, 'paren-comma'), w(`${last} (${aside}.`, 'paren-open')],
    } : kind === 'w' ? {
      text: gap(pre, ''), ask: MARKS, key: `${last}. (${aside}.)`, why: 'The aside is a sentence of its own, so its period goes inside with it.',
      wrong: [w(`${last}. (${aside}).`, 'paren-out'), w(`${last} (${aside}.)`, 'paren-run'), w(`${last}, (${aside.charAt(0).toLowerCase()}${aside.slice(1)}).`, 'paren-comma')],
    } : {
      text: gap(pre, post), ask: MARKS, key: `${last} (${aside}), ${next}`, why: 'The opener still ends with a comma, and the comma waits for the aside to close.',
      wrong: [w(`${last}, (${aside}) ${next}`, 'paren-comma'), w(`${last}, (${aside}), ${next}`, 'paren-comma', 'One comma is enough, and it goes after the closing parenthesis.'), w(`${last} (${aside}) ${next}`, 'no-comma')],
    }),
  },
  {
    id: 'en.g.c11',
    lesson: {
      idea: 'Two dashes fence off an interruption that’s too big for commas. Reach for them when it has commas of its own, since more commas would hide its edges. They also hold a whole sentence dropped inside another one. Use them now and then, and they keep their punch.',
      pair: [
        ['My tools—a saw, a file, a clamp—are gone.', 'You can see where the list ends.'],
        ['My tools, a saw, a file, a clamp, are gone.', 'Four things, or three?'],
      ],
    },
    // i: an interruption with commas inside. q: a whole sentence.
    low: [
      'i|The |stew|carrots, beans, and a whole lime|simmers| all day.',
      'i|Three |dogs|a poodle, a beagle, and a pug|share| one couch.',
      'i|The |band|two flutes, a drum, and a saw|plays| on the pier.',
      'i|The |raft|barrels, rope, and an old door|floated| after all.',
      'i|Four |colors|red, gold, white, and black|cover| the mask.',
      'q|The |cat|nobody knows how|opened| the cupboard.',
      'q|The |bakery|it smells wonderful|opens| at five.',
      'q|The |trunk|we had to pry it open|held| one button.',
      'q|Our |boat|it leaks a little|has| a new name.',
      'q|The |password|you should write it down|changes| every Friday.',
      'q|The |finale|you have to hear it twice|lasts| nine minutes.',
    ],
    high: [
      'i|The explorers’ last |camp|two tents, a stove, and a flag|was| found under four feet of snow.',
      'i|The costume |trunk|capes, crowns, and one rubber fish|travels| with the actors everywhere.',
      'i|The four outer |planets|Jupiter, Saturn, Uranus, and Neptune|all| have rings.',
      'i|Everything the violin maker |needs|spruce, maple, glue, and time|fits| in one small room.',
      'i|The colors in the |window|cobalt, amber, and a deep green|change| as the sun moves.',
      'i|The family |recipe|flour, water, salt, and patience|has| never been written down.',
      'q|The inventor’s first |machine|it weighed as much as a piano|could| only add.',
      'q|The longest |tunnel|walkers are not allowed inside|runs| under the bay for nine miles.',
      'q|One of the |judges|nobody would say which one|had| slept through the second act.',
      'q|The missing |page|the librarian had used it as a bookmark|turned| up in an atlas.',
      'q|The desert |flowers|they open only after rain|last| for about a week.',
      'q|The night |train|it has not been late since May|stops| here for exactly one minute.',
    ],
    // One wrong choice has two dashes as well, with the second a word too soon.
    make: ([kind, pre, noun, x, verb, post]) => ({
      text: gap(pre, post), ask: 'Which choice sets off the interruption clearly?', key: `${noun}—${x}—${verb}`,
      why: kind === 'i' ? 'The interruption has commas of its own, and the two dashes show where it starts and ends.' : 'The interruption could be a sentence by itself, and two dashes can hold one inside another.',
      wrong: [w(`${noun}, ${x}, ${verb}`, kind === 'i' ? 'dash-blur' : 'dash-whole'), w(`${noun}—${x}, ${verb}`, 'mark-mismatch'), w(`${noun}—${x.replace(/ (?=\S+$)/, '—')} ${verb}`, 'dash-place')],
    }),
  },
  {
    id: 'en.g.c13',
    lesson: {
      idea: 'Two describing words can stand side by side or stack up. Side by side, each describes the thing on its own, and “and” would fit between them: a comma marks that. Stacked, the second word joins the noun first, as in “stone wall”. No comma goes into a stack.',
      pair: [
        ['a dark, silent street', 'Dark and silent: side by side.'],
        ['a dark stone wall', 'A stone wall that’s dark: a stack.'],
      ],
    },
    // c: side by side. n: a stack.
    low: [
      'c|It was a |dull|endless|speech|, and nobody clapped.',
      'c|The attic had a |damp|gloomy|corner| full of boxes.',
      'c|A |loud|sudden|crash| woke the dog.',
      'c|The guide spoke in a |calm|steady|voice|.',
      'c|We crossed on a |shaky|narrow|plank|.',
      'n|Someone left |three|empty|jars| on the step.',
      'n|The village has an |old|flour|mill|.',
      'n|A |small|brown|moth| landed on the script.',
      'n|The band rides in a |red|school|bus|.',
      'n|My aunt drives a |rusty|delivery|truck|.',
      'n|The clerk wore a |long|wool|scarf|.',
    ],
    high: [
      'c|The critic called it a |clever|heartless|novel| with a perfect last line.',
      'c|After a |long|exhausting|climb|, the hut looked like a palace.',
      'c|The violinist has a |light|precise|touch| that suits the slow movement.',
      'c|Only a |patient|curious|reader| will spot the hint in chapter two.',
      'c|The sailors feared the |foggy|treacherous|channel| north of the island.',
      'c|A |thoughtful|honest|answer| took the reporter by surprise.',
      'n|The museum paid a fortune for |two|tiny|paintings| of the same boat.',
      'n|A |famous|French|chef| once cooked in this kitchen.',
      'n|The trail ends at a |tall|iron|gate| with no fence around it.',
      'n|The students restored a |broken|grandfather|clock| that had stopped in 1952.',
      'n|A |strange|green|light| hung over the harbor for an hour.',
      'n|The town finally replaced its |dangerous|railroad|crossing| with a bridge.',
    ],
    make: ([kind, pre, a, b, noun, post]) => {
      const none = `${a} ${b} ${noun}`, one = `${a}, ${b} ${noun}`, two = `${a}, ${b}, ${noun}`, late = `${a} ${b}, ${noun}`
      const last: Wrong[] = [w(late, 'adj-last'), w(two, 'adj-last', kind === 'c' ? 'The first comma is right. The second cuts the description off from its noun.' : undefined)]
      return {
        text: gap(pre, post), ask: MARKS,
        ...(kind === 'c' ? { key: one, why: `“${cap(a)} and ${b}” would work here, so a comma can stand in for the “and”.`, wrong: [w(none, 'adj-open'), ...last] }
          : { key: none, why: `“${cap(a)} and ${b}” would sound odd. “${cap(b)} ${noun}” is one idea, and “${a}” describes all of it.`, wrong: [w(one, 'adj-stack'), ...last] }),
      }
    },
  },
  {
    id: 'en.g.c14',
    lesson: {
      idea: 'A year after a day, a state after a city, and the name of the person you’re talking to are small add-ons. Each gets a comma on both sides. A month and a year alone need none. A tag like “isn’t it?” hangs on with one comma.',
      pair: [
        ['On May 6, 1954, the record fell.', 'The year is fenced.'],
        ['The record set in May 1954 fell.', 'Month and year stay together.'],
      ],
    },
    // d: day, year. a: city, state or country. t: a person spoken to. q: a tag question. m: month and year.
    low: [
      'd|On |July 20|1969|people| around the world watched the first moonwalk.',
      'd|The Golden Gate Bridge opened on |May 27|1937|to| walkers only.',
      'a|The night train from |Tulsa|Oklahoma|arrives| at nine.',
      'a|A clockmaker in |Geneva|Switzerland|fixed| the tower clock by phone.',
      't|We saved you a |seat|Omar|near| the window.',
      't|This |way|everyone|to| the rooftop garden.',
      'q|You fed the |fish|didn’t you',
      'q|That isn’t your |hat|is it',
      'q|The gate was |locked|wasn’t it',
      'm|The postcard is dated |March|1921|and| signed with one initial.',
      'm|The diner closed in |June|2008|and| never reopened.',
    ],
    high: [
      'd|The letter that began the feud was mailed on |October 3|1888|from| a village with no post office.',
      'd|The time capsule sealed on |June 12|1976|will| be opened in fifty years.',
      'a|The songwriter grew up in |Athens|Georgia|and| wrote about the trains.',
      'a|A bakery in |Paris|Texas|sells| a pie shaped like a boot.',
      't|If you look |closely|my friends|you| will see that the portrait has six fingers.',
      't|It was your |idea|Marta|that| saved the show.',
      'q|The second verse doesn’t |rhyme|does it',
      'q|You’ve never seen snow |before|have you',
      'q|They left the porch light on for |us|didn’t they',
      'm|Every ticket sold since |August|2015|has| the same tiny misprint.',
      'm|The files from |November|1974|are| still sealed.',
      'm|A photograph taken in |May|1933|shows| the pier before the fire.',
    ],
    make: ([kind, pre, x, y, z, post]) => {
      if (kind === 'q') return {
        text: gap(pre, ''), ask: MARKS, key: `${x}, ${y}?`, why: 'The tag asks the reader to agree, and a comma hangs it on the sentence.',
        wrong: [w(`${x} ${y}?`, 'tag-bare'), w(`${x}; ${y}?`, 'half-semi'), w(`${x}. ${cap(y)}?`, 'tag-cut')],
      }
      const flat = `${x} ${y} ${z}`, both = `${x}, ${y}, ${z}`, first = `${x}, ${y} ${z}`, second = `${x} ${y}, ${z}`
      if (kind === 'm') return {
        text: gap(pre, post), ask: MARKS, key: flat, why: 'With no day, the month and year act as one, so no comma is needed.',
        wrong: [w(first, 'month-year'), w(both, 'month-year'), w(second, 'extra-comma')],
      }
      return {
        text: gap(pre, post), ask: MARKS, key: both, wrong: [w(first, 'one-comma'), w(second, 'one-comma'), w(flat, 'add-on')],
        why: kind === 'd' ? 'After a day, the year takes a comma on both sides.' : kind === 'a' ? `“${y}” only says which ${x} it is, so it takes a comma on both sides.` : 'The words name who’s being spoken to, so they take a comma on both sides.',
      }
    },
  },
  {
    id: 'en.g.c15',
    lesson: {
      idea: 'A phrase after a noun can point or just add. In “the boat tied to the post”, it tells you which boat, so no commas. After a name, or something there’s only one of, readers already know which. Then the phrase is a bonus, and two commas fence it.',
      pair: [
        ['The mug left in the sink is mine.', 'It says which mug.'],
        ['My only mug, left in the sink, is dirty.', 'It adds a detail.'],
      ],
    },
    // x: an added detail, after a name or something there's only one of. r: says which one, after "any", "no" or "the one", which can't do without it.
    low: [
      'x||Old Faithful|known for its timing|erupts| many times a day.',
      'x||Greenland|covered mostly by ice|has| very few roads.',
      'x||Main Street|painted bright purple for the fair|is| easy to find.',
      'x||Saturn|circled by rings of ice|spins| once in under eleven hours.',
      'x|My |chin|sticky with jam|gave| me away.',
      'r|Any |jar|marked with a star|is| for the fair.',
      'r|Of the six boats, the |one|tied to the post|is| ours.',
      'r|No |tile|touching the stove|lasts| the winter.',
      'r|Any |package|left in the rain|goes| back.',
      'r|Of the four singers, the |one|standing on the left|wrote| the words.',
    ],
    high: [
      'x||Venice|built on more than a hundred small islands|has| canals where other cities have streets.',
      'x||Mr. Bell|delayed by snow|walked| the last two miles.',
      'x||The Moon|locked in step with Earth|shows| us just one side.',
      'x||Hawaii|formed by volcanoes|grows| whenever lava reaches the sea.',
      'x||Antarctica|buried under ice|is| the world’s largest desert.',
      'r|Of all the letters, the |ones|written in green ink|were| worth the most.',
      'r|Any |roof|covered in living plants|has| to hold up wet soil.',
      'r|No |student|waiting by the stage door|saw| the lights go out.',
      'r|Of the ten statues, the |one|missing both arms|draws| the biggest crowd.',
      'r|Of the twenty players, the |ones|chosen by the coach|travel| to the final.',
      'r|Of the two bridges, the |one|built in a single summer|is| still standing.',
    ],
    make: ([kind, pre, noun, phrase, verb, post]) => {
      const flat = `${noun} ${phrase} ${verb}`, both = `${noun}, ${phrase}, ${verb}`, first = `${noun}, ${phrase} ${verb}`, second = `${noun} ${phrase}, ${verb}`
      return {
        text: gap(pre, post), ask: MARKS,
        ...(kind === 'x' ? { key: both, why: 'There’s only one it could be, so the phrase just adds a detail, with a comma on each side.', wrong: [w(flat, 'extra-open'), w(first, 'one-comma'), w(second, 'one-comma')] }
          : { key: flat, why: 'The phrase tells readers which is meant, so no comma sets it off.', wrong: [w(both, 'extra-fenced'), w(first, 'extra-fenced'), w(second, 'subject-comma')] }),
      }
    },
  },
  {
    id: 'en.g.c17',
    lesson: {
      idea: 'A title’s form tells readers its size. Whole works get italics: a book, a film, an album. Short works and parts of a whole get quotation marks: a poem, a song, a chapter. Buildings, events, and historic documents just get capitals. Newspapers often do it their own way, but school papers follow this.',
      pair: [
        ['a song called “Low Tide”', 'One track, a part.'],
        ['the album Low Tide, in italics', 'The whole record.'],
      ],
    },
    // i, q or n | sentence | the title asked about | why
    low: [
      'i|The class is reading the novel The Clay Harbor this month.|The Clay Harbor|A novel',
      'q|The poem Nine Crows fits on one page.|Nine Crows|A poem',
      'i|My cousin has seen the film Night Ferry twice.|Night Ferry|A film',
      'q|The song Paper Boats plays over the credits.|Paper Boats|A song',
      'n|The Eiffel Tower is on the cover of the guidebook.|the Eiffel Tower|a building',
      'i|The magazine Deep Water comes out four times a year.|Deep Water|A magazine',
      'q|The last chapter, The Locked Gate, is only two pages long.|The Locked Gate|A chapter',
      'n|Our town holds the Harbor Lights Festival every August.|the Harbor Lights Festival|an event',
      'i|The play The Lost Umbrella has only two characters.|The Lost Umbrella|A play',
      'q|The short story The Last Bus takes place in one night.|The Last Bus|A short story',
      'n|The Declaration of Independence is on display in Washington, D.C.|the Declaration of Independence|a historic document',
    ],
    high: [
      'i|Two of the songs on the album Blue Hour were recorded in a barn.|Blue Hour|An album',
      'q|The best track on the album Slow Weather is called Kites.|Kites|A song',
      'q|An episode called The Wrong Key opens the new season of the series Harbor Nine.|The Wrong Key|An episode',
      'i|The podcast Small Hours covers one invention in each episode.|Small Hours|A podcast',
      'i|The newspaper The Valley Record printed the letter on its front page.|The Valley Record|A newspaper',
      'q|The article Why Bridges Hum appeared in a science magazine.|Why Bridges Hum|An article',
      'i|Vincent van Gogh painted The Starry Night in 1889.|The Starry Night|A painting',
      'n|The Magna Carta was sealed in 1215.|the Magna Carta|a historic document',
      'n|One chapter of the book is about the Industrial Revolution.|the Industrial Revolution|a period of history',
      'i|The opera The Glass Well was written for six singers.|The Glass Well|An opera',
      'q|The essay On Losing Umbrellas is the funniest piece in the book.|On Losing Umbrellas|An essay',
      'n|Visitors can walk across the Brooklyn Bridge for free.|the Brooklyn Bridge|a bridge',
    ],
    make: ([kind, sentence, title, what]) => ({
      text: sentence, ask: `Which form does ${title} take in a school paper?`, key: TITLE[kind as 'i' | 'q' | 'n'],
      why: kind === 'i' ? `${what} is a whole work of its own, so its title takes italics.` : kind === 'q' ? `${what} is a short work or part of a bigger one, so its title takes quotation marks.` : `It’s the name of ${what}, not the title of a work, so capitals are enough.`,
      wrong: [
        ...(kind === 'i' ? [] : [w(TITLE.i, kind === 'q' ? 'title-whole' : 'title-name')]), ...(kind === 'q' ? [] : [w(TITLE.q, kind === 'i' ? 'title-part' : 'title-name')]),
        w(TITLE.b, 'title-both'), ...(kind === 'n' ? [] : [w(TITLE.n, 'title-plain')]),
      ],
    }),
  },
  {
    id: 'en.g.c18',
    lesson: {
      idea: 'An ellipsis is a small promise: I left words out here, and I didn’t change what they said. Cut a side remark and mark the spot. Keep any word the meaning hangs on, like “not” or “hardly”. Then read what’s left. It should still be a sentence.',
      pair: [
        ['“It is not … a toy.”', 'The writer’s words: “It is not, I admit, a toy.”'],
        ['“It is … a toy.”', 'The “not” went missing.'],
      ],
    },
    // who | the original | honest | changes the meaning | falls apart
    low: [
      'A review|The soup is not, as the sign claims, the best in town.|The soup is not … the best in town.|The soup is … the best in town.|The soup is not, as the … in town.',
      'One letter|The house was never, even in its best years, a hotel.|The house was never … a hotel.|The house was … a hotel.|The house was never, even in … a hotel.',
      'A field guide|These berries are not, whatever your uncle says, safe to eat.|These berries are not … safe to eat.|These berries are … safe to eat.|These berries are not, whatever your … to eat.',
      'A ship’s log|We had hardly, after nine weeks at sea, any water left.|We had hardly … any water left.|We had … water left.|We had hardly, after … any water left.',
      'A sign|No boats, large or small, may land here after dark.|No boats … may land here after dark.|… boats … may land here after dark.|No boats, large or … may land here after dark.',
      'The critic|The sequel is rarely, to be fair, as dull as the first film.|The sequel is rarely … as dull as the first film.|The sequel is … as dull as the first film.|The sequel is rarely, to … as dull as the first film.',
      'A diary|Nobody, not even the captain, could find the harbor.|Nobody … could find the harbor.|… even the captain … could find the harbor.|Nobody, not … could find the harbor.',
      'An old manual|The bell should not, for any reason at all, be rung at night.|The bell should not … be rung at night.|The bell should … be rung at night.|The bell should not, for … be rung at night.',
      'The scientist|The results do not, at least so far, support the idea.|The results do not … support the idea.|The results do … support the idea.|The results do not, at … support the idea.',
      'A travel book|The road is no longer, since the flood, open to trucks.|The road is no longer … open to trucks.|The road is … open to trucks.|The road is no longer, since the … open to trucks.',
    ],
    high: [
      'A newspaper|The town did not, in spite of the rumors, sell the old theater.|The town did not … sell the old theater.|The town did … sell the old theater.|The town did not, in spite of … sell the old theater.',
      'The biographer|The painter never, in forty years of letters, mentioned the fire.|The painter never … mentioned the fire.|The painter … mentioned the fire.|The painter never, in forty … mentioned the fire.',
      'An engineer|The tower will not, according to every test we ran, lean more each year.|The tower will not … lean more each year.|The tower will … lean more each year.|The tower will not, according to … lean more each year.',
      'A reviewer|The game is seldom, once you learn the controls, difficult.|The game is seldom … difficult.|The game is … difficult.|The game is seldom, once you … difficult.',
      'A court record|The witness could not, when asked a second time, name the street.|The witness could not … name the street.|The witness could … name the street.|The witness could not, when … name the street.',
      'A gardener|Roses do not, in my experience, need much help from people.|Roses do not … need much help from people.|Roses do … need much help from people.|Roses do not, in my … need much help from people.',
      'The guidebook|The castle is hardly, despite its name, a castle.|The castle is hardly … a castle.|The castle is … a castle.|The castle is hardly, despite its … a castle.',
      'A memo|The spare keys are not, as some of you seem to think, free to borrow.|The spare keys are not … free to borrow.|The spare keys are … free to borrow.|The spare keys are not, as … free to borrow.',
      'A historian|The two poets never, so far as anyone can prove, met in person.|The two poets never … met in person.|The two poets … met in person.|The two poets never, so far as … met in person.',
      'A chef|This sauce should not, even if you are late, be rushed.|This sauce should not … be rushed.|This sauce should … be rushed.|This sauce should not, even if … be rushed.',
      'An explorer|The map was not, I soon found out, drawn by someone who had been there.|The map was not … drawn by someone who had been there.|The map was … drawn by someone who had been there.|The map was not, I … drawn by someone who had been there.',
    ],
    make: ([who, said, honest, sense, broken]) => ({
      text: `${who} says, “${said}”`, ask: 'Which shorter quotation is honest and reads well?', key: `“${honest}”`, why: 'Only a side remark is gone, the ellipsis shows where, and the meaning is the same.',
      wrong: [w(`“${honest.replace(' … ', ' ')}”`, 'cut-hidden'), w(`“${sense}”`, 'cut-sense'), w(`“${broken}”`, 'cut-broken')],
    }),
  },
  {
    id: 'en.g.c19',
    lesson: {
      idea: 'In front of a noun, a hyphen says “read these words as one idea”. A “slow-cooking class” teaches slow cooking. A “slow cooking class” just drags. After the noun, most such words stand apart. An adverb in -ly, like “newly”, needs no hyphen, since it already points ahead.',
      pair: [
        ['a five-mile walk', 'One idea in front of “walk”.'],
        ['We walked five miles.', 'No noun follows, so no hyphen.'],
      ],
    },
    // b: two words before a noun. y: three words before one. l: an -ly word. a: after the noun.
    low: [
      'b|The shop sells |hand|painted|tiles| from Spain.',
      'b|It was a |last|minute|change| to the script.',
      'b|The team built a |solar|powered|fan|.',
      'b|We took the |ten|mile|trail| around the lake.',
      'y|A |six|year|old|pianist| opened the show.',
      'l|It was a |carefully|drawn|map|.',
      'l|The |newly|hatched|turtles| crawled toward the water.',
      'l|A |badly|tuned|piano| can still be fun.',
      'a|The trail is |ten|miles|long| and mostly flat.',
      'a|The youngest pianist is |six|years|old|.',
      'a|The tiles are |painted|by|hand| in Spain.',
    ],
    high: [
      'y|The stage has a |ten|foot|high|wall| made of paper.',
      'y|The |out|of|date|signs| sent us to the wrong platform.',
      'y|This is a |day|by|day|guide| to the night sky.',
      'b|A |slow|moving|river| drops its mud before it reaches the sea.',
      'b|The crew wore |heat|resistant|gloves| to lift the glass.',
      'b|The library keeps a |little|known|map| of the tunnels.',
      'l|The |brightly|lit|window| drew moths all night.',
      'l|The |recently|discovered|letters| fill a gap in the story.',
      'l|An |unusually|quiet|crowd| waited outside the hall.',
      'a|The wall on the stage is |ten|feet|high| and made of paper.',
      'a|Half of the signs in the station are |out|of|date|.',
      'a|The seedlings grew |day|by|day| under the lamp.',
    ],
    make: ([kind, pre, a, b, c, d, post]) => {
      if (kind === 'y') return {
        text: gap(pre, post), ask: MARKS, key: `${a}-${b}-${c} ${d}`, why: `The three words act as one idea in front of “${d}”, so hyphens tie them together.`,
        wrong: [w(`${a}-${b} ${c} ${d}`, 'hyphen-part'), w(`${a} ${b}-${c} ${d}`, 'hyphen-part'), w(`${a} ${b} ${c} ${d}`, 'hyphen-missing')],
      }
      // Two words and a noun, or three words with none after them.
      const apart = `${a} ${b} ${c}`, first = `${a}-${b} ${c}`, all = `${a}-${b}-${c}`, last = `${a} ${b}-${c}`
      if (kind === 'b') return {
        text: gap(pre, d), ask: MARKS, key: first, why: `“${cap(a)}” and “${b}” act as one idea in front of “${c}”, so a hyphen ties them together.`,
        wrong: [w(apart, 'hyphen-missing'), w(all, 'hyphen-noun'), w(last, 'hyphen-noun')],
      }
      if (kind === 'l') return {
        text: gap(pre, d), ask: MARKS, key: apart, why: `“${cap(a)}” ends in -ly, so readers already know it describes “${b}”. No hyphen is needed.`,
        wrong: [w(first, 'hyphen-ly'), w(all, 'hyphen-ly'), w(last, 'hyphen-noun')],
      }
      return {
        text: gap(pre, d), ask: MARKS, key: apart, why: 'No noun follows for these words to describe as one idea, so they stay apart.',
        wrong: [w(first, 'hyphen-loose'), w(last, 'hyphen-loose'), w(all, 'hyphen-loose')],
      }
    },
  },
  {
    id: 'en.g.c21',
    lesson: {
      idea: 'An apostrophe in a contraction marks a hole. It goes exactly where letters dropped out: “do not” loses its second o, so “don’t”. It doesn’t mark the place where two words met. If no letters are missing, there’s no hole and no apostrophe.',
      pair: [
        ['Let’s go.', '“Let us”, with the u gone.'],
        ['The gate lets us in.', 'Just a verb. Nothing is missing.'],
      ],
    },
    // before | right | wrong | wrong | wrong | after | the long form
    low: [
      'The printer |won’t|wont|wo’nt|will’nt| start until you close the lid.|will not',
      'We |couldn’t|couldnt|could’nt|coul’dnt| hear the bell over the waves.|could not',
      'The owls |don’t|dont|do’nt|don’ot| mind the rain.|do not',
      '|They’ll|Theyll|The’yll|Theyl’l| be here before the soup gets cold.|they will',
      'The store opens at nine |o’clock|oclock|o clock|oc’lock| on Sundays.|of the clock',
      '|Let’s|Lets|Lets’|Le’ts| meet under the clock.|let us',
      'The ladder |isn’t|isnt|is’nt|is’not| long enough.|is not',
      '|You’ve|Youve|You’v|Yo’uve| dropped a glove.|you have',
      'The clock |doesn’t|doesnt|does’nt|dosen’t| chime after midnight.|does not',
      'I |shouldn’t|shouldnt|should’nt|shouldn’ot| have used the good scissors.|should not',
      'The seats |weren’t|werent|were’nt|wer’ent| numbered.|were not',
    ],
    high: [
      'Starting tomorrow, this ticket |lets|let’s|lets’|let| you ride all day.|',
      'These days, a wide brim |lets|let’s|lets’|let| the gardener work at noon.|',
      'Nobody told us that |they’d|theyd|the’yd|theyd’| moved the meeting to the roof.|they had',
      'The bridge |hasn’t|hasnt|has’nt|hasn’ot| been painted since it opened.|has not',
      '|Who’d|Whod|Wh’od|Whod’| have guessed that the statue was hollow?|who would',
      'The violin |wouldn’t|wouldnt|would’nt|wouldn’ot| stay in tune in the cold hall.|would not',
      'Some of the stars we see may be gone, but we |can’t|cant|ca’nt|can’ot| tell by looking.|cannot',
      '|We’d|Wed|W’ed|Wed’| better tie up the boat before the tide turns.|we had',
      '|There’s|Theres|Ther’es|Theres’| a second staircase behind the bookcase.|there is',
      'The guide |didn’t|didnt|did’nt|didn’ot| say which of the two doors was real.|did not',
      '|Let’s|Lets|Lets’|Le’ts| start with the oldest photograph and work forward.|let us',
      'The twins |aren’t|arent|are’nt|ar’ent| speaking until the game is over.|are not',
    ],
    make: ([pre, key, x, y, z, post, long]) => ({
      text: gap(pre, post), ask: 'Which choice is written correctly here?', key,
      why: long ? `It’s short for “${long}”, and the apostrophe stands where the letters dropped out.` : 'Here “lets” means “allows”. No letters are missing, so there’s no apostrophe.',
      wrong: long ? [x, y, z].map((o) => w(o, o.includes('’') ? 'apos-place' : 'apos-none')) : [w(x, 'apos-false', '“Let’s” is short for “let us”, and that doesn’t fit here.'), w(y, 'apos-false'), w(z, 'verb-plural')],
    }),
  },
]
