// Strand L: words that get mistaken for one another.

import { BLANK, FITS, gap, w, type EnglishSkill, type Made } from './kit.ts'

/** What each look-alike means, said when it's the wrong pick. */
const MEANS: Record<string, string> = {
  to: '“To” points toward something, or comes before a verb', too: '“Too” means “also” or “more than enough”', two: '“Two” is the number',
  than: '“Than” compares', then: '“Then” is about time or what follows', lose: '“Lose” is the opposite of “win” or “find”', loose: '“Loose” means “not tight”',
  accept: '“Accept” means “take what’s offered”', except: '“Except” means “but not”', affect: '“Affect” is the verb: to change something', effect: '“Effect” is the noun: the change itself',
  hear: '“Hear” is what ears do', here: '“Here” is this place', were: '“Were” is a past form of “be”', where: '“Where” asks about a place', 'we’re': '“We’re” is short for “we are”',
  whether: '“Whether” brings in two possibilities', weather: '“Weather” is rain, wind, and sun',
  principal: '“Principal” means “main”, or the head of a school', principle: '“Principle” means “a rule or belief”', complement: '“Complement” means “go well with”', compliment: '“Compliment” means “praise”',
  stationary: '“Stationary” means “not moving”', stationery: '“Stationery” is writing paper', cite: '“Cite” means “name a source”', site: '“Site” is a place', sight: '“Sight” is seeing, or something seen',
}

/** Two blanks filled from look-alikes: both right, then one wrong, the other wrong, and both. `swap` is what each right word gets mistaken for. */
function twin(frame: string[], swap: Record<string, string>): Made {
  const [before, first, middle, second, after] = frame
  const x = swap[first], y = swap[second]
  const note = (right: string, wrong: string, which: string) => `${MEANS[wrong]}, and the ${which} blank needs “${right}”.`
  return {
    text: `${before}${BLANK}${middle}${BLANK}${after}`, ask: 'Which pair fits the two blanks?', key: `${first} … ${second}`,
    why: `${MEANS[first]}. ${MEANS[second]}.`,
    wrong: [w(`${x} … ${second}`, 'mixup', note(first, x, 'first')), w(`${first} … ${y}`, 'mixup', note(second, y, 'second')), w(`${x} … ${y}`, 'mixup', 'Both words are in the wrong place.')],
  }
}

export const L: readonly EnglishSkill[] = [
  {
    id: 'en.g.l01',
    lesson: {
      idea: 'Sound-alikes get past the ear and trip the eye. Spell-check won’t help, since every one of them is a real word. Tie each to its meaning: “too” has an extra o, “two” is a number, “here” hides in “where” and “there”, and “hear” has an ear.',
      pair: [
        ['It’s too cold to swim.', 'More than enough, then a verb.'],
        ['Two of us came too.', 'The number, then “also”.'],
      ],
    },
    // before | first | between | second | after | what the first is mistaken for | and the second
    low: [
      'The soup is |too| hot |to| eat.|to|too',
      'We need |two| more chairs, and a table |too|.|too|two',
      'Can you |hear| the ocean from |here|?|here|hear',
      '|We’re| not sure |where| the path ends.|Where|we’re',
      'The guide asked |whether| the |weather| would hold.|weather|whether',
      'It takes |two| keys |to| open the vault.|to|two',
      'The gloves |were| not |where| I left them.|where|were',
      'Bring a coat, because it’s cold |here| and you’ll |hear| the wind all night.|hear|here',
      'The |two| cats are |too| lazy for mice.|too|two',
      'Tell me when |we’re| close |to| the exit.|were|too',
    ],
    high: [
      'The bridge was |too| narrow for |two| trucks.|two|too',
      'Nobody knew |whether| the bells |were| real or recorded.|weather|where',
      'The mapmaker marked the spot |where| three old roads |were| said to meet.|were|where',
      'After the storm, the |two| boats were tied |to| the same post.|to|two',
      'If the |weather| turns, |we’re| sleeping in the barn.|whether|were',
      'The piano was |too| wide, so the movers had |to| take off the door.|to|two',
      'Divers can |hear| whales from |here| on a quiet day.|here|hear',
      'It doesn’t matter |whether| you came by land or sea, since the feast is |here|.|weather|hear',
      'The scouts asked |where| the others |were| camping.|were|where',
      'The cave is |too| dark for photographs, and |two| of the lamps are out.|two|to',
    ],
    make: ([before, a, mid, b, after, x, y]) => {
      const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
      const note = (right: string, wrong: string, which: string) => `${MEANS[lower(wrong)]}, and the ${which} blank needs “${lower(right)}”.`
      return {
        text: `${before}${BLANK}${mid}${BLANK}${after}`, ask: 'Which pair fits the two blanks?', key: `${a} … ${b}`, why: `${MEANS[lower(a)]}. ${MEANS[b]}.`,
        wrong: [w(`${x} … ${b}`, 'mixup', note(a, x, 'first')), w(`${a} … ${y}`, 'mixup', note(b, y, 'second')), w(`${x} … ${y}`, 'mixup', 'Both words are in the wrong place.')],
      }
    },
  },
  {
    id: 'en.g.l02',
    lesson: {
      idea: 'One letter changes the meaning. “Than” compares and “then” is about time. You “lose” a key when a pocket is “loose”. You “accept” a gift, and invite everyone “except” one. Say the meaning to yourself, and the spelling follows.',
      pair: [
        ['Accept the gift.', 'Take it.'],
        ['Everyone except Bao came.', 'All but one.'],
      ],
    },
    low: [
      'If the lid is |loose|, you’ll |lose| the spices.',
      'The hill is steeper |than| it looks, and |then| it gets rocky.',
      'The museum will |accept| any coin |except| a fake one.',
      'First the water rose, and |then| the river was wider |than| the town.',
      'Tie the |loose| end or you’ll |lose| the kite.',
      'Everyone |except| the captain was ready to |accept| the offer.',
      'The film is better |than| the book until the last scene, and |then| it falls apart.',
      'You’ll |lose| your place if the page is |loose|.',
      'Stir the paint, |then| add more white |than| gray.',
      'The twins will |accept| any flavor of cake |except| coconut.',
    ],
    high: [
      'The old rope was stronger |than| the new one until the knot came |loose|.',
      'The judges |accept| late entries more often |than| the rules allow.',
      'Every tooth on the gear was tight |except| one, and that |loose| tooth stopped the clock.',
      'The team would rather |lose| time |than| skip a safety check.',
      'If the bolts are |loose|, tighten them and |then| test the bridge.',
      'The library will |accept| your old books and |then| sort them by hand.',
      'You can’t |lose| at this game |except| by giving up.',
      'The gate was |loose|, and one goat was faster |than| the farmer.',
      'The path is dry |except| near the falls, where the stones are |loose|.',
      'We watched the comet, and |then| the clouds hid everything |except| the Moon.',
    ],
    make: (f) => twin(f, { than: 'then', then: 'than', lose: 'loose', loose: 'lose', accept: 'except', except: 'accept' }),
  },
  {
    id: 'en.g.l03',
    lesson: {
      idea: 'Most of the time, “affect” is what something does and “effect” is what you get. Try putting “the” or “an” in front: if that works, you want “effect”. If you could swap in “change” as an action, you want “affect”.',
      pair: [
        ['Cold affects batteries.', 'It changes them.'],
        ['Cold has an effect on batteries.', 'The change itself.'],
      ],
    },
    low: [
      'Moonlight can |affect| sea turtles, and the |effect| is easy to see.',
      'The |effect| of salt on ice is quick, but it doesn’t |affect| sand.',
      'Tall buildings |affect| the wind, and that |effect| surprises walkers.',
      'The new lights had an |effect| on the crowd, but they didn’t |affect| the band.',
      'A sad song can |affect| a whole room, and the |effect| outlasts the final note.',
      'The |effect| of the drought was plain, and it will |affect| next year’s apples too.',
      'Dust can |affect| a telescope, and the |effect| is a blurry star.',
      'Music had a calming |effect| on the cows, though it didn’t |affect| the goats.',
      'Will the detour |affect| the parade, or will it have no |effect|?',
      'One sound |effect| can |affect| the whole mood of a film.',
    ],
    high: [
      'Engineers study how heat will |affect| steel, because the |effect| on a bridge can be measured in inches.',
      'The ruling had no |effect| on the small shops, but it will |affect| every factory in the valley.',
      'The Moon’s pull |affects| the oceans, and its |effect| on large lakes is far smaller.',
      'The first |effect| of the new schedule was confusion, though it didn’t |affect| the night trains.',
      'Road salt can |affect| nearby streams, and the |effect| may take years to show.',
      'Painters know that nearby colors |affect| one another, and they use the |effect| to make a gray look blue.',
      'The |effect| of altitude on baking surprises visitors, since it can |affect| even a simple loaf.',
      'A change in one part of a food web will |affect| the rest, and the last |effect| may appear years later.',
      'The actor’s pause had more |effect| than any line, and it seemed to |affect| even the ushers.',
      'Volcanic ash can |affect| the weather far away, with an |effect| that lasts for months.',
    ],
    make: (f) => {
      const m = twin(f.map((x) => x.replace(/^affects$/, 'affect')), { affect: 'effect', effect: 'affect' })
      if (!f.includes('affects')) return m
      const s = (t: string) => t.replace(/^(affect|effect) /, '$1s ')
      return { ...m, key: s(m.key), wrong: m.wrong.map((x) => ({ ...x, text: s(x.text) })) }
    },
  },
  {
    id: 'en.g.l04',
    lesson: {
      idea: 'In speech, “should have” sounds like “should of”, and the d in “supposed to” goes missing. On the page readers see the real words: “have” is the verb and “of” isn’t one. When a phrase only sounds right, write out what it stands for.',
      pair: [
        ['We should have called.', '“Have” is the helping verb.'],
        ['We were supposed to call.', 'The d belongs there.'],
      ],
    },
    // h: should/could have + participle + past. s: supposed or used to.
    low: [
      'h|We |should|checked|check| the map before we left.',
      'h|The cake |could|used|use| more lemon.',
      'h|Nobody |could|known|knew| that the door was painted on.',
      'h|The kite |might|flown|flew| if the string had held.',
      'h|You |should|seen|saw| the size of that pumpkin.',
      's|supposed|suppose|supposably|The train was | to arrive at six.',
      's|supposed|suppose|supposably|What is this button | to do?',
      's|used|use|using|There | to be a cinema on this corner.',
      's|used|use|using|My uncle | to repair old typewriters.',
      's|supposed|suppose|supposably|You were | to water the ferns.',
    ],
    high: [
      'h|If the storm had turned north, the lights |would|stayed|stay| on.',
      'h|The author |must|written|wrote| the ending first.',
      'h|The sailors |could|taken|took| the shorter route, but they feared the ice.',
      'h|Someone |must|left|leave| the window open, because there are leaves on the piano.',
      'h|The builders |should|begun|began| at the top of the hill.',
      'h|A single spark |might|been|was| enough to start the engine.',
      's|supposed|suppose|supposably|The bridge was | to last ten years, and it has lasted ninety.',
      's|used|use|using|People | to mail letters by dropping them down a glass chute.',
      's|supposed|suppose|supposably|According to the legend, the well is | to grant one wish a century.',
      's|used|use|using|The lake | to reach all the way to the station steps.',
    ],
    make: ([kind, ...f]) => {
      if (kind === 'h') {
        const [before, modal, part, other, after] = f
        return {
          text: gap(before, after), ask: FITS, key: `${modal} have ${part}`, why: `After “${modal}” comes “have”, and then the participle “${part}”.`,
          wrong: [w(`${modal} of ${part}`, 'have-of'), w(`${modal} have ${other}`, 'have-form'), w(`${modal} had ${part}`, 'have-had')],
        }
      }
      const [right, bare, odd, before, after] = f, other = [right === 'supposed' ? 'supposing' : 'uses', 'wrong-form'] as const
      return {
        text: gap(before, after), ask: FITS, key: right, why: `The phrase is “${right} to”, with a d that’s easy to miss in speech.`,
        wrong: [w(bare, 'usual-d'), w(odd, 'wrong-form', right === 'supposed' ? '“Supposably” isn’t the word here. The phrase is “supposed to”.' : 'The phrase is “used to”.'), w(...other, `The phrase is “${right} to”, with a d at the end of “${right}”.`)],
      }
    },
  },
  {
    id: 'en.g.l05',
    lesson: {
      idea: 'These pairs differ by a letter or two and mean quite different things. Hooks help: a principal is your pal and a principle is a rule. Stationery is for envelopes, with an e. A site is where you sit something down, and you cite what you quote.',
      pair: [
        ['Honesty is a good principle.', 'A rule to live by.'],
        ['Cost was the principal reason.', 'The main one.'],
      ],
    },
    low: [
      'The |principal| of the school has one |principle|: be curious.',
      'The scarf is a |complement| to the coat, and it earned a |compliment|.',
      'The bus stayed |stationary| while the driver bought |stationery|.',
      'Please |cite| the |site| where you found the photo.',
      'At the building |site|, the crane was a strange |sight|.',
      'The |principle| behind the pulley is the |principal| idea of the lesson.',
      'I took it as a |compliment| when you said the colors |complement| each other.',
      'The shop’s |stationery| is displayed on a |stationary| bicycle.',
      'The |sight| of land cheered the crew, and the bay became the |site| of their camp.',
      'Essays that |cite| old letters bring readers to the |site| of the story.',
    ],
    high: [
      'The |principal| dancer lives by one |principle|: never rush the slow parts.',
      'The report should |cite| the survey that chose the |site| of the new station.',
      'The museum’s |principal| treasure is a piece of royal |stationery| with a burned corner.',
      'A sour sauce can |complement| a rich dish, and the chef knows the |principle| behind it.',
      'From the ridge, the abandoned |site| was a lonely |sight|.',
      'The mime earned a |compliment| for staying |stationary| while a pigeon sat on one shoe.',
      'The quiet ending is a |complement| to the loud opening, and contrast is a |principle| the poet learned from music.',
      'The architect wouldn’t bend on one |principle|: every window must frame a |sight| worth seeing.',
      'The best |compliment| for a historian is for someone to |cite| their work.',
      'The |principal| reason for the delay was a |stationary| cow on the tracks.',
    ],
    make: (f) => twin(f, { principal: 'principle', principle: 'principal', complement: 'compliment', compliment: 'complement', stationary: 'stationery', stationery: 'stationary', cite: 'site', site: 'cite', sight: 'site' }),
  },
]
