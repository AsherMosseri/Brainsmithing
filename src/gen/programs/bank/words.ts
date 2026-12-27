// Words and numbers: letters that shift, maps, bars of stars, base two, and
// objects in a list.

import { call, J, lines, runs, type Program } from '../kit.ts'

const SECRET: Program = {
  id: 'secret', name: 'SecretCode', title: 'Secret code',
  does: 'Shifts every letter of a message along the alphabet, shifts it back, and then breaks a code without being told the shift.',
  prints: J`phhw ph dw wkh gdp
meet me at the dam
the key is under the mat`,
  start: { main: J`String message = "meet me at the dam";
int shift = 3;
String found = "aol rlf pz bukly aol tha";` },
  steps: [
    {
      title: 'One letter',
      add: 'Write `shift(c, by)`, with a char and an int, and `static` in front of it. A small letter moves that many places on, and after z comes a again. Anything else stays as it is, a capital too.',
      like: ['A char is a number underneath. Taking away `\'a\'` gives its place, and % goes around.', J`int place = 'd' - 'a';
int day = (5 + 4) % 7;
char third = (char) ('a' + 2);
System.out.println(place + " " + day + " " + third);`],
      idea: 'Turn the letter into its place, from 0 to 25. Move the place, bring it back under 26, and turn it into a letter again.',
      trace: ['Say c is y and by is 3.', 'y is at place 24. Three on is 27.', '27 goes around to 1, which is b.'],
      other: ['An hour on a clock that goes from 0 to 23, some hours later:', J`static int later(int hour, int by) {
  if (hour < 0 || hour > 23) {
    return hour;
  }
  return (hour + by) % 24;
}`],
      checks: [call("shift('a', 3)", 'd'), call("shift('y', 3)", 'b'), call("shift('z', 1)", 'a'), call("shift('?', 5)", '?'), call("shift('M', 3)", 'M'), call("shift('m', 0)", 'm')],
      code: { shift: J`static char shift(char c, int by) {
  if (c < 'a' || c > 'z') {
    return c;
  }
  int place = (c - 'a' + by) % 26;
  return (char) ('a' + place);
}` },
      slips: [['(c - \'a\' + by) % 26', 'c - \'a\' + by'], ['% 26', '% 25'], ['c < \'a\' || c > \'z\'', '!Character.isLetter(c)'], ['  if (c < \'a\' || c > \'z\') {\n    return c;\n  }\n', '']],
    },
    {
      title: 'A whole message',
      add: 'Write `encode(text, by)`. It gives back the message with every letter shifted.',
      like: ['A `StringBuilder` is text you can add to, a piece at a time.', J`StringBuilder dots = new StringBuilder();
for (int i = 0; i < 3; i++) {
  dots.append('.');
}
System.out.println(dots.toString());`],
      idea: 'Go through the letters, shift each one, and collect them. You have a method for one letter already.',
      trace: ['The text is "cab" and by is 1.', 'c becomes d, a becomes b, b becomes c.', 'Together that’s dbc.'],
      other: ['A word with a dash after each letter:', J`static String spell(String word) {
  StringBuilder out = new StringBuilder();
  for (char c : word.toCharArray()) {
    out.append(c).append('-');
  }
  return out.toString();
}`],
      checks: [call('encode("cab", 1)', 'dbc'), call('encode("meet me", 3)', 'phhw ph'), call('encode("xyz!", 2)', 'zab!')],
      code: { encode: J`static String encode(String text, int by) {
  StringBuilder out = new StringBuilder();
  for (char c : text.toCharArray()) {
    out.append(shift(c, by));
  }
  return out.toString();
}` },
      slips: [['shift(c, by)', 'c'], ['shift(c, by)', 'shift(c, 1)'], ['out.append(shift(c, by))', 'out.insert(0, shift(c, by))']],
    },
    {
      title: 'And back',
      add: 'Write `decode(text, by)`. It undoes `encode` with the same number.',
      like: ['On something round, going back a little is the same as going on a lot.', J`int hour = 1;
int back = (hour + 24 - 3) % 24;
System.out.println(back);`],
      idea: 'There are 26 letters. Going on 26 in all brings you home, and you’ve already gone some of the way.',
      trace: ['"d" was made with a shift of 3.', '23 more makes 26, and d comes out as a.'],
      other: ['Turning a dial with 12 marks back to where it was:', J`static int turnBack(int mark, int turned) {
  return (mark + 12 - turned) % 12;
}`],
      checks: [call('decode("phhw ph", 3)', 'meet me'), call('decode("abc", 1)', 'zab'), call('decode(encode("lazy dog", 25), 25)', 'lazy dog')],
      code: { decode: J`static String decode(String text, int by) {
  return encode(text, 26 - by);
}` },
      slips: [['26 - by', 'by'], ['26 - by', '-by'], ['26 - by', '25 - by']],
    },
    {
      title: 'Break a code',
      add: 'Write `crack(code, word)`. Try every shift from 1 to 25. Give back the first message with the word in it, or `no idea` if there’s none.',
      like: ['With only a few ways, a loop can try them all.', J`static int side(int area) {
  for (int s = 1; s <= 100; s++) {
    if (s * s == area) {
      return s;
    }
  }
  return -1;
}`],
      idea: 'Undo the code with each shift in turn. `contains` tells you if the word is in what comes out.',
      trace: ['The code is "dbc" and the word is "ab".', 'Undone by 1 it’s "cab", and "ab" is in there.', 'So "cab" comes back, and the other shifts are never tried.'],
      other: ['Finding a number that fits a lock with two rules:', J`static String open(int digits) {
  for (int n = 10; n < 100; n++) {
    if (n % 7 == 0 && n / 10 + n % 10 == digits) {
      return "try " + n;
    }
  }
  return "none fits";
}`],
      checks: [call('crack("phhw ph", "meet")', 'meet me'), call('crack("dbc", "ab")', 'cab'), call('crack("zzz", "cat")', 'no idea'), call('crack(encode("over there", 25), "over")', 'over there')],
      code: { crack: J`static String crack(String code, String word) {
  for (int by = 1; by <= 25; by++) {
    String text = decode(code, by);
    if (text.contains(word)) {
      return text;
    }
  }
  return "no idea";
}` },
      slips: [['by <= 25', 'by < 25'], ['decode(code, by)', 'decode(code, 1)'], ['by = 1; by <= 25; by++', 'by = 5; by <= 25; by++']],
    },
    {
      title: 'All of it',
      add: 'In `main`, print the message in code, then that code undone. Last, print what `crack` makes of `found`, which has the word “under” in it.',
      like: ['What one method gives back can go into another by way of a variable.', J`String word = "level";
String big = word.toUpperCase();
System.out.println(big);
System.out.println(big.toLowerCase());`],
      idea: 'Keep the coded message in a variable, so that you undo the very thing you printed.',
      trace: ['The message is shifted by 3 and printed.', 'Undoing that by 3 gives the message again.'],
      other: ['Packing something and unpacking it:', J`int minutes = 135;
String packed = (minutes / 60) + ":" + (minutes % 60);
System.out.println(packed);
int again = 2 * 60 + 15;
System.out.println(again);`],
      checks: [lines('phhw ph dw wkh gdp', 'meet me at the dam', 'the key is under the mat')],
      code: { main: J`String message = "meet me at the dam";
int shift = 3;
String found = "aol rlf pz bukly aol tha";
String code = encode(message, shift);
System.out.println(code);
System.out.println(decode(code, shift));
System.out.println(crack(found, "under"));` },
      slips: [['decode(code, shift)', 'decode(message, shift)'], ['"under"', '"Under"']],
    },
  ],
  yours: ['Shift the capital letters too.', 'Use a word as the key, so each letter has a shift of its own.', 'Count the letters in a long code, and guess that the most common one is e.'],
}

const WORDS: Program = {
  id: 'words', name: 'WordCounter', title: 'Word counter',
  does: 'Counts how often each word comes in a text, lists them in order, and names the one used most.',
  prints: J`a 1
and 1
bird 2
cat 1
dog 2
sang 1
saw 2
the 4
Most: the, 4 times`,
  imports: ['java.util.ArrayList', 'java.util.Collections', 'java.util.HashMap', 'java.util.List', 'java.util.Map'],
  start: { main: J`String text = "The cat saw the dog. The dog saw a bird, and the bird sang!";` },
  steps: [
    {
      title: 'Only the words',
      add: 'Write `tidy(text)`. It gives the text back in small letters, with everything but letters and spaces left out.',
      like: ['A `StringBuilder` grows a char at a time. `Character.isLetter` says if a char is a letter.', J`StringBuilder sign = new StringBuilder();
sign.append('O');
sign.append('K');
System.out.println(sign);
System.out.println(Character.isLetter('7'));
System.out.println("LOUD".toLowerCase());`],
      idea: 'Make it all small first. Then go through it and keep a sign only if it’s a letter or a space.',
      trace: ['The text is "Hi, You!"', 'In small letters it’s "hi, you!"', 'The comma and the ! are left out: "hi you".'],
      other: ['A phone number with only its digits and its plus:', J`static String number(String typed) {
  StringBuilder out = new StringBuilder();
  for (char c : typed.toCharArray()) {
    if (Character.isDigit(c) || c == '+') {
      out.append(c);
    }
  }
  return out.toString();
}`],
      checks: [call('tidy("Hi, You!")', 'hi you'), call('tidy("One. Two")', 'one two'), call('tidy("abc")', 'abc'), call('tidy("4 CATS")', ' cats')],
      code: { tidy: J`static String tidy(String text) {
  StringBuilder out = new StringBuilder();
  for (char c : text.toLowerCase().toCharArray()) {
    if (Character.isLetter(c) || c == ' ') {
      out.append(c);
    }
  }
  return out.toString();
}` },
      slips: [[" || c == ' '", ''], ['text.toLowerCase()', 'text'], ['Character.isLetter(c)', 'Character.isLetterOrDigit(c)']],
    },
    {
      title: 'Count them',
      add: 'Write `count(text)`. It gives back a map from each word to how often it comes: `Map<String, Integer>`. Tidy the text first, then `split(" ")` it. Two spaces in a row leave an empty word between them. Skip empty ones.',
      like: ['A map keeps a value under a key. `getOrDefault` has an answer ready for a key that isn’t there yet.', J`import java.util.HashMap;
import java.util.Map;

class Fruit {
  static int stock() {
    Map<String, Integer> box = new HashMap<>();
    box.put("pear", 3);
    box.put("pear", box.get("pear") + 2);
    return box.get("pear") + box.getOrDefault("fig", 0);
  }
}`],
      idea: 'For each word, look up how many there were so far. The first time there’s nothing, and that counts as 0. Put back one more.',
      trace: ['The words are the, cat, the.', 'the isn’t there yet, so it goes in with 1. So does cat.', 'the comes again: 1 was there, so 2 goes in.'],
      other: ['How many points each player has, from a list of who scored:', J`import java.util.HashMap;
import java.util.Map;

class Game {
  static Map<String, Integer> points(String[] scorers) {
    Map<String, Integer> all = new HashMap<>();
    for (String who : scorers) {
      int before = all.getOrDefault(who, 0);
      all.put(who, before + 3);
    }
    return all;
  }
}`],
      checks: [call('count("the cat the dog").get("the")', '2'), call('count("The cat. The dog!").get("the")', '2'), call('count("the cat the dog").size()', '3'), call('count("so so so").get("so")', '3'), call('count("one  two 3 four")', '{four=1, one=1, two=1}')],
      code: { count: J`static Map<String, Integer> count(String text) {
  Map<String, Integer> counts = new HashMap<>();
  for (String word : tidy(text).split(" ")) {
    if (!word.isEmpty()) {
      counts.put(word, counts.getOrDefault(word, 0) + 1);
    }
  }
  return counts;
}` },
      slips: [['counts.getOrDefault(word, 0) + 1', '1'], ['tidy(text)', 'text'], ['getOrDefault(word, 0)', 'getOrDefault(word, 1)'], ['!word.isEmpty()', 'word != null']],
    },
    {
      title: 'The one used most',
      add: 'Write `most(counts)`. It gives back the word with the highest count. If two are equal, either will do.',
      like: ['`keySet()` is all the keys, and a loop can go through them.', J`import java.util.HashMap;
import java.util.Map;

class Ages {
  static void show() {
    Map<String, Integer> ages = new HashMap<>();
    ages.put("Ana", 14);
    for (String name : ages.keySet()) {
      System.out.println(name + " is " + ages.get(name));
    }
  }
}`],
      idea: 'Keep the best word so far. Each time, compare counts, and change it only when the new one has more.',
      trace: ['cat has 2, and nothing has been seen before it, so cat is the best so far.', 'the has 4, more than cat’s 2, so now it’s the.', 'dog has 1, so nothing changes.'],
      other: ['The coldest town, from a map of temperatures:', J`import java.util.Map;

class Towns {
  static String coldest(Map<String, Integer> degrees) {
    String best = null;
    for (String town : degrees.keySet()) {
      if (best == null || degrees.get(town) < degrees.get(best)) {
        best = town;
      }
    }
    return best;
  }
}`],
      checks: [call('most(count("the cat the dog"))', 'the'), call('most(count("one two two three three three"))', 'three'), call('most(count("alone"))', 'alone'), call('most(count("a robot and a dog and a cat"))', 'a')],
      code: { most: J`static String most(Map<String, Integer> counts) {
  String best = "";
  for (String word : counts.keySet()) {
    if (counts.get(word) > counts.getOrDefault(best, 0)) {
      best = word;
    }
  }
  return best;
}` },
      slips: [['counts.get(word) > counts.getOrDefault(best, 0)', 'counts.get(word) < counts.getOrDefault(best, 99)'], ['if (counts.get(word) > counts.getOrDefault(best, 0))', 'if (word.length() > best.length())']],
    },
    {
      title: 'The list',
      add: 'In `main`, count the text. Print every word with its count, in order from a to z, then `Most: the, 4 times`.',
      like: ['A map has no order. A list of its keys can be sorted.', J`import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

class Names {
  static void show() {
    List<String> names = new ArrayList<>();
    names.add("Theo");
    names.add("Bea");
    Collections.sort(names);
    System.out.println(names);
  }
}`],
      idea: 'Make a list out of the map’s keys, sort that, and go through it. The map still knows the counts.',
      trace: ['The keys come out in some order: the, cat, a and so on.', 'Sorted, it’s a, and, bird, cat and so on.', 'For each, the map is asked how many.'],
      other: ['Prices from a map, in order of the names:', J`import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

class Menu {
  static void show(Map<String, Double> prices) {
    List<String> dishes = new ArrayList<>(prices.keySet());
    Collections.sort(dishes);
    for (String dish : dishes) {
      System.out.println(dish + ": " + prices.get(dish));
    }
  }
}`],
      checks: [lines('a 1', 'and 1', 'bird 2', 'cat 1', 'dog 2', 'sang 1', 'saw 2', 'the 4', 'Most: the, 4 times')],
      code: { main: J`String text = "The cat saw the dog. The dog saw a bird, and the bird sang!";
Map<String, Integer> counts = count(text);
List<String> words = new ArrayList<>(counts.keySet());
Collections.sort(words);
for (String word : words) {
  System.out.println(word + " " + counts.get(word));
}
String top = most(counts);
System.out.println("Most: " + top + ", " + counts.get(top) + " times");` },
      slips: [['Collections.sort(words)', 'Collections.reverse(words)'], ['" times"', '" time"']],
    },
  ],
  yours: ['Leave out small words, like the and a.', 'List them by count, the most common first.', 'Draw a bar of stars after each word.'],
}

const STARS: Program = {
  id: 'stars', name: 'StarChart', title: 'Bar chart in stars',
  does: 'Draws a bar chart in stars of how many steps someone walked each day. The biggest day is always 20 stars long.',
  prints: J`Mon  ******** 4200
Tue  **************** 8100
Wed  ************ 6050
Thu  ******************** 10000
Fri  ******* 3900`,
  start: { main: J`String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri"};
int[] steps = {4200, 8100, 6050, 10000, 3900};` },
  steps: [
    {
      title: 'A bar',
      add: 'Write `bar(n)`. It gives back text with that many stars.',
      like: ['Text can start empty and grow in a loop.', J`String train = "";
for (int car = 1; car <= 3; car++) {
  train += "[" + car + "]";
}
System.out.println(train);`],
      idea: 'The loop goes around once for each star. With 0 it never goes around, and the text stays empty.',
      trace: ['n is 3, and the text is empty.', 'After each round it’s one star longer.', 'After three rounds it stops.'],
      other: ['A fence with so many posts, and a rail between:', J`static String fence(int posts) {
  String out = "|";
  for (int i = 1; i < posts; i++) {
    out += "==|";
  }
  return out;
}`],
      checks: [call('bar(3)', '***'), call('bar(1)', '*'), call('bar(0)', ''), call('bar(20)', '********************')],
      code: { bar: J`static String bar(int n) {
  String stars = "";
  for (int i = 0; i < n; i++) {
    stars += "*";
  }
  return stars;
}` },
      slips: [['i < n', 'i <= n'], ['stars += "*"', 'stars = "*"']],
    },
    {
      title: 'The biggest',
      add: 'Write `biggest(values)`. It gives back the biggest number in an array of ints.',
      like: ['`Math.max` gives back the bigger of two.', J`int a = Math.max(4, 9);
int b = Math.max(a, 7);
System.out.println(b);`],
      idea: 'Start from the first number. Go through them all, and keep the bigger one each time.',
      trace: ['The values are 3, 8, 5. The biggest so far is 3.', '8 is bigger, so it’s 8 now.', '5 isn’t, so 8 is given back.'],
      other: ['The shortest wait in a list:', J`static int shortest(int[] waits) {
  int least = waits[0];
  for (int w : waits) {
    if (w < least) {
      least = w;
    }
  }
  return least;
}`],
      checks: [call('biggest(new int[]{3, 8, 5})', '8'), call('biggest(new int[]{2, 9})', '9'), call('biggest(new int[]{7})', '7'), call('biggest(new int[]{-4, -2, -9})', '-2')],
      code: { biggest: J`static int biggest(int[] values) {
  int most = values[0];
  for (int i = 1; i < values.length; i++) {
    most = Math.max(most, values[i]);
  }
  return most;
}` },
      slips: [['int most = values[0]', 'int most = 0'], ['Math.max(most, values[i])', 'values[i]'], ['i < values.length', 'i < values.length - 1']],
    },
    {
      title: 'One row',
      add: 'Write `row(name, value, most)`. It gives back the name in 5 places, the bar, a space and the value. A value as big as `most` gets 20 stars, half of it gets 10. Drop any part of a star.',
      like: ['To shrink a number to a smaller scale: multiply first, then divide.', J`int points = 45;
int outOf = 60;
int percent = points * 100 / outOf;
System.out.println(percent);`],
      idea: '20 stars stand for `most`. So take 20 for the value too, and divide by `most` last: with ints, dividing first throws nearly everything away.',
      trace: ['The value is 4200 and most is 10000.', '4200 times 20 is 84000.', 'Divided by 10000 that’s 8, since the rest is cut off.'],
      other: ['How far along a 40-step bar a download is:', J`static String loaded(String file, int done, int size) {
  int marks = done * 40 / size;
  return String.format("%-8s%d of 40", file, marks);
}`],
      checks: [call('row("Mon", 4200, 10000)', 'Mon  ******** 4200'), call('row("Thu", 50, 50)', 'Thu  ******************** 50'), call('row("Fri", 25, 50)', 'Fri  ********** 25'), call('row("Fri", 3900, 10000)', 'Fri  ******* 3900')],
      code: { row: J`static String row(String name, int value, int most) {
  int stars = value * 20 / most;
  return String.format("%-5s%s %d", name, bar(stars), value);
}` },
      slips: [['value * 20 / most', 'value / most * 20'], ['value * 20 / most', 'value / 20'], ['value * 20 / most', '(int) Math.round(value * 20.0 / most)'], ['%-5s', '%s ']],
    },
    {
      title: 'The chart',
      add: 'In `main`, print a row for every day.',
      like: ['Work a thing out once, before the loop, if every round needs it.', J`int[] marks = {7, 9, 4};
int first = marks[0];
for (int i = 0; i < marks.length; i++) {
  System.out.println(marks[i] - first);
}`],
      idea: 'Every row has to be drawn against the same biggest day, so find that first.',
      trace: ['The biggest of the five is 10000.', 'Mon gets 8 stars, Tue 16, and so on.'],
      other: ['Each runner’s gap to the fastest:', J`String[] who = {"Ana", "Bo"};
int[] secs = {62, 58};
int fastest = Math.min(secs[0], secs[1]);
for (int i = 0; i < who.length; i++) {
  System.out.println(who[i] + " +" + (secs[i] - fastest));
}`],
      checks: [lines('Mon  ******** 4200', 'Tue  **************** 8100', 'Wed  ************ 6050', 'Thu  ******************** 10000', 'Fri  ******* 3900')],
      code: { main: J`String[] days = {"Mon", "Tue", "Wed", "Thu", "Fri"};
int[] steps = {4200, 8100, 6050, 10000, 3900};
int most = biggest(steps);
for (int i = 0; i < days.length; i++) {
  System.out.println(row(days[i], steps[i], most));
}` },
      slips: [['int most = biggest(steps)', 'int most = steps[0]'], ['i < days.length', 'i < most / 5000']],
    },
  ],
  yours: ['Mark the biggest day with an arrow.', 'Print the average under the chart.', 'Stand the bars up, one row of stars at a time.'],
}

const BINARY: Program = {
  id: 'binary', name: 'BaseTwo', title: 'Binary and back',
  does: 'Turns whole numbers into ones and zeros by hand, lines them up to 8 places, and turns them back.',
  prints: J`5 is 00000101, and back it is 5
12 is 00001100, and back it is 12
255 is 11111111, and back it is 255`,
  start: { main: J`int[] numbers = {5, 12, 255};` },
  steps: [
    {
      title: 'Into ones and zeros',
      add: 'Write `toBinary(n)`. It turns an int into a String of ones and zeros. For 0 it’s `"0"`. Do it with % and /, not with one of Java’s own methods.',
      like: ['% 10 gives the last digit of a number, and / 10 drops it.', J`int n = 472;
System.out.println(n % 10);
n = n / 10;
System.out.println(n);`],
      idea: 'In base two, % 2 gives the last digit and / 2 drops it. The digits come out last one first, so each new one goes in front.',
      trace: ['n is 6. 6 % 2 is 0, and 6 / 2 is 3.', '3 % 2 is 1, in front of the 0: "10". 3 / 2 is 1.', '1 % 2 is 1, in front again: "110". Then n is 0, and it stops.'],
      other: ['A number’s digits with a dot between each, in the same way:', J`static String dotted(int n) {
  String out = "";
  while (n > 0) {
    out = "." + n % 10 + out;
    n = n / 10;
  }
  return out;
}`],
      checks: [call('toBinary(6)', '110'), call('toBinary(1)', '1'), call('toBinary(0)', '0'), call('toBinary(255)', '11111111'), call('toBinary(12)', '1100')],
      code: { toBinary: J`static String toBinary(int n) {
  if (n == 0) {
    return "0";
  }
  String bits = "";
  while (n > 0) {
    bits = n % 2 + bits;
    n = n / 2;
  }
  return bits;
}` },
      slips: [['bits = n % 2 + bits', 'bits = bits + n % 2'], ['  if (n == 0) {\n    return "0";\n  }\n', ''], ['n > 0', 'n > 1']],
    },
    {
      title: 'Back again',
      add: 'Write `fromBinary(bits)`. It takes a String of ones and zeros and gives back the int, with a loop of your own.',
      like: ['Hours into seconds: each step multiplies what there is so far, then adds the new part.', J`int hours = 2;
int minutes = hours * 60 + 35;
int seconds = minutes * 60 + 10;
System.out.println(seconds);`],
      idea: 'Every new digit doubles what came before it. A 1 then adds one more.',
      trace: ['The bits are "110", and the value is 0.', '1: twice 0, and 1, is 1.', '1: twice 1, and 1, is 3. Then 0: twice 3 is 6.'],
      other: ['Reading a number in base five:', J`static int fromFive(String digits) {
  int sum = 0;
  for (int i = 0; i < digits.length(); i++) {
    int d = digits.charAt(i) - '0';
    sum = sum * 5 + d;
  }
  return sum;
}`],
      checks: [call('fromBinary("110")', '6'), call('fromBinary("0")', '0'), call('fromBinary("00000101")', '5'), call('fromBinary("11111111")', '255')],
      code: { fromBinary: J`static int fromBinary(String bits) {
  int value = 0;
  for (char c : bits.toCharArray()) {
    value = value * 2;
    if (c == '1') {
      value++;
    }
  }
  return value;
}` },
      slips: [['value = value * 2', 'value = value * 10'], ["c == '1'", "c == '0'"], ['    value = value * 2;\n', '']],
    },
    {
      title: 'Line them up',
      add: 'Write `pad(bits, width)`. It puts zeros in front until the text is that wide. Text that’s wide enough stays as it is.',
      like: ['A `while` goes on for as long as its question is true.', J`String rope = "=";
while (rope.length() < 6) {
  rope = rope + "=";
}
System.out.println(rope);`],
      idea: 'Ask how long it is each time around, since it grows. The zeros go in front, not behind.',
      trace: ['The bits are "101" and the width is 5.', '3 is less than 5: "0101". 4 is less than 5: "00101".', '5 isn’t less than 5, so it stops.'],
      other: ['A name with dots after it, up to a width:', J`static String dots(String name, int width) {
  while (name.length() < width) {
    name += ".";
  }
  return name;
}`],
      checks: [call('pad("101", 5)', '00101'), call('pad("101", 3)', '101'), call('pad("10101", 3)', '10101'), call('pad("", 2)', '00')],
      code: { pad: J`static String pad(String bits, int width) {
  while (bits.length() < width) {
    bits = "0" + bits;
  }
  return bits;
}` },
      slips: [['bits = "0" + bits', 'bits = bits + "0"'], ['bits.length() < width', 'bits.length() <= width'], ['while', 'if']],
    },
    {
      title: 'Each number',
      add: 'In `main`, print a line for each number: `5 is 00000101, and back it is 5`. Work the last part out from the ones and zeros.',
      like: ['Going there and back is a good way to test two methods at once.', J`String word = "stop";
String up = word.toUpperCase();
System.out.println(up + ", and back " + up.toLowerCase());`],
      idea: 'Three calls, each with what the one before gave back. Printing the number itself at the end would prove nothing.',
      trace: ['5 becomes 101, then 00000101 with 8 places.', 'Read back, the zeros in front change nothing: 5.'],
      other: ['Minutes as hours and minutes, and back again:', J`int[] waits = {75, 130};
for (int w : waits) {
  int h = w / 60;
  int m = w % 60;
  System.out.println(w + " is " + h + " h " + m + ", and back " + (h * 60 + m));
}`],
      checks: [lines('5 is 00000101, and back it is 5', '12 is 00001100, and back it is 12', '255 is 11111111, and back it is 255')],
      code: { main: J`int[] numbers = {5, 12, 255};
for (int n : numbers) {
  String bits = pad(toBinary(n), 8);
  System.out.println(n + " is " + bits + ", and back it is " + fromBinary(bits));
}` },
      slips: [['pad(toBinary(n), 8)', 'toBinary(n)'], ['fromBinary(bits)', 'bits']],
    },
  ],
  yours: ['Add two numbers in ones and zeros, carrying as you go.', 'Do it in base sixteen, where ten is A.', 'Say no to text with anything but 0 and 1 in it.'],
}

const TODO: Program = {
  id: 'todo', name: 'ToDo', title: 'To-do list that sorts',
  does: 'Keeps a list of things to do, puts the ones due first at the top, crosses one off, and says how much time is left.',
  prints: J`[x] Email the coach (5 min, day 1)
[ ] Pack the bag (15 min, day 1)
[ ] Science poster (40 min, day 3)
[ ] Fix the bike (30 min, day 5)
85 minutes to go`,
  imports: ['java.util.ArrayList', 'java.util.List'],
  start: { main: J`String[] names = {"Science poster", "Pack the bag", "Fix the bike", "Email the coach"};
int[] minutes = {40, 15, 30, 5};
int[] days = {3, 1, 5, 1};` },
  steps: [
    {
      title: 'One task',
      add: 'Below the class, write a class `Task`. Its constructor takes a name, the minutes and the day it’s due. Its `toString` gives back `Pack the bag (15 min, day 1)`.',
      like: ['A class keeps values together. `toString` is how one looks when it’s printed.', J`class Seat {
  String row;
  int number;

  Seat(String row, int number) {
    this.row = row;
    this.number = number;
  }

  public String toString() {
    return "Seat " + row + number;
  }
}`],
      idea: 'Three fields, a constructor that fills them, and a method that joins them into text. `this.name` is the field, and `name` is what was handed over.',
      trace: ['`new Task("Nap", 20, 2)` fills the three fields.', 'Printing it asks for its toString.', 'That joins them: Nap (20 min, day 2).'],
      other: ['A coin with a name and a value:', J`class Coin {
  String name;
  int cents;

  Coin(String name, int cents) {
    this.name = name;
    this.cents = cents;
  }

  public String toString() {
    return name + ", worth " + cents;
  }
}`],
      checks: [call('new Task("Pack the bag", 15, 1)', 'Pack the bag (15 min, day 1)'), call('new Task("Nap", 20, 2)', 'Nap (20 min, day 2)')],
      code: { '+Task': J`class Task {
  String name;
  int minutes;
  int day;

  Task(String name, int minutes, int day) {
    this.name = name;
    this.minutes = minutes;
    this.day = day;
  }

  public String toString() {
    return name + " (" + minutes + " min, day " + day + ")";
  }
}` },
      slips: [['this.day = day', 'day = day'], ['this.minutes = minutes', 'this.minutes = day'], ['" (" + minutes', '" (" + day']],
    },
    {
      title: 'What’s first',
      add: 'Write `sort(tasks)`, with a `List<Task>`. It puts the list in order of the day. On the same day, the shorter one goes first.',
      like: ['A list’s `sort` takes a rule for two of its things: below 0 means the first one goes first.', J`import java.util.ArrayList;
import java.util.List;

class Words {
  static void show() {
    List<String> words = new ArrayList<>();
    words.add("sail");
    words.add("up");
    words.sort((a, b) -> a.length() - b.length());
    System.out.println(words);
  }
}`],
      idea: 'Compare the days first. Only when they’re equal do the minutes count.',
      trace: ['Two tasks: day 3, and day 1. 3 minus 1 is above 0, so the second goes first.', 'Two on day 1, with 15 and 5 minutes. The days are equal.', '15 minus 5 is above 0, so the one with 5 goes first.'],
      other: ['Runners by laps, and by name where the laps are equal:', J`import java.util.List;

class Race {
  static class Runner { String name; int laps; }

  static void order(List<Runner> all) {
    all.sort((a, b) -> {
      if (a.laps != b.laps) {
        return b.laps - a.laps;
      }
      return a.name.compareTo(b.name);
    });
  }
}`],
      checks: [
        runs('List<Task> t = new ArrayList<>(); t.add(new Task("C", 5, 3)); t.add(new Task("A", 9, 1)); t.add(new Task("B", 1, 2)); sort(t); System.out.println(t);', '[A (9 min, day 1), B (1 min, day 2), C (5 min, day 3)]', 'Tasks due on days 3, 1 and 2'),
        runs('List<Task> t = new ArrayList<>(); t.add(new Task("Long", 30, 1)); t.add(new Task("Short", 5, 1)); sort(t); System.out.println(t);', '[Short (5 min, day 1), Long (30 min, day 1)]', 'Two on the same day, 30 minutes and 5'),
      ],
      code: { sort: J`static void sort(List<Task> tasks) {
  tasks.sort((a, b) -> {
    if (a.day != b.day) {
      return a.day - b.day;
    }
    return a.minutes - b.minutes;
  });
}` },
      slips: [['return a.minutes - b.minutes', 'return 0'], ['return a.day - b.day', 'return b.day - a.day'], ['a.minutes - b.minutes', 'b.minutes - a.minutes']],
    },
    {
      title: 'Cross one off',
      add: 'Give `Task` a field `boolean done`. Then write `finish(tasks, name)`: it marks the task with that name as done and gives back true, or false if there’s none.',
      like: ['A boolean field starts as false. Other code can change it with a dot.', J`class Lamp {
  boolean lit;

  static boolean light() {
    Lamp a = new Lamp();
    a.lit = true;
    return a.lit;
  }
}`],
      idea: 'Go through the list until a name `equals` the one you’re after. Changing the task changes the one in the list, since it’s the same object.',
      trace: ['The name is "Nap". The first task is called Email, so it goes on.', 'The second is called Nap. Its done becomes true, and true is given back.'],
      other: ['Locking the door with a certain number:', J`import java.util.List;

class Doors {
  static class Door { int number; boolean locked; }

  static boolean lock(List<Door> doors, int number) {
    for (Door d : doors) {
      if (d.number == number) {
        d.locked = true;
        return true;
      }
    }
    return false;
  }
}`],
      checks: [
        runs('List<Task> t = new ArrayList<>(); t.add(new Task("Email", 5, 1)); t.add(new Task("Nap", 20, 2)); System.out.println(finish(t, "Nap")); System.out.println(t.get(0).done + " " + t.get(1).done);', 'true\nfalse true', 'Finish Nap, out of Email and Nap'),
        runs('List<Task> t = new ArrayList<>(); t.add(new Task("Email", 5, 1)); System.out.println(finish(t, "Swim")); System.out.println(t.get(0).done);', 'false\nfalse', 'Finish Swim, which isn’t in the list'),
        runs('List<Task> t = new ArrayList<>(); t.add(new Task("Nap", 20, 2)); System.out.println(finish(t, new String("Nap")));', 'true', 'The same name, in another piece of text'),
      ],
      code: {
        '+Task': J`class Task {
  String name;
  int minutes;
  int day;
  boolean done;

  Task(String name, int minutes, int day) {
    this.name = name;
    this.minutes = minutes;
    this.day = day;
  }

  public String toString() {
    return name + " (" + minutes + " min, day " + day + ")";
  }
}`,
        finish: J`static boolean finish(List<Task> tasks, String name) {
  for (Task t : tasks) {
    if (t.name.equals(name)) {
      t.done = true;
      return true;
    }
  }
  return false;
}`,
      },
      slips: [['t.name.equals(name)', 't.name == name'], ['      t.done = true;\n', ''], ['  return false;', '  return true;']],
    },
    {
      title: 'The list',
      add: 'In `main`, make a task from each place in the arrays, and sort them. Finish `Email the coach`. Print each with `[x]` or `[ ]` in front. Last, `85 minutes to go`: the minutes of everything not done.',
      like: ['An array of parts becomes a list of objects in one loop.', J`import java.util.ArrayList;
import java.util.List;

class Rooms {
  static List<String> make(int[] numbers) {
    List<String> rooms = new ArrayList<>();
    for (int n : numbers) {
      rooms.add("Room " + n);
    }
    return rooms;
  }
}`],
      idea: 'Four jobs, one after the other: fill the list, sort it, finish one, go through it. Only a task that isn’t done adds its minutes.',
      trace: ['Email is done, so it gets [x] and adds nothing.', 'The others add 15, 40 and 30.', 'That’s 85.'],
      other: ['Seats with a mark for the taken ones, and how many are free:', J`boolean[] taken = {true, false, false};
int free = 0;
for (int i = 0; i < taken.length; i++) {
  System.out.println((taken[i] ? "(o)" : "( )") + " seat " + i);
  if (!taken[i]) {
    free++;
  }
}
System.out.println(free + " free");`],
      checks: [lines('[x] Email the coach (5 min, day 1)', '[ ] Pack the bag (15 min, day 1)', '[ ] Science poster (40 min, day 3)', '[ ] Fix the bike (30 min, day 5)', '85 minutes to go')],
      code: { main: J`String[] names = {"Science poster", "Pack the bag", "Fix the bike", "Email the coach"};
int[] minutes = {40, 15, 30, 5};
int[] days = {3, 1, 5, 1};
List<Task> tasks = new ArrayList<>();
for (int i = 0; i < names.length; i++) {
  tasks.add(new Task(names[i], minutes[i], days[i]));
}
sort(tasks);
finish(tasks, "Email the coach");
int left = 0;
for (Task t : tasks) {
  System.out.println((t.done ? "[x] " : "[ ] ") + t);
  if (!t.done) {
    left += t.minutes;
  }
}
System.out.println(left + " minutes to go");` },
      slips: [['  if (!t.done) {\n    left += t.minutes;\n  }', '  left += t.minutes;'], ['sort(tasks);\n', ''], ['t.done ? "[x] " : "[ ] "', 't.done ? "[ ] " : "[x] "']],
    },
  ],
  yours: ['Say which one to do first when you have only 20 minutes.', 'Print a heading before each new day.', 'Add a task that comes back every week.'],
}

export const WORDS_AND_NUMBERS: readonly Program[] = [SECRET, WORDS, STARS, BINARY, TODO]
