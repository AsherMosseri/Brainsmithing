import type { Rng } from '../../../engine/rng.ts'
import { listed, out, some, type Unit } from '../kit.ts'

const arr = (xs: readonly number[]) => `new int[] {${xs.join(', ')}}`
/** Arrays of different lengths, each with a biggest, a smallest and a sum of its own. */
function arrs(r: Rng, n: number, lo = 1, hi = 20): string[] {
  const got: number[][] = [], differ = (f: (xs: number[]) => number, xs: number[]) => got.every((g) => f(g) !== f(xs)), sum = (xs: number[]) => xs.reduce((a, b) => a + b)
  while (got.length < n) { const xs = some(r, 3 + ((got.length * 2) % 3), lo, hi); if (differ((x) => Math.max(...x), xs) && differ((x) => Math.min(...x), xs) && differ(sum, xs)) got.push(xs) }
  return got.map(arr)
}
/** Arrays with one, none and two over k. */
const around = (k: number) => [arr([k + 1, k, k - 1]), arr([k - 2, k - 1]), arr([k + 2, k - 2, k + 5, k - 1])]
const NAMES = ['scores', 'times', 'speeds', 'weights', 'laps', 'levels'] as const
const LISTS = [['parts', ['gear', 'axle', 'belt', 'motor']], ['teams', ['Red', 'Blue', 'Gold', 'Green']], ['jobs', ['drive', 'scout', 'build', 'code']]] as const

export const U07: Unit = {
  title: 'Arrays and lists',
  skills: [
    {
      id: 'cs.java.array', title: 'An array',
      idea: 'An array holds many values of one type under one name. `int[] a = {4, 7, 1};` makes one, and `new int[5]` makes five zeros. Positions start at 0: `a[0]` is the first, and `a[a.length - 1]` the last. `length` has no ( ) here. An array never grows, and a position outside it stops the program. After `int[] b = a;` there’s still one array, now with two names.',
      hint: 'Positions run from 0 to length - 1, in square brackets.',
      example: { code: 'int[] laps = {12, 15, 11};\nint first = laps[0];\nlaps[2] = 10;\nint last = laps[laps.length - 1];', notes: ['Three values, at positions 0, 1 and 2.', 'Reads the first: 12.', 'Writes over the third.', 'length is 3, so this is position 2: 10.'], run: out('first', 'last') },
      make: {
        blank: [
          (r) => { const n = r.pick(NAMES); return { ask: `Fill in the blank so \`last\` is the last value, however many there are.`, given: `int[] ${n}`, cases: arrs(r, 3), code: `int last = ${n}[«${n}.length - 1»];`, run: out('last'), look: 'Positions start at 0, so the last one is one less than how many there are.' } },
          (r) => { const n = r.pick(NAMES), k = r.int(4, 9); return { ask: `Make an array with room for ${k} ints, all 0 to begin with. Fill in the blank.`, code: `int[] ${n} = «new int[${k}]»;\n${n}[1] = 7;`, run: `System.out.println(${n}.length + " " + ${n}[0] + " " + ${n}[1]);`, look: 'The word that makes something, the type, and the size in square brackets.' } },
        ],
        order: [
          (r) => { const n = r.pick(NAMES), [a, b, c] = some(r, 3, 1, 30); return { ask: `Put these in an order that trades the first and last values, then prints both. Fill in the blank.`, code: `int[] ${n} = {${a}, ${b}, ${c}};\nint keep = ${n}[0];\n${n}[0] = ${n}[2];\n${n}[2] = «keep»;\nSystem.out.println(${n}[0] + " " + ${n}[2]);`, look: 'One value has to be kept somewhere safe before it’s written over.' } },
        ],
        write: [
          (r) => { const n = r.pick(NAMES), xs = some(r, 3, 1, 40); return { ask: `Write one line that makes an \`int\` array named \`${n}\`, holding ${listed(xs)}, in that order.`, code: `«int[] ${n} = {${xs.join(', ')}};»`, run: `System.out.println(Arrays.toString(${n}));`, types: { [n]: 'int[]' } } },
          (r) => { const n = r.pick(NAMES), i = r.int(1, 2), v = r.int(30, 60); return { ask: `Write one line that puts ${v} in the ${i === 1 ? 'second' : 'third'} place of \`${n}\`.`, given: `int[] ${n}`, cases: arrs(r, 2), code: `«${n}[${i}] = ${v};»`, run: `System.out.println(Arrays.toString(${n}));` } },
          (r) => { const n = r.pick(NAMES); return { ask: `Write one line that makes an \`int\` named \`sum\`, holding the first two values of \`${n}\` added together.`, given: `int[] ${n}`, cases: arrs(r, 2), code: `«int sum = ${n}[0] + ${n}[1];»`, run: out('sum'), types: { sum: 'int' } } },
        ],
        fix: [
          (r) => { const n = r.pick(NAMES), xs = some(r, 4, 1, 30); return { ask: 'This should print the last value, and it stops with an error. Fix the line that’s wrong.', code: `int[] ${n} = {${xs.join(', ')}};\n«int last = ${n}[${n}.length - 1];¦int last = ${n}[${n}.length];»\nSystem.out.println(last);`, why: `There are 4 values, at positions 0 to 3. Nothing is at 4.` } },
          (r) => { const n = r.pick(NAMES), k = r.int(3, 8); return { ask: `Java won’t compile this. It should make ${k} zeros and print how many there are. Fix the line that’s wrong.`, code: `int[] ${n} = new int[${k}];\n«int size = ${n}.length;¦int size = ${n}.length();»\nSystem.out.println(size);`, why: 'An array’s length is written without ( ). A String’s has them.' } },
        ],
        says: [
          (r) => { const [a, b, c] = some(r, 3, 1, 9); return { ask: 'What does this print?', code: `int[] x = {${a}, ${b}, ${c}};\nint[] y = x;\ny[0] = 50;\nSystem.out.println(x[0] + " " + x.length);`, why: 'y is a second name for the same array, not a copy.' } },
          (r) => { const k = r.int(3, 7), v = r.int(2, 9); return { ask: 'What does this print?', code: `int[] x = new int[${k}];\nx[1] = ${v};\nSystem.out.println(x[0] + x[1] + x.length);`, why: 'New ints start at 0, and with numbers on both sides + adds.' } },
        ],
      },
    },
    {
      id: 'cs.java.array-loop', title: 'Going through an array',
      idea: 'To visit every position: `for (int i = 0; i < a.length; i++)`, and use `a[i]` inside. To add everything up, start a total at 0 before the loop. To find the biggest, start with `a[0]`, not 0, or an array of negative numbers comes out wrong. Changing `a[i]` changes the array itself.',
      hint: 'i from 0 while i < a.length, with a[i] inside. Totals start before the loop.',
      example: { given: 'int[] a', cases: ['new int[] {-5, -2, -9}'], code: 'int big = a[0];\nint sum = 0;\nfor (int i = 0; i < a.length; i++) {\n  sum += a[i];\n  if (a[i] > big) { big = a[i]; }\n}', notes: ['Starts with a value that’s really there.', 'Nothing added yet.', 'Every position, once.', 'Adds the value at i: -16 in all.', 'Keeps the bigger one: -2.', ''], run: out('big', 'sum') },
      make: {
        blank: [
          (r) => { const n = r.pick(NAMES); return { ask: `Add up everything in \`${n}\`. Fill in the blank.`, given: `int[] ${n}`, cases: arrs(r, 3), code: `int sum = 0;\nfor (int i = 0; i < ${n}.length; i++) {\n  sum += «${n}[i]»;\n}`, run: out('sum'), look: 'i is a position. What’s wanted is the value there.' } },
          (r) => { const n = r.pick(NAMES); return { ask: `Find the smallest value in \`${n}\`. Fill in the blank with where to start.`, given: `int[] ${n}`, cases: [...arrs(r, 2, 5, 60), arr([4, 9, 6]), arr([2400, 1900])], code: `int low = «${n}[0]»;\nfor (int i = 1; i < ${n}.length; i++) {\n  if (${n}[i] < low) { low = ${n}[i]; }\n}`, run: out('low'), look: 'Starting at 0 fails, since nothing in the array is under 0. Start from a value that’s in it.' } },
        ],
        order: [
          (r) => { const n = r.pick(NAMES), k = r.int(5, 12); return { ask: `Put these in order to count how many values in \`${n}\` are over ${k}, and print the count. Fill in the blank.`, given: `int[] ${n}`, cases: around(k), code: `int count = 0;\nfor (int i = 0; i < «${n}.length»; i++) {\nif (${n}[i] > ${k}) { count++; }\n}\nSystem.out.println(count);`, look: 'The count is made before the loop and printed after its }.' } },
        ],
        write: [
          (r) => { const n = r.pick(NAMES); return { ask: `Write the first line of a for loop that visits every position in \`${n}\` with a counter named \`i\`. End it with the {.`, given: `int[] ${n}`, cases: arrs(r, 3), code: `«for (int i = 0; i < ${n}.length; i++) {»\n  System.out.print(${n}[i] + " ");\n}\nSystem.out.println();` } },
          (r) => { const n = r.pick(NAMES), k = r.int(2, 5); return { ask: `Write the line inside the loop: multiply the value at \`i\` by ${k}, in the array itself.`, given: `int[] ${n}`, cases: arrs(r, 2), code: `for (int i = 0; i < ${n}.length; i++) {\n  «${n}[i] = ${n}[i] * ${k};»\n}`, run: `System.out.println(Arrays.toString(${n}));` } },
          (r) => { const n = r.pick(NAMES); return { ask: `Write the line inside the loop, an if with its braces: when the value at \`i\` is bigger than \`best\`, \`best\` becomes that value.`, given: `int[] ${n}`, cases: [...arrs(r, 3), arr([9, 14, 3])], code: `int best = ${n}[0];\nfor (int i = 1; i < ${n}.length; i++) {\n  «if (${n}[i] > best) { best = ${n}[i]; }»\n}`, run: out('best') } },
        ],
        fix: [
          (r) => { const n = r.pick(NAMES); return { ask: 'This should add up the values, and it adds up something else. Fix the line that’s wrong.', given: `int[] ${n}`, cases: arrs(r, 2, 5, 30), code: `int sum = 0;\nfor (int i = 0; i < ${n}.length; i++) {\n  «sum += ${n}[i];¦sum += i;»\n}\nSystem.out.println(sum);`, why: 'i is only the position: 0, 1, 2 and so on.' } },
          (r) => { const n = r.pick(NAMES); return { ask: 'This leaves out the first value. Fix the line that’s wrong.', given: `int[] ${n}`, cases: arrs(r, 2, 5, 30), code: `int sum = 0;\n«for (int i = 0; i < ${n}.length; i++) {¦for (int i = 1; i < ${n}.length; i++) {»\n  sum += ${n}[i];\n}\nSystem.out.println(sum);`, why: 'The first value is at position 0.' } },
        ],
        says: [
          (r) => { const xs = some(r, 4, 1, 9); return { ask: 'What does this print, on its one line?', code: `int[] a = {${xs.join(', ')}};\nfor (int i = 1; i < a.length; i++) {\n  a[i] = a[i] + a[i - 1];\n}\nSystem.out.println(a[1] + " " + a[3]);`, why: 'Each round uses the value the round before just changed, so the sums pile up.' } },
        ],
      },
    },
    {
      id: 'cs.java.list', title: 'ArrayList',
      idea: 'An `ArrayList` is like an array that can grow. `ArrayList<String> names = new ArrayList<>();` makes an empty one. `add(x)` puts x at the end, `get(i)` reads, `set(i, x)` replaces, `remove(i)` takes one out and closes the gap, and `size()` says how many. Between < and > goes a class, so for ints it’s `Integer`, and for doubles `Double`.',
      hint: 'add, get, set, remove and size, all with ( ). Integer, not int, between < and >.',
      example: { code: 'ArrayList<Integer> xs = new ArrayList<>();\nxs.add(8);\nxs.add(3);\nxs.remove(0);\nint left = xs.get(0);\nint size = xs.size();', notes: ['An empty list for whole numbers. A whole file also needs import java.util.ArrayList; at its top.', '8 is at position 0.', '3 is at position 1.', 'Takes out the one at 0, so 3 moves to 0.', 'Reads it: 3.', 'One is left.'], run: out('left', 'size') },
      make: {
        blank: [
          (r) => { const [n, w] = r.pick(LISTS); return { ask: `Put ${w[2]} at the end of the list. Fill in the blank.`, code: `ArrayList<String> ${n} = new ArrayList<>();\n${n}.add("${w[0]}");\n${n}.«add("${w[2]}")»;`, run: `System.out.println(${n});`, look: 'It’s the same method as on the line above.' } },
          (r) => { const n = r.pick(['scores', 'times', 'counts']); return { ask: `The list holds whole numbers. Fill in the blank.`, code: `ArrayList<«Integer»> ${n} = new ArrayList<>();\n${n}.add(${r.int(3, 30)});\nint x = ${n}.get(0) + 1;`, run: out('x'), look: 'int won’t do here. It’s the class with the longer name and a capital.' } },
        ],
        order: [
          (r) => { const [n, w] = r.pick(LISTS); return { ask: `Put these in an order that ends up printing [${w[1]}], and fill in the blank.`, code: `ArrayList<String> ${n} = new ArrayList<>();\n${n}.add("${w[0]}");\n${n}.add("${w[1]}");\n${n}.«remove(0)»;\nSystem.out.println(${n});`, look: 'Two go in and the first one comes out, by its position.' } },
        ],
        write: [
          (r) => { const n = r.pick(['names', 'words', 'notes']); return { ask: `Write one line that makes an empty \`ArrayList\` of Strings named \`${n}\`.`, code: `«ArrayList<String> ${n} = new ArrayList<>();»\n${n}.add("a");\nSystem.out.println(${n}.size());` } },
          (r) => { const [n, w] = r.pick(LISTS); return { ask: `Write one line that makes a \`String\` named \`last\`, holding the last item of \`${n}\`, however many there are.`, given: `ArrayList<String> ${n}`, cases: [[w[0], w[1]], [w[2]], [w[1], w[3], w[0]]].map((x) => `new ArrayList<String>(Arrays.asList(${x.map((y) => `"${y}"`).join(', ')}))`), says: [`${n} = [${w[0]}, ${w[1]}]`, `${n} = [${w[2]}]`, `${n} = [${w[1]}, ${w[3]}, ${w[0]}]`], code: `«String last = ${n}.get(${n}.size() - 1);»`, run: out('last') } },
          (r) => { const [n, w] = r.pick(LISTS); return { ask: `Write one line that replaces the first item of \`${n}\` with ${w[3]}.`, code: `ArrayList<String> ${n} = new ArrayList<>();\n${n}.add("${w[0]}");\n${n}.add("${w[1]}");\n«${n}.set(0, "${w[3]}");»\nSystem.out.println(${n});` } },
        ],
        fix: [
          (r) => { const n = r.pick(['scores', 'times', 'counts']), a = r.int(3, 40); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', code: `«ArrayList<Integer> ${n} = new ArrayList<>();¦ArrayList<int> ${n} = new ArrayList<>();»\n${n}.add(${a});\nSystem.out.println(${n}.get(0) + 1);`, why: 'A list can hold only objects, and Integer is the object version of int.' } },
          (r) => { const [n, w] = r.pick(LISTS); return { ask: 'Java won’t compile this. It should print the first item. Fix the line that’s wrong.', code: `ArrayList<String> ${n} = new ArrayList<>();\n${n}.add("${w[0]}");\n«System.out.println(${n}.get(0));¦System.out.println(${n}[0]);»`, why: 'Square brackets are for arrays. A list is read with get.' } },
        ],
        says: [
          (r) => { const xs = some(r, 4, 1, 9); return { ask: 'What does this print?', code: `ArrayList<Integer> a = new ArrayList<>();\na.add(${xs[0]});\na.add(${xs[1]});\na.add(${xs[2]});\na.remove(1);\na.add(${xs[3]});\nSystem.out.println(a.get(1) + " " + a.size());`, why: 'After the remove, everything behind it moves up one place.' } },
          (r) => { const [a, b] = some(r, 2, 3, 9); return { ask: 'What does this print?', code: `ArrayList<Integer> a = new ArrayList<>();\na.add(${a});\na.add(0, ${b});\nSystem.out.println(a);`, why: 'With a position first, add puts it in there and moves the rest along.' } },
        ],
      },
    },
    {
      id: 'cs.java.for-each', title: 'for each',
      idea: '`for (int x : xs) { ... }` goes through an array or a list from front to back, and `x` is each value in turn. Read the colon as "in". There’s no counter, so it can’t run past the end. Use it when only the values matter. When you need the position, or want to change the array’s values, use the other for: `x` is a copy.',
      hint: 'for (type name : all) and the name is the value itself, not its position.',
      example: { given: 'double[] times', cases: ['new double[] {2.5, 3.0, 2.0}'], code: 'double sum = 0;\nfor (double t : times) {\n  sum += t;\n}\ndouble mean = sum / times.length;', notes: ['Nothing yet.', 't is 2.5, then 3.0, then 2.0.', 'Adds the value itself. No [ ] needed.', '', '7.5 shared among 3.'], run: out('mean') },
      make: {
        blank: [
          (r) => { const n = r.pick(NAMES), x = n.slice(0, -1); return { ask: `Go through every value in \`${n}\`. Fill in the blank.`, given: `int[] ${n}`, cases: arrs(r, 2), code: `for («int ${x} : ${n}») {\n  System.out.println(${x});\n}`, look: 'A type and a name for one value, a colon, then where they all are.' } },
          (r) => { const n = r.pick(NAMES), k = r.int(5, 12); return { ask: `Count the values under ${k}. Fill in the blank with the question.`, given: `int[] ${n}`, cases: around(k), code: `int low = 0;\nfor (int x : ${n}) {\n  if («x < ${k}») { low++; }\n}`, run: out('low'), look: 'x is already the value, so it needs no square brackets.' } },
        ],
        order: [
          (r) => { const [n] = r.pick(LISTS); return { ask: `Put these in order: join every item of \`${n}\` into one text, then print it once. Fill in the blank.`, given: `String[] ${n}`, cases: ['new String[] {"a", "b"}', 'new String[] {"up"}'], code: `String all = "";\nfor (String s «:» ${n}) {\nall += s + ".";\n}\nSystem.out.println(all);`, look: 'The text that grows is made before the loop.' } },
        ],
        write: [
          (r) => { const n = r.pick(['names', 'teams', 'words']); return { ask: `Write the first line of a loop that goes through the \`String\` array \`${n}\`, calling each one \`s\`. End it with the {.`, given: `String[] ${n}`, cases: ['new String[] {"a", "bb"}', 'new String[] {"c"}'], code: `«for (String s : ${n}) {»\n  System.out.println(s.length() + s);\n}` } },
          () => ({ ask: 'Write the first line of a loop that goes through the list `xs`, calling each value `x`. The list holds Integers. End it with the {.', given: 'ArrayList<Integer> xs', cases: ['new ArrayList<Integer>(Arrays.asList(4, 5))', 'new ArrayList<Integer>(Arrays.asList(8, 1, 3))'], says: ['xs = [4, 5]', 'xs = [8, 1, 3]'], code: 'int sum = 0;\n«for (int x : xs) {»\n  sum += x;\n}', run: out('sum') }),
          (r) => { const n = r.pick(NAMES); return { ask: `Write the line inside the loop: add \`x\` to \`sum\`.`, given: `int[] ${n}`, cases: arrs(r, 2), code: `int sum = 0;\nfor (int x : ${n}) {\n  «sum += x;»\n}`, run: out('sum') } },
        ],
        fix: [
          (r) => { const n = r.pick(NAMES); return { ask: 'This stops with an error. It should add up every value. Fix the line that’s wrong.', given: `int[] ${n}`, cases: arrs(r, 2, 6, 40), code: `int sum = 0;\nfor (int x : ${n}) {\n  «sum += x;¦sum += ${n}[x];»\n}\nSystem.out.println(sum);`, why: 'x is a value already. Used as a position, it’s past the end.' } },
          () => ({ ask: 'Java won’t compile this. Fix the line that’s wrong.', given: 'double[] volts', cases: ['new double[] {12.5, 13.1}', 'new double[] {11.9}'], code: '«for (double v : volts) {¦for (int v : volts) {»\n  System.out.println(v);\n}', why: 'The values are doubles, and an int can’t hold them.' }),
        ],
        says: [
          (r) => { const xs = some(r, 3, 1, 9); return { ask: 'What does this print?', code: `int[] a = {${xs.join(', ')}};\nfor (int x : a) {\n  x = x * 10;\n}\nSystem.out.println(a[0] + " " + a[2]);`, why: 'x is a copy of each value. Changing it leaves the array alone.' } },
          (r) => { const xs = some(r, 4, 1, 9); return { ask: 'What does this print?', code: `int[] a = {${xs.join(', ')}};\nint c = 0;\nfor (int x : a) {\n  if (x > 4) { c += x; }\n}\nSystem.out.println(c);`, why: 'It adds the values over 4, not how many there are.' } },
        ],
      },
    },
  ],
}
