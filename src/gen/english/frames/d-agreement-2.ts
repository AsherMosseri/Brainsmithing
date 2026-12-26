// Strand D, the rest: verbs and pronouns that match their nouns.

import { cap, FITS, gap, w, type EnglishSkill, type Wrong } from './kit.ts'
import { verbs } from './d-agreement.ts'

/** Its or their, with two look-alikes. */
function owning(key: string, own?: string): { key: string; wrong: Wrong[] } {
  const there = w('there', 'wrong-form', '“There” names a place.')
  return key === 'its' ? { key, wrong: [w('their', 'pronoun-many', own), w('it’s', 'wrong-form', '“It’s” is short for “it is” or “it has”.'), there] }
    : { key, wrong: [w('its', 'pronoun-one', own), w('they’re', 'wrong-form', '“They’re” is short for “they are”.'), there] }
}

export const D2: readonly EnglishSkill[] = [
  {
    id: 'en.g.d01',
    lesson: {
      idea: 'With one subject, the verb takes the s: “the goose waits”. With several, it doesn’t: “the geese wait”. So don’t look for an s on the noun. “Children” has none and means many. “Bus” has one and means one. An activity such as “mixing paints” counts as one thing.',
      pair: [
        ['Counting the stamps takes all day.', 'One activity, however many stamps.'],
        ['The stamps take up a whole shelf.', 'Many stamps.'],
      ],
    },
    // number | subject | verb | rest | why: many, one, doing, pair
    low: [
      'p|The geese| cross| the road in single file.|many|geese',
      's|The bus| stop| right outside the theater.|one|bus',
      'p|These scissors| open| only halfway.|pair|scissors',
      's|Mixing the paints| take| longer than painting the wall.|doing|mixing the paints',
      'p|The children next door| wave| at every train.|many|children',
      's|The lens| need| a soft cloth.|one|lens',
      'p|My teeth| chatter| whenever the heat goes off.|many|teeth',
      's|The moss| cover| the whole north side of the roof.|one|moss',
      'p|Two mice| live| behind the stove.|many|mice',
      's|The circus| leave| town on Sunday.|one|circus',
      'p|People| travel| for days to hear this bell.|many|people',
    ],
    high: [
      's|Learning the names of the stars| make| the night feel friendlier.|doing|learning the names',
      's|Climbing the last few steps| is| the hard part.|doing|climbing the steps',
      'p|Several deer| walk| through the yard at dawn.|many|deer',
      's|The compass| point| north only if there’s no iron close by.|one|compass',
      'p|The oxen| pull| the plow in the museum’s summer show.|many|oxen',
      's|Asking good questions| save| the team hours of work.|doing|asking good questions',
      's|Glass| melt| at a much higher temperature than lead does.|one|glass',
      's|This species of frog| need| no pond at all.|one|species',
      'p|Both species of frog| need| clean water.|many|species',
      's|Building the stage sets| give| everyone a reason to arrive early.|doing|building the sets',
      'p|The women in the photograph| were| all pilots.|many|women',
      's|The canvas| stretch| tight as it dries.|one|canvas',
    ],
    make: ([n, subject, verb, rest, kind, word]) => ({
      text: gap(`${subject} `, rest), ask: FITS, ...verbs(n, verb),
      why: kind === 'many' ? `“${cap(word)}” means more than one here, even with no s added for it.` : kind === 'one' ? `“${cap(word)}” ends in s, but here it’s one thing.`
        : kind === 'pair' ? `“${cap(word)}” takes a plural verb, even when there’s only one pair.` : `The subject is one whole activity, “${word}”.`,
    }),
  },
  {
    id: 'en.g.d06',
    lesson: {
      idea: 'Some subjects look like many and act as one. Ten dollars can be one price. Three miles can be one walk. A team moves as a unit, and in American English it takes a singular verb. A title is one title, whatever is in it. Ask whether you mean the lump or its parts.',
      pair: [
        ['Ten dollars is a lot for soup.', 'One price.'],
        ['Ten silver dollars are missing.', 'Ten separate coins.'],
      ],
    },
    // number | subject | verb | rest | why: amount, group, title, name, each | the word
    low: [
      's|Ten dollars| is| a fair price for the lamp.|amount',
      's|Three miles| is| too far to carry a cello.|amount',
      's|The team| practice| in the old gym.|group|team',
      's|“Falling Leaves”| is| the last story in the book.|title',
      's|The United Nations| have| its main office in New York.|name',
      's|Twenty minutes| is| plenty of time to boil an egg.|amount',
      's|The audience| clap| after every song.|group|audience',
      's|The jury| has been| in that room since lunch.|group|jury',
      'p|Ten old coins| are| stuck to the bottom of the jar.|each',
      'p|The players| practice| in the new gym.|each',
      'p|The members of the jury| are| still talking.|each',
    ],
    high: [
      's|Six weeks without rain| is| a long time for a cornfield.|amount',
      's|Ninety degrees| is| too warm for this kind of lettuce.|amount',
      's|The Netherlands| have| more bicycles than people.|name',
      's|“Nine Small Doors”| take| about an hour to perform.|title',
      's|Fifty pounds| is| the limit for one suitcase.|amount',
      's|The committee| plan| to paint the bridge green.|group|committee',
      's|The flock| turn| in the air like a single sheet.|group|flock',
      's|Half a million dollars| is| more than the whole street cost to build.|amount',
      'p|The instruments in the orchestra| need| tuning in this heat.|each',
      'p|The pages of “Nine Small Doors”| are| stuck together.|each',
      'p|Several committees| share| one tiny office.|each',
      'p|Loose pennies| cover| the floor of the fountain.|each',
    ],
    make: ([n, subject, verb, rest, kind, word]) => ({
      text: gap(`${subject} `, rest), ask: 'Which choice fits American English?', ...verbs(n, verb),
      why: kind === 'amount' ? 'The amount is taken as one lump, so its verb is singular.' : kind === 'title' ? 'It’s one title, whatever words are in it.' : kind === 'name' ? 'It’s the name of one country or organization, in spite of its s.'
        : kind === 'group' ? `“${cap(word)}” names one group acting as a unit, so American English gives it a singular verb.` : 'The subject is several people or things, taken one by one, so the verb is plural.',
    }),
  },
  {
    id: 'en.g.d09',
    lesson: {
      idea: '“A number of” means “many”, so the verb is plural. “The number of” is one figure, so it’s singular. After “one of those birds that”, edited writing looks at the birds, since they all share the trait. You’ll hear a singular there in speech. “The only one that” is just one.',
      pair: [
        ['A number of seats are empty.', 'Many seats.'],
        ['The number of empty seats is nine.', 'One figure.'],
      ],
    },
    // kind | up to the verb | verb | rest | the word that decides
    low: [
      'a|A number of swans| nest| near the old mill.|swans',
      'a|A number of windows| are| open on the third floor.|windows',
      'the|The number of swans| grow| every spring.|number',
      'the|The number of open windows| is| surprising in this weather.|number',
      'a|A number of my neighbors| play| in the town band.|neighbors',
      'the|The number of players in the band| change| every week.|number',
      'more|More than one bridge| cross| the creek.|bridge',
      'more|More than one actor| need| a ghost costume.|actor',
      'only|This is the only one of the clocks that| run| on time.|one',
      'only|Bao is the only one of the cousins who| play| the tuba.|one',
    ],
    high: [
      'those|The cello is one of those instruments that| sound| almost human.|instruments',
      'those|Rosa is one of those drivers who| stop| for every turtle.|drivers',
      'those|This is one of the few songs that| make| the whole crew sing.|songs',
      'those|Basil is one of those plants that| need| warm nights.|plants',
      'those|The heron is one of those birds that| seem| to do nothing all day.|birds',
      'those|The Alma is one of the old boats that| are| still running.|boats',
      'only|Mill Lane is the only one of our roads that| flood| every spring.|one',
      'only|The blue door is the only one of the five that| open| from the inside.|one',
      'a|A surprising number of the letters| were| never opened.|letters',
      'the|The total number of letters in the trunk| surprise| everyone who hears it.|number',
      'more|More than one scientist| doubt| the date on the label.|scientist',
    ],
    make: ([kind, before, verb, rest, word]) => {
      const many = kind === 'a' || kind === 'those', v = verbs(many ? 'p' : 's', verb)
      return {
        text: gap(`${before} `, rest), ask: kind === 'those' ? 'Which choice fits formal, edited writing?' : FITS, key: v.key,
        wrong: kind === 'those' ? v.wrong.map((x, i) => (i ? x : w(x.text, x.fault, `You’ll hear the singular in speech. Edited writing matches “${word}”, since all of them share the trait.`))) : v.wrong,
        why: kind === 'a' ? `“A number of” means “many”, so the verb goes with “${word}”.` : kind === 'the' ? 'The subject is “the number”, a single figure.'
          : kind === 'more' ? `“More than one” sounds like many, but the verb follows “${word}”, which is singular.` : kind === 'only' ? '“The only one” is exactly one, however many are in the group.' : `The trait belongs to the whole group, so the verb goes with “${word}”.`,
      }
    },
  },
  {
    id: 'en.g.d11',
    lesson: {
      idea: 'A company, a school, or a band is one organization, so in American school writing it’s “it”. In conversation people often say “they”, thinking of the staff. That’s natural in speech. On paper, pick what you mean. Name the people if you want “their”.',
      pair: [
        ['The bakery raised its prices.', 'One business.'],
        ['The bakers raised their prices.', 'The people in it.'],
      ],
    },
    // its or their | before | after | the noun
    low: [
      'its|The bakery changed | hours for the winter.|bakery',
      'its|The company moved | main office to Denver.|company',
      'its|Our school painted | front doors orange.|school',
      'its|The band gave | new drummer a key to the van.|band',
      'its|The museum lends | paintings to other cities.|museum',
      'its|The city turned off | fountains to save water.|city',
      'their|The bakers changed | recipe for the winter.|bakers',
      'their|The students painted | lockers orange.|students',
      'their|The members of the band carry | own speakers.|members',
      'their|The owners of the company sold | own house to pay for it.|owners',
    ],
    high: [
      'its|The airline that lost our bags mailed us | apology.|airline',
      'its|The orchestra, with more than ninety players, gives | first concert tonight.|orchestra',
      'its|The league fined two of | own teams.|league',
      'its|Every summer the library forgives | readers’ late fees.|library',
      'its|The space agency shares | photographs with anyone who asks.|agency',
      'its|The village council holds | meetings in a barn.|council',
      'its|The newspaper corrected | own headline the next day.|newspaper',
      'their|The pilots who started the airline sold | own cars to buy the first plane.|pilots',
      'their|The violinists in the orchestra tune | own instruments before the doors open.|violinists',
      'their|The companies upstairs share | parking spaces.|companies',
      'their|Both teams wore | old shirts to the final.|teams',
    ],
    make: ([key, before, after, noun]) => ({
      text: gap(before, after), ask: 'Which choice fits in a school paper?',
      ...owning(key, key === 'its' ? `In speech, “they” for a ${noun} is common. In edited American writing, one ${noun} is “it”.` : undefined),
      why: key === 'its' ? `It stands for “${noun}”, one organization.` : `It stands for “${noun}”, which is plural.`,
    }),
  },
  {
    id: 'en.g.d12',
    lesson: {
      idea: 'Two things joined by “and” are “they”. With “or” and “nor”, match the nearer one. “Each”, “every”, and “one of” take things singly, so “its”. For a person you can’t name, as in “everyone” or “somebody”, “their” is standard now. “His or her” is right too, only longer.',
      pair: [
        ['Neither the car nor the bikes had their lights on.', '“Bikes” is nearer.'],
        ['Each of the bikes had its light on.', 'One at a time.'],
      ],
    },
    // its or their | before | after | why: and, both, person, each, near | the word
    low: [
      'their|The cello and the harp have | own cases.|and',
      'their|Both of the maps have | corners folded.|both|both',
      'their|Everyone in the choir brought | own music stand.|person|everyone',
      'its|Each of the boats has | own flag.|each|each',
      'its|Neither the lamp nor the radio works without | plug.|near|radio',
      'its|Every planet follows | own path.|each|every',
      'their|Somebody left | umbrella on the bus.|person|somebody',
      'its|One of the robots dropped | left arm.|each|one',
      'their|Several of the chairs have lost | cushions.|both|several',
      'their|My aunt and my uncle built | own boat.|and',
    ],
    high: [
      'its|Either the oak or the maple will lose | leaves first.|near|maple',
      'their|Neither the captain nor the sailors trusted | maps.|near|sailors',
      'their|Neither the conductor nor the singers had | music with them.|near|singers',
      'its|Neither the small drums nor the big one keeps | tuning in this heat.|near|one',
      'its|Each of the old houses on these streets has | own ghost story.|each|each',
      'its|Not one of the clocks in the shop has lost | key.|each|one',
      'their|Few of the paintings in the hall have kept | first frames.|both|few',
      'their|Anyone who arrives early may choose | own seat.|person|anyone',
      'their|Nobody in the front two rows could believe | eyes.|person|nobody',
      'their|The moth and the butterfly unroll | tongues to drink.|and',
      'its|Every one of the bridges on the river has | own toll.|each|every one',
    ],
    make: ([key, before, after, kind, word]) => ({
      text: gap(before, after), ask: FITS, ...owning(key, kind === 'person' ? '“Its” is for things, and this is a person.' : undefined),
      why: kind === 'and' ? '“And” makes two of them, so the pronoun is plural.' : kind === 'both' ? `“${cap(word)}” means more than one, so the pronoun is plural.` : kind === 'each' ? `“${cap(word)}” looks at a single thing, so the pronoun is singular.`
        : kind === 'near' ? `With “or” or “nor”, the pronoun matches the nearer noun, “${word}”.` : `“${cap(word)}” is a person who isn’t named, and “their” fits. “His or her” would be right too.`,
    }),
  },
]
