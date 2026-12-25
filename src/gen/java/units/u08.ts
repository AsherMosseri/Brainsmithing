import { some, type Unit } from '../kit.ts'

const THINGS = [['Battery', 'charge', 'battery'], ['Tank', 'level', 'tank'], ['Lamp', 'brightness', 'lamp'], ['Shelf', 'height', 'shelf'], ['Drone', 'altitude', 'drone'], ['Winch', 'turns', 'winch']] as const
const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const U08: Unit = {
  title: 'Classes',
  skills: [
    {
      id: 'cs.java.class', title: 'A class and its objects',
      idea: 'A class describes a kind of thing: its fields say what each one holds, and its methods what it can do. `new` makes one actual thing, an object. Every object has fields of its own, so changing one leaves the others alone. The dot reaches inside: `robot.speed` is that robot’s speed, and `robot.stop()` tells it to stop. But `b = a` makes no second object: it gives the same one another name.',
      hint: 'The class is the plan, new makes one, and the dot reaches into it.',
      example: { level: 'class', code: 'class Cart {\n  int items = 0;\n  void add() {\n    items++;\n  }\n}', notes: ['Describes what every Cart has.', 'Each Cart has its own count, starting at 0.', 'Something a Cart can do. No static: it needs a Cart to act on.', 'Changes the count of the Cart it was called on.', '', ''], run: 'Cart a = new Cart();\nCart b = new Cart();\na.add();\na.add();\nb.add();\nSystem.out.println(a.items + " and " + b.items);' },
      make: {
        blank: [
          (r) => { const [c, f, v] = r.pick(THINGS), k = r.int(5, 80); return { ask: `Make a new \`${c}\` and call it \`${v}\`. Fill in the blank.`, level: 'class', code: `class ${c} {\n  int ${f};\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = «new ${c}()»;\n    ${v}.${f} = ${k};\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();', look: 'The word that makes an object, the class’s name, and ( ).' } },
          (r) => { const [c, f, v] = r.pick(THINGS), k = r.int(2, 9); return { ask: `\`${v}\` should go up by ${k}. Fill in the blank with the call.`, level: 'class', code: `class ${c} {\n  int ${f} = 1;\n  void raise(int by) {\n    ${f} += by;\n  }\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = new ${c}();\n    ${v}«.raise(${k})»;\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();', look: 'A dot, then the method’s name and what it’s handed.' } },
        ],
        order: [
          (r) => { const [c, f, v] = r.pick(THINGS), k = r.int(5, 80); return { ask: `\`${c}\` is a class with an \`int\` field named \`${f}\`. Put these in order: make a \`${c}\`, set its \`${f}\` to ${k}, and print it. Fill in the blank.`, code: `${c} ${v} = new ${c}();\n${v}.${f} = ${k};\nSystem.out.println(«${v}.${f}»);`, beside: `class ${c} { int ${f}; }`, look: 'Nothing can go into the object before it’s made.' } },
        ],
        write: [
          (r) => { const [c, f, v] = r.pick(THINGS); return { ask: `Write one line that makes a \`${c}\` named \`${v}\`.`, level: 'class', code: `class ${c} {\n  int ${f} = 5;\n}\nclass Test {\n  static void go() {\n    «${c} ${v} = new ${c}();»\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();' } },
          (r) => { const [c, f] = r.pick(THINGS), k = r.int(5, 60); return { ask: `Write the field: an \`int\` named \`${f}\` that starts at ${k} in every \`${c}\`.`, level: 'class', code: `class ${c} {\n  «int ${f} = ${k};»\n  void drop() {\n    ${f}--;\n  }\n}`, run: `${c} a = new ${c}();\n${c} b = new ${c}();\na.drop();\nSystem.out.println(a.${f} + " " + b.${f});` } },
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Write the first line of a method named \`reset\` that takes nothing and gives nothing back. It works on one \`${c}\`, so it isn’t static. End it with the {.`, level: 'class', code: `class ${c} {\n  int ${f} = 40;\n  «void reset() {»\n    ${f} = 0;\n  }\n}`, run: `${c} a = new ${c}();\na.reset();\nSystem.out.println(a.${f});` } },
        ],
        fix: [
          (r) => { const [c, f, v] = r.pick(THINGS); return { ask: 'This stops with an error. Fix the line that’s wrong.', level: 'class', code: `class ${c} {\n  int ${f} = 3;\n}\nclass Test {\n  static void go() {\n    «${c} ${v} = new ${c}();¦${c} ${v} = null;»\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();', why: 'A variable can hold an object, but naming one doesn’t make one. new does.' } },
          (r) => { const [c, f, v] = r.pick(THINGS), k = r.int(3, 9); return { ask: `Java won’t compile this. It should set \`${v}\`’s \`${f}\` to ${k}. Fix the line that’s wrong.`, level: 'class', code: `class ${c} {\n  int ${f};\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = new ${c}();\n    «${v}.${f} = ${k};¦${c}.${f} = ${k};»\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();', why: `The field belongs to one object, so it’s reached through ${v}, not through the class.` } },
        ],
        says: [
          (r) => { const [c, f] = r.pick(THINGS), [a, b] = some(r, 2, 2, 40); return { ask: 'What does this print when `go` runs?', level: 'class', code: `class ${c} {\n  int ${f};\n}\nclass Test {\n  static void go() {\n    ${c} a = new ${c}();\n    ${c} b = a;\n    a.${f} = ${a};\n    b.${f} = ${b};\n    System.out.println(a.${f});\n  }\n}`, run: 'Test.go();', why: 'There was one new, so there’s one object, with two names.' } },
          (r) => { const [c, f] = r.pick(THINGS), k = r.int(2, 9); return { ask: 'What does this print when `go` runs?', level: 'class', code: `class ${c} {\n  int ${f} = ${k};\n  void up() {\n    ${f}++;\n  }\n}\nclass Test {\n  static void go() {\n    ${c} a = new ${c}();\n    ${c} b = new ${c}();\n    a.up();\n    a.up();\n    System.out.println(a.${f} + " " + b.${f});\n  }\n}`, run: 'Test.go();', why: 'Two objects, each with its own field.' } },
        ],
      },
    },
    {
      id: 'cs.java.constructor', title: 'Constructors',
      idea: 'A constructor runs when `new` makes an object, and gets it ready. It has the class’s own name and no return type, not even `void`. Parameters often share the fields’ names, so `this.speed` means the object’s field and plain `speed` means the parameter: `this.speed = speed`. Leave out `this` and you copy the parameter onto itself, and the field stays 0.',
      hint: 'The class’s name, no return type, and this.x = x to fill the field.',
      example: { level: 'class', code: 'class Player {\n  String name;\n  int number;\n  Player(String name, int number) {\n    this.name = name;\n    this.number = number;\n  }\n}', notes: ['', 'Two fields, empty until the constructor fills them.', '', 'The class’s own name, and no void.', 'The object’s name gets the parameter’s value.', 'The same for the number.', '', ''], run: 'Player p = new Player("Rosa", 7);\nSystem.out.println(p.name + " " + p.number);' },
      make: {
        blank: [
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Put the parameter into the object’s field. Fill in the blank.`, level: 'class', code: `class ${c} {\n  int ${f};\n  ${c}(int ${f}) {\n    «this.${f}» = ${f};\n  }\n}`, run: `System.out.println(new ${c}(8).${f});\nSystem.out.println(new ${c}(31).${f});`, look: 'Both have the same name. One word in front says which is the object’s own.' } },
          (r) => { const [c, f, v] = r.pick(THINGS), k = r.int(5, 60); return { ask: `Make a \`${c}\` whose \`${f}\` is ${k}. Fill in the blank.`, level: 'class', code: `class ${c} {\n  int ${f};\n  ${c}(int start) {\n    ${f} = start;\n  }\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = «new ${c}(${k})»;\n    System.out.println(${v}.${f});\n  }\n}`, run: 'Test.go();', look: 'What the constructor needs goes in the ( ) after the class’s name.' } },
        ],
        order: [
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Put these in order to write a class whose constructor stores double what it’s handed. Fill in the blank.`, level: 'class', code: `class ${c} {\nint ${f};\n${c}(int start) {\nint twice = start * 2;\n«${f}» = twice;\n}\n}`, run: `System.out.println(new ${c}(4).${f});\nSystem.out.println(new ${c}(11).${f});`, look: 'The field sits in the class, above the constructor. twice lives inside the constructor.' } },
        ],
        write: [
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Write the first line of \`${c}\`’s constructor. It takes an \`int\` named \`start\`. End it with the {.`, level: 'class', code: `class ${c} {\n  int ${f};\n  «${c}(int start) {»\n    ${f} = start;\n  }\n}`, run: `System.out.println(new ${c}(8).${f});\nSystem.out.println(new ${c}(31).${f});` } },
          (r) => { const f = r.pick(['name', 'color', 'label', 'owner']), c = r.pick(['Box', 'Robot', 'Badge', 'Bin']); return { ask: `Write the line inside: put the parameter \`${f}\` into the object’s field \`${f}\`.`, level: 'class', code: `class ${c} {\n  String ${f};\n  ${c}(String ${f}) {\n    «this.${f} = ${f};»\n  }\n}`, run: `System.out.println(new ${c}("one").${f});\nSystem.out.println(new ${c}("two").${f});` } },
        ],
        fix: [
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Every \`${c}\` comes out with \`${f}\` 0. Fix the line that’s wrong.`, level: 'class', code: `class ${c} {\n  int ${f};\n  ${c}(int ${f}) {\n    «this.${f} = ${f};¦${f} = ${f};»\n  }\n}`, run: `System.out.println(new ${c}(8).${f});\nSystem.out.println(new ${c}(31).${f});`, why: `Inside, plain ${f} is the parameter. The line copied it onto itself and never touched the field.` } },
          (r) => { const [c, f] = r.pick(THINGS); return { ask: 'Java won’t compile the last line, though the class looks fine. Fix the line in the class that’s wrong.', level: 'class', code: `class ${c} {\n  int ${f};\n  «${c}(int start) {¦void ${c}(int start) {»\n    ${f} = start;\n  }\n}\nclass Test {\n  ${c} one = new ${c}(5);\n}`, run: `System.out.println(new Test().one.${f});`, why: 'With void it’s an ordinary method that happens to have the class’s name, so new can’t find a constructor.' } },
        ],
        says: [
          (r) => { const a = r.int(2, 9), b = r.int(2, 9); return { ask: 'What does this print when `go` runs?', level: 'class', code: `class Pair {\n  int a = ${a};\n  int b;\n  Pair(int b) {\n    this.b = b;\n    b = 0;\n  }\n}\nclass Test {\n  static void go() {\n    Pair p = new Pair(${b});\n    System.out.println(p.a + " " + p.b);\n  }\n}`, run: 'Test.go();', why: 'b = 0 changes the parameter. The field already has its value.' } },
        ],
      },
    },
    {
      id: 'cs.java.private', title: 'private, and getters',
      idea: '`private` hides a field from code outside its class, so the class can keep its own rules, like never going under zero. `public` is the opposite: any code may use it. Outsiders ask through methods: a getter such as `getCount()` gives the value back, and a method such as `add(n)` checks before it changes anything.',
      hint: 'private in front of the field. Outsiders use a public method that gives the value back.',
      example: { level: 'class', code: 'class Account {\n  private int points = 0;\n  public void add(int n) {\n    if (n > 0) { points += n; }\n  }\n  public int getPoints() {\n    return points;\n  }\n}', notes: ['', 'Nothing outside Account can touch this.', 'The one way to change it,', 'with a rule: only upward.', '', 'A getter: hands back a copy of the value.', '', '', ''], run: 'Account a = new Account();\na.add(5);\na.add(-3);\nSystem.out.println(a.getPoints());' },
      make: {
        blank: [
          (r) => { const [c, f] = r.pick(THINGS), g = `get${big(f)}`; return { ask: `Fill in the blank so the getter hands back \`${f}\`.`, level: 'class', code: `class ${c} {\n  private int ${f} = 12;\n  void up() { ${f}++; }\n  public int ${g}() {\n    «return ${f};»\n  }\n}`, run: `${c} x = new ${c}();\nSystem.out.println(x.${g}());\nx.up();\nSystem.out.println(x.${g}());`, look: 'The word that hands a value back, then the field.' } },
          (r) => { const [c, f, v] = r.pick(THINGS), g = `get${big(f)}`; return { ask: `\`${f}\` is private, so ask for it the way the class allows. Fill in the blank.`, level: 'class', code: `class ${c} {\n  private int ${f} = 30;\n  public int ${g}() {\n    return ${f};\n  }\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = new ${c}();\n    System.out.println(${v}.«${g}()»);\n  }\n}`, run: 'Test.go();', look: 'It’s a method, so its name is followed by ( ).' } },
        ],
        order: [
          (r) => { const [c, f] = r.pick(THINGS), k = r.pick([50, 100, 200]); return { ask: `Put these in order: a class with a hidden field, and a method that raises it, never past ${k}, and then prints it. Fill in the blank.`, level: 'class', code: `class ${c} {\nprivate int ${f} = 0;\nvoid raise(int by) {\n${f} += by;\nif (${f} > ${k}) { «${f} = ${k}»; }\nSystem.out.println(${f});\n}\n}`, run: `${c} x = new ${c}();\nx.raise(30);\nx.raise(${k - 30});\nx.raise(1);\nx.raise(${k});`, look: 'It goes up first, is brought back if that was too far, and is printed last.' } },
        ],
        write: [
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Write the field: a private \`int\` named \`${f}\`, starting at 0.`, level: 'class', code: `class ${c} {\n  «private int ${f} = 0;»\n  void add(int n) {\n    ${f} += n;\n    System.out.println(${f});\n  }\n}`, run: `${c} x = new ${c}();\nx.add(4);\nx.add(5);`, form: { has: ['private'], say: 'This one asks for the field to be hidden, with private.' } } },
          (r) => { const [c, f] = r.pick(THINGS), g = `get${big(f)}`; return { ask: `Write the first line of a public getter named \`${g}\` that gives back an \`int\`. End it with the {.`, level: 'class', code: `class ${c} {\n  private int ${f} = 25;\n  «public int ${g}() {»\n    return ${f};\n  }\n}`, run: `System.out.println(new ${c}().${g}());`, form: { has: ['public'], say: 'This one asks for it to be public.' } } },
          (r) => { const [c, f] = r.pick(THINGS); return { ask: `Write the line inside \`spend\`, an if with its braces: take \`n\` away from \`${f}\`, but only when there’s enough.`, level: 'class', code: `class ${c} {\n  private int ${f} = 10;\n  void spend(int n) {\n    «if (${f} >= n) { ${f} -= n; }»\n    System.out.println(${f});\n  }\n}`, run: `${c} x = new ${c}();\nx.spend(4);\nx.spend(7);\nx.spend(6);` } },
        ],
        fix: [
          (r) => { const [c, f, v] = r.pick(THINGS), g = `get${big(f)}`; return { ask: `Java won’t compile this. \`${f}\` has to stay private. Fix the line that’s wrong.`, level: 'class', code: `class ${c} {\n  private int ${f} = 7;\n  public int ${g}() {\n    return ${f};\n  }\n}\nclass Test {\n  static void go() {\n    ${c} ${v} = new ${c}();\n    «System.out.println(${v}.${g}());¦System.out.println(${v}.${f});»\n  }\n}`, run: 'Test.go();', why: `Test is another class, so it can’t see ${f}. It can call ${g}.` } },
          (r) => { const [c, f] = r.pick(THINGS), g = `get${big(f)}`; return { ask: 'The getter should only give the value back, and asking twice gives two answers. Fix the line that’s wrong.', level: 'class', code: `class ${c} {\n  private int ${f} = 7;\n  public int ${g}() {\n    «return ${f};¦return ++${f};»\n  }\n}`, run: `${c} x = new ${c}();\nSystem.out.println(x.${g}());\nSystem.out.println(x.${g}());`, why: '++ changed the field every time someone looked.' } },
        ],
      },
    },
  ],
}
