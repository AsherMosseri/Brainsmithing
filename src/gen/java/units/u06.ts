import { some, type Unit } from '../kit.ts'

const DO = [['twice', 'n * 2', 'double'], ['half', 'n / 2', 'halve'], ['next', 'n + 1', 'add one to']] as const

export const U06: Unit = {
  title: 'Methods',
  skills: [
    {
      id: 'cs.java.method', title: 'Writing and calling a method',
      idea: 'A method is a block of code with a name. Writing one doesn’t run it; calling it does, with its name and ( ). `void` in front means it does something and gives nothing back. The program jumps in, runs the block, and comes back to just after the call. Here the methods are `static`, which lets the program call them without making an object first.',
      hint: 'void name() { } writes it, and name(); runs it.',
      example: { level: 'method', code: 'static void beep() {\n  System.out.println("beep");\n}\nstatic void warn() {\n  beep();\n  beep();\n}', notes: ['Names the method. Nothing runs yet.', 'What it does each time it’s called.', '', 'A second method,', 'which calls the first', 'twice.', ''], run: 'warn();' },
      make: {
        blank: [
          (r) => { const n = r.pick(['greet', 'report', 'cheer', 'status']), w = r.pick(['ready', 'all set', 'here we go']); return { ask: `Fill in the blank: \`${n}\` prints, and gives nothing back.`, level: 'method', code: `static «void» ${n}() {\n  System.out.println("${w}");\n}`, run: `${n}();\n${n}();`, look: 'It’s the word for "nothing comes back".' } },
          (r) => { const n = r.pick(['greet', 'report', 'cheer']); return { ask: `\`start\` should call \`${n}\`. Fill in the blank.`, level: 'method', code: `static void ${n}() {\n  System.out.println("${n} ran");\n}\nstatic void start() {\n  System.out.println("first");\n  «${n}();»\n}`, run: 'start();', look: 'Its name, then something even when there’s nothing to hand over.' } },
        ],
        order: [
          (r) => { const n = r.pick(['line', 'row', 'border']); return { ask: `Put these in order to write a method named \`${n}\` that prints three dashes. Fill in the blank.`, level: 'method', code: `static void «${n}()» {\nString s = "-";\ns = s + s + s;\nSystem.out.println(s);\n}`, run: `${n}();`, look: 'The line that names the method comes first, and the last } closes it.' } },
        ],
        write: [
          (r) => { const n = r.pick(['stopAll', 'openClaw', 'resetArm', 'sayHello']); return { ask: `Write the first line of a static method named \`${n}\` that takes nothing and gives nothing back. End it with the {.`, level: 'method', code: `«static void ${n}() {»\n  System.out.println("${n}");\n}`, run: `${n}();` } },
          (r) => { const n = r.pick(['blink', 'tick', 'step']), k = r.int(2, 4); return { ask: `Write the line inside the loop that calls \`${n}\`.`, level: 'method', code: `static void ${n}() {\n  System.out.print("${n} ");\n}\nstatic void many() {\n  for (int i = 0; i < ${k}; i++) {\n    «${n}();»\n  }\n}`, run: 'many();' } },
        ],
        fix: [
          (r) => { const n = r.pick(['report', 'cheer', 'update']); return { ask: `Java won’t compile this. \`begin\` should call \`${n}\`. Fix the line that’s wrong.`, level: 'method', code: `static void ${n}() {\n  System.out.println("${n}");\n}\nstatic void begin() {\n  «${n}();¦void ${n}();»\n}`, run: 'begin();', why: 'void belongs where the method is written. A call is only the name and ( ).' } },
          (r) => { const n = r.pick(['report', 'cheer', 'update']); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'method', code: `«static void ${n}() {¦static ${n}() {»\n  System.out.println("${n} ran");\n}`, run: `${n}();`, why: 'Before the name goes what the method gives back, and void when that’s nothing.' } },
        ],
        says: [
          () => ({ ask: 'print adds to the line. What does this print when `c` runs?', level: 'method', code: 'static void a() {\n  System.out.print("a");\n}\nstatic void b() {\n  a();\n  System.out.print("b");\n}\nstatic void c() {\n  b();\n  a();\n  System.out.print("c");\n}', run: 'c();', why: 'c calls b first, and b calls a before it prints. Then c calls a, then prints.' }),
          (r) => { const k = r.int(2, 5), [x, y] = r.pick([['x', 'y'], ['p', 'q'], ['m', 'n']]); return { ask: `print adds to the line. What does this print when \`${y}\` runs?`, level: 'method', code: `static void ${x}() {\n  System.out.print("${k}");\n}\nstatic void ${y}() {\n  ${x}();\n  System.out.print("-");\n  ${x}();\n  ${x}();\n}`, run: `${y}();`, why: `Each call runs the whole of ${x} once.` } },
        ],
      },
    },
    {
      id: 'cs.java.parameter', title: 'Handing a method values',
      idea: 'Parameters are variables a method gets filled in when it’s called. In the method each one has a type and a name: `void drive(int time, double power)`. In the call there are only values, in the same order: `drive(500, 0.8)`. The method works on copies, so changing a number parameter inside doesn’t change the caller’s variable.',
      hint: 'Types and names where it’s written; only values, in the same order, where it’s called.',
      example: { level: 'method', code: 'static void show(String name, int points) {\n  System.out.println(name + ": " + points);\n}\nstatic void all() {\n  show("Red", 12);\n  show("Blue", 7 + 2);\n}', notes: ['Two parameters, a text and a whole number.', 'Uses them like any variables.', '', '', 'name is Red and points is 12.', 'The sum is worked out first: points is 9.', ''], run: 'all();' },
      make: {
        blank: [
          (r) => { const n = r.pick(['count', 'times', 'size']); return { ask: `Fill in the blank so \`row\` prints as many stars as it’s told.`, level: 'method', code: `static void row(«int ${n}») {\n  for (int i = 0; i < ${n}; i++) {\n    System.out.print("*");\n  }\n  System.out.println();\n}`, run: 'row(3);\nrow(5);', look: 'It needs a type and the name the loop uses.' } },
          (r) => { const p = r.int(2, 9) / 10, t = r.int(3, 9) * 100; return { ask: `Call \`drive\` so it runs at ${p} power for ${t} ms. Fill in the blank.`, level: 'method', code: `static void drive(int ms, double power) {\n  System.out.println(power + " for " + ms);\n}\nstatic void auto() {\n  drive(«${t}, ${p}»);\n}`, run: 'auto();', look: 'The order is the one in the method’s own first line.' } },
        ],
        order: [
          (r) => { const w = r.pick(['laps', 'cones', 'points']); return { ask: `Put these in order: a method that takes a name and a number, joins them into one line, and prints it. Fill in the blank.`, level: 'method', code: `static void tell(String name, «int» ${w}) {\nString s = name + " has " + ${w};\ns = s + " ${w}";\nSystem.out.println(s);\n}`, run: 'tell("Ada", 4);\ntell("Bo", 11);', look: 'The first line names the method. s is made, then added to, then printed.' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick([['name', 'age'], ['part', 'price'], ['team', 'rank']] as const); return { ask: `Write the first line of a static method named \`card\` that takes a \`String\` named \`${a}\` and then an \`int\` named \`${b}\`, and gives nothing back. End it with the {.`, level: 'method', code: `«static void card(String ${a}, int ${b}) {»\n  System.out.println(${a} + " / " + ${b});\n}`, run: 'card("Milo", 14);\ncard("gear", 6);' } },
          (r) => { const n = r.pick(['turn', 'lift', 'spin']), k = r.int(10, 90); return { ask: `Write one line that calls \`${n}\`, handing it ${k} and then the text left.`, level: 'method', code: `static void ${n}(int amount, String way) {\n  System.out.println("${n} " + way + " " + amount);\n}\nstatic void test() {\n  «${n}(${k}, "left");»\n}`, run: 'test();' } },
        ],
        fix: [
          (r) => { const n = r.pick(['turn', 'lift', 'spin']); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'method', code: `static void ${n}(int amount) {\n  System.out.println("${n} " + amount);\n}\nstatic void test() {\n  int x = 30;\n  «${n}(x);¦${n}(int x);»\n}`, run: 'test();', why: 'A call hands over a value. The type was settled where the method was written.' } },
          (r) => { const k = r.int(3, 9) * 100; return { ask: 'Java won’t compile this. `hold` takes a time and then a message. Fix the line that’s wrong.', level: 'method', code: `static void hold(int ms, String why) {\n  System.out.println(why + " " + ms);\n}\nstatic void test() {\n  «hold(${k}, "settle");¦hold("settle", ${k});»\n}`, run: 'test();', why: 'Values go in the order the method lists them.' } },
        ],
        says: [
          (r) => { const a = r.int(2, 20), k = r.int(3, 9); return { ask: 'What does this print when `test` runs?', level: 'method', code: `static void add(int n) {\n  n = n + ${k};\n}\nstatic void test() {\n  int n = ${a};\n  add(n);\n  System.out.println(n);\n}`, run: 'test();', why: 'add changed its own copy. The caller’s n is a different variable with the same name.' } },
          (r) => { const [a, b] = some(r, 2, 2, 20); return { ask: 'What does this print when `test` runs?', level: 'method', code: `static void show(int a, int b) {\n  System.out.println(a + " " + b);\n}\nstatic void test() {\n  int a = ${a};\n  int b = ${b};\n  show(b, a);\n}`, run: 'test();', why: 'Values are matched by their place in the call, not by name.' } },
        ],
      },
    },
    {
      id: 'cs.java.return', title: 'Giving a value back',
      idea: 'A method that works something out says the type of its answer where `void` would go: `static int twice(int n)`. `return` hands the answer back and ends the method right there. The call then stands for that value, so it can be stored, printed or used in a bigger expression. Every way through the method has to reach a `return`.',
      hint: 'The type of the answer goes where void would, and return hands it back.',
      example: { level: 'method', code: 'static int bigger(int a, int b) {\n  if (a > b) {\n    return a;\n  }\n  return b;\n}', notes: ['Promises an int.', '', 'Ends the method here when a is bigger.', '', 'Only reached when it wasn’t.', ''], run: 'System.out.println(bigger(4, 9));\nSystem.out.println(bigger(8, 3) + 1);' },
      make: {
        blank: [
          (r) => { const [n, e, w] = r.pick(DO); return { ask: `\`${n}\` should ${w} its number and give the answer back. Fill in the blank.`, level: 'method', code: `static int ${n}(int n) {\n  «return» ${e};\n}`, run: `System.out.println(${n}(10));\nSystem.out.println(${n}(7));`, look: 'It’s the word that hands a value back.' } },
          (r) => { const k = r.int(5, 20); return { ask: 'Fill in the blank with the kind of answer this gives.', level: 'method', code: `static «boolean» isHeavy(int kg) {\n  return kg > ${k};\n}`, run: `System.out.println(isHeavy(${k - 1}));\nSystem.out.println(isHeavy(${k}));\nSystem.out.println(isHeavy(${k + 1}));`, look: 'A comparison can only be true or false.' } },
        ],
        order: [
          (r) => { const k = r.int(2, 9); return { ask: `Put these in order: a method that gives back the average of two ints, with its fraction, plus ${k}. Fill in the blank.`, level: 'method', code: `static double mean(int a, int b) {\ndouble sum = a + b;\ndouble half = sum / 2;\nreturn «half + ${k}»;\n}`, run: 'System.out.println(mean(3, 4));\nSystem.out.println(mean(10, 20));', look: 'return ends the method, so it has to be the last line inside.' } },
        ],
        write: [
          (r) => { const n = r.pick(['area', 'product', 'tiles']); return { ask: `Write the first line of a static method named \`${n}\` that takes two ints, \`w\` and \`h\`, and gives back an \`int\`. End it with the {.`, level: 'method', code: `«static int ${n}(int w, int h) {»\n  return w * h;\n}`, run: `System.out.println(${n}(3, 4));\nSystem.out.println(${n}(5, 1) + 1);` } },
          (r) => { const [n, e, w] = r.pick(DO); return { ask: `Write the line inside: ${w} \`n\` and give it back.`, level: 'method', code: `static int ${n}(int n) {\n  «return ${e};»\n}`, run: `System.out.println(${n}(12));\nSystem.out.println(${n}(5));` } },
          (r) => { const k = r.int(3, 9); return { ask: `\`cube\` is a method already. Write one line that makes an \`int\` named \`v\`, holding what \`cube\` gives for ${k}.`, level: 'method', code: `static int cube(int n) {\n  return n * n * n;\n}\nstatic void test() {\n  «int v = cube(${k});»\n  System.out.println(v);\n}`, run: 'test();' } },
        ],
        fix: [
          (r) => { const k = r.int(2, 9); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'method', code: `«static int raise(int n) {¦static void raise(int n) {»\n  return n + ${k};\n}`, run: 'System.out.println(raise(1));\nSystem.out.println(raise(20));', why: 'void promises nothing comes back, and return hands back an int.' } },
          (r) => { const k = r.int(5, 50); return { ask: `Java won’t compile this. \`cap\` should give back \`n\`, or ${k} when \`n\` is bigger. Fix the line that’s wrong.`, level: 'method', code: `static int cap(int n) {\n  if (n > ${k}) {\n    return ${k};\n  }\n  «return n;¦if (n <= ${k}) { return n; }»\n}`, run: `System.out.println(cap(${k + 9}));\nSystem.out.println(cap(${k + 1}));\nSystem.out.println(cap(${k}));\nSystem.out.println(cap(${k - 2}));`, why: 'To Java, both ifs might be false, and then the method would end with nothing to give back.' } },
        ],
        says: [
          (r) => { const a = r.int(2, 6), k = r.int(1, 5); return { ask: 'What does this print when `test` runs?', level: 'method', code: `static int f(int n) {\n  return n * 2 + ${k};\n}\nstatic void test() {\n  System.out.println(f(f(${a})));\n}`, run: 'test();', why: `The inside call goes first and gives ${a * 2 + k}. That’s handed to the outside one.` } },
          (r) => { const a = r.int(2, 30); return { ask: 'What does this print when `test` runs?', level: 'method', code: `static int f(int n) {\n  return n + 10;\n}\nstatic void test() {\n  int x = ${a};\n  f(x);\n  System.out.println(x);\n}`, run: 'test();', why: 'The answer came back and nothing kept it. x = f(x) would have.' } },
        ],
      },
    },
    {
      id: 'cs.java.scope', title: 'Where a name lives',
      idea: 'A variable lives from the line that makes it to the `}` that closes the block it’s in. Made inside a loop or an if, it’s gone after that block. Made inside one method, no other method can see it. So a variable that has to keep its value across rounds, or be used after a loop, is made before the loop.',
      hint: 'A variable is gone at the } of the block it was made in.',
      example: { given: 'int n', cases: ['4'], code: 'int sum = 0;\nfor (int i = 1; i <= n; i++) {\n  int square = i * i;\n  sum += square;\n}\nSystem.out.println(sum);', notes: ['Made out here, so it lasts past the loop.', 'i lives only in the loop.', 'A new square every round, gone at the }.', 'Adds it to the one that lasts.', 'i and square end here.', 'sum is still there: 30.'] },
      make: {
        blank: [
          (r) => { const n = r.pick(['total', 'sum', 'all']); return { ask: `\`${n}\` should hold 1 + 2 + 3 and so on, up to \`top\`, after the loop. Fill in the line that makes it.`, given: 'int top', cases: ['4', '1', '0'], code: `«int ${n} = 0;»\nfor (int i = 1; i <= top; i++) {\n  ${n} += i;\n}\nSystem.out.println(${n});`, look: 'It’s an int, and it needs a value for the first round to add to.' } },
          (r) => { const n = r.pick(['label', 'word', 'answer']); return { ask: `\`${n}\` is used after the if and the else. Fill in the line that makes it, with no value yet.`, given: 'boolean open', cases: ['true', 'false'], code: `«String ${n};»\nif (open) {\n  ${n} = "open";\n} else {\n  ${n} = "shut";\n}\nSystem.out.println(${n});`, look: 'A type, a name and a semicolon. The value comes later, on either side.' } },
        ],
        order: [
          () => ({ ask: 'Put these in an order that prints one number, the sum of the squares from 1 to `n`. Fill in the blank.', given: 'int n', cases: ['3', '5'], code: 'int total = 0;\nfor (int i = 1; i <= n; i++) {\nint sq = i * i;\ntotal += «sq»;\n}\nSystem.out.println(total);', look: 'What’s made inside the loop is new each round. What has to last goes above it.' }),
        ],
        write: [
          (r) => { const k = r.int(2, 9), n = r.pick(['count', 'hits', 'found']); return { ask: `The loop counts, and the last line prints. Write the missing line that makes \`${n}\`, starting at 0.`, given: 'int top', cases: [`${k * 4}`, `${k}`, `${k - 1}`], code: `«int ${n} = 0;»\nfor (int i = 1; i <= top; i++) {\n  if (i % ${k} == 0) { ${n}++; }\n}\nSystem.out.println(${n});` } },
          (r) => { const n = r.pick(['speed', 'level', 'heat']); return { ask: `Inside the loop, write one line that makes an \`int\` named \`${n}\`, holding \`i\` times 10. It’s needed only there.`, code: `int sum = 0;\nfor (int i = 0; i < 4; i++) {\n  «int ${n} = i * 10;»\n  sum += ${n};\n}\nSystem.out.println(sum);` } },
        ],
        fix: [
          (r) => { const n = r.pick(['total', 'sum', 'points']); return { ask: `This should print 1 + 2 + 3 + 4, and it prints 4. Move nothing: change the line inside the loop that starts \`${n}\` over.`, code: `int ${n} = 0;\nfor (int i = 1; i <= 4; i++) {\n  «${n} = ${n} + i;¦${n} = 0 + i;»\n}\nSystem.out.println(${n});`, why: 'Each round threw away what the ones before had added.' } },
          (r) => { const n = r.pick(['kind', 'size', 'note']); return { ask: 'Java won’t compile this. It should print big when `x` is more than 10, and small otherwise. Fix the line that’s wrong.', given: 'int x', cases: ['20', '3'], code: `String ${n} = "small";\nif (x > 10) {\n  «${n} = "big";¦String ${n} = "big";»\n}\nSystem.out.println(${n});`, why: `With String in front it’s a second ${n}, and Java won’t have two at once. Without it, the one from above changes.` } },
        ],
        says: [
          (r) => { const [a, b] = some(r, 2, 2, 9); return { ask: 'What does this print when `test` runs?', level: 'method', code: `static void set() {\n  int n = ${b};\n  n++;\n}\nstatic void test() {\n  int n = ${a};\n  set();\n  System.out.println(n);\n}`, run: 'test();', why: 'set has an n of its own, gone at its }. The n in test is another variable.' } },
          (r) => { const k = r.int(3, 6); return { ask: 'What does this print?', code: `int last = 0;\nfor (int i = 0; i < ${k}; i++) {\n  int x = 5;\n  x += i;\n  last = x;\n}\nSystem.out.println(last);`, why: `x starts over at 5 every round, so the last one is 5 + ${k - 1}.` } },
        ],
      },
    },
  ],
}
