// The story lines of 25.11 and 25.12, read by check/story.ts: what a printed
// story says, and another way to its answer. Nothing here takes a derivative.
// For the best, every size is tried, closer and closer. For a rate, the story
// is run for a moment and measured before and after. Test code only.

type Line = readonly [words: string, solution: string | ((...n: number[]) => number)]
type Go = (x: number) => number

const whole = (x: number): number => { const y = Math.round(x); if (Math.abs(x - y) > 1e-4 * Math.max(1, Math.abs(y))) throw new Error(`${x} isn't whole`); return y }

// ---------- the best ----------

/** Where f is highest from lo to hi: a thousand tries, then a thousand around the best one, and again. */
function where(f: Go, lo: number, hi: number): number {
  let a = lo, b = hi, best = lo
  for (let pass = 0; pass < 4; pass++) {
    const d = (b - a) / 1000
    let top = -Infinity
    for (let i = 1; i < 1000; i++) { const x = a + i * d, y = f(x); if (y > top) { top = y; best = x } }
    // At an end, there's no top or bottom to find.
    if (pass === 0 && (best - a < 1.5 * d || b - best < 1.5 * d)) throw new Error('the best is at an end')
    a = best - 2 * d; b = best + 2 * d
  }
  return best
}
const best = (f: Go, lo: number, hi: number): number => whole(where(f, lo, hi))
const most = (f: Go, lo: number, hi: number): number => whole(f(where(f, lo, hi)))
const least = (f: Go, lo: number, hi: number): number => whole(f(where((x) => -f(x), lo, hi)))
const lowest = (f: Go, lo: number, hi: number): number => best((x) => -f(x), lo, hi)

/** The rule a story prints, −ax² + bx + c or ax² − bx + c, with a left out when it's 1. Where a is never 1, only the first of the two lines is kept, and where it always is, only the second. */
const hill = (before: string, after: string, find: (f: Go, hi: number) => number, c = true): Line[] => [
  [`${before}−#x² + #x${c ? ' + #' : ''}${after}`, (a, b, k = 0) => find((x) => k + b * x - a * x * x, b / a)],
  [`${before}−x² + #x${c ? ' + #' : ''}${after}`, (b, k = 0) => find((x) => k + b * x - x * x, b)],
]
const bowl = (before: string, after: string, find: (f: Go, hi: number) => number): Line[] => [
  [`${before} #x² − #x + #${after}`, (a, b, k) => find((x) => k - b * x + a * x * x, b / a)],
  [`${before} x² − #x + #${after}`, (b, k) => find((x) => k - b * x + x * x, b)],
]
const top = (f: Go, hi: number) => best(f, 0, hi), high = (f: Go, hi: number) => most(f, 0, hi)
const dip = (f: Go, hi: number) => lowest(f, 0, hi), low = (f: Go, hi: number) => least(f, 0, hi)

const wall = (f: number): Go => (x) => x * (f - 2 * x)
const pens = (f: number): Go => (x) => (x * (f - 3 * x)) / 2
/** Every price from 1 dollar up, one at a time. */
const price = (p: number, n: number, d: number, k: number): number => { let at = 0, sum = 0, ties = 0; for (let c = 1; c < 400; c++) { const sold = n + k * ((c - p) / d), money = c * sold; if (sold > 0 && money > sum) { at = c; sum = money; ties = 0 } else if (money === sum) ties++ } if (ties) throw new Error('two prices tie'); return at }

export const LINES_2511: readonly Line[] = [
  ...hill('key rings that cost x dollars each bring in ', ' dollars in all. What price', top, false),
  ...hill('A model rocket goes straight up. After x seconds it’s about ', ' meters high', top, false).slice(0, 1),
  ...hill('hits a tennis ball straight up. It’s about ', ' meters high after x seconds. How many meters up', high).slice(0, 1),
  ...hill('Water from a fountain.. the water is ', ' feet up. How many feet up is the top', high),
  ...hill('Water from a fountain.. the water is ', ' feet up. How many feet up is the top', high, false),
  ...hill('A band puts out a song. In week x it’s played about ', ' thousand times. In which week', top),
  ...bowl('a greenhouse is at', ' degrees Fahrenheit x hours after midnight. How many degrees is it at its coldest', low).slice(1),
  ...bowl('Flying at x meters a second, a drone uses', ' watts of power. How many meters a second', dip),
  ...bowl('A string of lights.. it’s', ' feet above the ground. How many feet up is its lowest', low).slice(1),
  ...bowl('When a shop prints x posters at a time, each one costs', ' cents to make. How many posters', dip),
  ...hill('At x hours after it opens, a pool has about ', ' people in it. How many people are there when it’s busiest', high),
  ...hill('A small ferry takes in ', ' dollars a day when a ride costs x dollars. How many dollars a day does it take in at the best price', high, false).slice(0, 1),
  ...hill('With x plants in a row, the row gives ', ' beans. How many plants', top, false),
  ...bowl('A bike rolls with the least drag.. gives a drag of', '. How many pounds per square inch', dip),
  ...hill('holding a button for x seconds scores ', ' points. .. What is the most points', high),
  ...bowl('A trail dips down into a valley.. it’s', ' feet above the sea. How many miles along', dip).slice(0, 1),
  ...hill('A team tests its robot’s motor.. it puts out ', ' watts of power. How many watts is the most', high, false),

  ['has # feet of fence for a chicken run. One side is a barn wall', (f) => most(wall(f), 0, f / 2)],
  ['A theater ropes off space.. It has # meters of rope for the three open sides', (f) => best(wall(f), 0, f / 2)],
  ['A farm fences a field along a straight river. The river side needs no fence. There are # yards of fence', (f) => best((y) => (y * (f - y)) / 2, 0, f)],
  ['At an animal shelter, # feet of fence go around two pens', (f) => most(pens(f), 0, f / 3)],
  ['A community garden is a rectangle split in two.. have # meters of edging', (f) => best(pens(f), 0, f / 3)],
  ['A sheet of metal # centimeters wide is bent into a rain gutter', (f) => best(wall(f), 0, f / 2)],
  ['A drama club sells # tickets when they cost #. For every dollar more, it sells # fewer', (n, p, k) => price(p, n, 1, -k)],
  ['A beach rents out # kayaks a day at # each. For every dollar off the price, # more', (n, p, k) => price(p, n, 1, -k)],
  ['An orchard with # trees gets # apples from each.. makes each one give # fewer', (p, n, k) => price(p, n, 1, -k)],
  ['makes a tray from a square of cardboard # centimeters wide', (s) => best((x) => x * (s - 2 * x) ** 2, 0, s / 2)],
  ['square baking pans from metal sheets # inches wide', (s) => most((x) => x * (s - 2 * x) ** 2, 0, s / 2)],
  ['A mail service takes a box if its length plus the distance around it is # inches or less', (L) => best((x) => x * x * (L - 4 * x), 0, L / 4)],
  ['A window in a train station is an arch. At x feet from its middle, its top is # − x² feet above the sill', (c) => most((x) => 2 * x * (c - x * x), 0, Math.sqrt(c))],
  ['Under a sloping roof, the ceiling is # feet high at one wall. It drops # f.. for every foot away', (h, k) => most((x) => x * (h - k * x), 0, h / k)],

  ['A goat pen needs # square feet. One side is a stone wall', (A) => least((x) => 2 * x + A / x, 0.5, A)],
  ['A park wants a picnic spot.. with an area of # square meters', (A) => least((x) => 2 * (x + A / x), 0.5, A)],
  ['A wooden crate has a square bottom, four sides and no lid. It has to hold # cubic inches', (W) => lowest((x) => x * x + 4 * x * (W / (x * x)), 0.5, 40)],
  ['A glass fish tank with a square bottom and no top has to hold # cubic inches', (W) => least((x) => x * x + 4 * x * (W / (x * x)), 0.5, 60)],
  ['A poster has # square inches of print. .. # inch.. on the left and right, and # inch.. at the top and bottom', (A, a, b) => lowest((x) => (x + 2 * a) * (A / x + 2 * b), 0.5, A)],
  ['a delivery boat’s fuel costs #x dollars for each trip, and its crew costs # dollars divided by x', (a, b) => lowest((x) => a * x + b / x, 0.5, 100)],
  ['a delivery boat’s fuel costs x dollars for each trip, and its crew costs # dollars divided by x', (b) => lowest((x) => x + b / x, 0.5, 100)],
  ['A shop sells # sketchbooks a year. Each order it places costs #, .. storage comes to #x dollars', (n, K, h) => lowest((x) => h * x + (n / x) * K, 1, n)],
  ['A shop sells # sketchbooks a year. Each order it places costs #, .. storage comes to x dollars', (n, K) => lowest((x) => x + (n / x) * K, 1, n)],
  // Over π, so that it's only numbers.
  ['A round can has to hold #π cubic centimeters', (W) => lowest((x) => 2 * x * x + 2 * x * (W / (x * x)), 0.5, 40)],
]

// ---------- how fast ----------

/** How fast something goes at time 0, from what it is a moment before and a moment after. */
const rate = (f: Go, dt = 1e-4): number => whole((f(dt) - f(-dt)) / (2 * dt))
/** The rate that makes `made(rate)` come out at `wanted`, tried from 0 up and halved in on. */
const speed = (made: (r: number) => number, wanted: number): number => { let lo = 0, hi = 1000; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (made(m) < wanted) lo = m; else hi = m } return whole(lo) }
const slow = (f: Go, dt = 1e-5): number => (f(dt) - f(-dt)) / (2 * dt)
/** The third side, by feel: the length that closes the triangle. */
const leg = (z: number, y: number): number => { let lo = 0, hi = z; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.hypot(m, y) < z) lo = m; else hi = m } return lo }
/** One leg stays and the other grows. */
const away = (x: number, y: number, r: number): number => rate((t) => Math.hypot(x + r * t, y))
const cone: Go = (x) => (x * x * x) / 3, ball: Go = (x) => (4 / 3) * x ** 3
/** Where the light's straight line over a walker's head meets the ground: a step along for each bit of drop. */
const tip = (L: number, p: number, x: number): number => (x * L) / (L - p)

export const LINES_2512: readonly Line[] = [
  ['A square patch of moss.. Each side gets # inches longer every month.. when its sides are # inches', (r, x) => rate((t) => (x + r * t) ** 2)],
  ['A salt crystal grows as a cube. Its edges get # millimeters longer every week.. when its edges are # millimeters', (r, x) => rate((t) => (x + r * t) ** 3)],
  ['A stone drops into a pond. The ripple’s radius grows by # feet every second. When the radius is # feet', (r, x) => rate((t) => (x + r * t) ** 2)],
  ['Making x chairs a day costs a workshop #x² + #x dollars. Every week, it makes # more a day than the week before. When it makes # chairs', (a, b, r, x) => rate((t) => a * (x + r * t) ** 2 + b * (x + r * t))],
  ['Making x chairs a day costs a workshop x² + #x dollars. Every week, it makes # more a day than the week before. When it makes # chairs', (b, r, x) => rate((t) => (x + r * t) ** 2 + b * (x + r * t))],
  ['a car needs about x²/20 feet to brake to a stop. It’s speeding up by # miles per hour every second.. at # miles per hour', (r, x) => rate((t) => (x + r * t) ** 2 / 20)],
  ['a small wind turbine makes #x³ watts. The wind picks up by # meters a second every hour.. when x is #', (a, r, x) => rate((t) => a * (x + r * t) ** 3)],
  ['a small wind turbine makes x³ watts. The wind picks up by # meters a second every hour.. when x is #', (r, x) => rate((t) => (x + r * t) ** 3)],
  ['spins pizza dough into a circle. Its radius grows by # centimeters every minute. When the radius is # centimeters', (r, x) => rate((t) => (x + r * t) ** 2)],
  ['The radius of a soap bubble grows by # centimeters every second.. When x is #, the bubble', (r, x) => rate((t) => ball(x + r * t))],
  ['A cube of ice melts evenly on all six faces. Its edges get # millimeters shorter every minute.. when its edges are # millimeters', (r, x) => rate((t) => -6 * (x - r * t) ** 2)],
  ['a video channel earns about x² + #x dollars a month. It gains # thousand followers every month. When it has # thousand', (b, r, x) => rate((t) => (x + r * t) ** 2 + b * (x + r * t))],
  ['A cart rolling at x meters a second has #x² joules of energy. It speeds up by # meters a second every second.. when x is #', (a, r, x) => rate((t) => a * (x + r * t) ** 2)],
  ['A square garden x feet wide costs #x² + #x dollars a year to look after. A town makes it # feet wider every year. When it’s # feet', (a, b, r, x) => rate((t) => a * (x + r * t) ** 2 + b * (x + r * t))],
  ['A square garden x feet wide costs x² + #x dollars a year to look after. A town makes it # feet wider every year. When it’s # feet', (b, r, x) => rate((t) => (x + r * t) ** 2 + b * (x + r * t))],
  ['A pine tree with a trunk x inches wide has about #x² pounds.. The trunk gets # inches wider every ten years.. when the trunk is # inches', (a, r, x) => rate((t) => a * (x + r * t) ** 2)],
  ['stretches a square photo on a screen. Each side grows by # pixels every second.. when its sides are # pixels', (r, x) => rate((t) => (x + r * t) ** 2)],
  ['Workers dig a square pit # feet deep.. Each side gets # feet longer every day.. when it’s # feet wide', (a, r, x) => rate((t) => a * (x + r * t) ** 2)],
  ['the air pushes back on a cyclist with about x²/4 newtons. The cyclist speeds up by # meters a second every minute.. when x is #', (r, x) => rate((t) => (x + r * t) ** 2 / 4)],

  ['A ladder # feet long leans on a wall. Its foot is pulled straight away from the wall at # feet a minute.. when the foot is # feet', (z, r, x) => rate((t) => -leg(z, x + r * t))],
  ['Two hikers left the same camp. One is # miles east of it and walks on east at # miles per hour. The other is # miles north and walks on north at #', (x, a, y, b) => rate((t) => Math.hypot(x + a * t, y + b * t))],
  ['A plane flies level, # miles up, at # miles per hour.. when it’s # miles from it', (y, r, z) => away(leg(z, y), y, r)],
  ['flies a kite that stays # feet above.. straight away at # feet a second.. when # feet are out', (y, r, z) => away(leg(z, y), y, r)],
  ['A boat is pulled in to a dock by a rope.. a ring # feet higher up, and it’s wound in at # feet a minute.. when # feet of rope', (y, r, z) => rate((t) => -leg(z - r * t, y))],
  ['A balloon rises straight up at # meters a minute.. films it from # meters away.. when it’s # meters up', (r, y, x) => away(x, y, r)],
  ['A glass elevator comes down the outside of a tower at # feet a second.. on the ground, # feet from.. when it’s # feet up', (r, y, x) => rate((t) => -Math.hypot(x - r * t, y))],
  ['One cyclist rides toward a crossing at # miles per hour and is # miles west of it. Another rides away from it at # miles per hour and is # miles north', (a, x, b, y) => rate((t) => Math.hypot(x - a * t, y + b * t))],
  ['A ship sails in a straight line at # miles per hour. At its closest, it was # miles from a lighthouse, and it has gone # miles', (r, y, x) => away(x, y, r)],
  ['A beam # inches long leans in the corner of a room. A jack pushes its top straight up the wall at # inches a minute.. when the top is # inches', (z, r, x) => rate((t) => -leg(z, x + r * t))],
  ['Two drones took off from the same spot. One is # feet up and rising at # feet a second. The other hovers low, # feet away, and flies on at # feet', (x, a, y, b) => rate((t) => Math.hypot(x + a * t, y + b * t))],
  ['drags the corner of a window on a screen. It’s # pixels wide and # pixels tall. The width grows by # pixels a second and the height by #', (x, y, a, b) => rate((t) => Math.hypot(x + a * t, y + b * t))],
  ['A robot rolls along a straight wall at # centimeters a second. A sensor sits # centimeters out.. when they’re # centimeters apart', (r, y, z) => { const x = leg(z, y); return rate((t) => -Math.hypot(x - r * t, y)) }],
  ['A small submarine dives straight down at # feet a minute. A boat waits # feet from.. when it’s # feet down', (r, y, x) => away(x, y, r)],

  ['A drop of oil spreads over water in a circle. Its area grows by #π square millimeters.. when the radius is # millimeters', (a, x) => speed((r) => slow((t) => (x + r * t) ** 2), a)],
  ['A pump blows up a round balloon with #π cubic inches of air a minute.. when x is #', (a, x) => speed((r) => slow((t) => ball(x + r * t)), a)],
  ['Water runs into a tank shaped like a cone with its point down.. It comes in at #π cubic feet an hour.. when it’s # feet deep', (a, x) => speed((r) => slow((t) => cone(x + r * t)), a)],
  ['Sand falls into a pile shaped like a cone.. The pile gets # feet taller every hour.. when it’s # feet tall', (r, x) => rate((t) => cone(x + r * t))],
  ['A street light is # feet up. .. is # feet tall and walks straight away from it at # feet a second', (L, p, r) => rate((t) => tip(L, p, 12 + r * t) - (12 + r * t))],
  ['jogs straight away from a lamp that’s # feet up, at # feet a second. .. is # feet tall', (L, r, p) => rate((t) => tip(L, p, 12 + r * t))],
  ['A banner on a screen is # inches wide and # inches tall. Its width is growing by # inches a second, and its height is shrinking by #', (x, y, a, b) => rate((t) => (x + a * t) * (y - b * t))],
  ['Air is squeezed in a pump.. Right now it’s # pounds per square inch and # cubic inches, and the volume shrinks by #', (p, v, q) => rate((t) => (p * v) / (v - q * t))],
  ['A trough is # feet long.. Water runs in at # cubic feet an hour.. when it’s # f', (L, a, x) => speed((r) => slow((t) => (L * (x + r * t) ** 2) / 2), a)],
  ['A cube of ice melts evenly, so it stays a cube. It loses # cubic centimeters every hour.. when they’re # centimeters', (a, x) => speed((r) => slow((t) => -((x - r * t) ** 3)), a)],
  ['presses a lump of clay.. its radius is # centimeters and growing by # centimeter.. a second, and it’s # millimeters thick', (x, q, h) => rate((t) => -(x * x * h) / (x + q * t) ** 2)],
]
