// Where the logic grids take place. A setting has two lists of things or
// places, and one that goes in order. Everything is said of a person: "Amara
// adopted the rabbit", "whoever adopted the rabbit came on Monday". So a list
// needs only what its people did and didn't do, and each thing's name after it.

export interface Item {
  /** On the board, 7 letters at most: a square is 48 px wide on the smallest phone. */
  label: string
  /** In a sentence: "the rabbit". */
  say: string
}
export interface Things {
  /** The list's name on the board. */
  title: string
  /** For the first line: "each adopted a different animal". */
  each: string
  did: string
  didnt: string
  items: readonly Item[]
  /** By place: no new grid has these. They stay for one half done from before, which knows its things by their place. */
  old?: readonly number[]
}
/** A list in order, first to last, and evenly spaced. */
export interface InOrder extends Things {
  /** Before someone's name, whose is earlier or less: "came later in the week than". */
  up: string
  down: string
  /** One step from theirs: "came the day after". */
  up1: string
  down1: string
  /** A list that has to begin with its first: somebody goes first. */
  first?: true
}
export interface Setting { id: string; /** For the first line: "At an animal shelter". */ at: string; things: readonly [Things, Things]; order: InOrder }

/** "the cat", "the dog"… */
const the = (...xs: string[]): Item[] => xs.map((x) => ({ label: x, say: `the ${x}` }))
/** Names of their own, or anything said as it is. */
const plain = (...xs: string[]): Item[] => xs.map((x) => ({ label: x, say: x }))
/** "the red table" on a board that says "red". */
const one = (what: string, ...xs: string[]): Item[] => xs.map((x) => ({ label: x, say: `the ${x} ${what}` }))
const counted = (what: string, ...xs: number[]): Item[] => xs.map((x) => ({ label: String(x), say: `${x} ${what}` }))

const days = (): InOrder => ({
  title: 'Days', each: 'came on a different day', did: 'came on', didnt: 'didn’t come on',
  items: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((d) => ({ label: d.slice(0, 3), say: d })),
  up: 'came later in the week than', down: 'came earlier in the week than', up1: 'came the day after', down1: 'came the day before',
})
/** "arrived" and "arrive", at hours of the clock. */
const hours = (did: string, base: string, ...at: string[]): InOrder => ({
  title: 'Times', each: `${did} at a different time`, did: `${did} at`, didnt: `didn’t ${base} at`, items: plain(...at),
  up: `${did} later than`, down: `${did} earlier than`, up1: `${did} exactly one hour after`, down1: `${did} exactly one hour before`,
})
const turns = (): InOrder => ({
  title: 'Turns', each: 'took a different turn', did: 'went', didnt: 'didn’t go',
  items: [['1st', 'first'], ['2nd', 'second'], ['3rd', 'third'], ['4th', 'fourth']].map(([label, say]) => ({ label, say })),
  up: 'went sometime after', down: 'went sometime before', up1: 'went right after', down1: 'went right before', first: true,
})

export const SETTINGS: readonly Setting[] = [
  {
    id: 'shelter', at: 'At an animal shelter', order: days(),
    things: [
      { title: 'Animals', each: 'adopted a different animal', did: 'adopted', didnt: 'didn’t adopt', items: the('rabbit', 'cat', 'dog', 'turtle', 'parrot', 'hamster') },
      { title: 'Toys', each: 'picked out a different toy', did: 'picked out', didnt: 'didn’t pick out', items: the('ball', 'rope', 'bell', 'tunnel', 'ramp', 'wheel'), old: [4] },
    ],
  },
  {
    id: 'bakesale', at: 'At a bake sale', order: hours('sold out', 'sell out', '1:00', '2:00', '3:00', '4:00', '5:00'),
    things: [
      { title: 'Treats', each: 'brought a different treat', did: 'brought', didnt: 'didn’t bring', items: the('scones', 'muffins', 'cookies', 'waffles', 'tarts', 'bagels') },
      { title: 'Tables', each: 'had a different table', did: 'had', didnt: 'didn’t have', items: one('table', 'red', 'blue', 'green', 'yellow', 'white') },
    ],
  },
  {
    id: 'robots', at: 'At a robot meet',
    things: [
      { title: 'Robots', each: 'drove a different robot', did: 'drove', didnt: 'didn’t drive', items: plain('Comet', 'Gizmo', 'Pixel', 'Turbo', 'Nimbus') },
      { title: 'Parts', each: 'fixed a different part', did: 'fixed', didnt: 'didn’t fix', items: the('arm', 'claw', 'ramp', 'battery', 'motor') },
    ],
    order: {
      title: 'Points', each: 'finished with a different number of points', did: 'finished with', didnt: 'didn’t finish with', items: counted('points', 10, 20, 30, 40, 50),
      up: 'finished with more points than', down: 'finished with fewer points than', up1: 'finished with exactly 10 more points than', down1: 'finished with exactly 10 fewer points than',
    },
  },
  {
    id: 'trains', at: 'At a train station', order: hours('left', 'leave', '8:00', '9:00', '10:00', '11:00', '12:00'),
    things: [
      { title: 'Cities', each: 'took a train to a different city', did: 'took the train to', didnt: 'didn’t take the train to', items: plain('Oslo', 'Lisbon', 'Vienna', 'Lyon', 'Prague', 'Milan') },
      { title: 'Snacks', each: 'packed a different snack', did: 'packed', didnt: 'didn’t pack', items: the('grapes', 'pretzel', 'yogurt', 'apple', 'soup') },
    ],
  },
  {
    id: 'garden', at: 'At a community garden',
    things: [
      { title: 'Plants', each: 'grew a different plant', did: 'grew', didnt: 'didn’t grow', items: the('beans', 'carrots', 'squash', 'peppers', 'kale', 'peas') },
      { title: 'Plots', each: 'had a plot in a different spot', did: 'had the plot by', didnt: 'didn’t have the plot by', items: the('gate', 'shed', 'pond', 'fence', 'well') },
    ],
    order: {
      title: 'Months', each: 'planted in a different month', did: 'planted in', didnt: 'didn’t plant in', items: [['Mar', 'March'], ['Apr', 'April'], ['May', 'May'], ['Jun', 'June'], ['Jul', 'July']].map(([label, say]) => ({ label, say })),
      up: 'planted later in the year than', down: 'planted earlier in the year than', up1: 'planted exactly one month after', down1: 'planted exactly one month before',
    },
  },
  {
    id: 'library', at: 'At a library',
    things: [
      { title: 'Books', each: 'borrowed a different book', did: 'borrowed', didnt: 'didn’t borrow', items: the('atlas', 'comic', 'mystery', 'poems', 'play') },
      { title: 'Seats', each: 'read in a different seat', did: 'read in', didnt: 'didn’t read in', items: the('booth', 'swing', 'hammock', 'rocker', 'nook') },
    ],
    order: {
      title: 'Floors', each: 'read on a different floor', did: 'read on', didnt: 'didn’t read on', items: [1, 2, 3, 4, 5].map((x) => ({ label: String(x), say: `floor ${x}` })),
      up: 'read on a higher floor than', down: 'read on a lower floor than', up1: 'read exactly one floor above', down1: 'read exactly one floor below',
    },
  },
  {
    id: 'music', at: 'At a music school', order: hours('started', 'start', '2:00', '3:00', '4:00', '5:00', '6:00'),
    things: [
      { title: 'Music', each: 'played a different instrument', did: 'played', didnt: 'didn’t play', items: the('cello', 'flute', 'drums', 'piano', 'harp', 'banjo') },
      { title: 'Rooms', each: 'practiced in a different place', did: 'practiced in', didnt: 'didn’t practice in', items: the('attic', 'gym', 'studio', 'garage', 'kitchen') },
    ],
  },
  {
    id: 'camping', at: 'On a camping trip', order: hours('arrived', 'arrive', '1:00', '2:00', '3:00', '4:00', '5:00'),
    things: [
      { title: 'Gear', each: 'carried a different piece of gear', did: 'carried', didnt: 'didn’t carry', items: the('tent', 'stove', 'lantern', 'map', 'rope') },
      { title: 'Hikes', each: 'hiked to a different place', did: 'hiked to', didnt: 'didn’t hike to', items: the('lake', 'cave', 'ridge', 'meadow', 'bridge') },
    ],
  },
  {
    id: 'science', at: 'At a science fair', order: turns(),
    things: [
      { title: 'Models', each: 'showed a different model', did: 'showed', didnt: 'didn’t show', items: the('volcano', 'bridge', 'rocket', 'magnet', 'beehive') },
      { title: 'Tables', each: 'used a different table', did: 'used', didnt: 'didn’t use', items: one('table', 'round', 'long', 'tall', 'square', 'folding') },
    ],
  },
  {
    id: 'kites', at: 'At a kite festival', order: turns(),
    things: [
      { title: 'Kites', each: 'flew a different kite', did: 'flew', didnt: 'didn’t fly', items: one('kite', 'dragon', 'fish', 'owl', 'whale', 'box') },
      { title: 'Spots', each: 'stood in a different spot', did: 'stood by', didnt: 'didn’t stand by', items: the('oak', 'bench', 'dunes', 'stream', 'barn') },
    ],
  },
  {
    id: 'pottery', at: 'At a pottery class', order: days(),
    things: [
      { title: 'Pots', each: 'made a different thing', did: 'made', didnt: 'didn’t make', items: the('bowl', 'mug', 'vase', 'plate', 'teapot') },
      { title: 'Glazes', each: 'used a different glaze', did: 'used', didnt: 'didn’t use', items: one('glaze', 'blue', 'green', 'white', 'brown', 'yellow') },
    ],
  },
  {
    id: 'cleanup', at: 'At a park cleanup',
    things: [
      { title: 'Places', each: 'cleaned a different place', did: 'cleaned', didnt: 'didn’t clean', items: the('pond', 'trail', 'field', 'bridge', 'court') },
      { title: 'Tools', each: 'used a different tool', did: 'used', didnt: 'didn’t use', items: the('rake', 'broom', 'net', 'shovel', 'bucket') },
    ],
    order: {
      title: 'Bags', each: 'filled a different number of bags', did: 'filled', didnt: 'didn’t fill', items: counted('bags', 2, 3, 4, 5, 6),
      up: 'filled more bags than', down: 'filled fewer bags than', up1: 'filled exactly one more bag than', down1: 'filled exactly one bag fewer than',
    },
  },
  {
    id: 'stars', at: 'On a stargazing night', order: { ...hours('went home', 'go home', '8:00', '9:00', '10:00', '11:00', '12:00'), old: [0] },
    things: [
      { title: 'Sights', each: 'looked for a different thing in the sky', did: 'looked for', didnt: 'didn’t look for', items: plain('Mars', 'Saturn', 'Venus', 'Jupiter', 'Mercury') },
      { title: 'Extras', each: 'brought a different thing', did: 'brought', didnt: 'didn’t bring', items: the('cocoa', 'blanket', 'chairs', 'chart', 'popcorn') },
    ],
  },
  {
    id: 'boats', at: 'At a harbor', order: hours('set off', 'set off', '7:00', '8:00', '9:00', '10:00', '11:00'),
    things: [
      { title: 'Boats', each: 'sailed a different boat', did: 'sailed', didnt: 'didn’t sail', items: the('Otter', 'Heron', 'Pearl', 'Breeze', 'Dolphin') },
      { title: 'Trips', each: 'went to a different place', did: 'sailed to', didnt: 'didn’t sail to', items: the('island', 'reef', 'cove', 'beach', 'lagoon') },
    ],
  },
]

/** From many places, and short enough for the board. */
export const NAMES: readonly string[] = [
  'Amara', 'Anika', 'Bao', 'Bruna', 'Chidi', 'Chloe', 'Dalia', 'Diego', 'Emeka', 'Elif', 'Farah', 'Finn', 'Goran', 'Greta', 'Hiro', 'Hana', 'Ines', 'Ivan', 'Jorge', 'Jamila', 'Keiko', 'Kofi', 'Luca', 'Leila',
  'Mateo', 'Malia', 'Nadia', 'Nils', 'Omar', 'Olga', 'Priya', 'Pablo', 'Quinn', 'Rosa', 'Ravi', 'Sanjay', 'Soren', 'Tariq', 'Thandi', 'Uma', 'Viktor', 'Vera', 'Wren', 'Wei', 'Ximena', 'Yusuf', 'Yuki', 'Zofia', 'Zain',
]
