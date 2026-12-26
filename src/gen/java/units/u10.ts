import { some, type Unit } from '../kit.ts'

const FAMILY = [['Machine', 'Crane', 'Press'], ['Vehicle', 'Truck', 'Bike'], ['Tool', 'Drill', 'Saw'], ['Sensor', 'Camera', 'Scale'], ['Toy', 'Robot', 'Kite']] as const
const CAN = [['Mover', 'move', 'Wheel'], ['Player', 'play', 'Drum'], ['Opener', 'open', 'Gate'], ['Counter', 'count', 'Meter']] as const

export const U10: Unit = {
  title: 'Building on other classes',
  skills: [
    {
      id: 'cs.java.extends', title: 'extends and super',
      idea: '`class Truck extends Vehicle` means a `Truck` is a `Vehicle`: it has everything `Vehicle` has, plus what it adds. The `Vehicle` part is built first: its constructor runs before the rest of `Truck`’s. If that one needs values, `Truck`’s constructor passes them up in its first line, with `super(...)`. A `Truck` can go anywhere a `Vehicle` is wanted, but not the other way around.',
      hint: 'extends takes everything from the class above. super(...) goes first in the constructor.',
      example: { level: 'class', code: 'class Pet {\n  String name;\n  Pet(String name) { this.name = name; }\n  void greet() { System.out.println("I’m " + name); }\n}\nclass Dog extends Pet {\n  Dog(String name) { super(name); }\n  void fetch() { System.out.println(name + " fetches"); }\n}', notes: ['', '', 'Needs a name.', '', '', 'A Dog is a Pet.', 'Hands the name up to Pet’s constructor.', 'name and greet come along without being written again.', ''], run: 'Dog d = new Dog("Patch");\nd.greet();\nd.fetch();' },
      make: {
        blank: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Every \`${b}\` is a \`${a}\`. Fill in the blank.`, level: 'class', code: `class ${a} {\n  int age = 3;\n}\nclass ${b} «extends ${a}» {\n  int older() {\n    return age + 1;\n  }\n}`, run: `System.out.println(new ${b}().older());`, look: 'The word that builds on another class, then that class’s name.' } },
          (r) => { const [a, b] = r.pick(FAMILY), k = r.int(10, 90); return { ask: `\`${a}\`’s constructor needs a weight, and every \`${b}\` weighs ${k}. Fill in the blank.`, level: 'class', code: `class ${a} {\n  int weight;\n  ${a}(int weight) {\n    this.weight = weight;\n  }\n}\nclass ${b} extends ${a} {\n  ${b}() {\n    «super(${k})»;\n  }\n}`, run: `System.out.println(new ${b}().weight == ${k});\nSystem.out.println(new ${b}().weight);`, look: `Pass ${k} up to the class above.` } },
        ],
        order: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `\`${a}\` has a constructor that takes a \`String\`. Put these in order to write \`${b}\`, and fill in the blank.`, level: 'class', beside: `class ${a} { String id; ${a}(String id) { this.id = id; } }`, code: `class ${b} extends ${a} {\nint size;\n${b}(String id, int size) {\n«super(id)»;\nthis.size = size;\n}\n}`, run: `${b} x = new ${b}("k9", 4);\nSystem.out.println(x.id + x.size);`, look: 'The call up to the class above has to be the first line inside the constructor.' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Write the first line of a class named \`${b}\` that builds on \`${a}\`. End it with the {.`, level: 'class', code: `class ${a} {\n  void start() {\n    System.out.println("started");\n  }\n}\n«class ${b} extends ${a} {»\n  void test() {\n    start();\n  }\n}`, run: `new ${b}().test();` } },
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Write the first line inside \`${b}\`’s constructor: hand \`name\` up to \`${a}\`.`, level: 'class', code: `class ${a} {\n  String name;\n  ${a}(String name) {\n    this.name = name;\n  }\n}\nclass ${b} extends ${a} {\n  ${b}(String name) {\n    «super(name);»\n  }\n}`, run: `System.out.println(new ${b}("one").name);\nSystem.out.println(new ${b}("two").name);` } },
        ],
        fix: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', code: `class ${a} {\n  int year;\n  ${a}(int year) {\n    this.year = year;\n  }\n}\nclass ${b} extends ${a} {\n  ${b}(int year) {\n    «super(year);¦this.year = year;»\n  }\n}`, run: `System.out.println(new ${b}(2020).year);`, why: `A ${b} can’t be built until its ${a} part is, and that needs a year.` } },
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', code: `class ${a} {\n  int parts = 6;\n}\nclass ${b} extends ${a} {\n}\nclass Test {\n  static void go() {\n    «${a} x = new ${b}();¦${b} x = new ${a}();»\n    System.out.println(x.parts);\n  }\n}`, run: 'Test.go();', why: `Every ${b} is a ${a}, but a plain ${a} isn’t a ${b}.` } },
        ],
        says: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: 'print adds to the line. What does this print when `go` runs?', level: 'class', code: `class ${a} {\n  ${a}() {\n    System.out.print("1 ");\n  }\n}\nclass ${b} extends ${a} {\n  ${b}() {\n    System.out.print("2 ");\n  }\n}\nclass Test {\n  static void go() {\n    new ${b}();\n    new ${a}();\n  }\n}`, run: 'Test.go();', why: 'The part from the class above is always built first, even when super( ) isn’t written.' } },
        ],
      },
    },
    {
      id: 'cs.java.override', title: 'Overriding a method',
      idea: 'A class can replace a method it got from above by writing one with the same name and the same parameters. Put `@Override` on the line before: then Java checks that there really is one to replace, and catches a misspelled name. `super.move()` still reaches the version above. Which one runs depends on the object, not on the variable’s type.',
      hint: '@Override, then the same name and parameters. The object decides which version runs.',
      example: { level: 'class', code: 'class Drive {\n  double power() { return 1.0; }\n}\nclass SlowDrive extends Drive {\n  @Override\n  double power() { return super.power() / 4; }\n}', notes: ['', '', '', '', 'Java checks that Drive has a power() to replace.', 'Starts from the version above, then changes it.', ''], run: 'Drive d = new SlowDrive();\nSystem.out.println(d.power());' },
      make: {
        blank: [
          (r) => { const [a, b] = r.pick(FAMILY), k = r.int(2, 9); return { ask: `Ask Java to check that this really replaces a method. Fill in the blank.`, level: 'class', code: `class ${a} {\n  int cost() { return 1; }\n}\nclass ${b} extends ${a} {\n  «@Override»\n  int cost() { return ${k}; }\n}`, run: `${a} x = new ${b}();\nSystem.out.println(x.cost());`, form: { has: ['@ Override'], say: 'This one asks for the note that makes Java check.' }, look: 'It starts with @ and has a capital.' } },
          (r) => { const [a, b] = r.pick(FAMILY), k = r.int(2, 9); return { ask: `\`${b}\` should cost ${k} more than \`${a}\` does. Fill in the blank with a call to the version above.`, level: 'class', code: `class ${a} {\n  int cost() { return 20; }\n}\nclass ${b} extends ${a} {\n  @Override\n  int cost() { return «super.cost()» + ${k}; }\n}`, run: `System.out.println(new ${b}().cost());`, look: 'The word for the class above, a dot, and the call.' } },
        ],
        order: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `\`${a}\` has \`void report()\`. Put these in order: \`${b}\` replaces it, runs the old one first, and then prints more. Fill in the blank.`, level: 'class', beside: `class ${a} { void report() { System.out.println("basic"); } }`, code: `class ${b} extends ${a} {\n@Override\nvoid report() {\n«super.report()»;\nSystem.out.println("extra");\n}\n}`, run: `new ${b}().report();`, look: '@Override goes on the line just before the method.' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick(FAMILY), m = r.pick(['sound', 'work', 'report']); return { ask: `Write the missing line: \`${b}\`’s own version of \`${m}\`. End it with the {.`, level: 'class', code: `class ${a} {\n  void ${m}() {\n    System.out.println("plain");\n  }\n}\nclass ${b} extends ${a} {\n  @Override\n  «void ${m}() {»\n    System.out.println("special");\n  }\n}`, run: `${a} x = new ${b}();\nx.${m}();` } },
          (r) => { const [a, b] = r.pick(FAMILY), m = r.pick(['setup', 'reset', 'check']); return { ask: `Write the first line inside: run \`${a}\`’s version of \`${m}\`.`, level: 'class', code: `class ${a} {\n  void ${m}() {\n    System.out.println("base ${m}");\n  }\n}\nclass ${b} extends ${a} {\n  @Override\n  void ${m}() {\n    «super.${m}();»\n    System.out.println("then more");\n  }\n}`, run: `new ${b}().${m}();` } },
        ],
        fix: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Java won’t compile this, because of what @Override checks. Fix the line that’s wrong.`, level: 'class', code: `class ${a} {\n  String describe() { return "a ${a.toLowerCase()}"; }\n}\nclass ${b} extends ${a} {\n  @Override\n  «String describe() { return "a ${b.toLowerCase()}"; }¦String descibe() { return "a ${b.toLowerCase()}"; }»\n}`, run: `${a} x = new ${b}();\nSystem.out.println(x.describe());`, why: 'Without @Override the misspelled one would have compiled, and the old version would have run.' } },
          (r) => { const [a, b] = r.pick(FAMILY), k = r.int(2, 9); return { ask: 'This never stops calling itself. Fix the line that’s wrong.', level: 'class', code: `class ${a} {\n  int size() { return 10; }\n}\nclass ${b} extends ${a} {\n  @Override\n  int size() {\n    «return super.size() + ${k};¦return size() + ${k};»\n  }\n}`, run: `System.out.println(new ${b}().size());`, why: 'Plain size() is this same method, so it called itself again and again.' } },
        ],
        says: [
          (r) => { const [a, b] = r.pick(FAMILY), [x, y] = some(r, 2, 1, 9); return { ask: 'What does this print when `go` runs?', level: 'class', code: `class ${a} {\n  int n() { return ${x}; }\n  int twice() { return n() * 2; }\n}\nclass ${b} extends ${a} {\n  @Override\n  int n() { return ${y}; }\n}\nclass Test {\n  static void go() {\n    ${a} t = new ${b}();\n    System.out.println(t.n() + " " + t.twice());\n  }\n}`, run: 'Test.go();', why: `The object is a ${b}, so its n() runs both times, even when twice() from above is what calls it.` } },
        ],
      },
    },
    {
      id: 'cs.java.abstract', title: 'abstract',
      idea: 'An abstract class is only there to be built on: `new` can’t make one. It can leave a method unfinished, `abstract double area();` with a semicolon and no body. Every class that extends it then has to write that method, or Java won’t compile. The shared code goes in the abstract class, and the parts that differ are left open.',
      hint: 'An abstract method ends in a semicolon with no body, and its class is abstract too.',
      example: { level: 'class', code: 'abstract class Step {\n  abstract int seconds();\n  boolean isLong() { return seconds() > 5; }\n}\nclass Park extends Step {\n  @Override\n  int seconds() { return 8; }\n}', notes: ['Can’t be made with new.', 'Every kind of Step has to answer this.', 'Shared, and already uses the open one.', '', 'A Step that can be made,', 'Java checks that this one is asked for above.', 'Fills in what was open.', ''], run: 'Step s = new Park();\nSystem.out.println(s.seconds() + " " + s.isLong());' },
      make: {
        blank: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Every \`${a}\` has a price, and each kind sets its own. Fill in the blank with one word.`, level: 'class', code: `abstract class ${a} {\n  «abstract» int price();\n}\nclass ${b} extends ${a} {\n  @Override\n  int price() { return ${r.int(10, 90)}; }\n}`, run: `${a} x = new ${b}();\nSystem.out.println(x.price());`, look: 'The same word that’s in front of class.' } },
          (r) => { const [a, b] = r.pick(FAMILY), k = r.int(2, 9); return { ask: `\`${b}\` has to fill in what \`${a}\` leaves open. Fill in the blank.`, level: 'class', code: `abstract class ${a} {\n  abstract int screws();\n}\nclass ${b} extends ${a} {\n  @Override\n  «int screws()» {\n    return ${k};\n  }\n}`, run: `System.out.println(new ${b}().screws());`, look: 'The same type, name and ( ), without the word that leaves it open.' } },
        ],
        order: [
          (r) => { const [a] = r.pick(FAMILY); return { ask: `Put these in order: an abstract class with an open method, and a finished one that prints what the open one gives. Fill in the blank.`, level: 'class', code: `abstract class ${a} {\nabstract int code()«;»\nvoid show() {\nint c = code();\nSystem.out.println("code " + c);\n}\n}`, run: 'new Mine().show();', beside: `class Mine extends ${a} { @Override int code() { return 42; } }`, look: 'What does a method with no body end with?' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick(FAMILY), m = r.pick(['length', 'power', 'reach']); return { ask: `Write the open method: abstract, named \`${m}\`, giving back a \`double\`, with no body.`, level: 'class', code: `abstract class ${a} {\n  «abstract double ${m}();»\n  double twice() { return ${m}() * 2; }\n}\nclass ${b} extends ${a} {\n  @Override\n  double ${m}() { return 1.5; }\n}`, run: `System.out.println(new ${b}().twice());`, form: { has: ['abstract'], say: 'This one asks for the method to be left open.' } } },
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Write the first line of an abstract class named \`${a}\`. End it with the {.`, level: 'class', code: `«abstract class ${a} {»\n  abstract String kind();\n}\nclass ${b} extends ${a} {\n  @Override\n  String kind() { return "${b.toLowerCase()}"; }\n}`, run: `${a} x = new ${b}();\nSystem.out.println(x.kind());` } },
        ],
        fix: [
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', code: `abstract class ${a} {\n  abstract int age();\n}\nclass ${b} extends ${a} {\n  @Override\n  int age() { return 4; }\n}\nclass Test {\n  static void go() {\n    «${a} x = new ${b}();¦${a} x = new ${a}();»\n    System.out.println(x.age());\n  }\n}`, run: 'Test.go();', why: `${a} is unfinished: what would age() do? A variable can be a ${a}, but the object has to be a finished kind.` } },
          (r) => { const [a, b] = r.pick(FAMILY); return { ask: `Java won’t compile this: \`${b}\` leaves something open. \`${a}\` is right as it is. Fix the line that’s wrong.`, level: 'class', code: `abstract class ${a} {\n  abstract int parts(int spare);\n}\nclass ${b} extends ${a} {\n  @Override\n  «int parts(int spare) {¦int parts() {»\n    int own = 5;\n    return own;\n  }\n}`, run: `System.out.println(new ${b}().parts(2));`, why: 'With other parameters it’s a different method, so the open one was still open.' } },
        ],
      },
    },
    {
      id: 'cs.java.interface', title: 'interface',
      idea: 'An interface is a list of promises: method names with no bodies. A class that implements it has to write every one, and write them public. Then the object can be used through the interface, by code that doesn’t care which class it is. A class extends only one class, but it can implement several interfaces. In robot code `DcMotor` and `Servo` are interfaces.',
      hint: 'implements, then every promised method, each one public.',
      example: { level: 'class', code: 'interface Resettable {\n  void reset();\n}\nclass Odometer implements Resettable {\n  int miles = 120;\n  @Override\n  public void reset() { miles = 0; }\n}', notes: ['A list of promises.', 'What has to be there, with no body.', '', 'Takes on the promise.', '', 'Java checks that it’s a promised one.', 'Keeps it. public can’t be left out.', ''], run: 'Odometer o = new Odometer();\nResettable r = o;\nr.reset();\nSystem.out.println(o.miles);' },
      make: {
        blank: [
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: `\`${c}\` promises everything \`${i}\` asks for. Fill in the blank.`, level: 'class', code: `interface ${i} {\n  void ${m}();\n}\nclass ${c} «implements ${i}» {\n  @Override\n  public void ${m}() {\n    System.out.println("${m}");\n  }\n}`, run: `${i} x = new ${c}();\nx.${m}();`, look: 'Not extends: that’s for classes. This word means "keeps the promises of".' } },
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: 'Fill in the blank with one word, without which Java won’t compile this.', level: 'class', code: `interface ${i} {\n  void ${m}();\n}\nclass ${c} implements ${i} {\n  @Override\n  «public» void ${m}() {\n    System.out.println("${m}");\n  }\n}`, run: `${i} x = new ${c}();\nx.${m}();`, look: 'Everything an interface promises can be called from anywhere.' } },
        ],
        order: [
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: `Put these in order: \`${c}\` keeps \`${i}\`’s promise and counts how often. Fill in the blank.`, level: 'class', beside: `interface ${i} { void ${m}(); }`, code: `class ${c} implements ${i} {\nint n = 0;\n«public» void ${m}() {\nn++;\nSystem.out.println("${m} " + n);\n}\n}`, run: `${i} x = new ${c}();\nx.${m}();\nx.${m}();`, look: 'n lasts between calls, so it’s a field: outside the method.' } },
        ],
        write: [
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: `Write the first line of a class named \`${c}\` that implements \`${i}\`. End it with the {.`, level: 'class', code: `interface ${i} {\n  void ${m}();\n}\n«class ${c} implements ${i} {»\n  @Override\n  public void ${m}() {\n    System.out.println("done");\n  }\n}`, run: `${i} x = new ${c}();\nx.${m}();` } },
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: `Write the promise inside the interface: a method named \`${m}\` that takes an \`int\` named \`times\` and gives nothing back.`, level: 'class', code: `interface ${i} {\n  «void ${m}(int times);»\n}\nclass ${c} implements ${i} {\n  @Override\n  public void ${m}(int times) {\n    System.out.println("${m} x" + times);\n  }\n}`, run: `${i} x = new ${c}();\nx.${m}(3);` } },
        ],
        fix: [
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', code: `interface ${i} {\n  int ${m}();\n}\nclass ${c} implements ${i} {\n  @Override\n  «public int ${m}() {¦int ${m}() {»\n    return 6;\n  }\n}`, run: `${i} x = new ${c}();\nSystem.out.println(x.${m}());`, why: 'An interface’s methods are public, and a class can’t keep the promise with less.' } },
          (r) => { const [i, m, c] = r.pick(CAN); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', level: 'class', code: `interface ${i} {\n  void ${m}();\n}\n«class ${c} implements ${i} {¦class ${c} extends ${i} {»\n  @Override\n  public void ${m}() {\n    System.out.println("ok");\n  }\n}`, run: `new ${c}().${m}();`, why: 'A class extends a class and implements an interface.' } },
        ],
        says: [
          (r) => { const [i, m, c] = r.pick(CAN), [x, y] = some(r, 2, 1, 9); return { ask: 'What does this print when `go` runs?', level: 'class', code: `interface ${i} {\n  int ${m}();\n}\nclass ${c} implements ${i} {\n  @Override\n  public int ${m}() { return ${x}; }\n}\nclass Other implements ${i} {\n  @Override\n  public int ${m}() { return ${y}; }\n}\nclass Test {\n  static void go() {\n    ${i}[] all = {new Other(), new ${c}(), new Other()};\n    int s = 0;\n    for (${i} t : all) { s = s * 10 + t.${m}(); }\n    System.out.println(s);\n  }\n}`, run: 'Test.go();', why: 'The loop knows only the interface. Each object answers with its own version.' } },
        ],
      },
    },
  ],
}
