// The second answer key for the rest of strands g to k, like second-key.ts:
// words that only one question has, and words that only its right choice has.

const lines = (s: string): [string, string][] => s.trim().split('\n').map((l) => { const [a, b] = l.split(' => '); return [a.trim(), b.trim()] })

export const SECOND_2: Readonly<Record<string, readonly [string, string][]>> = {
  'en.g.g09': lines(`
    All the boots => =must
    I haven’t looked => =might
    A gentoo penguin => =can
    The sign says => =must
    You don’t have => should
    The key turned => wouldn’t
    There’s only one => =can
    The label says => =shouldn’t
    My phone is => =Could
    The bakery opens => =should
    The safe was => must have
    The letter was => can’t have
    We got lost => should have
    The path is => =may
    When I was => =could
    Two of the => may have
    Every evening that => =would
    feed the seals. => don’t have to
    The recipe is => =could
    be the captain. => =can’t`),
  'en.g.g11': lines(`
    You’re writing a => The bridge was
    reader to know => Two mail carriers
    It’s a sign => This bench was
    You broke the => I broke the window.
    You’re telling a => Kai stole the
    The page is => It was first
    You’re writing directions => Push the short
    A museum label => The vase was
    You’re reporting which => The blue team
    The story is => The cat was
    The mistake was => I sent you
    A lab report => The water was
    The sentence before => The key had
    A news story => The city must
    You’re praising a => Priya found the
    The chapter follows => The letter was
    want the last => The town’s only
    It’s a complaint, => Your driver left
    A history page => Thousands of workers
    The science article => Sea otters have`),
  'en.g.h05': lines(`
    The soup was => served soup in
    The bike has => The bike with
    You were on => From the roof,
    The kitten was => a kitten asleep
    The poster has => a poster with
    The birthday cake => a cake shaped
    The tuba was => tuba in its
    The letters were => old letters tied
    Only the statue => the fair we
    You wore the => In my yellow
    The piano had => For the students,
    The meteor was => While eating, the
    The scientist gave => In the library,
    The sign was => A handwritten sign
    The astronaut had => Since childhood, the
    The thief hid => the coins in
    The bakery almost => bakery closes about
    Nearly all of => I spent almost
    The guide told => a story that
    The judge had => The judge with`),
  'en.g.h09': lines(`
    The practicing happens => every day get
    The phone call => Last night Omar
    You want them => Ask them to
    The dog has => The dog with
    The boss agreed => Today the boss
    You heard about => At lunch I
    You used the => Through the telescope,
    The sign should => Make a big
    The students were => older students carried
    want the answer => By Friday, please
    The mayor spoke => In June the
    The reading has => If you read
    All the visitors => The visitors from
    The chickens will => ready to be
    You decided it => On the train,
    It was a => was a funny
    The report was => The owners of
    The boxes are => brought some lamps
    One person has => The painter, who
    You’d like the => singer to come,`),
  'en.g.i03': lines(`
    It’s easier to => to put one out
    Breaking the vase => fixing it
    My aunts like => climbing them
    It’s better to => to ask twice
    The tuba is => fun to listen to
    The soup tastes => from a bowl
    The beach is => in the summer
    The guitarist plays => with two
    A magic trick => what it hides
    Playing chess teaches => watching it
    A map can => by what it
    It took more => to admit it afterward
    The inn is => because of its cook
    What the divers => how it was found
    You can learn => from working
    The speech mattered => who listened
    The clockmaker prefers => to repairing old ones
    For a beekeeper, => to be quick
    The taste of => on the soil
    It wasn’t so => that nobody noticed`),
  'en.g.i04': lines(`
    The purpose of => was to choose
    The color of => surprised everyone
    The age of => is a hundred
    The sound of => reached us in
    The length of => kept some people away
    My first impression => was wrong
    The invention of => changed how clothes
    The weight of => bent the shelf
    The idea for => came from a
    Fear of flying => kept my uncle
    The reason for => was a sheep
    The difference between => is a single brushstroke
    The captain’s decision => saved the crew
    The arrival of => doubled the size
    The secret behind => is an old
    One advantage of => is that it
    The popularity of => has surprised the
    Our solution to => turned out to
    The history of => goes back to
    The success of => depended on a`),
  'en.g.j09': lines(`
    The fox was => red fox crossed
    Snow covered the => Snow on the
    The tower is => Tourists love the
    Rosa found a => a violin with
    Children ran outside. => the storm ended,
    The soup was => aunt spilled hot
    The pilot was => Despite thick fog
    The shop is => Though it’s small
    The statue is => a storm knocked
    One second was => With the game
    Workers found a => 1956, workers found
    The island is => remote island of
    The recipe is => In the sailor’s
    The cave is => In the deep,
    The Brooklyn Bridge => People doubted the
    The clockmaker was => the square, which
    The desert was => rain woke seeds
    The robot has => The six-wheeled robot,
    The play had => Though critics hated
    Our river flooded. => river flooded, neighbors`),
  'en.g.j10': lines(`
    It’s a sign => Bridge out. Turn back.
    want the reader => We waited through
    You’re explaining to => The Moon is
    A speaker wants => We will fix
    want a scene => The rope snapped.
    It’s the first => The lake gave
    You’re writing a => Stir until the
    want a friend => made a cake.
    It’s a label => A sailor carved
    You want your => Could you turn
    want the sentence => We rowed, and
    A report has => The new pump
    You want readers => whale’s heart weighs
    You’re setting a => All afternoon the
    An apology has => I forgot your
    want to end => We lost the
    A warning label => Hot surface. Do
    want to be => One side says
    want a reader => The band played,
    It’s a headline, => Lost Dog Rides`),
  'en.g.j13': lines(`
    on the whale. => Out of the
    end on “free”. => After eleven years
    End on what => Kai opened the
    on the reason. => The band stopped
    on the number. => Of the two
    on the dog. => The winner of
    End on “alone”. => When the others
    on the silence. => engine coughed, the
    End on who => The letter that
    end on “nothing”. => The tomb was
    You want readers => palace took nine
    The last word => The harvest was
    reader to see => Off the ship
    The warning has => You may visit
    want the smallness => What stopped one
    Finish on what => The factory closed,
    want the promise => whatever the hour,
    You want to => They expected the
    want the quote => Asked how it
    reader to feel => The lawyers left,`),
  'en.g.j11': lines(`
    The crew woke => By sunrise, they
    The fox crossed => Under its feet,
    We found the => Behind it stood
    Omar set up => At seven, the
    The whale rose. => For a moment,
    The robot turned => a short pause,
    My aunt lost => Luckily, the stranger
    The lights dimmed. => Somewhere in the dark,
    The river froze. => sound like thunder,
    The baker burned => Only then did
    The inventor sold => its lid, the
    The river rises => the reeds, it
    Lena checked the => came up did
    The orchestra tuned. => a child climbed
    The letter arrived => sent it knew
    The desert is => the shadows stretch,
    The witness sat => minutes later, the
    The city built => all, traffic is
    The mapmaker drew => the monster was,
    The snow covered => the street was`),
  'en.g.k03': lines(`
    the noisy rooster. => discussed
    A letter from => arrived
    all four brakes. => inspected
    the purple door. => =chose
    the leak in => repaired
    about the frozen => complained
    why the bell => explains
    The new roof => reduced
    The two maps => =differ
    the gap to => measured
    every name on => considered
    twice before the => failed
    how the frogs => investigated
    By 1900 the => expanded
    about whether a => disagreed
    the fake from => removed
    one thing nine => emphasized
    that the fog => assumed
    to explain what => refused
    that the painter => suggests`),
  'en.g.k04': lines(`
    up the wall, => scurried
    The old door => creaked
    By August the => puddle
    the bread out => plucked
    The soup had => fiery
    at the ball => lunged
    The kitten was => curl up
    It was still => whispered
    the letter out => snatched
    The leaves were => crunch
    The hinge was => wire
    Nobody on the => glanced
    The river doesn’t => winds
    The committee didn’t => dodged
    The recipe says => work
    The witness didn’t => omitted
    After the flood, => ruined
    The two countries => sketched
    The trail was => cairns
    between jokes and => lurched`),
  'en.g.k05': lines(`
    You admire your => determined
    You liked how => curious
    The old chair => antique
    want to say => slender
    think the plan => bold
    You loved the => aroma
    You’re proud of => cozy
    Your team planned => careful
    A reporter shouldn’t => says
    think the crowd => lively
    You respect the => flexible
    A travel site => unspoiled
    You’re writing a => generous
    The scientist’s first => reasonable
    You want readers => traditional
    A review praises => brisk
    You’re arguing that => harsh
    want to describe => spoke up in
    A history book => withdrew
    You’re describing a => witty`),
  'en.g.k06': lines(`
    One drop fell => damp
    It wasn’t broken, => adjusted
    Everybody in the => notorious
    The clerk gave => honest
    The snow fell => brief
    I didn’t mean => accident
    We could see => view
    The twins never => rivals
    The bus is => surprised
    The label tells => lists
    The poem never => implies
    My cousin has => envious
    The storm flattened => damaged
    The rules aren’t => unspoken
    The museum moved => temporary
    The guide has => experienced
    I’ve read both => neutral
    The scientists checked => consistent
    We need three => shortage
    After a year => reconciled`),
  'en.g.k10': lines(`
    The night was => I found the
    My brother is => he once carried
    The meeting will => choose the colors
    The new kid => by Friday, everyone
    The storm was => The windows hummed
    My grandmother’s advice => to sleep first
    The cake fell => I opened the
    The team lost, => the last goal
    The old computer => I make toast
    The library is => it lends out telescopes
    The essay begins: => In 1883, a
    The company says => runs for two
    The review says => could make a
    After nine years, => My mother can
    The hike was => we stopped talking
    The detective solved => noticing that the
    The town changed => Seven of the
    You’re applying to => I’ve looked after
    The speech was => a man in
    The doctor’s handwriting => the pharmacist framed`),
  'en.g.k11': lines(`
    You asked five => Most of the
    You counted the => There are 31 chairs.
    Your cat sneezed => My cat may
    The bakery sold => Last week, the
    The map has => The map looks
    You dropped forty => All forty planes
    A neighbor says => My neighbor says
    Two of ten => In this test,
    It has rained => It has rained
    The label says => According to its
    One study of => In one small
    In towns with => Towns with more
    Three experts disagree => Experts disagree about
    The bridge has => The bridge sinks
    You found an => The coin may
    The poet’s letters => The sea was
    A new bus => Trips have been
    The recipe failed => My oven may
    Every one of => At least 11
    The diary stops => The last entry`),
  'en.g.k12': lines(`
    carried two dogs => firefighters
    We don’t know => mail carrier
    in their forties => women
    The drums in => Ghana
    My aunt is => =pilot
    Please bring a => a parent or guardian
    I’ve only seen => ask how to
    We’d like to => the custodians
    The dinner will => guests who don’t
    The apartments are => people 65 and older
    The building’s new => uses a wheelchair
    Sailors crossed the => stars, swells, and
    The baskets were => Cherokee weavers
    My chemistry teacher => Scottish accent
    The committee hasn’t => =chair
    spoke against the => Eleven shop owners
    This setting makes => people with low vision
    The shelter gave => people with nowhere
    The restaurant on => food from Sichuan,
    built the pyramids => Thousands of Egyptian workers`),
}
export { lines }
