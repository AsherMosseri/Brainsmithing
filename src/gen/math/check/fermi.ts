// 26.11's estimates, worked out again from the words with nothing rounded, and
// from a list of sizes for what the question leaves out. Test code only.

import { tidy, whole, type Checker, type Truth } from './read.ts'
import { every, pickOne, which } from './words.ts'

const YEAR = 365 * 24 * 60 * 60
/** Inches and square inches, for what a question doesn't say. */
const WIDE: Readonly<Record<string, number>> = { pennies: 0.75, nickels: 0.835, dimes: 0.705, quarters: 0.955, step: 30, shoulders: 21, car: 216 }
const FLAT: Readonly<Record<string, number>> = { 'index cards': 3 * 5, 'sheets of notebook paper': 90, 'dollar bills': 16 }
const about = (x: number): Truth => whole(Math.round(x))
const mile = 63360
const said = (s: string): number => ['zero', 'one', 'two', 'three', 'four', 'five'].indexOf(s)
const rules: readonly (readonly [RegExp, (...n: number[]) => number])[] = [
  [/^A stadium has (\d+) seats\. It’s full for all (\d+)/, (a, b) => b * a], [/types (\d+) words a minute, for (\d+) minutes a day, on (\d+)/, (a, b, c) => c * (a * b)], [/^An orchard has (\d+) rows of (\d+) trees, and a tree gives (\d+)/, (a, b, c) => c * b * a],
  [/drops (\d+) gallons on each acre\. A farm of (\d+) acres gets (\d+) inches/, (g, a, i) => a * i * g], [/^A tap drips (\d+) times a minute, .+ for (\d+) days/, (a, d) => (d * YEAR * a) / 365 / 60], [/makes (\d+) loaves a day and cuts each into (\d+) slices\. It’s open (\d+)/, (a, b, c) => c * b * a],
  [/^The Sun is about (\d+) million miles away\. .+ at (\d+) miles an hour/, (m, v) => (m * 1e6 * 3600) / (v * YEAR)], [/a pound is (\d+) grams\. .+ \$(\d+) million weigh in \$(\d+) bills/, (g, m, d) => (m * 1e6) / (d * g)], [/^Earth is (\d+) miles across.+ walk (\d+) miles/, (d, w) => (d / w) * Math.PI],
  [/^A printer does (\d+) pages a minute\. .+ for (\d+) pages/, (a, b) => b / (60 * a)], [/tank holds (\d+) gallons\. The town has (\d+) homes, and each uses (\d+)/, (t, h, g) => t / h / g],
  [/by about (\d+) inch a year\. .+ an ocean (\d+) miles wide/, (i, m) => (m * mile) / i], [/wheels are (\d+) inches across.+ turn in (\d+) miles/, (d, m) => (m * mile) / d / Math.PI], [/how many days is (\d+) million seconds/, (m) => (m * 1e6 * 365) / YEAR],
  [/^A pool is (\d+) feet long, (\d+) feet wide and (\d+) feet deep\. A cubic foot is about ([\d.]+) gallons, and a hose gives (\d+)/, (a, b, c, g, h) => (g * c * b * a) / (60 * h)], [/^A school of (\d+) students orders pizza, (\d+) slices .+ has (\d+) slices, and its box is (\d+) inches/, (n, s, p, t) => ((n * s) / p) * (t / 12)],
  [/packs of (\d+) sheets, and a pack is about (\d+) inches thick\. Someone prints (\d+) pages/, (k, t, n) => (n * t) / (2 * k * 12)], [/^A park is (\d+) feet by (\d+) feet\. .+ about (\d+) square feet/, (a, b, c) => (b / c) * a], [/truck is (\d+) feet long, (\d+) feet wide and (\d+) feet tall\. .+ boxes (\d+) inches/, (a, b, c, s) => ((a * 12) / s) * ((b * 12) / s) * ((c * 12) / s)],
  [/floor is (\d+) feet by (\d+) feet\. .+ (\d+) inches on each side/, (a, b, s) => ((a * 12) / s) * ((b * 12) / s)], [/bookcases are (\d+) feet long, with (\d+) shelves each, and there are (\d+) of them\. A book is about (\d+) inch/, (f, s, n, t) => (n * s * f * 12) / t],
  [/steps does it take to walk (\d+) miles/, (m) => (m * mile) / WIDE.step], [/shoulder to shoulder\. .+ to reach (\d+) miles/, (m) => (m * mile) / WIDE.shoulders], [/turning (\d+) today\. About how many hours/, (n) => (n * YEAR) / 3600], [/child turning (\d+) today\. About how many seconds/, (n) => n * YEAR],
]
/** Whether a guess's number is anywhere near what it's about. */
const FAIR: readonly (readonly [RegExp, number, number])[] = [
  [/about (\d+) haircuts a year/, 1, 30], [/haircut takes about (\d+) hours/, 0, 2], [/works about (\d+) hours a day/, 1, 14], [/work about (\d+) days a year/, 50, 365], [/school has about (\d+) students/, 50, 6000], [/school year has about (\d+) days/, 120, 250], [/about one student in (\d+)/i, 1, 30], [/eats (\d+) lunch/, 1, 2],
  [/shower takes about (\d+) minutes/, 1, 40], [/shower takes about (\d+) hours/, 0, 0.5], [/about (\d+) gallons a minute/, 1, 10], [/family has (\d+) people/, 2, 15], [/about (\d+) showers? a day/, 0, 3], [/ride about (\d+) miles an hour/, 4, 25], [/bike about (\d+) hours a day/, 1, 12], [/about (\d+) days a week/, 1, 7], [/about (\d+) weeks a year/, 10, 52],
  [/about (\d+) square feet of wall/, 200, 3000], [/about (\d+) classrooms/, 5, 300], [/covers about (\d+) square f/, 100, 1000], [/gets (\d+) coats/, 1, 5], [/There are about (\d+) students/, 50, 6000], [/about (\d+) million/, 0, 0], [/bus has about (\d+) seats/, 15, 100], [/about 3 out of every (\d+) students/i, 3, 100], [/about every (\d+) students/, 3, 60], [/about (\d+) adults for every student/, 0, 1],
  [/shelf holds about (\d+) books/, 8, 150], [/about (\d+) shelves/, 2, 12], [/about (\d+) bookcases/, 5, 2000], [/about (\d+) pages/, 40, 1500], [/about (\d+) screens/, 1, 30], [/about (\d+) movies a day/, 1, 12], [/About (\d+) people come/, 3, 700], [/buys about (\d+) bags/, 0, 3],
]
const fair = (c: string): boolean => { const s = tidy(c); for (const [re, lo, hi] of FAIR) { const m = re.exec(s); if (m) return Number(m[1]) >= lo && Number(m[1]) <= hi } if (/half an hour|half of the students|a third of them/.test(s)) return true; throw new Error(`no size for "${c}"`) }
/** Each claim, by what it says, checked with a sum of its own. */
const TRUE: readonly (readonly [RegExp, () => boolean])[] = [
  [/^A billion seconds is more than 25/, () => 1e9 / YEAR > 25], [/^A million seconds is about a year/, () => 1e6 * 3 > YEAR && YEAR * 3 > 1e6], [/^Walking 20 miles/, () => 20 * 365 >= Math.PI * 7926], [/^A million banknotes/, () => Math.abs(1e6 / 454 / 2000 - 1) < 0.3], [/^A stack of a million/, () => ((1e6 / 500) * 2) / mile > 1], [/^Kindergarten/, () => 13 * YEAR > 1e9],
  [/^A mile of pennies/, () => (mile / WIDE.pennies) * 0.01 < 2000], [/^A car at 65/, () => 65 * 24 * 365 * 10 >= 93e6], [/^One inch of rain on a football/, () => ((360 * 160) / 43560) * 27154 > 10000], [/^You could count out loud/, () => YEAR / 365 >= 1e6], [/^A tap that drips once/, () => YEAR > 1e7], [/^A mile of parked/, () => mile / (15 * 12) > 3000],
  [/^A town of 10000/, () => 10000 * 3 * 30 > 5e5], [/^Someone who sleeps/, () => 8 * 365 > 2000], [/^At 20 pages/, () => 20 * 365 >= 100 * 300], [/^The Atlantic, widening/, () => 80 / 12 > 50], [/^A class of 25/, () => 25 * 14 * YEAR > 1e9],
]
export const CHECK_FERMI: Readonly<Record<string, Checker>> = {
  'ma.s26.11': (prompt, _pic, choices) => {
    const s = tidy(prompt)
    if (s.includes('Which one is far off')) return pickOne(choices, (c) => !fair(c))
    if (s.startsWith('Each of these can be checked')) return every(which(s, (x) => { const t = TRUE.find(([re]) => re.test(x)); if (!t) throw new Error(`no sum for ${x}`); return t[1]() }))
    const coin = /how many (\w+) does it take to reach (a mile|(\d+) miles)\?/.exec(s)
    if (coin && coin[1] in WIDE) return about((Number(coin[3] ?? 1) * mile) / WIDE[coin[1]])
    const jam = /for (\d+) miles in (\w+) lanes?/.exec(s)
    if (jam) return about((Number(jam[1]) * said(jam[2]) * mile) / WIDE.car)
    const cover = /, (\d+) feet by (\d+)\. About how many (.+) would it take/.exec(s)
    if (cover) return about((Number(cover[1]) * Number(cover[2]) * 144) / FLAT[cover[3]])
    const old = /living (\w+) billion seconds/.exec(s)
    if (old) return about((said(old[1]) * 1e9) / YEAR)
    for (const [re, f] of rules) { const m = re.exec(s); if (m) return about(f(...m.slice(1).map(Number))) }
    throw new Error(`nothing estimates "${s}"`)
  },
}
