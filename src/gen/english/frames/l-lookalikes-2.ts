// Strand L, the rest: words that get mistaken for one another.

import { BLANK, FITS, gap, w, type EnglishSkill, type Fault } from './kit.ts'

const SWAP: Record<string, string> = { imply: 'infer', implies: 'infers', implied: 'inferred', infer: 'imply', infers: 'implies', inferred: 'implied' }
const hints = (x: string) => /^impl/.test(x)

/** The forms of a verb in -sure: "ensures" from "ensure" and "assures". */
const like = (x: string, form: string) => x + form.replace(/^(en|as|in)sure/, '')
const SURE: Record<string, { why: string; wrong: readonly (readonly [string, Fault])[] }> = {
  A: { why: 'Somebody is being told something so that they won’t worry.', wrong: [['ensure', 'sure-tell'], ['insure', 'sure-money'], ['secure', 'sure-safe']] },
  I: { why: 'It’s about a policy that pays if something goes wrong.', wrong: [['ensure', 'sure-policy'], ['assure', 'sure-who'], ['reassure', 'sure-who']] },
}

export const L2: readonly EnglishSkill[] = [
  {
    id: 'en.g.l06',
    lesson: {
      idea: 'A hint has two ends. Whoever or whatever gives it implies. Whoever catches it infers. So a shrug, a knock, or a broken twig can imply, but it can’t infer, since it doesn’t think. If you can say “worked out”, you want “inferred”. If you can say “hinted”, you want “implied”.',
      pair: [
        ['The host’s yawn implied that it was late.', 'The yawn hints.'],
        ['The guests inferred that it was late.', 'The guests work it out.'],
      ],
    },
    // before | first | between | second | after
    low: [
      'The footprints |imply| that someone ran, and from their depth we |infer| that the runner had a heavy load.',
      'The note |implies| that the key is near, and the reader |infers| where to look.',
      'When the music stopped, the silence |implied| that the party was over, and every guest |inferred| it from that.',
      'You can |infer| a bird’s dinner from its beak, and a hooked beak |implies| meat.',
      'From the empty shelves, I |inferred| that the sale went well, and the owner’s grin |implied| the same.',
      'The title |implies| a happy ending, but careful readers |infer| trouble from page one.',
      'The long pause |implied| doubt, and from it the whole room |inferred| a no.',
      'Detectives |infer| a story from scraps, and the scraps |imply| more than one.',
      'Did the sign |imply| that dogs are welcome, or did you |infer| that from the water bowl?',
      'The old map |implies| a bridge here, and we |inferred| from the stones that it had washed away.',
    ],
    high: [
      'The captain’s log only |implies| that the crew got lost, and readers |infer| it by comparing the dates.',
      'Geologists |infer| an ancient lake from the flat clay, since clay like this |implies| still water.',
      'A rising pitch can |imply| a question, so listeners |infer| one even when there isn’t any.',
      'The letter was careful to |imply| nothing, yet the family |inferred| the worst from its silence.',
      'From the wobble of a star, astronomers |infer| a planet, because a wobble |implies| that something is pulling.',
      'The ad |implied| that the lamp was an antique, and two buyers |inferred| from the price that it wasn’t.',
      'What did the coach’s smile |imply|, and what did you |infer| from it?',
      'Nothing in the contract |implies| a deadline, though the builders |inferred| one from the calendar.',
      'Critics |infer| the painter’s mood from the colors, but a dark sky may |imply| only a dark sky.',
      'The speaker |implied| that the plan had failed, and from the budget, I |inferred| how badly.',
    ],
    make: ([before, a, mid, b, after]) => {
      const says = (right: string, which: string) => (hints(right) ? `The ${which} blank is for something that gives a hint, and “${SWAP[right]}” means “work out”.` : `The ${which} blank is for someone who works it out, and “${SWAP[right]}” means “hint”.`)
      return {
        text: `${before}${BLANK}${mid}${BLANK}${after}`, ask: 'Which pair fits the two blanks?', key: `${a} … ${b}`,
        why: hints(a) ? 'The first gives the hint, and the second works it out.' : 'The first works something out, and the second gives the hint.',
        wrong: [w(`${SWAP[a]} … ${b}`, 'mixup', says(a, 'first')), w(`${a} … ${SWAP[b]}`, 'mixup', says(b, 'second')), w(`${SWAP[a]} … ${SWAP[b]}`, 'mixup', 'Both words are in the wrong place.')],
      }
    },
  },
  {
    id: 'en.g.l07',
    lesson: {
      idea: '“Farther” has “far” in it, and it’s for distance you could measure. “Further” means “more” or “additional”: further delay, further thought. Good writers also use “further” for distance, so there the choice is yours. It doesn’t work the other way. Nobody has a farther thought.',
      pair: [
        ['The inn is a mile farther.', 'Distance. “Further” would do too.'],
        ['The inn needs further repairs.', 'More of them. Only “further” works.'],
      ],
    },
    // d: distance, two things. m: distance, the most. x: more.
    low: [
      'd|The lighthouse is |farther| away than it looks.',
      'd|Our second paper plane flew three feet |farther| than the first.',
      'd|How much |farther| is it to the next town?',
      'd|Each jump took the frog |farther| from the pond.',
      'x|The museum will be closed until |further| notice.',
      'x|The guide had nothing |further| to say about the locked room.',
      'x|Do you have any |further| questions about the map?',
      'x|The plan needs |further| work before Friday.',
      'm|Of the five planes, the yellow one flew the |farthest|.',
      'm|Neptune is the |farthest| planet from the Sun.',
    ],
    high: [
      'd|The river has moved half a mile |farther| west since the map was drawn.',
      'd|Sound travels |farther| over water on a cool night.',
      'd|The next star is so much |farther| than the Sun that its light takes four years to arrive.',
      'x|The long speech only |further| confused the crowd.',
      'x|The second letter raised |further| doubts about the date.',
      'x|A missing bolt delayed the repairs |further|, though the crew was ready.',
      'x|The company plans a |further| round of tests in May.',
      'x|The report gives |further| details on page nine.',
      'm|The |farthest| any of us had ever swum was across the pond.',
      'm|The seats |farthest| from the stage turned out to have the best sound.',
    ],
    make: ([kind, before, key, after]) => ({
      text: gap(before, after), ask: FITS, key,
      why: kind === 'x' ? 'It means “more” or “additional”, not a distance.' : kind === 'd' ? 'It compares two distances. “Further” would be accepted here too.' : 'It’s the greatest distance of them all.',
      wrong: kind === 'x' ? [w('farther', 'far-more'), w('furthest', 'far-most'), w('more further', 'far-double')]
        : kind === 'd' ? [w('farthest', 'far-most'), w('more farther', 'far-double'), w('farer', 'no-word')] : [w('farther', 'far-two'), w('most farthest', 'far-double'), w('farest', 'no-word')],
    }),
  },
  {
    id: 'en.g.l08',
    lesson: {
      idea: 'All three have “sure” inside. You ensure that something happens. You assure a person, so there’s someone right after the verb. You insure a boat or a ring, with a company that pays if it’s lost. Some writers also use “insure” or “assure” for “ensure”. Keeping all three apart is clearer.',
      pair: [
        ['Good brakes ensure a safe stop.', 'They make it certain.'],
        ['I assure you that the brakes are good.', 'I tell you, so you won’t worry.'],
      ],
    },
    // A: assure. I: insure. P: two blanks, one of them “ensure”. The other one settles every wrong pair, since some writers use “assure” or “insure” for “ensure”.
    low: [
      'P|I can |assure| you that these knots will |ensure| a safe trip.',
      'P|The farmer |assured| us that the new latch would |ensure| that the gate stayed shut.',
      'P|To |ensure| an early start, the baker set two alarms and |assured| us that there would be bread.',
      'P|The cook |insured| the old oven against fire, and tested it daily to |ensure| a crisp crust.',
      'A|The pilot |assured| us that the bumps were normal.',
      'A|I can |assure| you that the parrot is friendly.',
      'A|The vet |assured| the twins that the goat would be fine.',
      'I|The gallery |insured| the painting for two million dollars.',
      'I|It costs more to |insure| a house near the river.',
      'I|The cellist |insured| the cello against damage before the tour.',
    ],
    high: [
      'P|The judge |assured| both teams that the clock would |ensure| equal time.',
      'P|To |ensure| a fair test, the team changed one thing at a time, and |assured| the judges that nothing else had moved.',
      'P|My aunt |assured| me that sealing the jars hot would |ensure| a year of good jam.',
      'P|The fair |insured| its tents against wind, since nothing can |ensure| good weather.',
      'A|The guide |assured| the group that the bridge had held for a century.',
      'A|Let me |assure| you that the soup is supposed to be green.',
      'A|The mechanic |assured| the passengers that the smoke was only steam.',
      'I|Few companies will |insure| a hotel built of ice.',
      'I|The museum |insured| the borrowed statue against theft.',
      'I|Farmers in the valley |insure| their crops against hail.',
    ],
    make: ([kind, before, key, ...rest]) => {
      if (kind !== 'P') return { text: gap(before, rest[0]), ask: FITS, key, why: SURE[kind].why, wrong: SURE[kind].wrong.map(([x, fault]) => w(like(x, key), fault)) }
      const [mid, second, after] = rest, first = !key.startsWith('en'), told = first ? key : second, sure = first ? second : key, tells = told.startsWith('as')
      const pair = (x: string, y: string) => (first ? `${like(x, told)} … ${like(y, sure)}` : `${like(y, sure)} … ${like(x, told)}`)
      const blank = `The ${first ? 'first' : 'second'} blank ${tells ? 'tells a person something' : 'is about a policy'}`
      return {
        text: `${before}${BLANK}${mid}${BLANK}${after}`, ask: 'Which pair fits the two blanks?', key: `${key} … ${second}`,
        why: `One blank ${tells ? 'tells a person not to worry' : 'is about a policy that pays for a loss'}, and the other makes something certain.`,
        wrong: [
          w(pair('ensure', 'ensure'), tells ? 'sure-tell' : 'sure-policy', `${blank}, and “ensure” means “make certain”.`),
          tells ? w(pair('insure', 'ensure'), 'sure-money', `${blank}, and “insure” is about a policy.`) : w(pair('assure', 'ensure'), 'sure-who', `${blank}, and “assure” is for telling a person something.`),
          w(pair('ensure', tells ? 'assure' : 'insure'), 'mixup', `They’ve traded places. ${blank}.`),
        ],
      }
    },
  },
  {
    id: 'en.g.l09',
    lesson: {
      idea: 'Some words are on the move. “Bimonthly” means every two months to one reader and twice a month to the next. Dictionaries list both, so neither reader is wrong. You can still use such words with people who take them your way. When it matters, pick words that nobody can take two ways.',
      pair: [
        ['We meet bimonthly.', 'How often? It depends who’s reading.'],
        ['We meet every two months.', 'One meaning for everyone.'],
      ],
    },
    // before | right | the word that's shifting, and how | wrong here, and why | the same | after
    low: [
      'The newsletter comes out 26 times a year, which is |every two weeks|biweekly~Some readers take “biweekly” as “twice a week”.|twice a week~That would be 104 times a year.|every two months~That would be six times a year.|.',
      'The runners trusted the judge, who had no stake in the race and was |impartial|disinterested~Some readers take “disinterested” as “bored”.|biased~That means leaning to one side, the opposite of what’s meant.|bored~Nothing here says that the judge was bored.|.',
      'The riddle left the twins |puzzled|nonplussed~Some readers take it as “puzzled” and others as “not bothered”.|bored~People who are bored don’t think about a riddle all week.|certain~If they were certain, they wouldn’t have kept thinking.|, and they thought about it all week.',
      'Please take your seats, since the plane will land |in a few minutes|momentarily~Some readers take “momentarily” as “for just a moment”.|for a few minutes~That says how long the plane will stay on the ground.|a few minutes ago~That’s in the past, and the plane is still in the air.|.',
      'The hail |destroyed most of|decimated~Some readers hold on to its old meaning, “destroyed a tenth of”.|destroyed a tenth of~With only one row left, far more than a tenth is gone.|destroyed all of~One row was left standing.| the corn, and only one row was left.',
      'I |read every line of|perused~“Peruse” means “read with care” to some and “glance through” to others.|glanced through~A glance doesn’t turn up one wrong letter.|threw away~That doesn’t go with finding a mistake in it.| the contract and found one wrong letter.',
      'The load on that truck can catch fire, so the sign says |“flammable”|“inflammable”~Some readers take the “in-” to mean “not”.|“fireproof”~That’s the opposite of what can catch fire.|“nonflammable”~That means that it won’t burn.| in red letters.',
      'By the last minute, the tired goalie was |almost|literally~Some readers take it at its word, and a sleeping goalie can’t make a save.|fully~A goalie who was fully asleep couldn’t make a save.|never~“Never asleep” has nothing to do with being tired.| asleep but still made the save.',
      'Today is Monday the 4th, and the picnic is on |Friday the 8th|next Friday~Some readers take it as the 8th and others as the 15th.|last Friday~That day has already gone by.|Friday the 9th~If the 4th is a Monday, the 9th is a Saturday.|.',
      'The town |approved|sanctioned~“Sanction” can mean “approve” or “punish”.|banned~A banned market wouldn’t have opened.|forgot~Nobody hangs lanterns for a market they forgot.| the night market, hung lanterns, and opened it in June.',
    ],
    high: [
      'It rained on the day of the picnic, which was |unlucky|ironic~Some readers save “ironic” for a real twist, and rain is only bad luck.|lucky~Everyone got soaked.|deliberate~Nobody makes it rain on purpose.| for everyone who got soaked.',
      'The argument goes in a circle, so it |assumes its own answer|begs the question~Some readers take it as “raises the question”.|raises a new question~An argument that goes in a circle doesn’t reach a new question.|proves its point~A circle doesn’t prove anything.|.',
      'The storm is remembered for its |great size|enormity~Some readers take “enormity” to mean “great evil”.|great evil~A storm can’t be good or evil.|small size~A storm over five states isn’t small.|, since it covered five states.',
      'The audience offered |warm and honest|fulsome~“Fulsome” is “generous” to some and “too much to be honest” to others.|false~They meant every word, so it wasn’t false.|faint~Faint praise is weak, and nobody stands up for that.| praise. They stood up and meant every word.',
      'Our office is |now|presently~It means “now” to some readers and “soon” to others.|soon~The move is already over.|never~That doesn’t fit an office that has just moved there.| on the second floor. It moved there last week.',
      'The team |is made up of|is comprised of~Some editors accept it, and others change it every time.|comprises of~“Comprise” takes no “of”.|includes of~“Include” takes no “of”.| four programmers and a painter.',
      'We checked the table twice, and the |numbers were|data was~Some readers want “data were”, and others find that stiff.|numbers was~“Numbers” is plural, so the verb has to be too.|number were~“Number” is singular, so the verb has to be too.| wrong in two places.',
      'The order for one raisin left the baker |confused|bemused~Some readers take “bemused” as “puzzled” and others as “amused”.|amused~A frown doesn’t go with being amused.|certain~Someone who’s certain doesn’t read it again.|. The baker frowned and read it again.',
      'This was the |next-to-last|penultimate~Some readers take “penultimate” as “last” or even “best”.|last~The encore was still to come.|first~A whole evening of songs came before it.| song of the evening, with only the encore to come.',
      'The question is |still open|moot~“Moot” can mean “open to debate” or “not worth debating”.|settled~People don’t argue every year about something settled.|closed~A closed question wouldn’t start an argument.|, and historians argue about it every year.',
      'Please |read|scan~“Scan” can mean “read closely” or “glance over”.|skip~Skipping it is the opposite of checking every word.|glance at~A glance doesn’t take in every word.| every word of page two before you sign.',
    ],
    make: ([before, key, ...rest]) => {
      const after = rest.at(-1)!, [a, b, c] = rest.map((x) => x.split('~'))
      return { text: gap(before, after), ask: 'Which choice will work for every careful reader?', key, why: 'It says what’s meant, and nobody can take it another way.', wrong: [w(a[0], 'shifting', a[1]), w(b[0], 'no-fit', b[1]), w(c[0], 'no-fit', c[1])] }
    },
  },
  {
    id: 'en.g.l10',
    lesson: {
      idea: 'You’ve probably heard some phrases far more often than you’ve read them. The ear fills in words that almost make sense. The real phrase usually has a picture behind it. Find the picture, and the spelling stays put.',
      pair: [
        ['It missed by a hair’s breadth.', 'As close as one hair is wide.'],
        ['It missed by a hare’s breath.', 'A rabbit, breathing. It only sounds right.'],
      ],
    },
    // before | right | wrong | wrong | wrong | after | the picture
    low: [
      'For all |intents and purposes|intensive purposes|intents and purpose|intended purposes|, the old mill is a museum now.|It means “whatever you intend or want it for”.',
      'If the rumor is false, let’s |nip it in the bud|nip it in the butt|nip it in the mud|nick it in the bud|.|A bud that’s pinched off doesn’t bloom.',
      'The masked singer and the janitor were |one and the same|one in the same|one of the same|one at the same|.|They were one person, and the same person.',
      'The new gardener has |free rein|free reign|free rain|free reins| over the whole park.|With loose reins, the horse picks the way.',
      'The smell from the kitchen will |whet your appetite|wet your appetite|wait your appetite|what your appetite|.|To whet a blade is to sharpen it.',
      'We got to the gate in the |nick of time|neck of time|nip of time|knack of time|.|A nick is a small, exact mark.',
      'The trailer gives fans a |sneak peek|sneak peak|sneak pique|sneaky peak| at the finale.|A peek is a quick look. A peak is the top of a mountain.',
      'All week, the locksmith is at the museum’s |beck and call|beckon call|beck in call|back and call|.|“Beck” is an old word for a wave that means “come here”.',
      'The strange label |piqued my curiosity|peaked my curiosity|peeked my curiosity|picked my curiosity|.|To pique is to prick, or stir up.',
      'The goat |wreaked havoc|wrecked havoc|reeked havoc|wreaked havic| in the garden.|To wreak is to cause.',
      '|By and large|By in large|By at large|Buy and large|, the town likes its odd statue.|It’s an old sailing phrase that came to mean “in general”.',
    ],
    high: [
      'The belief is so |deep-seated|deep-seeded|deep-sided|deep-seating| that nobody thinks to question it.|It sits deep down.',
      'We waited with |bated breath|baited breath|bate breath|beaten breath| while the judge opened the envelope.|“Bated” is a short form of “abated”, or held back.',
      'With that voice, Imani is a |shoo-in|shoe-in|shoot-in|show-in| for the lead.|To shoo something is to wave it along, as if nothing stood in the way.',
      'The director was strict, and even the stars had to |toe the line|tow the line|toe the lion|told the line|.|Picture runners with their toes on a starting line.',
      'One spare battery will |tide us over|tie us over|tied us over|time us over| until the lights come back.|A rising tide carries a boat over the shallows.',
      'The inspector |pored over|poured over|poor over|pour over| the ledger until dawn.|To pore over something is to study it. Pouring takes a jug.',
      'Slow, sad songs are the band’s |stock-in-trade|stock and trade|stocking trade|stuck in trade|.|It’s the stock that a trader keeps on hand.',
      'It’s a |dog-eat-dog world|doggy-dog world|dog-and-dog world|dog-each-dog world| at the pie contest.|The picture is of dogs that would even eat each other.',
      'Cats like a routine, and ours is a |case in point|case and point|case at a point|cased in point|: breakfast at six, every day.|The cat is a case that shows the point.',
      'Seats are given out on a |first-come, first-served|first-come, first-serve|first-came, first-serve|first-come, first-serves| basis.|Whoever comes first is served first.',
      'The price is a |moot point|mute point|moo point|mood point| now that the painting is gone.|Here, a moot point is one that no longer matters.',
      'The cast was |on tenterhooks|on tender hooks|on tenter hoops|in tenderhooks| until the reviews came out.|Tenterhooks held cloth stretched tight while it dried.',
    ],
    make: ([before, key, x, y, z, after, why]) => ({ text: gap(before, after), ask: FITS, key, why, wrong: [x, y, z].map((o) => w(o, 'misheard')) }),
  },
]
