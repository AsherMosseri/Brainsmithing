// What's said of Java this app doesn't know: its name, that it's the app that
// lacks it and never the program, and what does the same here. A lesson's words
// for it (typed.ts, parse.ts) come in; a whole program's go out.

const bare = <T,>(x: Record<string, T>): Readonly<Record<string, T>> => Object.assign(Object.create(null) as Record<string, T>, x)
/** One way for several names. */
const each = (names: string, way: string): Record<string, string> => Object.fromEntries(names.split(' ').map((n) => [n, way]))

const TYPED = 'A program here can’t ask for typing. Put what it would read in a list or an array, and go through that.'
const DICE = 'It’s different every time it runs, so nothing here could check it. Give a Random a number to start from, like new Random(7).'
const LIST = 'An ArrayList can do the same: remove(0) takes the first, and remove(size() - 1) the last.'
const TIME = 'The time is different at every run, so nothing here could check it. Let a number of your own stand in for it.'
/** What does the same here, by what isn't known. */
const WAYS: Readonly<Record<string, string>> = bare({
  ...each('Scanner System.in System.console', TYPED), 'a Random with no seed': DICE, 'shuffle without a Random that has a seed': DICE, random: DICE,
  ...each('stream parallelStream Stream IntStream DoubleStream LongStream Collectors', 'A loop does the same.'),
  chars: 'toCharArray and a loop do the same.', subList: 'A loop with get, from one place to another, does the same.', copyOfRange: 'A loop copies a part, and Arrays.copyOf copies from the start.', 'System.arraycopy': 'A loop does the same, and Arrays.copyOf copies from the start.', setAll: 'A loop does the same.', toArray: 'A loop can fill an array.',
  ...each('LinkedList ArrayDeque Queue Deque Stack Vector PriorityQueue', LIST),
  TreeSet: 'A TreeMap keeps its keys in order, and Collections.sort puts a list in order.', SortedSet: 'A TreeMap keeps its keys in order, and Collections.sort puts a list in order.', ...each('LinkedHashMap LinkedHashSet', 'A list beside it can keep the order things went in.'), ...each('SortedMap NavigableMap', 'Write TreeMap for the type.'), Entry: 'Write Map.Entry.',
  forEach: 'A for loop does the same.', ...each('iterator listIterator Iterator ListIterator', 'A for loop goes through a list, and removeIf takes things out.'), StringBuffer: 'A StringBuilder does the same.', Objects: 'equals compares two, and == null asks if there’s nothing.', Optional: 'null can stand for nothing.',
  ...each('computeIfAbsent', 'Ask containsKey first, and put one in if it isn’t there.'), ...each('compute computeIfPresent', 'get and then put do the same.'), ...each('retainAll removeAll', 'removeIf does the same.'), containsAll: 'A loop with contains does the same.', ...each('comparingByKey comparingByValue', 'A lambda can compare two entries by getKey or getValue.'),
  ...each('System.currentTimeMillis System.nanoTime', TIME), ...each('LocalDate LocalTime LocalDateTime Date Instant Duration', 'Numbers of your own can stand for a day and a time.'), 'System.exit': 'A return in main ends the program.', 'System.err': 'System.out prints here.',
  'the type byte': 'An int does the same.', 'the type short': 'An int does the same.', ...each('BigInteger BigDecimal', 'A long goes up to 9 with 18 digits after it.'),
  'parameters with ...': 'Take an array, and hand it one like new int[]{1, 2}.', labels: 'Put the loops in a method of their own, where return leaves them all.', 'a class written where it’s used': 'A lambda does the same, or a class with a name.', 'classes inside a method': 'Put the class outside, below this one.',
  'classes with type parameters': 'Write it for the one type you use, like String.', 'methods with type parameters': 'Write it for the one type you use, like String.', '? between < and >': 'Write the type that’s in there, like String.',
  'static blocks': 'Give each field its value on its own line, or in main.', 'a block straight inside a class': 'What’s in it can go in the constructor.', 'default methods': 'Write the method in each class that needs it.', 'import static': 'Import the class, and write its name before the dot.', 'valueOf on an enum': 'Go through values(), and compare each name().',
  ...each('synchronized volatile', 'A program here does one thing at a time, so it can go without the word.'), assert: 'An if and a throw do the same.', 'try with ( ) after it': 'Nothing here has to be closed, so a plain try does.', getClass: 'instanceof asks if it’s of a class.', setValue: 'put on the map does the same.',
  java: 'Import the class at the top, and write its name alone.', 'super before ::': 'A lambda can call it.', UnaryOperator: 'A Function with one type twice does the same.', BinaryOperator: 'A BiFunction with one type three times does the same.', IntFunction: 'A Function that takes an Integer does the same.', '%x': 'Integer.toHexString gives the same text.', '%o': 'Integer.toOctalString gives the same text.',
})
const NAMES: Readonly<Record<string, string>> = bare({ random: 'Math.random', 'parameters with ...': 'parameters with three dots', java: 'a name that starts with java', 'a Random with no seed': 'a Random with nothing in its ( )', 'shuffle without a Random that has a seed': 'shuffle with only a list' })
/** By how it starts, where the rest is the learner's own. */
const LIKE: readonly (readonly [RegExp, string])[] = [
  [/^extending \w*Exception$/, 'Throw an IllegalStateException with a message of your own.'],
  [/^patterns like this one in/, 'charAt and a loop can look at one letter after another.'],
  [/^a TreeMap that looks things up by/, 'Text, a number or an enum can be the key.'],
  [/^a new TreeMap with this/, 'It goes by its keys’ own order. For another one, sort a list of the keys.'],
]

const late = (what: string, way: string): string => `${what} came to Java after version 8, and this app’s Java is version 8, as on an FTC robot. ${way}`
/** What's newer than Java 8, by its name, and what to use in its place. */
const LATE: Readonly<Record<string, readonly [string, string]>> = bare<readonly [string, string]>({
  repeat: ['repeat', 'A loop does the same.'], isBlank: ['isBlank', 'trim and then isEmpty do the same.'], strip: ['strip', 'trim does nearly the same.'], stripLeading: ['stripLeading', 'A loop with charAt can find the start.'], stripTrailing: ['stripTrailing', 'A loop with charAt can find the end.'], lines: ['lines', 'split does the same.'], formatted: ['formatted', 'String.format does the same.'], indent: ['indent', 'Spaces and + do the same.'],
  addFirst: ['addFirst on a List', 'add(0, x) does the same.'], addLast: ['addLast on a List', 'add(x) does the same.'], getFirst: ['getFirst on a List', 'get(0) does the same.'], getLast: ['getLast on a List', 'get(size() - 1) does the same.'], removeFirst: ['removeFirst on a List', 'remove(0) does the same.'], removeLast: ['removeLast on a List', 'remove(size() - 1) does the same.'], reversed: ['reversed on a List', 'Collections.reverse turns a list around.'],
  clamp: ['Math.clamp', 'Math.max and Math.min do the same together.'],
})
/** Newer Java that reads as a slip to a reader of version 8, by what it says of it. */
const TAKEN: readonly (readonly [RegExp, string, string])[] = [
  [/^A switch that gives a value/, 'A switch that gives a value', 'In a switch, each case can set a variable or return, and if and else can do it too.'],
  [/^case with ->/, 'case with ->', 'Write a colon, and break at the end of the case.'],
  [/^Each case has one value/, 'Two values after one case', 'Write case twice, one after the other.'],
  [/^var came to Java/, 'var', 'Write the type, like int.'],
  [/^Naming a variable after instanceof/, 'A name after instanceof', 'Make the variable on the next line, with a cast.'],
  [/a type named record\.$/, 'record', 'A class with fields and a constructor does the same.'],
  [/^List\.of /, 'List.of', 'Arrays.asList makes a list of what it’s given.'], [/^Set\.of /, 'Set.of', 'Make a HashSet, and add each one.'], [/^Map\.(?:of|entry|ofEntries) /, 'Map.of', 'Make a HashMap, and put each one in.'], [/^(?:List|Set|Map)\.copyOf /, 'copyOf', 'A new one with the old one in its ( ) is a copy.'],
]
/** What's said of newer Java that was taken for a slip, or null where it's something else. */
export function newer(src: string, pos: number, msg: string): string | null {
  if (msg.startsWith('A quotation mark opens') && src.slice(pos - 2, pos + 1) === '"""') return late('Text between """', 'Join the lines with + and \\n.')
  const x = TAKEN.find(([re]) => re.test(msg))
  return x ? late(x[1], x[2]) : null
}

/** What a message made for a lesson says here, where nothing is ever counted. */
export function here(msg: string): string {
  const what = /^This page’s Java reader doesn’t know (.*?)(?: yet)?\. It(?:’s| may be) fine in real Java/.exec(msg)?.[1] ?? '', new_ = LATE[what]
  if (new_) return late(...new_)
  const way = WAYS[what] ?? LIKE.find(([re]) => re.test(what))?.[1]
  if (way) return `This app’s Java doesn’t know ${NAMES[what] ?? what}. ${way}`
  return msg.replace(/^This page’s Java reader doesn’t know/, 'This app’s Java doesn’t know').replace(/This page’s (?:Java )?reader/g, 'This app’s Java')
    .replace(/It may be fine in real Java, so it isn’t counted\. Try it another way\./, 'It may be fine in real Java. Here, it needs another way.')
    .replace(/(It’s|They’re) fine in real Java, so it isn’t counted\. Try it another way\./, '$1 fine in real Java. Here, it needs another way.')
    .replace(/ It isn’t counted\. Try it another way\./, ' So this app can’t show it. Try it another way.')
}
