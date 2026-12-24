// Strand F: plurals and possessives.

import { FITS, gap, w, type EnglishSkill, type Wrong } from './kit.ts'

/** The ways to write a noun: one, several, one owner, several owners, and a spelling that's never right. */
function forms(single: string, many: string): { one: string; several: string; owner: string; owners: string; odd: string } {
  const regular = many.endsWith('s')
  return { one: single, several: many, owner: `${single}’s`, owners: regular ? `${many}’` : `${many}’s`, odd: regular ? `${many}’s` : `${many}s’` }
}

export const F: readonly EnglishSkill[] = [
  {
    id: 'en.g.f02',
    lesson: {
      idea: 'An apostrophe and an s let you skip a longer phrase: “the hat of the pilot” becomes “the pilot’s hat”. Name the owner first, then add ’s, even when the name ends in s. If nothing is owned, leave the apostrophe out.',
      pair: [
        ['The pilot’s hat blew off.', 'One pilot owns it.'],
        ['The pilots waved.', 'Several pilots, no owning.'],
      ],
    },
    // singular | plural | before | after
    low: [
      'captain|captains|One | log is written entirely in rhyme.',
      'spider|spiders|One | web stretched from the gate to the lamppost.',
      'baker|bakers|One | trick is to cool the dough overnight.',
      'river|rivers|This | source is a spring no wider than a hat.',
      'robot|robots|This | left arm is made from a bicycle pump.',
      'owl|owls|An | feathers make almost no sound in flight.',
      'boss|bosses|Every new | office gets a fish tank.',
      'magician|magicians|That | rabbit wandered off during the show.',
      'castle|castles|This | only door is on the second floor.',
      'fox|foxes|A | ears can turn to follow a sound.',
    ],
    high: [
      'witness|witnesses|Only one | story matched the map.',
      'actress|actresses|One | costume weighed as much as a small child.',
      'city|cities|This | oldest bridge has a clock that runs on water.',
      'planet|planets|A | year depends on how far it is from its star.',
      'composer|composers|That | last piece was found inside a piano bench.',
      'glacier|glaciers|Scientists measured one | speed with a row of painted stakes.',
      'bus|buses|That | headlights lit up the whole square.',
      'inventor|inventors|Every page of this | notebook is written in green ink.',
      'platypus|platypuses|A | bill can sense tiny electric signals.',
      'neighbor|neighbors|One | cello practice starts at seven.',
    ],
    make: ([single, many, before, after]) => {
      const f = forms(single, many)
      return {
        text: gap(before, after), ask: FITS, key: f.owner, why: `One ${single} owns it, so it takes an apostrophe and an s.`,
        wrong: [w(f.several, 'no-owner'), w(f.owners, 'owner-many'), w(f.odd, 'no-word')],
      }
    },
  },
  {
    id: 'en.g.f03',
    lesson: {
      idea: 'Where you put the apostrophe tells readers how many owners there are. Write the plural first. If it ends in s, add only an apostrophe. If it doesn’t, like “children” or “geese”, add ’s, just as you would for one.',
      pair: [
        ['The girls’ team won.', 'Several girls.'],
        ['The children’s team won.', 'The plural has no s, so it gets one.'],
      ],
    },
    low: [
      'child|children|Four | drawings covered the whole fence.',
      'goose|geese|The two | tracks crossed in the middle of the frozen pond.',
      'sailor|sailors|Both | boots were lined up by the door.',
      'cousin|cousins|Both | birthdays fall on a leap day.',
      'mouse|mice|The two | nest was made of old sheet music.',
      'player|players|The three | names are printed on their shirts.',
      'monkey|monkeys|The three | favorite game is hiding hats.',
      'person|people|Three | umbrellas were left on the train.',
      'nurse|nurses|The two | shifts overlap by an hour.',
      'bee|bees|Several | dances pointed to the same field of clover.',
    ],
    high: [
      'scientist|scientists|The two | results matched to the last decimal place.',
      'woman|women|The four | relay team broke a record that had stood for years.',
      'family|families|Four | recipes went into the town cookbook.',
      'ox|oxen|The two | yoke was carved from a single log.',
      'country|countries|Both | flags have a star in the corner.',
      'author|authors|The three | signatures are on the first page.',
      'child|children|Several | kites got tangled in the same tree.',
      'bus|buses|All six | windows had fogged up by morning.',
      'engineer|engineers|The five | sketches were found behind the wall.',
      'wolf|wolves|The trail camera caught both | faces at once.',
    ],
    make: ([single, many, before, after]) => {
      const f = forms(single, many), regular = many.endsWith('s')
      return {
        text: gap(before, after), ask: FITS, key: f.owners,
        why: regular ? `Several ${many} own it, and “${many}” already ends in s, so it takes only an apostrophe.` : `“${many.charAt(0).toUpperCase()}${many.slice(1)}” is already plural and doesn’t end in s, so it takes an apostrophe and an s.`,
        wrong: [w(f.several, 'no-owner'), w(f.owner, 'owner-one'), w(f.odd, regular ? 'no-word' : 'owner-form')],
      }
    },
  },
  {
    id: 'en.g.f04',
    lesson: {
      idea: 'Most words that end in s are only plurals. Before you add an apostrophe, ask two things: does something belong to this word, and if so, to one owner or several? The mark you choose answers both for your reader.',
      pair: [
        ['The dogs barked.', 'Several dogs, owning nothing.'],
        ['The dogs’ bowls were empty.', 'Several dogs, with bowls.'],
      ],
    },
    // n: only a plural. o: one owner. m: several owners.
    low: [
      'n|lantern|lanterns|Three | hung over the stage.',
      'n|photo|photos|All of the | were taken before sunrise.',
      'n|tomato|tomatoes|The | in the back row are ripe.',
      'n|cousin|cousins|My | are coming on the early train.',
      'n|piano|pianos|The school has two | and one good tuner.',
      'o|lizard|lizards|One | tail grew back in a month.',
      'o|teacher|teachers|One | studio is above a bakery.',
      'o|ship|ships|That | bell rings by itself in rough seas.',
      'm|drummer|drummers|The four | cases filled the van.',
      'm|robot|robots|Both | batteries ran out at once.',
    ],
    high: [
      'n|battery|batteries|The | in both flashlights were dead.',
      'n|story|stories|My aunt collects | about lost islands.',
      'n|glacier|glaciers|Some of the | in this valley have names.',
      'n|key|keys|Nobody knows which doors these | open.',
      'o|orchestra|orchestras|That | newest member is twelve years old.',
      'o|century|centuries|Last | maps show a river that no longer exists.',
      'o|museum|museums|One | entire collection fits in a suitcase.',
      'm|climber|climbers|The six | ropes had frozen stiff overnight.',
      'm|company|companies|Both | trucks are painted the same shade of blue.',
      'm|puppy|puppies|All five | ears stood up at the sound.',
    ],
    make: ([kind, single, many, before, after]) => {
      const f = forms(single, many)
      const wrong: Wrong[] = kind === 'n' ? [w(f.owner, 'false-owner'), w(f.owners, 'false-owner'), w(f.one, 'one-only')]
        : kind === 'o' ? [w(f.several, 'no-owner'), w(f.owners, 'owner-many'), w(f.odd, 'no-word')] : [w(f.several, 'no-owner'), w(f.owner, 'owner-one'), w(f.odd, 'no-word')]
      return {
        text: gap(before, after), ask: FITS, key: kind === 'n' ? f.several : kind === 'o' ? f.owner : f.owners, wrong,
        why: kind === 'n' ? 'There’s more than one, and nothing belongs to them here, so it’s a plain plural.' : kind === 'o' ? 'Something belongs to one owner.' : 'Something belongs to several owners.',
      }
    },
  },
]
