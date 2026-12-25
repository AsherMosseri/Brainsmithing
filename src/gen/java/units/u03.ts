import type { Rng } from '../../../engine/rng.ts'
import { out, some, type Unit } from '../kit.ts'

const BY_LENGTH = [['motor', 'chain', 'wheel'], ['pulley', 'sensor', 'washer'], ['gearbox', 'bracket', 'chassis'], ['sprocket', 'throttle', 'flywheel']] as const
const WORDS = BY_LENGTH.flat()
/** Words of different lengths, in no order. */
const words = (r: Rng): string[] => r.shuffle(BY_LENGTH).map((x) => r.pick(x))
const NAMES = ['Ada', 'Milo', 'Priya', 'Theo', 'Rosa', 'Kenji', 'Zoe', 'Omar'] as const
const THINGS = [['Score', 'score'], ['Laps', 'laps'], ['Volts', 'volts'], ['Balls', 'balls'], ['Turn', 'turn'], ['Level', 'level']] as const
const q = (s: string) => `"${s}"`

export const U03: Unit = {
  title: 'Strings',
  skills: [
    {
      id: 'cs.java.join', title: 'Joining text',
      idea: 'With text on either side, + joins instead of adding, and a number next to text turns into text. Java adds no spaces, so put them inside the quotes: "Score: " + score. It works left to right, so 2 + 3 + " wins" adds first and gives 5 wins, while "wins: " + 2 + 3 gives wins: 23. Parentheses make the sum happen first.',
      hint: '+ beside text joins. Spaces go inside the quotes, and sums in parentheses.',
      example: { given: 'int red, int blue', cases: ['4, 3'], code: 'String line = "Red " + red;\nSystem.out.println(line + ", blue " + blue);\nSystem.out.println("Both: " + (red + blue));', notes: ['Joins the text and the number, with the space from inside the quotes.', 'Joins four pieces and prints: Red 4, blue 3.', 'Parentheses add first: Both: 7.'] },
      make: {
        blank: [
          (r) => { const [w, n] = r.pick(THINGS), k = r.int(3, 30); return { ask: `This should print a line like ${w}: ${k}. Fill in the blank with the text in quotes.`, given: `int ${n}`, cases: [`${k}`, '7'], code: `System.out.println(«"${w}: "» + ${n});`, look: 'The colon and the space after it are part of the text.' } },
          (r) => { const [w] = r.pick(THINGS); return { ask: `Fill in the blank so the line ends with a and b added together, not side by side.`, given: 'int a, int b', cases: ['2, 3', '10, 5'], code: `System.out.println("${w}: " + «(a + b)»);`, look: 'The sum has to happen before the joining.' } },
        ],
        order: [
          (r) => { const n = r.pick(NAMES), k = r.int(2, 9); return { ask: `Put these in an order that prints ${n} has ${k} parts, and fill in the blank.`, code: `String name = "${n}";\nint parts = ${k};\nString line = name + «" has "» + parts + " parts";\nSystem.out.println(line);`, look: 'The word in the blank needs a space on each side of it.' } },
        ],
        write: [
          (r) => { const [w, n] = r.pick(THINGS), k = r.int(3, 30); return { ask: `Write one line that prints ${w}, a colon, a space, and what ${n} holds. With ${k} it’s: ${w}: ${k}`, given: `int ${n}`, cases: [`${k}`, '0'], code: `«System.out.println("${w}: " + ${n});»` } },
          () => ({ ask: 'Write one line that makes a String named full, holding first, then a space, then last.', given: 'String first, String last', cases: ['"Ada", "Reyes"', '"Bo", "Lin"'], code: '«String full = first + " " + last;»', run: out('full'), types: { full: 'String' } }),
          (r) => { const u = r.pick(['cm', 'kg', 'volts', 'seconds', 'inches']), n = r.pick(['size', 'reading', 'amount']); return { ask: `Write one line that makes a String named label, holding ${n}, then a space, then ${u}. With 2.5 it’s: 2.5 ${u}`, given: `double ${n}`, cases: ['2.5', '10.0'], code: `«String label = ${n} + " ${u}";»`, run: out('label'), types: { label: 'String' } } },
        ],
        fix: [
          (r) => { const [w] = r.pick(THINGS); return { ask: 'This should print the two numbers added together after the word. Fix the line that’s wrong.', given: 'int a, int b', cases: ['2, 3', '4, 4'], code: `String word = "${w}: ";\n«System.out.println(word + (a + b));¦System.out.println(word + a + b);»`, why: 'Once there’s text on the left, each + joins. The numbers went in one at a time.' } },
          (r) => { const [w, n] = r.pick(THINGS); return { ask: `This should print the number held in ${n}, after ${w} and a space. Fix the line that’s wrong.`, given: `int ${n}`, cases: ['8', '12'], code: `«System.out.println("${w} " + ${n});¦System.out.println("${w} + ${n}");»`, why: 'Inside quotes nothing is worked out: it’s all just letters.' } },
        ],
        says: [
          (r) => { const [a, b] = some(r, 2, 2, 9), w = r.pick(['sum', 'total', 'points']); return { ask: 'What does this print?', code: `System.out.println("${w} " + ${a} + ${b});`, why: 'Text comes first, so both numbers are joined on, one after the other.' } },
          (r) => { const [a, b] = some(r, 2, 2, 9), w = r.pick(['wins', 'goals', 'parts']); return { ask: 'What does this print?', code: `System.out.println(${a} + ${b} + " ${w} " + ${b} + ${a});`, why: 'The first + has numbers on both sides, so it adds. After the text, each + joins.' } },
        ],
      },
    },
    {
      id: 'cs.java.letters', title: 'Letters by position',
      idea: 'The characters in a String are numbered from 0, so the first is word.charAt(0). word.length(), with its ( ), says how many there are. The last one is therefore at word.length() - 1, and asking for position length() stops the program. substring(2, 5) gives the piece from position 2 up to, but not including, position 5.',
      hint: 'Positions start at 0, so the last one is length() - 1. substring stops just before its second number.',
      example: { code: 'String word = "motor";\nint size = word.length();\nchar first = word.charAt(0);\nchar last = word.charAt(size - 1);\nString part = word.substring(1, 3);', notes: ['Five letters, at positions 0 to 4.', 'How many there are: 5.', 'The one at position 0: m.', 'The one at position 4: r.', 'Positions 1 and 2, stopping before 3: ot.'], run: out('size', 'first', 'last', 'part') },
      make: {
        blank: [
          (r) => { const ws = words(r); return { ask: 'Fill in the blank so last is the final letter of word, however long it is.', given: 'String word', cases: ws.slice(0, 3).map(q), code: 'char last = word.charAt(«word.length() - 1»);', run: out('last'), look: 'Positions start at 0, so the last one is one less than the count.' } },
          (r) => { const n = r.int(2, 4), ws = words(r); return { ask: `Fill in the blank so start is the first ${n} letters of word.`, given: 'String word', cases: ws.slice(0, 3).map(q), code: `String start = word.substring(«0, ${n}»);`, run: out('start'), look: 'Two numbers: where to begin, and where to stop, which isn’t included.' } },
        ],
        order: [
          (r) => { const ws = words(r); return { ask: 'Put these in an order that prints the first letter and the last letter side by side, like m-r. Fill in the blank.', given: 'String word', cases: ws.slice(0, 2).map(q), code: 'int end = «word.length()» - 1;\nchar a = word.charAt(0);\nchar z = word.charAt(end);\nSystem.out.println(a + "-" + z);', look: 'z needs end, so end is made before it.' } },
        ],
        write: [
          (r) => { const ws = words(r); return { ask: 'Write one line that makes an int named size, holding how many characters are in word.', given: 'String word', cases: ws.slice(0, 3).map(q), code: '«int size = word.length();»', run: out('size'), types: { size: 'int' } } },
          (r) => { const n = r.int(1, 4), ws = words(r), nth = ['', 'second', 'third', 'fourth', 'fifth'][n]; return { ask: `Write one line that makes a char named letter, holding the ${nth} letter of word.`, given: 'String word', cases: ws.slice(0, 3).map(q), code: `«char letter = word.charAt(${n});»`, run: out('letter'), types: { letter: 'char' } } },
          (r) => { const n = r.int(1, 3), ws = words(r); return { ask: `Write one line that makes a String named rest, holding word without its first ${n === 1 ? 'letter' : `${n} letters`}.`, given: 'String word', cases: ws.slice(0, 3).map(q), code: `«String rest = word.substring(${n});»`, run: out('rest'), types: { rest: 'String' }, look: 'substring with one number goes from there to the end.' } },
        ],
        fix: [
          (r) => { const ws = words(r); return { ask: 'This should print the last letter, and it stops with an error. Fix the line that’s wrong.', given: 'String word', cases: ws.slice(0, 2).map(q), code: '«char last = word.charAt(word.length() - 1);¦char last = word.charAt(word.length());»\nSystem.out.println(last);', why: 'With 6 letters the positions are 0 to 5, so there’s nothing at 6.' } },
          (r) => { const ws = words(r); return { ask: 'Java won’t compile this. It should print how many letters word has. Fix the line that’s wrong.', given: 'String word', cases: ws.slice(0, 2).map(q), code: '«int size = word.length();¦int size = word.length;»\nSystem.out.println(size);', why: 'For a String, length is a method, so it takes ( ).' } },
        ],
        says: [
          (r) => { const w = r.pick(WORDS), a = r.int(0, 2), b = a + r.int(2, 3); return { ask: 'What does this print?', code: `String s = "${w}";\nSystem.out.println(s.substring(${a}, ${b}));`, why: `It takes positions ${a} to ${b - 1}: the second number is where it stops, and isn’t included.` } },
          (r) => { const w = r.pick(WORDS), n = r.int(1, 4); return { ask: 'What does this print?', code: `String s = "${w}";\nSystem.out.println(s.charAt(${n}) + " " + s.length());`, why: 'Counting positions starts at 0, and length counts from 1.' } },
        ],
      },
    },
    {
      id: 'cs.java.equals', title: 'Comparing text',
      idea: 'To ask whether two Strings hold the same letters, use a.equals(b). Two equals signs ask something else: whether they’re the very same object in memory. That’s sometimes true by luck, which makes the bug hard to see. equals cares about capitals, and equalsIgnoreCase doesn’t. For "is not the same", put ! in front: !a.equals(b).',
      hint: 'Text is compared with .equals( ), never with ==.',
      example: { given: 'String mode', cases: ['"auto"'], code: 'boolean auto = mode.equals("auto");\nboolean other = !mode.equals("teleop");', notes: ['Same letters, so true.', 'Not the same letters, and ! turns that into true.'], run: out('auto', 'other') },
      make: {
        blank: [
          (r) => { const [w, x] = r.shuffle(['auto', 'teleop', 'test', 'red', 'blue', 'left', 'right']); return { ask: `Fill in the blank so found is true when mode holds the text ${w}.`, given: 'String mode', cases: [`new String("${w}")`, q(x)], says: [`mode = "${w}"`, `mode = "${x}"`], code: `boolean found = mode«.equals("${w}")»;`, run: out('found'), look: 'It’s a method of the String, so it starts with a dot.' } },
          (r) => { const [w, x] = r.shuffle(['start', 'stop', 'park', 'score']); return { ask: `Fill in the blank so the line prints for any text but ${w}.`, given: 'String word', cases: [q(x), `new String("${w}")`], says: [`word = "${x}"`, `word = "${w}"`], code: `if («!word.equals("${w}")») {\n  System.out.println("go on");\n}\nSystem.out.println("done");`, look: 'Ask whether it’s the same, then turn the answer over.' } },
        ],
        order: [
          (r) => { const [w, x] = r.shuffle(['red', 'blue', 'green', 'gold']); return { ask: `Put these in an order that prints ours only when side holds ${w}, and fill in the blank.`, given: 'String side', cases: [`new String("${w}")`, q(x)], says: [`side = "${w}"`, `side = "${x}"`], code: `boolean ours = side.«equals("${w}")»;\nif (ours) {\n  System.out.println("ours");\n}`, run: 'System.out.println("end");', look: 'The question is asked before the if that uses its answer.' } },
        ],
        write: [
          (r) => { const [a, b] = r.pick([['typed', 'secret'], ['first', 'second'], ['guess', 'word']] as const), [x, y] = r.shuffle(['claw', 'lift', 'arm', 'wrist']); return { ask: `Write one line that makes a boolean named same, true when ${a} and ${b} hold the same text.`, given: `String ${a}, String ${b}`, cases: [`"${x}", new String("${x}")`, `"${x}", "${y}"`], says: [`${a} = "${x}", ${b} = "${x}"`, `${a} = "${x}", ${b} = "${y}"`], code: `«boolean same = ${a}.equals(${b});»`, run: out('same'), types: { same: 'boolean' } } },
          (r) => { const w = r.pick(['yes', 'ready', 'park', 'auto']); return { ask: `Write one line that makes a boolean named ok, true when reply says ${w}, whatever its capitals: ${w.toUpperCase()} counts too.`, given: 'String reply', cases: [`"${w.toUpperCase()}"`, `"${w}"`, '"no"'], code: `«boolean ok = reply.equalsIgnoreCase("${w}");»`, run: out('ok'), types: { ok: 'boolean' }, look: 'There’s a version of equals whose name says it ignores case.' } },
        ],
        fix: [
          (r) => { const w = r.pick(['auto', 'teleop', 'practice']); return { ask: `match should be true, and it’s false. Fix the line that’s wrong.`, given: 'String mode', cases: [`new String("${w}")`, '"off"'], says: [`mode = "${w}"`, 'mode = "off"'], code: `«boolean match = mode.equals("${w}");¦boolean match = mode == "${w}";»\nSystem.out.println(match);`, why: '== asks whether they’re one and the same object. These are two objects with the same letters.' } },
          (r) => { const w = r.pick(['Red', 'Blue', 'Left', 'Right']); return { ask: `side comes in with a capital, like ${w}. Fix the line that’s wrong.`, given: 'String side', cases: [q(w), '"Middle"'], code: `«boolean found = side.equals("${w}");¦boolean found = side.equals("${w.toLowerCase()}");»\nSystem.out.println(found);`, why: 'A capital makes it a different letter to equals.' } },
        ],
        says: [
          (r) => { const w = r.pick(['go', 'stop', 'lift']); return { ask: 'What does this print?', code: `String a = "${w}";\nString b = new String("${w}");\nSystem.out.println(a.equals(b) + " " + (a == b));`, why: 'new makes a second object. The letters match, so equals says true, and they’re two objects, so == says false.' } },
          (r) => { const w = r.pick(['Arm', 'Claw', 'Lift']); return { ask: 'What does this print?', code: `String a = "${w}";\nString b = "${w.toLowerCase()}";\nSystem.out.println(a.equals(b) + " " + a.equalsIgnoreCase(b));`, why: 'equals cares about capitals.' } },
        ],
      },
    },
  ],
}
