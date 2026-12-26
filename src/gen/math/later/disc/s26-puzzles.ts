// Strand 26, first part: ways to get into a problem that doesn't say how.
// Working backwards, tables and patterns, counting what you don't want, digits,
// clocks, last digits, and people who always lie. Every problem here is the
// app's own.

import {
  again, Cap, choice, choose, factorial, four, frac, gcd, keep, lcm, list, m, nums, orders, pl, range, S, skill, total, txt, txts, until, wd, words,
  type FullMaker, type R, type Vals, type Wrong,
} from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals
const ORD = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`

// ---------- 26.01 Working backwards ----------

/** A step and what undoes it. */
type Op = readonly [does: '×' | '+' | '−' | '÷', by: number]
const doing = ([o, k]: Op): string => (o === '×' ? (k === 2 ? 'double it' : k === 3 ? 'triple it' : `multiply by ${k}`) : o === '÷' ? (k === 2 ? 'halve it' : `divide by ${k}`) : o === '+' ? `add ${k}` : `take away ${k}`)
const apply = (x: number, [o, k]: Op): number => (o === '×' ? x * k : o === '÷' ? x / k : o === '+' ? x + k : x - k)
const UNDO = { '×': '÷', '÷': '×', '+': '−', '−': '+' } as const
const opsOf = (v: Vals): Op[] => txts(v, 'ops').map((t) => [t[0] as Op[0], Number(t.slice(1))])
/** Going back from the end, a line for each step undone. */
const back = (ops: readonly Op[], end: number, unit = ''): string[] => { let x = end; return [...ops].reverse().map((o, i, all) => { const from = x, u: Op = [UNDO[o[0]], o[1]]; x = apply(x, u); return `${i ? 'Before that' : 'Last'} came “${doing(o)}”. Undo it: ${from} ${u[0]} ${u[1]} = ${x}${i === all.length - 1 ? unit : '.'}` }) }
/** Things that lose some, and then some more, of what's left each time. */
const TRAILS: readonly (readonly [who: string, start: string, each: string, end: string, ask: string])[] = [
  ['A trader crosses', 'bridges', 'At each one they pay half of the coins they have, and 1 more.', 'coins', 'How many coins did they start with?'], ['A baker visits', 'streets', 'On each one they sell half of the loaves they have, and 1 more.', 'loaves', 'How many loaves did they start with?'], ['A gardener stops at', 'houses', 'At each one they give away half of the plants they have, and 1 more.', 'plants', 'How many plants did they start with?'], ['A van stops at', 'schools', 'At each one it drops off half of the boxes it has, and 1 more.', 'boxes', 'How many boxes did it start with?'],
]
const S2601 = skill('ma.s26.01',
  'Finding where something started when you only know how it ended.',
  'When you know the end and every step on the way, go backwards. Undo the last step first, then the one before it. Adding is undone by taking away, and doubling by halving. If half goes and then 1 more, put the 1 back first, and then double.',
  [
    {
      kind: 'undo the steps', at: [7, 0, 0], told: true, same: (v) => ['undo', txt(v, 'ops'), v.x],
      make: (r) => until(() => { const x = r.int(2, 30), ops: Op[] = [[r.pick(['×', '×', '+', '−'] as const), 0], [r.pick(['+', '−', '×'] as const), 0], [r.pick(['÷', '×', '+'] as const), 0]].map(([o]) => [o as Op[0], o === '×' ? r.int(2, 5) : o === '÷' ? 2 : r.int(2, 20)] as const); let y = x, low = x; for (const o of ops) { y = apply(y, o); low = Math.min(low, y) } if (low < 0 || !Number.isInteger(y) || y < 2 || y > 300 || ops[0][0] === ops[1][0] || ops[1][0] === ops[2][0] || y === x) return null; return { q: `Think of a number. ${Cap(doing(ops[0]))}, then ${doing(ops[1])}, and then ${doing(ops[2])}. You end up with ${y}. What number did you start with?`, v: text({ ops: ops.map(([o, k]) => `${o}${k}`), x, y }), num: x } }),
      steps: (v) => back(opsOf(v), v.y),
      slips(v): Wrong[] { const ops = opsOf(v); let f = v.y, g = v.y; for (const o of ops) f = apply(f, o); for (const o of ops) g = apply(g, [UNDO[o[0]], o[1]]); return [[frac(Math.round(f * 1000), 1000), 'That does the steps again. Undo them, last one first.'], [frac(Math.round(g * 5040), 5040), 'The steps are undone, but in the wrong order. Start with the last one.']] },
    },
    {
      kind: 'how many at first', at: [6, 0, 0], told: true, same: (v) => ['first', v.i, v.a, v.b, v.c],
      make: (r) => until(() => {
        const i = r.int(0, 3), a = r.int(3, 14), b = r.int(3, 14), c = r.int(4, 25), x = [c - b + a, 2 * (c + a), 2 * c + a, (c - a) * 3][i]
        return a === b || x < 6 || (i === 0 && c < b) || (i === 3 && c <= a) ? null : { q: [`Some people are on a bus. At the first stop ${a} get off, and at the next ${b} get on. Now there are ${c}. How many were on the bus at first?`, `Half of the books on a cart go back on the shelves. Then ${a} more go back, and ${c} are left. How many books were on the cart at first?`, `From a roll of stamps, ${a} are used. Then half of the rest are used, and ${c} are left. How many stamps were on the roll at first?`, `A third of the runners in a race finish in the sun, with ${a} volunteers cheering beside them. That makes ${c} people in the sun. How many runners are in the race?`][i], v: { i, a, b, c, x }, num: x }
      }),
      steps: (v) => [[`Go back from ${v.c}. Before the ${v.b} got on, there were ${v.c} − ${v.b} = ${v.c - v.b}.`, `Before the ${v.a} got off: ${v.c - v.b} + ${v.a} = ${v.x}`], [`Before the last ${v.a} went back, there were ${v.c} + ${v.a} = ${v.c + v.a}.`, `That was half of them: ${v.c + v.a} × 2 = ${v.x}`], [`The ${v.c} left are the other half, so there were ${v.c} × 2 = ${2 * v.c} before that.`, `Put back the first ${v.a}: ${2 * v.c} + ${v.a} = ${v.x}`], [`Take away the volunteers: ${v.c} − ${v.a} = ${v.c - v.a} runners.`, `That’s a third of them: ${v.c - v.a} × 3 = ${v.x}`]][v.i],
      slips: (v): Wrong[] => [[[v.c + v.b - v.a, 2 * v.c + v.a, 2 * (v.c + v.a), v.c * 3 - v.a][v.i], ['Undo each step: take off the ones who got on, and put back the ones who got off.', `Put the ${v.a} back before you double. They went after the half.`, `Double first here. The ${v.a} went before the half.`, `Take the ${v.a} volunteers away first, and then multiply.`][v.i]], [v.c, 'That’s how it ended.']],
    },
    {
      kind: 'half, and one more', at: [0, 6, 0], told: true, same: (v) => ['trail', v.k, v.e],
      make: (r) => until(() => { const i = r.int(0, TRAILS.length - 1), [who, where, each, what, ask] = TRAILS[i], k = r.int(2, 4), e = r.int(0, 6); let x = e; for (let j = 0; j < k; j++) x = 2 * (x + 1); return x > 200 ? null : { q: `${who} ${wd(k)} ${where}. ${each} After the last one, ${e === 0 ? `no ${what} are` : `${e} ${e === 1 ? what.replace(/ves$/, 'f').replace(/xes$/, 'x').replace(/s$/, '') : what} ${e === 1 ? 'is' : 'are'}`} left. ${ask}`, v: { i, k, e, x }, num: x } }),
      steps(v) { const out = [`Go back one stop at a time. Put the 1 back, and then double.`]; let x = v.e; for (let j = 0; j < v.k; j++) { out.push(`Before the ${j ? ['first', 'second', 'third'][v.k - 1 - j] : 'last'} one: (${x} + 1) × 2 = ${2 * (x + 1)}${j === v.k - 1 ? '' : '.'}`); x = 2 * (x + 1) } return out },
      slips(v): Wrong[] { let a = v.e, b = v.e; for (let j = 0; j < v.k; j++) { a = 2 * a + 1; b = 2 * b } return [[a, 'Put the 1 back before you double. It went after the half.'], ...(b ? [[b, 'That forgets the 1 more each time.'] as Wrong] : []), [frac(v.x - 2, 2), 'That goes back one stop too few.']] },
    },
    {
      kind: 'parts of what’s left', at: [0, 6, 0], told: true, same: (v) => ['parts', v.i, v.a, v.b, v.c],
      make: (r) => until(() => { const i = r.int(0, 3), a = r.int(3, 5), b = r.int(2, 5), c = r.int(4, 30), left = (c * b) / (b - 1), x = (left * a) / (a - 1), P: Record<number, string> = { 2: 'half', 3: 'a third', 4: 'a quarter', 5: 'a fifth' }; return !Number.isInteger(left) || !Number.isInteger(x) || x > 400 || a === b ? null : { q: [`On Monday someone reads ${P[a]} of a book. On Tuesday they read ${P[b]} of what’s left, and ${c} pages are still to go. How many pages does the book have?`, `A cook uses ${P[a]} of a bag of rice, and then ${P[b]} of the rest. There are ${c} cups left. How many cups were in the bag?`, `In a park, ${P[a]} of the trees are oaks. Of the others, ${P[b]} are pines, and the remaining ${c} are maples. How many trees are in the park?`, `A farm’s water tank loses ${P[a]} of its water by noon and ${P[b]} of the rest by six. Then it has ${c} gallons left. How many gallons did it hold when full?`][i], v: { i, a, b, c, x, left }, num: x } }),
      steps: (v) => [...(v.b === 2 ? [`The ${v.c} is half of what was there before the last step, so there were ${v.c} × 2 = ${v.left}.`] : [`The ${v.c} is ${v.b - 1} parts of ${v.b} of what was there before the last step.`, `One part is ${v.c} ÷ ${v.b - 1} = ${v.c / (v.b - 1)}, so there were ${v.c / (v.b - 1)} × ${v.b} = ${v.left}.`]), `Those are ${v.a - 1} parts of ${v.a} of it all: ${v.left} ÷ ${v.a - 1} × ${v.a} = ${v.x}`],
      slips: (v): Wrong[] => { const f = frac(v.c * v.a * v.b, v.a * v.b - v.a - v.b); return [...(v.a * v.b > v.a + v.b ? [[f, 'The second part is of what’s left, not of the whole.'] as Wrong] : []), [v.c * v.a * v.b, `The ${v.c} left aren’t one part. Think of how many parts they are.`], [v.left, 'That’s what was there after the first step. Go back one more.']] },
    },
    {
      kind: 'pass and double', at: [0, 0, 6], told: true, same: (v) => ['pass', v.k, v.e, v.f],
      make: (r) => until(() => {
        const k = r.int(2, 3), e = r.int(4, 40), f = r.int(4, 40), one = r.shuffle([['Amara', 'Bao'], ['Priya', 'Quinn'], ['Lena', 'Omar'], ['Kofi', 'Wen']])[0], what = r.pick(['cards', 'marbles', 'shells', 'stickers'])
        // The last to give is the first one named when k is odd.
        let [a, b] = [e, f]; for (let j = k; j > 0; j--) { if (j % 2) { b /= 2; a += b } else { a /= 2; b += a } if (!Number.isInteger(a) || !Number.isInteger(b)) return null }
        return a === b || a < 1 || b < 1 ? null : { q: `${one[0]} gives ${one[1]} as many ${what} as ${one[1]} has, and then ${one[1]} gives ${one[0]} as many as ${one[0]} has now.${k === 3 ? ` Then ${one[0]} does it once more.` : ''} They end with ${e} and ${f}, in that order. How many did ${one[0]} have at first?`, v: text({ k, e, f, a, b, one: one[0], two: one[1] }), num: a }
      }),
      steps(v) { const out = ['Whoever gets some has twice as many after as before. So go back by halving that one.'], names = [txt(v, 'one'), txt(v, 'two')]; let [a, b] = [v.e, v.f]; for (let j = v.k; j > 0; j--) { const h = j % 2 ? b / 2 : a / 2; if (j % 2) { b -= h; a += h } else { a -= h; b += h } out.push(`Before ${j === v.k ? 'the last gift' : j === 1 ? 'the first gift' : 'the one before'}, ${names[j % 2 ? 1 : 0]} had ${h}, and the other ${h} went back: ${names[0]} ${a}, ${names[1]} ${b}.`) } return [...out, `So ${names[0]} started with ${v.a}`] },
      slips: (v): Wrong[] => [[v.b, `That’s what ${txt(v, 'two')} had at first.`], [v.e, 'That’s how many there are at the end.'], [(v.e + v.f) / 2, 'They didn’t have to start with the same number.']],
    },
    {
      kind: 'the last one wins', at: [0, 0, 6], told: true, same: (v) => ['game', v.n, v.k],
      make: (r) => until(() => { const k = r.int(2, 6), n = r.int(3 * k, 60), i = r.int(0, 2); return n % (k + 1) === 0 ? null : { q: `${['There are {n} stones in a pile. Two players take turns taking', 'A game board has {n} coins on it. Two players take turns picking up', 'Two players share a box of {n} matches. In turn, each one takes'][i].replace('{n}', String(n))} from 1 to ${k}. Whoever takes the last one wins. How many should the first player take to be sure of winning?`, v: { n, k, i }, num: n % (k + 1) } }),
      steps: (v) => ['Start from the end. You want to leave a number the other player can’t win from.', `If you leave ${v.k + 1}, they can’t take them all, and whatever they take, you can take the rest.`, `So leave a multiple of ${v.k + 1} each time. Under ${v.n}, that’s ${v.n - (v.n % (v.k + 1))}.`, `Take ${v.n} − ${v.n - (v.n % (v.k + 1))} = ${v.n % (v.k + 1)}`],
      slips: (v): Wrong[] => [[v.k, 'Taking the most isn’t always best. Look at how many you leave.'], [v.k + 1 - (v.n % (v.k + 1)), `That’s how far it is up to a multiple of ${v.k + 1}. You can only take some away.`], ...(v.n % v.k ? [[v.n % v.k, `Leave a multiple of ${v.k + 1}, not of ${v.k}. Then you can always answer the other player.`] as Wrong] : [])],
    },
  ])

// ---------- 26.02 Tables and patterns ----------

/** Pictures that grow by the same amount each time: what they are, the first count and what's added. */
const ROWS: readonly { tell: string; a: number; d: number; ask: (n: number) => string; what: string }[] = [
  { tell: 'Squares are made from sticks, side by side in a row, and neighbors share a stick. One square takes 4 sticks, two take 7 and three take 10.', a: 4, d: 3, ask: (n) => `How many sticks do ${n} squares take?`, what: 'sticks' }, { tell: 'Triangles are made from sticks in a row, and neighbors share a stick. One triangle takes 3 sticks, two take 5 and three take 7.', a: 3, d: 2, ask: (n) => `How many sticks do ${n} triangles take?`, what: 'sticks' },
  { tell: 'Square tables are pushed together in a long row, with one seat on every open side. One table seats 4, two seat 6 and three seat 8.', a: 4, d: 2, ask: (n) => `How many people do ${n} tables seat?`, what: 'seats' }, { tell: 'Hexagons are made from sticks in a row, and neighbors share a stick. One takes 6 sticks, two take 11 and three take 16.', a: 6, d: 5, ask: (n) => `How many sticks do ${n} hexagons take?`, what: 'sticks' },
  { tell: 'A fence starts with 1 post, and each new section adds another post and 3 rails. One section takes 5 pieces of wood, two take 9 and three take 13.', a: 5, d: 4, ask: (n) => `How many pieces of wood do ${n} sections take?`, what: 'pieces' }, { tell: 'Cubes are glued in a row, and the outside is painted, bottom included. One cube has 6 painted squares, two have 10 and three have 14.', a: 6, d: 4, ask: (n) => `How many painted squares do ${n} cubes have?`, what: 'squares' },
]
const LOOPS = [['Beads on a string repeat', 'bead', ['red', 'blue', 'green', 'white', 'black']], ['Lights along a street repeat', 'light', ['amber', 'white', 'blue', 'green', 'red']], ['Flags on a rope repeat', 'flag', ['yellow', 'red', 'blue', 'orange', 'white']]] as const
const S2602 = skill('ma.s26.02',
  'Getting an answer for a big number by looking at small ones first.',
  'Try 1, 2, 3 and 4 by hand, and put the results in a table. Look at how much they go up by. If that’s the same each time, multiply. If the steps grow evenly, there’s a square in it. Then check your rule on a small one before you trust it.',
  [
    {
      kind: 'the same step each time', at: [6, 0, 0], told: true, same: (v) => ['row', v.i, v.n],
      make(r) { const i = r.int(0, ROWS.length - 1), n = r.int(8, 60), x = ROWS[i]; return { q: `${x.tell} ${x.ask(n)}`, v: { i, n }, num: x.a + (n - 1) * x.d } },
      steps: (v) => { const x = ROWS[v.i]; return [`Each new one adds ${x.d} ${x.what}.`, `Start with ${x.a} and add ${x.d} for each of the other ${v.n - 1}.`, `${x.a} + ${v.n - 1} × ${x.d} = ${x.a + (v.n - 1) * x.d}`] },
      slips: (v): Wrong[] => { const x = ROWS[v.i]; return [[x.a * v.n, 'That counts what neighbors share twice.'], [x.a + v.n * x.d, `The first one is in the ${x.a} already, so there are ${v.n - 1} more to add.`], [v.n * x.d, `The first one takes ${x.a}, not ${x.d}.`]] },
    },
    {
      kind: 'a pattern that repeats', at: [6, 0, 0], told: true, same: (v) => ['loop', txt(v, 'p'), v.n],
      make: (r) => until(() => { const i = r.int(0, LOOPS.length - 1), [tell, one, cs] = LOOPS[i], k = r.int(3, 5), use = r.shuffle(cs).slice(0, k - 1), p = r.shuffle([...use, use[0]]).slice(0, k), want = use[0], n = r.int(20, 99), full = Math.floor(n / k), has = p.filter((c) => c === want).length, more = p.slice(0, n % k).filter((c) => c === want).length; return p.length !== k || n % k === 0 || has !== 2 ? null : { q: `${tell} in this order: ${p.join(', ')}. The string starts at the beginning of the pattern. How many of the first ${n} are ${want}?`.replace('The string starts', one === 'bead' ? 'The string starts' : one === 'light' ? 'The street starts' : 'The rope starts'), v: text({ p, n, k, full, has, more, want }), num: full * has + more } }),
      steps: (v) => [`The pattern has ${v.k} in it, and ${v.has} are ${txt(v, 'want')}.`, `${v.n} ÷ ${v.k} is ${v.full}, with ${v.n % v.k} left over. ${v.n % v.k === 1 ? 'That’s the first one' : `Those are the first ${v.n % v.k}`} of the pattern, and ${v.more === 0 ? 'none is' : v.more === 1 ? 'one is' : `${wd(v.more)} are`} ${txt(v, 'want')}.`, `${v.full} × ${v.has} + ${v.more} = ${v.full * v.has + v.more}`],
      slips: (v): Wrong[] => [[v.full * v.has, `There are ${v.n % v.k} left over after the full patterns. Look at those too.`], [(v.full + 1) * v.has, 'The last pattern isn’t finished. Count only the part that’s there.'], [v.full, `Each pattern has ${v.has} of them.`]],
    },
    {
      kind: 'steps that grow', at: [0, 7, 0], told: true, same: (v) => ['grow', v.i, v.n],
      make(r) { const i = r.int(0, GROWN.length - 1), g = GROWN[i], n = r.int(g.lo, g.hi); return { q: `${g.tell} ${g.ask(n)}`, v: { i, n }, num: g.of(n) } },
      steps: (v) => { const g = GROWN[v.i]; return [`Make a table for small ones: ${range(5, g.from).map((k) => g.of(k)).join(', ')}.`, `The steps between them are ${range(4, g.from).map((k) => g.of(k + 1) - g.of(k)).join(', ')}. ${g.why}`, `${g.work(v.n)} = ${g.of(v.n)}`] },
      slips: (v): Wrong[] => { const g = GROWN[v.i]; return [...g.off(v.n), [g.of(v.n - 1), `That’s for ${v.n - 1}.`], [g.of(v.n + 1), `That’s for ${v.n + 1}.`]] },
    },
    {
      kind: 'list them in a table', at: [0, 5, 0], told: true, same: (v) => ['table', v.a, v.b, v.t],
      make: (r) => until(() => { const [a, b] = r.pick([[5, 10], [5, 25], [10, 25], [3, 5], [4, 6], [3, 7], [2, 5], [4, 7]] as const), i = a >= 5 ? 0 : r.int(1, 2), t = r.int(5, 24) * gcd(a, b) * (a === 5 ? 1 : 1) + (gcd(a, b) === 1 ? r.int(10, 30) : 0), ways = range(Math.floor(t / b) + 1).filter((k) => (t - k * b) % a === 0).length; return ways < 3 || ways > 9 || t > 200 ? null : { q: [`You have plenty of ${a}-cent and ${b}-cent coins. In how many ways can you make exactly ${t} cents?`, `Tickets come in packs of ${a} and packs of ${b}. In how many ways can you buy exactly ${t} tickets?`, `A wall is ${t} feet long. It gets covered end to end with panels ${a} feet and ${b} feet wide, and only how many of each matters. In how many ways can that be done?`][i], v: { a, b, t, ways, i }, num: ways } }),
      steps: (v) => { const ok = range(Math.floor(v.t / v.b) + 1).filter((k) => (v.t - k * v.b) % v.a === 0); return [`Make a table by how many ${v.b}s there are: 0, 1, 2 and so on, up to ${Math.floor(v.t / v.b)}.`, `What’s left has to be a multiple of ${v.a}. That works for ${words(ok.map(String))}.`, `Count them: ${ok.length}`] },
      slips: (v): Wrong[] => [[v.ways - 1, `One way is missing. Using none of the ${v.b}s, or none of the ${v.a}s, is allowed if it comes out right.`], [Math.floor(v.t / v.b) + 1, `What’s left after the ${v.b}s doesn’t always split into ${v.a}s.`], [Math.floor(v.t / v.b), `That’s the most ${v.b}s that fit, not the number of ways.`]],
    },
    {
      kind: 'which column', at: [0, 0, 6], told: true, same: (v) => ['column', v.k, v.n, v.snake],
      make: (r) => until(() => { const k = r.int(4, 8), n = r.int(80, 999), snake = r.bool(0.65), at = snake ? place(n, k) : ((n - 1) % k) + 1; return { q: `Whole numbers are written in rows of ${k}, starting with 1. ${snake ? `Row 1 goes left to right, row 2 comes back right to left, and so on, turning each time.` : 'Every row goes left to right.'} Counting from the left, which column is ${n} in?`, v: { k, n, snake: Number(snake), at }, num: at } }),
      steps: (v) => { const p = v.snake ? 2 * v.k : v.k, left = v.n % p; return [v.snake ? `Every two rows, ${p} numbers, the pattern starts again.` : `Every ${p} numbers, it starts again.`, `${v.n} ÷ ${p} leaves ${left}. So it’s in the same column as ${left || p}.`, `${left || p} is ${(left || p) <= v.k ? 'in the row that goes right' : `${(left || p) - v.k} into the row that comes back`}, in column ${v.at}`] },
      slips: (v): Wrong[] => [[v.snake ? ((v.n - 1) % v.k) + 1 : v.k + 1 - v.at, v.snake ? 'That’s if every row went left to right.' : 'That counts from the right.'], [v.k + 1 - v.at, 'That counts from the right, or in a row that goes the other way.'], [v.n % v.k, 'A number that divides evenly ends its row. Check which way that row goes.']],
    },
    {
      kind: 'count every size', at: [0, 0, 6], told: true, same: (v) => ['sizes', v.i, v.n],
      make(r) { const i = r.int(0, SIZED.length - 1), n = r.int(...SIZED[i].span), g = SIZED[i]; return { q: g.tell(n), v: { i, n }, num: g.of(n) } },
      steps: (v) => { const g = SIZED[v.i]; return [g.why, `Small ones first: ${range(4, 1).map((k) => g.of(k)).join(', ')} for ${g.small}.`, `${g.work(v.n)} = ${g.of(v.n)}`] },
      slips: (v): Wrong[] => { const g = SIZED[v.i]; return [g.off(v.n), [g.of(v.n - 1), `That’s for ${g.less(v.n)}.`]] },
    },
  ])
/** Counts whose steps go up evenly. */
const GROWN: readonly { tell: string; ask: (n: number) => string; from: number; lo: number; hi: number; of: (n: number) => number; why: string; work: (n: number) => string; off: (n: number) => Wrong[] }[] = [
  { tell: 'Cans are stacked in a triangle against a wall. The top row has 1 can, the next has 2, the next has 3, and so on.', ask: (n) => `How many cans are in a stack ${n} rows high?`, from: 1, lo: 8, hi: 40, of: (n) => (n * (n + 1)) / 2, why: 'Each row adds one more than the last, so pair the first row with the last.', work: (n) => `${n} × ${n + 1} ÷ 2`, off: (n) => [[n * n, 'That’s a full square. The triangle is about half of it.'], [(n * n) / 2, 'Add 1 to one of the two numbers: it’s one row’s first and last can together.']] },
  { tell: 'A straight line is drawn from every corner of a flat shape to every other corner that isn’t next to it. A square gets 2 lines and a pentagon gets 5.', ask: (n) => `How many lines does a shape with ${n} corners get?`, from: 4, lo: 8, hi: 30, of: (n) => (n * (n - 3)) / 2, why: 'From each corner a line goes to all but 3: itself and its two neighbors.', work: (n) => `${n} × ${n - 3} ÷ 2`, off: (n) => [[n * (n - 3), 'Each line has two ends, so that counts it twice.'], [(n * (n - 1)) / 2, 'That counts the sides too.']] },
  { tell: 'Every player in a league plays every other player twice, once at home and once away.', ask: (n) => `How many games are there with ${n} players?`, from: 2, lo: 7, hi: 30, of: (n) => n * (n - 1), why: 'Each player hosts everyone but themselves once.', work: (n) => `${n} × ${n - 1}`, off: (n) => [[(n * (n - 1)) / 2, 'That’s for playing each other once. Here it’s twice.'], [n * n, 'Nobody plays themselves.']] },
  { tell: 'Square floor designs have a dark tile along every edge and light tiles inside. The first design is 3 tiles by 3, and each one after it is 1 tile longer and 1 wider.', ask: (n) => `How many light tiles are in design ${n}?`, from: 1, lo: 7, hi: 28, of: (n) => n * n, why: 'The steps are odd numbers, and those add up to squares.', work: (n) => `${n} × ${n}`, off: (n) => [[(n + 2) ** 2, 'That’s all the tiles. Leave out the dark edge.'], [4 * n + 4, 'Those are the dark tiles.']] },
]
/** Where a number lands when the rows turn back and forth. */
function place(n: number, k: number): number { const row = Math.floor((n - 1) / k), i = (n - 1) % k; return row % 2 ? k - i : i + 1 }
const SIZED: readonly { span: [number, number]; tell: (n: number) => string; of: (n: number) => number; why: string; work: (n: number) => string; small: string; less: (n: number) => string; off: (n: number) => Wrong }[] = [
  { span: [5, 12], tell: (n) => `A square grid is ${n} small squares wide and ${n} tall. How many squares of every size can you find in it, along the lines?`, of: (n) => (n * (n + 1) * (2 * n + 1)) / 6, why: 'Squares 1 wide fit in n places across and n down. Squares 2 wide fit in one fewer each way, and so on.', work: (n) => range(n, 1).reverse().map((k) => `${k * k}`).join(' + '), small: 'grids 1, 2, 3 and 4 wide', less: (n) => `a grid ${n - 1} wide`, off: (n) => [n * n, 'Those are only the smallest ones. Count the bigger ones too.'] },
  { span: [6, 30], tell: (n) => `A line is marked with ${n + 1} points, one at each end and the rest in between. How many different pieces of the line go from one point to another?`, of: (n) => (n * (n + 1)) / 2, why: 'A piece is any two of the points. Short ones and long ones all count.', work: (n) => `${n + 1} × ${n} ÷ 2`, small: '2, 3, 4 and 5 points', less: (n) => `${n} points`, off: (n) => [n, 'Those are only the shortest pieces. Longer ones count too.'] },
  { span: [4, 14], tell: (n) => `A grid is 2 small squares tall and ${n} long. How many rectangles of every size can you find in it, squares included?`, of: (n) => (3 * n * (n + 1)) / 2, why: 'Choose how it runs along the strip, and then which rows it covers: top, bottom or both.', work: (n) => `${n} × ${n + 1} ÷ 2 × 3`, small: 'grids 1, 2, 3 and 4 long', less: (n) => `a grid ${n - 1} long`, off: (n) => [(n * (n + 1)) / 2, 'That’s for one row. A rectangle can be in the top row, the bottom row, or both.'] },
]

// ---------- 26.03 Counting what you don't want ----------

const S2603 = skill('ma.s26.03',
  'Counting the few that don’t fit, when the ones that do are too many to count.',
  'The words “at least one” take in one, two, three and more. Counting each is long. Its opposite is “none”, and that’s one count. So count everything, count the ones with none, and take them away. Do the same whenever the part you don’t want is simpler.',
  [
    {
      kind: 'codes with at least one', at: [6, 0, 0], told: true, same: (v) => ['code', v.k, v.n],
      make: (r) => { const n = r.pick([10, 10, 5, 6, 26, 8]), k = n === 26 ? 2 : r.int(2, 4), what = n === 26 ? 'letters from A to Z' : n === 10 ? 'digits from 0 to 9' : `digits from 1 to ${n}`, one = n === 26 ? r.pick(['a Q', 'a Z', 'a K']) : `a ${r.int(1, Math.min(n, 7))}`; return { q: `A code is ${wd(k)} ${what}, and they can repeat. How many codes have at least one ${one.slice(2)} in them?`, v: { n, k }, num: n ** k - (n - 1) ** k } },
      steps: (v) => [`All the codes: ${again(String(v.n), v.k)} = ${S(v.n ** v.k)}.`, `Codes with none of it have ${v.n - 1} choices in each place: ${again(String(v.n - 1), v.k)} = ${S((v.n - 1) ** v.k)}.`, `The rest have at least one: ${S(v.n ** v.k)} − ${S((v.n - 1) ** v.k)} = ${S(v.n ** v.k - (v.n - 1) ** v.k)}`],
      slips: (v): Wrong[] => [[(v.n - 1) ** v.k, 'Those are the codes with none. Take them from all of them.'], [v.k * v.n ** (v.k - 1), 'That counts a code with two of them twice.'], [v.k * (v.n - 1) ** (v.k - 1), 'That’s for exactly one of them.']],
    },
    {
      kind: 'coins and cubes', at: [5, 0, 0], told: true, same: (v) => ['coins', v.i, v.k],
      make: (r) => { const i = r.int(0, 3), k = i === 0 ? r.int(4, 9) : i === 1 ? r.int(2, 4) : i === 2 ? r.int(3, 8) : r.int(2, 4), [n, no] = [[2, 1], [6, 5], [2, 1], [6, 3]][i]; return { q: [`A coin is flipped ${k} times, and the results are written in order. How many of the possible lists have at least one head?`, `A number cube is rolled ${k} times, and the results are written in order. How many of the possible lists have at least one 6?`, `A test has ${k} true-or-false questions, and every one gets an answer. In how many ways can it be filled in with at least one “false”?`, `A number cube is rolled ${k} times, and the results are written in order. How many of the possible lists have at least one even number?`][i], v: { i, k, n, no }, num: n ** k - no ** k } },
      steps: (v) => [`All the lists: ${again(String(v.n), v.k)} = ${S(v.n ** v.k)}.`, v.no === 1 ? 'Only one of them has none.' : `Lists with none of them: ${again(String(v.no), v.k)} = ${S(v.no ** v.k)}.`, `${S(v.n ** v.k)} − ${S(v.no ** v.k)} = ${S(v.n ** v.k - v.no ** v.k)}`],
      slips: (v): Wrong[] => [[v.n ** v.k, 'Take away the ones with none.'], ...(v.no > 1 ? [[v.no ** v.k, 'Those are the lists with none.'] as Wrong] : [[v.k, 'That’s for exactly one. More than one counts too.'] as Wrong]), [v.n * v.k, 'Multiply the choices for each try. Don’t add them.']],
    },
    {
      kind: 'a group with at least one', at: [0, 7, 0], told: true, same: (v) => ['group', v.a, v.b, v.k],
      make: (r) => until(() => { const a = r.int(3, 8), b = r.int(3, 8), k = r.int(2, 4), i = r.int(0, 3), [x, y, g] = [['ninth graders', 'tenth graders', 'team'], ['guitar players', 'singers', 'band'], ['oranges', 'apples', 'bag'], ['comics', 'novels', 'stack']][i], t = choose(a + b, k) - choose(b, k); return a === b || b < k ? null : { q: `A ${g} of ${k}${i === 2 ? ' pieces of fruit' : ''} is chosen from ${a} ${x} and ${b} ${y}, all different. How many of the possible choices have at least one of the ${x}?`, v: text({ a, b, k, x, y }), num: t } }),
      steps: (v) => [`Choose any ${v.k} of the ${v.a + v.b}: ${choose(v.a + v.b, v.k)} ways.`, `With none of the ${txt(v, 'x')}, all ${v.k} come from the ${v.b} ${txt(v, 'y')}: ${pl(choose(v.b, v.k), 'way')}.`, `${choose(v.a + v.b, v.k)} − ${choose(v.b, v.k)} = ${choose(v.a + v.b, v.k) - choose(v.b, v.k)}`],
      slips: (v): Wrong[] => [[v.a * choose(v.a + v.b - 1, v.k - 1), 'That picks one first and then the rest, so a group with two of them is counted twice.'], [choose(v.b, v.k), `Those are the choices with none of the ${txt(v, 'x')}.`], [v.a * choose(v.b, v.k - 1), 'That’s for exactly one of them.'], [choose(v.a + v.b, v.k), 'That’s every choice. Take away the ones with none.']],
    },
    {
      kind: 'something twice', at: [0, 6, 0], told: true, same: (v) => ['twice', v.n, v.k],
      make: (r) => { const [n, what, thing] = r.pick([[10, 'digits from 0 to 9', 'digit'], [6, 'rolls of a number cube, in order', 'number'], [8, 'digits from 1 to 8', 'digit'], [5, 'letters from A to E', 'letter'], [7, 'digits from 1 to 7', 'digit'], [9, 'digits from 1 to 9', 'digit']] as const), k = r.int(3, 4); return { q: `A list is ${wd(k)} ${what}. How many of the possible lists have some ${thing} in them more than once?`, v: { n, k }, num: n ** k - orders(n, k) } },
      steps: (v) => [`All the lists: ${again(String(v.n), v.k)} = ${S(v.n ** v.k)}.`, `With no repeats, each place has one fewer choice: ${range(v.k).map((i) => v.n - i).join(' × ')} = ${S(orders(v.n, v.k))}.`, `The rest repeat something: ${S(v.n ** v.k)} − ${S(orders(v.n, v.k))} = ${S(v.n ** v.k - orders(v.n, v.k))}`],
      slips: (v): Wrong[] => [[orders(v.n, v.k), 'Those are the lists with no repeats.'], [v.n, 'Those have the same one in every place. A single repeat is enough.'], [choose(v.k, 2) * v.n ** (v.k - 1), 'That counts a list with two different repeats, or three alike, more than once.']],
    },
    {
      kind: 'not side by side', at: [0, 0, 6], told: true, same: (v) => ['apart', v.n, v.i],
      make: (r) => { const n = r.int(4, 7), i = r.int(0, 3); return { q: [`In a row of ${n} different books, two of them are by the same writer. In how many orders are those two not side by side?`, `A line of ${n} friends has two who can’t stop talking to each other. In how many orders can they line up so that those two aren’t side by side?`, `A parade has ${n} different floats, and two of them are too loud to be next to each other. In how many orders can the floats go?`, `A photo has ${n} cousins in a row, and the two tallest shouldn’t be next to each other. In how many orders can they stand?`][i], v: { n, i }, num: factorial(n) - 2 * factorial(n - 1) } },
      steps: (v) => [`All the orders: ${range(v.n).map((k) => v.n - k).join(' × ')} = ${S(factorial(v.n))}.`, `Now count the ones where they are side by side. Glue them into one: ${v.n - 1} things have ${S(factorial(v.n - 1))} orders, and the two can go either way round.`, `That’s 2 × ${S(factorial(v.n - 1))} = ${S(2 * factorial(v.n - 1))}.`, `${S(factorial(v.n))} − ${S(2 * factorial(v.n - 1))} = ${S(factorial(v.n) - 2 * factorial(v.n - 1))}`],
      slips: (v): Wrong[] => [[2 * factorial(v.n - 1), 'Those are the orders where they are side by side.'], [factorial(v.n) - factorial(v.n - 1), 'The two can be side by side either way round, so take away twice that.'], [factorial(v.n) / 2, 'It isn’t half. Count the ones where they are side by side.']],
    },
    {
      kind: 'ways that miss a corner', at: [0, 0, 6], told: true, same: (v) => ['paths', v.a, v.b, v.x, v.y],
      make: (r) => until(() => { const a = r.int(3, 6), b = r.int(2, 5), x = r.int(1, a - 1), y = r.int(1, b - 1); const all = choose(a + b, a), through = choose(x + y, x) * choose(a + b - x - y, a - x); return b < 2 ? null : { q: `A walk goes ${a} blocks east and ${b} blocks north, only ever east or north. The corner ${x} east and ${y} north of the start is closed. How many different walks miss it?`, v: { a, b, x, y, all, through }, num: all - through } }),
      steps: (v) => [`A walk is an order of ${v.a} easts and ${v.b} norths. There are C(${v.a + v.b}, ${v.a}) = ${v.all}.`.replace(/C\(.+\) = /, ''), `Count the ones through the closed corner: ${choose(v.x + v.y, v.x)} ways to get there, times ${choose(v.a + v.b - v.x - v.y, v.a - v.x)} ways on from it.`, `That’s ${choose(v.x + v.y, v.x)} × ${choose(v.a + v.b - v.x - v.y, v.a - v.x)} = ${v.through}.`, `${v.all} − ${v.through} = ${v.all - v.through}`],
      slips: (v): Wrong[] => [[v.through, 'Those go through the closed corner.'], [v.all, 'Take away the ones that go through the closed corner.'], [v.all - choose(v.x + v.y, v.x), 'Each way to the closed corner can go on in several ways. Multiply before you take them away.']],
    },
  ])

// ---------- 26.04 Digit puzzles ----------

/** Sums and products with letters for digits, and the way in to each. Different letters are different digits, and no number starts with 0. */
const turnedBy = (n: number): readonly [string, 2 | 3, string[]] => [`AB + ${n} = BA`, 2, ['Turning a two-digit number around changes it by 9 times the difference of its digits.', `${n} ÷ 9 = ${n / 9}, so B is ${n / 9} more than A.`]]
const LETTERED: readonly (readonly [eq: string, tier: 2 | 3, way: readonly string[]])[] = [
  turnedBy(18), turnedBy(27), turnedBy(36), turnedBy(45), turnedBy(54),
  ['AB + AB = CA', 2, ['In the ones place, B + B ends in A, so A is even.', 'Twice AB has only two digits, so A is 4 or less. That makes A 2 or 4.']],
  ['AB × 2 = BC', 2, ['The answer has two digits, so A is 4 or less.', 'B comes from doubling A, so it’s twice A, or 1 more than that when the ones carry.']],
  ['AB × 3 = CA', 2, ['The answer has two digits, so A is 3 or less.', 'B × 3 has to end in A. For 1 that needs 7, for 2 it needs 4, and for 3 it needs 1.']],
  ['AB × 5 = CAB', 2, ['The answer is AB and C hundreds more. So 4 times AB is C hundreds.', 'Then AB is C times 25. That can be 25, 50 or 75.']],
  ['AB × B = CAB', 2, ['B × B has to end in B, and B isn’t 0 or 1, so it’s 5 or 6.', 'The answer is C hundreds more than AB. With 5, AB × 4 is C hundreds, so AB is 25 or 75. With 6 nothing works.']],
  ['A + BB = ACC', 2, ['BB is 99 or less, so the answer is in the hundreds and A is 1.', 'Adding 1 to BB has to reach 100, so BB is 99.']],
  ['AB × 6 = CCC', 2, ['CCC is C times 111, and 111 = 3 × 37. So AB is C × 37 ÷ 2, and C is even.', 'With C as 2, AB is 37. With C as 4 it’s 74, and then B would be 4 as well.']],
  ['A × AB = CCC', 3, ['CCC is C times 111, and 111 = 3 × 37. So AB has 37 in it: it’s 37 or 74.', 'Try both: 3 × 37 = 111, and 7 × 74 = 518.']],
  ['AB + BA = CDC', 3, ['AB + BA is 11 times A + B. That’s under 200, so C is 1.', 'The ones say that A + B ends in 1. Two different digits can only make 11.']],
  ['AA + BB = CBC', 3, ['The total is 11 times A + B. That’s under 200, so C is 1.', 'The ones say that A + B ends in 1, so it’s 11, and the total is 121. That makes B 2.']],
  ['AB × 3 = CCB', 3, ['B × 3 ends in B, so B is 0 or 5.', 'The answer is under 300: 110, 115, 220 or 225. Only 225 is 3 times something.']],
  ['AB × 7 = CCB', 3, ['B × 7 ends in B, so B is 0 or 5.', 'The answer is under 700. Going through 110, 115, 220, 225 and so on, only 665 is 7 times something.']],
  ['AAA + B = BCCC', 3, ['Adding one digit takes a three-digit number into the thousands, so B is 1.', 'Only 999 is that close to 1,000, so A is 9.']],
  ['AB × 9 = CBA', 3, ['B × 9 ends in 10 less B, so A and B add up to 10.', 'Try 19, 28, 37, 46 and so on. Only with 91 does B land in the middle.']],
  ['AB × 6 = CBA', 3, ['B × 6 ends in A, so A is even, and it isn’t 0.', 'That leaves 27, 49, 61 and 83. Only with 49 does B land in the middle.']],
  ['AB × AB = CAB', 3, ['B × B ends in B, so B is 0, 1, 5 or 6.', 'The answer has three digits, so AB is under 32. Of 10, 15, 16, 20, 21, 25, 26, 30 and 31, only 25 comes back at the end.']],
  ['A + AB + BA = CCA', 3, ['The answer is CC0 and A more, so AB + BA is CC0.', 'AB + BA is 11 times A + B, and under 200. So it’s 110, and A + B is 10.']],
  ['AB − BA = 5C', 3, ['Turning a number around changes it by 9 times the difference of its digits.', 'The only multiple of 9 in the fifties is 54. So A is 6 more than B.']],
]
const SOLVED = new Map<string, Record<string, number>[]>()
/** Every way to put digits in for the letters. */
function solve(eq: string): Record<string, number>[] {
  const had = SOLVED.get(eq)
  if (had) return had
  const ls = [...new Set(eq.match(/[A-Z]/g) ?? [])], sides = eq.split(' = ').map((s) => s.split(' ')), first = new Set((eq.match(/[A-Z]+/g) ?? []).map((w) => w[0])), out: Record<string, number>[] = []
  const go = (i: number, at: Record<string, number>) => {
    if (i < ls.length) { for (const d of range(10)) if (!Object.values(at).includes(d) && (d || !first.has(ls[i]))) go(i + 1, { ...at, [ls[i]]: d }); return }
    const n = (w: string) => Number([...w].map((c) => at[c] ?? c).join('')), side = ([a, ...rest]: string[]) => { let x = n(a); for (let k = 0; k < rest.length; k += 2) { const y = n(rest[k + 1]); x = rest[k] === '+' ? x + y : rest[k] === '−' ? x - y : rest[k] === '×' ? x * y : x / y } return x }
    if (side(sides[0]) === side(sides[1])) out.push(at)
  }
  go(0, {})
  SOLVED.set(eq, out)
  return out
}
const fill = (eq: string, at: Record<string, number>): string => eq.replace(/[A-Z]/g, (c) => String(at[c]))
const S2604 = skill('ma.s26.04',
  'Finding digits from what they do.',
  'A two-digit number with digits a and b is worth `10a + b`. Turned around, it’s `10b + a`. The two differ by 9 times the difference of the digits. In a sum with letters for digits, start where there’s least freedom. A carry can only be 0 or 1 when two numbers are added.',
  [
    {
      kind: 'turned around', at: [6, 0, 0], told: true, same: (v) => ['turn', v.a, v.b],
      make: (r) => until(() => { const a = r.int(1, 8), b = r.int(a + 1, 9); return { q: `The digits of a two-digit number add up to ${a + b}. Turned around, it makes a number that’s ${9 * (b - a)} bigger. What is the number?`, v: { a, b }, num: 10 * a + b } }),
      steps: (v) => [`Turning it around changes it by 9 times the difference of the digits: ${9 * (v.b - v.a)} ÷ 9 = ${v.b - v.a}.`, `Two digits that add up to ${v.a + v.b} and differ by ${v.b - v.a}: ${v.a} and ${v.b}.`, `It gets bigger, so the smaller digit comes first: ${10 * v.a + v.b}`],
      slips: (v): Wrong[] => [[10 * v.b + v.a, 'That one gets smaller when it’s turned around.'], [v.b - v.a, 'That’s the difference of the digits.']],
    },
    {
      kind: 'the missing digit', at: [6, 0, 0], told: true, same: (v) => ['gap', txt(v, 'd'), v.k],
      make: (r) => until(() => { const k = r.pick([9, 9, 3, 11, 4, 8]), n = r.int(4, 5), at = k === 4 || k === 8 ? n - 1 - r.int(1, k === 8 ? 2 : 1) : r.int(1, n - 1), ds = range(n).map((i) => (i ? r.int(0, 9) : r.int(1, 9))), ok = range(10).filter((d) => Number(ds.map((x, i) => (i === at ? d : x)).join('')) % k === 0); return ok.length !== 1 || ds[at + 1] === 0 ? null : { q: `The number ${ds.map((x, i) => (i === at ? 'N' : x)).join('')} is a multiple of ${k}, where N is a digit nobody can read. Which digit is N?`, v: text({ d: ds.map((x, i) => (i === at ? 'N' : x)).join(''), k, at, x: ok[0] }), num: ok[0] } }),
      steps(v) {
        const ds = [...txt(v, 'd')], known = total(ds.filter((c) => c !== 'N').map(Number)), whole = Number(ds.map((c) => (c === 'N' ? v.x : c)).join(''))
        if (v.k === 9 || v.k === 3) return [`A multiple of ${v.k} has digits that add up to a multiple of ${v.k}.`, `The others add up to ${known}, so the missing one brings it to ${known + v.x}: ${known + v.x} − ${known} = ${v.x}`]
        if (v.k === 11) return ['For a multiple of 11, add every other digit, then the rest. The two sums differ by 0 or by a multiple of 11.', `Try the digits. ${v.x} makes it ${whole}, and ${whole / 11} × 11 = ${whole}.`, `So the digit is ${v.x}`]
        const end = whole % (v.k === 4 ? 100 : 1000); return [`Whether ${v.k} divides it depends only on the last ${v.k === 4 ? 'two' : 'three'} digits.`, `With ${v.x}, those make ${end}, and ${v.k} × ${end / v.k} = ${end}.`, `No other digit works: ${v.x}`]
      },
      slips(v): Wrong[] { const known = total([...txt(v, 'd')].filter((c) => c !== 'N').map(Number)); return [...(v.k === 9 ? [[known % 9, 'That’s what’s left over. The digit has to bring the sum up to a multiple of 9.'] as Wrong] : []), ...range(10).filter((d) => d !== v.x).slice(0, 9).map((d): Wrong => [d, `With ${d}, it isn’t a multiple of ${v.k}.`])] },
    },
    {
      kind: 'letters for digits', at: [0, 7, 0], told: true, same: (v) => ['letters', txt(v, 'eq')],
      make: (r) => lettered(r, 2), steps: (v) => cracked(v), slips: (v) => misread(v),
    },
    {
      kind: 'digits and their sum', at: [0, 6, 0], told: true, same: (v) => ['sum', v.i, v.k],
      make: (r) => until(() => { const i = r.pick([0, 2, 3]), k = i === 0 ? r.int(4, 8) : i === 2 ? r.int(1, 8) : r.int(2, 17), ok = range(90, 10).filter((n) => { const [a, b] = [Math.floor(n / 10), n % 10]; return i === 0 ? n === k * (a + b) : i === 2 ? Math.abs(a - b) === k : a + b === k }); return !ok.length ? null : { q: `How many two-digit numbers ${i === 0 ? `are exactly ${k} times the sum of their digits` : i === 2 ? `have digits that differ by ${k}` : `have digits that add up to ${k}`}?`, v: text({ i, k, ok: keep(ok) }), num: ok.length } }),
      steps(v) { const ok = nums(v, 'ok'); return v.i === 0 ? ['Call the digits a and b. The number is `10a + b`.', `It has to equal ${m(`${v.k}a + ${v.k}b`)}, so ${v.k < 10 ? `${m(`${10 - v.k}a`)} and ${m(v.k === 2 ? 'b' : `${v.k - 1}b`)} are the same` : ''}.`, `Try each a from 1 to 9: that gives ${words(ok.map(String))}. How many: ${ok.length}`] : [v.i === 2 ? `Go through the first digits. For each, look for a second digit ${v.k} more or ${v.k} less.` : 'Go through the first digits. Each one gives one second digit, as long as that’s from 0 to 9.', `They are ${ok.length > 6 ? `${ok.slice(0, 5).join(', ')} and so on, up to ${ok.at(-1)}` : words(ok.map(String))}.`, `How many: ${ok.length}`] },
      slips(v): Wrong[] { const n = nums(v, 'ok').length; return [[n + 1, v.i === 2 || v.i === 3 ? 'A number can’t start with 0, though it can end with it.' : 'Check each one: the number has to be exactly that many times the sum.'], [n - 1, 'One is missing. Remember the ones that end in 0.']] },
    },
    {
      kind: 'a harder one with letters', at: [0, 0, 8], told: true, same: (v) => ['letters', txt(v, 'eq'), txt(v, 'hint')],
      make: (r) => lettered(r, 3), steps: (v) => cracked(v), slips: (v) => misread(v),
    },
    {
      kind: 'how often a digit comes', at: [0, 0, 5], told: true, same: (v) => ['often', v.n, v.d],
      make: (r) => { const n = r.pick([99, 199, 299, 500, 1000, 150, 250]), d = r.int(n === 1000 ? 2 : 1, 9), i = r.int(0, 1), t = range(n, 1).reduce((s, x) => s + [...String(x)].filter((c) => c === String(d)).length, 0); return { q: [`The pages of a book are numbered from 1 to ${n}. How many times is the digit ${d} printed?`, `Someone paints house numbers from 1 to ${n}, one digit at a time. How many times do they paint ${d === 8 ? 'an' : 'a'} ${d}?`][i], v: { n, d, t, by: 0 }, num: t } },
      steps(v) { const at = (p: number) => range(v.n, 1).filter((x) => Math.floor(x / p) % 10 === v.d).length, [a, b, c] = [at(1), at(10), at(100)]; return [`Count each place on its own.`, `In the ones place it comes ${a} times, once in every 10 numbers.`, `In the tens place it comes ${b} times, 10 in a row in every 100.`, ...(c ? [`In the hundreds place it comes ${c === 1 ? 'once' : `${c} times`}.`] : []), `${[a, b, ...(c ? [c] : [])].join(' + ')} = ${v.t}`] },
      slips(v): Wrong[] { const has = range(v.n, 1).filter((x) => String(x).includes(String(v.d))).length, ones = range(v.n, 1).filter((x) => x % 10 === v.d).length; return [[has, 'That’s how many numbers have it. A number like that can have it twice.'], [ones, 'That’s only the ones place.']] },
    },
  ])
function lettered(r: R, tier: 2 | 3) {
  return until(() => {
    const [eq] = r.pick(LETTERED.filter(([, t]) => t === tier)), all = solve(eq)
    if (!all.length) return null
    const at = r.pick(all), ls = Object.keys(at), asked = (eq.match(/[A-Z]{2,}/) ?? ['AB'])[0], n = (x: Record<string, number>) => Number([...asked].map((c) => x[c]).join(''))
    const hint = new Set(all.map(n)).size === 1 ? '' : r.shuffle(ls.filter((l) => new Set(all.filter((x) => x[l] === at[l]).map(n)).size === 1))[0]
    if (hint === undefined || (hint && asked.includes(hint) && r.bool(0.5))) return null
    return { q: `In ${eq}, each letter stands for a digit, and different letters are different digits. No number starts with 0.${hint ? ` ${hint} is ${at[hint]}.` : ''} What number is ${asked}?`.replace(/ ([A-Z]) is (\d)\. What/, ' The letter $1 is $2. What'), v: text({ eq, hint: hint ? `${hint}${at[hint]}` : '', asked, sol: fill(eq, at), n: n(at) }), num: n(at) }
  })
}
const cracked = (v: Vals): string[] => {
  const hint = txt(v, 'hint'), way = LETTERED.find((x) => x[0] === txt(v, 'eq'))![2]
  return [...way, ...(hint ? [`The clue, ${hint[0]} is ${hint[1]}, leaves one way.`] : []), `Check it: ${txt(v, 'sol')}. So ${txt(v, 'asked')} is ${v.n}`]
}
const misread = (v: Vals): Wrong[] => { const eq = txt(v, 'eq'), asked = txt(v, 'asked'), n = (x: Record<string, number>) => Number([...asked].map((c) => x[c]).join('')), all = solve(eq); return [...all.map(n).filter((x) => x !== v.n).slice(0, 8).map((x): Wrong => [x, 'That fits the sum, but not the clue.']), [Number([...String(v.n)].reverse().join('')), 'Those are the digits, the other way round.']] }

// ---------- 26.05 Clocks and calendars ----------

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const NTH = ['first', 'second', 'third', 'fourth'] as const
const HAND = (h: number, mm: number): number => { const d = Math.abs(30 * h + mm / 2 - 6 * mm) % 360; return Math.min(d, 360 - d) }
const two = (n: number): string => String(n).padStart(2, '0')
const S2605 = skill('ma.s26.05',
  'Working with things that go round: hours, days and hands of a clock.',
  'Days go round every 7 and hours every 12, so only the remainder matters. After 100 days it’s the same as after 2, since 98 is a multiple of 7. On a clock face the minute hand moves 6° a minute. The hour hand moves too: half a degree a minute.',
  [
    {
      kind: 'what the clock says later', at: [6, 0, 0], told: true, same: (v) => ['clock', v.h, v.k, v.back],
      make: (r) => { const h = r.int(1, 12), k = r.int(15, 200), b = r.bool(0.35); return { q: `A round clock with 12 hours on it says ${h} o’clock. What hour ${b ? `did it say ${k} hours ago` : `does it say ${k} hours from now`}?`, v: { h, k, back: Number(b) }, num: ((h - 1 + (b ? -k : k)) % 12 + 12) % 12 + 1 } },
      steps: (v) => { const e = v.k % 12, x = ((v.h - 1 + (v.back ? -v.k : v.k)) % 12 + 12) % 12 + 1; return [`Every 12 hours the clock looks the same. ${v.k} ÷ 12 leaves ${e}.`, `So go ${v.back ? 'back' : 'on'} ${e} from ${v.h}${v.back ? (v.h - e < 1 ? ', past 12' : '') : v.h + e > 12 ? ', past 12' : ''}: ${x}`] },
      slips: (v): Wrong[] => [[((v.h - 1 + (v.back ? v.k : -v.k)) % 12 + 12) % 12 + 1, 'That goes the wrong way round.'], [v.k % 12, 'That’s how far the hand moves. Start from the hour it says now.'], [((v.h + (v.back ? -v.k : v.k)) % 10 + 10) % 10, 'The clock goes round every 12 hours, not every 10.']],
    },
    {
      kind: 'what day it is', at: [6, 0, 0], told: true, same: (v) => ['day', v.d, v.k, v.back],
      make: (r) => until(() => { const d = r.int(0, 6), k = r.int(20, 400), b = r.bool(0.35), x = ((d + (b ? -k : k)) % 7 + 7) % 7, e = k % 7; if (e === 0) return null; const no = [...new Set([((d + (b ? k : -k)) % 7 + 7) % 7, (x + 1) % 7, (x + 6) % 7, d])].filter((y) => y !== x).slice(0, 3); return no.length < 3 ? null : { q: `Today is ${DAYS[d]}. What day ${b ? `was it ${k} days ago` : `will it be ${k} days from now`}?`, v: { d, k, back: Number(b), x }, ...four([DAYS[x], 'Only the remainder after whole weeks moves the day.'], ...no.map((y) => [DAYS[y], y === d ? `That would need a whole number of weeks, and ${k} isn’t one.` : y === ((d + (b ? k : -k)) % 7 + 7) % 7 ? 'That counts the wrong way.' : 'That’s a day off. Count the days after today, not today itself.'] as const)) } }),
      steps: (v, p) => [`Every 7 days it’s ${DAYS[v.d]} again. ${v.k} ÷ 7 leaves ${v.k % 7}.`, `So count ${pl(v.k % 7, 'day')} ${v.back ? 'back' : 'on'} from ${DAYS[v.d]}: ${choice(p)}`],
    },
    {
      kind: 'the date of a day', at: [0, 5, 0], told: true, same: (v) => ['date', v.a, v.d, v.n],
      make: (r) => until(() => { const a = r.int(2, 20), on = r.int(0, 6), d = r.int(0, 6), n = r.int(1, 3), first = ((d - on + a - 1) % 7 + 7) % 7 + 1; return d === on ? null : { q: `The ${ORD(a)} of a month is a ${DAYS[on]}. What date is the ${NTH[n]} ${DAYS[d]} of that month?`, v: { a, on, d, n, first }, num: first + 7 * n } }),
      steps: (v) => [`From ${DAYS[v.on]} the ${ORD(v.a)}, go by single days and whole weeks to the first ${DAYS[v.d]}: the ${ORD(v.first)}.`, `The ${NTH[v.n]} one is ${pl(v.n, 'week')} later.`, `${v.first} + ${7 * v.n} = ${v.first + 7 * v.n}`],
      slips: (v): Wrong[] => [[v.first + 7 * (v.n - 1), 'That’s the one a week before.'], [v.first + 7 * (v.n + 1), `The first one is on the ${ORD(v.first)}. Add ${pl(v.n, 'week')}.`], [v.first, 'That’s the first one.']],
    },
    {
      kind: 'the angle between the hands', at: [0, 7, 0], told: true, same: (v) => ['hands', v.h, v.mm],
      make: (r) => until(() => { const h = r.int(1, 12), mm = r.int(3, 14) * 4, x = HAND(h, mm); return !Number.isInteger(x) || x < 10 ? null : { q: `The hands of a round clock show ${h}:${two(mm)}, and the hour hand moves smoothly. What is the angle between the hands, in degrees, going the short way?`, v: { h, mm }, num: x } }),
      steps: (v) => { const a = (30 * (v.h % 12) + v.mm / 2), b = 6 * v.mm, d = Math.abs(a - b); return [`The minute hand is at ${v.mm} × 6 = ${b} degrees from the top.`, `The hour hand is at ${v.h % 12} × 30 = ${30 * (v.h % 12)}, and it has moved ${v.mm / 2} more: ${a}.`, `They’re ${Math.max(a, b)} − ${Math.min(a, b)} = ${d} apart${d > 180 ? '.' : ''}`, ...(d > 180 ? [`The short way round is 360 − ${d} = ${360 - d}`] : [])] },
      slips: (v): Wrong[] => { const flat = Math.abs(30 * (v.h % 12) - 6 * v.mm), x = HAND(v.h, v.mm); return [[Math.min(flat, 360 - flat), 'That leaves the hour hand on the hour. By then it has moved on toward the next one.'], [360 - x, 'That’s the long way round.']] },
    },
    {
      kind: 'when they meet again', at: [0, 4, 0], told: true, same: (v) => ['meet', v.a, v.b, v.i],
      make: (r) => until(() => { const a = r.int(4, 24), b = r.int(a + 1, 30), i = r.int(0, 3); return gcd(a, b) === 1 && a * b > 200 || b % a === 0 ? null : { q: [`One light blinks every ${a} seconds and another every ${b} seconds. They blink together now. How many seconds until they blink together again?`, `A bus leaves every ${a} minutes and a train every ${b} minutes. Both leave now. How many minutes until they next leave together?`, `One runner takes ${a} minutes for a lap, and another takes ${b}. They start side by side. How many minutes until they’re both at the start again?`, `One bell rings every ${a} hours and another every ${b} hours. They’ve just rung together. How many hours until that happens again?`][i], v: { a, b, i }, num: lcm(a, b) } }),
      steps: (v) => [`It has to be a multiple of ${v.a} and of ${v.b}, and the first one there is.`, `Go through the multiples of ${v.b} until ${v.a} divides one: ${range(Math.min(4, lcm(v.a, v.b) / v.b), 1).map((k) => k * v.b).join(', ')}${lcm(v.a, v.b) / v.b > 4 ? ' and so on' : ''}.`, `The first is ${lcm(v.a, v.b)}`],
      slips: (v): Wrong[] => [[v.a * v.b, 'That works, but there’s an earlier time.'], [gcd(v.a, v.b), 'That’s what divides both. This asks for a number both divide.'], [v.b - v.a, 'Then only the gap has gone by.']],
    },
    {
      kind: 'a clock that’s off', at: [0, 0, 6], told: true, same: (v) => ['slow', v.k, v.h, v.fast],
      make: (r) => until(() => { const k = r.pick([2, 3, 4, 5, 6, 10, 12]), fast = r.bool(), h = r.int(3, 11), shown = h * (60 + (fast ? k : -k)); return shown % 60 < 10 || shown >= 720 ? null : { q: `A clock ${fast ? 'gains' : 'loses'} ${k} minutes every hour. It’s set right at noon. Later that day it shows ${Math.floor(shown / 60)}:${two(shown % 60)}. How many hours have really gone by since noon?`, v: { k, fast: Number(fast), h, shown }, num: h } }),
      steps: (v) => { const each = 60 + (v.fast ? v.k : -v.k); return [`In a real hour, its hands move ${each} minutes.`, `Since noon they’ve moved ${Math.floor(v.shown / 60)} × 60 + ${v.shown % 60} = ${v.shown} minutes.`, `So the real hours are ${v.shown} ÷ ${each} = ${v.h}`] },
      slips: (v): Wrong[] => [[frac(v.shown, 60), 'That’s what the clock says. It isn’t right.'], [Math.floor(v.shown / 60), 'The clock is off by more than its minutes. Work out how far its hands have moved.'], [frac(v.shown, 60 + (v.fast ? -v.k : v.k)), v.fast ? 'A clock that gains moves more than 60 minutes in an hour.' : 'A clock that loses moves less than 60 minutes in an hour.']],
    },
    {
      kind: 'a day in another year', at: [0, 0, 5], told: true, same: (v) => ['year', v.d, v.y, v.l],
      make: (r) => until(() => { const d = r.int(0, 6), y = r.int(2, 12), l = r.int(Math.max(0, Math.floor(y / 4) - 0), Math.ceil(y / 4)), t = y + l, x = (d + t) % 7; if (t % 7 === 0) return null; const no = [...new Set([(d + y) % 7, (x + 1) % 7, (x + 6) % 7, d])].filter((z) => z !== x).slice(0, 3); return no.length < 3 ? null : { q: `This year your birthday is on a ${DAYS[d]}. From now to that birthday ${wd(y)} years on, ${l === 0 ? 'no February 29 comes' : l === 1 ? 'February 29 comes once' : `February 29 comes ${wd(l)} times`}. What day will it be on?`, v: { d, y, l, x }, ...four([DAYS[x], 'Each year moves it one day on, and each February 29 one more.'], ...no.map((z) => [DAYS[z], z === (d + y) % 7 && l ? 'That forgets the extra day of each February 29.' : z === d ? 'It moves on by a day each year.' : 'That’s one day off.'] as const)) } }),
      steps: (v, p) => ['A year of 365 days is 52 weeks and 1 day, so a date moves on by one weekday.', `${Cap(wd(v.y))} years move it ${v.y}${v.l ? `, and the extra days ${v.l} more` : ''}: ${v.y} + ${v.l} = ${v.y + v.l}.`, `${v.y + v.l} ÷ 7 leaves ${(v.y + v.l) % 7}, so go on ${pl((v.y + v.l) % 7, 'day')} from ${DAYS[v.d]}: ${choice(p)}`],
    },
    {
      kind: 'how often the hands do it', at: [0, 0, 4], told: true, same: (v) => ['often', v.i, v.t],
      make: (r) => { const i = r.int(0, 1), t = r.int(1, 6) * 12; return { q: [`The hour and minute hands of a clock lie exactly on top of each other now and then. How many times does that happen in ${t} hours, starting just after they meet at noon and counting the last time?`, `The hands of a clock point exactly opposite ways now and then. How many times does that happen in the ${t} hours after noon?`][i], v: { i, t }, num: (11 * t) / 12 } },
      steps: (v) => ['In 12 hours the minute hand goes round 12 times and the hour hand once.', `So the minute hand gains 11 laps, and ${v.i ? 'it’s opposite once in each' : 'it catches the other once in each'}.`, `In ${v.t} hours that’s 11 × ${v.t / 12} = ${(11 * v.t) / 12}`],
      slips: (v): Wrong[] => [[v.t, 'It takes a little over an hour each time, since the hour hand moves on too. So it’s fewer than one an hour.'], [v.t / 12, 'It happens more often than once in 12 hours.']],
    },
  ])

// ---------- 26.06 Last digits and remainders ----------

const lastOf = (a: number, k: number): number => { let x = 1; for (let i = 0; i < k; i++) x = (x * a) % 10; return x }
/** The last digits of a number's powers, as far as they go before they repeat. */
const loop = (a: number): number[] => { const out = [a % 10]; for (;;) { const y = (out.at(-1)! * a) % 10; if (y === out[0]) return out; out.push(y) } }
const S2606 = skill('ma.s26.06',
  'Knowing how a huge number ends without working it out.',
  'The last digit of a product depends only on the last digits you multiply. So the last digits of `7`, `7^2`, `7^3` and on repeat: 7, 9, 3, 1, then 7 again. See how long the pattern is, divide the power by that, and use the remainder. If nothing is left, it’s the last one in the pattern.',
  [
    {
      kind: 'how a product ends', at: [6, 0, 0], told: true, same: (v) => ['ends', v.a, v.b, v.c, v.i],
      make: (r) => until(() => { const a = r.int(12, 999), b = r.int(12, 999), c = r.int(12, 99), i = r.int(0, 1), x = i ? (a * b + c) % 10 : ((a % 10) * (b % 10) * (c % 10)) % 10; return [a, b, c].some((y) => y % 10 < 2) ? null : { q: `You only need the end of a big number here. What is the last digit of ${i ? `${a} × ${b} + ${c}` : `${a} × ${b} × ${c}`}?`, v: { a, b, c, i, x }, num: x } }),
      steps: (v) => { const [a, b, c] = [v.a % 10, v.b % 10, v.c % 10]; return ['Only the last digits matter.', `${a} × ${b} = ${a * b}, which ends in ${(a * b) % 10}.`, v.i ? `${(a * b) % 10} + ${c} = ${((a * b) % 10) + c}, which ends in ${v.x}` : `${(a * b) % 10} × ${c} = ${((a * b) % 10) * c}, which ends in ${v.x}`] },
      slips: (v): Wrong[] => { const [a, b, c] = [v.a % 10, v.b % 10, v.c % 10]; return [[(a + b + c) % 10, 'That adds the last digits. Multiply the ones that are multiplied.'], [(a * b) % 10, `That leaves out the ${v.c}.`], [v.i ? (a * b * c) % 10 : (a * b + c) % 10, v.i ? 'The last number is added, not multiplied.' : 'All three are multiplied.']] },
    },
    {
      kind: 'how a power ends', at: [6, 0, 0], same: (v) => ['power', v.a, v.k],
      make: (r) => until(() => { const a = r.int(2, 9), k = r.int(6, 40); return a === 5 || a === 6 ? null : { q: `What is the last digit of ${m(`${a}^${k}`)}?`, v: { a, k }, num: lastOf(a, k) } }),
      steps: (v) => { const l = loop(v.a), e = v.k % l.length; return [`The last digits of the powers of ${v.a} go ${l.join(', ')}, and then start again.`, `The pattern is ${l.length} long, and ${v.k} ÷ ${l.length} leaves ${e}.`, `So it ends like ${e ? `power ${e}` : `the last one in the pattern`}: ${lastOf(v.a, v.k)}`] },
      slips: (v): Wrong[] => { const l = loop(v.a), e = v.k % l.length; return [[(v.a * v.k) % 10, `That’s ${v.a} times ${v.k}. A power multiplies ${v.a} by itself.`], [l[e], 'That’s one place too far. The first one in the pattern is power 1.'], [l[0], e === 0 ? 'A remainder of 0 means the end of the pattern, not the start.' : 'Use the remainder to see where in the pattern it stops.']] },
    },
    {
      kind: 'what’s left of a power', at: [0, 7, 0], same: (v) => ['left', v.a, v.k, v.n],
      make: (r) => until(() => { const n = r.pick([3, 4, 5, 6, 7, 8, 9, 11, 13]), a = r.int(2, 15), k = r.int(10, 60), len = cycle(a, n); return a % n < 2 || gcd(a, n) > 1 || len > 6 || len < 2 ? null : { q: `What is the remainder when ${m(`${a}^${k}`)} is divided by ${n}?`, v: { a, k, n, len }, num: rem(a, k, n) } }),
      steps: (v) => { const xs = range(v.len, 1).map((i) => rem(v.a, i, v.n)), e = v.k % v.len; return [`The remainders of the first powers of ${v.a} are ${xs.join(', ')}, and then they start again.`, `The pattern is ${v.len} long, and ${v.k} ÷ ${v.len} leaves ${e}.`, `So it’s the same as ${e ? `power ${e}` : 'the last one in the pattern'}: ${rem(v.a, v.k, v.n)}`] },
      slips: (v): Wrong[] => [[(v.a * v.k) % v.n, `That’s for ${v.a} times ${v.k}, not the power.`], [rem(v.a, v.k + 1, v.n), 'That’s one power too many.'], [rem(v.a, v.k - 1, v.n), 'That’s one power too few.']],
    },
    {
      kind: 'zeros at the end', at: [0, 6, 0], told: true, same: (v) => ['zeros', v.n, v.i],
      make: (r) => { const n = r.int(10, 130), i = r.int(0, 1); return { q: i ? `Multiply all the whole numbers from 1 to ${n} together. How many zeros are at the end of the result?` : `The number ${n}! is 1 × 2 × 3 and so on, up to ${n}. How many zeros does it end with?`, v: { n, i }, num: fives(n) } },
      steps: (v) => { const [a, b, c] = [5, 25, 125].map((k) => Math.floor(v.n / k)); return ['Each zero at the end is a 10, and that takes a 2 and a 5. There are plenty of 2s, so count the 5s.', `There ${a === 1 ? 'is' : 'are'} ${pl(a, 'multiple')} of 5 up to ${v.n}, and each has a 5 in it.`, ...(b ? [`But 25 is 5 × 5, so every multiple of 25 brings a second 5. There ${b === 1 ? 'is' : 'are'} ${b} of those.`, ...(c ? ['And 125 is 5 × 5 × 5, so it brings a third.'] : []), `${a} + ${b}${c ? ` + ${c}` : ''} = ${fives(v.n)}`] : [`None of them has a second 5: ${a}`])] },
      slips: (v): Wrong[] => [[Math.floor(v.n / 10), 'That counts only the multiples of 10. A 5 and a 2 make one too.'], [Math.floor(v.n / 5), 'Numbers like 25 have two 5s in them, so they give one more.'], [Math.floor(v.n / 2), 'There are more 2s than 5s. The 5s run out first.']],
    },
    {
      kind: 'two powers together', at: [0, 0, 6], same: (v) => ['two', v.a, v.k, v.b, v.j, v.add],
      make: (r) => until(() => { const a = r.pick([2, 3, 4, 7, 8, 9]), b = r.pick([2, 3, 4, 7, 8, 9]), k = r.int(8, 60), j = r.int(8, 60), add = r.bool(0.7), x = add ? (lastOf(a, k) + lastOf(b, j)) % 10 : (lastOf(a, k) * lastOf(b, j)) % 10; return a === b ? null : { q: `What is the last digit of ${m(`${a}^${k} ${add ? '+' : '·'} ${b}^${j}`)}?`, v: { a, b, k, j, add: Number(add), x }, num: x } }),
      steps: (v) => { const [p, q] = [lastOf(v.a, v.k), lastOf(v.b, v.j)], one = (a: number, k: number) => { const l = loop(a), e = k % l.length; return `Powers of ${a} end in ${l.join(', ')}, over and over. ${k} ÷ ${l.length} leaves ${e}, so this one ends in ${lastOf(a, k)}.` }; return [one(v.a, v.k), one(v.b, v.j), `${p} ${v.add ? '+' : '×'} ${q} = ${v.add ? p + q : p * q}, which ends in ${v.x}`] },
      slips: (v): Wrong[] => { const [p, q] = [lastOf(v.a, v.k), lastOf(v.b, v.j)]; return [[v.add ? (p * q) % 10 : (p + q) % 10, v.add ? 'These are added, not multiplied.' : 'These are multiplied, not added.'], [v.add ? lastOf(v.a + v.b, v.k) : p, 'Work each power out on its own first.'], [q, 'That’s only the second one.']] },
    },
    {
      kind: 'two remainders at once', at: [0, 0, 6], told: true, same: (v) => ['crt', v.a, v.p, v.b, v.q],
      make: (r) => until(() => { const p = r.int(3, 9), q = r.int(p + 1, 13), a = r.int(1, p - 1), b = r.int(1, q - 1), x = range(p * q, 1).find((n) => n % p === a && n % q === b), i = r.int(0, 2); return gcd(p, q) > 1 || !x || x < q + 2 ? null : { q: [`A box of eggs is packed ${p} to a tray with ${a} left over, or ${q} to a tray with ${b} left over. What is the smallest number of eggs it can hold?`, `Dividing a number by ${p} leaves ${a}, and dividing it by ${q} leaves ${b}. What is the smallest whole number it can be?`, `Dancers in rows of ${p} leave ${a} without a row. In rows of ${q} they leave ${b}. What is the smallest number of dancers there can be?`][i], v: { p, q, a, b, x }, num: x } }),
      steps: (v) => { const xs = range(Math.floor(v.x / v.q) + 1).map((k) => v.b + k * v.q); return [`List the numbers that leave ${v.b} after ${v.q}: ${xs.length > 6 ? `${xs.slice(0, 5).join(', ')} and so on` : xs.join(', ')}.`, `Look at what each leaves after ${v.p}. The first that leaves ${v.a} is ${v.x}.`, `Check it: ${v.x} = ${Math.floor(v.x / v.p)} × ${v.p} + ${v.a}`] },
      slips: (v): Wrong[] => [[v.p * v.q + v.a, `That leaves ${v.a} after ${v.p}, but not ${v.b} after ${v.q}.`], [v.x + v.p * v.q, 'That works too, but there’s a smaller one.'], [v.p * v.q, 'That leaves nothing after either.']],
    },
  ])
function rem(a: number, k: number, n: number): number { let x = 1; for (let i = 0; i < k; i++) x = (x * a) % n; return x }
/** How many powers go by before the remainders repeat. */
function cycle(a: number, n: number): number { let x = a % n, k = 1; while (x !== 1 && k < 50) { x = (x * a) % n; k++ } return k }
const fives = (n: number): number => (n < 5 ? 0 : Math.floor(n / 5) + fives(Math.floor(n / 5)))

// ---------- 26.08 Knights and knaves ----------

/** What an islander says, and whether it's true for a given set of knights. */
type Said = readonly [says: string, is: (k: readonly boolean[]) => boolean]
const kn = (k: boolean): string => (k ? 'a knight' : 'a knave')
function sayings(r: R, n: number, me: number, hard: boolean): Said {
  const others = range(n).filter((i) => i !== me), [a, b] = r.shuffle(others), yes = r.bool(), c = r.int(1, n - 1)
  const simple: Said[] = [[`Number ${a + 1} is ${kn(yes)}.`, (k) => k[a] === yes], ...(b !== undefined ? [[`Numbers ${Math.min(a, b) + 1} and ${Math.max(a, b) + 1} are the same kind.`, (k: readonly boolean[]) => k[a] === k[b]] as Said, [`At least one of numbers ${Math.min(a, b) + 1} and ${Math.max(a, b) + 1} is ${kn(yes)}.`, (k: readonly boolean[]) => k[a] === yes || k[b] === yes] as Said] : []), [`Number ${a + 1} and I are ${yes ? 'the same kind' : 'different kinds'}.`, (k) => (k[a] === k[me]) === yes]]
  const deep: Said[] = [[`Exactly ${c === 1 ? 'one of us is a knight' : `${wd(c)} of us are knights`}.`, (k) => k.filter(Boolean).length === c], [`If number ${a + 1} is a knight, so ${b === undefined ? 'am I' : `is number ${b + 1}`}.`, (k) => !k[a] || k[b ?? me]], ['At least one of us is a knave.', (k) => k.some((x) => !x)], [`There are more ${yes ? 'knights' : 'knaves'} than ${yes ? 'knaves' : 'knights'} here.`, (k) => (yes ? 1 : -1) * (2 * k.filter(Boolean).length - n) > 0]]
  return r.pick(hard && r.bool(0.6) ? deep : simple)
}
const worldsOf = (n: number): boolean[][] => range(2 ** n).map((i) => range(n).map((j) => Boolean((i >> j) & 1)))
/** Everyone who's a knight tells the truth, and nobody else does. */
const fits = (says: readonly Said[], k: readonly boolean[]): boolean => says.every(([, is], i) => is(k) === k[i])
const TWO: readonly (readonly [string, (a: boolean, b: boolean) => boolean])[] = [
  ['We’re both knaves.', (a, b) => !a && !b], ['At least one of us is a knave.', (a, b) => !a || !b], ['We’re different kinds.', (a, b) => a !== b], ['We’re the same kind.', (a, b) => a === b], ['The other one is a knight.', (_, b) => b], ['The other one is a knave.', (_, b) => !b], ['At least one of us is a knight.', (a, b) => a || b], ['Exactly one of us is a knight.', (a, b) => a !== b], ['We’re both knights.', (a, b) => a && b],
]
const PAIR = ['Both are knights', 'Only the first is a knight', 'Only the second is a knight', 'Both are knaves'] as const
const S2608 = skill('ma.s26.08',
  'Working out who’s lying from what they say.',
  'Knights always tell the truth, and knaves always lie. Suppose one of them is a knight. Then what they say is true, so follow it. If you end up somewhere impossible, they’re a knave, and what they said is false. Nobody can say “I’m a knave”.',
  [
    {
      kind: 'two of them', at: [10, 0, 0], told: true, same: (v) => ['two', v.x, v.y],
      make: (r) => until(() => {
        const x = r.int(0, TWO.length - 1), y = r.bool(0.4) ? -1 : r.int(0, TWO.length - 1), all = [[true, true], [true, false], [false, true], [false, false]] as const, ok = all.filter(([a, b]) => TWO[x][1](a, b) === a && (y < 0 || TWO[y][1](b, a) === b))
        if (ok.length !== 1) return null
        const w = all.indexOf(ok[0]), why = ([a, b]: readonly [boolean, boolean]) => (TWO[x][1](a, b) !== a ? `Then the first one, ${kn(a)}, ${a ? 'would be lying' : 'would be telling the truth'}.` : `Then the second one, ${kn(b)}, ${b ? 'would be lying' : 'would be telling the truth'}.`)
        return { q: `Knights always tell the truth and knaves always lie. Two of them meet you. The first says: “${TWO[x][0]}” ${y < 0 ? 'The second says nothing.' : `The second says: “${TWO[y][0]}”`} What are they?`, v: { x, y, w }, ...four([PAIR[w], 'Everyone who tells the truth here is a knight, and everyone who lies is a knave.'], ...all.map((k, i) => [PAIR[i], why(k)] as const).filter((_, i) => i !== w)) }
      }),
      steps: (v, p) => [...pairUp(v.x, v.y, [v.w < 2, v.w % 2 === 0]), `So the answer is: ${choice(p)}`],
    },
    {
      kind: 'three of them', at: [0, 8, 0], told: true, same: (_, p) => ['three', p.prompt],
      make: (r) => island(r, 3, false), steps: (v) => unmask(v), slips: (v) => guesses(v),
    },
    {
      kind: 'four of them', at: [0, 0, 6], told: true, same: (_, p) => ['four', p.prompt],
      make: (r) => island(r, 4, false), steps: (v) => unmask(v), slips: (v) => guesses(v),
    },
    {
      kind: 'how many, not who', at: [0, 0, 5], told: true, same: (_, p) => ['deep', p.prompt],
      make: (r) => island(r, 3, true), steps: (v) => unmask(v), slips: (v) => guesses(v),
    },
  ])
/** How two of them are sorted out: one can't be the other kind, and their real kind, or what the other one says, settles the rest. */
function pairUp(x: number, y: number, real: readonly [boolean, boolean]): string[] {
  const NAME = ['the first one', 'the second one'], TOLD = (i: number): string | null => (i ? (y < 0 ? null : TWO[y][0]) : TWO[x][0]), is = (i: number, w: readonly boolean[]): boolean => (i ? (y < 0 ? w[1] : TWO[y][1](w[1], w[0])) : TWO[x][1](w[0], w[1]))
  const quote = (i: number) => `“${TOLD(i)!.slice(0, -1)}”`, both = (i: number, k: boolean): boolean[][] => [true, false].map((o) => (i ? [o, k] : [k, o])), tell = (k: boolean) => (k ? 'true' : 'false')
  /** Supposing one is this kind: the lines up to where it breaks, or null when it doesn't. */
  const no = (i: number): string[] | null => {
    if (TOLD(i) === null) return null
    const j = 1 - i, k = !real[i], left = both(i, k).filter((w) => is(i, w) === k), open = `Suppose ${NAME[i]} is ${kn(k)}. Then ${quote(i)}`
    if (!left.length) return [`${open} would have to be ${tell(k)}, and it can’t be.`]
    if (TOLD(j) === null || left.some((w) => is(j, w) === w[j])) return null
    return left.length === 1 ? [`${open} is ${tell(k)}, so ${NAME[j]} is ${kn(left[0][j])}.`, `But then ${quote(j)} would be ${tell(is(j, left[0]))}, and ${kn(left[0][j])} can’t say that.`] : [`${open} is ${tell(k)}, whatever ${NAME[j]} is.`, `But then neither kind could say ${quote(j)}.`]
  }
  const ways = [0, 1].flatMap((i): string[][] => {
    const start = no(i), j = 1 - i, k = real[i]
    if (!start) return []
    const left = both(i, k).filter((w) => is(i, w) === k), so = `So ${NAME[i]} is ${kn(k)}, and what they said is ${tell(k)}.`
    return [[...start, so, left.length === 1 ? `That makes ${NAME[j]} ${kn(real[j])}.` : `Now only ${kn(real[j])} could say ${quote(j)}, so that’s what ${NAME[j]} is.`]]
  })
  if (!ways.length) throw new Error(`no way in: ${x}, ${y}`)
  return ways.sort((a, b) => a.length - b.length)[0]
}
/** What follows about the others once one of them is taken to be a knight or a knave, one person's words at a time. */
function follow(says: readonly Said[], who: number, knight: boolean): { lines: string[]; k: (boolean | null)[]; stuck: boolean; broke: boolean } {
  const n = says.length, k: (boolean | null)[] = range(n).map((i) => (i === who ? knight : null)), out: string[] = []
  for (;;) {
    const order = [...range(n).filter((j) => k[j] !== null), ...range(n).filter((j) => k[j] === null)]
    let moved = false
    for (const j of order) {
      const [text, is] = says[j], quote = `“${text.slice(0, -1)}”`, left = worldsOf(n).filter((w) => w.every((x, i) => k[i] === null || k[i] === x) && is(w) === w[j])
      if (!left.length) { out.push(k[j] === null ? `Look at number ${j + 1}: ${quote}. Neither kind could say that now.` : `But number ${j + 1}, ${kn(k[j]!)}, says ${quote}, and that would be ${k[j] ? 'false' : 'true'}.`); return { lines: out, k, stuck: false, broke: true } }
      const sure = range(n).filter((i) => k[i] === null && left.every((w) => w[i] === left[0][i]))
      if (!sure.length) continue
      const kinds = joinedBy(sure.map((i) => `number ${i + 1} is ${kn(left[0][i])}`))
      const now = new Set(worldsOf(n).filter((w) => w.every((x, i) => k[i] === null || k[i] === x)).map(is))
      out.push(k[j] === null ? `Look at number ${j + 1}: ${quote}. ${now.size === 1 ? `That’s ${[...now][0]} now, so number ${j + 1} is ${kn(left[0][j])}` : `Whichever kind they are, that means ${kinds}`}.` : `Number ${j + 1} is ${kn(k[j]!)}, so ${quote} is ${k[j] ? 'true' : 'false'}. That means ${kinds}.`)
      for (const i of sure) k[i] = left[0][i]
      moved = true
      break
    }
    if (!moved) return { lines: out, k, stuck: k.includes(null), broke: false }
  }
}
const joinedBy = (xs: readonly string[]): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
/** The shortest way in: someone who can't be one kind, and what their real kind then says about the rest. */
function wayIn(says: readonly Said[], k: readonly boolean[], most: number): string[] | null {
  const all = range(says.length).flatMap((p) => { const no = follow(says, p, !k[p]), yes = follow(says, p, k[p]); return no.broke && !yes.broke && !yes.stuck ? [[`Suppose number ${p + 1} is ${kn(!k[p])}. See what follows.`, ...no.lines, `So number ${p + 1} is ${kn(k[p])}.`, ...yes.lines]] : [] }).sort((a, b) => a.length - b.length)
  return all.length && all[0].length <= most ? all[0] : null
}
function island(r: R, n: number, hard: boolean) {
  return until(() => {
    const says = range(n).map((i) => sayings(r, n, i, hard)), ok = worldsOf(n).filter((k) => fits(says, k))
    if (ok.length !== 1 || !ok[0].some(Boolean) || (ok[0].every(Boolean) && r.bool(0.8)) || new Set(says.map((x) => x[0])).size < n || (hard && !says.some((x) => /^(Exactly|If|There|At least one of us)/.test(x[0])))) return null
    const k = ok[0].flatMap((x, i) => (x ? [i + 1] : [])), tale = wayIn(says, ok[0], n === 3 && !hard ? 5 : 7), q = `Knights always tell the truth and knaves always lie. ${Cap(wd(n))} of them, numbered 1 to ${n}, each say one thing. ${says.map((x, i) => `(${i + 1}) “${x[0]}”`).join(' ')} Which are knights? List every one.`
    return !tale || q.length > 370 ? null : { q, v: text({ n, k: keep(k), tale }), text: k.join(', '), form: 'set' as const }
  })
}
const unmask = (v: Vals): string[] => [...txts(v, 'tale'), `So the knights are: ${m(list(nums(v, 'k')))}`]
const guesses = (v: Vals): Wrong[] => { const k = nums(v, 'k'), all = range(v.n, 1), rest = all.filter((i) => !k.includes(i)); return [...(rest.length ? [[list(rest), 'Those are the knaves.'] as Wrong, [list(all), 'Someone has to be lying. Check what each one says.'] as Wrong] : []), ...all.map((i): Wrong => { const other = k.includes(i) ? k.filter((j) => j !== i) : [...k, i]; return [list(other), `Look at number ${i} again. Check what they said against the rest.`] }).filter(([t]) => t !== '')] }

export const PUZZLE_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s26.01': S2601, 'ma.s26.02': S2602, 'ma.s26.03': S2603, 'ma.s26.04': S2604, 'ma.s26.05': S2605, 'ma.s26.06': S2606, 'ma.s26.08': S2608 }
