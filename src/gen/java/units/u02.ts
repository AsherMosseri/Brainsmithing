import { cases, ONE_LINE, out, some, type Unit } from '../kit.ts'

const SHARE = [['cookies', 'jars'], ['balls', 'baskets'], ['pencils', 'cups'], ['parts', 'boxes'], ['students', 'vans'], ['tiles', 'crates']] as const
const PAIRS = [['first', 'second'], ['left', 'right'], ['front', 'back'], ['monday', 'tuesday'], ['low', 'high']] as const

export const U02: Unit = {
  title: 'Arithmetic',
  skills: [
    {
      id: 'cs.java.order', title: 'Order and parentheses',
      idea: 'Java does `*`, `/` and `%` before + and -, and goes left to right among equals, as in math class. Multiplying always needs its star: `2 * x`, never `2x`. Parentheses go first, so put them around whatever has to happen early. To average two numbers, the adding has to come before the dividing.',
      hint: 'Times and divide go before plus and minus, unless parentheses say otherwise.',
      example: { given: 'double a, double b', cases: ['4.0, 7.0'], code: 'double wrong = a + b / 2;\ndouble mean = (a + b) / 2;', notes: ['Halves only b, then adds a: 7.5.', 'Adds first, then halves: 5.5.'], run: out('wrong', 'mean') },
      make: {
        blank: [
          (r) => { const [a, b] = r.pick(PAIRS); return { ask: `Fill in the blank so \`mean\` is halfway between \`${a}\` and \`${b}\`.`, given: `double ${a}, double ${b}`, cases: cases(r, 3, () => some(r, 2, 2, 40).map((x) => `${x}.0`).join(', ')), code: `double mean = «(${a} + ${b})» / 2;`, run: out('mean'), look: 'Without something around it, only the last number would be halved.' } },
          (r) => { const k = r.int(2, 6); return { ask: `Each side of a frame gets ${k} more, then all 4 sides are added up. Fill in the blank.`, given: 'int side', cases: some(r, 3, 3, 30).map(String), code: `int around = 4 * «(side + ${k})»;`, run: out('around'), look: `The ${k} has to go on before the multiplying.` } },
        ],
        order: [
          (r) => { const k = r.int(2, 9), t = r.int(2, 6); return { ask: `Put these in order: take ${k} from \`total\`, multiply that by ${t}, and print it. Fill in the blank with one expression that does both.`, given: 'int total', cases: some(r, 3, 12, 60).map(String), code: `int answer = 0;\nanswer = «(total - ${k}) * ${t}»;\nSystem.out.println(answer);`, look: 'The variable is made, then given its value, then printed.' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick(PAIRS); return { ask: `Write one line that makes a \`double\` named \`mean\`, holding the average of \`${a}\` and \`${b}\`.`, given: `double ${a}, double ${b}`, cases: cases(r, 3, () => some(r, 2, 2, 40).map((x) => `${x}.5`).join(', ')), code: `«double mean = (${a} + ${b}) / 2;»`, run: out('mean'), types: { mean: 'double' } } },
          () => ({ ask: 'Write one line that makes an `int` named `edge`, holding the distance around a rectangle: `length` and `width` added, then doubled.', given: 'int length, int width', cases: ['5, 3', '10, 2', '7, 7'], code: '«int edge = 2 * (length + width);»', run: out('edge'), types: { edge: 'int' } }),
          (r) => { const k = r.int(2, 5), t = r.int(3, 9); return { ask: `A match gives ${t} points for each goal and ${k} for each pass. Write one line that makes an \`int\` named \`points\`, holding the total.`, given: 'int goals, int passes', cases: cases(r, 3, () => some(r, 2, 1, 12).join(', ')), code: `«int points = ${t} * goals + ${k} * passes;»`, run: out('points'), types: { points: 'int' } } },
        ],
        fix: [
          (r) => { const [a, b] = r.pick(PAIRS); return { ask: `\`mean\` should be the average of \`${a}\` and \`${b}\`, and it isn’t. Fix the line that’s wrong.`, given: `double ${a}, double ${b}`, cases: ['6.0, 9.0', '1.0, 2.0'], code: `«double mean = (${a} + ${b}) / 2;¦double mean = ${a} + ${b} / 2;»\nSystem.out.println(mean);`, why: `Dividing goes before adding, so only ${b} was halved.` } },
          (r) => { const k = r.int(2, 9); return { ask: `Java won’t compile this. \`area\` should be ${k} times \`side\`. Fix the line that’s wrong.`, given: 'int side', cases: some(r, 2, 3, 20).map(String), code: `«int area = ${k} * side;¦int area = ${k}side;»\nSystem.out.println(area);`, why: 'Java never multiplies without a *.' } },
        ],
      },
    },
    {
      id: 'cs.java.int-division', title: 'Dividing whole numbers',
      idea: 'When both sides of `/` are whole numbers, Java gives a whole number and drops whatever comes after the point. It never rounds: `7 / 2` is 3, and `1 / 2` is 0. Storing the result in a `double` doesn’t help, because the fraction was gone before it got there. If either side has a decimal point, as in `7 / 2.0`, the fraction stays.',
      hint: 'Two whole numbers divide to a whole number, and the fraction is dropped. One decimal on either side keeps it.',
      example: { code: 'int whole = 9 / 4;\ndouble lost = 9 / 4;\ndouble kept = 9 / 4.0;', notes: ['Two and a quarter, with the quarter dropped: 2.', 'Divided as whole numbers first, then stored: 2.0.', '4.0 has a point, so nothing is dropped: 2.25.'], run: out('whole', 'lost', 'kept') },
      make: {
        blank: [
          (r) => { const n = r.pick([2, 4, 5, 8, 10]); return { ask: `Fill in the blank so \`share\` is \`total\` split ${n} ways, with its fraction.`, given: 'int total', cases: [`${n * 2 + 1}`, `${n * 3 + 1}`, `${n - 1}`], code: `double share = total / «${n}.0»;`, run: out('share'), look: 'total is an int, so the other side has to have a decimal point.' } },
          (r) => { const [a, b] = r.pick(SHARE), n = r.int(3, 8); return { ask: `Only full ${b} count, and each holds ${n} ${a}. Fill in the blank so \`full\` is how many can be filled.`, given: `int ${a}`, cases: [`${n * 3 + 2}`, `${n * 2}`, `${n - 1}`], code: `int full = «${a} / ${n}»;`, run: out('full'), look: 'Dropping the fraction is just what’s wanted here.' } },
        ],
        order: [
          (r) => { const n = r.pick(['sum', 'total', 'all']); return { ask: 'Put these in an order that prints the exact average of the three scores, and fill in the blank.', given: 'int a, int b, int c', cases: ['7, 8, 10', '1, 1, 2'], code: `int ${n} = a + b + c;\ndouble mean = ${n} / «3.0»;\nSystem.out.println(mean);`, look: 'The three added up are an int. Something in the division needs a decimal point.' } },
          (r) => { const n = r.pick([4, 6, 12, 60]); return { ask: `Put these in an order that prints how many whole groups of ${n} there are, then how many are left. Fill in the blank.`, given: 'int things', cases: [`${n * 2 + 3}`, `${n * 5}`, `${n - 1}`], code: `int groups = «things / ${n}»;\nint left = things - groups * ${n};\nSystem.out.println(groups);\nSystem.out.println(left);`, look: 'left needs groups, so groups comes first.' } },
        ],
        write: [
          (r) => { const n = r.pick([2, 4, 5, 8]); return { ask: `Write one line that makes a \`double\` named \`part\`, holding \`count\` divided by ${n} with its fraction.`, given: 'int count', cases: [`${n + 1}`, `${n * 3 - 1}`, '1'], code: `«double part = count / ${n}.0;»`, run: out('part'), types: { part: 'double' } } },
          (r) => { const n = r.pick([12, 60, 7, 24, 100]), [a, b] = { 12: ['inches', 'feet'], 60: ['seconds', 'minutes'], 7: ['days', 'weeks'], 24: ['hours', 'days'], 100: ['cents', 'dollars'] }[n]!; return { ask: `Write one line that makes an \`int\` named \`${b}\`, holding how many whole ${b} are in ${a}. (${n} ${a} make one.)`, given: `int ${a}`, cases: [`${n * 3 + 5}`, `${n - 1}`, `${n * 10}`], code: `«int ${b} = ${a} / ${n};»`, run: out(b), types: { [b]: 'int' } } },
        ],
        fix: [
          (r) => { const n = r.pick([2, 4, 5]); return { ask: 'share should keep its fraction, and it doesn’t. Fix the line that’s wrong.', given: 'int total', cases: [`${n * 2 + 1}`, `${n + 1}`], code: `«double share = total / ${n}.0;¦double share = total / ${n};»\nSystem.out.println(share);`, why: 'Both sides were ints, so the fraction was dropped before the double got the answer.' } },
          (r) => { const k = r.pick([2, 4, 5]); return { ask: `${k} people share a roll of tape, so each should get 1 / ${k} of its meters. This always gives 0.0. Fix the line that’s wrong.`, given: 'double meters', cases: ['6.5', '1.0'], code: `«double each = meters * (1.0 / ${k});¦double each = meters * (1 / ${k});»\nSystem.out.println(each);`, why: `1 / ${k} is a division of two ints, and that’s 0.` } },
        ],
        says: [
          (r) => { const b = r.int(3, 9), a = b * r.int(1, 5) + r.int(1, b - 1); return { ask: 'What does this print?', code: `double x = ${a} / ${b};\nSystem.out.println(x);`, why: 'The division is done in whole numbers. Then the result becomes a double, which prints with its .0.' } },
          (r) => { const a = r.int(5, 19) * 2 + 1, b = r.pick([4, 6, 8, 10]); return { ask: `What does this print? ${ONE_LINE}`, code: `int half = ${a} / 2;\nint piece = ${b - 1} / ${b};\nSystem.out.println(half + " " + piece);`, why: 'Java drops the fraction and never rounds up, so anything under one whole is 0.' } },
        ],
      },
    },
    {
      id: 'cs.java.remainder', title: 'What’s left over',
      idea: 'The `%` sign gives what’s left after dividing: `17 % 5` is 2, because three fives make 15 and 2 are left. If nothing is left, the first number divides evenly, so `n % 2 == 0` asks whether `n` is even. (`==` asks if two are equal, and `!=` if they differ.) It also makes a count go round: `i % 4` runs 0, 1, 2, 3, then 0 again. A negative first number gives a negative answer.',
      hint: '% gives what’s left after dividing. Zero left means it divides evenly.',
      example: { code: 'int left = 23 % 6;\nboolean even = 23 % 2 == 0;\nint next = (3 + 1) % 4;', notes: ['Three sixes make 18, so 5 are left.', 'One is left after taking twos, so it isn’t even: false.', 'One past the last of 4 places, numbered 0 to 3, goes back to 0.'], run: out('left', 'even', 'next') },
      make: {
        blank: [
          (r) => { const n = r.int(3, 9), [a, b] = r.pick(SHARE); return { ask: `The ${a} are packed in ${b}, ${n} to each. Fill in the blank so \`left\` is how many don’t fit in a full one.`, given: `int ${a}`, cases: [`${n * 4 + 2}`, `${n * 2}`, `${n - 1}`, `${n * 3}`], code: `int left = «${a} % ${n}»;`, run: out('left'), look: 'It’s the sign that gives what’s left, not how many times it goes.' } },
          (r) => { const n = r.pick([2, 3, 5, 10]); return { ask: `Fill in the blank so \`fits\` is true only when \`number\`, which can be negative, divides evenly by ${n}.`, given: 'int number', cases: [`${n * 7}`, `${n * 7 + 1}`, `${n}`, `-${n + 1}`], code: `boolean fits = number % ${n} «== 0»;`, run: out('fits'), look: 'What’s left has to be compared with nothing at all.' } },
        ],
        order: [
          (r) => { const n = r.pick([60, 12, 7]), [a, b, c] = { 60: ['seconds', 'minutes', 'rest'], 12: ['inches', 'feet', 'over'], 7: ['days', 'weeks', 'extra'] }[n]!; return { ask: `Put these in an order that prints whole ${b} first, then what’s left. Fill in the blank.`, given: `int ${a}`, cases: [`${n * 3 + 4}`, `${n * 2}`], code: `int ${b} = ${a} / ${n};\nint ${c} = «${a} % ${n}»;\nSystem.out.println(${b});\nSystem.out.println(${c});` } },
        ],
        write: [
          (r) => { const n = r.int(3, 9); return { ask: `Write one line that makes an \`int\` named \`extra\`, holding what’s left when \`total\` is divided by ${n}.`, given: 'int total', cases: some(r, 3, 5, 90).map(String), code: `«int extra = total % ${n};»`, run: out('extra'), types: { extra: 'int' } } },
          () => ({ ask: 'Write one line that makes a `boolean` named `even`, true only when `number` is even.', given: 'int number', cases: ['8', '7', '0', '-3'], code: '«boolean even = number % 2 == 0;»', run: out('even'), types: { even: 'boolean' } }),
          (r) => { const n = r.pick([4, 5, 6, 8]); return { ask: `There are ${n} places, numbered 0 to ${n - 1}. Write one line that moves \`place\` on by one, and from ${n - 1} back to 0.`, given: 'int place', cases: ['0', '2', `${n - 1}`], code: `«place = (place + 1) % ${n};»`, run: out('place'), look: 'Add one first, in parentheses, then take what’s left.' } },
        ],
        fix: [
          (r) => { const n = r.int(3, 9); return { ask: `\`left\` should be how many are left over after sharing among ${n}. Fix the line that’s wrong.`, given: 'int sweets', cases: [`${n * 3 + 1}`, `${n * 5}`], code: `«int left = sweets % ${n};¦int left = sweets / ${n};»\nSystem.out.println(left);`, why: '/ says how many times it goes. % says what’s left.' } },
          () => ({ ask: '`odd` should be true for every odd number, negative ones too. Fix the line that’s wrong.', given: 'int n', cases: ['5', '4', '-7'], code: '«boolean odd = n % 2 != 0;¦boolean odd = n % 2 == 1;»\nSystem.out.println(odd);', why: 'For -7, what’s left is -1, not 1. Asking whether it’s anything but 0 works for both.' }),
        ],
        says: [
          (r) => { const b = r.int(4, 9), q = r.int(2, 6), m = r.int(1, b - 1), a = b * q + m; return { ask: `What does this print? ${ONE_LINE}`, code: `System.out.println(${a} / ${b} + " " + ${a} % ${b});`, why: `${q} times ${b} is ${b * q}, and ${m} ${m === 1 ? 'is' : 'are'} left.` } },
          (r) => { const b = r.int(5, 12), a = r.int(1, b - 1); return { ask: 'What does this print?', code: `int n = ${a} % ${b};\nSystem.out.println(n);`, why: `${b} doesn’t go into ${a} at all, so all of it is left.` } },
        ],
      },
    },
    {
      id: 'cs.java.cast', title: 'Casting',
      idea: 'A cast changes a value’s type on purpose: the new type goes in parentheses in front, like `(int) 3.9`. Going from `double` to `int` cuts off the fraction, so that’s 3, not 4. Going from `int` to `double` before dividing keeps the fraction: `(double) hits / shots`. The cast grabs only the very next thing, so to cast a whole expression, put it in parentheses.',
      hint: 'The new type in parentheses, in front of the value. (int) cuts the fraction off.',
      example: { given: 'int hits, int shots', cases: ['3, 4'], code: 'double rate = (double) hits / shots;\nint percent = (int) (rate * 100);', notes: ['hits becomes a double first, so the division keeps its fraction: 0.75.', 'Multiplies, then cuts what’s after the point: 75.'], run: out('rate', 'percent') },
      make: {
        blank: [
          (r) => { const [a, b] = r.pick([['hits', 'shots'], ['wins', 'matches'], ['made', 'tried'], ['full', 'total']] as const); return { ask: `Both are ints. Fill in the blank so \`rate\` keeps its fraction.`, given: `int ${a}, int ${b}`, cases: ['3, 4', '1, 8', '5, 2'], code: `double rate = «(double)» ${a} / ${b};`, run: out('rate'), look: 'The type to change to, in parentheses.' } },
          (r) => { const k = r.pick([10, 100, 28, 360]); return { ask: `Fill in the blank so \`ticks\` is \`power\` times ${k}, with the fraction cut off.`, given: 'double power', cases: ['0.375', '0.99', '-0.55', '4.5'], code: `int ticks = (int) «(power * ${k})»;`, run: out('ticks'), look: 'The cast grabs only the next thing, so the multiplying has to be one thing.' } },
        ],
        order: [
          () => ({ ask: 'Put these in an order that prints the grade as a whole percent, with the fraction cut off. Fill in the blank.', given: 'int right, int asked', cases: ['7, 8', '1, 3'], code: 'double part = (double) right / asked;\ndouble percent = part * 100;\nint whole = «(int) percent»;\nSystem.out.println(whole);', look: 'Each line uses what the one before it made.' }),
        ],
        write: [
          (r) => { const n = r.pick(['speed', 'angle', 'reading', 'height', 'weight']); return { ask: `Write one line that makes an \`int\` named \`whole\`, holding \`${n}\` with its fraction cut off.`, given: `double ${n}`, cases: ['4.8', '19.2', '-2.7'], code: `«int whole = (int) ${n};»`, run: out('whole'), types: { whole: 'int' } } },
          (r) => { const [a, b] = r.pick([['points', 'games'], ['miles', 'hours'], ['words', 'minutes'], ['total', 'days']] as const); return { ask: `\`${a}\` and \`${b}\` are ints. Write one line that makes a \`double\` named \`mean\`, holding \`${a}\` divided by \`${b}\` with its fraction. Use a cast.`, given: `int ${a}, int ${b}`, cases: ['7, 2', '1, 4', '10, 8'], code: `«double mean = (double) ${a} / ${b};»`, run: out('mean'), types: { mean: 'double' }, form: { has: ['( double )'], say: 'This one asks for a cast: (double).' } } },
        ],
        fix: [
          (r) => { const [a, b] = r.pick([['hits', 'shots'], ['wins', 'matches'], ['made', 'tried']] as const); return { ask: 'rate should keep its fraction, and it doesn’t. Fix the line that’s wrong.', given: `int ${a}, int ${b}`, cases: ['3, 4', '5, 2'], code: `«double rate = (double) ${a} / ${b};¦double rate = (double) (${a} / ${b});»\nSystem.out.println(rate);`, why: 'The parentheses made the division happen first, in whole numbers. The cast came too late.' } },
          (r) => { const n = r.pick(['reading', 'power', 'gain']); return { ask: `Java won’t compile this. \`whole\` should be \`${n}\` without its fraction. Fix the line that’s wrong.`, given: `double ${n}`, cases: ['6.7', '-1.2'], code: `«int whole = (int) ${n};¦int whole = ${n};»\nSystem.out.println(whole);`, why: 'Java won’t throw a fraction away unless a cast says to.' } },
        ],
        says: [
          (r) => { const a = r.int(2, 9), f = r.pick([6, 7, 8, 9]); return { ask: `What does this print? ${ONE_LINE}`, code: `double x = ${a}.${f};\nint a = (int) x;\nint b = (int) -x;\nSystem.out.println(a + " " + b);`, why: 'A cast cuts the fraction off. It never rounds, up or down.' } },
          (r) => { const b = r.pick([2, 4]), a = b * r.int(1, 4) + 1; return { ask: `What does this print? ${ONE_LINE}`, code: `double x = (double) ${a} / ${b};\ndouble y = (double) (${a} / ${b});\nSystem.out.println(x + " " + y);`, why: 'In the first, the cast happens before the division. In the second, after it.' } },
        ],
      },
    },
    {
      id: 'cs.java.shorthand', title: 'Short ways to change',
      idea: 'Some changes are so common they have short forms. `total += 5` means `total = total + 5`, and `-=`, `*=` and `/=` work the same way. Adding exactly one is `count++`, and taking one away is `count--`. The variable has to exist already. Watch the order of the two signs: `total =+ 5` also compiles, and it just stores 5.',
      hint: 'x += 5 adds 5 to x. x++ adds one. The = goes second.',
      example: { given: 'int total, int count', cases: ['20, 3'], code: 'total += 5;\ntotal /= 2;\ncount++;', notes: ['Adds 5: 25.', 'Halves it, and the fraction is dropped: 12.', 'One more: 4.'], run: out('total', 'count') },
      make: {
        blank: [
          (r) => { const [w, op, does] = r.pick([['fuel', '-=', 'Take used away from fuel'], ['score', '+=', 'Add used to score'], ['size', '*=', 'Multiply size by used'], ['pile', '/=', 'Divide pile by used']] as const); return { ask: `${does}. The blank is one sign.`, given: `int ${w}, int used`, cases: ['40, 7', '18, 3'], code: `${w} «${op}» used;`, run: out(w), look: 'It’s the sign for the arithmetic with an = straight after it.' } },
          (r) => { const n = r.pick(['laps', 'count', 'goals', 'turns']); return { ask: `Make \`${n}\` go up by one, with the shortest sign for it.`, given: `int ${n}`, cases: ['0', '7'], code: `${n}«++»;`, run: out(n), form: { has: ['++'], say: 'This one asks for the two-sign form that adds one.' }, look: 'The same sign, twice.' } },
        ],
        order: [
          (r) => { const a = r.int(3, 9), b = r.int(2, 5); return { ask: `Put these in an order that prints ${(10 + a) * b}, and fill in the blank with one sign.`, code: `int x = 10;\nx += ${a};\nx «*=» ${b};\nSystem.out.println(x);`, look: `It starts at 10, ${a} goes on, and then it’s multiplied by ${b}.` } },
        ],
        write: [
          (r) => { const n = r.pick(['score', 'power', 'total', 'height']), k = r.int(3, 25); return { ask: `Write one line that adds ${k} to \`${n}\`. Use the short form.`, given: `int ${n}`, cases: some(r, 2, 1, 50).map(String), code: `«${n} += ${k};»`, run: out(n), form: { has: ['+='], say: 'This one asks for the short form, with +=.' } } },
          (r) => { const n = r.pick(['lives', 'tries', 'left', 'seconds']); return { ask: `Write one line that makes \`${n}\` one less. Use the shortest form.`, given: `int ${n}`, cases: ['3', '10'], code: `«${n}--;»`, run: out(n), form: { has: ['--'], say: 'This one asks for the shortest form, with --.' } } },
          (r) => { const k = r.pick([2, 10]), n = r.pick(['speed', 'gain', 'volume']); return { ask: `Write one line that divides \`${n}\` by ${k}. Use the short form.`, given: `double ${n}`, cases: ['5.0', '12.5'], code: `«${n} /= ${k};»`, run: out(n), form: { has: ['/='], say: 'This one asks for the short form, with /=.' } } },
        ],
        fix: [
          (r) => { const k = r.int(2, 9), n = r.pick(['score', 'total', 'points']); return { ask: `This should add ${k} to \`${n}\`, and it doesn’t. Fix the line that’s wrong.`, given: `int ${n}`, cases: some(r, 2, 10, 50).map(String), code: `«${n} += ${k};¦${n} =+ ${k};»\nSystem.out.println(${n});`, why: `=+ ${k} is an = and then a plus sign on the ${k}. It stores ${k}.` } },
          (r) => { const n = r.pick(['count', 'laps', 'goals']); return { ask: `Java won’t compile this. It should make \`${n}\` one more and print it. Fix the line that’s wrong.`, given: `int ${n}`, cases: ['4', '9'], code: `«${n}++;¦${n} + 1;»\nSystem.out.println(${n});`, why: 'Working something out changes nothing unless the result is stored.' } },
        ],
        says: [
          (r) => { const a = r.int(5, 15), b = r.int(2, 4); return { ask: 'What does this print?', code: `int x = ${a};\nx++;\nx *= ${b};\nx -= 1;\nSystem.out.println(x);`, why: 'Each line starts from what the one before it left.' } },
          (r) => { const a = r.int(5, 15) * 2 + 1; return { ask: 'What does this print?', code: `int x = ${a};\nx /= 2;\nx += x;\nSystem.out.println(x);`, why: 'An int divided by an int drops the fraction, and /= is no different.' } },
        ],
      },
    },
  ],
}
