// Strand G, the last part: active and passive in use, moods, and verbs that
// carry a sentence.

import { FITS, gap, w, type EnglishSkill, type Fault } from './kit.ts'
import { hand } from './hand.ts'

const form = (before: string, forms: string, after: string, faults: readonly Fault[], why: string, ask = FITS) => {
  const [key, ...rest] = forms.split('/')
  return { text: gap(before, after), ask, key, why, wrong: rest.map((x, i) => w(x, faults[i])) }
}
const S = 'active-buried'

export const G3: readonly EnglishSkill[] = [
  {
    id: 'en.g.g11',
    lesson: {
      idea: 'Active or passive is a choice about who’s in the spotlight. Usually it’s the one who acts, so use the active. The passive earns its place when nobody knows who did it, when it doesn’t matter, or when the thing acted on is what you’re already talking about.',
      pair: [
        ['Somebody stole the bell in 1902.', 'Who? Nobody knows.'],
        ['The bell was stolen in 1902.', 'The bell gets the light.'],
      ],
    },
    low: [
      'You’re writing a page about one old bridge, and nobody knows who built it.|The bridge was finished in 1741.~The bridge stays in the spotlight, and there’s no one to name.|Some people finished the bridge in 1741.~“Some people” opens with a blank, when the page is about the bridge.|In 1741, somebody or other finished it.~It puts an unknown person in the spotlight.|People had been building the bridge until 1741.~It opens with “people”, and the page is about the bridge.',
      'You want the reader to know exactly who saved the dog.|Two mail carriers pulled the dog from the ice.~The ones who acted come first, with a strong verb.|The dog was pulled from the ice.~It leaves out the one thing the reader needs.|There was a pulling of the dog from the ice.~The action is buried in a noun, and nobody does it.|The dog got pulled out by some people.~“Some people” isn’t who.',
      'It’s a sign on a wet bench, and only the bench matters.|This bench was just painted.~A person about to sit down needs to know about the bench, not the painter.|Our crew just painted this bench.~It opens with the crew, and the reader is looking at the bench.|Painting has been happening here.~It doesn’t say what’s wet.|A person has painted this bench.~The person is no use to someone about to sit down.',
      'You broke the window, and you want to own up to it.|I broke the window.~It says who did it, in four words.|The window was broken.~It leaves out who, and that’s the part you owe them.|The window got broken by accident.~It says how, and hides who.|I’m sorry about the window.~It’s sorry, and it never says who broke it.',
      'You’re telling a friend about the best moment of the game.|Kai stole the ball and scored.~Kai does two things, fast, and so do the verbs.|The ball was stolen by Kai, and a goal was scored.~The ball and the goal take the spotlight from Kai.|A goal was scored after the ball was stolen.~Your friend will ask who did it.|There was a steal by Kai and then a goal.~The two best verbs have turned into nouns.',
      'The page is about a comet, and the last sentence ended with its name.|It was first seen by a farmer in 1858.~“It” picks up the comet, which is what the page is about.|A farmer was the first to see it in 1858.~The farmer steps in front of the comet.|In 1858, a farmer first saw it.~The farmer gets the light, and the comet waits at the end.|There was a farmer who saw it in 1858.~It starts over with a farmer.',
      'You’re writing directions for a tent, and one person will do each step.|Push the short pole through the red loop.~It tells the reader what to do, in the order they’ll do it.|The short pole is pushed through the red loop.~The reader has to work out that it means them.|The red loop is where the pole gets pushed.~It describes the tent and doesn’t give a step.|We push the short pole through the red loop.~Who’s “we”? One person is reading this.',
      'A museum label is about a vase, and the thief was never found.|The vase was stolen twice and returned twice.~The vase is the story, and nobody can name the rest.|Someone stole the vase twice and returned it twice.~It opens with a stranger the label can’t name.|Twice, people stole and returned the vase.~“People” take the first place in a story about a vase.|It was a thief who took the vase twice.~It puts the thief in the light, and leaves out the returns.',
      'You’re reporting which of the five teams built the winning boat.|The blue team built the winning boat.~The team is the answer, and it comes first.|One of the five teams built the winning boat.~Which one? That’s the whole report.|The winning boat was built by a team of five.~It counts five people, and still gives no name.|The winning boat was built in nine days.~It says how long it took, and not who did it.',
      'The story is about a cat, and you want the reader to feel for it.|The cat was chased up a tree by six geese.~The cat stays in the center, with everything happening to it.|Six geese chased something up a tree.~It turns the cat into “something”.|There was a chase, and six geese were in it.~It loses the cat.|Six geese chased the cat up a tree.~It’s clear and strong, but the geese take over the story.',
    ],
    high: [
      'The mistake was yours, and the email is an apology.|I sent you the wrong file, and I’m sorry.~It says who did it, so the apology means something.|The wrong file was sent, and I’m sorry.~Sorry for what? It sounds as if the file sent itself.|You were sent the wrong file, for which I’m sorry.~The reader has to ask who sent it.|Mistakes were made with the file. Sorry.~That’s the famous way not to say who.',
      'A lab report describes a step that anyone could repeat.|The water was heated to 60 degrees.~What was done matters here, and not whose hands did it.|My friend Jo and I heated up the water to 60 degrees.~The names don’t help anyone repeat the step.|We decided the water should get heated to 60.~The deciding isn’t part of the step.|Somebody heated the water to 60 degrees.~“Somebody” takes first place, and it doesn’t matter who.',
      'The sentence before ended with “a small brass key.” You want the next one to flow from it.|The key had been hidden in a clock by the first owner.~It starts with the key, where the reader’s eyes already are.|The first owner had hidden the key in a clock.~It’s fine alone, but it jumps from the key to a new person.|In a clock, the first owner had hidden the key.~It makes the reader wait through a clock and an owner.|It was the first owner who had hidden the key in a clock.~It points hard at the owner, and the key comes late.',
      'A news story is about a law, and the reader wants to know who can be held to it.|The city must repair any broken sidewalk within a month.~It names who has to act.|Broken sidewalks must be repaired within a month.~By whom? The one with the duty has slipped away.|Repairs to sidewalks are to be made monthly.~That changes the deadline, and still names nobody.|Someone must repair any broken sidewalk within a month.~“Someone” could be anyone, so nobody has to.',
      'You’re praising a coworker in a note to the boss.|Priya found the leak and fixed it before lunch.~Priya gets the credit, with two strong verbs.|The leak was found and fixed before lunch.~The boss won’t know whom to thank.|The leak was found by Priya, and fixing was done.~It gives the credit for half and then drops it.|Somebody found the leak and fixed it before lunch.~It hides the one person the note is about.',
      'The chapter follows one letter as it crosses the ocean.|The letter was soaked, lost, found, and finally delivered.~It keeps the letter as the hero through four events.|Waves soaked the letter, and a clerk lost it, and a child found it.~Every part has a new subject, so the letter fades.|Someone soaked and lost and found the letter.~One person didn’t do all of that.|Waves, a clerk, a child, and a mail carrier all met the letter.~The others line up in front, and the letter comes last.',
      'You want the last word of the sentence to be the surprise: a goose.|The town’s only police car was stopped by a goose.~The passive saves the goose for the end.|A goose stopped the town’s only police car.~It’s clear and strong, but it gives the goose away first.|The goose was what stopped the town’s police car.~The surprise comes second in the sentence, not last.|Stopped by a goose was the town’s police car.~The goose is hidden in the middle.',
      'It’s a complaint, and you want the company to act.|Your driver left the package in the rain.~It says what happened and who did it, so there’s someone to answer.|The package was left in the rain.~It sounds like weather. Nobody has to answer for it.|Rain was experienced by the package.~It’s stiff, and it blames the rain.|Packages get left in the rain sometimes.~It sounds like a complaint about life, and not about your package.',
      'A history page is about the people who laid the railroad’s tracks.|Thousands of workers laid ten miles of track in one day.~It puts the workers where the page wants them: first, and acting.|Ten miles of track were laid in one day.~The people the page is about have gone missing.|One day saw the laying of ten miles of track.~A day can’t lay track. The workers did.|Ten miles of track went down in one day.~The track seems to lay itself.',
      'The science article is about sea otters, not about the people who study them.|Sea otters have been seen cracking shells with stones.~The otters stay in front, and who saw them can wait.|Researchers have seen sea otters cracking shells.~It’s clear, but it opens with the researchers.|People watching have seen shells cracked by otters.~The watchers and the shells both come before the otters.|It has been noticed by some that otters crack shells.~It takes seven words to reach the otters.',
    ],
    make: hand('Which sentence does that best?', S),
  },
  {
    id: 'en.g.g12',
    lesson: {
      idea: 'A verb’s mood shows what a sentence is for. The indicative states: “the door is shut.” The imperative tells someone to act, with no subject: “shut the door.” The interrogative asks. The subjunctive pictures what isn’t so: “if the door were shut”.',
      pair: [
        ['Shut the door.', 'Someone has to get up.'],
        ['If the door were shut, we’d be warm.', 'It’s open.'],
      ],
    },
    // topic | indicative | imperative | interrogative | subjunctive
    low: [
      'a gate|The gate is open.|Close the gate.|Is the gate open?|If the gate were open, the goats would be gone.',
      'a map|This map shows every well.|Fold the map along the old lines.|Does this map show the wells?|If this map were newer, it would show the dam.',
      'some soup|The soup is too hot.|Let the soup cool.|Is the soup too hot?|If the soup were cooler, we would be eating.',
      'a drum|My cousin plays the drum at noon.|Play the drum more softly.|Who plays the drum at noon?|If the drum were mine, I would play at noon.',
      'the last bus|The last bus leaves at ten.|Run for the last bus.|When does the last bus leave?|If the last bus were late, we would still catch it.',
      'a kite|Our kite is stuck in the oak.|Pull the string to the left.|How did the kite get up there?|If the oak were shorter, we would have our kite.',
      'a robot|The robot turns left at every wall.|Turn the robot around.|Why does the robot turn left?|If the robot were lighter, it would turn faster.',
      'some seeds|These seeds sprout in the dark.|Keep the seeds in the dark.|Do these seeds need light?|If these seeds were older, they would not sprout.',
      'a ladder|The ladder is an inch too short.|Hold the ladder still.|Is that ladder long enough?|If the ladder were longer, it would reach the roof.',
      'a joke|That joke takes ten minutes to tell.|Tell the joke from the start.|Have you heard that joke?|If that joke were shorter, people would laugh.',
    ],
    high: [
      'a river|The guide told us to stay out of the river.|Before you step in, test the river with a pole.|Did the guide say how deep the river gets?|Were the river lower, we would walk across.',
      'a clock|The owner wants somebody to wind the clock.|At noon on Sunday, wind the clock ten times.|Would you wind the clock on Sunday?|I wish the clock were a little quieter.',
      'a stage|The director shouted for the lights to go down.|When the bell rings, clear the stage.|Could everyone hear the bell from the stage?|If I were taller, I would hang the moon myself.',
      'a recipe|The recipe says to wait an hour before slicing.|For a darker crust, leave the door shut.|Should the bread rest before we slice it?|The bread would be darker if the oven were hotter.',
      'a telescope|You need to let your eyes adjust to the dark.|On clear nights, point the telescope south.|Can you see the rings through that telescope?|If the sky were darker, the rings would stand out.',
      'a tunnel|Drivers are asked to turn on their lights.|In the tunnel, keep your lights on.|Do drivers need their lights in the tunnel?|If it were shorter, the tunnel would need no lights.',
      'a letter|My uncle asked me to mail the letter.|If you pass a mailbox, drop this in.|Did anyone mail the letter that was on the desk?|If the letter were mine, I would open it.',
      'a violin|The teacher reminded us to loosen our bows.|After you play, always loosen the bow.|Would it hurt the bow to leave it tight?|If the strings were new, the violin would sing.',
      'a dog|The sign warns people to keep their dogs close.|Near the cliffs, keep your dog on a leash.|Will the dog come back if we call?|If that dog were any calmer, it would be a rug.',
      'an email|The email begs everyone to stop replying to all.|Unless it’s urgent, reply to one person.|May I reply to everyone at once?|I wish this email were half as long.',
    ],
    make: ([topic, states, tells, asks, pictures], tier, r) => {
      const all = { states, tells, asks, pictures }, pick = r.pick(['states', 'tells', 'asks', 'pictures'] as const)
      const name = { states: 'indicative', tells: 'imperative', asks: 'interrogative', pictures: 'subjunctive' }
      const says = { states: 'This one states how things are, so it’s indicative.', tells: 'This one tells someone what to do, so it’s imperative.', asks: 'This one asks, so it’s interrogative.', pictures: 'This one pictures something that isn’t so, so it’s subjunctive.' }
      const job = { states: 'states that something is so', tells: 'tells someone to act', asks: 'asks for something', pictures: 'pictures what isn’t so' }
      return {
        text: `${topic.charAt(0).toUpperCase()}${topic.slice(1)}, in four sentences.`, ask: tier > 1 ? `Which one is ${name[pick]}?` : `Which one ${job[pick]}?`, key: all[pick], why: says[pick],
        wrong: (Object.keys(all) as (keyof typeof all)[]).filter((k) => k !== pick).map((k) => w(all[k], 'mood-other', says[k])),
      }
    },
  },
  {
    id: 'en.g.g13',
    lesson: {
      idea: 'Edited English keeps a few special forms. For something that isn’t so, it’s “if I were”, even though people often say “was”. After a rule or a request with “that”, the verb goes plain: “they ask that the door be shut.” If it may really have happened, use the ordinary past.',
      pair: [
        ['If I were rich, I’d buy it.', 'I’m not.'],
        ['If I was rude, I’m sorry.', 'Maybe I was.'],
      ],
    },
    // were: not so. be: a demand, right / with -s / past / -ing or future. was: it may have happened
    low: [
      'were|were/am/would be/be|If I | a seagull, I would steal better sandwiches.',
      'were|were/is/would be/be|If this pencil | any shorter, it would be an eraser.',
      'were|were/is/will be/be|Suppose the Moon | twice as close. The tides would be enormous.',
      'were|were/is/will be/be|I wish this turtle | even a little faster.',
      'be|wear/wears/wore/wearing|The rules require that every beekeeper | a veil.',
      'be|be/is/was/being|We ask that each guest | on time.',
      'be|sign/signs/signed/signing|The museum requires that each visitor | the big green book.',
      'was|was/were/would be/be|If the package | here this morning, somebody has already opened it.',
      'was|was/were/would be/be|If my watch | right, we left at 6:04.',
      'be|arrive/arrives/arrived/arriving|It’s essential that the cake | in one piece.',
    ],
    high: [
      'were|were/is/will be/be|If the Eiffel Tower | in Chicago, it wouldn’t be the tallest thing in town.',
      'were|were/is/will be/be|The mayor spoke to the statue as though it | an old friend.',
      'were|were/are/would be/be|If all the ice on Greenland | to melt, the sea would rise more than twenty feet.',
      'were|were/am/would be/be|I wish I | better at remembering where I hide things.',
      'be|leave/leaves/left/leaving|The pilot recommended that the balloon | before the wind changed.',
      'be|be/is/was/being|The architect’s will demanded that the staircase | left unfinished.',
      'be|read/reads/reading/to read|Tradition demands that the youngest person at the table | the first line aloud.',
      'be|return/returns/returned/returning|The library’s only request is that the borrower | the ladder too.',
      'was|was/were/would be/be|The old captain never said so, but if the story | true, the ship went down with the piano.',
      'was|was/were/would be/be|If anyone | awake at three that night, they saw the comet split in two.',
    ],
    make: ([kind, forms, before, after]) => {
      const q = form(before, forms, after, kind === 'were' ? ['were-lost', 'if-would', 'were-lost'] : kind === 'be' ? ['demand-form', 'demand-form', 'demand-form'] : ['were-real', 'if-would', 'demand-form'],
        { were: 'It isn’t so, and edited English marks that with “were”.', be: 'It’s what a rule or a request calls for, so the verb is in its plain form.', was: 'It may well have happened, so it’s an ordinary past.' }[kind]!)
      return { ...q, wrong: q.wrong.map((x) => (x.text === 'be' && kind !== 'be' ? w('be', x.fault, 'The plain form goes after a rule or a request, not after “if” or “as if”.') : x.text === 'will be' ? w('will be', 'were-lost', '“Will” treats it as something on its way, and it isn’t so.') : /^(wore|signed|arrived|left|returned|was)$/.test(x.text) && kind === 'be' ? w(x.text, 'demand-form', 'A request looks ahead, so the past doesn’t fit, and the verb is in its plain form.') : x)) }
    },
  },
  {
    id: 'en.g.g15',
    lesson: {
      idea: 'A sentence sets up a pattern, and readers lean on it. If you start by giving an order, keep giving orders. If people are doing things, let them go on doing them. A sudden “you should” or “it was done” makes the reader stop and ask who’s talking.',
      pair: [
        ['Sand it and paint it.', 'Two orders.'],
        ['Sand it, and it should be painted.', 'By whom?'],
      ],
    },
    // order: telling someone what to do. doer: people doing things | before | right ~ three shifts
    low: [
      'order|Rinse the rice, then|cover it with water.|you should cover it with water.|it is covered with water.|the cook covers it with water.',
      'order|Unplug the lamp before you open it, and|keep the tiny screws in a cup.|you should keep the tiny screws in a cup.|the tiny screws are kept in a cup.|we keep the tiny screws in a cup.',
      'order|Turn left at the bakery and|look for a blue door.|you will want to look for a blue door.|a blue door is looked for.|people look for a blue door.',
      'order|Write your name at the top, and|leave the back blank.|you should leave the back blank.|the back is left blank.|everyone leaves the back blank.',
      'order|Hold the kite up high and|let the wind take it.|you should let the wind take it.|the wind is allowed to take it.|we let the wind take it.',
      'doer|The crew raised the mast, and then|they hung the sails.|the sails were hung by them.|hang the sails.|the sails would be hung.',
      'doer|My sister picked the lock, and|I opened the lid.|the lid was opened by me.|open the lid.|the lid got opened by me.',
      'doer|The students measured the shadow, and later|they worked out the height of the tree.|the height of the tree was worked out by them.|work out the height of the tree.|the tree’s height would be worked out.',
      'doer|We found the leak at noon, and by one|we had fixed it.|it had been fixed by us.|fix it.|it would be fixed by us.',
      'doer|The chef tasted the sauce and|added a little lemon.|a little lemon was added.|add a little lemon.|a little lemon got added by the chef.',
    ],
    high: [
      'order|Before the paste dries, press the paper flat and|smooth out the bubbles with a spoon.|you should smooth out the bubbles with a spoon.|the bubbles are smoothed out with a spoon.|one smooths out the bubbles with a spoon.',
      'order|If the alarm sounds, leave your bag, walk to the stairs, and|meet at the flagpole.|you should meet at the flagpole.|the flagpole is where people are met.|everyone would meet at the flagpole.',
      'order|Choose one photograph, describe it in a sentence, and|say what is missing from it.|you should say what is missing from it.|what is missing from it is said.|the writer says what is missing from it.',
      'order|To test the ice, drill a hole near the shore and|measure how thick it is.|you should measure how thick it is.|its thickness is measured.|we measure how thick it is.',
      'order|Read the whole recipe first, and|set out everything you’ll need.|you should set out everything you’ll need.|everything you’ll need is set out.|a cook sets out everything you’ll need.',
      'doer|The detectives searched the attic, and in an old trunk|they found the missing page.|the missing page was found by them.|find the missing page.|the missing page got found.',
      'doer|After the flood, neighbors cleared the road, and|a farmer lent them a tractor.|a tractor was lent to them by a farmer.|lend them a tractor.|a tractor would be lent to them.',
      'doer|The two composers argued over every note, but in the end|they wrote the song together.|the song was written by them together.|write the song together.|the song got written by them together.',
      'doer|Beavers cut the trees, drag them to the stream, and|build a dam in a few weeks.|a dam is built by them in a few weeks.|a dam gets built in a few weeks.|a dam would be built in a few weeks.',
      'doer|The goats broke the fence, crossed two fields, and|ate the mayor’s roses.|the mayor’s roses were eaten.|eat the mayor’s roses.|the mayor’s roses got eaten by them.',
    ],
    make: ([kind, before, key, ...rest]) => ({
      text: gap(`${before} `, ''), ask: 'Which ending keeps the pattern of the sentence?', key,
      why: kind === 'order' ? 'The sentence starts with an order, and this is one more.' : 'People and things are doing something in the first part, and they go on doing it here.',
      wrong: rest.map((x) => w(x, kind === 'order' ? 'mood-shift' : ORDER.test(x) ? 'mood-shift' : 'voice-shift', kind === 'doer' && ORDER.test(x) ? 'The sentence is telling what happened, and this suddenly gives an order.' : undefined)),
    }),
  },
  {
    id: 'en.g.g17',
    lesson: {
      idea: 'A long interruption can make you forget that the subject is still waiting for its verb. Lift out everything between them and read what’s left: “The bell rings.” If nothing’s left to say what the subject does, the sentence isn’t finished.',
      pair: [
        ['The bell that the sailors found rings at noon.', 'The bell rings.'],
        ['The bell that the sailors found ringing at noon.', 'The bell … what?'],
      ],
    },
    // one or many | right / -ing / the other number | before | after
    low: [
      'one|hangs/hanging/hang|The map that the sailors drew on the back of two sails | in the museum.',
      'one|sings/singing/sing|The woman who sells umbrellas outside the opera doors | better than the stars.',
      'many|sleep/sleeping/sleeps|The bats that live under the old stone bridge | until sunset.',
      'one|opens/opening/open|The box with the brass corners and the broken hinges | from the bottom.',
      'many|know/knowing/knows|The children of the last lighthouse keeper | every rock by name.',
      'one|runs/running/run|The train that carries fresh flowers to the city markets | only at night.',
      'many|smell/smelling/smells|Two of the oldest books in the attic, tied up with string, | like oranges.',
      'one|squeaks/squeaking/squeak|The third stair from the top, the one with the blue spots, | on rainy days.',
      'many|weigh/weighing/weighs|The bells in the tower beside the fire station | more than a bus.',
      'one|keeps/keeping/keep|The baker whose shop flooded during the spring storms | a rowboat by the oven.',
    ],
    high: [
      'one|proves/proving/prove|The footprint that the farmers found under six feet of clay | that someone lived here long before the wall.',
      'many|remain/remaining/remains|The ruts that wagons carved into the rock on their way to Oregon | visible after more than 150 years.',
      'one|explains/explaining/explain|The chapter about the two spies, which most readers skip, | who sent the second letter.',
      'many|depend/depending/depends|Birds that spend the winter on the islands off the southern coast | on a single kind of berry.',
      'one|holds/holding/hold|The smallest of the seven caves that the climbers explored | the clearest water in the valley.',
      'one|begins/beginning/begin|The speech the inventor gave to a room of angry bankers | with a joke about a duck.',
      'many|belong/belonging/belongs|The instruments that hang above the stage in the old jazz hall | to players who never came back for them.',
      'one|shows/showing/show|A clay tablet that a merchant pressed with wedge-shaped marks | a complaint about bad copper.',
      'many|travel/traveling/travels|Eels that hatch in the warm, weedy waters of the Sargasso Sea | thousands of miles to rivers they have never seen.',
      'one|tells/telling/tell|The label on the jars that the captain’s family kept for a century | you nothing at all.',
    ],
    make: ([n, forms, before, after]) => {
      const [key, ing, other] = forms.split('/')
      return {
        text: gap(before, after), ask: 'Which choice makes a complete sentence?', key, why: `Take out the interruption, and “${key}” is what the subject does.`,
        wrong: [w(ing, 'verb-left-out'), w(other, n === 'one' ? 'verb-plural' : 'verb-singular', n === 'one' ? 'The subject is one thing, far back at the start, so the verb has to be singular.' : 'The subject is more than one, far back at the start, so the verb has to be plural.'), w(`and ${key}`, 'joiner-left-over', '“And” needs another main verb before it, and there isn’t one yet.')],
      }
    },
  },
  {
    id: 'en.g.g18',
    lesson: {
      idea: 'Words like “baked” and “shouting” can do two jobs. They can be the main verb, or they can only describe: “the bread baked on Friday”. A simple sentence has room for one main verb. So find it first. If there already is one, the other has to describe.',
      pair: [
        ['The child shouting at us is mine.', '“Is” is the main verb.'],
        ['The child is shouting at us.', 'Now “is shouting” is.'],
      ],
    },
    // done: it was done to it. doing: it does it. main: the main verb is still missing | four forms | before | after
    low: [
      'done|mailed/was mailed/mailing/it was mailed|The letter | in 1912 reached its owner last week.',
      'done|painted/was painted/painting/they painted it|The fence | on Monday is already covered in chalk.',
      'done|built/was built/building/it was built|A boat | entirely of paper crossed the lake.',
      'doing|barking/is barking/barked/it barks|The dog | at the statue belongs to the mayor.',
      'doing|sitting/is sitting/sat/it sits|The owl | on the scoreboard has watched every game.',
      'doing|waving/are waving/waved/they wave|Those people | from the balcony think we’re famous.',
      'main|reached/reaching/and reached/which reached|The kite made from old maps | the clouds by noon.',
      'main|fell/falling/and fell/which fell|The cake decorated with real flowers | off the table.',
      'main|has won/winning/and won/who won|The skater wearing two different shoes | the race again.',
      'main|had sunk/sinking/and sank/which sank|By morning the ship carrying the king’s marble | in calm water.',
    ],
    high: [
      'done|woven/was woven/weaving/it was woven|The carpet | by three generations of one family has a mistake in every corner.',
      'done|known/are known/knowing/they are known|Stars | to sailors as guides have names in dozens of languages.',
      'done|buried/were buried/burying/they were buried|Butter | in Irish bogs centuries ago still turns up when people cut peat.',
      'done|chosen/was chosen/choosing/it was chosen|The name | most often by the class was one that nobody could spell.',
      'doing|growing/are growing/grew/they grow|The mushrooms | in a ring behind the library may all be parts of one living thing.',
      'doing|living/are living/lived/they live|Fish | in caves without light often have no eyes at all.',
      'main|turned/turning/and turned/who turned|The clockmaker known for never finishing anything | out to have a barn full of clocks.',
      'main|showed/showing/and showed/which showed|A photograph taken from a balloon in 1860 | the people of Boston their own rooftops.',
      'main|spread/spreading/and spread/which spread|The song written on a napkin during a snowstorm | around the world.',
      'main|led/leading/and led/which led|The footprints crossing the fresh cement | straight to the cat.',
    ],
    make: ([kind, forms, before, after]) => {
      const f: Record<string, Fault[]> = { done: ['two-mains', 'describe-active', 'double-subject'], doing: ['two-mains', 'two-mains', 'double-subject'], main: ['verb-left-out', 'joiner-left-over', 'joiner-left-over'] }
      const q = form(before, forms, after, f[kind], { done: 'The main verb comes later, so this only describes, and it was done to the subject.', doing: 'The main verb comes later, so this only describes what the subject is doing.', main: 'Everything before it only describes, so the sentence still needs a main verb.' }[kind]!)
      return kind === 'main' ? { ...q, wrong: q.wrong.map((x) => (x.text.startsWith('and ') ? w(x.text, 'joiner-left-over', '“And” needs another main verb before it, and there isn’t one.') : x)) } : q
    },
  },
  {
    id: 'en.g.g19',
    lesson: {
      idea: 'Some verbs lead to “doing” and others to “to do”. You quit doing it, but you agree to do it. There’s a loose pattern: verbs that look ahead, like “want” and “expect”, tend to take “to”. The rest you learn one at a time, mostly by ear.',
      pair: [
        ['We quit painting.', 'It’s behind you.'],
        ['We agreed to paint.', 'It’s ahead of you.'],
      ],
    },
    // ing or to | plain, -ing | before | after
    low: [
      'ing|open/opening|Everyone avoided | the last box.',
      'ing|sing/singing|The neighbors finally finished | at midnight.',
      'ing|sleep/sleeping|Most cats enjoy | on warm laptops.',
      'ing|look/looking|Keep | until you find the other glove.',
      'ing|wait/waiting|Would you mind | by the fountain?',
      'to|leave/leaving|The geese decided | a week early.',
      'to|build/building|Our town plans | a bridge just for turtles.',
      'to|be/being|The parrot pretended | asleep.',
      'to|see/seeing|We hope | the comet before sunrise.',
      'to|move/moving|The mule refused | another inch.',
    ],
    high: [
      'ing|sell/selling|The inventor considered | the patent, and then burned it.',
      'ing|take/taking|Everyone denied | the last pickle, though somebody’s hands were green.',
      'ing|lose/losing|The archivist can’t risk | the only copy.',
      'ing|practice/practicing|The drummer suggested | in the parking garage.',
      'ing|fly/flying|Because of the fog, the crew postponed | the new balloon.',
      'to|share/sharing|After a long silence, the two rivals vowed | the ladder.',
      'to|keep/keeping|The new owners promised | the piano in the window.',
      'to|answer/answering|The guide hesitated | until the last of us had caught up.',
      'to|land/landing|Somehow the pilot managed | on the frozen river.',
      'to|repeat/repeating|The witness offered | the whole story, this time with the llama.',
    ],
    make: ([kind, forms, before, after]) => {
      const [plain, ing] = forms.split('/'), verb = /(\S+) $/.exec(gap(before, '').replace('____', ''))![1]
      const to = kind === 'to'
      return {
        text: gap(before, after), ask: 'Which form does the verb before the gap take?', key: to ? `to ${plain}` : ing, why: `After “${verb.toLowerCase()}”, English uses ${to ? '“to” and the plain verb' : 'the -ing form'}.`,
        wrong: [w(to ? ing : `to ${plain}`, 'verb-pattern', `“${cap1(verb)}” leads to ${to ? '“to do” something, not to “doing” it' : '“doing” something, not to “to do” it'}.`), w(plain, 'verb-pattern', 'Two plain verbs can’t sit side by side like that.'), w(`to ${ing}`, 'verb-pattern', 'The verb after “to” stays plain here, with no -ing.')],
      }
    },
  },
  {
    id: 'en.g.g21',
    lesson: {
      idea: 'When you report words from long ago, everything steps back. “I will” becomes “they would”, “now” becomes “then”, “tomorrow” becomes “the next day”. You’re the one talking, so the words have to make sense from where and when you stand.',
      pair: [
        ['“We’re lost,” they said.', 'Their words.'],
        ['They said that they were lost.', 'Yours.'],
      ],
    },
    // who, long ago | what they said | the report: right ~ person ~ time or tense ~ word order
    low: [
      'In 1962 the twins said|We will be back tomorrow.|they would be back the next day|we would be back the next day|they will be back tomorrow|would they be back the next day',
      'Years ago the bakers told us|We need more flour now.|they needed more flour then|we needed more flour then|they need more flour now|needed they more flour then',
      'Last winter the skaters said|We are safe on the ice here.|they were safe on the ice there|we were safe on the ice there|they are safe on the ice here|were they safe on the ice there',
      'Long ago my aunts promised|We can sing at your wedding.|they could sing at my wedding|we could sing at my wedding|they can sing at your wedding|could they sing at my wedding',
      'In 1911 the climbers wrote|We have run out of soup.|they had run out of soup|we had run out of soup|they have run out of soup|had they run out of soup',
      'A century ago the owners said|We are selling the farm tomorrow.|they were selling the farm the next day|we were selling the farm the next day|they are selling the farm tomorrow|were they selling the farm the next day',
      'That night the sailors shouted|We see land.|they saw land|we saw land|they see land|saw they land',
      'On their first night the owls’ keepers said|We don’t have a key yet.|they didn’t have a key yet|we didn’t have a key yet|they don’t have a key yet|didn’t they have a key yet',
      'On opening night the actors said|We have never been so nervous.|they had never been so nervous|we had never been so nervous|they have never been so nervous|had they never been so nervous',
      'In third grade the triplets said|We will trade places today.|they would trade places that day|we would trade places that day|they will trade places today|would they trade places that day',
    ],
    high: [
      'In 1845 the explorers wrote home|We expect to be here until spring.|they expected to be there until spring|we expected to be there until spring|they expect to be here until spring|did they expect to be there until spring',
      'Halfway through the first act, two critics whispered|We cannot hear the singer.|they could not hear the singer|we could not hear the singer|they cannot hear the singer|could they not hear the singer',
      'Before the match in 1970, the players admitted|We slept badly last night.|they had slept badly the night before|we had slept badly the night before|they slept badly last night|had they slept badly the night before',
      'The architects announced in 1950|Our tower will be finished next year.|their tower would be finished the next year|our tower would be finished the next year|their tower will be finished next year|would their tower be finished the next year',
      'In a recording from 1930 the farmers said|We were the last ones here.|they were the last ones there|we were the last ones there|they are the last ones here|were they the last ones there',
      'During the storm of 1938, the keepers reported|We are keeping the lamp lit by hand.|they were keeping the lamp lit by hand|we were keeping the lamp lit by hand|they are keeping the lamp lit by hand|were they keeping the lamp lit by hand',
      'Late one night in 1958 the stargazers wrote|We have found something new.|they had found something new|we had found something new|they have found something new|had they found something new',
      'A week before the flood, the owners insisted|Nobody has complained to us yet.|nobody had complained to them yet|nobody had complained to us yet|nobody has complained to them yet|had anybody complained to them yet',
      'In a letter from 1799, the sisters asked their brother for ink and said|Ours froze yesterday.|theirs had frozen the day before|ours had frozen the day before|theirs froze yesterday|had theirs frozen the day before',
      'When the judges chose the pie in 1988, they explained|We have tasted all nine.|they had tasted all nine|we had tasted all nine|they have tasted all nine|had they tasted all nine',
    ],
    make: ([who, said, key, person, time, order]) => ({
      text: `${who}, “${said}” They said that ____.`, ask: 'Which report fits?', key, why: said.startsWith('We were ') ? 'It’s told from where you stand: “they” and “there”. “Were” can stay, since it’s already past.' : 'It’s told from where you stand: the people and the verb have shifted, and so has any word for when or where.',
      wrong: [w(person, 'report-person'), w(time, /\b(tomorrow|today|yesterday|now|here|next year|last night)\b/.test(time) ? 'report-time' : 'report-tense'), w(order, 'asked-order', 'That’s the word order of a question, and this reports a statement.')],
    }),
  },
]

/** An order that turns up where people were doing things. */
const ORDER = /^(hang|open|work|fix|add|find|lend|write|eat) /
const cap1 = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()
