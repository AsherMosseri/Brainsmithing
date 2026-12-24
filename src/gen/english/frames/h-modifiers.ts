// Strand H: describing words and comparisons.

import { FITS, gap, w, type EnglishSkill } from './kit.ts'

export const H: readonly EnglishSkill[] = [
  {
    id: 'en.g.h01',
    lesson: {
      idea: 'Are you describing the thing or how it moves? Adjectives describe things: a smooth engine. Adverbs describe actions: it runs smoothly. After “looks”, “smells”, or “feels”, you’re back to the thing, so choose the adjective.',
      pair: [
        ['The engine runs smoothly.', 'How it runs.'],
        ['The engine feels smooth.', 'What it’s like.'],
      ],
    },
    // adv or adj | adjective | adverb | before | after
    low: [
      'adv|careful|carefully|The clerk wrapped the vase | in newspaper.',
      'adv|quiet|quietly|The owl glided | over the field.',
      'adv|sudden|suddenly|The music stopped |.',
      'adv|graceful|gracefully|The skater turned | on one foot.',
      'adv|gentle|gently|Tap the shell | to open it.',
      'adj|strange|strangely|The soup smells | today.',
      'adj|calm|calmly|The lake looks | this morning.',
      'adj|rough|roughly|The bark of this tree feels |.',
      'adj|bitter|bitterly|The tea tastes | without honey.',
      'adj|nervous|nervously|The actor seemed | before the show.',
    ],
    high: [
      'adv|accurate|accurately|For its age, the old clock keeps time |.',
      'adv|patient|patiently|The crowd waited | for the fog to lift from the runway.',
      'adv|steady|steadily|The number of visitors has climbed | since the bridge opened.',
      'adv|serious|seriously|The team takes the smallest details |, down to the last screw.',
      'adv|neat|neatly|The two halves of the broken plate fit together |.',
      'adj|cheerful|cheerfully|Even on rainy Mondays, the painted buses look |.',
      'adj|uncertain|uncertainly|The future of the old theater remains |.',
      'adj|hollow|hollowly|The third step sounds | when you stand on it.',
      'adj|solid|solidly|The ice near the shore seemed | until noon.',
      'adj|curious|curiously|The seals grew | and swam up to the boat.',
    ],
    make: ([use, adj, adv, before, after]) => ({
      text: gap(before, after), ask: FITS,
      ...(use === 'adv' ? {
        key: `really ${adv}`, why: `It tells how something is done, so it takes the -ly form, and “really” makes that stronger.`,
        wrong: [w(`really ${adj}`, 'adj-for-adv'), w(`real ${adv}`, 'adj-real'), w(`real ${adj}`, 'adj-for-adv')],
      } : {
        key: `really ${adj}`, why: 'It describes the thing itself, not an action, so it takes the adjective, and “really” makes that stronger.',
        wrong: [w(`really ${adv}`, 'adv-for-adj'), w(`real ${adj}`, 'adj-real'), w(`real ${adv}`, 'adv-for-adj')],
      }),
    }),
  },
  {
    id: 'en.g.h03',
    lesson: {
      idea: 'Can you count it one by one? Then there are fewer: fewer bolts, fewer minutes. If you’d measure it instead, there’s less: less paint, less noise. Picking the exact word helps readers picture separate things or one whole amount.',
      pair: [
        ['fewer cars', 'You can count cars.'],
        ['less traffic', 'Traffic is one mass.'],
      ],
    },
    // which comes first: f (fewer) or l (less) | before | after the first | after the second
    all: [
      'f|The new design uses | bolts and | glue.',
      'l|The smaller oven needs | power and bakes | loaves.',
      'f|This road has | bends but | shade than the old one.',
      'l|Goats eat | grass than cows and take up | acres.',
      'f|With | cars on the bridge, there is | noise at night.',
      'l|The second draft has | detail and | mistakes.',
      'f|Smaller planes carry | passengers and burn | fuel.',
      'l|A quiet library has | conversation and | interruptions.',
      'f|The smaller orchestra has | violins but no | energy.',
      'l|The winter garden gets | light and | visitors.',
      'f|The team made | trips and carried | food.',
      'l|The new pump makes | noise and has | parts.',
      'f|The short version has | songs and | talking.',
      'l|We had | rain this spring and | mosquitoes.',
      'f|The night train makes | stops and costs | money.',
      'l|The new glaze needs | heat and leaves | cracks.',
      'f|The museum keeps | paintings on the walls, with | clutter around each one.',
      'l|The robot carries | weight now, so it needs | wheels.',
      'f|There are | tourists in March and | traffic by the beach.',
      'l|This recipe takes | time and dirties | bowls.',
    ],
    make: ([first, a, b, c]) => {
      const fl = 'fewer … less', lf = 'less … fewer', key = first === 'f' ? fl : lf
      return {
        text: `${a}____${b}____${c}`, ask: 'Which pair fits the two blanks?', key,
        why: `${first === 'f' ? 'The first is something you count and the second is something you measure' : 'The first is something you measure and the second is something you count'}. You count with “fewer” and measure with “less”.`,
        wrong: [w(first === 'f' ? lf : fl, first === 'f' ? 'count-less' : 'mass-fewer', 'Those are the wrong way around: you count with “fewer” and measure with “less”.'), w('fewer … fewer', 'mass-fewer'), w('less … less', 'count-less')],
      }
    },
  },
  {
    id: 'en.g.h07',
    lesson: {
      idea: 'An opener like “Running for the bus” makes a promise: the next noun is the one running. Put the right noun there and the picture is clear. Put another one there and readers see it running instead.',
      pair: [
        ['Running for the bus, I dropped my hat.', 'I was running.'],
        ['Running for the bus, my hat fell off.', 'The hat was running.'],
      ],
    },
    // opener | right ending | the wrong subject; its ending (three of them)
    low: [
      'Racing the tide, |the crew dragged the boat ashore.|the rope;nearly snapped.|the sand;filled with footprints.|the sun;was already setting.',
      'Whistling a tune, |the baker shaped the loaves.|the loaves;were shaped by hand.|the oven;warmed the room.|the flour;drifted to the floor.',
      'Looking through the telescope, |the students saw Saturn’s rings.|Saturn’s rings;came into view.|the sky;was full of stars.|the room;went quiet.',
      'Walking home, |Omar found a silver key.|a silver key;lay on the path.|the snow;began to fall.|the streetlights;came on.',
      'Holding a lantern, |the guide led us into the cave.|the cave;opened up ahead.|our shadows;danced on the walls.|the path;dropped away.',
      'Wearing thick gloves, |the beekeeper lifted the lid.|the lid;was lifted slowly.|the hive;hummed.|the honey;was easy to reach.',
      'Tired after the hike, |we slept until noon.|the tent;felt like a palace.|the bus ride;was silent.|our sleeping bags;looked inviting.',
      'Having read the manual twice, |Nadia fixed the radio.|the radio;was fixed by lunch.|the last screw;went in.|the job;took an hour.',
      'Standing on the roof, |we could see the harbor.|the harbor;was easy to see.|the wind;felt stronger.|the whole city;spread out below.',
      'Rowing hard, |the twins reached the island first.|the island;grew closer.|the race;was won.|the water;splashed over the sides.',
    ],
    high: [
      'Having studied the map all night, |the captain knew every reef by heart.|every reef;was easy to avoid.|the route;seemed simple.|there;were no surprises.',
      'After tuning the piano for an hour, |the technician played a waltz.|the waltz;sounded perfect.|the keys;were wiped clean.|the concert;could begin.',
      'Determined to finish before dark, |the painters skipped lunch.|the last wall;was painted in a rush.|the ladder;was moved every few minutes.|lunch;was skipped.',
      'While digging a new well, |the farmers uncovered a mosaic floor.|a mosaic floor;was uncovered.|the ground;gave way.|an old coin;turned up.',
      'Trained to notice small changes, |the gardener spotted the first frost.|the first frost;was spotted at once.|the leaves;told the whole story.|a brown edge;meant trouble.',
      'Unable to read the old handwriting, |the historian asked a calligrapher for help.|the letter;stayed a mystery.|the meaning;was lost.|the words;looked like waves.',
      'Before opening the ancient box, |the archaeologists took an X-ray of it.|an X-ray;was taken.|its contents;were a complete mystery.|the lid;had to be measured.',
      'Hoping to photograph a snow leopard, |the biologist waited in the cold for a month.|a month;went by in the cold.|the camera;was hidden among the rocks.|patience;was essential.',
      'Without looking up from the chessboard, |the champion reached for a sandwich.|the sandwich;was eaten in silence.|the clock;kept ticking.|the match;went on for hours.',
      'Convinced that the bridge would hold, |the engineer drove the first truck across.|the first truck;rolled across.|the crowd’s doubts;faded.|the test;went ahead.',
    ],
    make: ([opener, key, ...rest]) => {
      const wrong = rest.map((x) => { const [subject, does] = x.split(';'); return w(`${subject} ${does}`, 'dangler', subject === 'there' ? '“There” isn’t anyone, so the opener has no one to describe.' : `That makes “${subject}” the one the opener describes.`) })
      return { text: gap(opener, ''), ask: 'Which ending goes with the opener?', key, why: 'The first noun after the comma is the one the opener describes, and here it’s the right one.', wrong }
    },
  },
  {
    id: 'en.g.h10',
    lesson: {
      idea: 'A comparison is a balance: both sides need the same kind of thing. Compare wings with wings, not wings with a whole bird. “That of” and “those of” let you do it without repeating the noun.',
      pair: [
        ['A bat’s wings are thinner than those of a bird.', 'Wings beside wings.'],
        ['A bat’s wings are thinner than a bird.', 'Wings beside a whole bird.'],
      ],
    },
    // that or those | before | what the second one belongs to | after. What's compared has to be something the second thing can't be: tracks are farther apart than tracks, never "than a mouse".
    low: [
      'that|The price of the old drum was lower than |a ticket to the show|.',
      'that|The speed of light is greater than |sound|.',
      'that|The smell of the bread drifted farther than |the soup|.',
      'that|The gravity of Jupiter is stronger than |Earth|.',
      'that|In winter, the temperature of the cave is ten degrees higher than |the forest|.',
      'those|The tracks of a rabbit are farther apart than |a mouse|.',
      'those|The legs of a centipede are harder to count than |a beetle|.',
      'those|The names of the horses are harder to pronounce than |the riders|.',
      'those|The lids of the new jars screw on more tightly than |the old jars|.',
      'those|Even now, the streets of the old town cross at stranger angles than |the new town|.',
    ],
    high: [
      'that|The wingspan of a wandering albatross is greater than |any other living bird|.',
      'that|The cost of the frame was much higher than |the painting inside it|.',
      'that|The boiling point of salt water is slightly higher than |fresh water|.',
      'that|The signature of the mayor is harder to forge than |the clerk|.',
      'that|According to the survey, the average age of the players is lower than |the fans|.',
      'those|The eyes of a hammerhead are farther apart than |any other shark|.',
      'those|The teeth of a shark are replaced more often than |a crocodile|.',
      'those|At the auction, the letters of the explorer sold for more than |the captain|.',
      'those|The stitches of the second quilt are more evenly spaced than |the first quilt|.',
      'those|The dates of the early letters are harder to work out than |the photographs|.',
    ],
    make: ([word, before, whose, after]) => {
      const other = word === 'that' ? 'those' : 'that'
      return {
        text: gap(before, after), ask: 'Which choice completes the comparison?', key: `${word} of ${whose}`,
        why: `“${word === 'that' ? 'That' : 'Those'} of” stands for the ${word === 'that' ? 'one thing' : 'things'} being compared, so like is compared with like.`,
        wrong: [w(whose, 'like-unlike'), w(`${other} of ${whose}`, 'those-that'), w(`compared with ${whose}`, 'double-compare')],
      }
    },
  },
]
