// The lines that solve strand 11's stories again, and strand 14's, for
// story.ts: the printed words, with # for a number, and a way to work it out
// that isn't the frame's. Heights are tried second by second, areas by trying
// widths, and jobs by adding up what's done. Test code only.

type Solution = string | ((...n: number[]) => number)
type Line = readonly [words: string, solution: Solution]

const tries = (most = 400): number[] => Array.from({ length: most + 1 }, (_, i) => i)
/** The one whole number that makes something true. */
function only(ok: (x: number) => boolean, most = 400): number { const hits = tries(most).filter(ok); if (hits.length !== 1) throw new Error(`${hits.length} numbers fit`); return hits[0] }
/** How high something is: −gt² + vt + s. */
const up = (g: number, v: number, s: number) => (t: number): number => s + v * t - g * t * t
/** When it's back at the ground, after the start. */
const lands = (g: number, v: number, s: number): number => only((t) => t > 0 && Math.abs(up(g, v, s)(t)) < 1e-9)
/** When it's highest, by trying, and how high that is. */
const peak = (g: number, v: number, s: number): number => tries().reduce((a, t) => (up(g, v, s)(t) > up(g, v, s)(a) ? t : a), 0)
const highest = (g: number, v: number, s = 0): number => Math.round(up(g, v, s)(peak(g, v, s)))
/** When it's exactly so high, going up and coming down. */
const level = (g: number, v: number, s: number, H: number): number[] => { const at = tries().filter((t) => Math.abs(up(g, v, s)(t) - H) < 1e-9); if (at.length !== 2) throw new Error('not twice'); return at }
const above = (g: number, v: number, s: number, H: number): number => { const [a, b] = level(g, v, s, H); return b - a }
/** The best whole number to pick. */
const best = (f: (x: number) => number, most = 400): number => tries(most).reduce((a, x) => (f(x) > f(a) ? x : a), 0)

/** The quadratic through three readings, at x. */
const through = (a: number, A: number, b: number, B: number, c: number, C: number, x: number): number => Math.round((A * (x - b) * (x - c)) / ((a - b) * (a - c)) + (B * (x - a) * (x - c)) / ((b - a) * (b - c)) + (C * (x - a) * (x - b)) / ((c - a) * (c - b)))
/** Through the first three of four readings a step apart, checked on the fourth. */
const fifth = (p: number, q: number, r: number, s: number): number => { if (through(1, p, 2, q, 3, r, 4) !== s) throw new Error('not a quadratic'); return through(1, p, 2, q, 3, r, 5) }
/** From its turn and one more reading: the reading on the other side is the same. */
const turned = (h: number, k: number, p: number, y: number, x: number): number => through(h, k, p, y, 2 * h - p, y, x)
const second = (p: number, q: number, r: number): number => r - 2 * q + p

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9
/** The whole time a job takes, where `done` says how much of it is done by then. */
const until = (done: (t: number) => number, most = 400): number => only((t) => same(done(t), 1), most)
const together = (...each: number[]): number => until((t) => each.reduce((s, a) => s + t / a, 0))
/** b alone, when a and b take t. */
const rest = (a: number, t: number): number => only((b) => b > 0 && same(t / a + t / b, 1))
/** The faster of two that are d apart and take t together. */
const faster = (d: number, t: number): number => only((x) => x > 0 && same(t / x + t / (x + d), 1))

export const S1109_LINES: readonly Line[] = [
  ['A ball is kicked straight up from the ground. .. is h = −16t² + #t. How many seconds is it in the air', (v) => lands(16, v, 0)],
  ['A fountain shoots a drop of water up out of a pool. After t seconds it is −5t² + #t', (v) => lands(5, v, 0)],
  ['A pine cone drops from a branch # feet up', (s) => lands(16, 0, s)],
  ['A model rocket leaves the ground at # feet per second. .. Its parachute', (v) => lands(16, v, 0)],
  ['throws a stone up, and it comes down into the river. .. is h = −16t² + #t + #', (v, s) => lands(16, v, s)],
  ['A set of keys is tossed up from a balcony, .. are −5t² + #t + #', (v, s) => lands(5, v, s)],
  ['A ball is thrown up at # feet per second from a roof # feet high', (v, s) => lands(16, v, s)],
  ['A rocket made from a bottle shoots straight up. .. is h = −16t² + #t', (v) => peak(16, v, 0)],
  ['A firework is set to burst at the very top .. is h = −16t² + #t', (v) => peak(16, v, 0)],
  ['throws a beanbag straight up, .. its height in meters is −5t² + #t + #', (v, s) => peak(5, v, s)],
  ['A ball rolls up a ramp, slows down, and rolls back. After t seconds it is −2t² + #t', (v) => peak(2, v, 0)],
  ['A tennis ball is hit straight up. .. is h = −16t² + #t + #', (v, s) => highest(16, v, s)],
  ['a T-shirt is launched straight up at # feet per second. .. is h = −16t² + ..t + #', (v, s) => highest(16, v, s)],
  ['A geyser throws water into the air. .. is −5t² + #t', (v) => highest(5, v)],
  ['A stone arch in a park is as high as −x² + #x', (v) => highest(1, v)],
  ['In a video game, things fall slowly. .. is −t² + #t + #', (v, s) => highest(1, v, s)],
  ['A small rocket goes up from a field. .. is h = −16t² + #t. A camera can see it only while it’s more than # feet up', (v, H) => above(16, v, 0, H)],
  ['sees a ball go up past a window, .. is h = −16t² + #t + #, and the window is # feet up', (v, s, H) => level(16, v, s, H)[1]],
  ['A flare is lit .. it is −5t² + #t + # meters above the water. A ship can see it while it’s more than # meters up', (v, s, H) => above(5, v, s, H)],
  ['gets stuck in a tree .. was h = −5t² + #t, and it’s stuck # meters up', (v, H) => level(5, v, 0, H)[1]],
  ['A tunnel’s roof is −x² + #x feet high, x yards from its left wall. A truck with a tall load needs # feet', (v, H) => above(1, v, 0, H)],
  ['A garden is # feet longer than it is wide. It covers # square feet', (d, A) => only((w) => w * (w + d) === A)],
  ['A mural covers # square feet of a wall. Its height is # feet less than its length', (A, d) => only((l) => l > d && l * (l - d) === A)],
  ['A sail is a triangle. It is # feet taller than it is wide at the bottom, and it takes # square feet', (d, A) => only((w) => (w * (w + d)) / 2 === A)],
  ['A patio is twice as long as it is wide. It takes # square', (A) => only((w) => w * w * 2 === A)],
  ['A patio is # times as long as it is wide. It takes # square', (k, A) => only((w) => w * w * k === A)],
  ['A square sandbox is made # feet longer on every side, .. it covers # square feet', (d, A) => only((s) => (s + d) * (s + d) === A)],
  ['A field for a tournament has to cover # square yards. Its length has to be # yards more', (A, d) => only((w) => w * (w + d) === A)],
  ['The floor of a stage is a rectangle of # square meters. From front to back it is # meters less', (A, d) => only((w) => w * (w + d) === A)],
  ['A ladder # feet long leans on a wall. Its top is # feet higher', (c, d) => only((x) => x * x + (x + d) * (x + d) === c * c)],
  ['There are # feet of fence for a rectangular dog run', (p) => { const w = best((x) => x * (p / 2 - x)); return w * (p / 2 - w) }],
  ['A farmer has # meters of fence for a rectangular field beside a straight river', (p) => { const w = best((x) => x * (p - 2 * x)); return w * (p - 2 * w) }],
  ['A strip of metal # centimeters wide is bent up', (w) => best((x) => x * (w - 2 * x))],
  ['A play sells # tickets at # each. For every dollar added to the price, # fewer people come', (n, p, k) => p + best((x) => (p + x) * (n - k * x))],
  ['Two numbers add up to #. They are picked so that they multiply', (s) => { const x = best((y) => y * (s - y)); return x * (s - x) }],
  ['A photo is # inches by # inches. With a mat of the same width on every side, it covers #', (w, l, A) => only((x) => (w + x + x) * (l + x + x) === A)],
  ['A pool # feet wide and # feet long has a path of the same width all around it. The pool and the path together cover #', (w, l, A) => only((x) => (w + x + x) * (l + x + x) === A)],
  ['A room is # feet by # feet. A rug of # square feet', (w, l, A) => only((x) => 2 * x < w && (w - x - x) * (l - x - x) === A)],
  ['A quilt’s middle is # feet by # feet. Its maker has # square feet', (w, l, B) => only((x) => 2 * x * w + 2 * x * l + 4 * x * x === B)],
  ['A parking lot for bikes is # meters by # meters. .. now it covers #', (w, l, A) => only((x) => (w + x) * (l + x) === A)],
  ['A box with no lid is made from a square of cardboard. A #-inch square is cut from each corner, .. holds # cubic', (c, V) => only((s) => s > 2 * c && c * (s - 2 * c) * (s - 2 * c) === V)],
]

export const S1112_LINES: readonly Line[] = [
  ['Each picture in a tile pattern .. The first four take #, #, # and # tiles', fifth],
  ['A ball rolls down a ramp, .. After 1, 2, 3 and 4 seconds, that’s #, #, # and #', fifth],
  ['At 10, 20, 30 and 40 miles per hour, a car needs about #, #, # and #', fifth],
  // Every pair of teams, counted.
  ['every team plays every other team once. .. How many games is it with # teams', (n) => tries(n).reduce((s, k) => s + Math.max(0, k - 1), 0)],
  ['A new song’s plays go up .. it had #, #, # and # plays', fifth],
  ['Cans are stacked against a wall, .. 1, 2, 3 and 4 rows take #, #, # and # cans', fifth],
  ['prices for square windows .. cost #, #, # and #', fifth],
  ['A moving bike speeds up. After 1, 2, 3 and 4 seconds it has gone #, #, # and #', second],
  ['A rink counted its skaters for four weeks: #, #, # and #', second],
  ['A spiral of beads .. After 1, 2, 3 and 4 turns it has #, #, # and #', second],
  ['A sensor reads the same height for a small rocket # seconds and # seconds', (a, b) => only((x) => x - a === b - x)],
  ['A sensor reads the same height for a small rocket # second and # seconds', (a, b) => only((x) => x - a === b - x)],
  ['the same profit on a day when lemonade is # as when it’s #', (a, b) => only((x) => x - a === b - x)],
  ['A bird sits on it # feet from the left end, and another sits at the same height, # feet', (a, b) => only((x) => x - a === b - x)],
  ['A baker tries many oven settings, .. At # and # degrees', (a, b) => only((x) => x - a === b - x)],
  ['A car gets the same distance from a gallon at # miles per hour as at #', (a, b) => only((x) => x - a === b - x)],
  ['A jet of water follows a parabola. Its highest point is # inches up, # feet from the nozzle. It’s # inches up at # f.. How many inches up is it #', (k, h, y, p, x) => turned(h, k, p, y, x)],
  ['how warm a tent is overnight. It’s coldest # hours after sunset, at # degrees. At # hours after sunset it’s # degrees. .. at # hour', (h, k, p, y, x) => turned(h, k, p, y, x)],
  ['how warm a tent is overnight. It’s coldest # hours after sunset, at # degrees. One hour after sunset it’s # degrees. .. at # hour', (h, k, y, x) => turned(h, k, 1, y, x)],
  ['A shop makes the most from its mugs at # each: # a month. At #, it makes #. .. at #', (h, k, p, y, x) => turned(h, k, p, y, x)],
  ['The rope rail of a footbridge .. It’s lowest # feet along, # inches above the path. At # f.. along, it’s # inches above it. How many inches above the path is it #', (h, k, p, y, x) => turned(h, k, p, y, x)],
  ['people who slept # hours got the best scores on a puzzle, # on average. At # hours, the average was #. .. for # hours', (h, k, p, y, x) => turned(h, k, p, y, x)],
  ['how much water is in a bucket: # ounces at the start, # after 1 minute and # after 2 minutes', (a, b, c) => second(a, b, c) / 2],
  ['A plant’s height fits .. It was # millimeters tall when it was planted, # after a week and # after two', (a, b, c) => second(a, b, c) / 2],
  ['Making signs costs # for 1 sign, # for 2 and # for 3', (a, b, c) => second(a, b, c) / 2],
  ['A model train speeds up along a track. It’s #, # and # centimeters', (a, b, c) => second(a, b, c) / 2],
  ['A camera reads the height of a ball: # feet at the start, # feet after # second and # feet after # seconds. .. after # seconds?', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A camera reads the height of a ball: # feet at the start, # feet after # seconds and # feet after # seconds. .. after # seconds?', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A new website had # visitors in week 0, # in week # and # in week #. .. for week #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A tank drains more and more slowly, .. It has # liters at first, # after # minute and # after # minutes. How many liters are left after #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A tank drains more and more slowly, .. It has # liters at first, # after # minutes and # after # minutes. How many liters are left after #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['Shipping a crate costs # plus .. It’s # in all for # foot and # for # feet. .. What does it cost for #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['Shipping a crate costs # plus .. It’s # in all for # feet and # for # feet. .. What does it cost for #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A colony covers # square millimeters at noon. After # hour it covers #, and after # hours #. .. after #', (c, p, y, q, z, x) => through(0, c, p, y, q, z, x)],
  ['A colony covers # square millimeters at noon. After # hours it covers #, and after # hours #. .. after #', (c, p, y, q, z, x) => through(0, c, p, y, q, z, x)],
  ['how loud a fan reads on a meter. .. the meter says #. It says # at # yard and # at # yards. .. at #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['how loud a fan reads on a meter. .. the meter says #. It says # at # yards and # at # yards. .. at #', (c, y, p, z, q, x) => through(0, c, p, y, q, z, x)],
  ['A parabola-shaped arch is # feet wide at the ground. It’s # inches high at a spot # f', (w, y, p) => through(0, 0, w, 0, p, y, w / 2)],
  ['A band sells shirts. It makes nothing at 0, and nothing at #, .. At # it makes #', (w, p, y) => through(0, 0, w, 0, p, y, w / 2)],
  ['A cricket’s jump is a parabola # centimeters long. The cricket is # millimeters off the ground when it has gone # centimeter.. How many millimeters up is it when it has gone #', (w, y, p, x) => through(0, 0, w, 0, p, y, x)],
  ['A river is # meters wide, .. It’s # centimeters deep # meter', (w, y, p) => through(0, 0, w, 0, p, y, w / 2)],
]

export const S1410_LINES: readonly Line[] = [
  ['It takes .. # hours to paint a fence alone. It takes .. # hours', together],
  ['One printer can print a yearbook in # minutes. Another one needs # minutes', together],
  ['The hot tap fills a tub in # minutes, and the cold tap fills it in #', together],
  ['can put away all the chairs in # minutes. .. takes # minutes', together],
  ['The riding mower cuts a field in # minutes. The push mower takes # minutes', together],
  ['A pool has two drains. With only the big one open, it’s empty in # hours, and with only the small one, in #', together],
  ['A computer can finish a video in # minutes. A second computer would take # minutes', together],
  ['Three pumps empty a flooded basement. Alone, they would take #, # and # hours', together],
  ['can weed # of a garden, and .. can weed # of it', '1 ÷ (A + B)'],
  ['would finish a mural in # hours and .. in #. They work on it together for # hours', 'C × (1/A + 1/B)'],
  ['A big pipe fills a water tank in # hours, and a small one fills it in #. .. both run for # hours', '1 − C × (1/A + 1/B)'],
  ['washes # plates a minute and .. washes #. There are # plates', (a, b, n) => only((t) => a * t + b * t === n)],
  ['Painting a room takes .. # hours alone. With .. helping the whole time, it takes # hours', rest],
  ['Two pipes fill a fish pond in # minutes. The first one alone would need # minutes', (t, a) => rest(a, t)],
  ['Two robots sort a day’s packages in # minutes. .. did it all in # minutes', (t, a) => rest(a, t)],
  ['One machine picks a field of corn in # hours. .. with both the field is done in # hours', rest],
  ['A town’s snow plow clears the main roads in # hours. .. the roads are clear in # hours', rest],
  ['have finished half of a puzzle in # minutes. .. would need # minutes for the whole puzzle', (t, a) => only((b) => b > 0 && same(t / a + t / b, 1 / 2))],
  ['A sink fills in # minutes with the drain closed. A full sink drains in # minutes', (a, b) => until((t) => t / a - t / b)],
  ['A pump used to fill a tank in # hours. Now the tank leaks, and it takes # hours', (a, c) => only((e) => e > 0 && same(c / a - c / e, 1))],
  ['An empty phone charges fully in # minutes if it’s left alone. .. would drain a full battery in # minutes', (a, b) => only((t) => same(t / a - t / b, 1), 1000)],
  ['Workers can pile up a load of sand in # minutes. The conveyor belt .. in # minutes', (a, b) => until((t) => t / a - t / b)],
  ['can stock a store’s shelves in # hours, and .. can in #. .. works alone for # hour', (a, b, h) => until((t) => (h + t) / a + t / b)],
  ['An empty tank fills in # minutes from one valve, or in # from another. .. opened # minute', (a, b, h) => until((t) => t / a + (t - h) / b)],
  ['Sorting a pile of books would take .. # hours or .. # hours. They work together for # hour', (a, b, h) => until((t) => h / a + (h + t) / b)],
  ['One copier does a job in # minutes, and another does it in #. .. switched on # minute', (a, b, h) => until((t) => (h + t) / a + t / b)],
  ['A new oven bakes a day’s bread twice as fast as the old one. With both going, it takes # hours', (t) => only((x) => x > 0 && same(t / x + (2 * t) / x, 1))],
  ['One garden hose takes # times as long as another to fill a wading pool. .. full in # minutes', (k, t) => only((x) => x > 0 && same(t / x + t / (k * x), 1))],
  ['A new machine fills an order # minute.. faster than the old one does. Running both, the order is done in # minutes', faster],
  ['Raking the leaves alone takes .. # minute.. longer .. Together they need # minutes', (d, t) => faster(d, t) + d],
  ['Two diggers can clear a ditch in # hours. The small one would take # hour', (t, d) => faster(d, t)],
  ['A small truck needs # hour.. longer than a large one .. gone in # hours', (d, t) => faster(d, t) + d],
]
