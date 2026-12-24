// A second answer key for the skills whose right choice rests on meaning, which
// rules can't settle. It was written from the printed questions without the
// frames' own key beside them. Each line is how the sentence starts, or a word
// or two that only it has, and the choice that fits. A test fails when a
// question has no line, or when the two keys differ.

const lines = (s: string): [string, string][] => s.trim().split('\n').map((l) => { const [a, b] = l.split(' => '); return [a.trim(), b.trim()] })

export const SECOND: Readonly<Record<string, readonly [string, string][]>> = {
  'en.g.g07': lines(`
    two astronauts => walked
    since March => has been
    Right now => is raising
    Tomorrow => will pass
    Yesterday => sold
    since kindergarten => have known
    Last winter => froze
    Next spring => will plant
    A hundred years ago => came
    So far this year => has won
    rescue boat arrived => had patched
    By next summer => will have reached
    money ran out => had finished
    past ten years => have counted
    vault was opened => had touched
    first map was drawn => has moved
    In the 1800s => lit
    By 2050 => will have grown
    Long before cameras => were using
    Until the bridge opened => carried`),
  'en.g.i02': lines(`
    The bridge is both => and light
    You can pay either => or online
    neither hot => nor cold
    not only on wood => but also on glass
    The parrot can both => and whistle
    either by train => or by boat
    neither new => nor complete
    sweeps the floor => but also waters the plants
    Either the wind => or the cat
    both speed => and accuracy
    The composer was admired => but also for the silences
    The explorers were prepared => nor for the silence
    A good map either => or admits what it does not know
    The old mill both => and powers its lights
    not only careful => but also funny
    The clue was hidden => nor in the envelope
    The new rules protect => and the reef
    The inventor wanted => but also to understand it
    The statue was moved => or to make room for the stage
    Success depends => and on the weather`),
  'en.g.k01': lines(`
    for the first time in May => new wing
    halves of the shell => identical
    The guide will => repeat
    a dot in the clouds => rise
    Our bakery offers => three choices
    lost in the fog => returned
    The two rivers => merge
    The door opens at => noon
    The puppet show is => free
    The twins planned => surprise
    The committee reached => consensus
    The clockmaker => hope
    The desert town => its history
    Because the ink fades => kept in the dark
    Both teams => collaborated
    The engineers added => temporary
    The astronomer => prediction
    The caves are => completely dark
    The author => alternated
    The orchestra plans => continue`),
  'en.g.k02': lines(`
    The game was moved => because
    forty seats => can
    The shop is closed => now
    The crew met => to plan
    the snow melts => When
    hums at closing time => often
    The cat slept => during
    the market moves indoors => If
    The new bridge is => near
    We should => decide
    the tower leans => Although
    The letter is => about
    The volunteers => tested
    The curator => believes
    The harbor freezes => every January
    old tunnels => Many
    changed the design => after
    The two scientists => agreed
    The play has => enough
    Nobody knows => why`),
}

/** Who can do what the opener says: the only subjects an opener in h07 fits. */
export const DOERS = new Set('crew baker students omar guide beekeeper we nadia twins captain technician painters farmers gardener historian archaeologists biologist champion engineer'.split(' '))

/** The connection between each pair of sentences to combine, by a word only that pair has. */
export const RESULT = ['alarm', 'bridge was out', 'soup', 'cloudy', 'museum closes', 'made of wood', 'river changed', 'read music', 'empty space', 'archive', 'clockmaker']
export const TURN = ['violin', 'Penguins', 'map looked', 'box was heavy', 'seeds', 'whale', 'invention', 'desert looks', 'islands']
export const REASON = ['oven', 'lake was frozen', 'tide', 'glue', 'Cork', 'Bees', 'letters', 'telescope']
export const SURPRISE = ['trail', 'piano', 'book is short', 'robot has no eyes', 'painting', 'recipe', 'town sits', 'players', 'built for horses']
export const TRIGGER = ['lights went out', 'bell rang', 'curtain rose']
