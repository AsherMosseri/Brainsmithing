// Programs that remember: an account, a quiz, a place to walk around in, and
// dice with every outcome counted.

import { call, given, J, lines, runs, type Program } from '../kit.ts'

const BANK: Program = {
  id: 'bank', name: 'Bank', title: 'A bank that says no',
  does: 'Keeps money in an account. It takes what’s put in, says no when more is asked for than there is, and moves money between two accounts.',
  prints: J`+50: 50 in the account
-80: no, there is only 50
-20: 30 in the account
+15: 45 in the account
Moved 40: Ana has 5, Bo has 40`,
  start: { main: J`int[] moves = {50, -80, -20, 15};` },
  steps: [
    {
      title: 'Money in',
      add: 'Below the class, write a class `Account`. It starts with nothing in it. `deposit(amount)` puts dollars in, as an int, and `getBalance()` gives back how much there is.',
      like: ['`private` keeps a field to its own class. Others can only use the methods.', J`class Counter {
  private int clicks;

  void click() {
    clicks++;
  }

  int getClicks() {
    return clicks;
  }
}`],
      idea: 'One private field for the balance. An int field starts at 0 by itself, so it needs no constructor.',
      trace: ['A new account has 0.', 'deposit(30) makes it 30. deposit(20) makes it 50.', 'getBalance() gives back 50 and changes nothing.'],
      other: ['A tank that can be filled and looked at:', J`class Tank {
  private double liters;

  void pour(double more) {
    liters += more;
  }

  double getLiters() {
    return liters;
  }
}`],
      checks: [
        runs('Account a = new Account(); System.out.println(a.getBalance()); a.deposit(30); a.deposit(20); System.out.println(a.getBalance());', '0\n50', 'A new account, then 30 in and 20 in'),
        runs('Account a = new Account(); Account b = new Account(); a.deposit(5); System.out.println(b.getBalance());', '0', 'Two accounts, and 5 into the first. This is the second'),
      ],
      code: { '+Account': J`class Account {
  private int balance;

  void deposit(int amount) {
    balance += amount;
  }

  int getBalance() {
    return balance;
  }
}` },
      slips: [['balance += amount', 'balance = amount'], ['private int balance', 'private static int balance']],
    },
    {
      title: 'Saying no',
      add: 'Give `Account` a method `withdraw(amount)`. When there’s enough, it takes the money out and gives back true. When there isn’t, nothing changes and it gives back false.',
      like: ['A method can change something, and say if it did.', J`class Shelf {
  private int books = 8;

  boolean add(int more) {
    if (books + more > 10) {
      return false;
    }
    books += more;
    return true;
  }
}`],
      idea: 'Ask first, take after. When the answer is no, leave before anything has changed.',
      trace: ['There’s 50 in it.', 'withdraw(80): 80 is more than 50, so false, and it stays 50.', 'withdraw(50): that’s all of it, which is fine. Now it’s 0.'],
      other: ['A bus that lets people on only while there are seats:', J`class Bus {
  private int free = 40;

  boolean board(int people) {
    if (people > free) {
      return false;
    }
    free -= people;
    return true;
  }
}`],
      checks: [
        runs('Account a = new Account(); a.deposit(50); System.out.println(a.withdraw(80)); System.out.println(a.getBalance());', 'false\n50', '50 in, then 80 out'),
        runs('Account a = new Account(); a.deposit(50); System.out.println(a.withdraw(20)); System.out.println(a.getBalance());', 'true\n30', '50 in, then 20 out'),
        runs('Account a = new Account(); a.deposit(50); System.out.println(a.withdraw(50)); System.out.println(a.getBalance());', 'true\n0', '50 in, then all 50 out'),
      ],
      code: { '+Account': J`class Account {
  private int balance;

  void deposit(int amount) {
    balance += amount;
  }

  boolean withdraw(int amount) {
    if (amount > balance) {
      return false;
    }
    balance -= amount;
    return true;
  }

  int getBalance() {
    return balance;
  }
}` },
      slips: [['amount > balance', 'amount >= balance'], ['    if (amount > balance) {\n      return false;\n    }\n    balance -= amount;\n    return true;', '    balance -= amount;\n    return balance >= 0;'], ['balance -= amount', 'balance = amount']],
    },
    {
      title: 'No tricks',
      add: 'Taking out -10 would put money in. Let `deposit` and `withdraw` throw an `IllegalArgumentException` when the amount is 0 or less, with the message `above 0 only`.',
      like: ['`throw` stops a method that was handed something that makes no sense.', J`static int area(int side) {
  if (side < 0) {
    throw new IllegalArgumentException("no such side");
  }
  return side * side;
}`],
      idea: 'Saying no with false is for someone who asked for too much. An error is for a call that makes no sense.',
      trace: ['withdraw(-10): it’s below 1, so the error is thrown.', 'Nothing after the throw runs, so the balance is as it was.'],
      other: ['A thermostat that won’t be set to nonsense:', J`class Thermostat {
  private int degrees = 20;

  void set(int to) {
    if (to < 5 || to > 30) {
      throw new IllegalArgumentException("5 to 30");
    }
    degrees = to;
  }
}`],
      checks: [
        runs('Account a = new Account(); a.deposit(50); try { a.withdraw(-10); System.out.println("it went through"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); } System.out.println(a.getBalance());', 'above 0 only\n50', '50 in, then -10 out'),
        runs('Account a = new Account(); try { a.deposit(0); System.out.println("it went through"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }', 'above 0 only', '0 in'),
        runs('Account a = new Account(); a.deposit(1); System.out.println(a.withdraw(2) + " " + a.getBalance()); System.out.println(a.withdraw(1) + " " + a.getBalance());', 'false 1\ntrue 0', '1 in, then 2 out, then 1 out'),
      ],
      code: { '+Account': J`class Account {
  private int balance;

  void deposit(int amount) {
    check(amount);
    balance += amount;
  }

  boolean withdraw(int amount) {
    check(amount);
    if (amount > balance) {
      return false;
    }
    balance -= amount;
    return true;
  }

  int getBalance() {
    return balance;
  }

  private void check(int amount) {
    if (amount <= 0) {
      throw new IllegalArgumentException("above 0 only");
    }
  }
}` },
      slips: [['amount <= 0', 'amount < 0'], ['boolean withdraw(int amount) {\n    check(amount);', 'boolean withdraw(int amount) {'], ['"above 0 only"', '"Above 0 only"']],
    },
    {
      title: 'From one to the other',
      add: 'Write `transfer(from, to, amount)` beside `main`, for two accounts, with `static` in front. It moves the money and gives back true, or changes nothing and gives back false.',
      like: ['What a method gives back can be the question of an `if`.', J`static String find(String text, String word) {
  if (text.contains(word)) {
    return "there it is";
  }
  return "not in here";
}`],
      idea: 'Take it out first. Only if that worked does it go in on the other side, or money would come from nowhere.',
      trace: ['Ana has 45 and Bo has 0. 40 goes over.', 'Taking 40 out of Ana works, so Bo gets 40.', 'For 90 it doesn’t work, and Bo gets nothing.'],
      other: ['Pouring from one jug to another, only when there’s enough in the first:', J`static class Jug { int cups; }

static boolean pour(Jug a, Jug b, int cups) {
  if (a.cups < cups) {
    return false;
  }
  a.cups -= cups;
  b.cups += cups;
  return true;
}`],
      checks: [
        runs('Account a = new Account(); Account b = new Account(); a.deposit(45); System.out.println(transfer(a, b, 40)); System.out.println(a.getBalance() + " " + b.getBalance());', 'true\n5 40', '45 in the first, then 40 over to the second'),
        runs('Account a = new Account(); Account b = new Account(); a.deposit(45); System.out.println(transfer(a, b, 90)); System.out.println(a.getBalance() + " " + b.getBalance());', 'false\n45 0', '45 in the first, then 90 over to the second'),
      ],
      code: { transfer: J`static boolean transfer(Account from, Account to, int amount) {
  if (from.withdraw(amount)) {
    to.deposit(amount);
    return true;
  }
  return false;
}` },
      slips: [['  if (from.withdraw(amount)) {\n    to.deposit(amount);\n    return true;\n  }\n  return false;', '  to.deposit(amount);\n  return from.withdraw(amount);'], ['to.deposit(amount)', 'from.deposit(amount)']],
    },
    {
      title: 'A day at the bank',
      add: 'In `main`, go through the moves: above 0 is in, below 0 is out. Print a line for each, like the ones here. Then move 40 to a second account, and print both.',
      like: ['A minus in front turns a number around.', J`int[] changes = {4, -7};
for (int c : changes) {
  if (c < 0) {
    System.out.println("down " + -c);
  } else {
    System.out.println("up +" + c);
  }
}`],
      idea: 'One account for all the moves. A move below 0 has to be turned around before it goes to `withdraw`.',
      trace: ['+50 goes in: 50.', '-80 turns into 80 out, which is too much: it says no.', '-20 turns into 20 out: 30. Then +15 makes 45.'],
      other: ['An elevator with a list of floors up and down, that never goes below 0:', J`int floor = 2;
int[] rides = {3, -9, -1};
for (int ride : rides) {
  if (floor + ride < 0) {
    System.out.println(ride + ": stays at " + floor);
  } else {
    floor += ride;
    System.out.println(ride + ": now at " + floor);
  }
}`],
      checks: [lines('+50: 50 in the account', '-80: no, there is only 50', '-20: 30 in the account', '+15: 45 in the account', 'Moved 40: Ana has 5, Bo has 40')],
      code: { main: J`int[] moves = {50, -80, -20, 15};
Account ana = new Account();
Account bo = new Account();
for (int move : moves) {
  boolean fine = true;
  if (move > 0) {
    ana.deposit(move);
  } else {
    fine = ana.withdraw(-move);
  }
  String sign = move > 0 ? "+" : "";
  if (fine) {
    System.out.println(sign + move + ": " + ana.getBalance() + " in the account");
  } else {
    System.out.println(move + ": no, there is only " + ana.getBalance());
  }
}
if (transfer(ana, bo, 40)) {
  System.out.println("Moved 40: Ana has " + ana.getBalance() + ", Bo has " + bo.getBalance());
}` },
      slips: [['ana.withdraw(-move)', 'ana.withdraw(move)'], ['transfer(ana, bo, 40)', 'transfer(bo, ana, 40)']],
    },
  ],
  yours: ['Keep a list of everything that happened, and print it.', 'Add 2 percent once a month.', 'Let an account go down to -20, and no further.'],
}

const QUIZ: Program = {
  id: 'quiz', name: 'Quiz', title: 'A quiz that remembers',
  does: 'Asks a list of questions, checks the answers it’s given, and asks the missed ones again.',
  prints: J`Capital of Peru? Lima. Yes.
Largest planet? Saturn. It is Jupiter.
Legs on a spider? 8. Yes.
Frozen water? snow. It is ice.
Again: 2
Largest planet? jupiter. Yes.
Frozen water? Ice. Yes.
All of them now.`,
  imports: ['java.util.ArrayList', 'java.util.List'],
  start: {
    top: J`static final String[] QUESTIONS = {"Capital of Peru", "Largest planet", "Legs on a spider", "Frozen water"};
static final String[] ANSWERS = {"Lima", "Jupiter", "8", "ice"};`,
    main: J`String[] first = {"Lima", "Saturn", "8", "snow"};
String[] second = {"jupiter", "Ice"};`,
  },
  steps: [
    {
      title: 'Is it right?',
      add: 'Write `right(given, answer)`, with two Strings. It gives back true when they’re the same. Capitals and spaces at either end make no difference.',
      like: ['`trim` drops the spaces at both ends. `equalsIgnoreCase` compares without minding capitals.', J`String typed = "  Red ";
System.out.println("[" + typed.trim() + "]");
System.out.println("RED".equalsIgnoreCase("red"));`],
      idea: 'Clean up what was given, then compare it in the way that doesn’t mind capitals.',
      trace: ['What’s given is " lima ", and the answer is "Lima".', 'Without the spaces it’s "lima".', 'Only the capital differs, so it’s true.'],
      other: ['Whether two teams chose the same name:', J`static boolean taken(String wish, String team) {
  String clean = wish.trim().toLowerCase();
  return clean.equals(team.toLowerCase());
}`],
      checks: [call('right("Lima", "Lima")', 'true'), call('right(" lima ", "Lima")', 'true'), call('right("Cusco", "Lima")', 'false'), call('right("", "8")', 'false')],
      code: { right: J`static boolean right(String given, String answer) {
  return given.trim().equalsIgnoreCase(answer);
}` },
      slips: [['equalsIgnoreCase', 'equals'], ['given.trim()', 'given']],
    },
    {
      title: 'Ask one',
      add: 'Write `ask(number, given)`: the number of a question, and what was answered. It prints `Capital of Peru? Lima. Yes.` If it isn’t right, it ends with `It is Lima.` in place of `Yes.` It gives back whether it was right.',
      like: ['A method can print something and give something back too.', J`static final String[] DOORS = {"red", "blue"};

static boolean knock(int number, boolean home) {
  System.out.println("Knock on the " + DOORS[number] + " door");
  return home;
}`],
      idea: 'Work out whether it’s right once, and keep it. The end of the line goes by it, and so does what you give back.',
      trace: ['Question 1 is Largest planet, and Saturn was given.', 'That isn’t Jupiter, so the line ends with: It is Jupiter.', 'false is given back.'],
      other: ['Weighing a bag against its limit, out loud:', J`static final int[] LIMITS = {20, 8};

static boolean weigh(int number, int kilos) {
  boolean fine = kilos <= LIMITS[number];
  System.out.println("Bag " + number + ": " + (fine ? "go on" : "too heavy"));
  return fine;
}`],
      checks: [
        runs('System.out.println(ask(0, "Lima"));', 'Capital of Peru? Lima. Yes.\ntrue'),
        runs('System.out.println(ask(1, "Saturn"));', 'Largest planet? Saturn. It is Jupiter.\nfalse'),
        runs('System.out.println(ask(3, "ICE"));', 'Frozen water? ICE. Yes.\ntrue'),
      ],
      code: { ask: J`static boolean ask(int number, String given) {
  String answer = ANSWERS[number];
  boolean ok = right(given, answer);
  String end = ok ? "Yes." : "It is " + answer + ".";
  System.out.println(QUESTIONS[number] + "? " + given + ". " + end);
  return ok;
}` },
      slips: [['return ok', 'return true'], ['"? " + given', '"? " + answer'], ['right(given, answer)', 'given.equals(answer)']],
    },
    {
      title: 'A round',
      add: 'Write `round(numbers, given)`: a `List<Integer>` of questions to ask, and an array with an answer for each. Ask them in order, and give back a list of the numbers that were missed.',
      like: ['A list can be made while going through another one.', J`import java.util.ArrayList;
import java.util.List;

class Pages {
  static List<Integer> even(List<Integer> pages) {
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < pages.size(); i++) {
      int page = pages.get(i);
      if (page % 2 == 0) {
        out.add(page);
      }
    }
    return out;
  }
}`],
      idea: 'There are two kinds of number here. `i` is the place in the round. The number at that place says which question it is.',
      trace: ['The round is [1, 3], and the answers are Jupiter and snow.', 'Place 0 is question 1, with Jupiter: right.', 'Place 1 is question 3, with snow: missed, so 3 goes in the list.'],
      other: ['Which lockers are stuck, out of the ones that were tried:', J`import java.util.ArrayList;
import java.util.List;

class Lockers {
  static List<Integer> stuck(List<Integer> tried, boolean[] opened) {
    List<Integer> bad = new ArrayList<>();
    for (int i = 0; i < tried.size(); i++) {
      if (!opened[i]) {
        bad.add(tried.get(i));
      }
    }
    return bad;
  }
}`],
      checks: [
        runs('List<Integer> n = new ArrayList<>(); n.add(1); n.add(3); System.out.println(round(n, new String[]{"Jupiter", "snow"}));', 'Largest planet? Jupiter. Yes.\nFrozen water? snow. It is ice.\n[3]', 'Questions 1 and 3, answered Jupiter and snow'),
        runs('List<Integer> n = new ArrayList<>(); n.add(2); System.out.println(round(n, new String[]{"8"}));', 'Legs on a spider? 8. Yes.\n[]', 'Question 2, answered 8'),
      ],
      code: { round: J`static List<Integer> round(List<Integer> numbers, String[] given) {
  List<Integer> missed = new ArrayList<>();
  for (int i = 0; i < numbers.size(); i++) {
    int number = numbers.get(i);
    if (!ask(number, given[i])) {
      missed.add(number);
    }
  }
  return missed;
}` },
      slips: [['if (!ask(number, given[i]))', 'if (ask(number, given[i]))'], ['ask(number, given[i])', 'ask(i, given[i])'], ['missed.add(number)', 'missed.add(i)']],
    },
    {
      title: 'Only the missed ones',
      add: 'In `main`, ask every question with `first`. Print `Again: 2`, with how many were missed, and ask those with `second`. If none is left, print `All of them now.`',
      like: ['A list with the numbers 0, 1, 2 and so on takes one short loop.', J`import java.util.ArrayList;
import java.util.List;

class Laps {
  static List<Integer> upTo(int n) {
    List<Integer> laps = new ArrayList<>();
    for (int lap = 0; lap < n; lap++) {
      laps.add(lap);
    }
    return laps;
  }
}`],
      idea: '`round` gives back a list, and that’s just what it takes. The missed ones of the first round are the questions of the second.',
      trace: ['The first round is [0, 1, 2, 3]. It misses 1 and 3.', 'The second round is [1, 3], with Jupiter and Ice.', 'It misses none, so the last line is printed.'],
      other: ['Washing up until nothing’s dirty, with a list that goes into the next turn:', J`import java.util.ArrayList;
import java.util.List;

class Dishes {
  static List<String> wash(List<String> dirty) {
    List<String> still = new ArrayList<>(dirty);
    still.remove(0);
    return still;
  }

  static void all(List<String> dirty) {
    List<String> left = wash(dirty);
    System.out.println(left.size() + " left");
  }
}`],
      checks: [lines('Capital of Peru? Lima. Yes.', 'Largest planet? Saturn. It is Jupiter.', 'Again: 2', 'Largest planet? jupiter. Yes.', 'Frozen water? Ice. Yes.', 'All of them now.'), given({ second: '{"Mars", "Ice"}' }, 'The whole program, when the second answers are Mars and Ice', ['Again: 2', 'Largest planet? Mars. It is Jupiter.', 'Frozen water? Ice. Yes.'], ['All of them now.'])],
      code: { main: J`String[] first = {"Lima", "Saturn", "8", "snow"};
String[] second = {"jupiter", "Ice"};
List<Integer> all = new ArrayList<>();
for (int i = 0; i < QUESTIONS.length; i++) {
  all.add(i);
}
List<Integer> missed = round(all, first);
System.out.println("Again: " + missed.size());
missed = round(missed, second);
if (missed.isEmpty()) {
  System.out.println("All of them now.");
}` },
      slips: [['"Again: " + missed.size()', '"Again: " + all.size()'], ['missed.isEmpty()', '!missed.isEmpty()'], ['missed.isEmpty()', 'missed.size() < 9']],
    },
  ],
  yours: ['Put in questions of your own.', 'Take two answers for a question, like 8 and eight.', 'Mix the questions with Collections.shuffle and new Random(7).'],
}

/** The whole walk, printed. */
const WALK = J`You are in the hall. Ways: north, east.
> go east
The door is locked.
> go north
You are in the kitchen. Ways: south.
> dance
No idea how to dance.
> take key
You have the key.
> go south
You are in the hall. Ways: north, east.
> go east
You are in the garden. Out, in 6 commands.`
const ADVENTURE: Program = {
  id: 'adventure', name: 'Adventure', title: 'Text adventure',
  does: 'Walks through a small house by a list of commands. The garden door is locked until you’ve found the key.',
  prints: WALK,
  imports: ['java.util.HashMap', 'java.util.Map'],
  start: {
    doors: J`static Map<String, String> doors() {
  Map<String, String> doors = new HashMap<>();
  doors.put("hall north", "kitchen");
  doors.put("kitchen south", "hall");
  doors.put("hall east", "garden");
  return doors;
}`,
    main: J`String[] commands = {"go east", "go north", "dance", "take key", "go south", "go east"};`,
  },
  steps: [
    {
      title: 'Through a door',
      add: '`doors()` is there already: a room and a way lead to a room. Write `go(room, way)`. It gives back the room you end up in. Where there’s no door that way, you stay.',
      like: ['A key can be made of two things joined together.', J`import java.util.HashMap;
import java.util.Map;

class Buses {
  static String ask() {
    Map<String, String> times = new HashMap<>();
    times.put("7 school", "8:10");
    return times.getOrDefault("7 " + "beach", "never");
  }
}`],
      idea: 'Join the room and the way with a space, just as the map has them. If that isn’t in the map, the answer is where you are now.',
      trace: ['You’re in the hall and go north.', '"hall north" is in the map, with kitchen.', '"hall south" isn’t, so that would leave you in the hall.'],
      other: ['What two colors of paint make, or the first one when nobody knows:', J`import java.util.Map;

class Paint {
  static String mix(Map<String, String> known, String a, String b) {
    String both = a + "+" + b;
    if (known.containsKey(both)) {
      return known.get(both);
    }
    return a;
  }
}`],
      checks: [call('go("hall", "north")', 'kitchen'), call('go("kitchen", "south")', 'hall'), call('go("kitchen", "north")', 'kitchen'), call('go("hall", "east")', 'garden')],
      code: { go: J`static String go(String room, String way) {
  return doors().getOrDefault(room + " " + way, room);
}` },
      slips: [['room + " " + way, room', 'room + way, room'], ['room + " " + way, room', 'room + " " + way, "nowhere"']],
    },
    {
      title: 'Look around',
      add: 'Write `look(room)`. It gives back `You are in the hall. Ways: north, east.` Try the four ways in this order: north, east, south, west.',
      like: ['Something between two, and nothing after the last: put it in front of each one but the first.', J`String[] teams = {"red", "blue", "green"};
String line = teams[0];
for (int i = 1; i < teams.length; i++) {
  line += " against " + teams[i];
}
System.out.println(line);`],
      idea: 'Go through the four ways, and keep those the map has a door for: `containsKey` answers that. The first one kept may not be north, so look at whether there’s any text yet.',
      trace: ['The room is the hall.', 'north: "hall north" is there. east: it’s there too, after a comma.', 'south and west aren’t there.'],
      other: ['Which days a shop is open, out of the week’s:', J`import java.util.Map;

class Shop {
  static String open(Map<String, Boolean> hours) {
    String days = "";
    for (String day : new String[]{"Mon", "Tue", "Wed"}) {
      if (hours.getOrDefault(day, false)) {
        days += (days.isEmpty() ? "" : "/") + day;
      }
    }
    return "Open " + days;
  }
}`],
      checks: [call('look("hall")', 'You are in the hall. Ways: north, east.'), call('look("kitchen")', 'You are in the kitchen. Ways: south.')],
      code: { look: J`static String look(String room) {
  String ways = "";
  for (String way : new String[]{"north", "east", "south", "west"}) {
    if (doors().containsKey(room + " " + way)) {
      if (!ways.isEmpty()) {
        ways += ", ";
      }
      ways += way;
    }
  }
  return "You are in the " + room + ". Ways: " + ways + ".";
}` },
      slips: [['      if (!ways.isEmpty()) {\n        ways += ", ";\n      }\n      ways += way;', '      ways += way + ", ";'], ['doors().containsKey(room + " " + way)', '!go(room, way).equals("kitchen")']],
    },
    {
      title: 'One command after another',
      add: 'Write `play(commands)`. It starts in the hall, and prints `look`. For each command it prints `> go north`, and does it. After a `go`, it looks again. What it doesn’t know gets `No idea how to dance.` The garden comes in the next step.',
      like: ['`startsWith` tells what kind of text it is, and `substring` gives the rest.', J`String typed = "say hello";
if (typed.startsWith("say ")) {
  System.out.println(typed.substring(4));
}`],
      idea: 'The room is a variable that lasts for the whole loop. A command that starts with "go " has the way after it.',
      trace: ['The room is hall. "go north" starts with "go ", and north comes after.', 'The room becomes kitchen, and it looks around there.', '"dance" doesn’t start with "go ", so it says it has no idea.'],
      other: ['A lamp that listens:', J`static void lamp(String[] words) {
  int light = 0;
  for (String w : words) {
    System.out.println("* " + w);
    if (w.startsWith("up ")) {
      light += Integer.parseInt(w.substring(3));
      System.out.println("Light is " + light);
    } else {
      System.out.println("What is " + w + "?");
    }
  }
}`],
      checks: [
        runs('play(new String[]{"go north", "dance"});', 'You are in the hall. Ways: north, east.\n> go north\nYou are in the kitchen. Ways: south.\n> dance\nNo idea how to dance.'),
        runs('play(new String[]{"go west"});', 'You are in the hall. Ways: north, east.\n> go west\nYou are in the hall. Ways: north, east.'),
        runs('play(new String[]{"go north", "go south"});', 'You are in the hall. Ways: north, east.\n> go north\nYou are in the kitchen. Ways: south.\n> go south\nYou are in the hall. Ways: north, east.'),
      ],
      code: { play: J`static void play(String[] commands) {
  String room = "hall";
  System.out.println(look(room));
  for (String command : commands) {
    System.out.println("> " + command);
    if (command.startsWith("go ")) {
      room = go(room, command.substring(3));
      System.out.println(look(room));
    } else {
      System.out.println("No idea how to " + command + ".");
    }
  }
}` },
      slips: [['      room = go(room, command.substring(3));', '      go(room, command.substring(3));'], ['command.substring(3)', 'command.substring(2)'], ['"> " + command', '"go " + command']],
    },
    {
      title: 'The key',
      add: 'In the kitchen, `take key` prints `You have the key.` Elsewhere it’s `No idea how to take key.` From the hall, `go east` without it prints `The door is locked.` With it, the game ends: `You are in the garden. Out, in 6 commands.`',
      like: ['A boolean outside the loop remembers what happened in an earlier round.', J`boolean rang = false;
for (String s : new String[]{"wait", "ring", "wait"}) {
  if (s.equals("ring")) {
    rang = true;
  } else {
    System.out.println(rang ? "Lunch" : "Class");
  }
}`],
      idea: 'The locked door is a case of its own, so ask about it before the usual way of going. In the garden there’s nothing left to do but say how long it took.',
      trace: ['go east from the hall, with no key: locked, and you stay.', 'take key in the kitchen: from now on you have it.', 'go east from the hall again: the garden, and the count goes in the last line.'],
      other: ['A safe that opens only after the right word, and says how many tries it took:', J`static void safe(String[] words) {
  boolean ready = false;
  int tries = 0;
  for (String w : words) {
    tries++;
    if (w.equals("turn") && ready) {
      System.out.println("Open after " + tries);
      return;
    }
    ready = ready || w.equals("sesame");
  }
}`],
      checks: [
        runs('play(new String[]{"go east", "go north", "take key", "go south", "go east", "dance"});', 'You are in the hall. Ways: north, east.\n> go east\nThe door is locked.\n> go north\nYou are in the kitchen. Ways: south.\n> take key\nYou have the key.\n> go south\nYou are in the hall. Ways: north, east.\n> go east\nYou are in the garden. Out, in 5 commands.'),
        runs('play(new String[]{"take key", "go east"});', 'You are in the hall. Ways: north, east.\n> take key\nNo idea how to take key.\n> go east\nThe door is locked.', 'take key in the hall, where there’s none, then go east'),
        runs('play(new String[]{"go north", "go east"});', 'You are in the hall. Ways: north, east.\n> go north\nYou are in the kitchen. Ways: south.\n> go east\nYou are in the kitchen. Ways: south.', 'go east in the kitchen, where there’s no door that way'),
        runs('play(new String[]{"go north", new String("take key")});', 'You are in the hall. Ways: north, east.\n> go north\nYou are in the kitchen. Ways: south.\n> take key\nYou have the key.', 'take key in the kitchen, in text made while it runs'),
      ],
      code: { play: J`static void play(String[] commands) {
  String room = "hall";
  boolean key = false;
  int count = 0;
  System.out.println(look(room));
  for (String command : commands) {
    count++;
    System.out.println("> " + command);
    if (command.equals("take key") && room.equals("kitchen")) {
      key = true;
      System.out.println("You have the key.");
    } else if (command.equals("go east") && room.equals("hall") && !key) {
      System.out.println("The door is locked.");
    } else if (command.startsWith("go ")) {
      room = go(room, command.substring(3));
      if (room.equals("garden")) {
        System.out.println("You are in the garden. Out, in " + count + " commands.");
        return;
      }
      System.out.println(look(room));
    } else {
      System.out.println("No idea how to " + command + ".");
    }
  }
}` },
      slips: [[' && room.equals("kitchen")', ''], ['        return;\n', ''], ['room.equals("hall") && !key', '!key'], ['command.equals("take key")', 'command == "take key"']],
    },
    {
      title: 'The whole walk',
      add: 'In `main`, play the commands that are there.',
      like: ['An array can be handed to a method as it is.', J`static void sing(String[] notes) {
  System.out.println(notes.length + " notes");
}

static void show() {
  String[] tune = {"do", "re", "mi"};
  sing(tune);
}`],
      idea: '`play` does all the printing. `main` hands it the commands.',
      trace: ['Six commands go in.', 'The last one leads to the garden, so the count is 6.'],
      other: ['Handing over a list made on the spot:', J`static int most(int[] xs) {
  int best = xs[0];
  for (int x : xs) {
    best = Math.max(best, x);
  }
  return best;
}

static void show() {
  System.out.println(most(new int[]{3, 9, 4}));
}`],
      checks: [lines('The door is locked.', 'No idea how to dance.', 'You have the key.', 'You are in the garden. Out, in 6 commands.'), runs('main(new String[0]);', WALK, 'The whole program, and nothing twice')],
      code: { main: J`String[] commands = {"go east", "go north", "dance", "take key", "go south", "go east"};
play(commands);` },
      slips: [['play(commands)', 'play(new String[]{commands[0]})'], ['play(commands)', 'play(commands);\nplay(commands)'], ['play(commands)', 'System.out.println(commands.length)']],
    },
  ],
  yours: ['Add a room, with doors both ways.', 'Add something else to find, and something to do with it.', 'Let “look” tell you about the room again.'],
}

const DICE: Program = {
  id: 'dice', name: 'DiceOdds', title: 'Dice odds',
  does: 'Counts every way two dice can land, and shows how likely each sum is.',
  prints: J` 2 * 2.8%
 3 ** 5.6%
 4 *** 8.3%
 5 **** 11.1%
 6 ***** 13.9%
 7 ****** 16.7%
 8 ***** 13.9%
 9 **** 11.1%
10 *** 8.3%
11 ** 5.6%
12 * 2.8%
Likeliest: 7`,
  start: { main: J`int sides = 6;` },
  steps: [
    {
      title: 'Every way to land',
      add: 'Write `ways(sides)`, for two dice with that many sides. It gives back an array of ints: place 7 holds how many ways there are to make 7. The last place is the highest sum.',
      like: ['A loop inside a loop goes through every pair.', J`for (int row = 1; row <= 2; row++) {
  for (int seat = 1; seat <= 3; seat++) {
    System.out.println(row + "-" + seat);
  }
}`],
      idea: 'Go through every number on the first die, and for each, every number on the second. Each pair adds 1 at the place of its sum.',
      trace: ['With 2 sides there are four pairs: 1+1, 1+2, 2+1 and 2+2.', 'Place 2 gets 1, place 3 gets 2, place 4 gets 1.', 'Places 0 and 1 stay 0. That’s [0, 0, 1, 2, 1].'],
      other: ['How often each product comes up in a small times table:', J`static int[] products(int most) {
  int[] seen = new int[most * most + 1];
  for (int a = 1; a <= most; a++) {
    for (int b = 1; b <= most; b++) {
      seen[a * b]++;
    }
  }
  return seen;
}`],
      checks: [call('ways(6)[7]', '6'), call('ways(6)[2]', '1'), call('ways(6)[12]', '1'), call('ways(6).length', '13'), call('ways(2)[3] + " " + ways(2)[4]', '2 1')],
      code: { ways: J`static int[] ways(int sides) {
  int[] counts = new int[2 * sides + 1];
  for (int a = 1; a <= sides; a++) {
    for (int b = 1; b <= sides; b++) {
      counts[a + b]++;
    }
  }
  return counts;
}` },
      slips: [['2 * sides + 1', '2 * sides'], ['int b = 1', 'int b = a'], ['b <= sides', 'b < sides']],
    },
    {
      title: 'How likely',
      add: 'Write `chance(ways, sum)`. It gives back what percent of the ways make that sum, as a double.',
      like: ['An int divided by an int loses its decimals. Start with a double, and it keeps them.', J`int hits = 3;
int shots = 8;
System.out.println(100 * hits / shots);
System.out.println(100.0 * hits / shots);`],
      idea: 'Add up the whole array to know how many ways there are. Then it’s this sum’s ways out of all of them, as a percent.',
      trace: ['With two 2-sided dice the ways are [0, 0, 1, 2, 1]: 4 in all.', '3 can be made in 2 ways.', '2 out of 4 is 50.0 percent.'],
      other: ['What share of the votes one of them got:', J`static double share(int[] votes, int who) {
  double all = 0;
  for (int v : votes) {
    all += v;
  }
  return votes[who] / all;
}`],
      checks: [call('chance(ways(2), 3)', '50.0'), call('chance(ways(6), 7)', '16.666666666666668'), call('chance(ways(4), 2)', '6.25'), call('chance(ways(6), 1)', '0.0')],
      code: { chance: J`static double chance(int[] ways, int sum) {
  int all = 0;
  for (int w : ways) {
    all += w;
  }
  return 100.0 * ways[sum] / all;
}` },
      slips: [['100.0 * ways[sum] / all', '100 * ways[sum] / all'], ['/ all', '/ ways.length'], ['100.0 * ways[sum]', '1.0 * ways[sum]']],
    },
    {
      title: 'The likeliest',
      add: 'Write `likeliest(ways)`. It gives back the sum that can be made in the most ways.',
      like: ['Sometimes it’s the place that matters, not what’s there.', J`String[] names = {"Bo", "Ana", "Theo"};
int at = 0;
for (int i = 0; i < names.length; i++) {
  if (names[i].startsWith("A")) {
    at = i;
  }
}
System.out.println(at);`],
      idea: 'Keep the place of the biggest so far. Compare what’s at the two places, and give back the place.',
      trace: ['The ways are [0, 0, 1, 2, 1], and the best place is 0.', 'Place 2 has more than place 0. Place 3 has more than place 2.', 'Place 4 doesn’t have more, so it’s 3.'],
      other: ['The day with the least rain:', J`static int driest(double[] rain) {
  int day = 0;
  for (int i = 1; i < rain.length; i++) {
    if (rain[i] < rain[day]) {
      day = i;
    }
  }
  return day;
}`],
      checks: [call('likeliest(ways(6))', '7'), call('likeliest(ways(2))', '3'), call('likeliest(ways(10))', '11')],
      code: { likeliest: J`static int likeliest(int[] ways) {
  int best = 0;
  for (int sum = 0; sum < ways.length; sum++) {
    if (ways[sum] > ways[best]) {
      best = sum;
    }
  }
  return best;
}` },
      slips: [['return best', 'return ways[best]'], ['ways[sum] > ways[best]', 'ways[sum] > best']],
    },
    {
      title: 'The table',
      add: 'In `main`, print a line for each sum from 2 on: the sum in 2 places, a star for each way, and the chance with one decimal and a %. Then print `Likeliest: 7`.',
      like: ['In a format, a percent sign is written twice.', J`double full = 62.5;
System.out.printf("%3d is %.1f%%%n", 5, full);`],
      idea: 'Work the ways out once. Each line needs the stars first, so build those in a loop of their own, or in a method.',
      trace: ['The sum is 4: it can be made in 3 ways, so there are three stars.', '3 out of 36 is 8.333, and it shows as 8.3%.'],
      other: ['Hours of sun for each month, drawn and written:', J`int[] sun = {2, 5};
for (int m = 0; m < sun.length; m++) {
  String rays = "";
  while (rays.length() < sun[m]) {
    rays += "o";
  }
  System.out.printf("%2d %s %.2f%n", m + 1, rays, sun[m] / 24.0);
}`],
      checks: [{ main: [' 2 * 2.8%', ' 7 ****** 16.7%', '10 *** 8.3%', '12 * 2.8%', 'Likeliest: 7'], never: [' 1  0.0%'] }, given({ sides: '4' }, 'The whole program, when the dice have 4 sides', [' 2 * 6.3%', ' 5 **** 25.0%', ' 8 * 6.3%', 'Likeliest: 5'])],
      code: { main: J`int sides = 6;
int[] ways = ways(sides);
for (int sum = 2; sum < ways.length; sum++) {
  String stars = "";
  for (int i = 0; i < ways[sum]; i++) {
    stars += "*";
  }
  System.out.printf("%2d %s %.1f%%%n", sum, stars, chance(ways, sum));
}
System.out.println("Likeliest: " + likeliest(ways));` },
      slips: [['sum < ways.length', 'sum < ways.length - 1'], ['%2d %s', '%d %s'], ['likeliest(ways)', '7']],
    },
  ],
  yours: ['Do it for three dice.', 'Roll 3,600 times with new Random(7), and put what came up beside the odds.', 'How likely is it to roll higher than someone else’s 8?'],
}

export const STATE: readonly Program[] = [BANK, QUIZ, ADVENTURE, DICE]
