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
}
export { lines }
