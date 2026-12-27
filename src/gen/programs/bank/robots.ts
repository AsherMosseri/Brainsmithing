// Six on robots, in plain classes: no SDK, no season's rules, and numbers made
// up for the page. Each runs on lists that stand in for a driver and a match.

import { call, given, J, lines, runs, type Program } from '../kit.ts'

const DRIVE: Program = {
  id: 'drive', name: 'DriveTest', title: 'A drivetrain that mixes',
  does: 'Turns two sticks, forward and turn, into power for the left and right wheels. It never asks for more than full power, and still turns when it’s at full speed.',
  prints: J`0.00 0.00 -> left 0.00, right 0.00
0.50 0.00 -> left 0.50, right 0.50
0.03 0.40 -> left 0.40, right -0.40
1.00 0.50 -> left 1.00, right 0.33
-1.00 0.00 -> left -1.00, right -1.00`,
  start: { main: J`double[] forward = {0.0, 0.5, 0.03, 1.0, -1.0};
double[] turn = {0.0, 0.0, 0.4, 0.5, 0.0};` },
  steps: [
    {
      title: 'No more than full',
      add: 'Write `clamp(x)`, for a double, with `static` in front. Motor power goes from -1 to 1. It gives back x when that’s in between, and the nearer end when it isn’t.',
      like: ['An early `return` deals with one case, and the rest of the method can forget about it.', J`static int ticket(int age) {
  if (age < 6) {
    return 0;
  }
  return 12;
}`],
      idea: 'There are three cases: past the top, past the bottom, and fine as it is.',
      trace: ['1.4 is past the top, so 1.0 comes back.', '-3.0 is past the bottom, so -1.0.', '0.25 is neither, so 0.25.'],
      other: ['An oven that can be set from 50 to 250 degrees:', J`static int oven(int wish) {
  if (wish > 250) {
    return 250;
  }
  if (wish < 50) {
    return 50;
  }
  return wish;
}`],
      checks: [call('clamp(1.4)', '1.0'), call('clamp(-3.0)', '-1.0'), call('clamp(0.25)', '0.25'), call('clamp(-1.0)', '-1.0')],
      code: { clamp: J`static double clamp(double x) {
  return Math.max(-1, Math.min(1, x));
}` },
      slips: [['Math.max(-1, Math.min(1, x))', 'Math.min(-1, Math.max(1, x))'], ['Math.max(-1, Math.min(1, x))', 'Math.min(1, x)'], ['Math.max(-1, Math.min(1, x))', 'Math.min(1, Math.abs(x))']],
    },
    {
      title: 'A stick at rest',
      add: 'A stick that’s let go rarely reads exactly 0. Write `quiet(x)`: it gives back 0 when x is less than 0.05 away from 0, on either side, and x when it isn’t.',
      like: ['`Math.abs` is how far a number is from 0, whichever side it’s on.', J`double off = -2.5;
System.out.println(Math.abs(off));
System.out.println(Math.abs(off) > 2);`],
      idea: 'One question covers both sides, if you ask about the distance and not about the number.',
      trace: ['x is -0.03. Its distance from 0 is 0.03, less than 0.05, so it’s 0.', 'x is -0.5. Its distance is 0.5, so it stays -0.5.'],
      other: ['A scale that shows nothing until there’s a real weight on it:', J`static double shown(double grams) {
  boolean real = Math.abs(grams) > 2;
  return real ? grams : 0;
}`],
      checks: [call('quiet(0.03)', '0.0'), call('quiet(-0.03)', '0.0'), call('quiet(-0.5)', '-0.5'), call('quiet(0.05)', '0.05'), call('quiet(1.0)', '1.0')],
      code: { quiet: J`static double quiet(double x) {
  if (Math.abs(x) < 0.05) {
    return 0;
  }
  return x;
}` },
      slips: [['Math.abs(x) < 0.05', 'x < 0.05'], ['Math.abs(x) < 0.05', 'Math.abs(x) <= 0.05'], ['  return x;', '  return Math.abs(x);']],
    },
    {
      title: 'Mix them',
      add: 'Below the class, write a class `Drive` with two double fields, `left` and `right`. `set(forward, turn)` works them out: left is forward plus turn, right is forward minus turn. Quiet both sticks first, with `DriveTest.quiet`.',
      like: ['A static method of another class is called with that class’s name in front.', J`class Tools {
  static double cm(double inches) {
    return inches * 2.54;
  }
}

class Shelf {
  double wide;

  void measure(double inches) {
    wide = Tools.cm(inches);
  }
}`],
      idea: 'Turning right means that the left wheels go faster and the right ones slower. So turn is added on one side, and taken away on the other.',
      trace: ['forward is 0.5 and turn is 0.2.', 'left is 0.7, and right is 0.3: it goes on and bends to the right.', 'With forward at 0, they run against each other, and it turns on the spot.'],
      other: ['The rents of two rooms, when one is better by some amount:', J`class Rooms {
  double front;
  double back;

  void split(double half, double better) {
    front = half + better;
    back = half - better;
  }
}`],
      checks: [
        runs('Drive d = new Drive(); d.set(0.5, 0.25); System.out.println(d.left + " " + d.right);', '0.75 0.25', 'forward 0.5, turn 0.25'),
        runs('Drive d = new Drive(); d.set(0.0, -0.5); System.out.println(d.left + " " + d.right);', '-0.5 0.5', 'forward 0, turn -0.5'),
        runs('Drive d = new Drive(); d.set(0.03, 0.5); System.out.println(d.left + " " + d.right);', '0.5 -0.5', 'forward 0.03, turn 0.5'),
      ],
      code: { '+Drive': J`class Drive {
  double left;
  double right;

  void set(double forward, double turn) {
    double f = DriveTest.quiet(forward);
    double t = DriveTest.quiet(turn);
    left = f + t;
    right = f - t;
  }
}` },
      slips: [['right = f - t', 'right = f + t'], ['left = f + t;\n    right = f - t', 'left = f - t;\n    right = f + t'], ['DriveTest.quiet(forward)', 'forward']],
    },
    {
      title: 'Full speed, and still turning',
      add: 'Forward 1 with turn 0.5 gives 1.5 and 0.5. Cut to 1, the turn gets weaker. So when either is further than 1 from 0, divide both by the bigger distance. Then `clamp` both, to be safe.',
      like: ['Dividing two numbers by the same amount keeps how they compare.', J`double tall = 30;
double wide = 20;
double most = Math.max(tall, wide);
System.out.println(tall / most);
System.out.println(wide / most);`],
      idea: 'The bigger distance is `Math.max` of the two, each without its sign. Under 1 there’s nothing to do, and dividing would even make it faster.',
      trace: ['left is 1.5 and right is 0.5. The bigger distance is 1.5.', '1.5 over 1.5 is 1. 0.5 over 1.5 is 0.333.', 'Left is still three times right, as it was.'],
      other: ['Two recipes’ sugar, shrunk to fit a bowl of 500 grams:', J`static double[] fit(double a, double b) {
  double both = a + b;
  if (both > 500) {
    a = a * 500 / both;
    b = b * 500 / both;
  }
  return new double[]{a, b};
}`],
      checks: [
        runs('Drive d = new Drive(); d.set(1.0, 0.6); System.out.println(d.left + " " + d.right);', '1.0 0.25', 'forward 1, turn 0.6'),
        runs('Drive d = new Drive(); d.set(-1.0, 0.6); System.out.println(d.left + " " + d.right);', '-0.25 -1.0', 'forward -1, turn 0.6'),
        runs('Drive d = new Drive(); d.set(0.5, 0.25); System.out.println(d.left + " " + d.right);', '0.75 0.25', 'forward 0.5, turn 0.25'),
      ],
      code: { '+Drive': J`class Drive {
  double left;
  double right;

  void set(double forward, double turn) {
    double f = DriveTest.quiet(forward);
    double t = DriveTest.quiet(turn);
    left = f + t;
    right = f - t;
    double most = Math.max(Math.abs(left), Math.abs(right));
    if (most > 1) {
      left = left / most;
      right = right / most;
    }
    left = DriveTest.clamp(left);
    right = DriveTest.clamp(right);
  }
}` },
      slips: [['    if (most > 1) {\n      left = left / most;\n      right = right / most;\n    }\n', ''], ['Math.max(Math.abs(left), Math.abs(right))', 'Math.max(left, right)'], ['most > 1', 'most > 0']],
    },
    {
      title: 'Try the sticks',
      add: 'In `main`, go through the two arrays with one `Drive`. Print a line for each pair, all with two decimals: `0.50 0.00 -> left 0.50, right 0.50`.',
      like: ['One object can be used again and again. Its fields change each time.', J`class Meter {
  double shown;

  void read(double volts) {
    shown = volts * 10;
  }

  static void show() {
    Meter m = new Meter();
    for (double v : new double[]{0.5, 1.2}) {
      m.read(v);
      System.out.printf("%.1f%n", m.shown);
    }
  }
}`],
      idea: 'Make the `Drive` before the loop. In each round, set it and then read its fields.',
      trace: ['Place 2: forward 0.03 is quiet, so it counts as 0, and turn is 0.4.', 'left is 0.40 and right is -0.40.', 'Place 3: 1.5 and 0.5 shrink to 1.00 and 0.33.'],
      other: ['Two lists of numbers side by side, four to a line:', J`double[] low = {1.5, 2};
double[] high = {4, 8.25};
for (int i = 0; i < low.length; i++) {
  double middle = (low[i] + high[i]) / 2;
  System.out.printf("%.1f %.1f middle %.2f%n", low[i], high[i], middle);
}`],
      checks: [lines('0.00 0.00 -> left 0.00, right 0.00', '0.50 0.00 -> left 0.50, right 0.50', '0.03 0.40 -> left 0.40, right -0.40', '1.00 0.50 -> left 1.00, right 0.33', '-1.00 0.00 -> left -1.00, right -1.00')],
      code: { main: J`double[] forward = {0.0, 0.5, 0.03, 1.0, -1.0};
double[] turn = {0.0, 0.0, 0.4, 0.5, 0.0};
Drive drive = new Drive();
for (int i = 0; i < forward.length; i++) {
  drive.set(forward[i], turn[i]);
  System.out.printf("%.2f %.2f -> left %.2f, right %.2f%n", forward[i], turn[i], drive.left, drive.right);
}` },
      slips: [['drive.set(forward[i], turn[i])', 'drive.set(turn[i], forward[i])'], ['drive.left, drive.right', 'drive.right, drive.left']],
    },
  ],
  yours: ['Add a slow button that takes 40 percent of everything.', 'Square the sticks, keeping their signs, for finer control near 0.', 'Mix three sticks for four wheels that can also slide sideways.'],
}

const TIMER: Program = {
  id: 'timer', name: 'MatchClock', title: 'A match timer',
  does: 'Follows a made-up match of 120 seconds. It says which part it’s in, how long that part has left, and calls out each change.',
  prints: J`0:00 auto, 20 left
0:20 change, 5 left
0:25 drive, 75 left
1:40 finish, 20 left
2:00 over`,
  start: {
    top: J`static final String[] PARTS = {"auto", "change", "drive", "finish"};
static final int[] ENDS = {20, 25, 100, 120};`,
    main: J`int last = 125;`,
  },
  steps: [
    {
      title: 'Which part?',
      add: '`ENDS` says at which second each part is over. Write `part(second)`. It gives back the name out of `PARTS`: `auto` for 0 to 19, `change` from 20 on, and so on. From 120 on it’s `over`.',
      like: ['Going up a list of limits, the first one that’s still ahead is the one you want.', J`int[] floors = {3, 7, 12};
int height = 5;
for (int i = 0; i < floors.length; i++) {
  if (height < floors[i]) {
    System.out.println("floor " + i);
    break;
  }
}`],
      idea: 'Go through the ends in order. If the second is still before an end, that’s the part. If it’s past them all, the match is over.',
      trace: ['The second is 22. It isn’t before 20.', 'It is before 25, at place 1: change.', 'Second 20 isn’t before 20 either, so it’s change too.'],
      other: ['A school grade for a birthday, by the last day that counts for each:', J`static final int[] LAST_DAY = {90, 180, 365};
static final String[] GROUPS = {"early", "middle", "late"};

static String group(int day) {
  for (int g = 0; g < LAST_DAY.length; g++) {
    if (day <= LAST_DAY[g]) {
      return GROUPS[g];
    }
  }
  return "no such day";
}`],
      checks: [call('part(0)', 'auto'), call('part(19)', 'auto'), call('part(20)', 'change'), call('part(99)', 'drive'), call('part(119)', 'finish'), call('part(120)', 'over')],
      code: { part: J`static String part(int second) {
  for (int i = 0; i < ENDS.length; i++) {
    if (second < ENDS[i]) {
      return PARTS[i];
    }
  }
  return "over";
}` },
      slips: [['second < ENDS[i]', 'second <= ENDS[i]'], ['second < ENDS[i]', 'second > ENDS[i]'], ['return "over"', 'return PARTS[3]']],
    },
    {
      title: 'How long it has left',
      add: 'Write `left(second)`. It gives back how many seconds the part that’s on still has. When the match is over, that’s 0.',
      like: ['How long until something: the time it comes, minus the time it is now.', J`int bus = 45;
int now = 38;
System.out.println(bus - now + " minutes");`],
      idea: 'You’re looking for the same end as before. This time, give back how far away it is.',
      trace: ['The second is 95. The first end that’s still ahead is 100.', 'It’s 5 away, so 5 is given back.'],
      other: ['How many more pages to the end of the chapter:', J`static int pagesLeft(int[] chapters, int page) {
  int end = 0;
  for (int length : chapters) {
    end += length;
    if (page <= end) {
      return end - page;
    }
  }
  return 0;
}`],
      checks: [call('left(0)', '20'), call('left(20)', '5'), call('left(95)', '5'), call('left(119)', '1'), call('left(130)', '0')],
      code: { left: J`static int left(int second) {
  for (int end : ENDS) {
    if (second < end) {
      return end - second;
    }
  }
  return 0;
}` },
      slips: [['end - second', 'second - end'], ['end - second', '120 - second'], ['second < end', 'second <= end']],
    },
    {
      title: 'As a clock',
      add: 'Write `clock(second)`. It gives back minutes and seconds, like `1:05`, always with two digits after the colon.',
      like: ['`%02d` shows an int in two places, with a 0 in front if it needs one.', J`System.out.println(String.format("%02d", 7));
System.out.println(String.format("%02d", 42));`],
      idea: 'Whole minutes are what / 60 gives. The seconds that don’t fill a minute are what % 60 gives.',
      trace: ['The second is 65.', '65 / 60 is 1, and 65 % 60 is 5.', '5 is shown as 05, so it’s 1:05.'],
      other: ['Pounds and ounces, with the ounces in two places:', J`static String weight(int ounces) {
  int pounds = ounces / 16;
  int rest = ounces % 16;
  return pounds + " lb " + String.format("%02d", rest);
}`],
      checks: [call('clock(65)', '1:05'), call('clock(0)', '0:00'), call('clock(59)', '0:59'), call('clock(120)', '2:00')],
      code: { clock: J`static String clock(int second) {
  return String.format("%d:%02d", second / 60, second % 60);
}` },
      slips: [['%02d', '%d'], ['second / 60, second % 60', 'second % 60, second / 60']],
    },
    {
      title: 'Call the changes',
      add: 'In `main`, count the seconds from 0 to `last`. When a new part begins, print a line: the clock, the part, and what’s left, like `0:20 change, 5 left`. For `over`, only `2:00 over`.',
      like: ['To notice a change, keep what it was the last time and compare.', J`String was = "none";
for (String light : new String[]{"red", "red", "green", "green"}) {
  if (!light.equals(was)) {
    System.out.println("Now " + light);
  }
  was = light;
}`],
      idea: 'Nearly every second is like the one before, and prints nothing. Remember the part, and speak up only when it’s another one.',
      trace: ['At second 0 there was no part before, so auto is new.', 'Seconds 1 to 19 are auto again: nothing.', 'At second 20 it’s change, and before it was auto: a line.'],
      other: ['A plant’s height, printed only on the days it grew:', J`int[] heights = {4, 4, 5, 5, 7};
int was = 0;
for (int day = 0; day < heights.length; day++) {
  if (heights[day] != was) {
    System.out.println("Day " + day + ": " + heights[day]);
  }
  was = heights[day];
}`],
      checks: [lines('0:00 auto, 20 left', '0:20 change, 5 left', '0:25 drive, 75 left', '1:40 finish, 20 left', '2:00 over'), runs('main(new String[0]);', '0:00 auto, 20 left\n0:20 change, 5 left\n0:25 drive, 75 left\n1:40 finish, 20 left\n2:00 over', 'The whole program'), given({ last: '25' }, 'The whole program, when last is 25', ['0:20 change, 5 left', '0:25 drive, 75 left'], ['1:40 finish, 20 left', '2:00 over'])],
      code: { main: J`int last = 125;
String before = "";
for (int second = 0; second <= last; second++) {
  String now = part(second);
  if (!now.equals(before)) {
    String rest = now.equals("over") ? "" : ", " + left(second) + " left";
    System.out.println(clock(second) + " " + now + rest);
  }
  before = now;
}` },
      slips: [['  before = now;\n', ''], ['now.equals("over") ? "" : ", " + left(second) + " left"', '", " + left(second) + " left"'], ['second = 0;', 'second = 1;'], ['second <= last', 'second <= 125']],
    },
  ],
  yours: ['Call out when 10 seconds are left in the finish.', 'Read the lengths of the parts, not their ends.', 'Say if a trip of 12 seconds still fits before the end.'],
}

const LAUNCHER: Program = {
  id: 'launcher', name: 'LauncherTest', title: 'A ball launcher',
  does: 'Runs a launcher’s wheel by a small state machine. It fires only when the wheel is fast enough, and stops when the button is let go.',
  prints: J`false    0 -> OFF
true     0 -> SPIN
true  1500 -> SPIN
true  3100 -> FIRE
true  2400 -> SPIN
true  3050 -> FIRE
false 2500 -> OFF
Shots: 2`,
  start: { main: J`boolean[] held = {false, true, true, true, true, true, false};
int[] speed = {0, 0, 1500, 3100, 2400, 3050, 2500};` },
  steps: [
    {
      title: 'Three states',
      add: 'Below the class, write an enum `State` with OFF, SPIN and FIRE. Beside `main`, write `next(now, held, speed)`: a State, a boolean and an int. For now: from OFF it goes to SPIN when the button is held. If not, it stays as it was.',
      like: ['An enum is a type with a few named values. == compares them.', J`enum Light { RED, GREEN }

class Crossing {
  static boolean walk(Light now) {
    return now == Light.GREEN;
  }
}`],
      idea: 'A state machine is one question: given where it is and what it sees, where does it go? Start with a single arrow, from OFF to SPIN.',
      trace: ['It’s OFF, and the button is held: SPIN.', 'It’s OFF, and the button isn’t held: OFF.', 'It’s SPIN: for now it just stays SPIN.'],
      other: ['A door that opens when someone’s near:', J`enum Door { SHUT, OPEN }

class Shop {
  static Door step(Door now, boolean near) {
    if (now == Door.SHUT && near) {
      return Door.OPEN;
    }
    return now;
  }
}`],
      checks: [call('next(State.OFF, true, 0)', 'SPIN'), call('next(State.OFF, false, 0)', 'OFF'), call('next(State.SPIN, true, 0)', 'SPIN')],
      code: {
        next: J`static State next(State now, boolean held, int speed) {
  if (now == State.OFF && held) {
    return State.SPIN;
  }
  return now;
}`,
        '+State': J`enum State { OFF, SPIN, FIRE }`,
      },
      slips: [['now == State.OFF && held', 'now == State.OFF'], ['return now', 'return State.OFF']],
    },
    {
      title: 'Fast enough',
      add: 'From SPIN, it goes to FIRE once the speed is 3000 or more. Letting go of the button comes before everything: from any state, that leads to OFF.',
      like: ['What matters most is asked first. After its `return`, nothing else has a say.', J`static String street(boolean siren, boolean green) {
  if (siren) {
    return "wait";
  }
  if (green) {
    return "walk";
  }
  return "wait";
}`],
      idea: 'Ask about the button in the first line, for every state at once. Below that, you know that it’s held.',
      trace: ['It’s SPIN at 1500, held: not fast enough, so SPIN.', 'It’s SPIN at 3000, held: FIRE.', 'It’s SPIN at 3000, not held: OFF.'],
      other: ['A kettle that clicks off at 100, or when it’s lifted:', J`static String kettle(String now, boolean lifted, int degrees) {
  if (lifted) {
    return "off";
  }
  if (now.equals("on") && degrees >= 100) {
    return "done";
  }
  return now;
}`],
      checks: [call('next(State.SPIN, true, 3000)', 'FIRE'), call('next(State.SPIN, true, 2999)', 'SPIN'), call('next(State.SPIN, false, 3100)', 'OFF'), call('next(State.FIRE, false, 3100)', 'OFF'), call('next(State.OFF, true, 3100)', 'SPIN')],
      code: { next: J`static State next(State now, boolean held, int speed) {
  if (!held) {
    return State.OFF;
  }
  if (now == State.OFF) {
    return State.SPIN;
  }
  if (now == State.SPIN && speed >= 3000) {
    return State.FIRE;
  }
  return now;
}` },
      slips: [['speed >= 3000', 'speed > 3000'], ['now == State.SPIN && speed >= 3000', 'now == State.SPIN'], ['  if (!held) {\n    return State.OFF;\n  }\n', '']],
    },
    {
      title: 'One shot, then again',
      add: 'A ball slows the wheel down. So from FIRE it always goes back to SPIN, and waits there to be fast enough again. Letting go still means OFF.',
      like: ['A `switch` on an enum has its names alone after `case`.', J`enum Season { DRY, WET }

class Farm {
  static Season after(Season s) {
    switch (s) {
      case DRY: return Season.WET;
      default: return Season.DRY;
    }
  }
}`],
      idea: 'FIRE lasts for one step only. That’s how one shot stays one shot, however fast the wheel still is.',
      trace: ['It’s FIRE at 3100, held. It goes to SPIN, though 3100 is fast enough.', 'The next step asks about the speed again.'],
      other: ['A camera flash that has to charge after each picture:', J`enum Flash { CHARGING, READY, LIT }

class Camera {
  static Flash step(Flash now, boolean full) {
    if (now == Flash.LIT) {
      return Flash.CHARGING;
    }
    if (now == Flash.CHARGING && full) {
      return Flash.READY;
    }
    return now;
  }
}`],
      checks: [call('next(State.FIRE, true, 3100)', 'SPIN'), call('next(State.FIRE, true, 2400)', 'SPIN'), call('next(State.FIRE, false, 2400)', 'OFF'), call('next(State.SPIN, true, 3000)', 'FIRE'), call('next(State.SPIN, true, 2999)', 'SPIN'), call('next(State.OFF, true, 3100)', 'SPIN')],
      code: { next: J`static State next(State now, boolean held, int speed) {
  if (!held) {
    return State.OFF;
  }
  switch (now) {
    case OFF: return State.SPIN;
    case SPIN: return speed >= 3000 ? State.FIRE : State.SPIN;
    default: return State.SPIN;
  }
}` },
      slips: [['default: return State.SPIN', 'default: return State.OFF'], ['default: return State.SPIN', 'default: return speed >= 3000 ? State.FIRE : State.SPIN']],
    },
    {
      title: 'Run it',
      add: 'In `main`, start with OFF and go through the two arrays. Print each step like `true  1500 -> SPIN`: the button takes 5 places, lined up left; the speed 5, lined up right; then the new state. Last, print `Shots: 2`.',
      like: ['`%s` also takes a boolean or an enum, and `%-7s` gives it 7 places.', J`boolean open = true;
System.out.printf("%-7s%3d%n", open, 9);
System.out.printf("%-7s%3d%n", !open, 12);`],
      idea: 'The state lasts from round to round, so it’s made before the loop. A shot is each time the new state is FIRE.',
      trace: ['It starts OFF. Not held: OFF.', 'Held at 0: SPIN. At 1500 it’s still SPIN.', 'At 3100 it’s FIRE, and the count goes to 1.'],
      other: ['A game that counts how often a door was opened:', J`boolean open = false;
int times = 0;
for (boolean push : new boolean[]{true, false, true, true}) {
  if (push) {
    open = !open;
    if (open) {
      times++;
    }
  }
  System.out.printf("%-6s%s%n", push, open ? "open" : "shut");
}
System.out.println("Opened " + times);`],
      checks: [lines('false    0 -> OFF', 'true     0 -> SPIN', 'true  1500 -> SPIN', 'true  3100 -> FIRE', 'true  2400 -> SPIN', 'true  3050 -> FIRE', 'false 2500 -> OFF', 'Shots: 2'), given({ held: '{true, true, true, true}', speed: '{3100, 3100, 3100, 2000}' }, 'The whole program, when the button is held for four steps at 3100, 3100, 3100 and 2000', ['true  3100 -> SPIN', 'true  3100 -> FIRE', 'true  3100 -> SPIN', 'true  2000 -> SPIN', 'Shots: 1'])],
      code: { main: J`boolean[] held = {false, true, true, true, true, true, false};
int[] speed = {0, 0, 1500, 3100, 2400, 3050, 2500};
State state = State.OFF;
int shots = 0;
for (int i = 0; i < held.length; i++) {
  state = next(state, held[i], speed[i]);
  if (state == State.FIRE) {
    shots++;
  }
  System.out.printf("%-5s%5d -> %s%n", held[i], speed[i], state);
}
System.out.println("Shots: " + shots);` },
      slips: [['state = next(state, held[i], speed[i])', 'state = next(State.OFF, held[i], speed[i])'], ['state == State.FIRE', 'state == State.SPIN'], ['state == State.FIRE', 'speed[i] > 3000']],
    },
  ],
  yours: ['Stop after three shots until the button is let go.', 'Give up when it’s been spinning for ten steps and isn’t fast enough.', 'Work out the speed yourself: up by 700 each step, down by 800 after a shot.'],
}

const TOGGLE: Program = {
  id: 'toggle', name: 'ToggleTest', title: 'A toggle button',
  does: 'Makes one button switch slow mode on and off. A press counts once, however long the button is held.',
  prints: J`0.8 -> 0.80
0.8 -> 0.32
0.8 -> 0.32
0.5 -> 0.20
0.5 -> 0.50
0.5 -> 0.50`,
  start: { main: J`boolean[] button = {false, true, true, false, true, true};
double[] stick = {0.8, 0.8, 0.8, 0.5, 0.5, 0.5};` },
  steps: [
    {
      title: 'On and off',
      add: 'Below the class, write a class `Toggle`. It starts off. `update(down)` is told if the button is down. If it is, the toggle switches over. `isOn()` says if it’s on.',
      like: ['`!` turns true into false and back. A field can be set to the opposite of itself.', J`class Coin {
  boolean heads = true;

  void flip() {
    heads = !heads;
  }
}`],
      idea: 'One boolean field remembers if it’s on. When the button is up, nothing changes.',
      trace: ['It starts off. update(false): still off.', 'update(true): it switches, so it’s on.', 'update(false): still on. update(true): off again.'],
      other: ['A tap that turns the other way with each quarter turn:', J`class Tap {
  private boolean running;

  void turn(int quarters) {
    if (quarters > 0) {
      running = !running;
    }
  }

  boolean isRunning() {
    return running;
  }
}`],
      checks: [
        runs('Toggle t = new Toggle(); System.out.println(t.isOn()); t.update(false); System.out.println(t.isOn()); t.update(true); System.out.println(t.isOn());', 'false\nfalse\ntrue', 'New, then up, then down'),
        runs('Toggle t = new Toggle(); t.update(true); t.update(false); System.out.println(t.isOn()); t.update(true); System.out.println(t.isOn());', 'true\nfalse', 'Down and up, then down again'),
      ],
      code: { '+Toggle': J`class Toggle {
  private boolean on;

  void update(boolean down) {
    if (down) {
      on = !on;
    }
  }

  boolean isOn() {
    return on;
  }
}` },
      slips: [['on = !on', 'on = true'], ['    if (down) {\n      on = !on;\n    }', '    on = down;']],
    },
    {
      title: 'Held is one press',
      add: 'A robot’s loop asks many times a second, so a short press is down for ten rounds or so. Let the toggle switch only when the button goes from up to down.',
      like: ['A second field can remember what was true the last time.', J`class Bell {
  private boolean wasOpen;
  int rings;

  void door(boolean open) {
    if (wasOpen && !open) {
      rings++;
    }
    wasOpen = open;
  }
}`],
      idea: 'A press is a moment: down now, and not down the time before. To know that, the object has to remember one more thing.',
      trace: ['down, and it was up before: switch, so it’s on.', 'down again, and it was down before: nothing.', 'up: nothing, but remember it. down: switch.'],
      other: ['Counting the people who step onto a mat, not how long they stand on it:', J`class Mat {
  private boolean before;
  private int people;

  void sense(boolean weight) {
    boolean arrived = weight && !before;
    if (arrived) {
      people++;
    }
    before = weight;
  }

  int count() {
    return people;
  }
}`],
      checks: [
        runs('Toggle t = new Toggle(); t.update(true); t.update(true); System.out.println(t.isOn()); t.update(true); System.out.println(t.isOn());', 'true\ntrue', 'Down for three rounds'),
        runs('Toggle t = new Toggle(); t.update(true); t.update(true); t.update(false); t.update(false); t.update(true); t.update(true); System.out.println(t.isOn());', 'false', 'Two presses, each held for two rounds'),
        runs('Toggle a = new Toggle(); Toggle b = new Toggle(); a.update(true); b.update(true); System.out.println(a.isOn() + " " + b.isOn());', 'true true', 'Two toggles, each pressed once'),
      ],
      code: { '+Toggle': J`class Toggle {
  private boolean on;
  private boolean was;

  void update(boolean down) {
    if (down && !was) {
      on = !on;
    }
    was = down;
  }

  boolean isOn() {
    return on;
  }
}` },
      slips: [['    was = down;\n', '    was = true;\n'], ['private boolean was', 'private static boolean was'], ['down && !was', 'down && was']],
    },
    {
      title: 'What it’s for',
      add: 'Write `power(stick, slow)` beside `main`. It gives back the stick’s value, or 40 percent of it when `slow` is true.',
      like: ['`? :` picks one of two values.', J`static int fare(int price, boolean child) {
  return child ? price / 2 : price;
}`],
      idea: 'Slow mode doesn’t change where the stick can go, only how much it counts.',
      trace: ['The stick is at 0.5 and slow is true.', '40 percent of 0.5 is 0.2.', 'With slow false, it’s 0.5.'],
      other: ['A lamp’s brightness at night, a quarter of the day’s:', J`static double bright(double set, boolean night) {
  if (night) {
    return set / 4;
  }
  return set;
}`],
      checks: [call('power(0.5, true)', '0.2'), call('power(0.5, false)', '0.5'), call('power(-1.0, true)', '-0.4')],
      code: { power: J`static double power(double stick, boolean slow) {
  return slow ? stick * 0.4 : stick;
}` },
      slips: [['stick * 0.4 : stick', 'stick : stick * 0.4'], ['stick * 0.4', '0.4'], ['stick * 0.4', 'stick - 0.4']],
    },
    {
      title: 'Six rounds',
      add: 'In `main`, go through the two arrays with one toggle. Tell it about the button, then print the stick and the power: `0.8 -> 0.32`, with one decimal and two.',
      like: ['Tell the object first, then ask it.', J`class Steps {
  private int n;

  void add(int more) {
    n += more;
  }

  int get() {
    return n;
  }

  static void show() {
    Steps s = new Steps();
    s.add(3);
    System.out.println(s.get());
  }
}`],
      idea: 'The toggle is made once, before the loop. A new one in each round would forget everything.',
      trace: ['Round 0: up, so it’s off, and 0.8 stays 0.80.', 'Round 1: down, so it’s on: 0.32. Round 2: still held, still on.', 'Round 4: pressed again, so it’s off, and 0.5 stays 0.50.'],
      other: ['A score board that’s told about each goal, then read:', J`class Board {
  private int home;

  void goal(boolean ours) {
    if (ours) {
      home++;
    }
  }

  static void show() {
    Board b = new Board();
    boolean[] goals = {true, false, true};
    for (int i = 0; i < goals.length; i++) {
      b.goal(goals[i]);
      System.out.printf("%d: %d%n", i, b.home);
    }
  }
}`],
      checks: [lines('0.8 -> 0.80', '0.8 -> 0.32', '0.8 -> 0.32', '0.5 -> 0.20', '0.5 -> 0.50', '0.5 -> 0.50')],
      code: { main: J`boolean[] button = {false, true, true, false, true, true};
double[] stick = {0.8, 0.8, 0.8, 0.5, 0.5, 0.5};
Toggle slow = new Toggle();
for (int i = 0; i < button.length; i++) {
  slow.update(button[i]);
  System.out.printf("%.1f -> %.2f%n", stick[i], power(stick[i], slow.isOn()));
}` },
      slips: [['  slow.update(button[i]);\n  System.out.printf("%.1f -> %.2f%n", stick[i], power(stick[i], slow.isOn()));', '  System.out.printf("%.1f -> %.2f%n", stick[i], power(stick[i], slow.isOn()));\n  slow.update(button[i]);'], ['slow.isOn()', 'button[i]']],
    },
  ],
  yours: ['Let one button go through three speeds, around and around.', 'Switch when the button is let go, not when it’s pressed.', 'Count how many rounds it was held, and do something else after 20.'],
}

const SLOW: Program = {
  id: 'slow', name: 'Approach', title: 'Slow down near the target',
  does: 'Drives a make-believe robot to a target. Far away it goes at full power, near it eases off, and it stops where it’s meant to.',
  prints: J`  0.0 cm, power 1.00
 20.0 cm, power 1.00
 40.0 cm, power 0.80
 56.0 cm, power 0.48
 65.6 cm, power 0.29
 71.4 cm, power 0.20
 75.4 cm, power 0.20
 79.4 cm, power 0.00
There, in 7 steps`,
  start: { main: J`double target = 80;
double at = 0;` },
  steps: [
    {
      title: 'Ease off',
      add: 'Write `power(distance)`, for a distance in cm. From 50 cm on it’s full power, 1.0. Nearer than that, it goes down in step with the distance: 25 cm gives 0.5.',
      like: ['A part of something is that part divided by the whole.', J`double full = 60;
double now = 15;
System.out.println(now / full);`],
      idea: 'Under 50 cm, ask what part of 50 it is. At 50 that’s exactly 1, so the two rules meet with no jump.',
      trace: ['80 cm is 50 or more: 1.0.', '25 cm is half of 50: 0.5.', '10 cm is a fifth of it: 0.2.'],
      other: ['A plant’s light, full at 8 hours and less for fewer:', J`static double light(double hours) {
  if (hours >= 8) {
    return 1;
  }
  return hours / 8;
}`],
      checks: [call('power(80.0)', '1.0'), call('power(50.0)', '1.0'), call('power(25.0)', '0.5'), call('power(40.0)', '0.8'), call('power(49.0)', '0.98')],
      code: { power: J`static double power(double distance) {
  if (distance >= 50) {
    return 1;
  }
  return distance / 50;
}` },
      slips: [['distance / 50', '50 / distance'], ['  if (distance >= 50) {\n    return 1;\n  }\n', ''], ['distance / 50', 'distance / 100']],
    },
    {
      title: 'Enough to move, and enough',
      add: 'With very little power, wheels don’t turn at all. So let `power` never be under 0.2, until it’s less than 1 cm away. Then it’s close enough: 0.',
      like: ['Three cases in a row: the special one first, then what’s left.', J`static int fee(int minutes) {
  if (minutes < 5) {
    return 0;
  }
  if (minutes < 60) {
    return 2;
  }
  return 4;
}`],
      idea: 'Ask about close enough first. After that, the bigger of 0.2 and what you had before is the answer.',
      trace: ['0.5 cm: less than 1, so 0.', '5 cm: a tenth of 50 is 0.1, and that’s under 0.2, so 0.2.', '25 cm: 0.5 is more than 0.2, so it stays.'],
      other: ['A tip that’s 10 percent but never under a dollar, and nothing for a free meal:', J`static double tip(double bill) {
  if (bill == 0) {
    return 0;
  }
  return Math.max(1, bill / 10);
}`],
      checks: [call('power(0.5)', '0.0'), call('power(5.0)', '0.2'), call('power(1.0)', '0.2'), call('power(25.0)', '0.5'), call('power(80.0)', '1.0')],
      code: { power: J`static double power(double distance) {
  if (distance < 1) {
    return 0;
  }
  if (distance >= 50) {
    return 1;
  }
  return Math.max(0.2, distance / 50);
}` },
      slips: [['Math.max(0.2, distance / 50)', 'Math.min(0.2, distance / 50)'], ['distance < 1', 'distance <= 1'], ['Math.max(0.2, distance / 50)', '0.2 + distance / 50']],
    },
    {
      title: 'If it rolls past',
      add: 'If it rolls past, the distance is below 0, and it has to come back. Let `power` give the same size as before with a minus: -25 cm gives -0.5.',
      like: ['`Math.signum` is 1.0 for a number above 0, and -1.0 for one below.', J`System.out.println(Math.signum(-8.5));
System.out.println(3 * Math.signum(-8.5));`],
      idea: 'Work out the size from how far it is, whichever side. Put the sign back at the end.',
      trace: ['-25 cm is 25 cm away, and that gives 0.5.', 'The sign goes back on: -0.5.', '-0.5 cm is close enough, so 0.'],
      other: ['A discount by how far a price is from 100, up or down:', J`static double change(double price) {
  double off = price - 100;
  double size = Math.min(10, Math.abs(off) / 2);
  return off < 0 ? -size : size;
}`],
      checks: [call('power(-25.0)', '-0.5'), call('power(-80.0)', '-1.0'), call('power(-5.0)', '-0.2'), call('power(-1.0)', '-0.2'), call('power(-0.5) == 0', 'true'), call('power(25.0)', '0.5')],
      code: { power: J`static double power(double distance) {
  double away = Math.abs(distance);
  if (away < 1) {
    return 0;
  }
  double size = Math.min(1, Math.max(0.2, away / 50));
  return size * Math.signum(distance);
}` },
      slips: [['size * Math.signum(distance)', 'size'], ['away < 1', 'distance < 1'], ['size * Math.signum(distance)', '-size']],
    },
    {
      title: 'Drive there',
      add: 'In `main`, each step moves it 20 cm at full power. At power 0.5 it moves 10 cm. Print where it is and the power until that’s 0, then `There, in 7 steps`. Count the moves, not the lines. Never go past 50 steps.',
      like: ['A `for` can have a limit and still end earlier with `break`.', J`double water = 100;
int days;
for (days = 0; days < 30; days++) {
  if (water < 20) {
    break;
  }
  water = water / 2;
}
System.out.println(days + " days");`],
      idea: 'In each step: work out the power from what’s left, print, and stop if it’s 0. Only then move. The limit is there in case it never arrives.',
      trace: ['At 0, there’s 80 to go: power 1, so it moves 20.', 'At 40 there’s 40 to go: power 0.8, so it moves 16.', 'At 79.4 it’s less than 1 cm away: power 0, and it stops.'],
      other: ['Saving up, with a limit of a year:', J`double saved = 0;
int week = 0;
while (saved < 90 && week < 52) {
  saved += 12.5;
  week++;
  System.out.printf("Week %2d: %6.2f%n", week, saved);
}
System.out.println("Done in week " + week);`],
      checks: [
        { main: ['  0.0 cm, power 1.00', ' 20.0 cm, power 1.00', ' 40.0 cm, power 0.80', ' 56.0 cm, power 0.48', ' 65.6 cm, power 0.29', ' 71.4 cm, power 0.20', ' 75.4 cm, power 0.20', ' 79.4 cm, power 0.00', 'There, in 7 steps'], never: ['There, in 8 steps'] },
        given({ target: '100000' }, 'The whole program, when the target is 100,000 cm away: too far for 50 steps', ['  0.0 cm, power 1.00', '980.0 cm, power 1.00'], ['1020.0 cm, power 1.00']),
      ],
      code: { main: J`double target = 80;
double at = 0;
for (int step = 0; step <= 50; step++) {
  double p = power(target - at);
  System.out.printf("%5.1f cm, power %.2f%n", at, p);
  if (p == 0) {
    System.out.println("There, in " + step + " steps");
    break;
  }
  at += 20 * p;
}` },
      slips: [['power(target - at)', 'power(at - target)'], ['at += 20 * p', 'at += 20'], ['%5.1f', '%.1f'], ['step <= 50', 'step <= 500']],
    },
  ],
  yours: ['Start at 100, and drive back to 80.', 'Limit how fast the power may go up, so it starts gently too.', 'Let each step slip by a few percent, with new Random(7), and see if it still arrives.'],
}

const CYCLES: Program = {
  id: 'cycles', name: 'CyclePlanner', title: 'A cycle-time planner',
  does: 'Compares ways to spend a match. It works out how many trips fit, what they’re worth, and whether to stop early for the bonus at the end.',
  prints: J`Close: 15 trips, best 47
Far: 6 trips, best 54
Mixed: 10 trips, best 50
Take Far
For 60 points, 5 at a time: 7 seconds a trip`,
  start: { top: J`static final int STOP_EARLY = 10;
static final int BONUS = 8;`, main: J`int seconds = 90;
String[] names = {"Close", "Far", "Mixed"};
int[] cycle = {6, 14, 9};
int[] each = {3, 9, 5};` },
  steps: [
    {
      title: 'Whole trips',
      add: 'Write `trips(seconds, cycle)`, with two ints: the time there is, and how long one trip takes. It gives back how many whole trips fit.',
      like: ['An int divided by an int is cut off, never rounded up.', J`int eggs = 29;
System.out.println(eggs / 12);
System.out.println(eggs % 12);`],
      idea: 'A trip that isn’t finished when time runs out is worth nothing. So only whole ones count, and int division does just that.',
      trace: ['There are 90 seconds, and a trip takes 14.', '6 trips take 84. A seventh would need 98.', 'So it’s 6.'],
      other: ['How many full boxes a pile of balls makes:', J`static int boxes(int balls, int inBox) {
  if (inBox == 0) {
    return 0;
  }
  return balls / inBox;
}`],
      checks: [call('trips(90, 14)', '6'), call('trips(90, 9)', '10'), call('trips(5, 6)', '0')],
      code: { trips: J`static int trips(int seconds, int cycle) {
  return seconds / cycle;
}` },
      slips: [['seconds / cycle', 'seconds / cycle + 1'], ['seconds / cycle', 'seconds % cycle'], ['seconds / cycle', 'cycle / seconds']],
    },
    {
      title: 'What they’re worth',
      add: 'Write `points(seconds, cycle, each)`: the points from all the trips that fit, when each trip is worth `each`.',
      like: ['A method can hand on two of its values and use the third itself.', J`static int rows(int chairs, int wide) {
  return chairs / wide;
}

static int candles(int chairs, int wide, int perRow) {
  return rows(chairs, wide) * perRow;
}`],
      idea: 'You know how many trips there are, thanks to the method before. Each of them brings the same.',
      trace: ['90 seconds with 14 a trip is 6 trips.', '6 trips with 9 points each is 54.'],
      other: ['Pages read in an evening, in whole chapters only:', J`static int chapters(int minutes, int perChapter) {
  return minutes / perChapter;
}

static int pages(int minutes, int perChapter, int length) {
  int done = chapters(minutes, perChapter);
  return done * length;
}`],
      checks: [call('points(90, 14, 9)', '54'), call('points(90, 6, 3)', '45'), call('points(5, 6, 3)', '0')],
      code: { points: J`static int points(int seconds, int cycle, int each) {
  return trips(seconds, cycle) * each;
}` },
      slips: [['trips(seconds, cycle) * each', 'seconds * each / cycle'], ['trips(seconds, cycle) * each', 'trips(seconds, cycle) + each']],
    },
    {
      title: 'Stop early, or go on?',
      add: 'Whoever stops `STOP_EARLY` seconds before the end gets `BONUS` points. Write `best(seconds, cycle, each)`. It gives back the points of the better choice: going on to the end, or stopping early.',
      like: ['Work out both, then take the better one.', J`static double cheaper(double miles) {
  double taxi = 4 + 2 * miles;
  double bus = 2.5;
  return Math.min(taxi, bus);
}`],
      idea: 'Stopping early is the same plan with less time, and the bonus on top. You have a method for the points in any amount of time.',
      trace: ['To the end: 15 trips of 3 is 45.', 'Stopping early leaves 80 seconds: 13 trips, 39 points, and 8 more is 47.', '47 is better than 45.'],
      other: ['Selling lemonade all day, or closing at four and getting paid for the band:', J`static int day(int hours, int perHour) {
  int all = hours * perHour;
  int withBand = (hours - 3) * perHour + 40;
  if (withBand > all) {
    return withBand;
  }
  return all;
}`],
      checks: [call('best(90, 6, 3)', '47'), call('best(90, 14, 9)', '54'), call('best(90, 9, 5)', '50'), call('best(10, 5, 1)', '8')],
      code: { best: J`static int best(int seconds, int cycle, int each) {
  int goOn = points(seconds, cycle, each);
  int stop = points(seconds - STOP_EARLY, cycle, each) + BONUS;
  return Math.max(goOn, stop);
}` },
      slips: [['points(seconds - STOP_EARLY, cycle, each) + BONUS', 'points(seconds, cycle, each) + BONUS'], ['Math.max(goOn, stop)', 'stop'], ['Math.max(goOn, stop)', 'Math.min(goOn, stop)']],
    },
    {
      title: 'How fast is fast enough?',
      add: 'Write `needed(seconds, goal, each)`. It gives back the longest a trip may take, in whole seconds, to still make `goal` points in time. If it can’t be done, that’s 0.',
      like: ['To round a division up, add one less than what you divide by.', J`int people = 13;
int perCar = 4;
int cars = (people + perCar - 1) / perCar;
System.out.println(cars);`],
      idea: 'Turn it around. First, how many trips does the goal take, with a part of a trip counted as a whole one? Then divide the time between them.',
      trace: ['The goal is 58, with 5 points a trip. 11 trips make 55, so it takes 12.', '90 seconds divided by 12 is 7 whole seconds.'],
      other: ['How thick a slice may be, when everyone gets one and cakes come whole:', J`static int slices(int guests, int perCake) {
  int cakes = guests / perCake;
  if (guests % perCake > 0) {
    cakes++;
  }
  return cakes * perCake;
}`],
      checks: [call('needed(90, 60, 5)', '7'), call('needed(90, 58, 5)', '7'), call('needed(90, 54, 9)', '15'), call('needed(90, 55, 9)', '12'), call('needed(10, 100, 1)', '0')],
      code: { needed: J`static int needed(int seconds, int goal, int each) {
  int trips = (goal + each - 1) / each;
  return seconds / trips;
}` },
      slips: [['(goal + each - 1) / each', 'goal / each'], ['(goal + each - 1) / each', 'goal / each + 1'], ['seconds / trips', 'seconds / trips + 1']],
    },
    {
      title: 'The plans',
      add: 'In `main`, print a line for each plan, like `Close: 15 trips, best 47`. Then `Take Far`, for the plan with the best points. Last, how long a trip may take for 60 points: `For 60 points, 5 at a time: 7 seconds a trip`.',
      like: ['Keep the place of the best one, and you have its name and its number.', J`String[] pies = {"apple", "plum"};
int[] votes = {4, 9};
int top = 0;
for (int i = 1; i < pies.length; i++) {
  if (votes[i] > votes[top]) {
    top = i;
  }
}
System.out.println(pies[top]);`],
      idea: 'One loop can print each plan and keep the place of the best so far. Its name is only printed after the loop.',
      trace: ['Close has 47, and it’s the best so far.', 'Far has 54, so now it’s Far. Mixed has 50, so nothing changes.'],
      other: ['The warmest of three rooms, said at the end:', J`String[] rooms = {"attic", "hall", "cellar"};
double[] warm = {24.5, 21, 14};
int most = 0;
for (int i = 0; i < rooms.length; i++) {
  System.out.println(rooms[i] + ": " + warm[i]);
  if (warm[i] > warm[most]) {
    most = i;
  }
}
System.out.println("Sit in the " + rooms[most]);`],
      checks: [lines('Close: 15 trips, best 47', 'Far: 6 trips, best 54', 'Mixed: 10 trips, best 50', 'Take Far', 'For 60 points, 5 at a time: 7 seconds a trip')],
      code: { main: J`int seconds = 90;
String[] names = {"Close", "Far", "Mixed"};
int[] cycle = {6, 14, 9};
int[] each = {3, 9, 5};
int top = 0;
for (int i = 0; i < names.length; i++) {
  int score = best(seconds, cycle[i], each[i]);
  System.out.println(names[i] + ": " + trips(seconds, cycle[i]) + " trips, best " + score);
  if (score > best(seconds, cycle[top], each[top])) {
    top = i;
  }
}
System.out.println("Take " + names[top]);
System.out.println("For 60 points, 5 at a time: " + needed(seconds, 60, 5) + " seconds a trip");` },
      slips: [['    top = i;', '    top = 0;'], ['trips(seconds, cycle[i])', 'trips(seconds, each[i])']],
    },
  ],
  yours: ['Let the first trip be shorter, since the robot starts with something loaded.', 'Say how much a second saved on each trip is worth.', 'Try every mix of close and far trips, and find the best.'],
}

export const ROBOTS: readonly Program[] = [DRIVE, TIMER, LAUNCHER, TOGGLE, SLOW, CYCLES]
