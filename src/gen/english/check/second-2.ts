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
    The fear of => kept my uncle
    The reason for => was a sheep
    The difference between => is a single brushstroke
    The captain’s decision => saved the crew
    The arrival of => doubled the size
    The secret behind => is an old
    One advantage of => is that it
    The popularity of => has surprised the
    The solution to => turned out to
    The history of => goes back to
    The success of => depended on a`),
}
export { lines }
