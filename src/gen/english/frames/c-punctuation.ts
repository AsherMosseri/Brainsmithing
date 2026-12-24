// Strand C: punctuation inside a sentence.

import { at, cap, gap, MARKS, w, type EnglishSkill, type Wrong } from './kit.ts'

/** Two words, each with a capital or without: the four ways to write them. */
function capitals(phrase: string): { key: string; wrong: Wrong[] } {
  const words = phrase.split(' ')
  const from = words.length - 2, last = words.slice(from)
  const flip = (x: string) => (/^[A-Z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : cap(x))
  const ways: [boolean, boolean][] = [[true, false], [false, true], [true, true]]
  return {
    key: phrase,
    wrong: ways.map(([a, b]) => {
      const got = [a ? flip(last[0]) : last[0], b ? flip(last[1]) : last[1]]
      // Said of the first word that's off.
      const off = a ? last[0] : last[1]
      return w([...words.slice(0, from), ...got].join(' '), /^[A-Z]/.test(off) ? 'cap-missing' : 'cap-extra')
    }),
  }
}

export const C: readonly EnglishSkill[] = [
  {
    id: 'en.g.c01',
    lesson: {
      idea: 'In a series, commas are the walls between items. One after each item, with the last just before “and”, lets readers count at a glance. No wall goes before the first item or after “and”.',
      pair: [
        ['Pack a map, a rope, and a lamp.', 'Three items, easy to count.'],
        ['Pack a map a rope, and a lamp.', 'The first two blur together.'],
      ],
    },
    // s, a series: before | the word before the list | item | item | last item | after. p, a pair: the same with one item fewer.
    all: [
      's|Every rescue kit |holds|a compass|a whistle|a mirror|.',
      's|A string quartet |has|two violins|a viola|a cello|.',
      's|This soup |needs|carrots|lentils|lemon| before it simmers.',
      's|The atlas |shows|rivers|roads|railways| in different colors.',
      's|My neighbor |grows|beans|squash|corn| in the same bed.',
      's|The puppet |has|wooden hands|glass eyes|a paper hat|.',
      's|The rover |carries|a drill|a camera|a tiny weather station|.',
      's|One shop on our street |repairs|clocks|radios|music boxes| from all over the state.',
      's|Our beach |attracts|surfers|painters|kite flyers| all year.',
      's|The exhibit |includes|masks|drums|woven baskets| from three islands.',
      's|The tide pool |hides|crabs|anemones|sea stars| under its ledges.',
      's|The robot |sorts|bolts|washers|springs| by size.',
      's|Our librarian |saves|old maps|menus|ticket stubs| for the town archive.',
      's|The band |packed|cables|spare strings|two amplifiers| into one van.',
      's|The Amazon |shelters|pink dolphins|giant otters|electric eels|.',
      's|The carpenter |chose|oak|maple|walnut| for the chess set.',
      's|The sculptor |bent|spoons|forks|bicycle chains| into a flock of birds.',
      's|Each quilt |shows|a barn|a river|a field of stars|.',
      's|The inventor |sketched|gears|pulleys|wings| on the backs of envelopes.',
      's|Our weather station |measures|wind|rain|sunlight| every ten minutes.',
      's|The bakery |sells|rolls|pies|rye bread| until noon.',
      'p|My lunch box |held|a pear|a thermos| of soup.',
      'p|The scarecrow |wears|a straw hat|one boot|.',
      'p|The trail map |shows|the springs|the shelters|.',
      'p|A tailor in town |sews|costumes|flags| for the theater.',
      'p|The lake |feeds|two streams|a canal|.',
      'p|The case |protects|the violin|its bow| from the rain.',
      'p|Our coach |carries|a whistle|a stopwatch| everywhere.',
      'p|The cave |hides|a pool|a narrow tunnel| behind it.',
    ],
    make: ([kind, pre, verb, ...f], tier) => {
      if (kind === 'p') {
        const [a, b, post] = f
        return {
          text: gap(pre, ` ${b}${post}`), ask: MARKS, key: `${verb} ${a} and`, why: 'There are only two items, and “and” joins them with no comma.',
          wrong: [w(`${verb} ${a}, and`, 'pair-comma'), w(`${verb} ${a} and,`, 'list-end'), w(`${verb}, ${a} and`, 'object-comma')],
        }
      }
      const [a, b, c, post] = f
      return {
        text: gap(pre, ` ${c}${post}`), ask: MARKS, key: `${verb} ${a}, ${b}, and`, why: 'Each item before “and” takes a comma, and nothing else does.',
        wrong: [at(tier, w(`${verb} ${a} ${b}, and`, 'list-comma'), w(`${verb} ${a} ${b}, and`, 'list-comma'), w(`${verb} ${a}, ${b} and,`, 'list-end')), w(`${verb} ${a}, ${b}, and,`, 'list-end'), tier === 1 ? w(`${verb} ${a}; ${b}; and`, 'list-semi') : w(`${verb}, ${a}, ${b}, and`, 'object-comma')],
      }
    },
  },
  {
    id: 'en.g.c02',
    lesson: {
      idea: 'When items in a series have commas of their own, more commas can’t show where each item ends. Promote the marks between items to semicolons and keep commas inside them. Readers see the big breaks first, then the small ones.',
      pair: [
        ['Milan, Italy; Paris, France; and Bonn, Germany', 'Three places, clearly.'],
        ['Milan, Italy, Paris, France, and Bonn, Germany', 'It could be six.'],
      ],
    },
    // Before | item (main, detail) | item | last item | after. The detail follows a slash.
    all: [
      'Our tour stops in |Quito/Ecuador|Cusco/Peru|La Paz, Bolivia|.',
      'Our road trip passed through |Boise/Idaho|Salem/Oregon|Reno, Nevada|.',
      'The photographer has worked in |Cairo/Egypt|Athens/Greece|Rome, Italy|.',
      'This year’s finalists came from |Austin/Texas|Mobile/Alabama|Tampa, Florida|.',
      'Silk was shipped from |Venice/Italy|Bursa/Turkey|Lyon, France|.',
      'The panel included |Bao/a pilot|Rosa/a welder|Kofi, a chef|.',
      'Our crew was |Dev/the navigator|Hana/the cook|Omar, the engineer|.',
      'Tonight’s band is |Wen/on drums|Tara/on bass|Gabe, on guitar|.',
      'The judges were |Uma/a baker|Quinn/a farmer|Lena, a chemist|.',
      'Our play stars |Nadia/a spy|Viktor/a tailor|Imani, a ghost|.',
      'Astronauts landed on the Moon on |July 20/1969|November 19/1969|February 5, 1971|.',
      'The bridge closed for repairs on |March 1/2019|April 9/2021|June 2, 2024|.',
      'The bookmobile will come on |Monday/May 4|Thursday/May 7|Saturday, May 9|.',
      'My aunt has lived in |Portland/Maine|Portland/Oregon|Portland, Tennessee|.',
      'The chess club mails its moves to players in |Oslo/Norway|Lagos/Nigeria|Kyoto, Japan|.',
      'The singer grew up in |Kingston/Jamaica|Toronto/Canada|Leeds, England|.',
      'The novel follows |Marta/a clockmaker|Jonah/a runaway|Pip, a talking crow|.',
      'The hallway posters honor |Mae Jemison/an astronaut|Jane Goodall/a primatologist|Rachel Carson, a biologist|.',
      'The longest bus route links |Fargo/North Dakota|Omaha/Nebraska|Tulsa, Oklahoma|.',
      'The top three spellers were |Zoe/age nine|Arlo/age ten|Mina, age eight|.',
      'The choir’s tour stops in |Oslo|Paris|Rome|.',
      'The stew simmers with |leeks|barley|thyme| all afternoon.',
      'The quilt has squares from |Texas|Maine|Ohio|.',
      'My pack held |rope|matches|a flute|.',
      'The mural shows |a heron|a fox|an owl|.',
      'This store sells |yarn|cloth|buttons| of every color.',
      'The trail passes |a mill|a dam|a school| on its way to town.',
      'The crew included |a cook|a pilot|two divers|.',
    ],
    make: ([pre, one, two, three, post], tier) => {
      const [a, x] = one.split('/'), [b, y] = two.split('/')
      // Items with no commas of their own: ordinary commas do.
      if (x === undefined) return {
        text: gap(pre, ` ${three}${post}`), ask: MARKS, key: `${a}, ${b}, and`, why: 'No item has a comma inside it, so plain commas are enough.',
        wrong: [w(`${a}; ${b}; and`, 'list-semi'), w(`${a}, ${b}; and`, 'list-semi'), tier === 1 ? w(`${a} ${b}, and`, 'list-comma') : w(`${a}; ${b}, and`, 'list-semi')],
      }
      return {
        text: gap(pre, ` ${three}${post}`), ask: MARKS, key: `${a}, ${x}; ${b}, ${y}; and`, why: 'The items have commas inside them, so semicolons mark where each one ends.',
        wrong: [w(`${a}, ${x}, ${b}, ${y}, and`, 'list-flat'), w(`${a}, ${x}; ${b}, ${y}, and`, 'list-mixed'), tier === 1 ? w(`${a}; ${x}, ${b}; ${y}, and`, 'list-inside') : w(`${a}, ${x}, ${b}, ${y}; and`, 'list-mixed', 'One semicolon alone splits the list in two uneven parts.')],
      }
    },
  },
  {
    id: 'en.g.c03',
    lesson: {
      idea: 'An opener sets the scene before the main sentence starts. A comma after it tells readers where the scene ends and the action begins. Leave it out when the verb comes straight after, because then nothing has ended yet.',
      pair: [
        ['Under the old bridge, two otters played.', 'The scene, then the action.'],
        ['Under the old bridge lived two otters.', 'The verb comes next, so no comma.'],
      ],
    },
    // o: an opener. v: an opener with the verb straight after it.
    low: [
      'o|After the volcano |erupted|the| sky stayed dark for a week.',
      'o|As soon as the lake |froze|the| children ran for their skates.',
      'o|If you climb the spiral |stairs|a| tiny door leads to the roof.',
      'o|While the crew was digging a |well|a| spring burst out of the sand.',
      'o|Because the ink was |wet|nobody| could touch the poster.',
      'o|Although the seeds were ten years |old|half| of them sprouted.',
      'o|When the power went |out|the| elevator stopped between floors.',
      'o|Since nobody owned a |clock|the| village woke to a drum.',
      'o|Whenever the air is |clear|the| tower has a view of three states.',
      'o|As the last seconds ticked |away|the| goalie blocked a corner kick.',
    ],
    high: [
      'o|According to the oldest map in the |archive|the| town once had a harbor.',
      'o|Unlike most other kinds of |bears|the| giant panda eats almost nothing but bamboo.',
      'o|After three failed tries and one small |fire|the| engine finally started.',
      'o|To the surprise of everyone in the |room|the| smallest pumpkin weighed the most.',
      'v|Among the ruins |stood|a| single unbroken column.',
      'v|Behind the painting |was|a| letter that nobody had opened.',
      'v|Beneath the frozen crust of Europa |lies|a| deep ocean, scientists think.',
      'v|At the end of the long hallway |hung|a| portrait of the first mayor.',
      'v|Inside the clay jar |were|two| hundred silver coins.',
      'v|On the far side of the river |begins|a| forest older than the town.',
      'v|Over the workshop door |hangs|a| wooden sign in the shape of a saw.',
    ],
    make: ([kind, pre, last, next, post]) => ({
      ...(kind === 'o' ? {
        text: gap(pre, post), ask: MARKS, key: `${last}, ${next}`, why: 'A comma marks the end of the opener and the start of the main sentence.',
        wrong: [w(`${last} ${next}`, 'no-comma'), w(`${last}; ${next}`, 'half-semi'), w(`${last}. ${cap(next)}`, 'cut-before')],
      } : (() => {
        const cut = pre.trimEnd().lastIndexOf(' ') + 1, noun = pre.slice(cut).trimEnd()
        return {
          text: gap(pre.slice(0, cut), post), ask: MARKS, key: `${noun} ${last} ${next}`, why: 'The verb comes straight after the opener, and its subject after that, so nothing separates them.',
          wrong: [w(`${noun}, ${last} ${next}`, 'extra-comma'), w(`${noun} ${last}, ${next}`, 'subject-comma'), w(`${noun}; ${last} ${next}`, 'half-semi')],
        }
      })()),
    }),
  },
  {
    id: 'en.g.c04',
    lesson: {
      idea: 'Before “and” or “but”, look at what follows. If it’s a new subject with its own verb, a comma tells readers a second sentence is starting. If the same subject just does one more thing, skip the comma and keep the two actions close.',
      pair: [
        ['The owl turned, and the mouse froze.', 'A new subject, so a comma.'],
        ['The owl turned and froze.', 'One owl, two actions.'],
      ],
    },
    // c: two sentences. p: one subject, two verbs.
    low: [
      'c|The storm knocked out the |lights|and|the| band played by lantern.',
      'c|The team’s first rocket |failed|but|the| second one reached orbit.',
      'c|The bread is still |warm|and|the| butter is on the table.',
      'c|The river |rose|but|the| new wall kept the town dry.',
      'c|The film was |long|but|nobody| left early.',
      'p|The heron caught a |fish|and|swallowed| it whole.',
      'p|A baker folded the |dough|and|left| it to rise.',
      'p|The students |designed|and|built| a bridge of dry spaghetti.',
      'p|The children |sang|and|clapped| along with the band.',
      'p|The clerk stamped the |letter|and|slid| it under the glass.',
    ],
    high: [
      'c|One archive had survived two |floods|but|the| oldest letters were still damp.',
      'c|Sound needs something to travel |through|and|space| is almost empty.',
      'c|The two teams used the same |motor|but|only| one of them added a cooling fan.',
      'c|The orchestra tuned for ten |minutes|and|the| audience mistook it for the first piece.',
      'c|The fossil looked like a |bird|but|its| tail belonged to a reptile.',
      'p|The botanist wants to climb the |ridge|and|photograph| a flower that nobody has named.',
      'p|A small octopus can squeeze through a gap the size of a |coin|and|vanish| into the reef.',
      'p|Two engineers had to rebuild the |engine|and|test| it before breakfast.',
      'p|The blacksmith has to heat the |iron|and|bend| it around the wheel before it cools.',
      'p|The old telescope can still find the rings of |Saturn|and|show| them sharp and clear.',
    ],
    make: ([kind, pre, last, link, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'c' ? {
        key: `${last}, ${link} ${next}`, why: `A new subject and verb follow “${link}”, so a comma comes before it.`,
        wrong: [w(`${last} ${link}, ${next}`, 'late-comma'), w(`${last}, ${link}, ${next}`, 'late-comma', `One comma, before “${link}”, is enough. Nothing separates it from what follows.`), w(`${last}, ${next}`, 'splice')],
      } : {
        key: `${last} ${link} ${next}`, why: 'The same subject does both things, so nothing goes between them.',
        wrong: [w(`${last}, ${link} ${next}`, 'verb-pair'), w(`${last}; ${link} ${next}`, 'verb-pair-semi'), w(`${last} ${link}, ${next}`, 'late-comma', `Nothing separates “${link}” from the verb that follows it.`)],
      }),
    }),
  },
  {
    id: 'en.g.c05',
    lesson: {
      idea: 'However long a subject gets, it belongs to its verb. A single comma between them stops readers just as the point arrives. If a detail interrupts, fence it with two commas, one on each side, so the sentence can close up again.',
      pair: [
        ['The tallest tree in the park is a pine.', 'Subject and verb stay together.'],
        ['That tree, a pine, is the tallest.', 'A detail with a comma on each side.'],
      ],
    },
    // n: nothing between. i: a detail between.
    low: [
      'n|The oldest clock in the |museum|still| keeps good time.',
      'n|The smell of fresh |bread|drifts| through the whole building.',
      'n|The person who found the |ring|returned| it the same day.',
      'n|The bridge over the |canal|opens| for tall ships.',
      'n|Learning to juggle four |balls|takes| patience.',
      'n|The boat with the red |sails|won| by a length.',
      'i|The largest |planet|Jupiter|has| dozens of moons.',
      'i|The town’s only |bus|a green one|stops| at the library.',
      'i|My neighbor’s |parrot|Biscuit|sings| in the morning.',
      'i|The first |chapter|the shortest|is| the funniest.',
    ],
    high: [
      'n|What surprised the divers |most|was| the silence.',
      'n|The letters that the lighthouse keeper wrote each |night|fill| eleven boxes.',
      'n|Whoever painted the ceiling of this tiny |theater|knew| a great deal about birds.',
      'n|The number of bicycles parked outside the |station|doubles| every spring.',
      'n|The engineer responsible for the longest tunnel in the |country|grew| up on a flat island.',
      'n|Finding a parking spot near the |stadium|requires| luck and an early start.',
      'i|The tallest animal on |land|the giraffe|sleeps| only a few hours a day.',
      'i|The hardest part of the |climb|a wall of loose rock|comes| just before the top.',
      'i|The oldest instrument on |display|a flute made of bone|was| found in a cave.',
      'i|The last |question|the one about tides|stumped| everybody.',
    ],
    make: ([kind, pre, last, x, y, z]) => ({
      text: gap(pre, kind === 'n' ? y : z), ask: MARKS,
      ...(kind === 'n' ? {
        key: `${last} ${x}`, why: 'The subject runs right up to its verb, with nothing in between.',
        wrong: [w(`${last}, ${x}`, 'subject-comma'), w(`${last}; ${x}`, 'subject-mark'), w(`${last}: ${x}`, 'subject-mark')],
      } : {
        key: `${last}, ${x}, ${y}`, why: 'The detail in the middle has a comma on each side, so the subject and verb still connect.',
        wrong: [w(`${last}, ${x} ${y}`, 'one-comma'), w(`${last} ${x}, ${y}`, 'one-comma'), w(`${last}; ${x}, ${y}`, 'half-semi')],
      }),
    }),
  },
  {
    id: 'en.g.c07',
    lesson: {
      idea: 'Commas around a clause say “you could skip this”. Leaving them out says “you need this to know which one I mean”. So the same words can point something out or just add a detail. For things, use “that” to point and “which” to add.',
      pair: [
        ['The mug that has a chip is mine.', 'It says which mug.'],
        ['My mug, which has a chip, is blue.', 'It adds a detail about one mug.'],
      ],
    },
    // x: an added detail (a comma follows the clause in the sentence). r: says which one.
    low: [
      'x|The |Nile|empties| into the Mediterranean Sea, is one of the longest rivers on Earth.',
      'x|Our |kitchen|faces| east, is bright by six in the morning.',
      'x|The planet |Neptune|takes| about 165 years to circle the Sun, was discovered in 1846.',
      'x|My left |shoe|has| a hole in it, squeaks when it rains.',
      'x|The Statue of |Liberty|arrived| in 350 pieces, was a gift from France.',
      'r|The |shelf|sits| closest to the oven gets warm.',
      'r|The |key|opens| the attic is the small brass one.',
      'r|The |song|won| the contest was written on a bus.',
      'r|The |lamp|fell| off the desk still works.',
      'r|A |knot|slips| is no use to a climber.',
    ],
    high: [
      'x|The Great Barrier |Reef|stretches| for more than a thousand miles, is built by animals smaller than a fingernail.',
      'x|The town’s only |theater|was| closed for ten years, reopened with a puppet show.',
      'x|The Eiffel |Tower|was| meant to stand for only twenty years, is still the tallest structure in Paris.',
      'x|The Mona |Lisa|hangs| behind thick glass, is smaller than most visitors expect.',
      'x|Lake |Baikal|holds| about a fifth of the world’s fresh surface water, is in Siberia.',
      'r|The only |photograph|shows| all four inventors together was taken by accident.',
      'r|The |bacteria|give| some hot springs their bright colors thrive in heat.',
      'r|Any |bridge|carries| trains has to be checked for cracks.',
      'r|The |fossils|interest| the team most are no bigger than a grain of rice.',
      'r|The one |ingredient|makes| this bread rise is invisible.',
    ],
    make: ([kind, pre, noun, verb, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'x' ? {
        key: `${noun}, which ${verb}`, why: 'There’s only one, so the clause just adds a detail, and it already has a comma after it.',
        wrong: [w(`${noun} which ${verb}`, 'one-comma'), w(`${noun} that ${verb}`, 'that-extra'), w(`${noun}, that ${verb}`, 'that-extra')],
      } : {
        key: `${noun} that ${verb}`, why: 'The clause says which one is meant, so no comma sets it off.',
        wrong: [w(`${noun}, that ${verb}`, 'extra-fenced'), w(`${noun}, which ${verb}`, 'extra-fenced'), w(`${noun}; that ${verb}`, 'half-semi')],
      }),
    }),
  },
  {
    id: 'en.g.c08',
    lesson: {
      idea: 'Next to a name, a description can do two jobs. In front of the name with no “a” or “the”, it works like a title and takes no commas. After the name, it’s an added detail, and commas on both sides let readers step past it.',
      pair: [
        ['Biologist Rachel Carson loved the sea.', 'It works like a title.'],
        ['Rachel Carson, a biologist, loved the sea.', 'It’s an extra detail.'],
      ],
    },
    // t: title, first name, last name, verb. d: name, description, verb.
    low: [
      't||Astronaut|Mae Jemison|carried| a dance poster into space.',
      't||Mathematician|Emmy Noether|changed| the way physicists think.',
      't||Inventor|Lewis Latimer|improved| the light bulb.',
      't||Painter|Diego Rivera|covered| whole walls with color.',
      't||Aviator|Bessie Coleman|learned| to fly in France.',
      'd|The composer |Bach|a father of twenty|wrote| more than a thousand pieces.',
      'd||Mount Kilimanjaro|a sleeping volcano|has| ice near its top.',
      'd||Nairobi|the capital of Kenya|has| a national park on its edge.',
      'd||Mercury|the smallest planet|has| no moons.',
      'd||Katherine Johnson|a mathematician|checked| the path of an early space flight.',
    ],
    high: [
      't|In 1903, |chemist|Marie Curie|won| her first Nobel Prize.',
      't|The books of |naturalist|John Muir|helped| people see why wild places matter.',
      't|For decades, |primatologist|Jane Goodall|studied| chimpanzees in Tanzania.',
      't|On many of his records, |trumpeter|Louis Armstrong|sings| as well as plays.',
      't|In the 1840s, |mathematician|Ada Lovelace|described| what a computer might one day do.',
      'd|In his notebooks, |Leonardo da Vinci|a left-handed writer|wrote| from right to left.',
      'd|Not far from the Great Pyramid, |Cairo|the largest city in Egypt|hums| with traffic day and night.',
      'd|For its size, |the hummingbird|a master of hovering|eats| an enormous amount.',
      'd|Every spring, |Kyoto|once the capital of Japan|fills| with visitors who come for the blossoms.',
      'd|On clear nights, |Saturn|the sixth planet from the Sun|looks| like a steady yellow star.',
    ],
    make: ([kind, pre, a, b, verb, post]) => {
      const flat = `${a} ${b} ${verb}`, both = `${a}, ${b}, ${verb}`, first = `${a}, ${b} ${verb}`, second = `${a} ${b}, ${verb}`
      return {
        text: gap(pre, post), ask: MARKS,
        ...(kind === 't' ? {
          key: flat, why: 'The description comes before the name like a title, and the two act as one subject.',
          wrong: [w(both, 'name-fenced'), w(first, 'name-fenced'), w(second, 'subject-comma')],
        } : {
          key: both, why: 'The description after the name is an added detail, so a comma goes on each side of it.',
          wrong: [w(flat, 'name-open'), w(first, 'one-comma'), w(second, 'one-comma')],
        }),
      }
    },
  },
  {
    id: 'en.g.c12',
    lesson: {
      idea: 'A colon before a list says “here they are”. It works only when the words before it could end with a period. After “are”, “such as” or “including”, the sentence is still running, so let the list follow with no mark at all.',
      pair: [
        ['Bring three things: a hat, water, and a map.', 'The first part is complete.'],
        ['The things to bring are a hat, water, and a map.', '“Are” leads straight in.'],
      ],
    },
    // f: a complete sentence, then a list. r: the sentence runs into its list.
    low: [
      'f|The puzzle box needs three |tools|a| key, a magnet, and a steady hand.',
      'f|The flag has three |colors|green|, white, and gold.',
      'f|This recipe has four |steps|chopping|, stirring, simmering, and waiting.',
      'f|Our robot can do two |jobs|sorting| the mail and watering the plants.',
      'f|The cave holds two kinds of |rock|limestone| and marble.',
      'r|The three colors of light on a screen |are|red|, green, and blue.',
      'r|Each kit comes with extras such |as|spare| wheels, a battery, and a screwdriver.',
      'r|Our choir sang songs |from|Ghana|, Brazil, and Ireland.',
      'r|The main parts of a volcano |are|the| magma chamber, the vent, and the crater.',
      'r|One shop sells tools |for|carving|, sanding, and polishing wood.',
    ],
    high: [
      'f|The museum’s newest room tells the story of one |invention|the| zipper.',
      'f|Early mapmakers marked everything a traveler might |need|wells|, bridges, inns, and shortcuts.',
      'f|A good knot has two |talents|holding| tight and coming loose when you want it to.',
      'f|The code broke because of one tiny |mistake|a| missing comma.',
      'f|The expedition packed for every kind of |weather|snow|, rain, wind, and burning sun.',
      'r|The animals that kept the campers awake |were|frogs|, owls, and one very loud raccoon.',
      'r|The reef is home to hundreds of species, |including|parrotfish|, sea turtles, and giant clams.',
      'r|To build the tower, the class |used|newspaper|, tape, and a lot of patience.',
      'r|The prize for the best design will go |to|Amara|, Wen, or Mateo.',
      'r|The scientist studies how plants respond |to|music|, touch, and light.',
    ],
    make: ([kind, pre, last, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'f' ? {
        key: `${last}: ${next}`, why: 'The words before the colon could end there, and what follows says exactly what they promised.',
        wrong: [w(`${last}; ${next}`, 'half-semi'), w(`${last} ${next}`, 'soft-list'), w(`${last}. ${cap(next)}`, 'cut-after')],
      } : {
        key: `${last} ${next}`, why: 'The words before the list aren’t a complete sentence, so it follows with no mark.',
        wrong: [w(`${last}: ${next}`, 'bad-colon'), w(`${last}; ${next}`, 'half-semi'), w(`${last}, ${next}`, 'extra-comma')],
      }),
    }),
  },
  {
    id: 'en.g.c16',
    lesson: {
      idea: 'Quotation marks let a voice into your sentence, and the other marks show where your voice takes over. In American style a comma or period slips inside the closing mark. A question mark stays inside too, when the speaker is the one asking.',
      pair: [
        ['“The ice is thin,” the guide said.', 'The comma sits inside.'],
        ['“Is the ice thin?” the guide asked.', 'The question mark replaces the comma.'],
      ],
    },
    // s: the words, then who said them. q: a question, then who asked. l: who said it, then the words.
    low: [
      's|“The bridge is |out|the| driver said.',
      's|“Nobody has opened this door in |years|whispered| the caretaker.',
      's|“The bees are |home|my| grandfather said.',
      's|“We leave at |dawn|the| captain announced.',
      'q|“Is this seat |taken|asked| the magician.',
      'q|“Who left the gate |open|the| farmer asked.',
      'q|“Can a crab swim |backward|the| child asked.',
      'l|The guide |said|The| tide turns at noon.”',
      'l|The referee |shouted|Play| on until the whistle.”',
      'l|The gardener |said|Please| feed the ducks lettuce, not bread.”',
    ],
    high: [
      's|“Every instrument in this room was built by |hand|the| curator explained.',
      's|“If you hear a click, stop |turning|the| locksmith said.',
      's|“The stars you see tonight are |old|the| astronomer told the class.',
      's|“A map is only somebody’s best |guess|the| explorer liked to say.',
      'q|“How did they lift the stones without a |crane|the| tourist wondered aloud.',
      'q|“Has anyone checked the |batteries|asked| the stage manager.',
      'q|“Why does the clock strike |thirteen|the| detective asked.',
      'l|The chemist |warned|Do| not shake the jar before opening it.”',
      'l|My aunt |called|Bring| me the good scissors from the top drawer.”',
      'l|The stranger on the train |whispered|Look| under the third stair.”',
    ],
    make: ([kind, pre, last, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 's' ? {
        key: `${last},” ${next}`, why: 'A comma sets off the quotation, and in American style it goes inside the closing mark.',
        wrong: [w(`${last}”, ${next}`, 'quote-out'), w(`${last}.” ${cap(next)}`, 'quote-cut'), w(`${last}” ${next}`, 'quote-bare')],
      } : kind === 'q' ? {
        key: `${last}?” ${next}`, why: 'The speaker is asking, so the question mark stays inside and no comma is needed.',
        wrong: [w(`${last}”? ${next}`, 'quote-ask'), w(`${last}?,” ${next}`, 'quote-two'), w(`${last},” ${next}`, 'quote-unasked')],
      } : {
        key: `${last}, “${next}`, why: 'A comma introduces the quotation, and the quoted sentence starts with a capital.',
        wrong: [w(`${last} “${next}`, 'quote-bare'), w(`${last}, “${next.toLowerCase()}`, 'quote-low'), w(`${last}; “${next}`, 'quote-semi')],
      }),
    }),
  },
  {
    id: 'en.g.c20',
    lesson: {
      idea: 'A capital tells readers “this is a name, one of a kind”. Lowercase says “this is any one of them”. So decide what you mean: a certain lake, or a lake. Directions and seasons are ordinary words. Regions, days, months, and languages are names.',
      pair: [
        ['We swam in Lake Erie.', 'One lake, by name.'],
        ['We swam in a cold lake.', 'Any cold lake.'],
      ],
    },
    // Before | the words with their capitals | after. The last two words are the ones in question.
    all: [
      'We camped beside |Lake Superior| last summer.',
      'The geese fly |far south| in autumn and return in March.',
      'The class visited |the Lincoln Memorial| before lunch.',
      'My cousin speaks |fluent Portuguese| at home.',
      'The festival begins on a |Friday evening| in October.',
      'The museum is on the |north side| of the river.',
      'A small crew of scientists spends every winter in |frozen Antarctica|.',
      'The ferry crosses |San Francisco| Bay in thirty minutes.',
      'The expedition crossed |the Pacific Ocean| on a raft of logs.',
      'The parade goes down |Main Street| every July.',
      'Our town has one |high school| and two libraries.',
      'The library lent us a |French dictionary| for the trip.',
      'The hikers followed a |narrow river| to the falls.',
      'The biggest storms come in the |early spring| here.',
      'My sister studies |marine biology| and plays the cello.',
      'The Grand Canyon was carved by the |Colorado River| over millions of years.',
      'The old maps are stored at |Princeton University| in a cool, dark room.',
      'The pilot flew over the |Rocky Mountains| at sunset.',
      'Our tour guide was a |retired captain| with a parrot.',
      'Our teacher collects |Japanese stamps| from the 1950s.',
      'Mariner 4 sent back the first close photographs of |dusty Mars| in 1965.',
      'We read a play about a |stubborn king| and three daughters.',
    ],
    make: ([pre, words, post]) => {
      const c = capitals(words), names = words.split(' ').slice(-2).filter((x) => /^[A-Z]/.test(x)).length
      return {
        text: gap(pre, post), ask: 'Which choice is capitalized correctly?', ...c,
        why: names === 2 ? 'Both words are part of a name, so both take a capital.' : names === 1 ? 'Only one of these words is a name, or comes from one.' : 'These are ordinary words here, not names.',
      }
    },
  },
]
