// Strand B, the rest: what makes a sentence, and mending two that ran together.

import { cap, gap, MARKS, w, type EnglishSkill, type Wrong } from './kit.ts'

export const B2: readonly EnglishSkill[] = [
  {
    id: 'en.g.b01',
    lesson: {
      idea: 'Length doesn’t make a sentence. “Hide.” is a whole one. It takes a main verb, someone or something that goes with it, and a thought that doesn’t leave readers waiting. A long string of words can miss any of these. In a command, the someone is “you”, though nobody says it.',
      pair: [
        ['The bell rang.', 'Three words, and complete.'],
        ['The bell that rang all night in the fog.', 'What about it? It never says.'],
      ],
    },
    // A sentence | a clause that leans | a phrase | a subject with no main verb
    low: [
      'The kettle whistled.|Because the kettle whistled all morning.|Whistling on the back of the stove.|The kettle on the back of the stove.',
      'Nobody answered the door.|When nobody answered the door.|Knocking on the door three times.|The man at the door with a ladder.',
      'Owls hunt at night.|Although owls hunt at night.|Hunting by sound in the dark.|An owl with wings as quiet as snow.',
      'Somebody left a boot on the roof.|If somebody left a boot.|To find a boot on the roof.|One wet boot.',
      'Watch your step.|Until you watch your step.|Watching every step.|The loose step near the top.',
      'The train was full, so we stood.|Since the train was full.|Standing by the doors.|The last train of the night.',
      'Moss grew on the north wall and over the gate.|Where moss grew on the wall.|Growing over the gate.|A wall of soft moss.',
      'It snowed.|After it snowed for two days and a night.|Covered in snow from the roof to the gate.|The first snow of the year in our valley.',
      'The paint is still wet.|While the paint is still wet.|Painted bright yellow.|A wall with a fresh coat of yellow.',
      'My cousin keeps bees behind the garage.|Whenever my cousin checks the bees.|To keep the bees warm.|Forty thousand bees.',
      'Two of the lights went out.|As two of the lights went out.|Flickering above the stage.|Two lights above the stage.',
    ],
    high: [
      'Hold the ladder until I reach the top.|Unless you hold the ladder until I reach the top.|Holding the ladder while the painter climbed.|The painter who held the ladder until noon.',
      'In the corner sat a robot with no arms.|Though a robot with no arms sat in the corner.|Sitting in the corner with no arms.|A robot in the corner, its arms in a box.',
      'What the map shows is wrong.|Because what the map shows is wrong.|To show what was wrong with the map.|The map that shows the river in the wrong place.',
      'The choir, tired but happy, sang one more.|As the choir sang one more song.|Tired but happy after one more song.|The choir, tired but happy after one more song.',
      'Those who arrived early found seats.|Before those who arrived early found seats.|Arriving early enough to find good seats.|Those who arrived early enough to find seats.',
      'Rain fell.|Since rain had fallen on every day of the trip.|Falling harder with every mile of the drive.|The rain that fell on every day of the trip.',
      'The door that nobody opens leads to a stage.|If the door that nobody opens leads to a stage.|Leading to a stage that nobody uses.|The door that leads to the old stage.',
      'Behind the waterfall is a room carved from rock.|Where a room was carved from the rock.|Carved from the rock behind the waterfall.|A room behind the waterfall, carved from rock.',
      'Finding the exit took an hour.|When finding the exit took an hour.|Finding the exit after an hour in the maze.|The hour that we spent in the maze.',
      'Nothing in the box was broken.|Although nothing in the box was broken.|Broken into more pieces than anyone could count.|Nothing in the box but straw and broken glass.',
      'Under the lake lies a town.|Since the lake covered the town.|Covered by the lake for a hundred years.|The town that lies under the lake.',
    ],
    make: ([key, leans, phrase, verbless]) => ({
      text: '', ask: 'Which of these is a complete sentence?', key,
      why: /^(Hold|Watch) /.test(key) ? 'It’s a command. The main verb comes first, and the subject is “you”, left unsaid.' : 'It has a main verb with its subject, and it doesn’t leave readers waiting.',
      wrong: [w(leans, 'frag-leans', `“${leans.split(' ')[0]}” makes it lean on a main sentence that isn’t there.`), w(phrase, 'frag-phrase'), w(verbless, 'frag-verb')],
    }),
  },
  {
    id: 'en.g.b04',
    lesson: {
      idea: 'A long subject can hold a whole clause, with a verb of its own. By the time readers get through it, the sentence feels finished. It isn’t. The subject is still waiting for its main verb. Cover the clause inside, and see whether anything is left for the subject to do.',
      pair: [
        ['The boat that sank last fall floats again.', 'The boat floats.'],
        ['The boat that sank last fall and floats again.', 'The boat what? Both verbs are inside.'],
      ],
    },
    // the long subject | main verb | with no helper | which or who | after
    low: [
      'The bridge that the crew finished in the rain |will open|opening|which| at noon.',
      'The bell that hung in the school for ninety years |now sits|now sitting|which| in the park.',
      'The only cat that likes the rain |is waiting|waiting|which| at the door.',
      'A letter that someone hid behind the clock |changed|changing|which| the whole story.',
      'The artist who lives above the bakery |has painted|painting|who| every roof in town.',
      'Every book that the flood reached |was dried|drying|which| by hand.',
      'The road that the storm washed out |leads|leading|which| to the only store.',
      'The seeds that we planted in an old boot |have sprouted|sprouting|which| at last.',
      'The first song that the band ever wrote |took|taking|which| nine minutes to play.',
      'A robot that can climb stairs |is cleaning|cleaning|which| the lighthouse.',
      'The chair that creaks whenever you sit down |belonged|belonging|which| to a sea captain.',
    ],
    high: [
      'The student who counted every star in the photograph |was using|using|who| a magnifying glass.',
      'What the crew found when they opened the last of the crates |surprised|surprising|which| even the captain.',
      'The rule that nobody may sing before the kettle boils |has lasted|lasting|which| for eighty years.',
      'The tunnel that miners dug under the river and later forgot |was found|being found|which| by a goat.',
      'An orchestra made up of people who met on a train |plays|playing|which| in the station each June.',
      'The idea that a whale could be weighed without a scale |seemed|seeming|which| absurd until someone tried it.',
      'The house where the two inventors argued about every screw |is now|being now|which| a museum of patience.',
      'The notebooks in which the botanist drew every flower in the valley |survived|surviving|which| the fire.',
      'A clock that runs on nothing but changes in the air |has been ticking|ticking|which| for more than a century.',
      'The last of the letters that the two friends sent across the ocean |arrived|arriving|which| forty years late.',
      'Whoever designed the door that only opens from the inside |never worked|never working|who| as a mail carrier.',
    ],
    make: ([before, main, bare, rel, after]) => ({
      text: gap(before, after), ask: 'Which choice makes a complete sentence?', key: main, why: 'The verb inside the long subject belongs to a clause. This one belongs to the subject itself.',
      wrong: [w(`and ${main}`, 'still-inside'), w(`${rel} ${main}`, 'joiner-left-over', `“${cap(rel)}” starts one more clause inside the subject, so the main verb still never comes.`), w(bare, 'verb-left-out')],
    }),
  },
  {
    id: 'en.g.b07',
    lesson: {
      idea: 'Two sentences that ran together can be mended four ways. A period makes a clean break. A semicolon keeps them close. A comma with “but” or “so” names the link. “Because” or “although” makes one lean on the other. Each works alone. Two at once is one too many.',
      pair: [
        ['Because the pipe burst, the hall flooded.', 'One mend, well placed.'],
        ['Because the pipe burst, so the hall flooded.', 'Two mends in the same spot.'],
      ],
    },
    // The first sentence | the second | so or but
    low: [
      'The pump failed|the tank overflowed|so',
      'My alarm never rang|the whole house overslept|so',
      'The cave was dark|nobody turned back|but',
      'The wind dropped|the sailboat race was called off|so',
      'Our tent leaked|we slept well anyway|but',
      'The last bus had left|we walked along the river|so',
      'The cake looked terrible|it tasted wonderful|but',
      'The lock was rusted shut|a firefighter cut the chain|so',
      'The shop was closed|its door was wide open|but',
      'A tree fell across the tracks|every train was late|so',
      'The speech was only a minute long|people still quote it|but',
    ],
    high: [
      'The valley has no radio signal|astronomers built a telescope there|so',
      'The novel sold eleven copies in its first year|it has never been out of print since|but',
      'Salt lowers the freezing point of water|the sea stays liquid on very cold days|so',
      'The two clocks were built by the same person|they have never agreed on the time|but',
      'Sand had filled the harbor|the town moved its docks two miles north|so',
      'One actor had no voice left|the director read every line from the wings|so',
      'The bridge was designed for horses|it carries four lanes of cars today|but',
      'Nobody could read the old alphabet|one student noticed a pattern in the names|but',
      'Pumice is full of tiny holes|it can float on water|so',
      'The recipe takes three days|nearly all of them are spent waiting|but',
      'The moon had set|the crew could finally see the comet’s tail|so',
    ],
    make: ([one, two, link], _tier, r) => {
      const lean = link === 'so' ? 'Because' : 'Although', adv = link === 'so' ? 'therefore' : 'however', low = `${one.charAt(0).toLowerCase()}${one.slice(1)}`
      const splice = w(`${one}, ${two}.`, 'splice'), late = w(`${one} ${link}, ${two}.`, 'late-comma'), cut = w(`${lean} ${low}. ${cap(two)}.`, 'cut-before'), both = w(`${lean} ${low}, ${link} ${two}.`, 'extra-joiner')
      const ways: { key: string; why: string; wrong: Wrong[] }[] = [
        { key: `${one}. ${cap(two)}.`, why: 'A period between two complete sentences is a clean break.', wrong: [splice, late, cut] },
        { key: `${one}, ${link} ${two}.`, why: `A comma and “${link}” join the two and say how they connect.`, wrong: [splice, late, both] },
        { key: `${one}; ${two}.`, why: 'Each side is a complete sentence, so a semicolon can hold them together.', wrong: [splice, w(`${one}, ${adv}, ${two}.`, 'adverb-splice', `“${cap(adv)}” can’t join two sentences with commas alone.`), late] },
        { key: `${lean} ${low}, ${two}.`, why: `“${lean}” makes the first part lean on the second, so there’s just one main sentence.`, wrong: [splice, cut, both] },
      ]
      return { text: `${one} ${two}.`, ask: 'Which choice repairs this run-on?', ...r.pick(ways) }
    },
  },
  {
    id: 'en.g.b11',
    lesson: {
      idea: 'A dash makes readers stop, and then hands them something. After a complete sentence, it can bring in a surprise, a reason, or one last word. It’s louder than a colon and less formal. Don’t put one where the sentence is still running, as after “are” or “was”.',
      pair: [
        ['The box held one thing—a key.', 'A stop, then the find.'],
        ['The box held—a key.', 'It stops halfway through a thought.'],
      ],
    },
    // x: a sentence, then a sentence. p: a sentence, then a phrase that finishes it. r: the sentence is still running.
    low: [
      'x|The plan had one |flaw|nobody| had brought the tent.',
      'x|Keep away from the old |fence|the| paint is wet.',
      'x|The box was |empty|the| cat had found the fish.',
      'x|Look at the |pond|the| geese are back.',
      'p|Only one guest arrived on |time|the| piano tuner.',
      'p|The prize was hardly worth the |climb|a| paper crown.',
      'p|One thing was missing from the |picnic|food|.',
      'p|There is a single rule in the |greenhouse|no| whistling.',
      'r|The last three stops |are|Elm|, Pine, and Harbor Street.',
      'r|The noise in the attic |was|a| loose shutter.',
      'r|Breakfast |was|toast|, figs, and cold tea.',
    ],
    high: [
      'x|The bridge took eleven years to |build|the| ferry it replaced had crossed in four minutes.',
      'x|The critics hated the |play|audiences| came back three times.',
      'x|The lighthouse has no |keeper|a| computer in another town turns the lamp.',
      'x|Every clock in the shop struck |noon|it| was ten past four.',
      'p|After two hours of digging, the crew reached what they had come to |find|the| edge of a mosaic floor.',
      'p|The committee asked for one change to the |design|a| door.',
      'p|The desert gives travelers something rare at |night|silence|.',
      'p|The whole machine depends on its smallest |part|a| brass pin.',
      'r|The strangest objects in the collection |are|a| hat made of fish skin and a wooden telephone.',
      'r|The only sounds on the lake |were|the| paddle and one loon.',
      'r|What the critics remembered most |was|the| silence after the last note.',
    ],
    make: ([kind, pre, last, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'r' ? {
        key: `${last} ${next}`, why: `“${cap(last)}” leads straight to what comes next, so no mark can stop the sentence there.`,
        wrong: [w(`${last}—${next}`, 'dash-early'), w(`${last}: ${next}`, 'bad-colon'), w(`${last}; ${next}`, 'half-semi')],
      } : {
        key: `${last}—${next}`, why: kind === 'x' ? 'Both sides are complete sentences, and the dash springs the second one on the reader.' : 'The first part is complete, and the dash holds readers for a beat before the last piece.',
        wrong: kind === 'x' ? [w(`${last}, ${next}`, 'splice'), w(`${last} ${next}`, 'fused'), w(`${last}—and, ${next}`, 'late-comma', 'Nothing separates “and” from the sentence it opens.')]
          : [w(`${last}; ${next}`, 'half-semi'), w(`${last}. ${cap(next)}`, 'cut-after'), w(`${last} ${next}`, 'dash-run')],
      }),
    }),
  },
]
