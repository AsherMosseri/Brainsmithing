// The story lines of 12.10, 13.02 and 13.11, read by check/story.ts: what a
// printed story says, and how to work it out. Rules are followed with loops and
// tries, a step at a time, and money grows one period after another, so that no
// line repeats its frame's own way. Test code only.

import { frac, type Frac } from '../../frac.ts'

type Line = readonly [words: string, solution: string | ((...n: number[]) => number | Frac)]

/** The one whole number that makes it so. */
const seek = (ok: (k: number) => boolean, most = 2000) => { const fit = Array.from({ length: most + 1 }, (_, i) => i).filter(ok); if (fit.length !== 1) throw new Error(`${fit.length} numbers fit`); return fit[0] }
/** b, and a more n times. */
const plus = (a: number, b: number, n: number) => { let x = b; for (let i = 0; i < n; i++) x += a; return x }
/** What's left of b when a is taken n times. */
const less = (a: number, b: number, n: number) => plus(-a, b, n)
const twice = (a: number, n: number) => { let x = a; for (let i = 0; i < n; i++) x += x; return x }
/** Games or handshakes, one newcomer at a time. */
const pairs = (n: number) => { let all = 0; for (let i = 1; i < n; i++) all += i; return all }
/** A fall: 16 feet, then 48, 80, 112, 32 more in each second. */
const fall = (n: number) => { let far = 0; for (let i = 0; i < n; i++) far += 16 + 32 * i; return far }

export const LINES_1210: readonly Line[] = [
  ['A fair costs C(x) = #x + # dollars.. goes on # rides', plus],
  ['A spring hangs from a hook. With n marbles in the cup at its end, it’s L(n) = #n + # millimeters long.. with # marbles', plus],
  ['A plug is pulled out of a tank. After t minutes the tank holds V(t) = # − #t gallons.. after # minutes', (b, a, n) => less(a, b, n)],
  ['A bus is on its way to the coast. After t hours it still has d(t) = # − #t miles to go.. after # hours', (b, a, n) => less(a, b, n)],
  ['A square picture is x inches wide. With its frame, it covers A(x) = (x + #)² square inches of wall.. if the picture is # inches wide', '(A + B) × (A + B)'],
  ['A stone falls off a high cliff. After t seconds it has fallen d(t) = 16t² feet.. after # seconds', fall],
  ['A drop of dough has yeast cells in it. After h hours there are N(h) = #(2)^h of them.. after # hours', twice],
  ['At a meeting of n people, everyone shakes hands with everyone else once.. with # people', pairs],
  ['turns x degrees Celsius into degrees Fahrenheit. In France, a sign by a pool says # degrees', '32 + A × 9 ÷ 5'],
  ['A print shop charges P(x) = #x + # dollars for x posters. A school orders # of them', plus],
  ['Joining a gym and going for m months costs C(m) = #m + # dollars. So far .. has paid #.', (a, b, z) => seek((n) => plus(a, b, n) === z, 60)],
  ['Water runs out of a pool. After t minutes the pool holds V(t) = # − #t gallons. After how many minutes does it hold # gallons', (b, a, z) => seek((n) => less(a, b, n) === z, 60)],
  ['finds that a canyon is # feet deep where a bridge crosses it', (z) => seek((n) => fall(n) === z, 60)],
  ['A square mirror is x inches wide. With its frame, it covers A(x) = (x + #)² square inches, and it was made to cover #', (b, z) => seek((n) => (n + b) * (n + b) === z)],
  ['A dish has bacteria in it. After h hours there are N(h) = #(2)^h of them.. After how many hours are there #', (a, z) => seek((n) => twice(a, n) === z, 20)],
  ['In a chess club with n players, everyone plays everyone else once.. this year there were #', (z) => seek((n) => n > 1 && pairs(n) === z, 60)],
  ['A candle that has burned for t hours is h(t) = # − #t centimeters tall', (b, a) => { let t = 0; while (less(a, b, t + 1) >= 0) t++; return t }],
  ['turns x degrees Celsius into degrees Fahrenheit. A weather app shows only Fahrenheit. .. when the app shows #', (f) => seek((c) => 32 * 5 + 9 * c === 5 * f)],
  ['A van uses g(x) = x/20 gallons of gas to go x miles. That gas costs c(g) = #g dollars for g gallons.. for # miles', (c, d) => { let left = d, cost = 0; while (left > 0) { left -= 20; cost += c } return cost }],
  ['At a distance of d feet, a projector’s square picture is w(d) = d/2 feet wide.. at a distance of # feet', 'A ÷ 2 × A ÷ 2'],
  ['A coupon turns a price of x dollars into f(x) = x − #.. a jacket priced at #', '(B − A) × 4 ÷ 5'],
  ['A gift card turns a price of x dollars into f(x) = x − #.. a tent priced at #', 'B × 3 ÷ 5 − A'],
  ['a stand sells s(t) = 2t − 100 cups of lemonade. Selling s cups earns m(s) = #s − # dollars after costs.. when it’s # degrees', '(C + C − 100) × A − B'],
  ['Dough with x cups of flour makes b(x) = #x cookies.. with # cups of flour', (a, n) => { let left = plus(a, 0, n), full = 0; while (left >= 6) { left -= 6; full++ } return left ? NaN : full }],
  ['For a time-lapse, a camera takes n(h) = #h photos in h hours.. from # hours', 'B × (A ÷ 30)'],
  ['Making x robot kits costs C(x) = #x + # dollars. Selling them brings in R(x) = #x dollars', 'C × x − A × x − B'],
  ['At a distance of d feet, a lamp lights a square patch that’s w(d) = #d feet wide', 'A × d × A × d'],
  ['A taxi ride of x miles costs C(x) = #x + # dollars', '(y − B) ÷ A'],
  ['A pool is # feet long and # feet wide. A walk x feet wide goes all the way around it', 'A × B + 2 × A × x + 2 × B × x + 4 × x × x'],
  ['A square sheet of cardboard is # inches wide', '(A − x − x) × (A − x − x) × x'],
  ['has # feet of fence for a rectangular garden against a wall', '(A − x − x) × x'],
  ['A theater sells # tickets when the price is #. For every dollar the price goes up, it sells # fewer', '(B + x) × (A − x × C)'],
  ['A rock comes loose at the top of a cliff.. between # and # seconds', (p, q) => (fall(q) - fall(p)) / (q - p)],
  ['A video goes up on a Monday. After d days it has V(d) = #(2)^d views.. from the start to day #', (a, q) => (twice(a, q) - a) / q],
  ['A video goes up on a Monday. After d days it has V(d) = #(2)^d views.. from day # to day #', (a, p, q) => (twice(a, q) - twice(a, p)) / (q - p)],
  ['h hours after midnight. One day T(#) = # and T(#) = #', (p, u, q, v) => seek((k) => plus(k, u, q - p) === v, 400)],
  ['The function L gives a lake’s depth in inches, d days after its dam is opened. A park ranger writes down L(#) = # and L(#) = #', (p, u, q, v) => seek((k) => less(k, u, q - p) === v, 400)],
  ['t hours after it leaves. On one trip, D(#) = # and D(#) = #', (p, u, q, v) => seek((k) => plus(k, u, q - p) === v, 400)],
  ['Baking x pies costs C(x) = #x + # dollars. Selling them all brings in R(x) = #x dollars.. on # pies', (c, k, p, n) => plus(p - c, -k, n)],
  ['Making x candles costs C(x) = #x + # dollars. Selling them all brings in R(x) = #x dollars', (c, k, p) => { let n = 0; while (p * n < c * n + k) n++; return n }],
  ['One tank is draining, and after t minutes it holds f(t) = # − #t gallons. Another is filling, and holds g(t) = #t + #', (h, a, b, l) => { let t = 0; while (less(a, h, t) > plus(b, l, t)) t++; return t }],
  ['Renting a bus and buying tickets for n students costs C(n) = #n + # dollars.. If # students go', (a, b, n) => a + b / n],
]

// ---------- 13.02 ----------

/** An amount after so many steps of p percent, one step at a time, in ordinary decimals. */
const grow = (a: number, p: number, n: number) => { let x = a; for (let i = 0; i < n; i++) x += (x * p) / 100; return x }
/** The same after a year at a time split into very many steps, brought closer by comparing two such splits: what continuous interest comes to. */
const nonstop = (a: number, p: number, n: number) => { const go = (k: number) => { let x = 1 + p / 100 / k; for (let i = 1; i < k; i *= 2) x *= x; return a * x ** n }, [u, v, w] = [2 ** 11, 2 ** 12, 2 ** 13].map(go), one = 2 * v - u, two = 2 * w - v; return (4 * two - one) / 3 }
/** Dollars to the nearest cent, when it's clear which that is. */
const cents = (x: number): Frac => { const c = x * 100; if (Math.abs(c - Math.floor(c) - 0.5) < 0.01) throw new Error('too close to halfway'); return frac(Math.round(c), 100) }
const exact = (f: (...n: number[]) => number) => (...n: number[]) => { const x = f(...n) * 100; if (Math.abs(x - Math.round(x)) > 1e-5) throw new Error(`${x} isn’t whole cents`); return frac(Math.round(x), 100) }
const owed = (a: number, p: number, n: number) => cents(grow(a, p / 12, 12 * n))
/** How many steps until it's more than so much. */
const until = (a: number, p: number, z: number) => { let n = 0, x = a; while (x <= z) { x += (x * p) / 100; n++ } return n }
const start = (z: number, p: number) => { const a = seek((k) => Math.abs(grow(100 * k, p, 2) - z) < 1e-6, 200); return 100 * a }
const rateOf = (a: number, z: number) => seek((p) => Math.abs(grow(a, p, 2) - z) < 1e-6, 100)

export const LINES_1302: readonly Line[] = [
  ['puts # in a savings account that pays #% interest, compounded once a year. How much is in the account after # years', exact(grow)],
  ['A bakery borrows # for an oven, at #% interest .. after # years', exact(grow)],
  ['A school club wins # and invests it. In a very good stretch it grows by #% every year, .. after # years', exact(grow)],
  ['A bond costs #, and #% interest is added to its value .. after # years', exact(grow)],
  ['A repair shop adds #% to whatever is still owed at the end of each month. .. a bill of # unpaid. How much is owed after # months', exact((p, a, n) => grow(a, p, n))],
  ['A library is given # and spends none of it. The money earns #% a year, .. after # years', exact(grow)],
  ['borrows # from an aunt to buy a used drum set. They agree on #% interest .. after # years', exact(grow)],
  ['a bank adds #% to every player’s coins at the end of each round. .. has # coins there .. after # rounds', exact((p, a, n) => grow(a, p, n))],
  ['An account opens with # and pays #% interest', exact((a, p) => grow(a, p, 2) - grow(a, p, 1))],
  ['has # to save for 2 years. One bank pays #% simple interest a year, on the start alone', exact((a, p) => grow(a, p, 2) - (a + (2 * a * p) / 100))],
  ['saves # for a trip that’s two years away. The account pays #% interest', exact((a, p) => grow(a, p, 2) - a)],
  ['A farm borrows # for a used truck at #% interest', exact((a, p) => grow(a, p, 2) - a)],
  ['each put # in an account that pays #% a year', exact((a, p) => { const left = grow(a, p, 1); return grow(left, p, 1) - left - (grow(a, p, 1) - a) })],
  ['An investment of # grows by #% every year', exact((a, p) => grow(a, p, 3) - grow(a, p, 2))],
  ['A credit card charges #% a month on everything that’s owed. .. owes #, buys nothing more', exact((p, a) => (grow(a, p, 1) * p) / 100)],
  ['puts # in an account. It pays #% interest a year, compounded monthly.. after # years', (a, p, n) => owed(a, p, n)],
  ['A credit union pays #% interest a year, compounded every quarter of a year. .. deposits # there.. after # years', (p, a, n) => cents(grow(a, p / 4, 4 * n))],
  ['A city needs # for a park and borrows it at #% interest a year, compounded twice a year.. after # years', (a, p, n) => cents(grow(a, p / 2, 2 * n))],
  ['An online bank pays #% interest a year, compounded # times a year. .. saves # there and adds no more.. after # years', (p, k, a, n) => cents(grow(a, p / k, k * n))],
  ['A credit card charges #% interest a year, compounded monthly. .. owes #, and lets it sit without paying.. after one year', (p, a) => owed(a, p, 1)],
  ['A credit card charges #% interest a year, compounded monthly. .. owes #, and lets it sit without paying.. after # years', (p, a, n) => owed(a, p, n)],
  ['An account pays #% interest a year, compounded continuously. .. opens it with #.. after # years', (p, a, n) => cents(nonstop(a, p, n))],
  ['A museum invests a gift of #. It earns #% a year, compounded continuously, .. after # years', (a, p, n) => cents(nonstop(a, p, n))],
  ['borrows # at #% interest a year, compounded continuously.. after # years', (a, p, n) => cents(nonstop(a, p, n))],
  ['Two banks each pay #% interest a year, .. A family has # to save.. after # years', (p, a, n) => cents(nonstop(a, p, n) - grow(a, p, n))],
  ['invests # at #% interest, compounded once a year. Use a calculator. After how many whole years is it first worth more than twice', (a, p) => until(a, p, 2 * a)],
  ['has # saved at #% interest, compounded once a year, and wants # for a trip', (a, p, z) => until(a, p, z)],
  ['A loan of # charges #% interest, compounded once a year, and nobody pays', (a, p) => until(a, p, 3 * a)],
  ['A store card adds #% interest every month to whatever is owed. .. owes # and pays nothing.. After how many whole months is more than # owed', (p, a, z) => until(a, p, z)],
  ['wants to have # in two years. An account pays #% interest', start],
  ['A small business paid off a loan with one payment of #. It had run for two years at #% interest', start],
  ['In two years it grew from # to #', rateOf],
  ['A loan of # came to # after two years without a payment', rateOf],
]

// ---------- 13.11 ----------

const halved = (a: number, h: number, t: number) => { let x = a; for (let i = 0; i < t; i += h) x /= 2; return x }
const doubled = (a: number, h: number, t: number) => { let x = a; for (let i = 0; i < t; i += h) x += x; return x }
/** How long until it gets there, one half-life or doubling after another. */
const down = (a: number, h: number, z: number) => { let t = 0, x = a; while (x > z) { x /= 2; t += h } return x === z ? t : NaN }
const up = (a: number, h: number, z: number) => { let t = 0, x = a; while (x < z) { x += x; t += h } return x === z ? t : NaN }
/** 2 to any power, from square roots: each binary place of the exponent is one more root. */
const two = (p: number): number => { const n = Math.floor(p); let rest = p - n, out = 1, root = 2; for (let i = 0; i < n; i++) out += out; for (let i = 0; i < 50; i++) { root = Math.sqrt(root); rest *= 2; if (rest >= 1) { out *= root; rest -= 1 } } return out }
const clear = (x: number, places: number): Frac => { const k = 10 ** places, c = x * k; if (Math.abs(c - Math.floor(c) - 0.5) < 0.01) throw new Error('too close to halfway'); return frac(Math.round(c), k) }
const leftOf = (a: number, h: number, t: number) => clear(a / two(t / h), 1)
/** When something that only grows or only falls gets to a value, by halving the gap. */
const when = (f: (t: number) => number, z: number, most: number): Frac => { let lo = 0, hi = most; const rises = f(hi) > f(lo); for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (f(mid) < z === rises) lo = mid; else hi = mid } return clear(lo, 0) }
const fades = (h: number, p: number) => when((t) => 100 / two(t / h), p, 12 * h)
/** So many times 1 plus or less p percent, for part of a year too, by the power button. */
const steady = (p: number) => (t: number) => (1 + p / 100) ** t

export const LINES_1311: readonly Line[] = [
  ['Iodine-131 has a half-life of about # days. A lab stores # milligrams of it. How many milligrams are left after # days', (h, a, t) => halved(a, h, t)],
  ['Cesium-137 has a half-life of about # years. A sealed box holds # grams of it. .. in the box # years later', (h, a, t) => halved(a, h, t)],
  ['Its half-life is about # hours, and a hospital makes a batch with # units of it. How many units are left after # hours', (h, a, t) => halved(a, h, t)],
  ['Radium-226 has a half-life of about # years. Suppose a rock has # milligrams of it now. .. after # years', (h, a, t) => halved(a, h, t)],
  ['The half-life of strontium-90 is about # years. A storage site takes in # grams. .. after # years', (h, a, t) => halved(a, h, t)],
  ['light loses half its brightness every # meters down. A light meter reads # at the surface. .. read # meters down', (h, a, t) => halved(a, h, t)],
  ['A ball is dropped from # centimeters. .. after bounce number #', (a, n) => halved(a, 1, n)],
  ['Polonium-210 has a half-life of # days. .. after # days', (h, t) => frac(1, doubled(1, h, t))],
  ['In a warm dish, some bacteria double in number every # minutes. There are # of them at first. .. after # minutes', (h, a, t) => doubled(a, h, t)],
  ['In good weather it can double every # days, and .. pond has # square feet of it. .. after # days', (h, a, t) => doubled(a, h, t)],
  ['Yeast cells in a bowl of dough double every # minutes. .. counts # cells .. after # minutes', (h, a, t) => doubled(a, h, t)],
  ['The number of people who have seen a clip doubles every # days. Today it’s #. .. seen it # days from now', (h, a, t) => doubled(a, h, t)],
  ['Their number doubles every # months, and # came ashore. .. after # months', (h, a, t) => doubled(a, h, t)],
  ['money in a fund doubles every # years. .. puts in #. What does it grow to in # years', (h, a, t) => doubled(a, h, t)],
  ['Divers count # on one dock, and expect the number to double every # weeks. .. after # weeks', (a, h, t) => doubled(a, h, t)],
  ['Cobalt-60 has a half-life of about # years. A machine that checks metal pipes starts out with # units of it. .. get down to # units', (h, a, z) => clear(down(a, h, z), 1)],
  ['has a half-life of about # years. A museum of the future keeps a piece with # units. .. does it have # units', (h, a, z) => down(a, h, z)],
  ['with a half-life of about # years. A new sign has # units of it. .. drop to # units', (h, a, z) => down(a, h, z)],
  ['A dish of bacteria starts with # of them, and the number doubles every # minutes.. After how many minutes are there #', (a, h, z) => up(a, h, z)],
  ['A pond is # times as big as the patch of lilies on it. The patch doubles in size every # weeks', (k, h) => up(1, h, k)],
  ['A chess website has # members, and the number doubles every # months. .. does it have # members', (a, h, z) => up(a, h, z)],
  ['Radon-222 has a half-life of about # days. The air in a closed basement has # units of it.. after # days', (h, a, t) => leftOf(a, h, t)],
  ['the carbon-14 in its wood has a half-life of about # years. A tree was cut # years ago', (h, t) => clear(100 / two(t / h), 0)],
  ['Some watch hands glow with tritium, which has a half-life of about # years. New hands give off # units of light.. after # years', (h, a, t) => leftOf(a, h, t)],
  ['A space probe runs on heat from plutonium-238, with a half-life of about # years. The heat is # watts at launch.. after # years', (h, a, t) => leftOf(a, h, t)],
  ['Bacteria in a warm dish double every # minutes. At first there are #.. after # minutes', (h, a, t) => clear(a * two(t / h), 0)],
  ['The number of people who have heard some news doubles every # hours. So far it’s #.. heard it # hours from now', (h, a, t) => clear(a * two(t / h), 0)],
  ['Carbon-14 has a half-life of about # years, .. A scrap of old linen has #% of that share left', fades],
  ['The half-life of iodine-131 is about # days. A lab may throw a sample out once #% of it is left', fades],
  ['A patch of soil has cesium-137 in it, with a half-life of about # years. It can be farmed once only #% of the cesium is left', fades],
  ['A band has # followers, and the number doubles every # weeks. .. to reach # followers', (a, h, z) => when((t) => a * two(t / h), z, 12 * h)],
  ['A lab makes a new substance and measures # milligrams of it. After # hours, only # milligrams are left', (a, t, z) => seek((h) => h > 0 && t % h === 0 && halved(a, h, t) === z, 200)],
  ['Algae in a fish tank grew from # spots to # in # days', (a, z, t) => seek((h) => h > 0 && t % h === 0 && doubled(a, h, t) === z, 200)],
  ['A charged robot battery sits on a shelf and loses #% of what’s in it every week', (p) => when(steady(-p), 0.5, 100)],
  ['A town of # people grows by #% every year', (_, p) => when(steady(p), 2, 100)],
]
