// A whole program as the Small programs page reads it: what it prints, what's
// said of one that can't, on which line, where it's stopped, and what a check
// finds. That it agrees with real Java is checked by scripts/java-truth.ts; what's
// expected here was printed by a JDK.

import { describe, expect, it } from 'vitest'
import { JavaError } from './lex.ts'
import { LONGEST, MOST, tooLong } from './limits.ts'
import { read } from './read.ts'
import { alike, check, start, type Ended } from './whole.ts'

const now = () => performance.now(), UTIL = 'import java.util.*;\n'
/** A program around these lines of main, which start on line 3 when nothing's above them. */
const M = (body: string, above = '', imports = '') => `${imports}public class Main {\n${above}  public static void main(String[] args) {\n${body}\n  }\n}\n`
const go = (src: string) => start(src, { now })
const prints = (src: string) => { const r = go(src); expect(r.ended, src).toEqual({ k: 'done' }); return r.out }
/** The line and the words, for a program that doesn't start. */
const unread = (src: string) => { const e = go(src).ended; if (e.k !== 'unread') throw new Error(`${e.k}: ${src}`); return [e.t.line, e.t.say, e.t.beyond ?? false] as const }
const stops = (src: string, ms = 2000): Extract<Ended, { k: 'stopped' }> => { const e = start(src, { now, ms }).ended; if (e.k !== 'stopped') throw new Error(e.k); return e }

describe('what a program can be made of', () => {
  it('several classes, an enum that carries something, and switch', () => {
    expect(prints(`public class Main {
  enum Size {
    SMALL("S"), BIG("B");
    final String label;
    Size(String label) {
      this.label = label;
    }
    static Size of(int kg) {
      return kg > 10 ? BIG : SMALL;
    }
  }
  public static void main(String[] args) {
    Dog d = new Dog("Rex");
    d.eat(3);
    System.out.println(d + " " + Size.of(d.kg).label);
    switch (Size.of(20)) {
      case SMALL:
        System.out.println("small");
        break;
      default:
        System.out.println(Size.values().length);
    }
  }
}
class Dog {
  private final String name;
  int kg = 9;
  Dog(String name) {
    this.name = name;
  }
  void eat(int n) {
    kg += n;
  }
  @Override
  public String toString() {
    return name + " weighs " + kg;
  }
}
`)).toBe('Rex weighs 12 B\n2\n')
  })
  it('printf and String.format, and a StringBuilder', () => {
    expect(prints(M('    System.out.printf("%5.2f|%-4s|%03d|%,d%%%n", 3.14159, "ab", 7, 1234567);\n    System.out.println(String.format("%6d", 42) + String.join("-", "a", "b"));'))).toBe(' 3.14|ab  |007|1,234,567%\n    42a-b\n')
    expect(prints(M('    StringBuilder b = new StringBuilder("abc");\n    b.append(1).insert(0, \'x\').reverse();\n    b.setCharAt(0, \'9\');\n    System.out.println(b + " " + b.length());'))).toBe('9cbax 5\n')
  })
  it('maps gone through by their entries, and what’s thrown and caught', () => {
    expect(prints(M('    Map<String, Integer> m = new HashMap<>();\n    for (String w : "a b a".split(" ")) {\n      m.put(w, m.getOrDefault(w, 0) + 1);\n    }\n    for (Map.Entry<String, Integer> e : m.entrySet()) {\n      System.out.println(e.getKey() + e.getValue());\n    }', '', UTIL))).toBe('a2\nb1\n')
    expect(prints(M('    try {\n      System.out.println(Integer.parseInt("x"));\n    } catch (NumberFormatException e) {\n      System.out.println(e.getMessage());\n    } finally {\n      System.out.println("end");\n    }'))).toBe('For input string: "x"\nend\n')
  })
  it('a Random with a seed gives the very numbers Java’s gives', () => {
    expect(prints(M('    Random r = new Random(7);\n    System.out.println(r.nextInt(6) + " " + r.nextInt(6) + " " + r.nextBoolean() + " " + r.nextInt(100));', '', UTIL))).toBe('4 2 true 44\n')
  })
  it('quotation marks a phone made curly', () => { expect(prints(M('    System.out.println(“hi”);'))).toBe('hi\n') })
  it('and all of this is for whole programs: a lesson still reads as it did', () => {
    const src = M('    StringBuilder b = new StringBuilder();')
    expect(() => read(src)).toThrow(JavaError); expect(() => read(src, false, true)).not.toThrow()
    try { read(src) } catch (e) { expect((e as JavaError).fault).toBe('beyond') }
  })
})

describe('one that doesn’t start', () => {
  it('says what and on which line', () => {
    expect(unread(M('    int x = 3\n    System.out.println(x);'))).toEqual([3, 'There’s no semicolon at the end.', false])
    expect(unread(M('    int total = 3;\n    System.out.println(totl);'))).toEqual([4, 'Nothing here is named totl. There is total.', false])
    expect(unread(M('    int x = "a";'))).toEqual([3, 'This is a String, and x is an int.', false])
    expect(unread('public class Main {\n  public static void main(String[] args) {\n    int x = 1;\n  }\n')).toEqual([4, 'There’s no } to close Main.', false])
  })
  it('names no line where it isn’t about one', () => {
    for (const s of ['', '  \n', '// later\n']) expect(unread(s)).toEqual([null, 'There’s nothing here yet.', false])
    expect(unread('x'.repeat(LONGEST + 1))).toEqual([null, 'This is longer than this app can read.', true])
  })
  it('wants a main that Java can start', () => {
    expect(unread('public class Main {\n}\n')[1]).toBe('There’s no main, so nothing starts. A program starts at public static void main(String[] args).')
    expect(unread(M('').replace('public static', 'static'))).toEqual([2, 'main has to be public, or Java can’t start there.', false])
    expect(unread(M('').replace('static ', ''))[1]).toMatch(/^main has to be static/); expect(unread(M('').replace('String[] args', ''))[1]).toMatch(/takes String\[\] args/)
    expect(unread(`${M('')}public class Other {\n}\n`)).toEqual([6, 'Only one class in a file can be public, and Main is already. Take the word off this one.', false])
  })
  it('wants the imports real Java wants', () => {
    const list = '    ArrayList<String> a = new ArrayList<>();'
    expect(unread(M(list))).toEqual([3, 'Java has to be told where ArrayList is. That’s a line at the top: import java.util.ArrayList;', false])
    prints(M(list, '', 'import java.util.ArrayList;\n')); prints(M(list, '', UTIL))
    expect(unread(M(list, '', 'import java.util.List;\n'))[0]).toBe(4)
    expect(unread(M(list, '', 'import java.util;\n'))).toEqual([1, expect.stringContaining('java.util is a whole package.'), false])
    expect(unread(M(list, '', 'import java.util.ArayList;\n'))).toEqual([1, 'java.util has no ArayList. It has ArrayList.', false])
    // Real Java takes a class of the program's own by that name, and this one says it can't.
    expect(unread(`${M('    List x = new List();')}class List {\n}\n`)).toEqual([6, 'Java already has a class named List. This app’s Java mixes the two up, so pick another name.', true])
  })
  it('says so when it’s this app that doesn’t know something, and what would do instead', () => {
    const typed = 'A program here can’t ask for typing. Put what it would read in a list or an array, and go through that.'
    for (const [src, line] of [[M('    Scanner in = new Scanner(System.in);', '', 'import java.util.Scanner;\n'), 4], [M('    Scanner in = new Scanner(System.in);'), 3]] as const) expect(unread(src)).toEqual([line, `This app’s Java doesn’t know Scanner. ${typed}`, true])
    expect(unread(M('    double r = Math.random();'))).toEqual([3, expect.stringMatching(/^This app’s Java doesn’t know Math\.random\. .*new Random\(7\)\.$/), true])
    expect(unread(M('    Random r = new Random();', '', UTIL))[2]).toBe(true)
    expect(unread(M('    System.out.println("a".repeat(3));'))).toEqual([3, 'repeat came to Java after version 8, and this app’s Java is version 8, as on an FTC robot. A loop does the same.', true])
    expect(unread(M('    Thread.sleep(3);'))).toEqual([3, 'This app’s Java doesn’t know Thread yet. It may be fine in real Java. Here, it needs another way.', true])
  })
  it('takes newer Java for that, and not for a slip', () => {
    expect(unread(M('    String s = """\n      a""";'))).toEqual([3, expect.stringMatching(/^Text between """ came to Java after version 8/), true])
    expect(unread(M('', '  record P(int x) {}\n'))).toEqual([2, expect.stringMatching(/^record came to Java after version 8/), true])
    expect(unread(M('    String s = "a;'))[2]).toBe(false)
  })
  it('never speaks of a page, or of counting', () => {
    for (const s of [M('    Thread.sleep(3);'), M('    System.out.printf("%x", 3);'), M('    long t = System.nanoTime();'), M('    int x = 1;', '', 'import java.io.File;\n'), M('    Runnable r = Main::go;')]) {
      const [, say, beyond] = unread(s)
      expect(say).not.toMatch(/This page|counted|wrong/); expect(beyond, say).toBe(true)
    }
  })
})

describe('one that’s stopped', () => {
  it('by an error of its own: its name, what it means, its line, and all it printed before', () => {
    expect(go(M('    int x = 0;\n    System.out.println("a");\n    System.out.println(3 / x);'))).toEqual({ out: 'a\n', ended: { k: 'error', name: 'ArithmeticException', msg: '/ by zero', t: { line: 5, say: 'It stopped here with ArithmeticException (/ by zero). A whole number was divided by zero.' } } })
    expect(go(M('    throw new IllegalArgumentException("no money");')).ended).toMatchObject({ k: 'error', t: { line: 3, say: 'It stopped here with IllegalArgumentException (no money).' } })
  })
  it('by the clock, on the line the loop is on', () => {
    const t = now(), e = stops(M('    int n = 0;\n    while (true) {\n      n++;\n    }'), 100)
    expect(now() - t).toBeLessThan(1500); expect(e.why).toBe('time'); expect(e.t.say).toBe('Stopped after 0.1 seconds. Is there a loop that never ends?'); expect([4, 5]).toContain(e.t.line)
    expect(tooLong(MOST.ms)).toBe('Stopped after 2 seconds. Is there a loop that never ends?')
  })
  it('by the clock when that’s all it goes by: the same with no steps left to blame', () => {
    // A clock that jumps: the time is looked at while it runs, not only at the end.
    let t = 0
    expect(start(M('    while (true) {\n    }'), { now: () => (t += 50) }).ended).toMatchObject({ k: 'stopped', why: 'time' })
  })
  it('by the steps, on a machine quick enough to take them in time', () => {
    const e = start(M('    int n = 0;\n    while (n < 5) {\n    }'), { now: () => 0, steps: 100_000 }).ended
    expect(e).toMatchObject({ k: 'stopped', why: 'steps', t: { say: 'Stopped after 200 million steps. Is there a loop that never ends?' } })
  })
  it('by the lines it prints, with those kept', () => {
    const r = go(M('    while (true) {\n      System.out.println("x");\n    }'))
    expect(r.out).toBe('x\n'.repeat(MOST.lines)); expect(r.ended).toMatchObject({ k: 'stopped', why: 'lines', t: { line: 4, say: expect.stringContaining('400 lines is the most here') } })
    prints(M(`    for (int i = 0; i < ${MOST.lines}; i++) {\n      System.out.println(i);\n    }`))
  })
  it('by going too deep, or too big', () => {
    expect(stops(M('    f(1);', '  static void f(int n) {\n    f(n + 1);\n  }\n'))).toMatchObject({ why: 'deep', t: { say: expect.stringContaining('went on calling itself') } })
    expect(stops(M('    int[] a = new int[2000000000];'))).toMatchObject({ why: 'big', t: { line: 3 } })
    expect(stops(M('    String s = "ab";\n    while (true) {\n      s = s + s;\n    }')).why).toBe('big')
  })
  it('hears what’s printed as it’s printed', () => {
    const heard: string[] = []
    const r = start(M('    System.out.print("a");\n    System.out.println("b");'), { now, onOut: (s) => heard.push(s) })
    expect(heard.join('')).toBe(r.out); expect(r.out).toBe('ab\n')
  })
})

describe('a check', () => {
  const src = M('    System.out.println("Total: 12.50");\n    System.out.println("Bye");', '  static int twice(int n) {\n    return n + 2;\n  }\n  static double half(double d) {\n    return d / 2;\n  }\n  private static int hid() {\n    return 1;\n  }\n')
  const one = (c: Parameters<typeof check>[1][number], s = src) => check(s, [c], { now }).checks[0]
  it('says what went in, what came out, and what was expected', () => {
    expect(one({ call: 'twice(2)', gives: '4' })).toEqual({ ok: true, went: 'twice(2)', came: '4', wanted: '4' })
    expect(one({ call: 'twice(5)', gives: '10' })).toEqual({ ok: false, went: 'twice(5)', came: '7', wanted: '10' })
    expect(one({ run: 'System.out.print(twice(1));', prints: '2', about: 'Twice one' })).toEqual({ ok: false, went: 'System.out.print(twice(1));', about: 'Twice one', came: '3', wanted: '2' })
  })
  it('looks for lines the whole program prints, in their order, and names the first that isn’t there', () => {
    expect(one({ main: ['Total: 12.50', 'Bye'] }).ok).toBe(true); expect(one({ main: ['Bye'] }).ok).toBe(true)
    expect(one({ main: ['Total: 12.50', 'Good night'] })).toEqual({ ok: false, went: null, came: 'Total: 12.50\nBye', wanted: 'Good night' })
    expect(one({ main: ['Bye', 'Total: 12.50'] })).toMatchObject({ ok: false, wanted: 'Total: 12.50', note: { say: 'That line is printed, but not in this place. The order counts.' } })
    expect(one({ main: ['total: 12.50'] }).note?.say).toBe('Only the capitals are off.'); expect(one({ main: ['Total:12.50'] }).note?.say).toMatch(/^The signs are right/)
  })
  it('minds neither the last digits of a double nor a space at the end of a line', () => {
    expect(alike('0.30000000000000004', '0.3')).toBe(true); expect(alike('a 1.5 b', 'a 1.6 b')).toBe(false); expect(alike('3', '3.0')).toBe(false); expect(alike('12.5', '12.50')).toBe(true)
    expect(one({ run: 'System.out.println("a ");', prints: 'a' }).ok).toBe(true)
    expect(one({ call: 'twice(1)', gives: '3.0' }).note?.say).toMatch(/^The number is right\. It comes back as a whole number/)
  })
  it('that can’t call what it needs says why, and names no line of the learner’s for a line of its own', () => {
    expect(one({ call: 'thrice(2)', gives: '6' }).note).toEqual({ line: null, say: 'There’s no method named thrice here.' })
    expect(one({ call: 'hid()', gives: '1' }).note).toEqual({ line: null, say: expect.stringMatching(/Take the word private off\.$/) })
  })
  it('that runs into an error in the program names its line', () => {
    expect(one({ call: 'f(0)', gives: '1' }, M('', '  static int f(int n) {\n    return 1 / n;\n  }\n'))).toMatchObject({ ok: false, came: '', note: { line: 3, say: expect.stringContaining('ArithmeticException') } })
  })
  it('that never ends is the last one tried', () => {
    const r = check(M('', '  static int f(int n) {\n    while (n > 0) {\n    }\n    return 1;\n  }\n'), [0, 1, 0].map((n) => ({ call: `f(${n})`, gives: '1' })), { now, ms: 60 })
    expect(r.cut).toBe(true); expect(r.checks.map((c) => c.ok)).toEqual([true, false]); expect(r.checks[1].note?.say).toMatch(/^Stopped after/)
  })
  it('tries nothing on a program that doesn’t compile', () => {
    expect(check(M('    int x = 3'), [{ call: 'f(0)', gives: '1' }], { now })).toEqual({ unread: { line: 3, say: 'There’s no semicolon at the end.' }, checks: [] })
  })
})
