import { around, some, type Unit } from '../kit.ts'

const ENUMS = [['Light', ['RED', 'YELLOW', 'GREEN']], ['Claw', ['OPEN', 'CLOSED', 'HALF']], ['Gear', ['LOW', 'MIDDLE', 'HIGH']], ['Side', ['LEFT', 'CENTER', 'RIGHT']], ['Phase', ['WAIT', 'RUN', 'DONE']]] as const
const KINDS = [['Robot', 'made'], ['Ticket', 'sold'], ['Match', 'played'], ['Badge', 'printed']] as const

export const U09: Unit = {
  title: 'static, final, null, enum, switch',
  skills: [
    {
      id: 'cs.java.static', title: 'static',
      idea: 'Something `static` belongs to the class itself, not to any one object. There’s one copy, shared by all. It’s used through the class’s name: `Math.max(3, 7)`, or `Robot.made`. A `static` method has no object of its own, so it can’t use plain fields or `this`. If a value should differ from object to object, it isn’t `static`.',
      hint: 'static means one for the whole class, reached through the class’s name.',
      example: { level: 'class', code: 'class Door {\n  static int count = 0;\n  int number;\n  Door() {\n    count++;\n    number = count;\n  }\n}', notes: ['', 'One count, shared by every Door.', 'Each Door has its own number.', '', 'Changes the shared one.', 'Keeps a copy of what it was then.', '', ''], run: 'Door a = new Door();\nDoor b = new Door();\nSystem.out.println(a.number + " " + b.number + " " + Door.count);' },
      make: {
        blank: [
          (r) => { const [c, n] = r.pick(KINDS); return { ask: `\`${n}\` should count every \`${c}\`, all together. Fill in the blank with one word.`, level: 'class', code: `class ${c} {\n  «static» int ${n} = 0;\n  ${c}() {\n    ${n}++;\n  }\n}`, run: `new ${c}();\nnew ${c}();\nnew ${c}();\nSystem.out.println(new ${c}().${n});`, look: 'The word that makes one copy for the whole class.' } },
          (r) => { const n = r.pick(['twice', 'bumped', 'lowered']), k = r.int(5, 20); return { ask: `\`${n}\` is a static method of the class \`Tools\`. Call it with ${k * 2}. Fill in the blank.`, level: 'class', code: `class Tools {\n  static int ${n}(int n) {\n    return n ${n === 'twice' ? '* 2' : n === 'bumped' ? '+ 5' : '- 5'};\n  }\n}\nclass Test {\n  static void go() {\n    int x = «Tools.${n}(${k * 2})»;\n    System.out.println(x);\n  }\n}`, run: 'Test.go();', look: 'No object is needed: the class’s name goes before the dot.' } },
        ],
        order: [
          (r) => { const [c, n] = r.pick(KINDS); return { ask: `Put these in order to write a class that counts its objects, with a static method that gives the count back. Fill in the blank.`, level: 'class', code: `class ${c} {\nprivate static int ${n} = 0;\n${c}() {\n«${n}++»;\n}\nstatic int count() {\nreturn ${n};\n}\n}`, run: `new ${c}();\nnew ${c}();\nSystem.out.println(${c}.count());`, look: 'The count goes up inside the constructor, and return sits inside count.' } },
        ],
        write: [
          (r) => { const [c, n] = r.pick(KINDS); return { ask: `Write the field: an \`int\` named \`${n}\`, starting at 0, with one copy for the whole class.`, level: 'class', code: `class ${c} {\n  «static int ${n} = 0;»\n  ${c}() {\n    ${n}++;\n  }\n}`, run: `new ${c}();\nnew ${c}();\nSystem.out.println(${c}.${n});` } },
          () => ({ ask: 'Write one line that makes an `int` named `big`, holding the larger of `a` and `b`. Use a method of `Math`.', given: 'int a, int b', cases: ['4, 9', '7, 2', '-5, -3'], code: '«int big = Math.max(a, b);»', run: 'System.out.println("big = " + big);', form: { has: ['Math . max'], say: 'This one asks for a method of Math.' } }),
          (r) => { const [c, n] = r.pick(KINDS); return { ask: `Write one line that prints the class \`${c}\`’s static field \`${n}\`.`, level: 'class', code: `class ${c} {\n  static int ${n} = ${r.int(3, 40)};\n}\nclass Test {\n  static void go() {\n    «System.out.println(${c}.${n});»\n  }\n}`, run: 'Test.go();' } },
        ],
        fix: [
          (r) => { const [c, n] = r.pick(KINDS); return { ask: `Three were made, and \`${n}\` says 1. Fix the line that’s wrong.`, level: 'class', code: `class ${c} {\n  «static int ${n} = 0;¦int ${n} = 0;»\n  ${c}() {\n    ${n}++;\n  }\n}`, run: `new ${c}();\nnew ${c}();\nSystem.out.println(new ${c}().${n});`, why: 'Without static each object counted only itself.' } },
          (r) => { const n = r.pick(['label', 'color', 'name']); return { ask: `Each \`Bin\` should keep its own \`${n}\`, and they all end up the same. Fix the line that’s wrong.`, level: 'class', code: `class Bin {\n  «String ${n};¦static String ${n};»\n  Bin(String ${n}) {\n    this.${n} = ${n};\n  }\n}`, run: `Bin a = new Bin("one");\nBin b = new Bin("two");\nSystem.out.println(a.${n} + " " + b.${n});`, why: 'With static there’s one for all of them, so the second wrote over the first.' } },
        ],
        says: [
          (r) => { const [a, b] = some(r, 2, 1, 9); return { ask: 'What does this print when `go` runs?', level: 'class', code: `class Cup {\n  static int total = 0;\n  int own = 0;\n  void pour(int n) {\n    own += n;\n    total += n;\n  }\n}\nclass Test {\n  static void go() {\n    Cup a = new Cup();\n    Cup b = new Cup();\n    a.pour(${a});\n    b.pour(${b});\n    System.out.println(a.own + " " + Cup.total);\n  }\n}`, run: 'Test.go();', why: 'own is one for each Cup. total is shared.' } },
        ],
      },
    },
    {
      id: 'cs.java.final', title: 'final, and constants',
      idea: '`final` means the variable gets its value once and never changes: Java refuses to compile a second one. A number that means something deserves a name, so instead of 0.35 all over the code, write `static final double CLAW_OPEN = 0.35;` once at the top of the class. Constants like that are named in capitals, with _ between words.',
      hint: 'static final, the type, a NAME_IN_CAPITALS, and its value.',
      example: { level: 'class', code: 'class Lift {\n  static final int TOP = 300;\n  int height = 0;\n  void raise(int by) {\n    height = Math.min(height + by, TOP);\n  }\n}', notes: ['', 'One value for the class that can’t change, named in capitals.', 'This one does change, so it isn’t final.', '', 'The name says what 300 would have left you guessing.', '', ''], run: 'Lift x = new Lift();\nx.raise(200);\nx.raise(200);\nSystem.out.println(x.height);' },
      make: {
        blank: [
          (r) => { const n = r.pick(['MAX_SPEED', 'TOP_LEVEL', 'TEAM_SIZE', 'ROUNDS']), k = r.int(5, 90); return { ask: 'This value must never change. Fill in the blank with one word.', level: 'class', code: `class Rules {\n  static «final» int ${n} = ${k};\n}`, run: `System.out.println(Rules.${n});`, form: { has: ['final'], say: 'This one asks for the word that stops it from changing.' }, look: 'The word means that this is its last value.' } },
          (r) => { const n = r.pick(['LIMIT', 'TOP', 'MOST']), k = r.int(20, 90); return { ask: `Hold \`power\` at the constant. Fill in the blank with its name.`, level: 'class', code: `class Motor {\n  static final int ${n} = ${k};\n  int power = 0;\n  void set(int p) {\n    if (p > ${n}) { p = «${n}»; }\n    power = p;\n  }\n}`, run: `Motor m = new Motor();\nm.set(${k + 20});\nSystem.out.println(m.power);\nm.set(3);\nSystem.out.println(m.power);`, form: { has: [n], say: 'This one asks for the constant’s name in place of the number.' }, look: 'Use the name, not the number, so there’s one place to change it.' } },
        ],
        order: [
          (r) => { const k = r.int(3, 9), m = r.int(10, 40); return { ask: `Put these in an order that prints ${k * m}, and fill in the blank with the constant.`, code: `final int EACH = ${k};\nint boxes = ${m};\nint all = boxes * «EACH»;\nSystem.out.println(all);`, form: { has: ['EACH'], say: 'This one asks for the constant’s name.' }, look: 'Both numbers need their names before the line that multiplies.' } },
        ],
        write: [
          (r) => { const [n, k, what] = r.pick([['OPEN_AT', 0.35, 'where the claw is open'], ['SLOW', 0.25, 'the slow drive power'], ['WHEEL_WIDTH', 3.5, 'a wheel’s width'], ['TICKS', 537.7, 'ticks in one turn']] as const); return { ask: `Write the field: a constant \`double\` named \`${n}\`, for ${what}, holding ${k}, with one copy for the class.`, level: 'class', code: `class Settings {\n  «static final double ${n} = ${k};»\n}`, run: `System.out.println(Settings.${n});`, form: { has: ['final'], say: 'This one asks for a constant, and nothing here stops it from changing.' } } },
          (r) => { const n = r.pick(['LIMIT', 'GOAL', 'SEATS']), k = r.int(4, 60); return { ask: `Inside a method, write one line that makes an \`int\` named \`${n}\`, holding ${k}, that can’t be changed later.`, code: `«final int ${n} = ${k};»`, run: `System.out.println(${n});`, form: { has: ['final'], say: 'It has the value, and it could still be changed.' } } },
        ],
        fix: [
          (r) => { const k = r.int(10, 40); return { ask: 'Java won’t compile this. `count` has to go up. Fix the line that’s wrong.', level: 'class', code: `class Gate {\n  «private int count = 0;¦private final int count = 0;»\n  static final int FULL = ${k};\n  void enter() {\n    if (count < FULL) { count++; }\n    System.out.println(count);\n  }\n}`, run: 'Gate g = new Gate();\ng.enter();\ng.enter();', why: 'final is for what never changes, and count changes every time.' } },
          (r) => { const n = r.pick(['MAX_POWER', 'TOP_SPEED']), k = r.int(50, 90); return { ask: `Java won’t compile this. \`full\` should set \`power\` to \`${n}\`, and the constant has to stay as it is. Fix the line that’s wrong.`, level: 'class', code: `class Drive {\n  static final int ${n} = ${k};\n  int power = 10;\n  void full() {\n    «power = ${n};¦${n} = power;»\n    System.out.println(power);\n  }\n}`, run: 'new Drive().full();', why: 'What’s on the left gets changed. The constant can only be read.' } },
        ],
      },
    },
    {
      id: 'cs.java.null', title: 'null',
      idea: 'A variable for an object can hold no object, written `null`. A field for an object starts out `null`. A variable made inside a method has no value at all until it’s given one. Asking `null` to do anything, like `name.length()`, stops the program with a `NullPointerException`, so check first: `if (name != null)`. Joined to text, it prints as the word `null`. An `int` or a `double` is never `null`.',
      hint: 'null is no object. Check != null before the dot.',
      example: { given: 'String note', cases: ['null', '"spare"'], says: ['note = null', 'note = "spare"'], code: 'int size = 0;\nif (note != null) {\n  size = note.length();\n}', notes: ['What it is when there’s no note.', 'Asks whether there’s an object at all.', 'Safe now: there’s a String to ask.', ''], run: 'System.out.println("size = " + size);' },
      make: {
        blank: [
          (r) => { const n = r.pick(['name', 'reply', 'code', 'label']); return { ask: `Print the length, but only when there’s something there. Fill in the blank.`, given: `String ${n}`, cases: ['"abc"', 'null'], code: `if («${n} != null») {\n  System.out.println(${n}.length());\n}\nSystem.out.println("ok");`, look: 'Compare it with the word for nothing. No quotes.' } },
          (r) => { const n = r.pick(['best', 'found', 'choice']), a = r.pick(['drill', 'red', 'claw']); return { ask: `\`${n}\` should start out holding no text at all, not even an empty one. Fill in the blank.`, given: 'int x', cases: ['3', '0'], code: `String ${n} = «null»;\nif (x > 2) { ${n} = "${a}"; }\nSystem.out.println(${n} == null);\nSystem.out.println(${n});`, look: 'It’s the bare word for nothing, with no quotes.' } },
        ],
        order: [
          (r) => { const n = r.pick(['name', 'reply', 'label']); return { ask: `Put these in order: use none when \`${n}\` is missing, then print its length either way. Fill in the blank.`, given: `String ${n}`, cases: ['"gear"', 'null'], code: `if (${n} «==» null) {\n${n} = "none!";\n}\nint size = ${n}.length();\nSystem.out.println(size);`, look: 'The missing one has to be replaced before anything is asked of it.' } },
        ],
        write: [
          (r) => { const n = r.pick(['name', 'reply', 'tag']); return { ask: `Write one line, an if with its braces, that sets \`${n}\` to the text none when it holds nothing.`, given: `String ${n}`, cases: ['null', '"left"'], code: `«if (${n} == null) { ${n} = "none"; }»`, run: `System.out.println(${n});` } },
          (r) => { const n = r.pick(['part', 'motor', 'tool']), k = r.int(2, 5); return { ask: `Write one line that makes a \`boolean\` named \`ok\`: true when \`${n}\` isn’t \`null\` and has more than ${k} letters.`, given: `String ${n}`, cases: ['null', '"sprocket"', '"a"', ...around(k).map((x) => `"${'gearbox'.slice(0, Number(x))}"`)], code: `«boolean ok = ${n} != null && ${n}.length() > ${k};»`, run: 'System.out.println("ok = " + ok);', look: 'Ask about null on the left, so the right side is never reached without an object.' } },
        ],
        fix: [
          (r) => { const n = r.pick(['title', 'owner', 'color']); return { ask: 'This stops with a NullPointerException. Fix the field so it prints 0.', level: 'class', code: `class Card {\n  «String ${n} = "";¦String ${n};»\n  int size() {\n    return ${n}.length();\n  }\n}`, run: 'System.out.println(new Card().size());', why: 'A String field with no value is null. An empty text is an object, with length 0.' } },
          (r) => { const n = r.pick(['word', 'line', 'name']); return { ask: 'This stops with an error when there’s nothing. Fix the line that’s wrong.', given: `String ${n}`, cases: ['null', '"stop"', '"go"'], code: `«if (${n} != null && ${n}.equals("stop")) {¦if (${n}.equals("stop")) {»\n  System.out.println("stopping");\n}\nSystem.out.println("done");`, why: 'There was no object to ask. Checking first, or asking "stop".equals(…) instead, both work.' } },
        ],
        says: [
          (r) => { const w = r.pick(['cat', 'gear', 'bolt', 'rope']); return { ask: 'What does this print?', code: `String a = null;\nString b = "${w}";\nSystem.out.println(a + b + (a == null));`, why: 'Joining null to text doesn’t stop the program: it puts in the four letters null.' } },
          (r) => { const k = r.int(2, 5); return { ask: 'What does this print?', code: `String[] a = new String[${k}];\na[1] = "x";\nint c = 0;\nfor (String s : a) {\n  if (s == null) { c++; }\n}\nSystem.out.println(c);`, why: `A new array of objects holds ${k} nulls, and one was filled in.` } },
        ],
      },
    },
    {
      id: 'cs.java.enum', title: 'enum',
      idea: 'An enum is a type with a short, fixed list of values, each with a name: `enum Claw { OPEN, CLOSED }`. A `Claw` variable can hold only those, so a typing slip is caught before the program runs, which a `String` like "opne" never is. Write the values as `Claw.OPEN`, and compare them with `==`. It’s safe here, since there’s only ever one of each.',
      hint: 'enum Name { ONE, TWO } to make it, Name.ONE to use it, and == to compare.',
      example: { level: 'class', code: 'enum Mode { MANUAL, AUTO }\nclass Arm {\n  Mode mode = Mode.MANUAL;\n  boolean isAuto() {\n    return mode == Mode.AUTO;\n  }\n}', notes: ['A type with two possible values.', '', 'Type, name, and a value with the type’s name in front.', '', '== is right for enums.', '', ''], run: 'Arm a = new Arm();\nSystem.out.println(a.mode + " " + a.isAuto());\na.mode = Mode.AUTO;\nSystem.out.println(a.mode + " " + a.isAuto());' },
      make: {
        blank: [
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: `Start \`${n}\` at \`${v[0]}\`. Fill in the blank.`, beside: `enum ${e} { ${v.join(', ')} }`, code: `${e} ${n} = «${e}.${v[0]}»;`, run: `System.out.println(${n});`, look: 'The enum’s name, a dot, and the value.' } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(), k = r.int(0, 2); return { ask: `Fill in the blank so the line prints only for \`${v[k]}\`.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[k]}`, `${e}.${v[(k + 1) % 3]}`], code: `if («${n} == ${e}.${v[k]}») {\n  System.out.println("yes");\n}\nSystem.out.println("end");`, look: 'Two equals signs are right for an enum, and the value needs the enum’s name.' } },
        ],
        order: [
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: `Put these in an order that prints \`${v[1]}\`, and fill in the blank.`, beside: `enum ${e} { ${v.join(', ')} }`, code: `${e} ${n} = ${e}.${v[0]};\nif (${n} == ${e}.${v[0]}) {\n${n} = «${e}.${v[1]}»;\n}\nSystem.out.println(${n});`, look: 'It starts at the first value, changes inside the if, and is printed at the end.' } },
        ],
        write: [
          (r) => { const [e, v] = r.pick(ENUMS); return { ask: `Write one line that makes an enum named \`${e}\` with the values \`${v[0]}\`, \`${v[1]}\` and \`${v[2]}\`, in that order. (\`${e}.values()\` gives them all, in order.)`, level: 'class', code: `«enum ${e} { ${v.join(', ')} }»\nclass Test {\n  static void go() {\n    for (${e} x : ${e}.values()) { System.out.println(x); }\n  }\n}`, run: 'Test.go();' } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(), k = r.int(0, 2); return { ask: `Write one line that sets \`${n}\`, which has already been made, to \`${v[k]}\`.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[(k + 1) % 3]}`], says: [`${n} = ${v[(k + 1) % 3]}`], code: `«${n} = ${e}.${v[k]};»`, run: `System.out.println(${n});` } },
        ],
        fix: [
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', beside: `enum ${e} { ${v.join(', ')} }`, code: `«${e} ${n} = ${e}.${v[1]};¦${e} ${n} = "${v[1]}";»\nSystem.out.println(${n});`, why: `Quotes make a String. ${v[1]} is one of the enum’s own values.` } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: `Java won’t compile this. Fix the line that’s wrong.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[2]}`, `${e}.${v[0]}`], code: `«if (${n} == ${e}.${v[2]}) {¦if (${n} == ${v[2]}) {»\n  System.out.println("there");\n}\nSystem.out.println("end");`, why: `Outside a switch, the value needs its enum’s name in front.` } },
        ],
      },
    },
    {
      id: 'cs.java.switch', title: 'switch',
      idea: '`switch (x)` jumps to the case that matches x. Each case ends with `break`; without it Java runs right on into the next case, whether it matches or not. `default` catches everything else. It works on an `int`, a `char`, a `String` or an enum. For an enum, the Java that robots use takes only the bare name, `case OPEN:`, not `case Claw.OPEN:`. (Newer Java takes both.)',
      hint: 'case value: then the work, then break;. In an enum’s switch the names stand alone.',
      example: { given: 'int gear', cases: ['1', '2', '7'], code: 'double power;\nswitch (gear) {\n  case 1:\n    power = 0.3;\n    break;\n  case 2:\n    power = 0.6;\n    break;\n  default:\n    power = 0.0;\n}', notes: ['Every way through gives it a value.', '', 'A colon, not a semicolon.', '', 'Leaves the switch.', '', '', '', 'Anything but 1 and 2.', '', ''], run: 'System.out.println("power = " + power);' },
      make: {
        blank: [
          (r) => { const [a, b] = some(r, 2, 1, 9); return { ask: 'For the first case this prints both words. Fill in the blank with the line that’s missing.', given: 'int n', cases: [`${a}`, `${b}`], code: `switch (n) {\n  case ${a}:\n    System.out.println("first");\n    «break;»\n  case ${b}:\n    System.out.println("second");\n    break;\n}`, look: 'Something has to end the case before the next one begins.' } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: `Fill in the blank with the case for \`${v[1]}\`.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[1]}`, `${e}.${v[0]}`, `${e}.${v[2]}`], code: `switch (${n}) {\n  case ${v[0]}:\n    System.out.println(1);\n    break;\n  «case ${v[1]}:»\n    System.out.println(2);\n    break;\n  default:\n    System.out.println(3);\n}`, look: 'Only the bare name, as in the case above it, and a colon.' } },
        ],
        order: [
          (r) => { const w = r.pick(['red', 'left', 'slow']), x = r.pick(['blue', 'right', 'fast']); return { ask: `Put these in order: print 1 for ${w}, print 2 for anything else, and nothing more. Fill in the blank.`, given: 'String s', cases: [`"${w}"`, `"${x}"`], code: `switch (s) {\ncase "${w}":\nSystem.out.println(1);\n«break»;\ndefault:\nSystem.out.println(2);\n}`, look: 'After the first case prints, something has to keep it from going on into the other.' } },
        ],
        write: [
          (r) => { const v = r.pick(['day', 'level', 'choice']), k = r.int(1, 5); return { ask: `Write the first line: a switch that looks at \`${v}\`. End it with the {.`, given: `int ${v}`, cases: [`${k}`, `${k + 1}`], code: `«switch (${v}) {»\n  case ${k}:\n    System.out.println("this one");\n    break;\n  default:\n    System.out.println("another");\n}` } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(), k = r.int(0, 2); return { ask: `Write the missing line: the case for \`${v[k]}\`, with its colon.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[k]}`, `${e}.${v[(k + 1) % 3]}`], code: `switch (${n}) {\n  «case ${v[k]}:»\n    System.out.println("match");\n    break;\n  default:\n    System.out.println("no");\n}` } },
          (r) => { const [a, b] = some(r, 2, 1, 9); return { ask: 'Write the missing line: it catches every number the other cases don’t.', given: 'int n', cases: [`${a}`, `${b}`, '20'], code: `switch (n) {\n  case ${a}:\n    System.out.println("a");\n    break;\n  case ${b}:\n    System.out.println("b");\n    break;\n  «default:»\n    System.out.println("neither");\n}`, look: 'One word and a colon. It means: anything not named above.' } },
        ],
        fix: [
          (r) => { const [a, b] = some(r, 2, 1, 9); return { ask: `\`power\` comes out 0.9 every time. Fix the line that’s wrong. For ${a} it should be 0.2.`, given: 'int n', cases: [`${a}`, `${b}`], code: `double power = 0;\nswitch (n) {\n  case ${a}:\n    power = 0.2;\n    «break;¦// slow»\n  case ${b}:\n    power = 0.9;\n    break;\n}\nSystem.out.println(power);`, why: 'With nothing to stop it, the first case ran on into the second.' } },
          (r) => { const [e, v] = r.pick(ENUMS), n = e.toLowerCase(); return { ask: `The Java that robots use won’t compile this. Fix the line that’s wrong.`, beside: `enum ${e} { ${v.join(', ')} }`, given: `${e} ${n}`, cases: [`${e}.${v[0]}`, `${e}.${v[1]}`], code: `switch (${n}) {\n  «case ${v[0]}:¦case ${e}.${v[0]}:»\n    System.out.println("go");\n    break;\n  default:\n    System.out.println("wait");\n}`, why: 'The switch already knows which enum it’s about, and Java 8, the one robots use, takes only the bare name there. Newer Java takes both.' } },
        ],
        says: [
          (r) => { const n = r.int(1, 2); return { ask: 'print adds to the line. What does this print?', code: `int n = ${n};\nswitch (n) {\n  case 1:\n    System.out.print("a");\n  case 2:\n    System.out.print("b");\n    break;\n  case 3:\n    System.out.print("c");\n}`, why: n === 1 ? 'Case 1 has no break, so it runs on into case 2, which does.' : 'It jumps straight to case 2, prints, and leaves at the break.' } },
          (r) => { const k = r.int(4, 9); return { ask: 'What does this print?', code: `int x = 0;\nswitch (${k}) {\n  case ${k}:\n    x += 1;\n  default:\n    x += 10;\n}\nSystem.out.println(x);`, why: 'Without a break, the matching case runs on into default as well.' } },
        ],
      },
    },
  ],
}
