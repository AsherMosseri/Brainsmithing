// The skills about judging data (22.11, 22.12, 22.13 and 22.16). Numbers are
// worked out again; what has to be judged is judged a second time here, from
// the words alone: by whether chance does the picking, and by a list of what
// each story turns on, kept apart from the makers. Test code only.

import { frac, tidy, whole, type Checker } from './read.ts'
import { find } from './see.ts'
import { every, pickOne, which } from './words.ts'

const num = (s: string): number => Number(s.replace(/[$,]/g, '').replace('−', '-'))
const nums = (s: string, re: RegExp): number[] => find(s, re).map(num)
const add = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0)
/** Whether chance, not a person, does the picking. */
const LUCK = /\bcoin\b|\bdraws?\b|\bdrawn\b|\bdrew\b|lottery|\bdie\b|\bdice\b|spinner|by chance|at random|from a hat|goes in a drum|by lot\b|chance picked/i
const has = (list: readonly RegExp[], s: string): boolean => list.some((re) => re.test(s))
/** One of two lists has to know every line, so nothing is judged by leaving it out. */
const sort = (yes: readonly RegExp[], no: readonly RegExp[]) => (s: string): boolean => { const a = has(yes, s), b = has(no, s); if (a === b) throw new Error(`${a ? 'both ways' : 'not judged'}: ${s}`); return a }

// ---------- 22.11 ----------

/** What moves both things in a story, and what moves only one. */
const moves = sort(
  [/^Some days are hot and sunny/, /bring far more visitors/, /children are older/, /in higher grades have grown/, /^Some cities are much bigger/, /more people and traffic/, /homes have more people in them/, /homes are larger/, /^It rains/, /^Storms are/, /beach is much more crowded/, /^Holidays fill/, /hotels have more (rooms|guests)/, /more people go skiing/, /steep, snowy/, /cars are (bigger|made to carry)/, /on the court much more/, /practice for more hours/, /more people come in/, /are holidays/, /buildings are taller/, /many more apartments/, /books are longer/, /much more to tell/, /in bigger groups/, /much longer trips/, /classes have more students/, /used for larger groups/, /weeks are colder/, /middle of winter/, /trees are (bigger|older)/, /towns have more (people|families)/, /^Nights are longer/, /darkest, coldest/, /in school for more years/, /write much more/, /farms have (more land|far more fields)/, /play for many hours/, /stay up studying/],
  [/machine breaks down/, /^Sunscreen/, /run in some families/, /reads aloud/, /pay officers/, /icier roads/, /shelves on sale/, /faucets/, /gives umbrellas/, /bridge on the route/, /being trained/, /never took lessons/, /in bulk/, /light bulbs/, /^Boots were/, /slippery stairs/, /drivers like cup/, /speed up too hard/, /badly made/, /players are taller/, /extra plate/, /put up a poster/, /tall lobby/, /mail-order/, /short chapters/, /thick paper/, /bags for free/, /snack stand/, /spare chairs/, /busy road/, /movie star/, /heating oil/, /far from any cats/, /^Wind blows/, /builder gives/, /complain by phone/, /^A timer/, /air is dry/, /pencils break/, /in two languages/, /scarecrows for fun/, /big market/, /lamps are too dim/, /good first teacher/, /^The first one causes the second/],
)
const follows = sort([/^Where one is higher, the other tends/, /could be behind both/, /helps you guess/, /can’t say which one causes/], [/^Raising the number/, /every single time/, /prove that one causes/, /you’d know the cause/])
const links: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt)
  if (s.startsWith('Four pairs')) { const rs = find(s, /values of r: (.+)\. Which/)[0].split(', ').map(num), far = rs.map(Math.abs), at = s.includes('weakest') ? Math.min(...far) : Math.max(...far); return frac(Math.round(10 * rs[far.indexOf(at)]), 10) }
  if (s.includes('Which of these would best explain')) return pickOne(choices, moves)
  if (s.includes('What would best show whether')) return pickOne(choices, (c) => LUCK.test(c))
  if (s.startsWith('Think about what was changed')) return every(which(s, (x) => LUCK.test(x)))
  if (s.includes('Which of these follow from that')) return every(which(s, follows))
  return every(which(s, moves))
}

// ---------- 22.12 ----------

/** Each poll by a word or two: who's missed, and whether that makes the result too high. */
const MISSED: readonly (readonly [poll: RegExp, who: RegExp, high: boolean])[] = [
  [/walk into the library/, /never go to the library/, true], [/one bus stop/, /drive or walk/, true], [/A phone maker/, /bought a different phone/, true], [/^A gym/, /belong to a gym/, true], [/homework club/, /do little homework/, true], [/dog park/, /without a dog/, true], [/raise a hand\./, /want to admit/, false], [/two in the afternoon/, /out at work/, false], [/prices are too high/, /stopped going there/, false],
  [/After a show/, /left halfway/, true], [/swim team/, /don’t swim well/, true], [/how good they are with computers/, /hardly ever go online/, true], [/next to the parking lot/, /deep in the forest/, false], [/one in the morning/, /were asleep/, false], [/new phone app/, /don’t use the app/, false], [/A radio show/, /like the stadium or/, true],
]
const mends = sort([LUCK, /every (tenth|twentieth|hundredth)/i, /without names/, /doesn’t record/, /many different hours/, /Call back later/, /used to shop there/, /in person too/, /every homeroom/], [/ten times as many/, /same thing again/, /^Round the result/, /^Print how many/])
const sampling: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt), poll = () => { const x = MISSED.filter(([re]) => re.test(s)); if (x.length !== 1) throw new Error(`${x.length} polls: ${s}`); return x[0] }
  if (s.includes('Who is most likely to be missed')) return pickOne(choices, (c) => poll()[1].test(c))
  if (s.includes('How is the result likely')) return pickOne(choices, (c) => c === (poll()[2] ? 'Too high' : 'Too low'))
  if (s.includes('make it fairer')) return every(which(s, mends))
  const fair = (c: string): boolean => LUCK.test(c) 
  if (s.includes('Which way of choosing')) return pickOne(choices, fair)
  if (s.includes('ways are fair')) return every(which(s, fair))
  if (s.includes('have the same shares')) { const [all, a, , , n] = nums(s, /^Of (\d+) \w+, (\d+) are .+?, (\d+) are .+? and (\d+) are .+? A sample of (\d+)/); return frac(a * n, all) }
  const [n, k, all] = /^Out of/.test(s) ? nums(s, /^Out of (\d+) .+?, (\d+) walk .+ has (\d+) students/) : /^Of/.test(s) ? nums(s, /^Of (\d+) .+?, (\d+) have .+ has (\d+) homes/) : /^A machine/.test(s) ? nums(s, /takes (\d+) .+ finds (\d+) .+ box has (\d+)\./) : (([a, b, c]) => [a, c, b])(nums(s, /picks (\d+) .+ list of (\d+)\. In (\d+) of/))
  return frac(k * all, n)
}

// ---------- 22.13 ----------

/** Each experiment by a word or two: what's changed, and what's measured. */
const TRIED: readonly (readonly [story: RegExp, changed: RegExp, counted: RegExp])[] = [
  [/^A baker/, /^The kind of bag/, /comes back/], [/^A teacher/, /^How quiet/, /quiz scores/], [/^A farmer/, /^When the plots/, /weight of the tomatoes/], [/^A coach/, /^Whether there’s music/, /swimmers’ times/], [/^A game/, /^The first level/, /plays a second day/], [/^A library/, /^Whether a reminder/, /late books/], [/^A shop/, /^The window display/, /people who come in/], [/^A club/, /^The glue/, /breaks a bridge/],
]
/** What's wrong in each story. */
const WRONG: readonly (readonly [RegExp, RegExp])[] = [[/new math book/, /signed up/], [/a new drink/, /no group without/], [/^A shampoo/, /^The water/], [/taste a cola/, /told/], [/new lamp/, /luck/], [/scores 20 essays/, /knows which/], [/sleep trick/, /stayed/], [/speed camera/, /very bad month/], [/new soil/, /^The sun/], [/lucky charms/, /20 tries/]]
const studies: Checker = (prompt, _pic, choices) => {
  const s = tidy(prompt), story = s.split(' (1) ')[0], luck = LUCK.test(story)
  if (s.includes('Was this an experiment')) return luck
  const tried = () => TRIED.find(([re]) => re.test(s))!
  if (s.includes('change on purpose')) return pickOne(choices, (c) => tried()[1].test(c))
  if (s.includes('What was measured')) return pickOne(choices, (c) => tried()[2].test(c))
  if (s.includes('percentage points higher')) { const n = (s.match(/\d+/g) ?? []).map(Number), m = n.length === 5 ? n.slice(0, 4) : n; if (m.length !== 4) throw new Error(s); return frac(100 * (m[1] * m[2] - m[3] * m[0]), m[0] * m[2]) }
  if (s.includes('the main trouble')) { const x = WRONG.filter(([re]) => re.test(s)); if (x.length !== 1) throw new Error(`${x.length} flaws: ${s}`); return pickOne(choices, (c) => x[0][1].test(c)) }
  if (s.includes('mixed up the group labels')) {
    // Without chance picking the groups, a rare gap would only be good evidence of a link.
    if (!luck) throw new Error(`nobody says that chance picked: ${s}`)
    const [k] = nums(s, /came up (\d+) times/), rare = k < 50
    if (k >= 50 && k < 150) throw new Error('too near the line')
    return every(which(s, (x) => (/seldom|good evidence/.test(x) ? rare : /could well have/.test(x) ? !rare : sort([/acts as if/], [/certain/, /does nothing/])(x))))
  }
  return every(which(s, (x) => (/^It’s an experiment|show that one thing causes|^Chance decided/.test(x) ? luck : /^Something other than chance|without changing or handing/.test(x) ? !luck : sort([/go together/], [/settles the question/])(x))))
}

// ---------- 22.16 ----------

const FOOLS: readonly (readonly [RegExp, RegExp])[] = [[/brands of battery/, /start at 0/], [/kills twice/, /twice as many as what/], [/average pay/, /one very high/], [/keeps getting hotter/, /only the part/], [/pictures of bags/, /4 times the area/], [/^A headline says/, /how small/], [/new schedule/, /planning meeting/], [/^Two graphs/, /same scale/], [/11 subjects/, /leaves out/], [/phone sales adds/, /running total/], [/pie chart/, /more than 100/], [/less sugar/, /less snack/]]
const honest = sort(
  [/side starts at 0/, /^A line graph of body/, /^A story gives a percent and/, /median house price/, /all ten years/, /the ten were drawn at random/, /for every 100 people/, /one bike for every 100/, /next to last December/, /share one scale/],
  [/starts at 95, so/, /leaves out that/, /^A report uses the mean/, /at the worst year/, /doesn’t say who/, /by the number of cars/, /drawn twice as tall/, /next to November/, /scale of its own/],
)
const graphs: Checker = (prompt, pic, choices) => {
  const s = tidy(prompt)
  if (s.includes('main thing that misleads')) { const x = FOOLS.filter(([re]) => re.test(s)); if (x.length !== 1) throw new Error(`${x.length} tricks: ${s}`); return pickOne(choices, (c) => x[0][1].test(c)) }
  if (s.includes('Which of these are fair')) return every(which(s, honest))
  if (pic) {
    const p = tidy(pic), [each] = nums(p, /are (\d+) apart/), base = Number(/apart, starting from (\d+)/.exec(p)?.[1] ?? 0)
    const up = [...p.matchAll(/(?:year|Jan|Feb|Mar|Apr|May|Jun), (\d+) spaces?/g)].map((m) => Number(m[1]))
    if (s.startsWith('Look only at how tall')) return frac(up[1], up[0])
    const at = up.map((x) => base + each * x)
    if (s.startsWith('The second bar looks')) return frac(100 * (at[1] - at[0]), at[0])
    if (up.length !== 6 || !s.includes('over all six months')) throw new Error(`can't read ${p}`)
    return whole(at[5] - at[0])
  }
  if (s.includes('percentage points did that')) { const [a, b] = (s.match(/\d+(?=%)/g) ?? []).map(Number); return whole(b - a) }
  if (s.includes('did that share grow')) { const [a, b] = (s.match(/\d+(?=%)/g) ?? []).map(Number); return frac(100 * (b - a), a) }
  if (s.includes('how many more is that')) { const [a, , p] = nums(s, /, (\d+) \w+ in (\d+) .+ it’s (\d+)% more/); return frac(a * p, 100) }
  if (s.includes('price')) {
    if (s.includes('How far above the median')) return mid(s)
    const up = /raises a price of \$(\d+) by (\d+)%.+“(\d+)% off”/.exec(s), down = /takes (\d+)% off a price of \$(\d+)\..+ by (\d+)%/.exec(s)
    if (up) { const [a, p, q] = up.slice(1).map(Number); return frac(a * (100 + p) * (100 - q), 10000) }
    const [p, a, q] = down!.slice(1).map(Number); return frac(a * (100 - p) * (100 + q), 10000)
  }
  if (!s.includes('How far above the median is it')) throw new Error(`nothing misleading: ${s}`)
  return mid(s)
}
const mid = (s: string) => { const xs = find(s, /: ([\d, ]+)\./)[0].split(', ').map(Number), at = xs.filter((x) => xs.filter((y) => y < x).length === xs.filter((y) => y > x).length); return frac(add(xs) - at[0] * xs.length, xs.length) }

export const CHECK_EVIDENCE: Readonly<Record<string, Checker>> = { 'ma.s22.11': links, 'ma.s22.12': sampling, 'ma.s22.13': studies, 'ma.s22.16': graphs }
