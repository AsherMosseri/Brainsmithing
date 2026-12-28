// Strand B: where one sentence ends and the next begins.

import { at, cap, gap, MARKS, w, type EnglishSkill } from './kit.ts'

const FULL = 'Each side is a complete sentence, so'

export const B: readonly EnglishSkill[] = [
  {
    id: 'en.g.b02',
    lesson: {
      idea: 'Words like “because”, “when” and “although” make a clause lean on something. Give it a main sentence to lean on, before it or after it, and the reader gets a whole thought. Put a period between them and one half is left hanging.',
      pair: [
        ['When the bell rang, the hall filled.', 'The opener leans on the main sentence.'],
        ['When the bell rang. The hall filled.', 'The first part is left waiting.'],
      ],
    },
    // a: main sentence, then the leaning clause. b: the leaning clause first.
    low: [
      'a|Bread |rises|because| yeast gives off gas.',
      'a|The boat stayed in the |harbor|until| the wind died down.',
      'a|The alarm |rings|whenever| someone opens the back door.',
      'a|The goalie practiced |dives|until| the lights went out.',
      'a|The famous tower in Pisa |leans|because| the soil under it is soft.',
      'a|You can hear the |ocean|if| you open the attic window.',
      'b|Once the lava |cools|it| hardens into black rock.',
      'b|If the battery runs |low|the| drone flies itself home.',
      'b|When the tide goes |out|crabs| hide under the rocks.',
      'b|After the glue |dries|the| clamps can come off.',
      'b|Unless the rain |stops|the| game will move indoors.',
      'b|As the balloon |climbed|the| houses shrank to dots.',
    ],
    high: [
      'a|Leaves change |color|when| the green pigment inside them breaks down.',
      'a|The crew checked every |bolt|before| the crane lifted the last beam into place.',
      'a|A flute sounds |higher|when| the player shortens the column of air inside it.',
      'a|The play had |begun|before| the last three people found their seats.',
      'a|The conductor would not start the second |piece|until| every phone in the hall was silent.',
      'b|Because sound travels so well in |water|whales| can call to one another across great distances.',
      'b|Although the bridge looked a hundred years |old|engineers| found no cracks in it.',
      'b|Since the elevator was out of |order|we| carried the amplifier up six flights of stairs.',
      'b|Before the paint on the mural had |dried|a| moth landed in the middle of the sky.',
      'b|While the chess club set up its |boards|the| debate team stacked chairs along the wall.',
      'b|Although the settlers brought cattle, sheep, and |goats|only| the goats survived the dry years.',
      'b|If the archaeologists are right about the |well|the| village is older than the road beside it.',
    ],
    make: ([kind, pre, last, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'a' ? {
        key: `${last} ${next}`, why: `“${cap(next)}” starts a clause that leans on the main sentence, so the two stay together.`,
        wrong: [w(`${last}. ${cap(next)}`, 'cut-after'), w(`${last}; ${next}`, 'half-semi'), w(`${last} ${next},`, 'extra-comma')],
      } : {
        key: `${last}, ${next}`, why: 'The opener leans on the main sentence, and a comma marks where the main sentence begins.',
        wrong: [w(`${last}. ${cap(next)}`, 'cut-before'), w(`${last}; ${next}`, 'half-semi'), w(`${last}, and ${next}`, 'extra-joiner')],
      }),
    }),
  },
  {
    id: 'en.g.b03',
    lesson: {
      idea: 'An -ing phrase or a “to” phrase can add motion or purpose to a sentence. It has no subject and verb of its own, so it can’t be a sentence. Attach it to the one it belongs to. An opener takes a comma after it, and a trailing -ing phrase takes one before.',
      pair: [
        ['The dog raced off, dragging its leash.', 'One picture, all in one sentence.'],
        ['The dog raced off. Dragging its leash.', 'The second part has no subject.'],
      ],
    },
    // a: main sentence, then an -ing phrase. b: the phrase first.
    low: [
      'a|The rover crossed the |crater|sending| photos back every hour.',
      'a|The crowd stood |up|cheering| for the last runner.',
      'a|The squirrel ran along the |fence|carrying| a slice of pizza.',
      'a|Steam rose from the |pot|fogging| the kitchen window.',
      'a|The kite |spun|tangling| its own string.',
      'b|To reach the |nest|the| climbers used two ropes.',
      'b|To save |water|the| gardeners chose cactus and sage.',
      'b|Hearing the |thunder|the| lifeguard cleared the pool.',
      'b|To keep the bread |soft|the| baker wraps it in cloth.',
      'b|Leaning over the |rail|the| sailor spotted a whale.',
    ],
    high: [
      'a|The glacier slid down the |valley|grinding| the rock beneath it into fine gray flour.',
      'a|The apprentice sanded the table for two |days|working| from the roughest paper to the smoothest.',
      'a|Volunteers walked the beach at |dawn|counting| the tracks that sea turtles had left overnight.',
      'a|The clock in the square stopped at |noon|confusing| visitors for the rest of the week.',
      'a|The spacecraft passed |Pluto|revealing| mountains made of water ice.',
      'b|To map the floor of the |ocean|scientists| bounce sound off it and time the echo.',
      'b|Knowing that the museum closed at |five|the| group skipped lunch and went straight to the fossils.',
      'b|To test whether the bridge could hold a |truck|the| engineers parked six of them on it.',
      'b|Printed on a single sheet of |paper|the| first issue sold out by noon.',
      'b|Built without a single |nail|the| old barn has stood for two hundred years.',
      'b|To compare the two violins by sound |alone|the| judges sat behind a curtain.',
    ],
    make: ([kind, pre, last, next, post]) => ({
      text: gap(pre, post), ask: MARKS, key: `${last}, ${next}`,
      why: kind === 'a' ? 'What follows has no subject and main verb of its own, so a comma attaches it to the sentence before.' : 'The opener has no subject of its own, so a comma attaches it to the sentence it belongs to.',
      wrong: kind === 'a' ? [w(`${last}. ${cap(next)}`, 'cut-after'), w(`${last}; ${next}`, 'half-semi'), w(`${last}, and ${next}`, 'and-phrase')]
        : [w(`${last}. ${cap(next)}`, 'cut-before'), w(`${last}; ${next}`, 'half-semi'), w(`${last}, and ${next}`, 'extra-joiner', 'The opener is only a phrase, so “and” has no sentence before it to join.')],
    }),
  },
  {
    id: 'en.g.b05',
    lesson: {
      idea: 'Each complete sentence needs a stop, or a link to the next one. With neither, readers hit the second thought before they know the first is over. A period makes two steady steps. A comma with “and”, “but” or “so” makes one longer step and says how the two connect.',
      pair: [
        ['It rained, so we moved the show inside.', 'Linked, with the reason clear.'],
        ['It rained we moved the show inside.', 'The two run together.'],
      ],
    },
    all: [
      'The Panama Canal opened in |1914|it| cut weeks off many voyages.|and',
      'An octopus has three |hearts|two| of them pump blood through the gills.|and',
      'The first model airplane crashed on |takeoff|the| second one flew across the gym.|but',
      'Bamboo grows very |quickly|some| kinds can add two feet in a day.|and',
      'Snow had covered the |trail|the| hikers followed the painted posts.|so',
      'The bakery opens at |six|the| bread is usually gone by nine.|and',
      'Venus is farther from the Sun than |Mercury|its| surface is hotter.|but',
      'The printer jammed |twice|we| copied the last map by hand.|so',
      'Sea otters have very thick |fur|it| traps a layer of air against their skin.|and',
      'The bridge sways a |little|it| was built to move in strong wind.|but',
      'Our bus came |early|we| heard the whole concert.|so',
      'The Great Wall of China is very |long|it| can’t be seen from the Moon.|but',
      'The robot’s left wheel kept |slipping|the| team added a strip of rubber.|so',
      'Hummingbirds can hover in |place|they| can even fly backward.|and',
      'The glue dries in a |minute|it| takes a full day to harden.|but',
      'The museum was almost |empty|we| had the dinosaur hall to ourselves.|so',
      'The dough looked flat at |bedtime|it| rose overnight in the warm kitchen.|but',
      'A cheetah can outrun any other land |animal|it| tires after a short sprint.|but',
      'The old clock runs |slow|the| librarian resets it every Monday.|so',
      'Lightning heats the air around |it|the| air expands so fast that it booms.|and',
      'The tide comes in |fast|the| path to the island soon disappears.|and',
      'The stage was |dark|a| single lamp glowed near the piano.|but',
    ],
    make: ([pre, last, next, post, link], tier) => {
      const adv = { and: 'also', but: 'however', so: 'therefore' }[link]!
      return {
        text: gap(pre, post), ask: MARKS,
        ...at(tier,
          { key: `${last}. ${cap(next)}`, why: `${FULL} a period can stand between them.` },
          { key: `${last}, ${link} ${next}`, why: `${FULL} a comma and “${link}” can join them.` },
          { key: `${last}; ${next}`, why: `${FULL} a semicolon can join them.` }),
        wrong: [w(`${last} ${next}`, 'fused'), w(`${last}, ${next}`, 'splice'), tier === 3 ? w(`${last}, ${adv}, ${next}`, 'adverb-splice', `“${cap(adv)}” can’t join two sentences with commas alone.`) : w(`${last} ${link}, ${next}`, 'late-comma')],
      }
    },
  },
  {
    id: 'en.g.b06',
    lesson: {
      idea: 'A comma is a light pause. Between two complete sentences it’s too light: readers expect the first thought to go on. Pick something stronger. A period separates, a comma with “but” or “so” connects, and “which” folds the second thought into the first.',
      pair: [
        ['The hall has a dome, which echoes.', 'The second thought is part of the first.'],
        ['The hall has a dome, it echoes.', 'A comma can’t hold two sentences.'],
      ],
    },
    low: [
      's|The fog lifted around |noon|the| ferry finally left the dock.|so',
      's|Sharks lose teeth all their |lives|new| ones keep moving in to replace them.|but',
      's|Most recipes call for |basil|we| used mint from the garden.|but',
      's|Mount Everest grows slightly every |year|wind| and ice keep wearing it down.|but',
      's|The first telephone book listed only fifty |customers|it| fit on a single sheet.|so',
      's|The violin’s top string |snapped|the| soloist borrowed another instrument.|so',
      's|Penguins cannot |fly|they| are superb swimmers.|but',
      's|The kite dipped toward the |trees|a| gust lifted it again.|but',
      's|The paint looked gray in the |can|it| dried to a deep blue.|but',
      's|The trail map was out of |date|we| asked a ranger for directions.|so',
      's|The comet will pass Earth |tonight|clouds| may hide it.|but',
    ],
    high: [
      's|The team tested the robot’s new arm forty |times|it| failed only once.|and',
      's|Coral looks like a |plant|it| is really a colony of tiny animals.|but',
      's|The potter’s clay was still |wet|there| was time to fix the crack.|so',
      's|Mars has the tallest volcano in the solar |system|it| has one of the longest canyons too.|and',
      's|At halftime the scoreboard went |dark|the| referees kept time by hand.|so',
      'w|The hall has a domed |ceiling|it| carries a whisper from wall to wall.',
      'w|Each Voyager spacecraft carries a gold-plated |record|it| holds greetings in 55 languages.',
      'w|Sea stars have hundreds of tube |feet|they| let the animals walk and cling to rocks.',
      'w|One inventor kept a daily |notebook|it| later settled an argument over the patent.',
      'w|The potter mixes in wood |ash|it| turns the glaze green.',
      'w|Ants leave a scent |trail|it| guides the rest of the colony to food.',
      'w|Our cabin is heated by two |stoves|they| burn fallen branches.',
      'w|The orchestra rented a |harp|it| barely fit through the stage door.',
      'w|Bats make high-pitched |calls|they| bounce back from insects as echoes.',
      'w|The old mill still has its |wheel|it| turns whenever the creek is high.',
      'w|The kit comes with six |magnets|they| hold the panels in place.',
      'w|Our city saved the clock |tower|it| now houses a weather station.',
    ],
    make: ([kind, pre, last, next, post, link], tier) => {
      if (kind === 'w') {
        const many = next === 'they'
        return {
          text: gap(pre, post), ask: 'Which choice joins the two thoughts correctly?', key: `${last}, which`, why: '“Which” ties the second thought to the noun before it, so there’s only one sentence and a comma is enough.',
          wrong: [w(`${last}, ${next}`, 'splice'), w(`${last}, ${many ? 'these' : 'this'}`, 'splice'), w(`${last} ${next}`, 'fused')],
        }
      }
      return {
        text: gap(pre, post), ask: MARKS,
        ...(tier === 1 ? { key: `${last}. ${cap(next)}`, why: `${FULL} a period can stand between them.` } : { key: `${last}, ${link} ${next}`, why: `${FULL} the comma needs “${link}” to help it join them.` }),
        wrong: [w(`${last}, ${next}`, 'splice'), w(`${last} ${next}`, 'fused'), w(`${last} ${link}, ${next}`, 'late-comma')],
      }
    },
  },
  {
    id: 'en.g.b08',
    lesson: {
      idea: 'A semicolon says that two complete thoughts are equal partners and belong side by side. It’s closer than a period and needs no joining word. If one side can’t stand alone, the partnership is off, and a comma does the job.',
      pair: [
        ['One pier is for ferries; the other is for fishing.', 'Two equal partners.'],
        ['One pier is for ferries, although fishing is allowed.', 'The second part leans on the first.'],
      ],
    },
    low: [
      's|The north path is |steep|the| south path is longer but flat.',
      's|The cello carries the |melody|the| drums keep the pulse.',
      's|Wood swells in damp |air|metal| expands in heat.',
      's|The first draft took an |hour|the| revisions took a week.',
      's|Copper carries electricity |well|rubber| blocks it.',
      's|The stage lights were |ready|the| microphones were not.',
      's|Ripe cranberries |bounce|soft| ones do not.',
      's|My cousin photographs |storms|my| aunt photographs mushrooms.',
      's|Our kitchen smelled of |cinnamon|the| hallway smelled of paint.',
      's|A guitar has six |strings|a| violin has four.',
      's|The harvest was |early|the| frost came late.',
    ],
    high: [
      's|Our valley gets snow in |October|the| coast rarely sees any at all.',
      's|Jupiter spins once in about ten |hours|Venus| takes longer to turn than to circle the Sun.',
      's|The locksmith opened the safe in |minutes|the| owner had been trying for days.',
      's|The old program took an hour to sort the |list|the| new one finishes in seconds.',
      's|The trail was quiet on |Monday|by| Saturday it was lined with tents.',
      'd|The bakery sold out by |eight|although| the ovens had been running all night.',
      'd|The rover kept |working|even though| its mission was planned for ninety days.',
      'd|Barn owls hunt mostly by |sound|whereas| hawks rely on their eyes.',
      'd|The glass |cracked|even though| it had been packed in straw.',
      'd|One team built a crane from |cardboard|whereas| the other used only drinking straws.',
      'd|Every train ran on |time|although| wet leaves covered the tracks.',
      'd|The north wall stays |damp|whereas| the south wall dries by noon.',
      'd|The violin is three hundred years |old|although| its strings are new.',
      'd|The map shows a |bridge|although| the river washed it away years ago.',
      'd|The play got long |applause|even though| the curtain stuck halfway down.',
    ],
    make: ([kind, pre, last, next, post], tier) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 's' ? {
        key: `${last}; ${next}`, why: `${FULL} a semicolon can set them side by side.`,
        wrong: [w(`${last}, ${next}`, 'splice'), w(`${last} ${next}`, 'fused'), tier === 1 ? w(`${last} and, ${next}`, 'late-comma') : w(`${last}; while ${next}`, 'half-semi', '“While” makes the second part lean on the first, so it can’t follow a semicolon.')],
      } : {
        key: `${last}, ${next}`, why: `“${cap(next)}” makes the second part lean on the first, so a comma is enough and a semicolon is too much.`,
        wrong: [w(`${last}; ${next}`, 'half-semi'), w(`${last}. ${cap(next)}`, 'cut-after'), w(`${last}, ${next},`, 'extra-comma')],
      }),
    }),
  },
  {
    id: 'en.g.b09',
    lesson: {
      idea: '“However”, “therefore” and “instead” point back to the last thought, but they don’t join sentences. Between two complete sentences, put a semicolon before and a comma after. Dropped into the middle of one sentence, the same word only interrupts, and two commas fence it off.',
      pair: [
        ['Maps fade; however, stone lasts.', 'It stands between two sentences.'],
        ['Stone, however, lasts.', 'It interrupts one.'],
      ],
    },
    // t: between two sentences. m: in the middle of one.
    low: [
      't|The ship was built for |speed|however|it| sank on its first day at sea.',
      't|The well had run |dry|therefore|the| town built a tank on the hill.',
      't|The museum has no |roof|instead|a| canvas sail covers the hall.',
      't|The path was |flooded|therefore|the| race took the long way around.',
      't|Most lizards lay |eggs|however|some| give birth to live young.',
      't|The team didn’t buy a |motor|instead|they| took one from an old printer.',
      'm|Most frogs lay their eggs in water. The greenhouse |frog|however|lays| its eggs on land.',
      'm|Many birds fly south for the winter. The snowy |owl|however|often| stays far to the north.',
      'm|The first two bridges fell down. The third |bridge|however|still| stands.',
      'm|Most wood floats. |Ebony|however|is| so dense that it sinks.',
    ],
    high: [
      't|The paper was thin enough to see |through|nevertheless|the| letter survived for three centuries.',
      't|Water boils at a lower temperature in the |mountains|therefore|pasta| takes longer to cook there.',
      't|The two species look |alike|however|only| one of them can sting.',
      't|The architect refused to cut down the old |oak|instead|the| house was built around it.',
      't|The river carries very little |salt|however|the| sea it feeds is saltier than the ocean.',
      't|Each crew loads the truck in the same |order|consequently|anyone| can find a tool in the dark.',
      'm|Many maps of the 1600s showed California as an island. Later |explorers|however|proved| that it was joined to the mainland.',
      'm|The clock tower was meant to be the tallest building in town. The grain |elevator|however|passed| it within a year.',
      'm|The rules allow a robot to push a crate. Tipping a crate |over|however|is| not allowed.',
      'm|Diamonds are famous for being hard. A sharp |blow|however|can| split one in two.',
      'm|Most paper is made from wood. The paper in this |book|however|was| made from cotton rags.',
    ],
    make: ([kind, pre, last, adv, next, post]) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 't' ? {
        key: `${last}; ${adv}, ${next}`, why: `Each side is a complete sentence, so a semicolon joins them, and “${adv}” takes a comma after it.`,
        wrong: [w(`${last}, ${adv}, ${next}`, 'adverb-splice', `“${cap(adv)}” can’t join two sentences with commas alone.`), w(`${last}, ${adv} ${next}`, 'splice'), w(`${last} ${adv} ${next}`, 'fused')],
      } : {
        key: `${last}, ${adv}, ${next}`, why: `“${cap(adv)}” interrupts one sentence here, so it takes a comma on each side.`,
        wrong: [w(`${last}; ${adv}, ${next}`, 'adverb-cut', `The words before the semicolon aren’t a complete sentence. “${cap(adv)}” only interrupts here.`), w(`${last}. ${cap(adv)}, ${next}`, 'adverb-cut', `The words before the period aren’t a complete sentence. “${cap(adv)}” only interrupts here.`), w(`${last}, ${adv} ${next}`, 'one-comma')],
      }),
    }),
  },
  {
    id: 'en.g.b10',
    lesson: {
      idea: 'A colon is a promise: what comes next explains what you just said. The part before it has to be a complete sentence. Use it when the second sentence answers the “how”, “why” or “what” that the first one raises.',
      pair: [
        ['The cake had one flaw: it was salty.', 'The second part names the flaw.'],
        ['The cake had one flaw, it was salty.', 'A comma is too weak for two sentences.'],
      ],
    },
    // c: the second explains the first. l: another kind of link, with its joining word.
    all: [
      'c|The old bridge had one |problem|it| was too narrow for buses.',
      'c|The reason for the noise was |simple|a| squirrel had moved into the attic.',
      'c|Every potter here follows one |rule|the| kiln stays shut until it cools.',
      'c|The detective noticed something |odd|the| clock was running backward.',
      'c|My grandmother’s recipe has a |secret|the| onions cook for a full hour.',
      'c|Our library solved the noise problem in an unusual |way|it| hung old quilts on the walls.',
      'c|The storm did one good |thing|it| filled the empty reservoir.',
      'c|The test proved the |point|a| paper tube can hold up a stack of books.',
      'c|Our players had a |plan|they| would let the other team tire first.',
      'c|We see only one side of the |Moon|it| turns exactly once on each trip around Earth.',
      'c|The librarian made an |offer|anyone| who found the missing atlas could keep a poster.',
      'c|The violin maker was sure of one |thing|the| wood had to dry for years.',
      'c|A desert is defined by one |fact|it| gets very little rain or snow.',
      'c|The lighthouse keeper had a long |night|the| lamp went out three times.',
      'c|The spider’s web has a clever |design|only| some of its threads are sticky.',
      'c|Our guide gave us a |warning|the| stairs are steeper than they look.',
      'c|The chef had bad |news|the| oven would not light.',
      'c|The clue was in plain |sight|every| painting in the hall showed the same dog.',
      'c|The new wheel has an |advantage|it| never goes flat.',
      'c|Everyone in the crew agreed on |this|nobody| would open the box until morning.',
      'c|The answer surprised |everyone|the| oldest tree in the park was the smallest one.',
      'c|Our coach made one |change|practice| now starts with a nap.',
      'l|The cake looked |perfect|it| tasted of salt.|but',
      'l|The road was |closed|we| walked the last mile.|so',
      'l|The drawer was |stuck|the| twins pulled it open together.|but',
      'l|Our ferry was |full|the| cyclists waited for the next one.|so',
      'l|The band’s new song is |strange|fans| ask for it every night.|but',
      'l|The gate has no |lock|the| goats come and go.|so',
      'l|Dinner smelled of |garlic|there| was none in it.|but',
      'l|Forty pages were out of |order|the| editor numbered them by hand.|so',
    ],
    make: ([kind, pre, last, next, post, link], tier) => ({
      text: gap(pre, post), ask: MARKS,
      ...(kind === 'c' ? {
        key: `${last}: ${next}`, why: 'The first part is a complete sentence, and the second explains it, which is what a colon promises.',
        wrong: [w(`${last}, ${next}`, 'splice'), w(`${last} ${next}`, 'fused'), at(tier, w(`${last} and, ${next}`, 'late-comma'), w(`${last}; because ${next}`, 'half-semi'), w(`${last}; that ${next}`, 'half-semi'))],
      } : {
        key: `${last}, ${link} ${next}`, why: `“${cap(link)}” already says how the two connect, so all it needs is a comma before it.`,
        wrong: [w(`${last}: ${link} ${next}`, 'colon-link'), w(`${last}, ${next}`, 'splice'), w(`${last} ${link}, ${next}`, 'late-comma')],
      }),
    }),
  },
  {
    id: 'en.g.b12',
    lesson: {
      idea: 'You can ask a question, or report that someone asked it. A report is a statement: it keeps normal word order and ends with a period. Choose the direct question to put readers in the moment, and the report to keep the story moving.',
      pair: [
        ['Where did the trail end?', 'The question itself.'],
        ['The hikers wondered where the trail ended.', 'A statement about a question.'],
      ],
    },
    // r, a report: the one asking | the question word | the subject | the verb | the rest. d, a direct question: the question word | the helper | the subject | the verb | the same as a statement
    all: [
      'r|The ranger wondered|why|the geyser|had|stopped',
      'r|The judge asked|what|the inventor|was|working on',
      'r|A visitor asked|when|the museum|was|built',
      'r|The crew wanted to know|where|the leak|was|coming from',
      'r|The class wondered|how|the bees|were|finding their way home',
      'r|The reporter asked|why|the bridge|was|closed',
      'r|The pilot asked|how long|the storm|would|last',
      'r|The archivist wondered|where|the old map|had|gone',
      'r|The coach asked|what|the other team|was|planning',
      'r|The twins wondered|how|the magician|had|opened the lock',
      'r|The curator wanted to know|what|the woman in the portrait|was|smiling at',
      'r|My neighbor asked|when|the next bus|would|come',
      'r|The chef wondered|why|the sauce|had|turned green',
      'r|The scientist asked|how|the seeds|were|crossing the river',
      'r|The mayor wanted to know|what|the new park|would|cost',
      'r|The conductor asked|where|the second flute|was|hiding',
      'r|The driver wondered|how far|the next town|was|from the river',
      'r|The builder asked|which way|the door|would|open',
      'r|Everyone wondered|why|the lights|were|flickering',
      'r|The guard asked|what|the visitors|were|looking for',
      'd|Where|did|the river|begin|began',
      'd|Why|did|the lights|go out|went out',
      'd|When|does|the museum|open|opens',
      'd|How|did|the ship|get inside the bottle|got inside the bottle',
      'd|What|did|the detective|suspect|suspected',
      'd|What|does|the red button|do|does',
      'd|How far|did|the balloon|travel|traveled',
      'd|Where|do|the turtles|spend the winter|spend the winter',
    ],
    make: ([kind, ...f]) => {
      const ask = 'Which version is written correctly?'
      if (kind === 'd') {
        const [wh, helper, subject, verb, told] = f
        return {
          text: '', ask, key: `${wh} ${helper} ${subject} ${verb}?`, why: 'It asks the question itself, so the helping verb comes before the subject and a question mark ends it.',
          wrong: [w(`${wh} ${helper} ${subject} ${verb}.`, 'ask-mark'), w(`${wh} ${subject} ${told}?`, 'ask-order'), w(`${wh} ${subject} ${helper} ${verb}?`, 'ask-order')],
        }
      }
      const [lead, wh, subject, verb, rest] = f
      const told = `${lead} ${wh} ${subject} ${verb} ${rest}`, asked = `${lead} ${wh} ${verb} ${subject} ${rest}`
      return {
        text: '', ask, key: `${told}.`, why: 'It reports a question instead of asking one, so it keeps normal word order and ends with a period.',
        wrong: [w(`${told}?`, 'asked-mark'), w(`${asked}.`, 'asked-order'), w(`${asked}?`, 'asked-order')],
      }
    },
  },
]
