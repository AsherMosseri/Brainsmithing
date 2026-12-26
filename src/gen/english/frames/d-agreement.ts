// Strand D: verbs that match their subjects, and pronouns that match their nouns.

import { cap, FITS, gap, w, type EnglishSkill, type Wrong } from './kit.ts'

/** Past participles that don't end in -ed. */
const PARTICIPLE: Record<string, string> = {
  hang: 'hung', sit: 'sat', stand: 'stood', grow: 'grown', run: 'run', know: 'known', come: 'come', make: 'made', take: 'taken', lie: 'lain', give: 'given',
  tell: 'told', see: 'seen', eat: 'eaten', wear: 'worn', leave: 'left', stick: 'stuck', begin: 'begun', have: 'had', feed: 'fed',
}
const short = (v: string) => /^[^aeiou]*[aeiou][bdgmnprt]$/.test(v) || v === 'begin'
const one = (v: string) => (v === 'have' ? 'has' : /(s|x|z|ch|sh|o)$/.test(v) ? `${v}es` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ies` : `${v}s`)
const participle = (v: string) => PARTICIPLE[v] ?? (v.endsWith('e') ? `${v}d` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ied` : short(v) ? `${v}${v.at(-1)}ed` : `${v}ed`)
const ing = (v: string) => (v === 'lie' ? 'lying' : /[^e]e$/.test(v) ? `${v.slice(0, -1)}ing` : short(v) ? `${v}${v.at(-1)}ing` : `${v}ing`)

/** Verbs that sound odd in the -ing form whatever the subject ("is needing"), so they take "does" instead. */
const STEADY = new Set(['need', 'know', 'like', 'have', 'see'])

/** Three tenses of a verb, each for one and for many: the first is the frame's own. A "+" asks for "has seen" before "sees". */
function tenses(verb: string): [one: string, many: string][] {
  const be: [string, string][] = [['is', 'are'], ['was', 'were'], ['has been', 'have been']]
  const v = verb.trim().replace(/^are\b/, 'is').replace(/^were\b/, 'was').replace(/^have (?=\w)/, 'has ')
  if (v.endsWith('+')) { const [now, done, going] = tenses(v.slice(0, -1)); return [done, now, going] }
  const at = be.findIndex(([x]) => x === v)
  if (at >= 0) return [be[at], ...be.filter((_, i) => i !== at)]
  if (v.startsWith('has ')) { const rest = v.slice(4).replace(/^been /, ''); return [[v, `have ${v.slice(4)}`], [`is ${rest}`, `are ${rest}`], [`was ${rest}`, `were ${rest}`]] }
  return [[one(v), v], [`has ${participle(v)}`, `have ${participle(v)}`], STEADY.has(v) ? [`does ${v}`, `do ${v}`] : [`is ${ing(v)}`, `are ${ing(v)}`]]
}

/** The verb that fits the subject, and three that would fit the other number. */
export function verbs(number: string, verb: string): { key: string; wrong: Wrong[] } {
  const right = number === 's' ? 0 : 1, forms = tenses(verb)
  return { key: forms[0][right], wrong: forms.map((f) => w(f[1 - right], right ? 'verb-singular' : 'verb-plural')) }
}

export const D: readonly EnglishSkill[] = [
  {
    id: 'en.g.d02',
    lesson: {
      idea: 'Writers often tuck “of the” and “in the” phrases between a subject and its verb. The nouns inside those phrases are closer to the verb, but they aren’t in charge of it. Find the word the sentence is really about, and match that.',
      pair: [
        ['The box of old maps is heavy.', 'The box is heavy.'],
        ['The maps in the box are old.', 'The maps are old.'],
      ],
    },
    // s or p | the subject | what comes between | verb | the rest
    low: [
      's|The drawer| of loose screws| is| stuck again.',
      's|The color| of the leaves| is| changing.',
      's|This view| from the towers| is| worth the climb.',
      's|One key| to the cabins| hang| by the door.',
      's|The sign| above the two doors| was| painted by hand.',
      'p|Two windows| in the attic| are| painted shut.',
      'p|Most paths| through the forest| are| covered with moss.',
      'p|Three strings| on this guitar| need| to be replaced.',
      'p|The teeth| of a shark| grow| back quickly.',
      'p|The steps| to the lighthouse| were| slippery.',
    ],
    high: [
      's|The sound| of bells from the two old clock towers| carry| across the valley.',
      's|The price| of the tickets for all three concerts| was| printed on the poster.',
      's|The purpose| of the tiny holes in the pen caps| is| to let air through.',
      's|A map| of the tunnels under the city streets| hang| in the station.',
      's|The history| of these stone walls| surprise+| even the experts.',
      'p|The rings| of a tree| tell| us about wet years and dry ones.',
      'p|These scratches| on the lid of the trunk| were| made by a very determined cat.',
      'p|The changes| to the final scene of the play| confuse+| the whole cast.',
      'p|The lights| along the edge of the runway| are| visible from ten miles away.',
      'p|The gears| inside the oldest clock in town| turn| without a sound.',
    ],
    make: ([n, subject, between, verb, rest]) => ({
      text: gap(`${subject}${between} `, rest), ask: FITS, ...verbs(n, verb),
      why: `The subject is “${subject.toLowerCase()}”, not the noun next to the verb.`,
    }),
  },
  {
    id: 'en.g.d03',
    lesson: {
      idea: 'A clause or a description can drop into the middle of a sentence and hold readers there for a while. When you come back, the verb still answers to the subject you started with. Lift out the interruption and read what’s left.',
      pair: [
        ['The bridge, which carries six lanes, is new.', 'The bridge is new.'],
        ['The lanes, which cross the bridge, are new.', 'The lanes are new.'],
      ],
    },
    low: [
      's|The theater|, which has six hundred seats,| is| closed for repairs.',
      's|Our chef|, who trained with two famous bakers,| make| bread by hand.',
      's|This puzzle|, a gift from my cousins,| is| missing one piece.',
      's|The comet|, with its two bright tails,| is| easy to spot.',
      's|The camel that carried the tents| | was| the calmest of all.',
      'p|These drums|, which belong to my uncle,| are| louder than they look.',
      'p|The students who built the robot| | are| visiting the lab today.',
      'p|Pandas|, unlike most other bears,| eat| mainly bamboo.',
      'p|These cookies|, which my grandmother invented,| need| only four ingredients.',
      'p|The caves|, which open onto the beach,| fill| with water at high tide.',
    ],
    high: [
      's|The lighthouse|, along with the two cottages beside it,| is| for sale.',
      's|The violin that the two brothers repaired| | sound| better than ever.',
      's|Our library|, whose windows look out on the mountains,| stay| open until ten.',
      's|The orchestra’s conductor|, as well as several of the players,| was| late for the train.',
      's|The discovery that the statues were once brightly painted| | change+| how museums show them.',
      'p|The volcanoes that form this chain of islands| | are| still growing.',
      'p|The instructions|, written in a language nobody on the team could read,| were| no help.',
      'p|The otters|, which had not been seen in the river for a century,| return+| on their own.',
      'p|The questions that the reporter asked near the end of the interview| | were| the best ones.',
      'p|The planets|, including the one we live on,| move| faster when they are closer to the Sun.',
    ],
    make: ([n, subject, between, verb, rest]) => ({
      text: gap(`${subject}${between.trim() ? between : ''} `, rest), ask: FITS, ...verbs(n, verb),
      why: n === 's' ? 'The subject is singular, and what comes between it and the verb doesn’t change that.' : 'The subject is plural, and what comes between it and the verb doesn’t change that.',
    }),
  },
  {
    id: 'en.g.d04',
    lesson: {
      idea: '“And” adds subjects together, so two become a plural. “Or” and “nor” offer a choice, so the verb matches whichever one stands nearest to it. If the pair sounds odd one way around, put the plural last and it will read more smoothly.',
      pair: [
        ['The cook and the baker are here.', 'Both of them, together.'],
        ['The cook or the baker is here.', 'One of them, not both.'],
      ],
    },
    // number | subjects | verb | rest | why: and, near
    low: [
      'p|The tent and the lantern| are| in the van.|and',
      'p|Rain and wind| wear| down even the hardest rock.|and',
      'p|My brother and a friend| run| the sound board.|and',
      'p|A magnet and a coil of wire| make| a simple motor.|and',
      'p|The first song and the last one| were| written on the same day.|and',
      's|Either the lamp or the plug| is| broken.|near',
      's|A pen or a pencil| is| fine for the sketch.|near',
      's|Neither the cat nor the dog| like| the new sofa.|near',
      's|Soup or salad| come| with the meal.|near',
      's|Neither the map nor the sign| was| right.|near',
    ],
    high: [
      'p|The height of the tower and the depth of the well| are| exactly the same.|and',
      'p|What the pilot said and what the recorder showed| were| two different things.|and',
      'p|Neither the captain nor the sailors| were| surprised by the storm.|near',
      'p|Either the hinge or the screws| need| to be replaced.|near',
      'p|Neither the lead singer nor the dancers| see+| the new stage.|near',
      'p|Clay from the river and ash from the volcano| give| the bricks their color.|and',
      's|Neither the drums nor the piano| was| in tune.|near',
      's|Either the tomatoes or the basil| need| more sun.|near',
      's|Neither the twins nor their cousin| know| who sent the parcel.|near',
      's|Either two small boats or one large one| is| enough for the trip.|near',
    ],
    make: ([n, subject, verb, rest, kind]) => ({
      text: gap(`${subject} `, rest), ask: FITS, ...verbs(n, verb),
      why: kind === 'and' ? '“And” joins the two into a plural subject.' : `With “or” or “nor”, the verb matches the nearer subject, and that one is ${n === 's' ? 'singular' : 'plural'}.`,
    }),
  },
  {
    id: 'en.g.d05',
    lesson: {
      idea: 'Some subjects are only pointers. “Each”, “one”, and “everyone” look at things one at a time, so they’re singular. “Both”, “few”, and “many” are plural. “All”, “most”, and “some” borrow their number from the noun after “of”.',
      pair: [
        ['Most of the bread is gone.', 'Bread is one mass.'],
        ['Most of the rolls are gone.', 'Rolls can be counted.'],
      ],
    },
    // number | subject | verb | rest | the word that decides | how: one, many, of
    low: [
      's|Each of the runners| have| a number.|each|one',
      's|Everyone in the two front rows| was| clapping.|everyone|one',
      's|One of the wheels| is| loose.|one|one',
      's|Everything in the boxes| is| labeled.|everything|one',
      's|Nobody on the two teams| know| the password.|nobody|one',
      'p|Both of the lamps| are| on.|both|many',
      'p|Many of the seeds| are| ready to plant.|many|many',
      'p|A few of the pages| are| stuck together.|a few|many',
      'p|Several of the clocks| run| fast.|several|many',
      's|Some of the paint| is| still wet.|paint|of',
    ],
    high: [
      's|Each of the seven bridges| have been painted| a different color.|each|one',
      's|Every one of these fossils| come| from the same cliff.|every one|one',
      's|Someone from the neighboring towns| leave| flowers at the statue each spring.|someone|one',
      's|Most of the water in these pipes| come| from melted snow.|water|of',
      's|Half of the island| is| a nature reserve.|island|of',
      's|All of the furniture in the three rooms| was| built by one carpenter.|furniture|of',
      'p|Most of the stars in this picture| are| larger than the Sun.|stars|of',
      'p|Some of the oldest trees in the valley| survive+| several fires.|trees|of',
      'p|Few of the visitors to the famous garden| notice| the tiny door.|few|many',
      'p|Half of the keys on this old piano| stick| in damp weather.|keys|of',
    ],
    make: ([n, subject, verb, rest, word, how]) => ({
      text: gap(`${subject} `, rest), ask: FITS, ...verbs(n, verb),
      why: how === 'one' ? `“${word.charAt(0).toUpperCase()}${word.slice(1)}” looks at them one at a time, so the verb is singular.` : how === 'many' ? `“${word.charAt(0).toUpperCase()}${word.slice(1)}” means more than one, so the verb is plural.` : `The number comes from “${word}”, which is ${n === 's' ? 'one mass or thing' : 'plural'}.`,
    }),
  },
  {
    id: 'en.g.d07',
    lesson: {
      idea: 'Putting the place first and the subject last builds a small surprise: “Under the ice was a lake.” The verb still answers to that late subject, not to the noun beside it. “There” isn’t the subject, so look past it too.',
      pair: [
        ['Under the ice are three lakes.', 'Three lakes are there.'],
        ['There is a lake under the ice.', 'A lake is there.'],
      ],
    },
    // number | before the verb | verb | rest | the subject
    low: [
      's|There| is| a spare key under the bricks.|key',
      's|Between the tall buildings| stand| a tiny bakery.|bakery',
      's|Here| is| the list of names.|list',
      's|Above the mirrors| hang| a single photograph.|photograph',
      's|Under the floorboards| was| a tin of coins.|tin',
      'p|There| are| two moons around Mars.|moons',
      'p|In the garden| grow| forty kinds of roses.|kinds',
      'p|Behind the curtain| were| three nervous actors.|actors',
      'p|Here| are| the tools you asked for.|tools',
      'p|On the roof| sit| six hungry gulls.|gulls',
    ],
    high: [
      's|Among the photographs| was| a ticket to the first show.|ticket',
      's|At the bottom of the stairs| lie| a rug with a map woven into it.|rug',
      's|Beyond the last houses| begin| the longest beach on the island.|beach',
      's|Hidden inside the walls| was| a staircase nobody remembered.|staircase',
      's|With great discoveries| come| a great deal of paperwork.|a great deal',
      'p|Along the bank of the canal| run| two narrow paths.|paths',
      'p|There| have been| several attempts to raise the ship.|attempts',
      'p|Inside the old piano| were| two silver spoons.|spoons',
      'p|In the back of the drawer| lie| the missing pages of the diary.|pages',
      'p|From the top of the hill| come| the sounds of a brass band.|sounds',
    ],
    make: ([n, before, verb, rest, subject]) => ({
      text: gap(`${before} `, rest), ask: FITS, ...verbs(n, verb),
      why: `The subject comes after the verb: “${subject}”. It’s ${n === 's' ? 'singular' : 'plural'}.`,
    }),
  },
  {
    id: 'en.g.d08',
    lesson: {
      idea: 'A few words kept their Greek or Latin plurals. One criterion, two criteria. One phenomenon, two phenomena. Others look plural and aren’t: physics, news, and mathematics are each one thing. Picture how many you mean, then pick the noun and the verb together.',
      pair: [
        ['The criteria are strict.', 'More than one rule.'],
        ['The news is good.', 'One thing, in spite of the s.'],
      ],
    },
    // number | before | singular | plural | false plural | verb | rest. For a word that only looks plural, both real forms are the same.
    all: [
      'p|The three |criterion|criteria|criterias| are| cost, weight, and strength.',
      'p|These |bacterium|bacteria|bacterias| live| in boiling springs.',
      'p|Both |phenomenon|phenomena|phenomenas| were| caught on film.',
      'p|Several |fungus|fungi|fungis| glow| in the dark.',
      'p|The two |hypothesis|hypotheses|hypothesises| predict| different results.',
      'p|Many |crisis|crises|crisises| start| as small mistakes.',
      'p|The two |axis|axes|axises| cross| at zero.',
      'p|Both |analysis|analyses|analysises| point| to the same cause.',
      'p|Our two |thesis|theses|thesises| disagree| about the map.',
      'p|Those |oasis|oases|oasises| are| fed by underground springs.',
      's|This |criterion|criteria|criterias| matter| more than the others.',
      's|A single |bacterium|bacteria|bacterias| is| far too small to see.',
      's|One strange |phenomenon|phenomena|phenomenas| is| ball lightning.',
      's|A |fungus|fungi|fungis| is| not a plant.',
      's|This |crisis|crises|crisises| is| over, and the lights are back on.',
      's|One early |hypothesis|hypotheses|hypothesises| was| wrong in a useful way.',
      's|This |oasis|oases|oasises| feed| three villages.',
      's|One |axis|axes|axises| point| north.',
      's|Each |analysis|analyses|analysises| take| about a week.',
      'l||physics|is|are|were|have been| the study of matter and motion.',
      'l|The |news|was|were|are|have been| better than we expected.',
      'l||mathematics|has|have|do have|have had| no Nobel Prize of its own.',
      'l|Today’s |news|is|are|were|have been| about the weather.',
      'l||gymnastics|takes|take|are taking|have taken| balance and nerve.',
      'l||economics|looks|look|are looking|have looked| at the choices people make.',
    ],
    make: ([n, before, single, ...more]) => {
      if (n === 'l') {
        const [v, x, y, z, rest] = more, noun = before ? single : cap(single)
        return {
          text: gap(before, rest), ask: FITS, key: `${noun} ${v}`, why: `“${cap(single)}” ends in s but names one thing, so its verb is singular.`,
          wrong: [x, y, z].map((o) => w(`${noun} ${o}`, 'verb-plural')),
        }
      }
      const [many, odd, verb, rest] = more, [s, p] = tenses(verb)[0]
      return {
        text: gap(before, rest), ask: FITS,
        ...(n === 'p' ? {
          key: `${many} ${p}`, why: `The words around it mean more than one, and the plural of “${single}” is “${many}”.`,
          wrong: [w(`${single} ${s}`, 'noun-number'), w(`${many} ${s}`, 'verb-singular'), w(`${odd} ${p}`, 'false-plural')],
        } : {
          key: `${single} ${s}`, why: `The words around it mean just one, and one of them is a “${single}”.`,
          wrong: [w(`${many} ${p}`, 'noun-number'), w(`${many} ${s}`, 'noun-number'), w(`${odd} ${s}`, 'false-plural')],
        }),
      }
    },
  },
  {
    id: 'en.g.d10',
    lesson: {
      idea: 'A pronoun is shorthand, and readers trace it back to a noun. If the noun is several things, choose “their” or “them”. If it’s one thing, choose “its” or “it”. The nouns in between can mislead you, so check which one you mean.',
      pair: [
        ['The robots lost their wheels.', 'Several robots.'],
        ['The robot lost its wheels.', 'One robot, however many wheels.'],
      ],
    },
    // number | before | which pronoun: own (its, their), obj (it, them), self | rest | the noun
    low: [
      's|The old clock lost |own| hands in the fire.|clock',
      's|The spider repaired |own| web before dawn.|spider',
      's|The oak dropped |own| leaves in a single night.|oak',
      's|This phone folds in on |self| like a book.|phone',
      's|A comet grows |own| tail as it nears the Sun.|comet',
      'p|The boats dropped |own| anchors in the bay.|boats',
      'p|These cups have lost |own| handles.|cups',
      'p|The old gates open by |self| at sunrise.|gates',
      'p|The penguins guard |own| eggs all winter.|penguins',
      'p|Shake the blankets before you fold |obj|.|blankets',
    ],
    high: [
      's|The jar of old buttons on the shelf has lost |own| lid.|jar',
      's|The ship with the red sails has changed |own| name twice.|ship',
      's|The house behind the tall pines has lost |own| chimney.|house',
      's|The island, one of a hundred, has kept |own| forests.|island',
      's|The machine that sorts the coins cleans |self| at night.|machine',
      's|The river that feeds these lakes begins |own| journey under a glacier.|river',
      'p|The kites above the beach strained at |own| strings.|kites',
      'p|The planets nearest the Sun complete |own| orbits quickly.|planets',
      'p|The machines in the back of the shop can clean |self|.|machines',
      'p|Before you plant the bulbs, soak |obj| in cool water.|bulbs',
    ],
    make: ([n, before, kind, rest, noun]) => {
      const many = n === 'p'
      const set = { own: ['its', 'their'], obj: ['it', 'them'], self: ['itself', 'themselves'] }[kind]!
      const key = many ? set[1] : set[0], other = many ? set[0] : set[1]
      const odd: Wrong[] = kind === 'own' ? (many ? [w('there', 'wrong-form', '“There” names a place.'), w('they’re', 'wrong-form', '“They’re” is short for “they are”.')] : [w('it’s', 'wrong-form', '“It’s” is short for “it is” or “it has”. The one that shows ownership has no apostrophe.'), w('they’re', 'wrong-form', '“They’re” is short for “they are”.')])
        : kind === 'obj' ? [w('its', 'wrong-form', '“Its” shows ownership, and nothing is owned here.'), w('they', 'wrong-form', '“They” does the action. Here the pronoun receives it.')]
          : many ? [w('theirselves', 'no-word'), w('themself', 'pronoun-one')] : [w('itselves', 'no-word'), w('its self', 'no-word', 'It’s one word, “itself”.')]
      return {
        text: gap(before, rest), ask: FITS, key, why: `It stands for “${noun}”, which is ${many ? 'plural' : 'one thing'}.`,
        wrong: [w(other, many ? 'pronoun-one' : 'pronoun-many'), ...odd],
      }
    },
  },
  {
    id: 'en.g.d13',
    lesson: {
      idea: 'You choose who’s in the sentence: “we” brings readers along, “you” speaks to them, and a noun like “hikers” with “they” watches from outside. Any of them works. Switching partway makes readers wonder who just walked in.',
      pair: [
        ['When hikers reach the ridge, they can see the sea.', 'Hikers all the way through.'],
        ['When hikers reach the ridge, you can see the sea.', 'Someone new appears.'],
      ],
    },
    // the person to keep | before | rest
    low: [
      'they|When rowers pull together, | can feel the boat lift.',
      'they|If divers swim too fast, | use up their air.',
      'they|Musicians often close their eyes when | play from memory.',
      'they|Before the actors go on stage, | shake out their hands.',
      'they|Bakers know the bread is done when | tap it and hear a hollow sound.',
      'you|If you want to see the meteor shower, | will have to set your alarm for three.',
      'you|When you open the old book, | will get dust on your fingers.',
      'you|Before you knead the dough, | need to roll up your sleeves.',
      'we|When we reached the summit, | ate our last two oranges.',
      'we|After we fixed the raft, | tied our shoes to the mast.',
    ],
    high: [
      'they|Visitors to the cave are told that | must keep one hand on the rope.',
      'they|New drivers often look at the road just ahead, but | should look much farther.',
      'they|Astronauts exercise for hours every day because | lose muscle in space.',
      'they|People who learn a second language often find that | understand the first one better.',
      'they|Sailors who learn to read the clouds can often tell what | will face by evening.',
      'you|If you listen closely to the recording, | can hear a train go by.',
      'you|Once you have tuned the first string, | can match your other strings to it.',
      'you|Unless you label the spice jars, | will have to trust your nose.',
      'we|We tested the bridge with bricks, and then | held our breath and walked across.',
      'we|Although we had only an old map and a compass, | found our way to the cabin by noon.',
    ],
    make: ([keep, before, rest]) => {
      const others = ['they', 'you', 'we', 'one'].filter((x) => x !== keep)
      const named = { they: 'a group of people', you: 'you', we: 'us' }[keep]!
      return { text: gap(before, rest), ask: 'Which choice keeps the sentence consistent?', key: keep, why: `The sentence starts out about ${named}, and “${keep}” keeps it there.`, wrong: others.map((x) => w(x, 'person-shift')) }
    },
  },
]
