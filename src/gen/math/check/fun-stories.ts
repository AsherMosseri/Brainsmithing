// The story lines of 12.10, 13.02 and 13.11, read by check/story.ts: what a
// printed story says, and how to work it out. Rules are followed with loops and
// tries, a step at a time, and money grows one period after another, so that no
// line repeats its frame's own way. Test code only.

type Line = readonly [words: string, solution: string | ((...n: number[]) => number)]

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
  ['At a distance of d feet, a projector’s square picture is w(d) = #d feet wide.. at a distance of # feet', (a, n) => { const w = plus(a, 0, n); return w * w }],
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
  ['has # feet of fence for a garden against a wall', '(A − x − x) × x'],
  ['A theater sells # tickets when the price is #. For every dollar the price goes up, it sells # fewer', '(B + x) × (A − x × C)'],
  ['A rock comes loose at the top of a cliff.. between # and # seconds', (p, q) => (fall(q) - fall(p)) / (q - p)],
  ['A video goes up on a Monday. After d days it has V(d) = #(2)^d views.. from the start to day #', (a, q) => (twice(a, q) - a) / q],
  ['A video goes up on a Monday. After d days it has V(d) = #(2)^d views.. from day # to day #', (a, p, q) => (twice(a, q) - twice(a, p)) / (q - p)],
  ['h hours after midnight. One day T(#) = # and T(#) = #', (p, u, q, v) => seek((k) => plus(k, u, q - p) === v, 400)],
  ['The function L gives a lake’s depth in inches, d days into a dry summer. A park ranger writes down L(#) = # and L(#) = #', (p, u, q, v) => seek((k) => less(k, u, q - p) === v, 400)],
  ['t hours after it leaves. On one trip, D(#) = # and D(#) = #', (p, u, q, v) => seek((k) => plus(k, u, q - p) === v, 400)],
  ['Baking x pies costs C(x) = #x + # dollars. Selling them all brings in R(x) = #x dollars.. on # pies', (c, k, p, n) => plus(p - c, -k, n)],
  ['Making x candles costs C(x) = #x + # dollars. Selling them all brings in R(x) = #x dollars', (c, k, p) => { let n = 0; while (p * n < c * n + k) n++; return n }],
  ['One tank is draining, and after t minutes it holds f(t) = # − #t gallons. Another is filling, and holds g(t) = #t + #', (h, a, b, l) => { let t = 0; while (less(a, h, t) > plus(b, l, t)) t++; return t }],
  ['Renting a bus and buying tickets for n students costs C(n) = #n + # dollars.. If # students go', (a, b, n) => a + b / n],
]
