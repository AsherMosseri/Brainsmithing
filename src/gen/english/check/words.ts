// The independent check's own small word lists. It shares nothing with the
// frames: these were sorted by hand from the words the questions print.

const set = (s: string) => new Set(s.trim().split(/\s+/))

/** Verb forms that can carry a sentence. Forms that are also common nouns are left out unless a sentence needs them. */
export const FINITE = set(`
is are was were am has have had do does did can could will would should might must cannot can’t couldn’t don’t doesn’t didn’t isn’t wasn’t won’t
added adds agreed ask asked asks attracts ate barely bakes became began begins belonged bent blew blocks blooms boils booms borrowed bounce bounced bow breaks brought broke brushed build built bumps burn burned buy
call called came carried carries carry caught changed changes checked checks chose climbed closed closes come comes copied counted covered covers cracked crashed crawled cross crossed crosses cut
decided designed disappears dipped discovered dives dove draws dried dries drifted drifts dropped drops drove eats empties ended erupted expands failed feeds feels fell fill filled fills finished finishes fit flew flies floats followed follows found freezes froze
gained gave get gets give gives glowed glow go goes got grew grow grows guarded guided guides had hangs harden hardens held helped hid hides hit hold holds hope hoped houses hum hums hung improved increased jammed
keep keeps kept knew know knows laid lands lay lays lean leaned leans leaped learned leave leaves left lets let lies lifted like likes listed listened live lives look looked looks lose lost loves
made make makes mapped marked means met mistook moved need needs noticed offers open opened opens packed paint paints passed photographed photographs play played practiced predicted proved pulled pumps
raised ran rang reached read reads rebuilt recorded rely rented repairs replaced requires resets respond returned returns ride rise rises rode rolled roped rose run runs rushed
sails sang sank sat saved saw searched see sees seemed sell sells separated set settled shifted showed shows shrank shut sings sit sits sleeps slept slid slowed smelled smells smiled snapped snows sold solved sound sounds spins spotted spread squeezed stamped stand stands stands start started starts stay stayed stays stood stopped stops store stores stretches struck stumped surprised survived swallowed swam sways swells
take takes talk tapped tells tested thinks thought thrive tied ties tires told took tossed traps travels tried tumbled tuned turn turned turns understood use used uses vanished visited wait waited wake walk walked wants warned washed washes watched wear weighs went whispers win won work worked works wraps writes wrote thinks scrapes stacked bend belong guards helps heated heats folds folded catch prove proved crossed asked goalie-saved smooths starts swing reopened sort sorts swept welcomed numbered tasted waits pump heats heard calls may went mixes sanded spun sprouted faces cook loads tires storms knocked landed finds
leaks weighed arrived leads snowed whistled answered hunt dropped dried overflowed leaked overslept quote lowers depends plays rehearsed answers melts barked laughed rings cuts passes bites rained
`)
/** Words that make a clause lean on another. */
export const SUB = set('because when until if before after although once unless since as while whenever whereas though where')
export const LINK = set('and but so or nor')
export const ADV = set('however therefore instead nevertheless consequently also meanwhile')
export const REL = set('which who that whose whom')
/** Words a complete sentence can't end on: the list or object they lead to is still to come. */
export const LEADS = set('are is were was as including from for to used of with by')
/** Openers that are phrases, not clauses. */
export const PARTICIPLE = set('built printed hidden known given seen made left tired')

/** Nouns that name more than one without an s, and ones that end in s and name one thing. */
export const MANY = set('people children mice geese men women teeth feet fish criteria bacteria phenomena fungi oxen sheep they we both many several few these those')
export const ONE_S = set('canvas bus class glass moss physics news mathematics gymnastics economics compass bass process dress analysis axis basis crisis hypothesis thesis oasis always this its less series brass grass circus lens boss fungus nucleus focus cactus us')
export const BE: Readonly<Record<string, 1 | 2>> = { is: 1, was: 1, has: 1, does: 1, are: 2, were: 2, have: 2, do: 2 }
