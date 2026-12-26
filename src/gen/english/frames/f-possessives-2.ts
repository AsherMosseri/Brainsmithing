// Strand F, the rest: plurals, and things owned together or apart.

import { FITS, gap, w, type EnglishSkill } from './kit.ts'

export const F2: readonly EnglishSkill[] = [
  {
    id: 'en.g.f01',
    lesson: {
      idea: 'Most nouns just add s. The rest have reasons. A hissing end needs a vowel: “dishes”. A y after a consonant turns to ie: “berries”. After a vowel it stays: “turkeys”. Some f’s soften: “shelves”. In a phrase, the main noun takes the s: “mothers-in-law”. The oldest words change inside, or not at all.',
      pair: [
        ['one shelf, two shelves', 'The f softens.'],
        ['one chef, two chefs', 'This one doesn’t. Some you just learn.'],
      ],
    },
    // before | right | wrong | wrong | wrong | after | why
    low: [
      'Autumn |leaves|leafs|leaf’s|leafes| clogged the drain.|The f in “leaf” softens to v, and then the plural adds es.',
      'The baker sold forty |loaves|loafs|loave’s|loafes| before nine.|The f in “loaf” softens to v, and then the plural adds es.',
      'Three |monkeys|monkies|monkey’s|monkeyes| stole the picnic.|A vowel comes before the y, so it stays, and only an s is added.',
      'The twins told ghost |stories|storys|story’s|storyes| until midnight.|A consonant comes before the y, so it turns to ie.',
      'Our boat passed two |deer|deers|deer’s|deeres| swimming across the lake.|“Deer” is the same for one and for many.',
      'The soup needs two more |potatoes|potatos|potato’s|potatoe| to be thick.|“Potato” adds es.',
      'The camera came with three |lenses|lens|lens’s|lensses| in a leather case.|After a hissing sound, the plural adds es.',
      'Somebody left two |boxes|boxs|box’s|boxies| on the porch.|After an x, the plural adds es.',
      'The band borrowed two |pianos|pianoes|piano’s|pianoss| for the recording.|“Piano” ends in o but adds only s, like most words from music.',
      'Both |roofs|rooves|roof’s|roofes| need new tiles.|“Roof” keeps its f and just adds s.',
      'The storm rattled all the |windows|windowes|window’s|windowies| at once.|An ordinary noun, with an ordinary s.',
    ],
    high: [
      'Two |passersby|passerbys|passerby’s|passersbys| stopped to watch the chess game.|The main noun is “passer”, so that’s the part that takes the s.',
      'The band’s |hangers-on|hanger-ons|hanger-on’s|hangers-ons| ate all the sandwiches.|The main noun is “hanger”, so that’s the part that takes the s.',
      'All three of my |sisters-in-law|sister-in-laws|sister-in-law’s|sisters-in-laws| play the banjo.|The main noun is “sister”, so that’s the part that takes the s.',
      'The host wrote ten |quizzes|quizes|quiz’s|quizzies| about rivers.|The z doubles, and then the plural adds es.',
      'Four |species|specieses|specie|species’s| of owl live in this forest.|“Species” is the same for one and for many.',
      'The book describes long |journeys|journies|journey’s|journeyes| on foot.|A vowel comes before the y, so it stays, and only an s is added.',
      'Scientists listened to the |echoes|echos’|echo’s|echoses| under the ice.|“Echo” adds es.',
      'Six |aircraft|aircrafts|aircraft’s|aircraftes| circled above the fog.|“Aircraft” is the same for one and for many.',
      'The poem lists the |beliefs|believes|belief’s|beliefes| of a very stubborn cat.|“Belief” keeps its f. “Believes” is a verb.',
      'Both |halves|halfs|half’s|halfes| of the bridge met in the middle.|The f in “half” softens to v, and then the plural adds es.',
      'The three |attorneys|attornies|attorney’s|attorneyes| arrived in one small car.|A vowel comes before the y, so it stays, and only an s is added.',
    ],
    make: ([before, key, x, y, z, after, why]) => ({
      text: gap(before, after), ask: FITS, key, why,
      wrong: [x, y, z].map((o) => (/’/.test(o) ? w(o, 'false-owner') : o === 'lens' ? w(o, 'one-only') : w(o, 'plural-form', { believes: '“Believes” is a verb. The noun keeps its f.', specie: '“Specie” is another word, for coins. “Species” has its s even for one.' }[o]))),
    }),
  },
  {
    id: 'en.g.f05',
    lesson: {
      idea: 'When two people own one thing together, one apostrophe does it, on the last name. When each has their own, each name gets one. “My” and “your” show owning by themselves, so the name beside them has to show it too: “Theo’s and my tent”.',
      pair: [
        ['Ivy and Sam’s dog', 'One dog, shared.'],
        ['Ivy’s and Sam’s dogs', 'Each has a dog.'],
      ],
    },
    // t: owned together. s: owned apart. m: with my or your. | before | first | second | after
    low: [
      't|All winter |Ana|Bo| boat sat upside down in the yard.',
      't|The twins share a room, and |Mina|Arlo| door is always open.',
      't|Come to |Hana|Dev| party. They planned it together.',
      't|Two bakers run one shop, and |Rosa|Kofi| bread sells out by noon.',
      's|You can tell |Ana|Bo| signatures apart from across the room.',
      's|The coach mixed up |Mina|Arlo| shoes, and both walked home limping.',
      's|Both cooks were proud, so we tasted |Rosa|Kofi| soups side by side.',
      's|The vet weighed |Hana|Dev| dogs one after the other.',
      'm|Everyone laughed at |Omar|my| costume. It takes two people to wear.',
      'm|A crow flew off with |Lena|your| sandwich, so you both went hungry.',
      'm|They hung |Quinn|my| painting in the hall. We did half each.',
    ],
    high: [
      't|After ten years of work, |Wen|Tara| only novel was finished on a train.',
      't|The museum bought |Uma|Gabe| robot, which the two of them had built in one summer.',
      't|Nobody could copy |Marta|Pip| duet, since it was written for four hands.',
      't|The mail for |Priya|Jonah| bakery goes to the shop next door by mistake.',
      's|On the wall hang |Wen|Tara| portraits, one painted in 1960 and the other last week.',
      's|The librarian compared |Uma|Gabe| reports, which reached opposite answers.',
      's|The storm took down |Marta|Pip| fences, though the two farms are miles apart.',
      's|Both sisters write, and |Priya|Nadia| styles could hardly be less alike.',
      'm|The judges gave |Elif|my| project first prize, and we split the ribbon.',
      'm|If the ferry is late, |Viktor|your| meeting will have to move to Friday.',
      'm|In the end, |Imani|my| plan was the one that worked, since we’d drawn it together.',
    ],
    make: ([kind, before, x, y, after]) => {
      if (kind === 'm') return {
        text: gap(before, after), ask: FITS, key: `${x}’s and ${y}`, why: `“${y.charAt(0).toUpperCase()}${y.slice(1)}” already shows owning, so “${x}” has to show it too.`,
        wrong: [w(`${x} and ${y}`, 'own-name'), w(`${x} and ${y === 'my' ? 'I’s' : 'you’s'}`, 'own-no-word'), w(`${x}’s and ${y === 'my' ? 'mine' : 'yours'}`, 'own-alone')],
      }
      const both = `${x}’s and ${y}’s`, one = `${x} and ${y}’s`, first = w(`${x}’s and ${y}`, 'own-half')
      return {
        text: gap(before, after), ask: FITS,
        ...(kind === 't' ? { key: one, why: 'They own one thing together, so only the last name takes the apostrophe.', wrong: [w(both, 'own-apart'), first, w(`${x} and ${y}`, 'no-owner')] }
          : { key: both, why: 'Each has their own, so each name takes an apostrophe and an s.', wrong: [w(one, 'own-together'), first, w(`${x} and ${y}`, 'no-owner')] }),
      }
    },
  },
]
