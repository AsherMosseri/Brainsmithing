// Strand 24, how a proof goes (24.06), the pigeonhole principle (24.11), and
// how much work an algorithm does (24.16). A proof is asked about by its first
// line, its next step, a missing reason, or the line where it goes wrong. The
// broken ones are old mistakes everyone makes, written out here for the app.

import {
  Cap, choice, down, factorial, four, keep, list, m, nums, pl, range, S, skill, sum, total, txt, until, wd, words,
  type FullMaker, type Vals, type Wrong,
} from './kit.ts'

const text = (o: Record<string, unknown>): Vals => o as unknown as Vals

// ---------- 24.06 Methods of proof ----------

/** "If p, then q", with each part's opposite, as they'd stand at the top of a proof. */
const CLAIMS: readonly { p: string; q: string; notP: string; notQ: string }[] = [
  { p: '`n^2` is even', q: '`n` is even', notP: '`n^2` is odd', notQ: '`n` is odd' }, { p: '`3n + 2` is odd', q: '`n` is odd', notP: '`3n + 2` is even', notQ: '`n` is even' }, { p: '`ab` is odd', q: '`a` and `b` are both odd', notP: '`ab` is even', notQ: 'at least one of `a` and `b` is even' },
  { p: '`x + y > 10`', q: '`x` or `y` is over 5', notP: '`x + y ≤ 10`', notQ: '`x` and `y` are both 5 or less' }, { p: '`x^2` isn’t 9', q: '`x` isn’t 3', notP: '`x^2` is 9', notQ: '`x` is 3' }, { p: '`n^2` is a multiple of 3', q: '`n` is a multiple of 3', notP: '`n^2` isn’t a multiple of 3', notQ: '`n` isn’t a multiple of 3' },
  { p: '`xy = 0`', q: '`x` or `y` is 0', notP: '`xy` isn’t 0', notQ: 'neither `x` nor `y` is 0' }, { p: '`5n` is even', q: '`n` is even', notP: '`5n` is odd', notQ: '`n` is odd' }, { p: '`a + b` is odd', q: 'at least one of `a` and `b` is even', notP: '`a + b` is even', notQ: '`a` and `b` are both odd' },
]
const WAYS_IN = ['directly', 'by its contrapositive', 'by contradiction'] as const
/** Sums whose totals have a rule: the term, the total for n, and the first few as printed. */
const SUMS: readonly { a: number; b: number; goes: string; is: string }[] = [
  { a: 2, b: -1, goes: '1 + 3 + 5 + … + (2n − 1)', is: 'n^2' }, { a: 2, b: 0, goes: '2 + 4 + 6 + … + 2n', is: 'n(n + 1)' }, { a: 1, b: 0, goes: '1 + 2 + 3 + … + n', is: '(n(n + 1))/2' }, { a: 4, b: -3, goes: '1 + 5 + 9 + … + (4n − 3)', is: 'n(2n − 1)' }, { a: 3, b: -2, goes: '1 + 4 + 7 + … + (3n − 2)', is: '(n(3n − 1))/2' }, { a: 6, b: -3, goes: '3 + 9 + 15 + … + (6n − 3)', is: '3n^2' }, { a: 4, b: -1, goes: '3 + 7 + 11 + … + (4n − 1)', is: 'n(2n + 1)' }, { a: 2, b: 1, goes: '3 + 5 + 7 + … + (2n + 1)', is: 'n(n + 2)' }, { a: 8, b: -4, goes: '4 + 12 + 20 + … + (8n − 4)', is: '4n^2' }, { a: 5, b: -4, goes: '1 + 6 + 11 + … + (5n − 4)', is: '(n(5n − 3))/2' },
]
/** Arguments that go wrong: a setting, the lines, the number of the first bad one, and what's wrong with it. */
const BROKEN: readonly { tell: string; lines: readonly string[]; at: number; why: string }[] = [
  { tell: 'Let a and b be the same number, and not 0.', lines: ['So `a^2 = ab`.', 'Take `b^2` from both sides: `a^2 − b^2 = ab − b^2`.', 'Factor: `(a + b)(a − b) = b(a − b)`.', 'Divide by `a − b`: `a + b = b`.', 'Since `a = b`, that says `2b = b`, so 2 = 1.'], at: 4, why: 'Since a and b are the same, a − b is 0, and nothing can be divided by 0.' },
  { tell: 'Claim: two odd numbers always add up to an even number.', lines: ['Call the two odd numbers `2k + 1` and `2k + 1`.', 'They add up to `4k + 2`.', 'That’s `2(2k + 1)`, which is even.', 'So it’s true for any two odd numbers.'], at: 1, why: 'With the same k in both, the two numbers are equal. They need a letter each.' },
  { tell: 'Claim: the number 15 is a multiple of 6.', lines: ['Every multiple of 6 is a multiple of 3.', 'The number 15 is a multiple of 3.', 'So 15 is a multiple of 6.'], at: 3, why: 'That uses the converse of line 1. A multiple of 3 doesn’t have to be a multiple of 6.' },
  { tell: 'Claim: 3 = −3.', lines: ['Let `x = −3`.', 'Then `x^2 = 9`.', 'So `√(x^2) = 3`.', 'Also `√(x^2) = x`.', 'So `x = 3`.'], at: 4, why: 'A square root is never negative, so when x is −3 the root of its square is 3, not x.' },
  { tell: 'Claim: `n^2 + n + 11` is prime for every whole number n from 1 up.', lines: ['For n = 1 it’s 13, a prime.', 'For n = 2 it’s 17, a prime.', 'For n = 3 it’s 23, a prime.', 'So it’s prime for every n.'], at: 4, why: 'A few examples don’t prove it for every n. At n = 10 it’s 121, which is 11 × 11.' },
  { tell: 'Claim: the marbles in any bag are all one color.', lines: ['In a bag of one marble, they are.', 'Suppose it’s true for every bag of k marbles.', 'In a bag of k + 1, leave out the first marble. The rest match.', 'Leave out the last one instead. The rest match.', 'Those two groups share a marble, so all k + 1 match.'], at: 5, why: 'With 2 marbles the two groups are one marble each, and they share none.' },
  { tell: 'Claim: if `n^2` is even, then n is even.', lines: ['Suppose n is even, so `n = 2k`.', 'Then `n^2 = 4k^2`.', 'That’s `2(2k^2)`, which is even.', 'So if `n^2` is even, n is even.'], at: 4, why: 'Lines 1 to 3 prove the converse: if n is even, its square is. That isn’t the claim.' },
  { tell: 'A path up a hill is 6 miles long. Someone walks up it and back down.', lines: ['Going up at 2 miles an hour takes 3 hours.', 'Going down at 6 miles an hour takes 1 hour.', 'The average of 2 and 6 is 4.', 'So their average speed was 4 miles an hour.'], at: 4, why: 'It’s 12 miles in 4 hours, which is 3 miles an hour. More time was spent going slowly.' },
  { tell: 'Claim: `x^2 = 4x` has one solution.', lines: ['Start with `x^2 = 4x`.', 'Divide both sides by x: `x = 4`.', 'Check: 16 = 16.', 'So 4 is the only solution.'], at: 2, why: 'x could be 0, and then dividing by it isn’t allowed. That’s the solution that got lost.' },
  { tell: 'Claim: 5 = 7.', lines: ['Start with 25 = 9 + 16.', 'So the square root of 25 is the square root of `9 + 16`.', 'That’s the root of 9 plus the root of 16.', 'So it’s 3 + 4, which is 7.', 'But the root of 25 is 5, so 5 = 7.'], at: 3, why: 'The root of a sum isn’t the sum of the roots.' },
  { tell: 'Claim: every prime is odd.', lines: ['A prime is divided only by 1 and itself.', 'Every even number is divided by 2.', 'So no even number is prime.', 'So every prime is odd.'], at: 3, why: '2 is even, and it’s only divided by 1 and itself. So it’s a prime.' },
  { tell: 'Claim: if 6 divides a product, it divides one of the two numbers.', lines: ['The number 2 is a prime. If it divides a product, it divides one of the numbers.', 'The same goes for 3, since it’s a prime.', 'Since 6 is 2 × 3, the same goes for 6.'], at: 3, why: 'The 2 and the 3 can come from different numbers: 6 divides 4 × 9, and it doesn’t divide 4 or 9.' },
  { tell: 'Claim: a price that goes up 20% and then down 20% ends where it started.', lines: ['A price of $100 goes up 20%, to $120.', 'Then it goes down 20%.', 'The two changes are the same size, so they cancel.', 'So it’s $100 again.'], at: 3, why: '20% of $120 is $24, not $20. It ends at $96.' },
  { tell: 'Two sides of a triangle are 3 and 8.', lines: ['Two sides together are longer than the third.', 'So the third side is under 11.', 'So any length under 11 works.'], at: 3, why: 'The third side also has to be over 5, since 3 and the third side together are longer than 8.' },
  { tell: 'Let a be bigger than b.', lines: ['So `a > b`.', 'Multiply both sides by c: `ac > bc`.', 'So a bigger number times c is always bigger.'], at: 2, why: 'If c is negative the sign turns around, and if c is 0 the two sides are equal.' },
  { tell: 'Not every bird can fly.', lines: ['A penguin is a bird, and it can’t fly.', 'So it’s false that every bird can fly.', 'So no bird can fly.'], at: 3, why: 'The opposite of “every” is “at least one doesn’t”, not “none does”.' },
]
/** A step in an argument, and the reason that carries it, with three that don't. */
const REASONS: readonly { tell: string; ask: string; right: string; wrong: readonly (readonly [string, string])[]; steps: string }[] = [
  { tell: 'Let n be odd. Then n is `2k + 1` for some whole number k.', ask: 'What makes that true?', right: 'An odd number is one more than an even one', wrong: [['Every whole number can be written that way', '4 can’t. It would need k to be a half.'], ['The number k is odd too', 'The number k can be anything. For 5 it’s 2.'], ['Odd numbers are never prime', 'Many are, like 7. It has nothing to do with this.']], steps: 'Every even number is 2 times something, and an odd one is one past that.' },
  { tell: 'The number n(n + 1) is always even, for any whole number n.', ask: 'What makes that true?', right: 'One of any two numbers in a row is even', wrong: [['Both of the numbers are even', 'Two numbers in a row are never both even.'], ['Any product of two numbers is even', '3 × 5 is 15.'], ['It’s true when n is 2', 'One example doesn’t cover every n.']], steps: 'The two numbers are neighbors, and evens come every other number.' },
  { tell: 'Suppose there’s a biggest whole number, N. Then N + 1 is a whole number, and it’s bigger than N.', ask: 'What does that show?', right: 'There’s no biggest whole number', wrong: [['N + 1 is the biggest whole number', 'The same step works on N + 1, so it isn’t either.'], ['N isn’t a whole number', 'N was picked as one. What’s false is that it’s the biggest.'], ['Nothing, since N isn’t known', 'It works whatever N is, and that’s why it proves something.']], steps: 'Supposing it leads to something that can’t be: a number bigger than the biggest.' },
  { tell: 'Suppose √2 is a/b in lowest terms. A few lines later, a and b both turn out to be even.', ask: 'Why does that finish the proof?', right: 'In lowest terms, a and b can’t share a factor of 2', wrong: [['Then √2 would be even', '√2 isn’t a whole number, so it’s neither odd nor even.'], ['An even number can’t be on the bottom', 'It can, as in 3/4.'], ['Two even numbers can’t be divided', '6 ÷ 2 is fine.']], steps: 'Two even numbers can both be halved, so the fraction wasn’t in lowest terms after all.' },
  { tell: 'To prove something for every whole number from 1 up, someone shows two things. It’s true for 1. And if it’s true for k, it’s true for k + 1.', ask: 'Why is it true for 3?', right: 'It’s true for 1, so for 2, and so for 3', wrong: [['They checked it for 3', 'They only checked 1. The rest follows step by step.'], ['3 is a small number', 'It works the same way for 3,000.'], ['It’s true for k, and k can be 3', 'They showed what follows if it’s true for k, not that it is.']], steps: 'Start at 1. Each step carries it to the next number.' },
  { tell: 'Take `2k` and `2j`, where k and j are whole numbers. They add up to `2k + 2j = 2(k + j)`.', ask: 'What has been shown?', right: 'Any two even numbers add up to an even number', wrong: [['An even number is twice an even number', '6 is twice 3.'], ['Two equal numbers add up to an even number', 'That’s true, but k and j can be different here.'], ['It’s true only when k and j are even', 'They can be any whole numbers.']], steps: 'k and j can be any whole numbers, so 2k and 2j are any two even ones, and the sum is 2 times something.' },
  { tell: 'To prove “if `n^2` is even, then n is even”, someone supposes that n is odd and shows that `n^2` is odd.', ask: 'Why is that enough?', right: 'The contrapositive says the same as the claim', wrong: [['The converse says the same as the claim', 'It doesn’t, and this isn’t the converse either.'], ['Odd numbers are the only ones that matter', 'Both kinds matter. This rules out the one bad case.'], ['It was true for every n they tried', 'They showed it for every odd n, not by trying.']], steps: 'They went from “not q” to “not p”. That’s the contrapositive.' },
  { tell: 'To show that a claim about every whole number is false, someone gives a single number that breaks it.', ask: 'Is that enough, and why?', right: 'Yes: “every” is false if one number breaks it', wrong: [['No: one example never settles anything', 'One example can’t prove an “every”, but it can break one.'], ['No: at least half of the numbers have to break it', 'One is enough to make “every” false.'], ['Yes: then the claim is false for all numbers', 'It can still be true for many of them.']], steps: 'The opposite of “every one does” is “at least one doesn’t”.' },
  { tell: 'Someone wants to show that x and y are equal. They prove that `x ≤ y`, and then that `y ≤ x`.', ask: 'Why does that do it?', right: 'If they differed, one of the two would be false', wrong: [['Both of them have an equals sign', 'Either one alone could be true with x and y different.'], ['They have shown that x is less than y', 'They showed “at most”, both ways round.'], ['It’s true only when x and y are 0', 'It works for any numbers.']], steps: 'If x were bigger, the first would fail. If y were bigger, the second would.' },
  { tell: 'There are finitely many primes, someone supposes. They multiply them all and add 1.', ask: 'Why does none of those primes divide the result?', right: 'Dividing by any of them leaves 1', wrong: [['The result has to be prime', 'It doesn’t. But whatever prime divides it isn’t on the list.'], ['The result is too big', 'Big numbers can be divided too.'], ['The result is odd', 'That only rules out 2.']], steps: 'Each prime divides the product exactly, and then there’s 1 left over.' },
]
const GROWS: readonly (readonly [string, (n: number, c: number) => number, (n: number, c: number) => number, readonly number[], string])[] = [
  ['2^n > cn', (n) => 2 ** n, (n, c) => c * n, [3, 4, 5, 6, 7, 8, 10, 12, 15, 20], '#n'], ['n^2 > cn + 1', (n) => n * n, (n, c) => c * n + 1, [2, 3, 4, 5, 6, 7, 8, 9], '#n + 1'], ['3^n > cn', (n) => 3 ** n, (n, c) => c * n, [10, 15, 20, 30, 50], '#n'], ['2^n > n + c', (n) => 2 ** n, (n, c) => n + c, [10, 20, 30, 50, 100], 'n + #'],
]
const LEFTS = ['2^n', 'n^2', '3^n', '2^n'] as const
const fromWhere = (i: number, c: number): number => { let k = 60; while (k > 0 && GROWS[i][1](k, c) > GROWS[i][2](k, c)) k--; return k + 1 }
const S2406 = skill('ma.s24.06',
  'Knowing how a proof starts, what it needs next, and where one goes wrong.',
  'A direct proof supposes the first part and works to the second. A contrapositive proof supposes the second part is false, and shows the first is too. A contradiction supposes the claim is false, and finds something impossible. Induction shows the first case, and that each case gives the next.',
  [
    {
      kind: 'how it starts', at: [7, 0, 0], told: true, same: (v) => ['start', v.i, v.w],
      make(r) {
        const i = r.int(0, CLAIMS.length - 1), c = CLAIMS[i], w = r.int(0, 2), all: readonly (readonly [string, string])[] = [[`Suppose ${c.p}.`, 'That starts a direct proof.'], [`Suppose ${c.notQ}.`, 'That starts a proof of the contrapositive.'], [`Suppose ${c.p}, and ${c.notQ}.`, 'That starts a proof by contradiction.'], [`Suppose ${c.q}.`, 'That supposes the very thing to be proved. It would prove the converse.']]
        return { q: `Here the letters are whole numbers. The claim is this. If ${c.p}, then ${c.q}. To prove it ${WAYS_IN[w]}, what do you write first?`, v: { i, w }, ...four(all[w], ...all.filter((_, k) => k !== w)) }
      },
      steps: (v, p) => [['A direct proof starts from the first part and works its way to the second.', 'The contrapositive is “if not the second, then not the first”. So start from the second part being false.', 'The claim fails only when the first part is true and the second is false. Suppose exactly that.'][v.w], `So write: ${choice(p)}`],
    },
    {
      kind: 'how far it reaches', at: [5, 5, 0], told: true, same: (v) => ['reach', v.b, v.s, txt(v, 'xs')],
      make: (r, tier) => until(() => {
        const b = r.int(1, 5), s = tier === 1 ? r.int(1, 2) : r.int(2, 4), xs = r.shuffle(range(b + 5 * s + 6, 1)).slice(0, 5).sort((a, c) => a - c), ok = xs.filter((x) => x >= b && (x - b) % s === 0)
        return ok.length < 1 || ok.length > 4 || xs[0] >= b && b > 1 && tier === 1 ? null : { q: `Someone shows that a claim is true for ${b}. They also show that whenever it’s true for a whole number k, it’s true for k + ${s}. Which of ${words(xs.map(String))} does that prove it for? List every one.`, v: text({ b, s, xs: keep(xs) }), text: list(ok), form: 'set' }
      }),
      steps(v) { const xs = nums(v, 'xs'), ok = xs.filter((x) => x >= v.b && (x - v.b) % v.s === 0); return [`Start at ${v.b} and go up by ${v.s} each time.`, `That reaches ${range(6).map((i) => v.b + i * v.s).join(', ')} and so on.`, `The ones on the list it reaches: ${m(list(ok))}`] },
      slips(v): Wrong[] { const xs = nums(v, 'xs'), ok = xs.filter((x) => x >= v.b && (x - v.b) % v.s === 0), up = xs.filter((x) => x >= v.b); return [[list(up), `The step is ${v.s}, so it skips some numbers.`], [list(xs), `Nothing says that it’s true below ${v.b}.`], [list(xs.filter((x) => Math.abs(x - v.b) % v.s === 0)), `The steps only go up from ${v.b}.`], ...ok.map((x): Wrong => [list(ok.filter((y) => y !== x)), `It reaches ${x} too: ${v.b} and then steps of ${v.s}.`])].filter(([t]) => t !== '') as Wrong[] },
    },
    {
      kind: 'the next term', at: [0, 6, 0], told: true, same: (v) => ['term', v.i],
      make(r) { const i = r.int(0, SUMS.length - 1), x = SUMS[i]; return { q: `To prove ${x.goes} = ${m(x.is)} by induction, you suppose it for n = k. What expression in k do you add to both sides to get to k + 1?`, v: { i }, text: sum([[x.a, 'k'], [x.a + x.b, '']]), form: 'any', letters: 'k' } },
      steps(v) { const x = SUMS[v.i], t = (l: string) => sum([[x.a, l], [x.b, '']]); return [`The last number added is ${m(t('n'))}, for n.`, `The next one has k + 1 in place of n: ${m(x.a === 1 ? 'k + 1' : `${x.a}(k + 1)${x.b ? ` ${x.b < 0 ? '−' : '+'} ${Math.abs(x.b)}` : ''}`)}.`, `So you add: ${m(sum([[x.a, 'k'], [x.a + x.b, '']]))}`] },
      slips(v): Wrong[] { const x = SUMS[v.i]; return [[sum([[x.a, 'k'], [x.b, '']]), 'That’s the last number for k, which is in the sum already.'], [sum([[x.a, 'k'], [x.b + 1, '']]), `Put k + 1 in for n. The ${x.a === 1 ? 'whole of it counts' : `${x.a} multiplies all of it`}.`], [String(x.a), 'That’s how much each number grows by. You add the whole next number.']] },
    },
    {
      kind: 'where it starts to be true', at: [0, 6, 0], told: true, same: (v) => ['from', v.i, v.c],
      make: (r) => { const i = r.int(0, GROWS.length - 1), c = r.pick(GROWS[i][3]), x = fromWhere(i, c); return { q: `Someone wants to prove by induction that ${m(`${LEFTS[i]} > ${GROWS[i][4].replace('#', String(c))}`)} for every whole number n from some number on. What is the smallest number they can start from?`, v: { i, c, x }, num: x } },
      steps(v) { const [, f, g] = GROWS[v.i], row = (n: number) => `For n = ${n} it’s ${S(f(n, v.c))} and ${S(g(n, v.c))}`; return ['Try numbers and compare the two sides.', `${v.x > 1 ? `${row(v.x - 1)}, so it isn’t true yet. ` : ''}${row(v.x)}, so it is.`, `From there the left side grows faster, so it stays true. Start from: ${v.x}`] },
      slips: (v): Wrong[] => [[v.x + 1, 'It’s true one number earlier too.'], [v.x - 1, 'It isn’t true there yet. Work out both sides.'], [1, v.x > 2 ? 'It may hold for small numbers and then fail. It has to hold from there on.' : 'Work out both sides for n = 1.']],
    },
    {
      kind: 'where it goes wrong', at: [0, 0, 8], told: true, same: (v) => ['broken', v.i],
      make(r) { const i = r.int(0, BROKEN.length - 1), x = BROKEN[i]; return { q: `${x.tell} ${x.lines.map((l, k) => `(${k + 1}) ${l}`).join(' ')} Which line goes wrong first?`, v: { i }, num: x.at } },
      steps: (v) => { const x = BROKEN[v.i]; return [x.at > 1 ? `Take the lines one at a time. ${x.at === 2 ? 'The first one is' : `The first ${wd(x.at - 1)} are`} fine.` : 'Take the lines one at a time, starting with the first.', x.why, `So the line that goes wrong first is: ${x.at}`] },
      slips: (v): Wrong[] => { const x = BROKEN[v.i]; return x.lines.map((_, k): Wrong => [k + 1, k + 1 < x.at ? 'That line is true, or it’s only a start. Look further down.' : 'Something goes wrong before that line. Look further up.']).filter(([k]) => k !== x.at) },
    },
    {
      kind: 'the reason', at: [0, 0, 6], told: true, same: (v) => ['reason', v.i],
      make(r) { const i = r.int(0, REASONS.length - 1), x = REASONS[i]; return { q: `${x.tell} ${x.ask}`, v: { i }, ...four([x.right, 'That’s what the step rests on.'], ...x.wrong) } },
      steps: (v, p) => [REASONS[v.i].steps, `So: ${choice(p)}`],
    },
  ])

// ---------- 24.11 The pigeonhole principle ----------

/** Things sorted into so many boxes: how it's told, and what one box is called. */
const BOXES: readonly { n: number; tell: (k: string) => string; what: string; same: string; there?: (n: number) => string }[] = [
  { n: 12, tell: (k) => `Everyone in a room was born in one of the 12 months. ${k}`, what: 'people', same: 'share a birth month' }, { n: 7, tell: (k) => `Each student in a class picks a day of the week. ${k}`, what: 'students', same: 'pick the same day' }, { n: 26, tell: (k) => `Everyone in a group has a first name that starts with one of the 26 letters. ${k}`, what: 'people', same: 'share a first letter' },
  { n: 10, tell: (k) => `Everyone in a line has a ticket, and you look at its last digit, from 0 to 9. ${k}`, what: 'people', same: 'share a last digit' }, { n: 50, tell: (k) => `Everyone at a camp comes from one of the 50 states. ${k}`, what: 'campers', same: 'come from the same state' }, { n: 5, tell: (k) => `A drawer has socks in 5 colors, plenty of each, and you pull some out in the dark. ${k}`, what: 'socks', same: 'match', there: (n) => `You pull out ${n} socks.` },
  { n: 6, tell: (k) => `A number cube has 6 sides, and you roll it again and again. ${k}`, what: 'rolls', same: 'show the same number', there: (n) => `You make ${n} rolls.` }, { n: 8, tell: (k) => `Every robot in a hall is painted one of 8 colors. ${k}`, what: 'robots', same: 'match' }, { n: 4, tell: (k) => `Cards are dealt from a deck with 4 suits, 13 cards in each. ${k}`, what: 'cards', same: 'share a suit', there: (n) => `You get ${n} cards.` }, { n: 24, tell: (k) => `Each message on a phone came in during one of the 24 hours of the day. ${k}`, what: 'messages', same: 'came in the same hour' },
]
/** How many there are, as its story would say it. */
const count = (b: (typeof BOXES)[number], n: number): string => b.there?.(n) ?? `There are ${n} ${b.what}.`
const S2411 = skill('ma.s24.11',
  'Showing that two things must match, without finding them.',
  'Put more things than boxes into the boxes, and some box gets two. To be sure of 3 in one box, first fill every box with 2. One more has to make a third. So picture the worst luck: spread things as evenly as you can, and then add one.',
  [
    {
      kind: 'sure of two', at: [7, 0, 0], told: true, same: (v) => ['two', v.i],
      make(r) { const i = r.int(0, BOXES.length - 1), b = BOXES[i], w = r.int(0, 1); return { q: b.tell(w ? `What is the smallest number of ${b.what} that makes sure of two that ${b.same}?` : `How many ${b.what} do you need, at least, to be certain that two of them ${b.same}?`), v: { i, w }, num: b.n + 1 } },
      steps: (v) => { const b = BOXES[v.i]; return [`The worst luck is ${b.n} ${b.what}, one of each kind, and no two match.`, `One more has to match one of them: ${b.n} + 1 = ${b.n + 1}`] },
      slips: (v): Wrong[] => [[BOXES[v.i].n, 'They could all be different. One more settles it.'], [2, 'Two might match, but it isn’t certain.'], [2 * BOXES[v.i].n, 'That’s more than you need.']],
    },
    {
      kind: 'must some share', at: [5, 0, 0], told: true, same: (v) => ['must', v.i, v.k],
      make: (r) => { const i = r.int(0, BOXES.length - 1), b = BOXES[i], k = b.n + r.pick([-2, -1, 0, 1, 2, 3]), yes = k > b.n; return k < 3 ? { q: BOXES[1].tell('There are 7 students. Is it certain that two of them pick the same day?'), v: { i: 1, k: 7 }, yes: false } : { q: b.tell(`${count(b, k)} Is it certain that two of them ${b.same}?`), v: { i, k }, yes } },
      steps: (v) => { const b = BOXES[v.i]; return [`There are ${b.n} kinds, and ${v.k} ${b.what}.`, v.k > b.n ? `That’s more ${b.what} than kinds, so some kind comes up twice: yes` : `They could all be of different kinds, so it isn’t certain: no`] },
    },
    {
      kind: 'sure of more', at: [0, 7, 0], told: true, same: (v) => ['more', v.i, v.k],
      make: (r) => until(() => { const i = r.int(0, BOXES.length - 1), b = BOXES[i], k = r.int(3, 6); return b.n === 4 && k > 6 ? null : { q: b.tell(`How many ${b.what} do you need, at least, to be certain that ${wd(k)} of them ${b.same}?`), v: { i, k }, num: b.n * (k - 1) + 1 } }),
      steps: (v) => { const b = BOXES[v.i]; return [`The worst luck is ${wd(v.k - 1)} of every kind, and never ${wd(v.k)}: ${b.n} × ${v.k - 1} = ${b.n * (v.k - 1)}.`, `One more has to make ${wd(v.k)} of some kind: ${b.n * (v.k - 1)} + 1 = ${b.n * (v.k - 1) + 1}`] },
      slips: (v): Wrong[] => { const n = BOXES[v.i].n; return [[n * (v.k - 1), `With the worst luck there are still only ${wd(v.k - 1)} of each. Take one more.`], [n * v.k, `Fill each kind to ${wd(v.k - 1)}, not ${wd(v.k)}, and then add one.`], [n + v.k - 1, `Every kind can have ${wd(v.k - 1)}, so multiply.`], [n + 1, 'That makes sure of two.']] },
    },
    {
      kind: 'how many must share', at: [0, 6, 0], told: true, same: (v) => ['share', v.i, v.t],
      make: (r) => until(() => { const i = r.int(0, BOXES.length - 1), b = BOXES[i], t = r.int(2 * b.n, Math.min(9 * b.n, 400)); return b.n === 4 && t > 52 ? null : { q: b.tell(`${count(b, t)} At least how many of them must ${b.same}?`), v: { i, t }, num: Math.ceil(t / b.n) } }),
      steps: (v) => { const b = BOXES[v.i], q = Math.floor(v.t / b.n), left = v.t % b.n; return [`Spread them out as evenly as you can over the ${b.n} kinds.`, `${v.t} ÷ ${b.n} is ${q}${left ? `, with ${left} left over` : ' exactly'}.`, left ? `The ones left over have to go somewhere, so some kind has at least ${q + 1}` : `So no kind can be kept under ${q}`] },
      slips: (v): Wrong[] => { const n = BOXES[v.i].n; return [[Math.floor(v.t / n), 'Some are left over, and each has to join a kind. Round up.'], [Math.floor(v.t / n) + 1, 'Nothing is left over here, so it can come out even.'], [v.t % n, 'That’s how many are left over.'], [2, 'More than two have to share. Spread them out evenly and count.']] },
    },
    {
      kind: 'different numbers of each', at: [0, 0, 6], told: true, same: (v) => ['bag', v.a, v.b, v.c, v.k, v.w],
      make: (r) => until(() => { const [a, b, c] = [r.int(3, 14), r.int(3, 14), r.int(3, 14)], w = r.int(0, 1), k = w ? 1 : r.int(3, 8), names = r.shuffle(['red', 'blue', 'green', 'yellow', 'white']), xs = [a, b, c]; if (new Set(xs).size < 3 || (!w && Math.max(...xs) < k)) return null; const last = r.int(0, 2), t = w ? total(xs) - xs[last] + 1 : total(xs.map((x) => Math.min(x, k - 1))) + 1; return { q: `A bag has ${a} ${names[0]}, ${b} ${names[1]} and ${c} ${names[2]} tiles, and you pull some out without looking. How many do you need, at least, to be certain of ${w ? `a ${names[last]} one` : `${wd(k)} of one color`}?`, v: text({ a, b, c, k, w, t, last, names }), num: t } }),
      steps: (v) => { const xs = [v.a, v.b, v.c]; if (v.w) { const rest = xs.filter((_, i) => i !== v.last); return ['The worst luck is to pull out every tile of the other colors first.', `That’s ${rest.join(' + ')} = ${total(rest)}.`, `The next one has to be the right color: ${total(rest)} + 1 = ${v.t}`] } const most = xs.map((x) => Math.min(x, v.k - 1)); return [`The worst luck is ${wd(v.k - 1)} of each color, or all of a color that has fewer.`, `That’s ${most.join(' + ')} = ${total(most)}.`, `The next one has to make ${wd(v.k)}: ${total(most)} + 1 = ${v.t}`] },
      slips: (v): Wrong[] => { const xs = [v.a, v.b, v.c]; return [[v.t - 1, 'With the worst luck, that many still isn’t enough. Take one more.'], ...(v.w ? [[xs[v.last] + 1, 'That’s about its own color. The worst luck is all the others first.'] as Wrong] : [[3 * (v.k - 1) + 1, 'One color has fewer than that, so it can’t fill its share.'] as Wrong, [v.k, 'Those could be of different colors.'] as Wrong]), [total(xs), 'You don’t need all of them.']] },
    },
    {
      kind: 'numbers that must pair', at: [0, 0, 6], told: true, same: (v) => ['pair', v.i, v.n, v.d],
      make: (r) => until(() => {
        const i = r.int(0, 2), n = r.int(4, 25) * 2, d = r.int(3, 11)
        if (i === 0) return { q: `You pick different whole numbers from 1 to ${n}. How many do you need, at least, to be certain that two of them add up to ${n + 1}?`, v: { i, n, d: 0 }, num: n / 2 + 1 }
        if (i === 1) return { q: `You pick different whole numbers from 1 to ${n}. How many do you need, at least, to be certain that two of them are next to each other?`, v: { i, n, d: 0 }, num: n / 2 + 1 }
        return { q: `You pick any whole numbers. How many do you need, at least, to be certain that the difference of two of them is a multiple of ${d}?`, v: { i, n: 0, d }, num: d + 1 }
      }),
      steps: (v) => (v.i === 2 ? [`Sort the numbers by what’s left when they’re divided by ${v.d}. There are ${v.d} boxes: 0 to ${v.d - 1}.`, `Two in the same box differ by a multiple of ${v.d}.`, `More numbers than boxes: ${v.d} + 1 = ${v.d + 1}`] : [v.i ? `Put the numbers in boxes of two neighbors: 1 with 2, 3 with 4, and so on up to ${v.n - 1} with ${v.n}.` : `Put the numbers in boxes of two that add up to ${v.n + 1}: 1 with ${v.n}, 2 with ${v.n - 1}, and so on.`, `That’s ${v.n} ÷ 2 = ${v.n / 2} boxes, and one from each box isn’t enough.`, `So take one more: ${v.n / 2} + 1 = ${v.n / 2 + 1}`]),
      slips: (v): Wrong[] => (v.i === 2 ? [[v.d, `They could leave ${v.d} different remainders. One more settles it.`], [2, 'Two numbers don’t have to have that difference.']] : [[v.n / 2, 'One from each pair is still possible. Take one more.'], [v.n, 'You don’t need all of them.'], [2, 'Two numbers can miss. It has to be certain.']]),
    },
  ])

// ---------- 24.16 Algorithms and how they grow ----------

/** Loops, by how the work grows: what's said, how many times it runs, and what's asked. */
const RATES = [['n', (n: number) => n, 'in step with n'], ['n^2', (n: number) => n * n, 'with the square of n'], ['n^3', (n: number) => n ** 3, 'with the cube of n']] as const
const FAST: readonly (readonly [string, (n: number) => number, string])[] = [
  ['100n', (n) => 100 * n, 'It grows in step with n. The 100 never changes.'], ['5n + 1000', (n) => 5 * n + 1000, 'It grows in step with n, and the 1000 stops mattering.'], ['n^2', (n) => n * n, 'It grows with the square of n.'], ['10n^2', (n) => 10 * n * n, 'It’s a square, and the 10 only stretches it.'], ['n^3', (n) => n ** 3, 'It grows with the cube of n.'], ['2^n', (n) => 2 ** n, 'It doubles each time n goes up by 1. No power of n keeps up.'], ['log_2(n)', (n) => Math.log2(n), 'It goes up by 1 only when n doubles.'], ['3^n', (n) => 3 ** n, 'It triples each time n goes up by 1.'], ['8', () => 8, 'It never grows at all.'], ['n^4', (n) => n ** 4, 'It’s a power of n.'],
]
const ORDER = ['8', 'log_2(n)', '100n', '5n + 1000', 'n^2', '10n^2', 'n^3', 'n^4', '2^n', '3^n']
const SEARCH = [['names in a phone book', 'name'], ['words in a dictionary', 'word'], ['books on a shelf, in order', 'title'], ['house numbers on a street, in order', 'number'], ['photos sorted by date', 'date']] as const
/** The fewest and the most there can be of each, as powers of 2: a phone book is long, and a street isn't endless. */
const HOLDS: readonly (readonly [number, number])[] = [[9, 16], [10, 16], [4, 10], [4, 10], [4, 16]]
const PAIRWORK = [['compares every player with every other one', 'players', 'comparisons'], ['checks each photo against each of the others', 'photos', 'checks'], ['measures the distance between every two towns', 'towns', 'distances'], ['tests every two wires for a short', 'wires', 'tests']] as const
const S2416 = skill('ma.s24.16',
  'Telling which program will still be quick when the list gets long.',
  'Count the steps for a list of n things. Looking at each thing once takes n steps. Comparing each with every other takes about `n^2`, so twice the list is 4 times the work. Halving what’s left each time takes only about `log_2(n)`. For long lists, that matters more than a fast computer.',
  [
    {
      kind: 'one by one', at: [5, 0, 0], told: true, same: (v) => ['each', v.i, v.n, v.w],
      make(r) { const i = r.int(0, SEARCH.length - 1), w = r.int(0, 1), big = i < 2, n = w ? r.int(big ? 20 : 3, big ? 90 : 60) * 10 : 2 * r.int(big ? 100 : 5, big ? 400 : 60) + 1; return { q: `A program looks through ${n} ${SEARCH[i][0]}, one after another from the start, until it finds the right ${SEARCH[i][1]}. ${w ? 'If it’s as unlucky as it can be, how many does it look at?' : `The right one is as likely to be in any place as in any other. How many does it look at on average?`}`, v: { i, n, w }, num: w ? n : (n + 1) / 2 } },
      steps: (v) => (v.w ? ['The worst luck is that the right one comes last.', `So it looks at all of them: ${v.n}`] : [`It could take 1 look, or 2, or any number up to ${v.n}, all just as likely.`, 'The average of a run of numbers is halfway between its ends.', `(1 + ${v.n}) ÷ 2 = ${(v.n + 1) / 2}`]),
      slips: (v): Wrong[] => [v.w ? [v.n / 2, 'That’s about average luck. The worst is that it comes last.'] : [v.n, 'That’s the worst luck. This asks for the average.'], ...(v.w ? [] : [[(v.n - 1) / 2, 'The look that finds it counts too.'] as Wrong]), [Math.ceil(Math.log2(v.n)), 'That’s for halving the list each time. This one goes one by one.']],
    },
    {
      kind: 'twice the list', at: [6, 0, 0], told: true, same: (v) => ['twice', v.e, v.t, v.k],
      make: (r) => until(() => { const e = r.int(0, 2), t = r.int(2, 9), k = r.int(2, 5), n = r.pick([100, 200, 500, 1000]); return t * k ** (e + 1) > 700 ? null : { q: `The time a program takes grows ${RATES[e][2]}, the length of its list. A list of ${S(n)} takes ${t} seconds. How many seconds does a list of ${S(n * k)} take?`, v: { e, t, k, n }, num: t * k ** (e + 1) } }),
      steps: (v) => [`The list is ${v.k} times as long: ${S(v.n * v.k)} ÷ ${S(v.n)} = ${v.k}.`, v.e ? `The time grows with the ${v.e === 1 ? 'square' : 'cube'}, so it’s ${range(v.e + 1).map(() => v.k).join(' × ')} = ${v.k ** (v.e + 1)} times as long.` : `The time grows in step, so it’s ${v.k} times as long too.`, `${v.t} × ${v.k ** (v.e + 1)} = ${v.t * v.k ** (v.e + 1)}`],
      slips: (v): Wrong[] => [...(v.e ? [[v.t * v.k, `That’s for time that grows in step. Multiply by ${v.k} once more for each power.`] as Wrong] : [[v.t * v.k ** 2, 'That’s for time that grows with the square.'] as Wrong]), [v.t + v.k, 'The time gets multiplied, not added to.'], [v.t * v.k * (v.e + 1), `A power means multiplying by ${v.k} again, not by ${v.e + 1}.`]],
    },
    {
      kind: 'halve what’s left', at: [0, 6, 0], told: true, same: (v) => ['halve', v.k, v.d],
      make(r) { const i = r.int(0, SEARCH.length - 1), k = r.int(...HOLDS[i]), d = r.pick([0, 0, 1]), n = 2 ** k; return { q: `There are ${S(n)} ${SEARCH[i][0]}. Each look at the middle one tells a program which half to keep${d ? ', but it takes two looks to be sure of the half' : ''}. How many looks does it take to get down to one?`, v: { k, d, i }, num: k * (d + 1) } },
      steps: (v) => [`Halve until 1 is left: ${range(4).map((j) => S(2 ** (v.k - j))).join(', ')} and so on.`, `${S(2 ** v.k)} is 2 multiplied ${v.k} times, so that’s ${v.k} halvings.`, ...(v.d ? [`Two looks each: ${v.k} × 2 = ${v.k * 2}`] : [`One look each: ${v.k}`])],
      slips: (v): Wrong[] => [[2 ** (v.k - 1), 'Half of them go with the first look, half of the rest with the next, and so on.'], [v.k + 1, 'Start counting at the first halving, not before it.'], [v.d ? v.k : 2 * v.k, v.d ? 'Each halving takes two looks.' : 'One look is enough for each halving.']],
    },
    {
      kind: 'every pair', at: [0, 5, 0], told: true, same: (v) => ['pairs', v.i, v.n],
      make(r) { const i = r.int(0, PAIRWORK.length - 1), [does, what, count] = PAIRWORK[i], n = r.int(6, 50); return { q: `A program ${does}, once for each pair. How many ${count} does it make for ${n} ${what}?`, v: { i, n }, num: (n * (n - 1)) / 2 } },
      steps: (v) => [`Each of the ${v.n} goes with ${v.n - 1} others: ${v.n} × ${v.n - 1} = ${S(v.n * (v.n - 1))}.`, 'That counts each pair twice.', `${S(v.n * (v.n - 1))} ÷ 2 = ${S((v.n * (v.n - 1)) / 2)}`],
      slips: (v): Wrong[] => [[v.n * (v.n - 1), 'That counts each pair twice, once from each side.'], [v.n * v.n, 'Nothing is compared with itself, and each pair counts once.'], [v.n, 'Each one is compared with all the others.']],
    },
    {
      kind: 'count the loops', at: [0, 5, 0], told: true, same: (v) => ['loops', v.f, v.a, v.b, v.c],
      make: (r) => { const f = r.int(0, 2), a = r.int(4, 30), b = r.int(3, 20), c = r.int(2, 5), t = [a * b, a * b + a * c, (a * (a + 1)) / 2][f]; return { q: [`A loop runs ${a} times. Each time, a loop inside it runs ${b} times and prints one line each time.`, `A loop runs ${a} times. Each time, it prints ${c} lines, and then a loop inside it prints ${b} more.`, `A loop counts i from 1 to ${a}. For each i, a loop inside it prints i lines.`][f] + ' How many lines are printed?', v: { f, a, b, c, t }, num: t } },
      steps: (v) => [[`Each time round the outer loop, the inner one prints ${v.b} lines.`, `${v.a} × ${v.b} = ${v.t}`], [`Each time round prints ${v.c} + ${v.b} = ${v.b + v.c} lines.`, `${v.a} × ${v.b + v.c} = ${v.t}`], ['It prints 1 line, then 2, then 3, and so on.', `Pair the first with the last: ${v.a} × ${v.a + 1} ÷ 2 = ${v.t}`]][v.f],
      slips: (v): Wrong[] => [[[v.a + v.b, v.a * v.c + v.b, v.a * v.a][v.f], ['The inner loop runs all over again each time, so multiply.', 'The inner loop runs every time round, not once.', 'The inner loop is shorter for the small numbers.'][v.f]], [[v.a * (v.b + 1), v.a * v.b, (v.a * (v.a - 1)) / 2][v.f], ['Only the inner loop prints.', `The ${v.c} lines before the inner loop count too.`, `The last time round, it prints ${v.a}.`][v.f]]],
    },
    {
      kind: 'slowest in the end', at: [0, 0, 6], told: true, same: (_, p) => ['slow', p.prompt, p.answer.kind === 'choice' ? p.answer.options.map((o) => o.text).sort().join() : ''],
      make: (r) => until(() => { const four_ = r.shuffle(FAST).slice(0, 4), rank = (t: string) => ORDER.indexOf(t), group = (t: string) => ({ '100n': 'n', '5n + 1000': 'n', '10n^2': 'n^2' })[t] ?? t, up = r.bool(0.6), best = [...four_].sort((a, b) => (up ? rank(b[0]) - rank(a[0]) : rank(a[0]) - rank(b[0])))[0], n = r.pick(['a million', 'a hundred thousand', 'ten million', 'a billion']); return four_.some((x) => x !== best && group(x[0]) === group(best[0])) || (up && best[0] === '8') ? null : { q: `Four programs take these many steps for a list of n things. The list has ${n}. Which takes the ${up ? 'most' : 'fewest'}?`, v: { up: Number(up) }, ...four([m(best[0]), best[2]], ...four_.filter((x) => x !== best).map((x) => [m(x[0]), `${x[2]} Another one ends up ${up ? 'bigger' : 'smaller'}.`] as const)) } }),
      steps: (_, p) => ['For a long list, only the kind of growth matters, not the numbers in front.', 'From slowest growing to fastest: a fixed number, a log, n, n squared, n cubed, n to the fourth, and then powers like 2 to the n.', `So it’s: ${choice(p)}`],
    },
    {
      kind: 'when one overtakes', at: [0, 0, 5], told: true, same: (v) => ['over', v.a, v.b],
      make: (r) => until(() => { const b = r.int(1, 6), k = r.int(5, 60), a = b * k; return a > 250 ? null : { q: `One program takes ${m(`${a}n`)} steps for a list of n things. Another takes ${m(b === 1 ? 'n^2' : `${b}n^2`)}. What is the longest list for which the second one takes fewer steps?`, v: { a, b, k }, num: k - 1 } }),
      steps: (v) => [`They’re equal when ${m(`${v.b === 1 ? '' : v.b}n^2`)} is the same as ${m(`${v.a}n`)}. Both have an n, so divide it out: ${v.b === 1 ? '' : `${v.b} times n is ${v.a}, and `}n is ${v.k}.`, `At ${v.k} they tie. Under that, the square is smaller.`, `So the longest list is ${v.k} − 1 = ${v.k - 1}`],
      slips: (v): Wrong[] => [[v.k, `At ${v.k} they take the same number of steps.`], [v.k + 1, 'From there on, the square takes more.'], ...(v.b > 1 ? [[v.a - 1, `Divide by the ${v.b} too.`] as Wrong] : [])],
    },
    {
      kind: 'try every order', at: [0, 0, 5], told: true, same: (v) => ['orders', v.i, v.n],
      make(r) { const i = r.int(0, 2), n = r.int(4, 9), t = i === 2 ? 2 ** (n + 3) : factorial(n); return { q: [`A delivery robot tries every order of its ${n} stops to find the shortest.`, `A program tries every way to put ${n} songs in order.`, `A program tries every group that can be made from ${n + 3} files, from none of them to all of them.`][i] + ` How many does it try?`, v: { i, n, t }, num: t } },
      steps: (v) => (v.i === 2 ? ['Each file is in the group or out of it: 2 choices for each.', `So it’s 2 multiplied ${v.n + 3} times: ${S(v.t)}`] : [`There are ${v.n} choices for the first, ${v.n - 1} for the next, and so on.`, `${down(v.n, v.n)} = ${S(v.t)}`]),
      slips: (v): Wrong[] => (v.i === 2 ? [[2 * (v.n + 3), 'The twos multiply. Each new file doubles the count.'], [(v.n + 3) ** 2, `It’s ${v.n + 3} twos multiplied, not ${v.n + 3} times itself.`]] : [[v.n * v.n, 'Each place has one fewer choice than the one before. Multiply them all.'], [2 ** v.n, 'That’s for picking some of them. Here all of them are put in order.'], [(v.n * (v.n + 1)) / 2, 'Multiply the choices. Don’t add them.']]),
    },
    {
      kind: 'one more thing', at: [0, 0, 4], told: true, same: (v) => ['bigger', v.b, v.t, v.k],
      make: (r) => until(() => { const b = r.int(2, 3), t = r.int(1, 9), k = r.int(3, 6), v = t * b ** k; return v > 900 ? null : { q: `A program that tries every ${b === 2 ? 'set' : 'mix'} takes ${b === 2 ? 'twice' : 'three times'} as long for each thing added to its list. For ${r.int(20, 30)} things it takes ${pl(t, 'minute')}. How many minutes does it take with ${wd(k)} more?`, v: { b, t, k }, num: v } }),
      steps: (v) => [`Each thing added multiplies the time by ${v.b}.`, `${Cap(wd(v.k))} more multiply it by ${range(v.k).map(() => v.b).join(' × ')} = ${v.b ** v.k}.`, `${v.t} × ${v.b ** v.k} = ${v.t * v.b ** v.k}`],
      slips: (v): Wrong[] => [[v.t * v.b * v.k, `Each one multiplies by ${v.b} again. Don’t multiply by how many there are.`], [v.t * v.b ** (v.k - 1), 'That’s one thing short.'], [v.t * v.k ** v.b, 'The number of things added goes in the exponent.']],
    },
  ])
export const PROOF_MAKERS: Readonly<Record<string, FullMaker>> = { 'ma.s24.06': S2406, 'ma.s24.11': S2411, 'ma.s24.16': S2416 }
