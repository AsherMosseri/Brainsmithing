import { around, out, some, type Unit } from '../kit.ts'

export const U05: Unit = {
  title: 'Loops',
  skills: [
    {
      id: 'cs.java.while', title: 'while',
      idea: '`while (question) { ... }` asks, runs the block if it’s true, and asks again, over and over until it’s false. If it’s false at the start, the block never runs. Something inside has to change what the question looks at, or the loop never ends. Use while when you don’t know ahead of time how many rounds there will be.',
      hint: 'while asks before every round, and something inside has to move toward stopping.',
      example: { given: 'int fuel', cases: ['7'], code: 'int laps = 0;\nwhile (fuel >= 3) {\n  fuel -= 3;\n  laps++;\n}', notes: ['Starts the count at nothing.', 'Goes on as long as there’s fuel for a lap.', 'Uses some, so the loop gets nearer to stopping.', 'Counts the lap.', 'Back up to the question.'], run: out('laps', 'fuel') },
      make: {
        blank: [
          (r) => { const k = r.int(2, 5); return { ask: `Keep taking ${k} away while at least ${k} are left. Fill in the blank with the question.`, given: 'int left', cases: [`${k * 3 + 1}`, ...around(k)], code: `while («left >= ${k}») {\n  left -= ${k};\n}`, run: out('left'), look: `Does it still go round when left is exactly ${k}?` } },
          (r) => { const n = r.int(3, 7); return { ask: `This should print 1 to ${n}, and right now it would never end. Fill in the blank with the line that moves it along.`, code: `int i = 1;\nwhile (i <= ${n}) {\n  System.out.println(i);\n  «i++;»\n}`, look: 'i has to get bigger each round.' } },
        ],
        order: [
          (r) => { const v = r.int(3, 9), n = v * r.pick([16, 32, 64]); return { ask: `Put these in order: start \`x\` at ${v}, keep doubling it while it’s under ${n}, then print it. Fill in the blank.`, code: `int x = ${v};\nwhile («x < ${n}») {\nx = x * 2;\n}\nSystem.out.println(x);`, look: 'The doubling goes between the braces and the printing after them.' } },
        ],
        write: [
          (r) => { const n = r.pick([10, 20, 50, 100]); return { ask: `Write the first line of the loop: it goes on as long as \`total\` is less than ${n}. End it with the {.`, given: 'int total, int step', cases: ['0, 7', `${n}, 5`, `${n - 1}, 5`, `${n + 1}, 5`], code: `«while (total < ${n}) {»\n  total += step;\n}`, run: out('total') } },
          () => ({ ask: 'Write the first line of the loop: it goes on as long as `n` isn’t 1. End it with the {.', given: 'int n', cases: ['8', '1', '40', '2'], code: 'int halvings = 0;\n«while (n != 1) {»\n  n = n / 2;\n  halvings++;\n}', run: out('halvings') }),
          (r) => { const k = r.int(2, 6); return { ask: `Write the line inside the loop: take ${k} away from \`water\` each round.`, given: 'int water', cases: [`${k * 4}`, `${k * 2 + 1}`], code: `int rounds = 0;\nwhile (water > 0) {\n  «water -= ${k};»\n  rounds++;\n}`, run: out('rounds', 'water') } },
        ],
        fix: [
          (r) => { const n = r.int(3, 6); return { ask: `This should count down from ${n} to 1, and it never ends. Fix the line that’s wrong.`, code: `int i = ${n};\nwhile (i > 0) {\n  System.out.println(i);\n  «i--;¦i++;»\n}`, why: 'i was moving away from 0, so the question stayed true.' } },
          (r) => { const n = r.int(3, 6); return { ask: `This should print 1 to ${n} and then end, and it prints only end. Fix the line that’s wrong.`, code: `int i = 1;\n«while (i <= ${n}) {¦while (i > ${n}) {»\n  System.out.println(i);\n  i++;\n}\nSystem.out.println("end");`, why: 'The question says when to go on, not when to stop. It was false from the start.' } },
        ],
        says: [
          (r) => { const a = r.int(10, 30), k = r.int(3, 7); return { ask: 'What does this print?', code: `int n = ${a};\nwhile (n >= ${k}) {\n  n = n - ${k};\n}\nSystem.out.println(n);`, why: `It stops at the first value under ${k}, which is what’s left after dividing.` } },
          (r) => { const k = r.int(2, 9); return { ask: 'What does this print?', code: `int n = ${k};\nint c = 0;\nwhile (n < 50) {\n  n = n * 3;\n  c++;\n}\nSystem.out.println(n + " " + c);`, why: 'The question is asked only between rounds, so n can end up well past 50.' } },
        ],
      },
    },
    {
      id: 'cs.java.for', title: 'for',
      idea: '`for (int i = 0; i < 5; i++) { ... }` puts a loop’s three parts in one place. They’re where the counter starts, the question asked before each round, and what happens after each round. Two semicolons keep them apart. This one runs 5 times, with `i` as 0, 1, 2, 3, 4. The counter is gone when the loop ends. `System.out.print` is `println` without the end of the line, so a loop can fill one line.',
      hint: 'Start; question; step. Two semicolons, and none after the ).',
      example: { given: 'int n', cases: ['4'], code: 'int sum = 0;\nfor (int i = 1; i <= n; i++) {\n  sum += i;\n}', notes: ['The total starts at 0, before the loop.', 'i goes 1, 2, 3, 4.', 'Adds each one on.', 'After the last round, sum is 10.'], run: out('sum') },
      make: {
        blank: [
          (r) => { const n = r.int(3, 9); return { ask: `Run the block ${n} times. Fill in the blank with the question.`, code: `int rounds = 0;\nfor (int i = 0; «i < ${n}»; i++) {\n  rounds++;\n}`, run: out('rounds'), look: `i starts at 0, so the last round has i at ${n - 1}.` } },
          (r) => { const n = r.int(6, 12), k = r.int(2, 3); return { ask: `Print every ${k === 2 ? 'second' : 'third'} number from 0 up to ${n}. Fill in the blank with the step.`, code: `for (int i = 0; i <= ${n}; «i += ${k}») {\n  System.out.print(i + " ");\n}`, look: `i has to go up by ${k} each time, not 1.` } },
        ],
        order: [
          (r) => { const n = r.int(3, 6), k = r.int(2, 9); return { ask: `Put these in order: add ${k} to \`total\` ${n} times, starting from 0, then print it once. Fill in the blank.`, code: `int total = 0;\nfor (int i = 0; i < «${n}»; i++) {\ntotal += ${k};\n}\nSystem.out.println(total);`, look: 'The variable that keeps the total is made before the loop, or it would start over every round.' } },
        ],
        write: [
          (r) => { const n = r.int(3, 9); return { ask: `Write the first line of a for loop whose counter \`i\` goes from 1 to ${n}, both included. End it with the {.`, code: `«for (int i = 1; i <= ${n}; i++) {»\n  System.out.print(i + " ");\n}` } },
          () => ({ ask: 'Write the first line of a for loop that runs `n` times, with `i` starting at 0. End it with the {.', given: 'int n', cases: ['4', '1', '0'], code: '«for (int i = 0; i < n; i++) {»\n  System.out.print("*" + i);\n}\nSystem.out.println();' }),
          (r) => { const n = r.int(4, 9); return { ask: `Write the first line of a for loop whose counter \`i\` goes down from ${n} to 1. End it with the {.`, code: `«for (int i = ${n}; i > 0; i--) {»\n  System.out.print(i + " ");\n}`, look: 'It starts high, goes on while i is above 0, and takes one away.' } },
        ],
        fix: [
          (r) => { const n = r.int(3, 6), k = r.int(2, 9); return { ask: `This should add ${k} to \`total\` ${n} times, and it does it once. Fix the line that’s wrong.`, given: 'int total', cases: ['0', '10'], code: `«for (int i = 0; i < ${n}; i++) {¦for (int i = 0; i < ${n}; i++); {»\n  total += ${k};\n}\nSystem.out.println(total);`, why: 'The semicolon after the ) ended the loop, so it went round with nothing in it. Then the block ran once.' } },
          (r) => { const n = r.int(3, 9); return { ask: `Java won’t compile this. It should print ok ${n} times. Fix the line that’s wrong.`, code: `«for (int i = 0; i < ${n}; i++) {¦for (int i = 0, i < ${n}, i++) {»\n  System.out.println("ok");\n}`, why: 'The three parts are kept apart by semicolons.' } },
        ],
        says: [
          (r) => { const n = r.int(4, 7); return { ask: 'What does this print, on its one line?', code: `for (int i = 1; i < ${n}; i++) {\n  System.out.print(i * 2 + " ");\n}`, why: `i goes from 1 to ${n - 1}: at ${n} the question is false.` } },
          (r) => { const n = r.int(3, 5); return { ask: 'What does this print?', code: `int c = 0;\nfor (int i = 0; i < ${n}; i++) {\n  for (int j = 0; j < 3; j++) {\n    c++;\n  }\n}\nSystem.out.println(c);`, why: `The inner loop runs all its 3 rounds for each of the outer loop’s ${n}.` } },
        ],
      },
    },
    {
      id: 'cs.java.off-by-one', title: 'One too many, one too few',
      idea: 'Most loop bugs are off by one. Check the two ends: what’s `i` the first time, and what’s `i` the last time? From 0 with `i < n` is `n` rounds, and the last `i` is `n - 1`. From 1 with `i <= n` is also `n` rounds. From 0 with `i <= n` is `n + 1` rounds, one too many. When positions start at 0, `<` is nearly always the one.',
      hint: 'Work out the first i and the last i. From 0 with < n, that’s n rounds, ending at n - 1.',
      example: { given: 'int n', cases: ['3'], code: 'String a = "";\nString b = "";\nfor (int i = 0; i < n; i++) { a += i + " "; }\nfor (int i = 1; i <= n; i++) { b += i + " "; }', notes: ['An empty text to build on.', 'And another.', 'Three rounds: 0 1 2.', 'Three rounds as well: 1 2 3.'], run: out('a', 'b') },
      make: {
        blank: [
          (r) => { const n = r.int(4, 9); return { ask: `This should print exactly ${n} stars. \`i\` starts at 1. The blank is one sign.`, code: `for (int i = 1; i «<=» ${n}; i++) {\n  System.out.print("*");\n}`, look: `Does the round with i at ${n} have to happen?` } },
          () => ({ ask: 'Print every letter of `word`. Fill in the blank with the question.', given: 'String word', cases: ['"claw"', '"go"'], code: 'for (int i = 0; «i < word.length()»; i++) {\n  System.out.println(word.charAt(i));\n}', look: 'The last letter is at length() - 1, so i must never reach length().' }),
          (r) => { const a = r.int(3, 8), b = a + r.int(4, 9); return { ask: `Count how many whole numbers there are from ${a} to ${b}, both ends included. Fill in the blank.`, code: `int count = ${b} - ${a} «+ 1»;\nSystem.out.println(count);`, look: `Try it small: how many are there from 3 to 4?` } },
        ],
        order: [
          () => ({ ask: 'Put these in an order that prints the letters of `word` backward, on one line, and fill in the blank.', given: 'String word', cases: ['"motor"', '"arm"'], code: 'int i = word.length() «- 1»;\nwhile (i >= 0) {\nSystem.out.print(word.charAt(i));\ni--;\n}', look: 'The first letter printed is the last one, and it has to be printed before i moves.' }),
        ],
        write: [
          () => ({ ask: 'Write the first line of a for loop that visits every position in `word`, from 0, and no more. End it with the {.', given: 'String word', cases: ['"lift"', '"x"', '""'], code: '«for (int i = 0; i < word.length(); i++) {»\n  System.out.print(word.charAt(i) + ".");\n}\nSystem.out.println();' }),
          (r) => { const a = r.int(2, 5), b = a + r.int(3, 6); return { ask: `Write the first line of a for loop whose counter \`i\` goes from ${a} to ${b}, both included. End it with the {.`, code: `«for (int i = ${a}; i <= ${b}; i++) {»\n  System.out.print(i + " ");\n}` } },
          () => ({ ask: 'Write the first line of a for loop whose counter `i` goes down through every position in `word`, from the last to 0. End it with the {.', given: 'String word', cases: ['"gear"', '"up"'], code: '«for (int i = word.length() - 1; i >= 0; i--) {»\n  System.out.print(word.charAt(i));\n}\nSystem.out.println();', look: 'It starts at the last position, and position 0 still counts.' }),
        ],
        fix: [
          () => ({ ask: 'This prints every letter and then stops with an error. Fix the line that’s wrong.', given: 'String word', cases: ['"belt"', '"cog"'], code: '«for (int i = 0; i < word.length(); i++) {¦for (int i = 0; i <= word.length(); i++) {»\n  System.out.println(word.charAt(i));\n}', why: 'The last round asked for position length(), one past the end.' }),
          (r) => { const n = r.int(4, 9); return { ask: `This should add up 1 to ${n}, and it leaves out ${n}. Fix the line that’s wrong.`, code: `int sum = 0;\n«for (int i = 1; i <= ${n}; i++) {¦for (int i = 1; i < ${n}; i++) {»\n  sum += i;\n}\nSystem.out.println(sum);`, why: `With < the last round has i at ${n - 1}.` } },
        ],
        says: [
          (r) => { const n = r.int(4, 9); return { ask: 'What does this print?', code: `int c = 0;\nfor (int i = 0; i <= ${n}; i++) {\n  c++;\n}\nSystem.out.println(c);`, why: `0 to ${n} is ${n + 1} rounds, since both ends count.` } },
          (r) => { const a = r.int(2, 5), b = a + r.int(3, 7); return { ask: 'What does this print?', code: `int c = 0;\nfor (int i = ${a}; i < ${b}; i++) {\n  c++;\n}\nSystem.out.println(c);`, why: `With < the count is ${b} minus ${a}: the start counts and the end doesn’t.` } },
        ],
      },
    },
    {
      id: 'cs.java.break', title: 'Leaving a loop early',
      idea: '`break;` ends the loop right there, and the program goes on below it. It nearly always sits inside an if, like when a search has found what it wanted. `continue;` is milder: it skips the rest of this round and goes on to the next. Inside one loop within another, each leaves only the loop it’s in.',
      hint: 'break leaves the loop. continue skips to the next round.',
      example: { given: 'String word', cases: ['"tension"'], code: 'int at = -1;\nfor (int i = 0; i < word.length(); i++) {\n  if (word.charAt(i) == \'n\') {\n    at = i;\n    break;\n  }\n}', notes: ['-1 means not found so far.', 'Goes through every position.', 'Is this the letter?', 'Remembers where,', 'and stops looking. Without this, the last n would win.', '', ''], run: out('at') },
      make: {
        blank: [
          (r) => { const k = r.int(3, 9); return { ask: `Find the first number above ${k * 10} that divides evenly by ${k}, and stop there. Fill in the blank.`, code: `int n = ${k * 10 + 1};\nwhile (true) {\n  if (n % ${k} == 0) {\n    «break;»\n  }\n  n++;\n}`, run: out('n'), look: 'while (true) never stops by itself, so something has to end it.' } },
          (r) => { const n = r.int(5, 8), k = r.int(2, 4); return { ask: `Print 1 to ${n}, leaving out ${k}, and go on after it. Fill in the blank.`, code: `for (int i = 1; i <= ${n}; i++) {\n  if (i == ${k}) {\n    «continue;»\n  }\n  System.out.print(i + " ");\n}`, look: 'Not the word that ends the loop: the one that only skips this round.' } },
        ],
        order: [
          (r) => { const top = r.pick([15, 21, 28, 36]); return { ask: `Put these in order: add 1, 2, 3 and so on to \`sum\`, and stop as soon as it’s over ${top}. Fill in the blank.`, code: `int sum = 0;\nfor (int i = 1; i < 100; i++) {\nsum += i;\nif («sum > ${top}») { break; }\n}\nSystem.out.println(sum);`, look: 'It adds first, then looks at what it has.' } },
        ],
        write: [
          (r) => { const k = r.int(2, 5); return { ask: `Write one line, an if with its braces, that ends the loop when \`tries\` reaches ${k}.`, given: 'int target', cases: ['50', '2', `${2 ** k}`, `${2 ** k + 1}`], code: `int tries = 0;\nint x = 1;\nwhile (x < target) {\n  x = x * 2;\n  tries++;\n  «if (tries == ${k}) { break; }»\n}`, run: out('x', 'tries') } },
          (r) => { const c = r.pick(['a', 'e', 'o']); return { ask: `Write one line, an if with its braces, that skips the rest of the round when \`letter\` is \`'${c}'\`.`, given: 'String word', cases: ['"motor area"', '"gate"', '"wheel"'], code: `for (int i = 0; i < word.length(); i++) {\n  char letter = word.charAt(i);\n  «if (letter == '${c}') { continue; }»\n  System.out.print(letter);\n}\nSystem.out.println();` } },
        ],
        fix: [
          (r) => { const c = r.pick(['r', 'e', 't']); return { ask: `\`at\` should be the first ${c}’s position, and it’s the last one’s. Fix the line that’s wrong.`, given: 'String word', cases: ['"retreater"', '"otter crate"'], code: `int at = -1;\nfor (int i = 0; i < word.length(); i++) {\n  if (word.charAt(i) == '${c}') {\n    at = i;\n    «break;¦continue;»\n  }\n}\nSystem.out.println(at);`, why: 'continue only goes on to the next round, so later ones wrote over the first.' } },
          (r) => { const n = r.int(5, 8), k = r.int(2, 4); return { ask: `This should print every number from 1 to ${n} except ${k}, and it stops too soon. Fix the line that’s wrong.`, code: `for (int i = 1; i <= ${n}; i++) {\n  «if (i == ${k}) { continue; }¦if (i == ${k}) { break; }»\n  System.out.print(i + " ");\n}`, why: 'break ends the whole loop. To skip one round it’s continue.' } },
        ],
        says: [
          (r) => { const n = r.int(3, 6); return { ask: 'What does this print, on its one line?', code: `for (int i = 1; i < 10; i++) {\n  if (i == ${n}) { break; }\n  System.out.print(i + " ");\n}`, why: `At ${n} the loop ends before the print.` } },
          (r) => { const [a, b] = some(r, 2, 2, 5); return { ask: 'What does this print?', code: `int c = 0;\nfor (int i = 0; i < ${a}; i++) {\n  while (true) {\n    c += ${b};\n    break;\n  }\n}\nSystem.out.println(c);`, why: `break leaves only the inner loop, so the outer one still runs its ${a} rounds.` } },
        ],
      },
    },
  ],
}
