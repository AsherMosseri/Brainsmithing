// Strand I: parallel structure.

import { gap, w, type EnglishSkill, type Wrong } from './kit.ts'

export const I: readonly EnglishSkill[] = [
  {
    id: 'en.g.i01',
    lesson: {
      idea: 'Items in a list march in step when they share a form. Once you’ve written “planning” and “testing”, readers expect another -ing. Match it and the list feels easy. Break it and the last item trips them, even if they can’t say why.',
      pair: [
        ['We like hiking, rowing, and fishing.', 'Three -ing words.'],
        ['We like hiking, rowing, and to fish.', 'The last one changes shape.'],
      ],
    },
    // form of the items: ing, to (to plan, to test), did, now | before | -ing | plain | past | -s | after the verb
    low: [
      'ing|The job involves planning, testing, and |recording|record|recorded|records| the results.',
      'ing|The robot is good at sorting, stacking, and |counting|count|counted|counts| the boxes.',
      'ing|The camp offers climbing, sailing, and |mapping|map|mapped|maps| the stars.',
      'ing|Bees spend the summer gathering nectar, building comb, and |guarding|guard|guarded|guards| the hive.',
      'to|Our plan is to rent a van, to drive all night, and |arriving|arrive|arrived|arrives| by dawn.',
      'to|The goal of the game is to find the key, to open the chest, and |escaping|escape|escaped|escapes| the maze.',
      'did|The fox sniffed the air, crossed the road, and |slipping|slip|slipped|slips| into the hedge.',
      'did|The chef chopped the onions, heated the oil, and |stirring|stir|stirred|stirs| the pot.',
      'now|The sensor wakes up, takes a reading, and |sending|send|sent|sends| it to the base.',
      'now|The heron stands still, waits, and |striking|strike|struck|strikes| like lightning.',
    ],
    high: [
      'ing|The apprentices learned the trade by watching, asking questions, and |making|make|made|makes| every mistake once.',
      'ing|A lighthouse keeper’s night meant trimming the wick, winding the clockwork, and |writing|write|wrote|writes| in the log.',
      'ing|Restoring the mural required cleaning the wall, matching old colors, and |repainting|repaint|repainted|repaints| the sky.',
      'ing|The rover spends each day taking pictures, drilling into rocks, and |measuring|measure|measured|measures| the wind.',
      'to|The museum hopes to repair the roof, to hire two guides, and |opening|open|opened|opens| the tower to visitors.',
      'to|The purpose of the drill is to stay calm, to find an exit, and |meeting|meet|met|meets| at the flagpole.',
      'did|The explorers followed the river to its source, drew a careful map, and |naming|name|named|names| the lake after their cook.',
      'did|The librarian found the missing chapter, copied it by hand, and |returning|return|returned|returns| it to the author.',
      'now|The machine scans the coins, rejects the fakes, and |rolling|roll|rolled|rolls| the rest in paper.',
      'now|A good referee watches the ball, listens for the whistle, and |ignoring|ignore|ignored|ignores| the crowd.',
      'now|The tide rises twice a day, covers the causeway, and |leaving|leave|left|leaves| the castle on an island.',
    ],
    make: ([form, before, gerund, plain, past, third, after]) => {
      const ways: Record<string, string> = { ing: gerund, to: `to ${plain}`, did: past, now: third }
      const others: Record<string, string[]> = { ing: [`to ${plain}`, third, past], to: [gerund, third, `${past === plain ? third : past}`], did: [gerund, `to ${plain}`, third], now: [gerund, `to ${plain}`, past] }
      const wrong: Wrong[] = [...new Set(others[form])].map((x) => w(x, 'not-parallel'))
      const named = { ing: '-ing forms', to: '“to” and a verb', did: 'past-tense verbs', now: 'present-tense verbs' }[form]!
      return { text: gap(before, after), ask: 'Which choice keeps the list parallel?', key: ways[form], why: `The items before it are ${named}, and this one matches them.`, wrong }
    },
  },
  {
    id: 'en.g.i02',
    lesson: {
      idea: 'Words like “either” and “not only” come in pairs, and each pair is a frame with two slots. Use the partner readers are waiting for, and put the same kind of thing in both slots. Then the two halves weigh the same.',
      pair: [
        ['It’s both light and strong.', 'Two describing words.'],
        ['It’s both light and has strength.', 'The halves don’t match.'],
      ],
    },
    // before | right | wrong partner | uneven | uneven | after
    low: [
      'The bridge is both strong |and light|or light|and it is light|and lightly|.',
      'You can pay either at the door |or online|nor online|or you go online|and online|.',
      'The soup was neither hot |nor cold|or it was cold|nor it was cold|and cold|.',
      'The kit works not only on wood |but also on glass|and also on glass|but also glass is fine|but also it cuts glass|.',
      'The parrot can both talk |and whistle|or whistle|and whistling|and it whistles|.',
      'We will travel either by train |or by boat|nor by boat|or taking a boat|or we take a boat|.',
      'The map was neither new |nor complete|and complete|nor it was complete|nor completely|.',
      'The robot not only sweeps the floor |but also waters the plants|and also waters the plants|but also watering the plants|but also to water the plants|.',
      'Either the wind |or the cat|nor the cat|or it was a cat|and the cat| knocked over the vase.',
      'The coach asked for both speed |and accuracy|or accuracy|and being accurate|and to be accurate|.',
    ],
    high: [
      'The composer was admired not only for the melodies |but also for the silences|and also for the silences|but also the silences were admired|but also leaving silences| between them.',
      'The explorers were prepared neither for the heat |nor for the silence|or for the silence|nor were they for the silence|and for the silence| of the desert.',
      'A good map either shows you the way |or admits what it does not know|nor admits what it does not know|or admitting what it does not know|or to admit what it does not know|.',
      'The old mill both grinds the town’s flour |and powers its lights|or powers its lights|and powering its lights|and to power its lights|.',
      'The scientist’s notes are not only careful |but also funny|and also funny|but also humor|but also they have humor|.',
      'The clue was hidden neither in the letter |nor in the envelope|or in the envelope|nor the envelope hid it|and in the envelope|.',
      'The new rules protect both the divers |and the reef|or the reef|and protecting the reef|and to protect the reef|.',
      'The inventor wanted not only to build the machine |but also to understand it|and also to understand it|but also understanding it|but also an understanding of it|.',
      'The statue was moved either to protect it from the rain |or to make room for the stage|nor to make room for the stage|or making room for the stage|or room was needed for the stage|.',
      'Success depends both on the soil |and on the weather|or on the weather|and the weather matters|and having good weather|.',
    ],
    make: ([before, key, partner, x, y, after]) => ({
      text: gap(before, after), ask: 'Which choice completes the pair?', key, why: 'It’s the partner the first word calls for, and what follows has the same form as what came before.',
      wrong: [w(partner, 'pair-word'), ...[x, y].map((o) => w(o, o.split(' ')[0] === key.split(' ')[0] ? 'pair-uneven' : 'pair-word'))],
    }),
  },
]
