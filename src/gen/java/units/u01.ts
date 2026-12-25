import { cases, ONE_LINE, out, some, type Unit } from '../kit.ts'

const COUNTS = [['score', 'the score'], ['laps', 'how many laps'], ['wheels', 'how many wheels'], ['cones', 'how many cones'], ['tries', 'how many tries'], ['batteries', 'how many batteries'], ['bolts', 'how many bolts'], ['rows', 'how many rows'], ['pages', 'how many pages'], ['steps', 'how many steps']] as const
const REALS = [['speed', 'a speed in meters a second'], ['width', 'a width in inches'], ['voltage', 'a battery’s voltage'], ['mass', 'a mass in kilograms'], ['price', 'a price in dollars'], ['distance', 'a distance in miles']] as const
const FLAGS = ['open', 'ready', 'pressed', 'moving', 'finished', 'charged'] as const
const WORDS = [['team', 'Blue Gears'], ['color', 'orange'], ['city', 'Tampa'], ['robot', 'Rusty'], ['mode', 'practice'], ['part', 'claw']] as const

export const U01: Unit = {
  title: 'Variables and types',
  skills: [
    {
      id: 'cs.java.variable', title: 'Making a variable',
      idea: 'A variable is a name that holds a value. Making one takes four things in order: the type, the name, an equals sign with the starting value, and a semicolon. For whole numbers the type is `int`. Names start with a small letter, and each new word inside gets a capital, like `topSpeed`. To Java, `topspeed` is another name altogether. `System.out.println(topSpeed);` prints what the variable holds, on a line of its own.',
      hint: 'Type, name, equals sign, value, semicolon.',
      example: { code: 'int apples = 4;\nint applesLeft = apples;', notes: ['Makes a variable named apples that holds the whole number 4.', 'Makes another, and copies the number apples holds into it.'], run: out('apples', 'applesLeft') },
      make: {
        blank: [
          (r) => { const [n, what] = r.pick(COUNTS), v = r.int(2, 90); return { ask: `This should make a variable for ${what}. What’s missing is its type.`, code: `«int» ${n} = ${v};`, run: out(n), types: { [n]: 'int' }, look: 'It’s the three-letter word for a whole number.' } },
          (r) => { const [n] = r.pick(COUNTS), v = r.int(2, 90); return { ask: `Make the variable \`${n}\` start at ${v}.`, code: `int «${n} = ${v}»;`, run: out(n), look: 'The name comes first, then an equals sign, then the value.' } },
        ],
        order: [
          (r) => { const [[a], [b]] = r.shuffle(COUNTS), v = r.int(3, 30), k = r.int(2, 9); return { ask: `Put these in an order that works, and fill in the blank so \`${b}\` starts ${k} more than \`${a}\`.`, code: `int ${a} = ${v};\nint ${b} = «${a}» + ${k};\nSystem.out.println(${b});`, look: 'A variable has to be made before a line that uses it.' } },
        ],
        write: [
          (r) => { const [n, what] = r.pick(COUNTS), v = r.int(2, 500); return { ask: `Write one line that makes an \`int\` named \`${n}\`, for ${what}, holding ${v}.`, code: `«int ${n} = ${v};»`, run: out(n), types: { [n]: 'int' } } },
          (r) => { const [[a], [b]] = r.shuffle(COUNTS); return { ask: `Write one line that makes an \`int\` named \`${b}\`, holding whatever \`${a}\` holds.`, given: `int ${a}`, cases: cases(r, 2, () => `${r.int(2, 99)}`), code: `«int ${b} = ${a};»`, run: out(b), types: { [b]: 'int' } } },
        ],
        fix: [
          (r) => { const [n] = r.pick(COUNTS), v = r.int(2, 90), bad = r.pick([`${n} int = ${v};`, `int ${v} = ${n};`, `int = ${n} ${v};`]); return { ask: `This should make an \`int\` named \`${n}\` holding ${v}. Fix the line that’s wrong.`, code: `«int ${n} = ${v};¦${bad}»\nSystem.out.println(${n});`, why: 'The type comes first, then the name, then = and the value.' } },
          (r) => { const n = r.pick(['topSpeed', 'motorCount', 'ballsLeft', 'nextTurn', 'teamNumber']), v = r.int(2, 90), bad = n.toLowerCase(); return { ask: `This should print ${v}. Fix the line that’s wrong.`, code: `int ${n} = ${v};\n«System.out.println(${n});¦System.out.println(${bad});»`, why: `${bad} and ${n} are two different names to Java.` } },
        ],
      },
    },
    {
      id: 'cs.java.types', title: 'Picking a type',
      idea: 'The type says what kind of value a variable holds. `int` is a whole number. `double` is a number with a decimal point. `boolean` is only ever `true` or `false`. `String`, with a capital S, is text in double quotes. `char` is one character in single quotes. Pick the one that fits every value the variable will ever hold.',
      hint: 'Whole number int, decimal double, true or false boolean, text String, one character char.',
      example: { code: 'double weight = 41.5;\nboolean legal = true;\nString name = "Scout";\nchar grade = \'B\';', notes: ['A number with a decimal point.', 'true or false, with no quotes.', 'Text goes in double quotes.', 'One character goes in single quotes.'], run: out('weight', 'legal', 'name', 'grade') },
      make: {
        blank: [
          (r) => { const [n, what] = r.pick(REALS), v = r.int(11, 99) / 10; return { ask: `Give this variable, for ${what}, its type.`, code: `«double» ${n} = ${v};`, run: out(n), types: { [n]: 'double' }, look: 'The value has a decimal point.' } },
          (r) => { const n = r.pick(FLAGS), v = r.bool(); return { ask: 'Give this variable its type.', code: `«boolean» ${n} = ${v};`, run: out(n), types: { [n]: 'boolean' }, look: 'The value can only be true or false.' } },
          (r) => { const [n, w] = r.pick(WORDS); return { ask: 'Give this variable its type.', code: `«String» ${n} = "${w}";`, run: out(n), types: { [n]: 'String' }, look: 'Text. This type’s name starts with a capital.' } },
        ],
        order: [
          (r) => { const [n, w] = r.pick(WORDS), f = r.pick(FLAGS), [d] = r.pick(REALS), v = r.int(11, 99) / 10; return { ask: `Put these in an order that prints \`${d}\`, then \`${n}\`, then \`${f}\`, and give \`${n}\` its value, the text ${w}.`, code: `double ${d} = ${v};\nString ${n} = «"${w}"»;\nboolean ${f} = true;\nSystem.out.println(${d});\nSystem.out.println(${n});\nSystem.out.println(${f});`, look: 'The lines that make the variables come first. Text goes in double quotes.' } },
        ],
        write: [
          (r) => { const [n, what] = r.pick(REALS), v = r.int(11, 99) / 10; return { ask: `Write one line that makes a \`double\` named \`${n}\`, for ${what}, holding ${v}.`, code: `«double ${n} = ${v};»`, run: out(n), types: { [n]: 'double' } } },
          (r) => { const n = r.pick(FLAGS), v = r.bool(); return { ask: `Write one line that makes a \`boolean\` named \`${n}\`, holding \`${v}\`.`, code: `«boolean ${n} = ${v};»`, run: out(n), types: { [n]: 'boolean' } } },
          (r) => { const [n, w] = r.pick(WORDS); return { ask: `Write one line that makes a \`String\` named \`${n}\`, holding the text ${w}.`, code: `«String ${n} = "${w}";»`, run: out(n), types: { [n]: 'String' } } },
          (r) => { const n = r.pick(['grade', 'letter', 'key', 'initial', 'column']), c = r.pick([...'ABCDEKRXY']); return { ask: `Write one line that makes a \`char\` named \`${n}\`, holding the letter \`${c}\`.`, code: `«char ${n} = '${c}';»`, run: out(n), types: { [n]: 'char' } } },
        ],
        fix: [
          (r) => { const [n] = r.pick(REALS), v = r.int(11, 99) / 10; return { ask: `Java won’t compile this. \`${n}\` should hold ${v}. Fix the line that’s wrong.`, code: `«double¦int» ${n} = ${v};\nSystem.out.println(${n});`, why: 'An int has no room for what’s after the decimal point.' } },
          (r) => { const [n, w] = r.pick(WORDS); return { ask: 'Java won’t compile this. Fix the line that’s wrong.', code: `String ${n} = «"${w}"¦'${w}'»;\nSystem.out.println(${n});`, why: 'Single quotes hold exactly one character. Text goes in double quotes.' } },
          (r) => { const n = r.pick(FLAGS), v = r.bool(); return { ask: `Java won’t compile this. \`${n}\` should hold \`${v}\`. Fix the line that’s wrong.`, code: `boolean ${n} = «${v}¦"${v}"»;\nSystem.out.println(${n});`, why: `With quotes it’s text that happens to say ${v}. A boolean takes the bare word.` } },
        ],
      },
    },
    {
      id: 'cs.java.update', title: 'Changing a variable',
      idea: 'The type goes in front of a name only once, on the line that makes the variable. After that the name stands alone. An equals sign isn’t a claim that two things are equal: it’s an order. Java works out the right side first, then stores it on the left. So `count = count + 1` takes the old value, adds one, and puts the result back.',
      hint: 'No type the second time. The right side is worked out first, then stored on the left.',
      example: { code: 'int fuel = 10;\nfuel = fuel - 3;\nfuel = fuel * 2;', notes: ['Makes fuel, holding 10.', 'Takes 3 away: 7 goes back into fuel.', 'Doubles what’s there now: 14.'], run: out('fuel') },
      make: {
        blank: [
          (r) => { const [n] = r.pick(COUNTS), k = r.int(2, 9); return { ask: `Make \`${n}\` go up by ${k}, whatever it was.`, given: `int ${n}`, cases: some(r, 3, 1, 60).map(String), code: `${n} = «${n} + ${k}»;`, run: out(n), look: `The new value is built from the old one, so ${n} is on both sides.` } },
          (r) => { const [[a], [b]] = r.shuffle(COUNTS); return { ask: `\`${a}\` and \`${b}\` have to trade values. The third variable, \`spare\`, holds one of them on the way.`, given: `int ${a}, int ${b}`, cases: cases(r, 2, () => some(r, 2, 1, 50).join(', ')), code: `int spare = ${a};\n${a} = ${b};\n${b} = «spare»;`, run: out(a, b), look: `By the last line, ${a} has already been written over.` } },
        ],
        order: [
          (r) => { const [n] = r.pick(COUNTS), v = r.int(2, 9), a = r.int(2, 9); return { ask: `Put these in an order that prints ${(v + a) * 2}, and fill in the blank.`, code: `int ${n} = ${v};\n${n} = ${n} + ${a};\n${n} = «${n}» * 2;\nSystem.out.println(${n});`, look: `It has to be made first and printed last. Try both orders of the two lines between: ${a} is added before the doubling.` } },
        ],
        write: [
          (r) => { const [n] = r.pick(COUNTS), v = r.int(0, 40); return { ask: `\`${n}\` has already been made. Write one line that sets it to ${v}.`, given: `int ${n}`, cases: some(r, 2, 41, 90).map(String), code: `«${n} = ${v};»`, run: out(n) } },
          (r) => { const [n] = r.pick(COUNTS), k = r.int(2, 9); return { ask: `Write one line that takes ${k} away from \`${n}\`, whatever it holds.`, given: `int ${n}`, cases: some(r, 3, 10, 90).map(String), code: `«${n} = ${n} - ${k};»`, run: out(n) } },
          (r) => { const [[a], [b]] = r.shuffle(COUNTS); return { ask: `Both variables have already been made. Write one line that adds what \`${b}\` holds to \`${a}\`.`, given: `int ${a}, int ${b}`, cases: cases(r, 3, () => some(r, 2, 1, 50).join(', ')), code: `«${a} = ${a} + ${b};»`, run: out(a, b) } },
        ],
        fix: [
          (r) => { const [n] = r.pick(COUNTS), v = r.int(2, 20), k = r.int(2, 9); return { ask: `Java won’t compile this. It should print ${v + k}. Fix the line that’s wrong.`, code: `int ${n} = ${v};\n«${n} = ${n} + ${k};¦int ${n} = ${n} + ${k};»\nSystem.out.println(${n});`, why: 'With int in front, Java reads it as making a second variable with the same name.' } },
          (r) => { const [n] = r.pick(COUNTS), v = r.int(2, 20), k = r.int(2, 9); return { ask: `This should print ${v + k}. Fix the line that’s wrong.`, code: `int ${n} = ${v};\n«${n} = ${n} + ${k};¦${n} = ${k};»\nSystem.out.println(${n});`, why: 'The old value has to be on the right too, or it’s only replaced.' } },
        ],
        says: [
          (r) => { const [x, y] = some(r, 2, 1, 20), k = r.int(1, 9); return { ask: `What does this print? ${ONE_LINE}`, code: `int a = ${x};\nint b = a;\na = a + ${k};\nb = b + ${y};\nSystem.out.println(a + " " + b);`, why: 'b got a copy of the number in a. Changing a afterward doesn’t touch b.' } },
          (r) => { const [x, y] = some(r, 2, 2, 20); return { ask: `What does this print? ${ONE_LINE}`, code: `int a = ${x};\nint b = ${y};\na = b;\nb = a;\nSystem.out.println(a + " " + b);`, why: 'The first of those two lines writes over a, so its old value is gone before b could get it.' } },
        ],
      },
    },
  ],
}
