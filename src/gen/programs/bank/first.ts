// The first ones: methods that take values and give one back, a question or two,
// and one loop.

import { call, given, J, lines, runs, type Program } from '../kit.ts'

const TIP: Program = {
  id: 'tip', name: 'TipSplitter', title: 'Tip splitter',
  does: 'Takes a few restaurant bills, adds a tip to each, and says what every person pays.',
  prints: J`48.00 for 3: 19.20 each
91.50 for 4: 27.45 each
20.00 for 2: 12.00 each`,
  start: { main: J`double[] bills = {48.0, 91.5, 20.0};
int[] people = {3, 4, 2};
int percent = 20;` },
  steps: [
    {
      title: 'The tip',
      add: 'Write a method `tip(bill, percent)`, with `static` in front, so `main` can call it. The bill is a double and the percent is an int. It gives back the tip, as a double.',
      like: ['A method takes values in its ( ) and gives one back with `return`.', J`static double half(double n) {
  return n / 2;
}`],
      idea: 'Percent means “out of 100”. So multiply first, and then divide by that 100.',
      trace: ['Say the bill is 50.0 and the percent is 20.', '50.0 times 20 is 1000.0.', 'Divided by 100, that’s 10.0.'],
      other: ['What’s left in a tank, when a gauge says how many eighths:', J`static double left(double tank, int eighths) {
  return tank * eighths / 8;
}`],
      checks: [call('tip(50.0, 20)', '10.0'), call('tip(80.0, 15)', '12.0'), call('tip(10.0, 0)', '0.0')],
      code: { tip: J`static double tip(double bill, int percent) {
  return bill * percent / 100;
}` },
      slips: [['bill * percent / 100', 'bill * percent'], ['bill * percent / 100', 'percent / 100 * bill'], ['bill * percent / 100', 'bill + bill * percent / 100']],
    },
    {
      title: 'What each one pays',
      add: 'Write `each(bill, percent, people)`. It gives back what one person pays: the bill and its tip, shared evenly. Let it use your `tip`.',
      like: ['One method can use another by its name.', J`static double area(double side) {
  return side * side;
}

static double box(double side) {
  return 6 * area(side);
}`],
      idea: 'The bill and the tip go together first. Only then is it shared. ( ) say what goes first.',
      trace: ['Say the bill is 50.0, the percent is 20, and there are 4 people.', 'The tip is 10.0, so there’s 60.0 to pay.', 'Divided by 4, that’s 15.0.'],
      other: ['The weight on each wheel, with a load on the cart:', J`static double onWheel(double cart, double load, int wheels) {
  return (cart + load) / wheels;
}`],
      checks: [call('each(50.0, 20, 4)', '15.0'), call('each(90.0, 10, 3)', '33.0'), call('each(20.0, 0, 2)', '10.0')],
      code: { each: J`static double each(double bill, int percent, int people) {
  return (bill + tip(bill, percent)) / people;
}` },
      slips: [['(bill + tip(bill, percent)) / people', 'bill + tip(bill, percent) / people'], ['(bill + tip(bill, percent)) / people', 'bill / people']],
    },
    {
      title: 'Every bill',
      add: 'In `main`, go through the bills with a loop. For each one, print the bill, how many people, and what each pays, with two decimals.',
      like: ['`printf` fills in its % codes in order. `%.1f` is a double with one decimal, `%d` an int, and `%n` ends the line.', J`double secs = 12.345;
int lap = 2;
System.out.printf("Lap %d took %.1f%n", lap, secs);`],
      idea: 'Two arrays of the same length go together: place `i` in one belongs with place `i` in the other.',
      trace: ['When i is 0, the bill is 48.0 and there are 3 people.', 'Each pays 19.2, and %.2f shows it as 19.20.', 'Then i is 1, and it’s the next bill’s turn.'],
      other: ['Names and heights, a line for each:', J`String[] names = {"Ana", "Bo"};
double[] tall = {1.624, 1.7};
for (int i = 0; i < names.length; i++) {
  System.out.printf("%s: %.2f m%n", names[i], tall[i]);
}`],
      checks: [lines('48.00 for 3: 19.20 each', '91.50 for 4: 27.45 each', '20.00 for 2: 12.00 each')],
      code: { main: J`double[] bills = {48.0, 91.5, 20.0};
int[] people = {3, 4, 2};
int percent = 20;
for (int i = 0; i < bills.length; i++) {
  double share = each(bills[i], percent, people[i]);
  System.out.printf("%.2f for %d: %.2f each%n", bills[i], people[i], share);
}` },
      slips: [['%.2f each', '%.1f each'], ['i < bills.length', 'i < bills.length - 1'], ['each%n', 'each']],
    },
  ],
  yours: ['Round each share up to the next whole dollar.', 'Let one person at each table pay double.', 'Say at the end which table left the biggest tip.'],
}

const GUESS: Program = {
  id: 'guess', name: 'GuessingGame', title: 'Guessing game',
  does: 'Plays a guessing game with a list of guesses. It says “higher” or “lower” to each, and how many it took.',
  prints: J`50: lower
25: higher
37: lower
31: right
It took 4 guesses.`,
  start: { main: J`int secret = 31;
int[] guesses = {50, 25, 37, 31, 90};` },
  steps: [
    {
      title: 'One guess',
      add: 'Write `answer(secret, guess)`, with two ints. It gives back a String about where the secret is: `"higher"`, `"lower"`, or `"right"`.',
      like: ['An `if` and an `else if` pick one of several answers.', J`static String water(int degrees) {
  if (degrees <= 0) {
    return "ice";
  } else if (degrees >= 100) {
    return "steam";
  }
  return "water";
}`],
      idea: 'The answer is about the secret, not the guess. When the guess is too small, the secret is higher.',
      trace: ['Say the secret is 31 and the guess is 50.', '50 is past 31, so the secret is lower.', 'With a guess of 31, neither is true, so it’s right.'],
      other: ['Whether a shelf has too many boxes:', J`static String shelf(int room, int boxes) {
  if (boxes > room) {
    return "too many";
  }
  if (boxes < room) {
    return "room for more";
  }
  return "full";
}`],
      checks: [call('answer(31, 50)', 'lower'), call('answer(31, 25)', 'higher'), call('answer(31, 31)', 'right'), call('answer(31, 32)', 'lower')],
      code: { answer: J`static String answer(int secret, int guess) {
  if (guess < secret) {
    return "higher";
  }
  if (guess > secret) {
    return "lower";
  }
  return "right";
}` },
      slips: [['guess < secret', 'guess > secret + 1'], ['"higher"', '"Higher"'], ['guess > secret', 'guess > secret + 1']],
    },
    {
      title: 'Play until it’s right',
      add: 'Write `play(secret, guesses)`, with an int and an array of ints. It prints a line for each guess, like `50: lower`, and stops after the right one.',
      like: ['`break` leaves a loop early.', J`int[] steps = {4, 7, 0, 9};
for (int s : steps) {
  if (s == 0) {
    break;
  }
  System.out.println("Go " + s);
}`],
      idea: 'Print the line first, then ask if it was the right one. If so, there’s nothing left to go through.',
      trace: ['50 goes in, and it prints 50: lower.', 'The same for 25 and 37.', '31 goes in, it prints 31: right, and 90 is never looked at.'],
      other: ['Reading cards until the joker turns up:', J`static void deal(String[] cards) {
  for (String card : cards) {
    System.out.println("Card: " + card);
    if (card.equals("joker")) {
      return;
    }
  }
}`],
      checks: [
        runs('play(31, new int[]{50, 31, 90});', '50: lower\n31: right'),
        runs('play(5, new int[]{5, 6});', '5: right'),
        runs('play(5, new int[]{1, 2});', '1: higher\n2: higher'),
      ],
      code: { play: J`static void play(int secret, int[] guesses) {
  for (int guess : guesses) {
    System.out.println(guess + ": " + answer(secret, guess));
    if (guess == secret) {
      break;
    }
  }
}` },
      slips: [['      break;', '      continue;'], ['guess + ": " +', 'guess + " " +']],
    },
    {
      title: 'Count them',
      add: 'Let `play` count the guesses, and give the count back as an int. If none was right, it gives back `-1`.',
      like: ['A count starts at 0 before the loop and goes up inside it.', J`static int longWords(String[] words) {
  int count = 0;
  for (String w : words) {
    if (w.length() > 6) {
      count++;
    }
  }
  return count;
}`],
      idea: '`return` inside a loop ends the loop and the method at once. What comes after the loop runs only if that never happened.',
      trace: ['The guesses are 50 and 31, and the secret is 31.', 'After 50 the count is 1. After 31 it’s 2.', '31 is right, so 2 is given back.'],
      other: ['On which day the paint was dry, or 0 if it never was:', J`static int dryOn(boolean[] dry) {
  int day = 0;
  for (boolean d : dry) {
    day++;
    if (d) {
      return day;
    }
  }
  return 0;
}`],
      checks: [
        runs('System.out.println(play(31, new int[]{50, 31, 90}));', '50: lower\n31: right\n2'),
        runs('System.out.println(play(5, new int[]{5}));', '5: right\n1'),
        runs('System.out.println(play(5, new int[]{1, 2}));', '1: higher\n2: higher\n-1'),
      ],
      code: { play: J`static int play(int secret, int[] guesses) {
  int count = 0;
  for (int guess : guesses) {
    count++;
    System.out.println(guess + ": " + answer(secret, guess));
    if (guess == secret) {
      return count;
    }
  }
  return -1;
}` },
      slips: [['return -1', 'return count'], ['int count = 0', 'int count = 1']],
    },
    {
      title: 'The last line',
      add: 'In `main`, play with the secret and the guesses that are there. Then print how many it took, or `Not this time.` if none was right.',
      like: ['Keep what a method gives back in a variable, then ask about it.', J`int at = "robot".indexOf("b");
if (at >= 0) {
  System.out.println("Found at " + at);
} else {
  System.out.println("Not in there");
}`],
      idea: 'Call `play` once and keep its answer. Calling it twice plays the game twice.',
      trace: ['play prints four lines, and gives back 4.', '4 isn’t -1, so the last line says 4 guesses.'],
      other: ['A search that may find nothing:', J`int seat = "xxoxx".indexOf("o");
String says = seat < 0 ? "No seat is free." : "Seat " + (seat + 1) + " is free.";
System.out.println(says);`],
      checks: [lines('31: right', 'It took 4 guesses.'), given({ guesses: '{50, 25}' }, 'The whole program, when the guesses are 50 and 25', ['25: higher', 'Not this time.'], ['It took -1 guesses.'])],
      code: { main: J`int secret = 31;
int[] guesses = {50, 25, 37, 31, 90};
int count = play(secret, guesses);
if (count < 0) {
  System.out.println("Not this time.");
} else {
  System.out.println("It took " + count + " guesses.");
}` },
      slips: [['count < 0', 'count > 0'], ['" guesses."', '" guesses"'], ['System.out.println("Not this time.");', '']],
    },
  ],
  yours: ['Say “warm” when a guess is within 5.', 'Give at most five guesses, then say what the secret was.', 'Let the program guess by itself, halving what’s left each time.'],
}

const RPS: Program = {
  id: 'rps', name: 'RockPaperScissors', title: 'Rock paper scissors',
  does: 'Plays rock paper scissors, one list of moves against another, and keeps the score.',
  prints: J`rock beats scissors
paper loses to scissors
rock ties rock
scissors beats paper
You 2, them 1`,
  start: { main: J`String[] mine = {"rock", "paper", "rock", "scissors"};
String[] theirs = {"scissors", "scissors", "rock", "paper"};` },
  steps: [
    {
      title: 'What beats what',
      add: 'Write `beats(a, b)`, with two Strings. It gives back true when `a` beats `b`. Rock beats scissors, scissors beats paper, paper beats rock.',
      like: ['Text is compared with `equals`, never with ==. && needs both, || needs one.', J`static boolean match(String a, String b) {
  return (a.equals("salt") && b.equals("pepper"))
      || (a.equals("nut") && b.equals("bolt"));
}`],
      idea: 'There are only three ways to win. Ask about each pair, and join the three with “or”.',
      trace: ['Say a is "paper" and b is "scissors".', 'It isn’t rock and scissors, and it isn’t scissors and paper.', 'It isn’t paper and rock either, so it’s false.'],
      other: ['Whether one color comes right after another on a traffic light:', J`static boolean after(String now, String next) {
  return (now.equals("green") && next.equals("yellow"))
      || (now.equals("yellow") && next.equals("red"))
      || (now.equals("red") && next.equals("green"));
}`],
      checks: [call('beats("rock", "scissors")', 'true'), call('beats("scissors", "rock")', 'false'), call('beats("paper", "rock")', 'true'), call('beats("scissors", "paper")', 'true'), call('beats("rock", "rock")', 'false'), call('beats("paper", "scissors")', 'false'), runs('String mine = new String("rock"); System.out.println(beats(mine, "scissors"));', 'true', 'The same words, in text made while it runs')],
      code: { beats: J`static boolean beats(String a, String b) {
  return (a.equals("rock") && b.equals("scissors"))
      || (a.equals("scissors") && b.equals("paper"))
      || (a.equals("paper") && b.equals("rock"));
}` },
      slips: [['a.equals("paper") && b.equals("rock")', 'a.equals("rock") && b.equals("paper")'], ['      || (a.equals("scissors") && b.equals("paper"))\n', ''], ['a.equals("rock") && b.equals("scissors")', 'a == "rock" && b == "scissors"'], ['return (', 'return !b.equals("rock") || (']],
    },
    {
      title: 'One round',
      add: 'Write `round(me, them)`. It gives back a line of text: `rock beats scissors`, `rock loses to paper`, or `rock ties rock`.',
      like: ['Text and values are joined with +. The spaces have to be in the quotes.', J`static String trip(String from, String to) {
  if (from.equals(to)) {
    return from + " is where you are";
  }
  return from + " to " + to;
}`],
      idea: 'You have a method that knows who beats whom. Ask it both ways. If neither wins, it’s a tie.',
      trace: ['Say me is "paper" and them is "scissors".', 'Paper doesn’t beat scissors, but scissors beats paper.', 'So the line is: paper loses to scissors.'],
      other: ['Which of two boxes is on top:', J`static String stack(int a, int b) {
  if (a < b) {
    return a + " goes on " + b;
  }
  if (b < a) {
    return a + " goes under " + b;
  }
  return a + " is as big as " + b;
}`],
      checks: [call('round("rock", "scissors")', 'rock beats scissors'), call('round("paper", "scissors")', 'paper loses to scissors'), call('round("rock", "rock")', 'rock ties rock'), call('round("scissors", "paper")', 'scissors beats paper')],
      code: { round: J`static String round(String me, String them) {
  if (beats(me, them)) {
    return me + " beats " + them;
  }
  if (beats(them, me)) {
    return me + " loses to " + them;
  }
  return me + " ties " + them;
}` },
      slips: [['beats(them, me)', 'beats(me, them)'], ['" ties "', '" ties"'], ['me + " loses to " + them', 'them + " beats " + me']],
    },
    {
      title: 'Keep score',
      add: 'Write `play(mine, theirs)`, with two arrays of Strings. It prints each round’s line, then the score, like `You 2, them 1`. A tie counts for nobody.',
      like: ['Two counts, and one loop that adds to one or the other.', J`int up = 0;
int down = 0;
for (int step : new int[]{3, -2, 5}) {
  if (step > 0) {
    up++;
  } else {
    down++;
  }
}
System.out.println(up + " up, " + down + " down");`],
      idea: 'Go through both arrays by place. In each round, print the line, then ask who won and add 1 to that count.',
      trace: ['Round 0: rock and scissors. You go to 1.', 'Round 1: paper and scissors. They go to 1.', 'Round 2: rock and rock. Nobody’s count changes.'],
      other: ['Two pairs of scales, read together:', J`int heavier = 0;
int[] left = {4, 6, 5};
int[] right = {3, 6, 8};
for (int i = 0; i < left.length; i++) {
  if (left[i] > right[i]) {
    heavier++;
  }
}
System.out.println("Left was heavier " + heavier + " time(s)");`],
      checks: [
        runs('play(new String[]{"rock", "rock"}, new String[]{"paper", "rock"});', 'rock loses to paper\nrock ties rock\nYou 0, them 1'),
        runs('play(new String[]{"paper"}, new String[]{"rock"});', 'paper beats rock\nYou 1, them 0'),
      ],
      code: { play: J`static void play(String[] mine, String[] theirs) {
  int won = 0;
  int lost = 0;
  for (int i = 0; i < mine.length; i++) {
    System.out.println(round(mine[i], theirs[i]));
    if (beats(mine[i], theirs[i])) {
      won++;
    } else if (beats(theirs[i], mine[i])) {
      lost++;
    }
  }
  System.out.println("You " + won + ", them " + lost);
}` },
      slips: [['} else if (beats(theirs[i], mine[i])) {', '} else {'], ['won + ", them " + lost', 'lost + ", them " + won']],
    },
    {
      title: 'The match',
      add: 'In `main`, play the two lists that are there.',
      like: ['A method that prints is called on a line of its own.', J`static void cheer(String who) {
  System.out.println("Go " + who);
}

static void both() {
  cheer("red");
  cheer("blue");
}`],
      idea: '`play` prints everything itself, so `main` only has to hand it the two arrays.',
      trace: ['Your wins are rounds 0 and 3. Round 1 is theirs.', 'The last line says 2 and 1.'],
      other: ['Handing an array to a method:', J`static void longest(int[] boards) {
  int best = 0;
  for (int b : boards) {
    best = Math.max(best, b);
  }
  System.out.println(best);
}

static void start() {
  int[] shed = {40, 65};
  longest(shed);
}`],
      checks: [lines('rock beats scissors', 'paper loses to scissors', 'rock ties rock', 'scissors beats paper', 'You 2, them 1')],
      code: { main: J`String[] mine = {"rock", "paper", "rock", "scissors"};
String[] theirs = {"scissors", "scissors", "rock", "paper"};
play(mine, theirs);` },
      slips: [['play(mine, theirs)', 'play(theirs, mine)'], ['play(mine, theirs)', 'play(mine, mine)']],
    },
  ],
  yours: ['Stop as soon as someone has three wins.', 'Add two moves, like lizard and Spock.', 'Let the program pick its moves with new Random(7).'],
}

const RECEIPT: Program = {
  id: 'receipt', name: 'Receipt', title: 'Receipt',
  does: 'Prints a shop’s receipt: the names on the left, the prices lined up on the right, then the tax and the total.',
  prints: J`Pencils       3.49
Notebook     12.00
Tape          4.25
Before tax   19.74
Tax           1.38
Total        21.12`,
  start: { main: J`String[] names = {"Pencils", "Notebook", "Tape"};
double[] prices = {3.49, 12.0, 4.25};
double rate = 7;` },
  steps: [
    {
      title: 'One line',
      add: 'Write `line(name, price)`. It gives back text: the name in 10 places, lined up left, then the price in 8 places, lined up right, with two decimals.',
      like: ['A number after the % is how wide it is. With a minus in front, it stands on the left.', J`String row = String.format("%-6s|%5.1f", "wheel", 9.62);
System.out.println(row);`],
      idea: '`String.format` makes the text and gives it back, and prints nothing. It needs a code for the name and one for the price.',
      trace: ['The name is "Tape": 4 letters, then 6 spaces to fill 10 places.', 'The price is 4.25: 4 signs, so 4 spaces go before it.'],
      other: ['A player’s name in 12 places, and a score in 5 with one decimal:', J`static String score(String who, double points) {
  return String.format("%-12s%5.1f", who, points);
}`],
      checks: [call('line("Tape", 4.25)', 'Tape          4.25'), call('line("Notebook", 12)', 'Notebook     12.00'), call('line("Pen", 0.5)', 'Pen           0.50')],
      code: { line: J`static String line(String name, double price) {
  return String.format("%-10s%8.2f", name, price);
}` },
      slips: [['%-10s', '%10s'], ['%8.2f', '%.2f'], ['%8.2f', '%8.1f']],
    },
    {
      title: 'Add them up',
      add: 'Write `total(prices)`, with an array of doubles. It gives back their sum.',
      like: ['A sum starts at 0 and takes in one value each time around.', J`int[] laps = {31, 29, 30};
int all = 0;
for (int lap : laps) {
  all += lap;
}
System.out.println(all);`],
      idea: 'The sum has to be made before the loop, or it starts over each time. It’s a double, since the prices are.',
      trace: ['It starts at 0. The first price makes it 3.5.', 'The next, 12.0, makes it 15.5.', 'After the last one, that’s the answer.'],
      other: ['The longest of several boards, kept in the same way:', J`static double longest(double[] boards) {
  double best = 0;
  for (double b : boards) {
    if (b > best) {
      best = b;
    }
  }
  return best;
}`],
      checks: [call('total(new double[]{3.5, 12.0})', '15.5'), call('total(new double[]{2.25})', '2.25'), call('total(new double[]{})', '0.0')],
      code: { total: J`static double total(double[] prices) {
  double sum = 0;
  for (double p : prices) {
    sum += p;
  }
  return sum;
}` },
      slips: [['sum += p', 'sum = p'], ['return sum', 'return prices.length'], ['    sum += p;\n  }\n  return sum;', '    sum += p;\n    return sum;\n  }\n  return sum;']],
    },
    {
      title: 'Print it',
      add: 'In `main`, print a line for each thing, then `Before tax`, `Tax` and `Total`. The tax is `rate` percent of the sum. Use your `line` for all of them.',
      like: ['What a method gives back can be printed straight away.', J`static String tag(String s) {
  return "[" + s + "]";
}

static void show() {
  System.out.println(tag("open"));
  System.out.println(tag("shut"));
}`],
      idea: 'Keep the sum in a variable. The tax is worked out from it, and the total is the two together.',
      trace: ['The three prices make 19.74.', '7 percent of that is 1.3818, which shows as 1.38.', 'Together they’re 21.1218, which shows as 21.12.'],
      other: ['A trip’s distance, the detour, and both:', J`double road = 40.0;
double detour = road * 5 / 100;
System.out.println("Road " + road);
System.out.println("Detour " + detour);
System.out.println("Both " + (road + detour));`],
      checks: [lines('Pencils       3.49', 'Notebook     12.00', 'Tape          4.25'), lines('Before tax   19.74', 'Tax           1.38', 'Total        21.12'), given({ rate: '10' }, 'The whole program, when the rate is 10', ['Before tax   19.74', 'Tax           1.97', 'Total        21.71'])],
      code: { main: J`String[] names = {"Pencils", "Notebook", "Tape"};
double[] prices = {3.49, 12.0, 4.25};
double rate = 7;
for (int i = 0; i < names.length; i++) {
  System.out.println(line(names[i], prices[i]));
}
double sum = total(prices);
double tax = sum * rate / 100;
System.out.println(line("Before tax", sum));
System.out.println(line("Tax", tax));
System.out.println(line("Total", sum + tax));` },
      slips: [['sum + tax', 'sum'], ['sum * rate / 100', 'sum * rate'], ['sum * rate / 100', 'sum * 7 / 100'], ['i < names.length', 'i < 2']],
    },
  ],
  yours: ['Add a list of how many of each were bought.', 'Take 10 percent off when the sum is over 15.', 'Say what change to give back from 25 dollars.'],
}

const PASSWORD: Program = {
  id: 'password', name: 'PasswordCheck', title: 'Password checker',
  does: 'Looks at made-up passwords and says what each one is missing.',
  prints: J`sunshine: a digit, a capital
Sun5: 8 characters or more
river7Tango: nothing missing
12345678: a capital`,
  imports: ['java.util.ArrayList', 'java.util.List'],
  start: { main: J`String[] tries = {"sunshine", "Sun5", "river7Tango", "12345678"};` },
  steps: [
    {
      title: 'Is there a digit?',
      add: 'Write `hasDigit(s)`. It gives back true when there’s a digit anywhere in the text.',
      like: ['`charAt(i)` is the letter at place i. `Character` can say what kind it is.', J`char c = "a1".charAt(1);
System.out.println(Character.isDigit(c));
System.out.println(Character.isLetter(c));`],
      idea: 'One digit is enough for a yes, so that can be given back at once. A no has to wait until every letter has been looked at.',
      trace: ['The text is "Sun5".', 'S, u and n aren’t digits, so it goes on.', '5 is one, so the answer is true.'],
      other: ['Whether there’s a space in a name:', J`static boolean hasSpace(String s) {
  for (int i = 0; i < s.length(); i++) {
    if (s.charAt(i) == ' ') {
      return true;
    }
  }
  return false;
}`],
      checks: [call('hasDigit("Sun5")', 'true'), call('hasDigit("7up")', 'true'), call('hasDigit("sunshine")', 'false'), call('hasDigit("")', 'false')],
      code: { hasDigit: J`static boolean hasDigit(String s) {
  for (char c : s.toCharArray()) {
    if (Character.isDigit(c)) {
      return true;
    }
  }
  return false;
}` },
      slips: [['  return false;', '  return true;'], ['      return true;\n    }\n', '      return true;\n    } else {\n      return false;\n    }\n']],
    },
    {
      title: 'Is there a capital?',
      add: 'Write `hasCapital(s)`, for a capital letter. `Character.isUpperCase` knows one when it sees one.',
      like: ['This counts the spaces. With `\',\'` in place of `\' \'` it would count commas, and nothing else in it would change.', J`static int spaces(String s) {
  int count = 0;
  for (char c : s.toCharArray()) {
    if (c == ' ') {
      count++;
    }
  }
  return count;
}`],
      idea: 'It’s the method you just wrote, with one thing changed: what’s asked about each letter.',
      trace: ['The text is "river7Tango".', 'r, i, v, e, r and 7 aren’t capitals.', 'T is, so the answer is true.'],
      other: ['Whether every sign is a letter, which turns the question around:', J`static boolean onlyLetters(String s) {
  for (char c : s.toCharArray()) {
    if (!Character.isLetter(c)) {
      return false;
    }
  }
  return true;
}`],
      checks: [call('hasCapital("Sun5")', 'true'), call('hasCapital("river7Tango")', 'true'), call('hasCapital("12345678")', 'false'), call('hasCapital("sunshine")', 'false')],
      code: { hasCapital: J`static boolean hasCapital(String s) {
  for (char c : s.toCharArray()) {
    if (Character.isUpperCase(c)) {
      return true;
    }
  }
  return false;
}` },
      slips: [['isUpperCase(c)', 'isLetter(c)'], ['isUpperCase(c)', 'isDigit(c)']],
    },
    {
      title: 'What’s missing',
      add: 'Write `missing(s)`. It gives back a list of Strings, with `8 characters or more`, `a digit` and `a capital`, in that order, for each one that isn’t there.',
      like: ['A list starts empty and grows with `add`.', J`import java.util.ArrayList;
import java.util.List;

class Bag {
  static List<String> pack(boolean rain) {
    List<String> bag = new ArrayList<>();
    bag.add("lunch");
    if (rain) {
      bag.add("coat");
    }
    return bag;
  }
}`],
      idea: 'Three questions, one after the other, and each can add to the list. None of them is an else of another, since several can be missing at once.',
      trace: ['The text is "sunshine".', 'It has 8 characters, so nothing is added.', 'It has no digit, and no capital, so both go in.'],
      other: ['What a bike still needs, which can be more than one thing:', J`import java.util.ArrayList;
import java.util.List;

class Bike {
  static List<String> needs(int air, boolean light) {
    List<String> list = new ArrayList<>();
    if (air < 30) {
      list.add("air");
    }
    if (!light) {
      list.add("a light");
    }
    return list;
  }
}`],
      checks: [call('missing("sunshine")', '[a digit, a capital]'), call('missing("Sun5")', '[8 characters or more]'), call('missing("river7Tango")', '[]'), call('missing("12345678")', '[a capital]'), call('missing("Seven77")', '[8 characters or more]'), call('missing("")', '[8 characters or more, a digit, a capital]')],
      code: { missing: J`static List<String> missing(String s) {
  List<String> out = new ArrayList<>();
  if (s.length() < 8) {
    out.add("8 characters or more");
  }
  if (!hasDigit(s)) {
    out.add("a digit");
  }
  if (!hasCapital(s)) {
    out.add("a capital");
  }
  return out;
}` },
      slips: [['s.length() < 8', 's.length() <= 8'], ['s.length() < 8', 's.replaceAll("[0-9]", "").length() < 8'], ['if (!hasDigit(s))', 'if (hasDigit(s))'], ['  }\n  if (!hasDigit(s)) {', '  } else if (!hasDigit(s)) {']],
    },
    {
      title: 'Every try',
      add: 'In `main`, print a line for each try: the password, a colon, and what’s missing with commas between, or `nothing missing`.',
      like: ['`String.join` puts a list together with something between.', J`String[] stops = {"home", "park", "school"};
System.out.println(String.join(" to ", stops));`],
      idea: 'An empty list needs words of its own. Ask `isEmpty()` before you join.',
      trace: ['"Sun5" gives a list with one thing in it, so there’s no comma.', '"river7Tango" gives an empty list, so it says nothing missing.'],
      other: ['Who’s on each bus, when a bus can be empty:', J`String[] none = {};
String who = none.length == 0 ? "nobody" : String.join(" and ", none);
System.out.println("Bus 2: " + who);`],
      checks: [lines('sunshine: a digit, a capital', 'Sun5: 8 characters or more', 'river7Tango: nothing missing', '12345678: a capital')],
      code: { main: J`String[] tries = {"sunshine", "Sun5", "river7Tango", "12345678"};
for (String t : tries) {
  List<String> gaps = missing(t);
  if (gaps.isEmpty()) {
    System.out.println(t + ": nothing missing");
  } else {
    System.out.println(t + ": " + String.join(", ", gaps));
  }
}` },
      slips: [['String.join(", ", gaps)', 'gaps'], ['gaps.isEmpty()', 'gaps.size() == 1']],
    },
  ],
  yours: ['Turn down one that’s in a list of common ones.', 'Say no to three of the same letter in a row.', 'Make a new one from three words and a number, with new Random(7).'],
}

export const FIRST: readonly Program[] = [TIP, GUESS, RPS, RECEIPT, PASSWORD]
