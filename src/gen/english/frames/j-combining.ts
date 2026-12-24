// Strand J: combining short sentences into one.

import { cap, COMBINES, w, type EnglishSkill, type Wrong } from './kit.ts'

/** The start of a sentence, moved to the middle of one. Only a name keeps its capital: add any new one here. */
const low = (s: string) => (/^(Mount)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1))

export const J: readonly EnglishSkill[] = [
  {
    id: 'en.g.j01',
    lesson: {
      idea: 'Two short sentences leave readers to work out how they connect. One small word can tell them. “But” turns, “so” gives a result, “and” adds, “or” offers a choice. Pick the connection you mean, and put a comma before it.',
      pair: [
        ['The path was icy, so we turned back.', 'The ice was the reason.'],
        ['The path was icy, but we went on.', 'The ice didn’t stop us.'],
      ],
    },
    // first | second | right word | wrong word
    low: [
      'The alarm didn’t ring|We missed the first train|so|but',
      'My violin is tiny|Its sound fills the hall|but|so',
      'The bridge was out|No cars could cross the river|so|but',
      'Penguins are birds|They cannot fly|but|so',
      'Our soup boiled over|The stove was a mess|so|but',
      'The map looked old|It was printed last week|but|so',
      'The night was cloudy|We saw no stars|so|but',
      'The box was heavy|One small child carried it upstairs|but|so',
      'Our museum closes at five|Nobody can go in at six|so|but',
      'The seeds were tiny|They grew into giant sunflowers|but|so',
    ],
    high: [
      'The key was made of wood|The metal detector never beeped|so|but',
      'A blue whale weighs more than twenty elephants|It eats animals no bigger than your thumb|but|so',
      'The river changed course|The old port is now miles from the water|so|but',
      'Nobody in the band could read music|The printed songs were no help to them|so|but',
      'The invention won no prizes|It is now in every kitchen|but|so',
      'Sound cannot travel through empty space|A crash there would make no noise|so|but',
      'The desert looks lifeless at noon|It is full of animals after dark|but|so',
      'The archive had no heat|The ink froze every winter|so|but',
      'The two islands are only three miles apart|Their birds sing different songs|but|so',
      'The clockmaker lost the drawings|The last gear had to be guessed|so|but',
    ],
    make: ([a, b, right, bad], tier) => {
      const s = low(b)
      return {
        text: `${a}. ${b}.`, ask: COMBINES, key: `${a}, ${right} ${s}.`,
        why: right === 'so' ? 'The second thing happened because of the first, and “so” says that.' : 'The second thing goes against what the first leads you to expect, and “but” says that.',
        wrong: [w(`${a}, ${bad} ${s}.`, 'wrong-link', bad === 'so' ? '“So” makes the second idea a result of the first, and it isn’t.' : '“But” sets the two against each other, and the second follows from the first.'), w(`${a}, ${s}.`, 'splice'), tier === 1 ? w(`${a} ${right}, ${s}.`, 'late-comma') : w(`${a}, or ${s}.`, 'wrong-link', '“Or” makes these two choices, and both are true.')],
      }
    },
  },
  {
    id: 'en.g.j03',
    lesson: {
      idea: '“Although”, “because” and “if” rank two ideas. The part they introduce becomes the background, and the other part becomes the point. Decide which idea you want readers to leave with, and let the other one lean on it.',
      pair: [
        ['Although it rained, the show was full.', 'The point is the full show.'],
        ['Although the show was full, it rained.', 'The point is the rain.'],
      ],
    },
    // background | point | right word | wrong word
    low: [
      'The trail was steep|Even the youngest hikers reached the top|Although|Because',
      'The oven was broken|The bread came out raw|Because|Although',
      'Our piano was out of tune|The concert was a success|Although|Because',
      'The lake was frozen|The ferry could not leave|Because|Although',
      'The book is short|It took ten years to write|Although|Because',
      'The lights went out|The actors finished by candlelight|When|Unless',
      'The tide was low|We could walk to the island|Because|Although',
      'Our robot has no eyes|It never bumps into a wall|Although|Because',
      'The glue was still wet|Nobody touched the model|Because|Although',
      'The bell rang|The horses walked to the gate by themselves|When|Unless',
    ],
    high: [
      'Cork is full of trapped air|It floats high in the water|Because|Although',
      'The painting is as wide as a bus|Few visitors notice it|Although|Because',
      'Bees love the clover in our meadow|The whole field hums all summer|Because|Although',
      'This recipe has only three ingredients|It takes two days to make|Although|Because',
      'The town sits below the level of the sea|Its streets stay dry|Although|Because',
      'The letters were written in code|It took a century to read them|Because|Although',
      'The telescope is in space|Clouds never block its view|Because|Although',
      'The four players had never met before|They performed as if they shared one mind|Although|Because',
      'The curtain rose|The audience saw a stage covered in real sand|When|Unless',
      'The bridge was built for horses|It now carries trucks|Although|Because',
    ],
    make: ([a, b, right, bad], tier) => {
      const x = low(a), y = low(b), UNLESS = '“Unless” means the second thing happens only if the first doesn’t.'
      const why = { Although: 'The first idea makes the second surprising, and “although” says so.', Because: 'The first idea is the reason for the second, and “because” says so.', When: 'The first event sets off the second, and “when” says so.' }[right]!
      const bads = { Although: '“Although” makes the second idea a surprise, and it isn’t one.', Because: '“Because” makes the first idea the reason for the second, and it isn’t.', Unless: UNLESS }[bad]!
      const link = right === 'Although' ? 'but' : 'so'
      return {
        text: `${a}. ${b}.`, ask: COMBINES, key: `${right} ${x}, ${y}.`, why,
        // Only one wrong choice a question can be crossed out by its shape. The rest have to be read.
        wrong: [
          w(`${bad} ${x}, ${y}.`, 'wrong-link', bads),
          tier === 1 || bad === 'Unless' ? w(`${a}, ${y}.`, 'splice') : w(`Unless ${x}, ${y}.`, 'wrong-link', UNLESS),
          tier === 3 ? w(`${right} ${x}. ${b}.`, 'cut-before') : w(`${right} ${x}, ${link} ${y}.`, 'double-link', `“${right}” and “${link}” do the same job here, and the sentence needs only one.`),
        ],
      }
    },
  },
  {
    id: 'en.g.j04',
    lesson: {
      idea: 'When two sentences share a noun, “who” or “which” can fold one into the other. Put the less important fact inside, right after the noun, with a comma on each side. The main fact keeps the main verb, and readers know which one counts.',
      pair: [
        ['The bridge, which is 90 years old, still opens.', 'Opening is the point.'],
        ['The bridge, which still opens, is 90 years old.', 'Its age is the point.'],
      ],
    },
    // noun | who or which | the detail | the main point | the pronoun for it
    low: [
      'The parrot|which|has lived in the library for years|knows six jokes|it',
      'My cousins|who|repair bicycles|once rode across Canada|they',
      'The Amazon River|which|begins high in the Andes|empties into the Atlantic|it',
      'The two librarians|who|used to be sailors|tie every parcel with perfect knots|they',
      'The old clock|which|has only one hand|is rarely wrong|it',
      'Mount Fuji|which|last erupted in 1707|draws climbers from all over the world|it',
      'Our new singers|who|joined the band yesterday|already know every song|they',
      'The Rosetta Stone|which|was found in 1799|helped scholars read Egyptian writing|it',
      'The two pilots|who|fly the mail plane|grew up on the island|they',
      'The oldest tree in the park|which|has been struck by lightning twice|still blooms|it',
    ],
    high: [
      'The Antikythera mechanism|which|was found in an ancient shipwreck|predicted the movements of the Moon|it',
      'The tuba players|who|sit behind everyone else|set the pace for the whole band|they',
      'The town’s only elevator|which|was built for a department store|now carries visitors to the museum|it',
      'The engineers|who|had never seen the ocean|designed a better anchor|they',
      'Glass|which|is made mostly from sand|can be recycled again and again|it',
      'The Library of Congress|which|began with a few hundred books|is now one of the largest libraries on Earth|it',
      'The puppet makers|who|work only at night|have carved more than a thousand hands|they',
      'The blue whale|which|is the largest animal ever known|feeds on tiny krill|it',
      'The mapmakers|who|walked every street in the city|found eleven that were on no map|they',
      'The Trans-Siberian Railway|which|runs from Moscow to the Pacific|is the longest rail line in the world|it',
    ],
    make: ([noun, who, detail, main, it]) => {
      return {
        text: `${noun} ${detail}. ${cap(it)} ${main}.`, ask: COMBINES, key: `${noun}, ${who} ${detail}, ${main}.`,
        why: `“${cap(who)}” folds the detail in right after the noun it belongs to, with a comma on each side.`,
        wrong: [w(`${noun} ${detail}, ${it} ${main}.`, 'splice'), w(`${noun}, ${it} ${detail}, ${main}.`, 'double-subject'), w(`${cap(who)} ${detail}, ${low(noun)} ${main}.`, 'which-cut')],
      }
    },
  },
  {
    id: 'en.g.j05',
    lesson: {
      idea: 'If one sentence only says what something is, you can drop “is” and slip the description in beside the name. Two commas hold it there. You lose a whole sentence and none of the meaning, and the main point comes sooner.',
      pair: [
        ['The cheetah, a fast cat, tires quickly.', 'One smooth sentence.'],
        ['The cheetah is a fast cat, it tires quickly.', 'Two sentences and a weak comma.'],
      ],
    },
    // name | is or was | what it is | the main point
    low: [
      'Saturn|is|a giant planet of gas|is less dense than water|it',
      'The cello|is|a cousin of the violin|has a voice close to a person’s|it',
      'Iceland|is|an island of volcanoes and glaciers|has very few trees|it',
      'The Vasa|was|a Swedish warship|sank on its first voyage|it',
      'Biscuit|is|the bakery’s cat|sleeps on the warm flour sacks|it',
      'The axolotl|is|a kind of salamander|can regrow a lost leg|it',
      'Venice|is|a city of canals|has hundreds of bridges|it',
      'The kiwi|is|a bird from New Zealand|cannot fly|it',
      'Halley’s Comet|is|a ball of ice and dust|returns about every 76 years|it',
      'The banjo|is|an instrument with African roots|has a drum for a body|it',
    ],
    high: [
      'The Hubble Space Telescope|is|a machine the size of a bus|has photographed galaxies billions of light-years away|it',
      'Harriet Quimby|was|a pilot from Michigan|flew across the English Channel in 1912|she',
      'Timbuktu|was|a center of learning in West Africa|held libraries full of handwritten books|it',
      'The mimic octopus|is|a shy animal of shallow seas|can imitate a flatfish or a sea snake|it',
      'Hedy Lamarr|was|a film star of the 1940s|helped invent a way to protect radio signals|she',
      'The quipu|was|a set of knotted cords|helped the Inca keep count of people and goods|it',
      'Death Valley|is|the lowest place in North America|blooms with wildflowers after a wet winter|it',
      'George Washington Carver|was|a scientist and a teacher|taught farmers that peanuts could restore worn-out soil|he',
      'Machu Picchu|is|a stone city high in the Andes|was built without iron tools|it',
      'Mary Anning|was|a fossil hunter from an English seaside town|found sea reptiles that amazed scientists|she',
    ],
    make: ([name, is, what, main, it]) => ({
      text: `${name} ${is} ${what}. ${cap(it)} ${main}.`, ask: COMBINES, key: `${name}, ${what}, ${main}.`,
      why: 'The description sits right beside the name, with a comma on each side, and the main point keeps the verb.',
      wrong: [w(`${name} ${is} ${what}, ${it} ${main}.`, 'splice'), w(`${name}, ${what} ${main}.`, 'name-cut'), w(`${name}, ${is} ${what}, ${main}.`, 'double-link', `“${cap(is)}” is left over from the first sentence, so there are two verbs and nothing to join them.`)],
    }),
  },
  {
    id: 'en.g.j06',
    lesson: {
      idea: 'When one person or thing does two actions together, you can turn the first into an -ing opener. It sets the main action in motion. The one doing both has to come right after the comma, or the wrong thing ends up in the picture.',
      pair: [
        ['Holding the rail, Wen looked down.', 'Wen did both.'],
        ['Holding the rail, the river looked tiny.', 'The river held the rail?'],
      ],
    },
    // doer | first action, past | the same, -ing | second action | an ending with the wrong subject | pronoun
    low: [
      'The falcon|folded its wings|folding its wings|dove toward the river|the river rushed closer|it',
      'The sisters|held the rope|holding the rope|lowered the piano to the street|the piano came down safely|they',
      'Our dog|heard the gate|hearing the gate|ran to the window|the window filled with light|it',
      'The skaters|bent low|bending low|gained speed|the ice flew past|they',
      'Three sailors|saw the lighthouse|seeing the lighthouse|began to cheer|cheers went up|they',
      'My cat|spotted a moth|spotting a moth|leaped onto the piano|the piano made a crash|it',
      'The engineers|tapped the pipe|tapping the pipe|listened for a loose part|a loose part rattled|they',
      'Two children|held hands|holding hands|crossed the icy bridge|the icy bridge seemed shorter|they',
      'The clowns|waved to the crowd|waving to the crowd|climbed out of a tiny car|a tiny car pulled up|they',
      'Our neighbors|smelled rain|smelling rain|covered the hay|the hay was covered just in time|they',
    ],
    high: [
      'The archaeologists|brushed away the last of the sand|brushing away the last of the sand|uncovered a painted door|a painted door appeared|they',
      'The octopus|changed from brown to white|changing from brown to white|slid under a ledge|a ledge gave it cover|it',
      'The astronauts|looked down at the night side of Earth|looking down at the night side of Earth|counted the storms|the storms were easy to count|they',
      'The editors|crossed out half the page|crossing out half the page|found the real beginning|the real beginning jumped out|they',
      'The violin makers|turned the wood toward the light|turning the wood toward the light|searched for flaws|no flaws could be seen|they',
      'The elephants|remembered the old path|remembering the old path|walked straight to the water|the water was reached by dusk|they',
      'The detectives|noticed mud on the ladder|noticing mud on the ladder|asked who had been in the garden|the garden became important|they',
      'Four climbers|leaned into the wind|leaning into the wind|inched across the glacier|the glacier seemed endless|they',
      'The stagehands|pulled on the ropes|pulling on the ropes|raised a painted moon|a painted moon rose over the stage|they',
      'The sea turtle|followed the light of the moon|following the light of the moon|crawled back to the waves|the waves were easy to find|it',
    ],
    make: ([who, past, gerund, main, wrongEnd, it], tier) => {
      const wrong: Wrong[] = [
        w(`${cap(gerund)}, ${wrongEnd}.`, 'dangler', 'The opener has to describe the noun right after the comma, and that noun didn’t do it.'),
        w(`${who} ${past}, ${it} ${main}.`, 'splice'),
        tier === 1 ? w(`${cap(gerund)}. ${who} ${main}.`, 'cut-before') : w(`${cap(gerund)}, and ${low(who)} ${main}.`, 'extra-joiner', 'The opener is only a phrase, so “and” has no sentence before it to join.'),
      ]
      return { text: `${who} ${past}. ${cap(it)} ${main}.`, ask: COMBINES, key: `${cap(gerund)}, ${low(who)} ${main}.`, why: `The opener describes the noun right after the comma, and ${low(who)} did both things.`, wrong }
    },
  },
]
