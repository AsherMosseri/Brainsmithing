import { around, out, some, type Unit } from '../kit.ts'

const MEASURES = [['speed', 'fast'], ['heat', 'hot'], ['height', 'tall'], ['charge', 'full'], ['depth', 'deep'], ['noise', 'loud']] as const

export const U04: Unit = {
  title: 'Choosing',
  skills: [
    {
      id: 'cs.java.compare', title: 'Asking a question',
      idea: 'A comparison gives true or false. The signs are `<`, `>`, `<=` (at most), `>=` (at least), `==` (equal) and `!=` (not equal). One `=` stores a value, and two ask a question. "At least 10" includes 10 itself, so it’s `>= 10`, while "more than 10" is `> 10`. With doubles, avoid `==`, since `0.1 + 0.2` isn’t exactly 0.3.',
      hint: '>= is at least, > is more than, and == with two signs asks whether two are equal.',
      example: { given: 'int level', cases: ['10'], code: 'boolean enough = level >= 10;\nboolean over = level > 10;\nboolean exact = level == 10;', notes: ['At least 10, so 10 counts: true.', 'More than 10, so 10 doesn’t: false.', 'Two signs ask whether it’s equal: true.'], run: out('enough', 'over', 'exact') },
      make: {
        blank: [
          (r) => { const [m, w] = r.pick(MEASURES), n = r.int(5, 60), [t, op] = r.pick([['at least', '>='], ['at most', '<='], ['more than', '>'], ['less than', '<']] as const); return { ask: `\`${w}\` should be true when \`${m}\` is ${t} ${n}. The blank is one sign.`, given: `int ${m}`, cases: around(n), code: `boolean ${w} = ${m} «${op}» ${n};`, run: out(w), look: `Does ${n} itself count? If it does, the sign has an = in it.` } },
          (r) => { const n = r.int(2, 20), [t, op] = r.pick([['exactly', '=='], ['anything but', '!=']] as const); return { ask: `\`hit\` should be true when \`count\` is ${t} ${n}. The blank is one sign.`, given: 'int count', cases: around(n), code: `boolean hit = count «${op}» ${n};`, run: out('hit'), look: 'One = would store. This sign has two characters.' } },
        ],
        order: [
          (r) => { const [m, w] = r.pick(MEASURES), n = r.int(5, 60), k = r.int(2, 5); return { ask: `Put these in order: raise \`${m}\` by ${k}, then ask whether it’s at least ${n}, then print the answer. Fill in the blank.`, given: `int ${m}`, cases: around(n - k), code: `${m} += ${k};\nboolean ${w} = ${m} «>=» ${n};\nSystem.out.println(${w});`, look: 'The question looks at the value as it is when the line runs.' } },
        ],
        write: [
          (r) => { const [m, w] = r.pick(MEASURES), n = r.int(5, 60); return { ask: `Write one line that makes a \`boolean\` named \`${w}\`, true when \`${m}\` is ${n} or more.`, given: `int ${m}`, cases: around(n), code: `«boolean ${w} = ${m} >= ${n};»`, run: out(w), types: { [w]: 'boolean' } } },
          (r) => { const n = r.int(2, 9); return { ask: `Write one line that makes a \`boolean\` named \`last\`, true when \`round\` equals ${n}.`, given: 'int round', cases: around(n), code: `«boolean last = round == ${n};»`, run: out('last'), types: { last: 'boolean' } } },
          (r) => { const n = r.int(12, 14) - 0.5; return { ask: `Write one line that makes a \`boolean\` named \`low\`, true when \`volts\` is under ${n}.`, given: 'double volts', cases: [`${n - 0.5}`, `${n}`, `${n + 0.5}`].map((x) => (x.includes('.') ? x : `${x}.0`)), code: `«boolean low = volts < ${n};»`, run: out('low'), types: { low: 'boolean' } } },
        ],
        fix: [
          (r) => { const n = r.int(2, 20); return { ask: `Java won’t compile this. \`hit\` should be true when \`count\` is ${n}. Fix the line that’s wrong.`, given: 'int count', cases: around(n), code: `«boolean hit = count == ${n};¦boolean hit = count = ${n};»\nSystem.out.println(hit);`, why: `count = ${n} stores ${n}, and that’s a number, not true or false.` } },
          (r) => { const n = r.pick([13, 16, 18, 21]); return { ask: `Someone who is ${n} is old enough. Fix the line that’s wrong.`, given: 'int age', cases: around(n), code: `«boolean allowed = age >= ${n};¦boolean allowed = age > ${n};»\nSystem.out.println(allowed);`, why: `> leaves out ${n} itself.` } },
        ],
        says: [
          (r) => { const n = r.int(3, 30); return { ask: 'What does this print?', code: `int x = ${n};\nSystem.out.println((x > ${n}) + " " + (x >= ${n}) + " " + (x != ${n}));`, why: `x is exactly ${n}, so it isn’t more than ${n}, and it isn’t different from ${n}.` } },
          (r) => { const a = r.int(5, 9); return { ask: 'What does this print?', code: `System.out.println((${a} / 2 == ${Math.floor(a / 2)}) + " " + (${a} / 2.0 == ${Math.floor(a / 2)}));`, why: a % 2 ? 'The first divides in whole numbers and drops the half. The second keeps it.' : 'With an even number there’s no fraction to drop, so both are equal.' } },
        ],
      },
    },
    {
      id: 'cs.java.logic', title: 'And, or, not',
      idea: '`&&` means both sides have to be true, and `||` means at least one does. `!` turns true into false and back. To ask whether `x` is between 1 and 10, name `x` twice: `x >= 1 && x <= 10`. When both signs are in one line, `&&` goes before `||`. Java stops as soon as it knows the answer, so with `n != 0 && 60 / n > 5` it never divides when `n` is 0.',
      hint: '&& needs both, || needs one, and ! turns it around. Each side is a whole question.',
      example: { given: 'int x, boolean armed', cases: ['7, false'], code: 'boolean between = x > 5 && x < 10;\nboolean either = x > 100 || !armed;', notes: ['7 is more than 5 and less than 10: true.', 'The first is false, but not armed is true, and one is enough.'], run: out('between', 'either') },
      make: {
        blank: [
          (r) => { const lo = r.int(1, 10), hi = lo + r.int(5, 30), n = r.pick(['angle', 'level', 'row', 'place']); return { ask: `\`inside\` should be true when \`${n}\` is from ${lo} to ${hi}, both included. The blank is one sign.`, given: `int ${n}`, cases: around(lo, hi), code: `boolean inside = ${n} >= ${lo} «&&» ${n} <= ${hi};`, run: out('inside'), look: 'Do both sides have to be true, or is one enough?' } },
          (r) => { const [a, b] = r.pick([['jammed', 'empty'], ['late', 'lost'], ['tilted', 'stuck']] as const); return { ask: `The robot should stop if it’s \`${a}\`, or \`${b}\`, or both. The blank is one sign.`, given: `boolean ${a}, boolean ${b}`, cases: ['true, false', 'false, true', 'false, false', 'true, true'], code: `boolean stop = ${a} «||» ${b};`, run: out('stop'), look: 'One of them is enough.' } },
        ],
        order: [
          (r) => { const n = r.int(3, 9); return { ask: `Put these in an order that prints whether it’s safe to lift: not \`moving\`, and \`height\` under ${n}. Fill in the blank.`, given: 'boolean moving, int height', cases: [`false, ${n - 1}`, `true, ${n - 1}`, `false, ${n}`, `false, ${n + 1}`], code: `boolean still = «!moving»;\nboolean low = height < ${n};\nboolean safe = still && low;\nSystem.out.println(safe);`, look: 'still is the opposite of moving.' } },
        ],
        write: [
          (r) => { const lo = r.int(1, 20), hi = lo + r.int(5, 40), n = r.pick(['heat', 'speed', 'angle', 'score']); return { ask: `Write one line that makes a \`boolean\` named \`ok\`, true when \`${n}\` is more than ${lo} and less than ${hi}.`, given: `int ${n}`, cases: around(lo, hi), code: `«boolean ok = ${n} > ${lo} && ${n} < ${hi};»`, run: out('ok'), types: { ok: 'boolean' } } },
          (r) => { const [a, b] = r.pick([['open', 'broken'], ['ready', 'blocked'], ['charged', 'locked']] as const); return { ask: `Write one line that makes a \`boolean\` named \`go\`, true when \`${a}\` is true and \`${b}\` is not.`, given: `boolean ${a}, boolean ${b}`, cases: ['true, false', 'true, true', 'false, false', 'false, true'], code: `«boolean go = ${a} && !${b};»`, run: out('go'), types: { go: 'boolean' } } },
          (r) => { const [a, b] = some(r, 2, 1, 12); return { ask: `Write one line that makes a \`boolean\` named \`special\`, true when \`day\` is ${a} or ${b}.`, given: 'int day', cases: around(a, b), code: `«boolean special = day == ${a} || day == ${b};»`, run: out('special'), types: { special: 'boolean' }, look: 'day has to be named on both sides.' } },
        ],
        fix: [
          (r) => { const lo = r.int(1, 10), hi = lo + r.int(5, 20); return { ask: `Java won’t compile this. \`inside\` should be true from ${lo} to ${hi}. Fix the line that’s wrong.`, given: 'int x', cases: around(lo, hi), code: `«boolean inside = ${lo} <= x && x <= ${hi};¦boolean inside = ${lo} <= x <= ${hi};»\nSystem.out.println(inside);`, why: 'The first comparison gives true or false, and that can’t be compared with a number.' } },
          (r) => { const [t, k] = r.pick([[60, 5], [60, 12], [48, 6], [40, 8], [90, 10]] as const); return { ask: `This stops with an error when \`n\` is 0. \`big\` should be false then. Fix the line that’s wrong.`, given: 'int n', cases: ['0', '1', ...around(t / k)], code: `«boolean big = n != 0 && ${t} / n >= ${k};¦boolean big = ${t} / n >= ${k} && n != 0;»\nSystem.out.println(big);`, why: 'Java looks at the left side first. Asking about 0 there keeps it from ever dividing by it.' } },
        ],
        says: [
          (r) => { const a = r.bool(), b = r.bool(), c = r.bool(); return { ask: 'What does this print?', code: `boolean a = ${a};\nboolean b = ${b};\nboolean c = ${c};\nSystem.out.println(a || b && c);`, why: '&& goes before ||, so it’s a, or both of b and c.' } },
          (r) => { const t = r.int(20, 90), k = r.int(2, 9), v = r.bool(); return { ask: 'What does this print?', code: v ? `int n = 0;\nboolean ok = n > 0 && ${t} / n > ${k};\nSystem.out.println(ok);` : `int n = 0;\nboolean ok = n == 0 || ${t} / n > ${k};\nSystem.out.println(ok);`, why: v ? 'The left side is false, so Java has its answer. It never divides by 0.' : 'The left side is true, and one is enough. Java never divides by 0.' } },
        ],
      },
    },
    {
      id: 'cs.java.if', title: 'if and else',
      idea: '`if (question) { ... }` runs its block only when the question is true. An `else` block runs when it’s false, so exactly one of the two always runs. The question sits in parentheses, with no semicolon after them: one there ends the if, and the block below runs every time. A boolean is a whole question already. On one line it’s `if (ready) { go(); }`.',
      hint: 'if, the question in ( ), then the block in { }. No semicolon after the ( ).',
      example: { given: 'int balls', cases: ['0', '3'], code: 'if (balls > 0) {\n  System.out.println("shoot");\n} else {\n  System.out.println("collect");\n}', notes: ['Asks whether there are any.', 'Runs only when there are.', 'Otherwise,', 'this runs instead.', ''] },
      make: {
        blank: [
          (r) => { const n = r.int(5, 40), [m] = r.pick(MEASURES); return { ask: `This should print slow down when \`${m}\` is over ${n}. Fill in the blank.`, given: `int ${m}`, cases: around(n), code: `«if (${m} > ${n})» {\n  System.out.println("slow down");\n}\nSystem.out.println("done");`, look: 'The word, then the question in parentheses.' } },
          (r) => { const [a, b] = r.pick([['open', 'closed'], ['up', 'down'], ['on', 'off']] as const); return { ask: `This should print ${a} or ${b}, never both. Fill in the blank with one word.`, given: `boolean ${a}`, cases: ['true', 'false'], code: `if (${a}) {\n  System.out.println("${a}");\n} «else» {\n  System.out.println("${b}");\n}`, look: 'It’s the word for "otherwise".' } },
        ],
        order: [
          (r) => { const n = r.int(3, 12); return { ask: `Put these in order: print stop when \`left\` is below ${n}, and print keep going otherwise. Fill in the blank.`, given: 'int left', cases: around(n), code: `if («left < ${n}») {\nSystem.out.println("stop");\n} else {\nSystem.out.println("keep going");\n}`, look: 'The line with else sits between the two that print.' } },
        ],
        write: [
          (r) => { const n = r.int(2, 30), v = r.pick(['tries', 'balls', 'errors', 'laps']); return { ask: `Write the first line: the block should run when \`${v}\` is exactly ${n}. End it with the {.`, given: `int ${v}`, cases: around(n), code: `«if (${v} == ${n}) {»\n  System.out.println("exactly");\n}\nSystem.out.println("end");` } },
          (r) => { const v = r.pick(['pressed', 'open', 'ready', 'full']); return { ask: `Write the first line: the block should run when \`${v}\` is false. End it with the {.`, given: `boolean ${v}`, cases: ['false', 'true'], code: `«if (!${v}) {»\n  System.out.println("not yet");\n}\nSystem.out.println("end");`, look: 'One sign turns true and false around.' } },
          (r) => { const n = r.int(10, 90); return { ask: `Write one line, an if with its braces, that sets \`power\` to ${n} when \`power\` is over ${n}.`, given: 'int power', cases: [`${n + 5}`, `${n - 5}`, ...around(n)], code: `«if (power > ${n}) { power = ${n}; }»`, run: out('power') } },
        ],
        fix: [
          (r) => { const n = r.int(5, 40); return { ask: `This prints too high every time. It should do that only over ${n}. Fix the line that’s wrong.`, given: 'int level', cases: around(n), code: `«if (level > ${n}) {¦if (level > ${n}); {»\n  System.out.println("too high");\n}\nSystem.out.println("checked");`, why: 'The semicolon ended the if. The block below it was on its own, so it always ran.' } },
          (r) => { const a = r.pick(['open', 'moving', 'ready', 'full']); return { ask: `Java won’t compile this. Fix the line that’s wrong.`, given: `boolean ${a}`, cases: ['true', 'false'], code: `if (${a}) {\n  System.out.println("yes");\n«} else {¦} else (!${a}) {»\n  System.out.println("no");\n}`, why: 'else takes no question: it’s whatever the if didn’t take.' } },
        ],
        says: [
          (r) => { const n = r.int(3, 9); return { ask: 'What does this print?', code: `int x = ${n};\nif (x > ${n - 1}) {\n  x = 0;\n}\nif (x > ${n - 1}) {\n  x = 50;\n} else {\n  x = x + 1;\n}\nSystem.out.println(x);`, why: 'They’re two separate ifs. By the time the second asks, x has changed.' } },
          (r) => { const n = r.int(3, 9), k = r.int(10, 20); return { ask: 'What does this print?', code: `int x = ${n};\nif (x > ${n + 2}) {\n  x = 0;\n}\nx = x + ${k};\nSystem.out.println(x);`, why: 'The question is false, so the block is skipped. The line after its } runs either way.' } },
        ],
      },
    },
    {
      id: 'cs.java.else-if', title: 'More than two ways',
      idea: '`else if` asks another question when everything above it was false. Java goes down the chain and takes the first one that’s true, and skips the rest. So order matters: with scores, check the highest cutoff first, or a 95 stops at "over 60". A last plain else catches whatever is left.',
      hint: 'The first true one wins and the rest are skipped, so put the pickiest question first.',
      example: { given: 'int score', cases: ['85', '95', '20'], code: 'if (score >= 90) {\n  System.out.println("gold");\n} else if (score >= 70) {\n  System.out.println("silver");\n} else {\n  System.out.println("none");\n}', notes: ['The highest cutoff goes first.', '', 'Asked only when it’s under 90.', '', 'Everything else ends up here.', '', ''] },
      make: {
        blank: [
          (r) => { const [lo, hi] = some(r, 2, 10, 90).sort((a, b) => a - b), [m] = r.pick(MEASURES); return { ask: `Over ${hi} is high, over ${lo} is middle, and the rest is low. Fill in the blank.`, given: `int ${m}`, cases: around(lo, hi), code: `if (${m} > ${hi}) {\n  System.out.println("high");\n} «else if (${m} > ${lo})» {\n  System.out.println("middle");\n} else {\n  System.out.println("low");\n}`, look: 'Two words, then a question in parentheses.' } },
          () => ({ ask: 'Print which way `n` goes. Fill in the blank with the question.', given: 'int n', cases: ['5', '1', '-1', '-2', '0'], code: 'if (n > 0) {\n  System.out.println("up");\n} else if («n < 0») {\n  System.out.println("down");\n} else {\n  System.out.println("flat");\n}', look: 'By then n isn’t above 0. What’s left to tell apart is below 0 and exactly 0.' }),
        ],
        order: [
          (r) => { const [lo, hi] = some(r, 2, 10, 90).sort((a, b) => a - b); return { ask: `Put these in order: A for ${hi} and up, B for ${lo} and up, C for the rest. Fill in the blank.`, given: 'int mark', cases: around(lo, hi), code: `if (mark >= ${hi}) {\nSystem.out.println("A");\n} else if (mark >= «${lo}») {\nSystem.out.println("B");\n} else {\nSystem.out.println("C");\n}`, look: 'The highest cutoff goes first, and the plain else last.' } },
        ],
        write: [
          (r) => { const n = r.int(2, 9); return { ask: `Write the missing line: when the first question was false, ask whether \`x\` is under -${n}. Start with the } and end with the {.`, given: 'int x', cases: [`${n + 1}`, ...around(-n), '0'], code: `if (x > ${n}) {\n  System.out.println("right");\n«} else if (x < -${n}) {»\n  System.out.println("left");\n} else {\n  System.out.println("still");\n}` } },
          (r) => { const [a, b] = r.shuffle(['red', 'blue', 'green']); return { ask: `Write the missing line: when the first question was false, ask whether \`side\` holds the text ${b}. Start with the } and end with the {.`, given: 'String side', cases: [q(a), q(b), '"none"'], code: `if (side.equals("${a}")) {\n  System.out.println(1);\n«} else if (side.equals("${b}")) {»\n  System.out.println(2);\n} else {\n  System.out.println(0);\n}` } },
        ],
        fix: [
          (r) => { const lo = r.int(40, 60), hi = lo + r.int(20, 35); return { ask: `A score of ${hi} or more should print great. It prints good. Fix the first question so everything ends up right.`, given: 'int score', cases: [`${hi}`, ...around(lo, hi)], code: `«if (score >= ${lo} && score < ${hi}) {¦if (score >= ${lo}) {»\n  System.out.println("good");\n} else if (score >= ${hi}) {\n  System.out.println("great");\n} else {\n  System.out.println("keep at it");\n}`, why: `The first true question wins, and ${hi} is also at least ${lo}. Checking the higher cutoff first would fix it too.` } },
          (r) => { const n = r.int(5, 20); return { ask: 'This should print one line, and for a big `x` it prints two. Fix the line that’s wrong.', given: 'int x', cases: [`${n * 2 + 1}`, ...around(n), '0'], code: `if (x > ${n * 2}) {\n  System.out.println("big");\n«} else if (x > ${n}) {¦} if (x > ${n}) {»\n  System.out.println("medium");\n} else {\n  System.out.println("small");\n}`, why: 'Without else, it’s a new question that’s asked every time, even after the first was true.' } },
        ],
        says: [
          (r) => { const n = r.int(5, 20); return { ask: 'What does this print?', code: `int x = ${n * 3};\nif (x > ${n}) {\n  System.out.println("one");\n} else if (x > ${n * 2}) {\n  System.out.println("two");\n} else {\n  System.out.println("three");\n}`, why: 'The first question is already true, so the second is never asked, though it would be true as well.' } },
          (r) => { const n = r.int(2, 9); return { ask: 'What does this print?', code: `int x = ${n};\nif (x == ${n}) {\n  x = x + 1;\n} else if (x == ${n + 1}) {\n  x = 0;\n}\nSystem.out.println(x);`, why: 'One branch ran, so the rest of the chain is skipped, even though x now matches it.' } },
        ],
      },
    },
  ],
}
const q = (s: string) => `"${s}"`
