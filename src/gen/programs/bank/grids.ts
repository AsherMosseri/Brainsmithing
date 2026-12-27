// Grids: a maze to walk, the Game of Life, a referee for tic-tac-toe, and a
// snake played by a list of moves.

import { call, given, J, lines, runs, type Program } from '../kit.ts'

const MAZE: Program = {
  id: 'maze', name: 'Maze', title: 'Walk a maze',
  does: 'Follows a list of moves through a maze, bumps into its walls, and draws the way it went.',
  prints: J`#######
#S*#..#
##*#.##
#.***E#
#######
Out!`,
  start: {
    top: J`static final String[] MAP = {
  "#######",
  "#S.#..#",
  "##.#.##",
  "#....E#",
  "#######"
};`,
    main: J`String moves = "RDDDRRR";`,
  },
  steps: [
    {
      title: 'Where is it?',
      add: 'Write `find(map, sign)`, with an array of Strings and a char, and `static` in front of it. It gives back an `int[]` with the row and the column where that sign is, or `null` if it’s nowhere.',
      like: ['A map in Strings is read row by row, and each row letter by letter.', J`String[] rows = {"ab", "cd"};
for (int r = 0; r < rows.length; r++) {
  for (int c = 0; c < rows[r].length(); c++) {
    System.out.println(r + "," + c + " " + rows[r].charAt(c));
  }
}`],
      idea: 'Look at every place. The moment the sign is there, hand back the two numbers together, in a small array.',
      trace: ['The sign is S. Row 0 is all wall.', 'Row 1: column 0 is a wall, and column 1 is S.', 'So [1, 1] is given back.'],
      other: ['The seat of whoever has a red hat, in a room of rows:', J`static int[] redHat(char[][] hats) {
  for (int row = 0; row < hats.length; row++) {
    for (int seat = 0; seat < hats[row].length; seat++) {
      if (hats[row][seat] == 'r') {
        return new int[]{row, seat};
      }
    }
  }
  return null;
}`],
      checks: [
        runs("int[] at = find(MAP, 'S'); System.out.println(at[0] + \",\" + at[1]);", '1,1', 'The S in the map'),
        runs("int[] at = find(MAP, 'E'); System.out.println(at[0] + \",\" + at[1]);", '3,5', 'The E in the map'),
        call("find(MAP, 'Z') == null", 'true'),
      ],
      code: { find: J`static int[] find(String[] map, char sign) {
  for (int r = 0; r < map.length; r++) {
    for (int c = 0; c < map[r].length(); c++) {
      if (map[r].charAt(c) == sign) {
        return new int[]{r, c};
      }
    }
  }
  return null;
}` },
      slips: [['new int[]{r, c}', 'new int[]{c, r}'], ['return null', 'return new int[]{0, 0}'], ['c < map[r].length()', 'c < map.length']],
    },
    {
      title: 'Is there room?',
      add: 'Write `open(map, row, col)`. It gives back true when you can stand there: the place is on the map, and it isn’t a wall `#`.',
      like: ['With &&, what’s on the right is only asked when the left is true.', J`static boolean starts(String s, char c) {
  return s.length() > 0 && s.charAt(0) == c;
}`],
      idea: 'Ask if the row and the column are on the map before looking at the sign. The other way around, Java stops with an error at the edge.',
      trace: ['Row 1, column 2 is a dot: true.', 'Row 0, column 0 is a wall: false.', 'Row -1 isn’t on the map: false, and nothing is looked up.'],
      other: ['Whether a seat number is real and free:', J`static boolean free(boolean[] taken, int seat) {
  if (seat < 0 || seat >= taken.length) {
    return false;
  }
  return !taken[seat];
}`],
      checks: [call('open(MAP, 1, 2)', 'true'), call('open(MAP, 0, 0)', 'false'), call('open(MAP, -1, 3)', 'false'), call('open(MAP, 3, 7)', 'false'), call('open(MAP, 5, 1)', 'false'), call('open(MAP, 3, 5)', 'true'), call('open(MAP, 1, -1)', 'false'), call('open(new String[]{"..", ".."}, 0, 0)', 'true')],
      code: { open: J`static boolean open(String[] map, int row, int col) {
  if (row < 0 || row >= map.length || col < 0 || col >= map[row].length()) {
    return false;
  }
  return map[row].charAt(col) != '#';
}` },
      slips: [['row < 0 || ', ''], ["!= '#'", "== '.'"], ['col >= map[row].length()', 'col > map[row].length()']],
    },
    {
      title: 'Take the steps',
      add: 'Write `walk(map, moves)`. From S, go through the letters: U is up, D down, L left, R right. A step into a wall does nothing. It gives back the row and column where you end.',
      like: ['Down is a row more, and right is a column more.', J`int row = 4;
int col = 4;
char way = 'L';
if (way == 'L') {
  col--;
}
System.out.println(row + "," + col);`],
      idea: 'Work out where the step would lead, in two new variables. Only if that place is open does it become where you are.',
      trace: ['You’re at [1, 1]. R would be [1, 2], which is open: there you are.', 'D would be [2, 2], open. D again, [3, 2], open.', 'D once more would be [4, 2], a wall. You stay at [3, 2].'],
      other: ['An elevator that ignores a floor that doesn’t exist:', J`static int ride(String buttons, int top) {
  int floor = 0;
  for (char b : buttons.toCharArray()) {
    int next = b == '+' ? floor + 1 : floor - 1;
    if (next >= 0 && next <= top) {
      floor = next;
    }
  }
  return floor;
}`],
      checks: [
        runs('int[] at = walk(MAP, "R"); System.out.println(at[0] + "," + at[1]);', '1,2', 'The move R'),
        runs('int[] at = walk(MAP, "LU"); System.out.println(at[0] + "," + at[1]);', '1,1', 'The moves L and U, both into walls'),
        runs('int[] at = walk(MAP, "RDDDRR"); System.out.println(at[0] + "," + at[1]);', '3,4', 'The moves R, D, D, D, R, R'),
        runs('int[] at = walk(MAP, "RDDU"); System.out.println(at[0] + "," + at[1]);', '2,2', 'The moves R, D, D, U'),
        runs('int[] at = walk(MAP, "RDDL"); System.out.println(at[0] + "," + at[1]);', '3,1', 'The moves R, D, D, L'),
      ],
      code: { walk: J`static int[] walk(String[] map, String moves) {
  int[] at = find(map, 'S');
  for (char m : moves.toCharArray()) {
    int row = at[0];
    int col = at[1];
    if (m == 'U') {
      row--;
    } else if (m == 'D') {
      row++;
    } else if (m == 'L') {
      col--;
    } else if (m == 'R') {
      col++;
    }
    if (open(map, row, col)) {
      at = new int[]{row, col};
    }
  }
  return at;
}` },
      slips: [['    if (open(map, row, col)) {\n      at = new int[]{row, col};\n    }', '    at = new int[]{row, col};'], ["m == 'U') {\n      row--", "m == 'U') {\n      row++"], ['at = new int[]{row, col}', 'return at']],
    },
    {
      title: 'Draw the way',
      add: 'Write `draw(map, moves)`. It prints the map with a `*` on every dot you’ve stood on. S and E stay as they are.',
      like: ['A String can’t change, and an array of chars can. `toCharArray` makes one, and `new String` turns it back.', J`char[] row = "a.c".toCharArray();
row[1] = 'b';
System.out.println(new String(row));`],
      idea: 'Make a grid of chars from the map. For each part of the way, `walk` can tell you where you are after that many moves.',
      trace: ['After 1 move you’re at [1, 2]: that dot becomes a star.', 'After 2 moves it’s [2, 2], and so on.', 'When all are done, the rows are printed one by one.'],
      other: ['Marking the seats that were sold:', J`static void sold(String[] hall, int[][] seats) {
  char[][] g = new char[hall.length][];
  for (int r = 0; r < hall.length; r++) {
    g[r] = hall[r].toCharArray();
  }
  for (int[] s : seats) {
    g[s[0]][s[1]] = 'x';
  }
  for (char[] row : g) {
    System.out.println(new String(row));
  }
}`],
      checks: [
        runs('draw(MAP, "RD");', '#######\n#S*#..#\n##*#.##\n#....E#\n#######'),
        runs('draw(MAP, "L");', '#######\n#S.#..#\n##.#.##\n#....E#\n#######'),
        runs('draw(MAP, "RDDLRRRR");', '#######\n#S*#..#\n##*#.##\n#****E#\n#######'),
      ],
      code: { draw: J`static void draw(String[] map, String moves) {
  char[][] grid = new char[map.length][];
  for (int r = 0; r < map.length; r++) {
    grid[r] = map[r].toCharArray();
  }
  for (int n = 1; n <= moves.length(); n++) {
    int[] at = walk(map, moves.substring(0, n));
    if (grid[at[0]][at[1]] == '.') {
      grid[at[0]][at[1]] = '*';
    }
  }
  for (char[] row : grid) {
    System.out.println(new String(row));
  }
}` },
      slips: [['n <= moves.length()', 'n < moves.length()'], ["    if (grid[at[0]][at[1]] == '.') {\n      grid[at[0]][at[1]] = '*';\n    }", "    grid[at[0]][at[1]] = '*';"], ['int n = 1; n <= moves.length(); n++', 'int n = moves.length(); n <= moves.length(); n++']],
    },
    {
      title: 'Out, or not',
      add: 'In `main`, draw the way for the moves. Then print `Out!` if you end on E, and `Still inside.` if not.',
      like: ['Two places are the same when both numbers are.', J`int[] me = {2, 5};
int[] door = {2, 6};
boolean there = me[0] == door[0] && me[1] == door[1];
System.out.println(there);`],
      idea: '`walk` tells you where you end. Compare that with where E is, or look at the sign that’s there.',
      trace: ['The moves end at [3, 5].', 'E is at [3, 5] too, so you’re out.'],
      other: ['Whether a dart hit the middle of the board:', J`String[] board = {"...", ".o.", "..."};
int[] dart = {1, 1};
char hit = board[dart[0]].charAt(dart[1]);
System.out.println(hit == 'o' ? "Middle" : "Close");`],
      checks: [
        lines('#S*#..#', '##*#.##', '#.***E#', 'Out!'),
        given({ moves: '"RDDDRR"' }, 'The whole program, when the moves are RDDDRR, one short of E', ['#.***E#', 'Still inside.'], ['Out!']),
        given({ moves: '"RDDRRUUR"' }, 'The whole program, when the moves are RDDRRUUR, in E’s column', ['#S*#**#', 'Still inside.'], ['Out!']),
      ],
      code: { main: J`String moves = "RDDDRRR";
draw(MAP, moves);
int[] end = walk(MAP, moves);
if (MAP[end[0]].charAt(end[1]) == 'E') {
  System.out.println("Out!");
} else {
  System.out.println("Still inside.");
}` },
      slips: [["== 'E'", "== 'S'"], ['draw(MAP, moves);\n', ''], ["MAP[end[0]].charAt(end[1]) == 'E'", "end[1] == find(MAP, 'E')[1]"], ["== 'E'", "!= '#'"]],
    },
  ],
  yours: ['Draw a bigger maze, and find the moves for it.', 'Count the bumps.', 'Let it find the way itself: keep a wall on your right.'],
}

const LIFE: Program = {
  id: 'life', name: 'Life', title: 'Game of Life',
  does: 'Plays Conway’s Game of Life for a few turns. Cells live, die and are born by how many neighbors they have, and this shape walks.',
  prints: J`Turn 0
.#...
..#..
###..
.....
Turn 1
.....
#.#..
.##..
.#...
Turn 2
.....
..#..
#.#..
.##..`,
  start: { main: J`String[] first = {".#...", "..#..", "###..", "....."};` },
  steps: [
    {
      title: 'Read the picture',
      add: 'Write `read(rows)`. It turns an array of Strings into a `boolean[][]`: true where there’s a `#`, which is a living cell, and false for a dot.',
      like: ['A grid is made with its rows and columns, and starts out all false.', J`boolean[][] lights = new boolean[2][3];
lights[1][2] = true;
System.out.println(lights[1][2] + " " + lights[0][0]);`],
      idea: 'The new grid is as big as the picture. Go through every place, and copy whether it’s a #.',
      trace: ['The rows are "#." and ".#", so the grid is 2 by 2.', 'Row 0: true, then false. Row 1: false, then true.'],
      other: ['A page of digits as a grid of ints:', J`static int[][] digits(String[] page) {
  int[][] out = new int[page.length][page[0].length()];
  for (int r = 0; r < page.length; r++) {
    for (int c = 0; c < page[r].length(); c++) {
      out[r][c] = page[r].charAt(c) - '0';
    }
  }
  return out;
}`],
      checks: [
        runs('boolean[][] g = read(new String[]{"#.", ".#"}); System.out.println(g[0][0] + " " + g[0][1] + " " + g[1][0] + " " + g[1][1]);', 'true false false true', 'The rows "#." and ".#"'),
        runs('boolean[][] g = read(new String[]{"...", "..#"}); System.out.println(g.length + " by " + g[0].length + " " + g[1][2]);', '2 by 3 true', 'The rows "..." and "..#"'),
      ],
      code: { read: J`static boolean[][] read(String[] rows) {
  boolean[][] grid = new boolean[rows.length][rows[0].length()];
  for (int r = 0; r < rows.length; r++) {
    for (int c = 0; c < rows[r].length(); c++) {
      grid[r][c] = rows[r].charAt(c) == '#';
    }
  }
  return grid;
}` },
      slips: [["== '#'", "== '.'"], ['new boolean[rows.length][rows[0].length()]', 'new boolean[rows[0].length()][rows[0].length()]']],
    },
    {
      title: 'Show it',
      add: 'Write `show(grid)`. It prints the grid, a line for each row, with `#` for a living cell and a dot for the others.',
      like: ['`print` stays on the line, and an empty `println` ends it.', J`int[][] g = {{1, 2}, {3, 4}};
for (int[] row : g) {
  for (int n : row) {
    System.out.print(n + " ");
  }
  System.out.println();
}`],
      idea: 'Two loops: one for the rows, one for what’s in a row. The line ends once for each row, after its last cell.',
      trace: ['Row 0 holds true and false: # and a dot, then the line ends.', 'Row 1 holds false and true: a dot and #.'],
      other: ['Which seats are taken, drawn as x and o:', J`static void hall(boolean[][] taken) {
  for (boolean[] row : taken) {
    String line = "";
    for (boolean t : row) {
      line += t ? 'x' : 'o';
    }
    System.out.println(line);
  }
}`],
      checks: [
        runs('show(read(new String[]{"#.", ".#"}));', '#.\n.#'),
        runs('show(new boolean[2][3]);', '...\n...', 'A grid of 2 by 3 with nothing alive'),
      ],
      code: { show: J`static void show(boolean[][] grid) {
  for (boolean[] row : grid) {
    for (boolean alive : row) {
      System.out.print(alive ? "#" : ".");
    }
    System.out.println();
  }
}` },
      slips: [['alive ? "#" : "."', 'alive ? "." : "#"'], ['    System.out.println();\n', '']],
    },
    {
      title: 'Count the neighbors',
      add: 'Write `neighbors(grid, row, col)`. It counts the living cells among the eight around that place. At the edge there are fewer to look at. The cell itself isn’t one of them.',
      like: ['From one less to one more goes through a place and both its sides.', J`int[] xs = {4, 7, 1, 9};
int at = 2;
int sum = 0;
for (int i = at - 1; i <= at + 1; i++) {
  sum += xs[i];
}
System.out.println(sum);`],
      idea: 'Go through three rows and three columns. Skip what’s off the grid before you look at it, and skip the middle.',
      trace: ['The place is row 0, column 0.', 'Rows -1 to 1 and columns -1 to 1. Everything with a -1 is off the grid.', '[0, 0] is the cell itself. That leaves three to look at.'],
      other: ['Bombs around a square of a small beach, with the edge minded:', J`static int near(char[][] m, int r, int c) {
  int bombs = 0;
  for (int y = Math.max(0, r - 1); y <= Math.min(m.length - 1, r + 1); y++) {
    for (int x = Math.max(0, c - 1); x <= Math.min(m[y].length - 1, c + 1); x++) {
      if (m[y][x] == '*') {
        bombs++;
      }
    }
  }
  return bombs;
}`],
      checks: [
        call('neighbors(read(new String[]{"###", "###", "###"}), 1, 1)', '8'), call('neighbors(read(new String[]{"###", "###", "###"}), 0, 0)', '3'),
        call('neighbors(read(new String[]{"...", ".#.", "..."}), 1, 1)', '0'), call('neighbors(read(new String[]{"#..", "...", "..#"}), 1, 1)', '2'), call('neighbors(read(new String[]{"##", "##"}), 1, 1)', '3'),
        call('neighbors(read(new String[]{"#.#.#", ".....", "#.#.#", ".....", "#.#.#"}), 2, 2)', '0'),
      ],
      code: { neighbors: J`static int neighbors(boolean[][] grid, int row, int col) {
  int count = 0;
  for (int r = row - 1; r <= row + 1; r++) {
    for (int c = col - 1; c <= col + 1; c++) {
      if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) {
        continue;
      }
      if (r == row && c == col) {
        continue;
      }
      if (grid[r][c]) {
        count++;
      }
    }
  }
  return count;
}` },
      slips: [['      if (r == row && c == col) {\n        continue;\n      }\n', ''], ['r == row && c == col', 'r == row || c == col'], ['r < 0 || c < 0 || ', '']],
    },
    {
      title: 'The next turn',
      add: 'Write `next(grid)`. It gives back a new grid. A living cell stays alive with 2 or 3 neighbors. A dead one comes alive with exactly 3. The old grid stays as it was.',
      like: ['When every new value goes by the old ones, write into a second array.', J`int[] old = {1, 2, 3};
int[] fresh = new int[old.length];
for (int i = 0; i < old.length; i++) {
  int left = i > 0 ? old[i - 1] : 0;
  fresh[i] = old[i] + left;
}
System.out.println(fresh[2]);`],
      idea: 'All cells change at the same moment. If you changed the old grid as you went, later cells would count neighbors from the next turn.',
      trace: ['Three in a row: the one in the middle has 2 neighbors and stays.', 'Each end has 1, and dies.', 'Above and below the middle there are 3, so those come alive.'],
      other: ['Lights that copy the one to the left, all at the same beat:', J`static boolean[] beat(boolean[] on) {
  boolean[] then = new boolean[on.length];
  for (int i = 0; i < on.length; i++) {
    int from = (i + on.length - 1) % on.length;
    then[i] = on[from];
  }
  return then;
}`],
      checks: [
        runs('show(next(read(new String[]{".....", ".###.", "....."})));', '..#..\n..#..\n..#..', 'Three in a row'),
        runs('show(next(read(new String[]{"##", "##"})));', '##\n##', 'A block of four'),
        runs('show(next(read(new String[]{"#..", "...", "..#"})));', '...\n...\n...', 'Two that are far apart'),
        runs('boolean[][] g = read(new String[]{".#.", ".#.", ".#."}); next(g); show(g);', '.#.\n.#.\n.#.', 'The old grid, after next'),
      ],
      code: { next: J`static boolean[][] next(boolean[][] grid) {
  boolean[][] then = new boolean[grid.length][grid[0].length];
  for (int r = 0; r < grid.length; r++) {
    for (int c = 0; c < grid[0].length; c++) {
      int n = neighbors(grid, r, c);
      then[r][c] = n == 3 || (grid[r][c] && n == 2);
    }
  }
  return then;
}` },
      slips: [['n == 3 || (grid[r][c] && n == 2)', 'n == 3 || n == 2'], ['boolean[][] then = new boolean[grid.length][grid[0].length]', 'boolean[][] then = grid'], ['n == 3 || (grid[r][c] && n == 2)', 'grid[r][c] && (n == 2 || n == 3)']],
    },
    {
      title: 'Let it run',
      add: 'In `main`, show three turns, each under a line like `Turn 0`. Turn 0 is the first grid, unchanged.',
      like: ['A variable can be given what a method makes out of it.', J`static int twice(int n) {
  return n * 2;
}

static void grow() {
  int n = 1;
  for (int i = 0; i < 3; i++) {
    n = twice(n);
    System.out.println(n);
  }
}`],
      idea: 'Show it, then swap the grid for the next one. Do that in a loop that also counts the turns.',
      trace: ['Turn 0 shows the grid as it was read.', 'grid becomes next(grid), and turn 1 shows that.', 'Once more, and it stops after turn 2.'],
      other: ['Folding a sheet of paper again and again:', J`double wide = 20;
for (int fold = 0; fold <= 3; fold++) {
  System.out.println("Fold " + fold + ": " + wide);
  wide = wide / 2;
}`],
      checks: [{ main: ['Turn 0', '.#...', '..#..', '###..', 'Turn 1', '#.#..', '.##..', '.#...', 'Turn 2', '..#..', '#.#..', '.##..'], never: ['Turn 3'] }],
      code: { main: J`String[] first = {".#...", "..#..", "###..", "....."};
boolean[][] grid = read(first);
for (int turn = 0; turn <= 2; turn++) {
  System.out.println("Turn " + turn);
  show(grid);
  grid = next(grid);
}` },
      slips: [['grid = next(grid)', 'next(grid)'], ['turn <= 2', 'turn < 2']],
    },
  ],
  yours: ['Start from a shape of your own on a bigger grid.', 'Let the edges join, so what walks off comes back on the other side.', 'Stop when nothing changes any more, and say on which turn.'],
}

const REFEREE: Program = {
  id: 'referee', name: 'Referee', title: 'Tic-tac-toe referee',
  does: 'Follows a game of tic-tac-toe from a list of moves. It turns down moves that aren’t allowed, and says who won.',
  prints: J`X on 5
O on 1
X: 1 is taken
X on 3
O on 7
X on 4
O on 6
X on 2
O on 8
X on 9
OXX
XXO
OOX
A draw`,
  start: {
    top: J`static final int[][] LINES = {
  {0, 1, 2}, {3, 4, 5}, {6, 7, 8},
  {0, 3, 6}, {1, 4, 7}, {2, 5, 8},
  {0, 4, 8}, {2, 4, 6}
};`,
    main: J`int[] moves = {5, 1, 1, 3, 7, 4, 6, 2, 8, 9};
char[] board = ".........".toCharArray();`,
  },
  steps: [
    {
      title: 'Put a mark down',
      add: 'The board is nine chars, with a dot where it’s free. Write `place(board, spot, who)`, for a spot from 1 to 9. It puts the mark there and gives back true. If the spot is taken or isn’t 1 to 9, it gives back false.',
      like: ['An array handed to a method is the same array: what the method changes stays changed.', J`static void raise(int[] pay) {
  pay[0] = pay[0] + 5;
}

static void show() {
  int[] week = {40};
  raise(week);
  System.out.println(week[0]);
}`],
      idea: 'People count from 1, and arrays from 0. Say no first, for both reasons, and only then write.',
      trace: ['Spot 5 is place 4. It’s a dot, so X goes there: true.', 'Spot 5 again: there’s an X, so false.', 'Spot 12 isn’t on the board, so false.'],
      other: ['Renting out a boat by its number:', J`static boolean rent(boolean[] out, int number) {
  int place = number - 100;
  if (place < 0 || place >= out.length || out[place]) {
    return false;
  }
  out[place] = true;
  return true;
}`],
      checks: [
        runs('char[] b = ".........".toCharArray(); System.out.println(place(b, 5, \'X\')); System.out.println(new String(b));', 'true\n....X....', 'X on spot 5 of an empty board'),
        runs('char[] b = "O........".toCharArray(); System.out.println(place(b, 1, \'X\')); System.out.println(new String(b));', 'false\nO........', 'X on spot 1, where O is'),
        runs('char[] b = ".........".toCharArray(); System.out.println(place(b, 0, \'X\') + " " + place(b, 10, \'X\') + " " + place(b, 9, \'O\') + " " + place(b, 1, \'X\')); System.out.println(new String(b));', 'false false true true\nX.......O', 'Spots 0, 10, 9 and 1'),
      ],
      code: { place: J`static boolean place(char[] board, int spot, char who) {
  if (spot < 1 || spot > 9 || board[spot - 1] != '.') {
    return false;
  }
  board[spot - 1] = who;
  return true;
}` },
      slips: [['board[spot - 1] = who', "board[spot - 1] = 'X'"], [" || board[spot - 1] != '.'", ''], ['spot > 9', 'spot > 10']],
    },
    {
      title: 'Three in a row',
      add: '`LINES` has the eight ways to win, as places from 0 to 8. Write `wins(board, who)`: true when one of those lines holds that mark three times.',
      like: ['An array of arrays gives a small array each time around.', J`int[][] pairs = {{1, 2}, {5, 5}};
for (int[] p : pairs) {
  if (p[0] == p[1]) {
    System.out.println("a pair of " + p[0]);
  }
}`],
      idea: 'For each line, look at the board in its three places. One line that fits is enough. If none did, it’s a no.',
      trace: ['The board is XXX in the top row, and who is X.', 'The first line is 0, 1, 2, and X is in all three: true.', 'For O no line fits, so after all eight it’s false.'],
      other: ['Whether any recipe can be made from what’s in the house:', J`static boolean dinner(boolean[] have, int[][] recipes) {
  for (int[] needs : recipes) {
    if (have[needs[0]] && have[needs[1]]) {
      return true;
    }
  }
  return false;
}`],
      checks: [call("wins(\"XXXOO....\".toCharArray(), 'X')", 'true'), call("wins(\"XXXOO....\".toCharArray(), 'O')", 'false'), call("wins(\"O..XO.X.O\".toCharArray(), 'O')", 'true'), call("wins(\".........\".toCharArray(), 'X')", 'false'), call("wins(\"X.OXO.X..\".toCharArray(), 'X')", 'true'),
        runs('System.out.println(wins("XX.......".toCharArray(), \'X\') + " " + wins("X.X......".toCharArray(), \'X\') + " " + wins(".XX......".toCharArray(), \'X\'));', 'false false false', 'Boards with only two in a line: 1 and 2, 1 and 3, 2 and 3')],
      code: { wins: J`static boolean wins(char[] board, char who) {
  for (int[] line : LINES) {
    if (board[line[0]] == who && board[line[1]] == who && board[line[2]] == who) {
      return true;
    }
  }
  return false;
}` },
      slips: [['== who && board[line[1]] == who && board[line[2]] == who', '== who || board[line[1]] == who || board[line[2]] == who'], ['      return true;\n    }\n  }\n  return false;', '      return true;\n    }\n    return false;\n  }\n  return false;']],
    },
    {
      title: 'Show the board',
      add: 'Write `show(board)`. It prints the nine places as three rows of three.',
      like: ['% tells when a row is full.', J`for (int i = 0; i < 6; i++) {
  System.out.print(i);
  if (i % 2 == 1) {
    System.out.println();
  }
}`],
      idea: 'Print the marks one after another on the same line. After places 2, 5 and 8 the line ends.',
      trace: ['Places 0, 1 and 2 are printed on one line.', '2 % 3 is 2, so the line ends there.', 'The same after 5, and after 8.'],
      other: ['A week plan with seven days to a line:', J`static void month(int days) {
  String line = "";
  for (int d = 1; d <= days; d++) {
    line += d + " ";
    if (d % 7 == 0 || d == days) {
      System.out.println(line.trim());
      line = "";
    }
  }
}`],
      checks: [runs('show("XOX.O.X..".toCharArray());', 'XOX\n.O.\nX..'), runs('show(".........".toCharArray());', '...\n...\n...')],
      code: { show: J`static void show(char[] board) {
  for (int i = 0; i < 9; i++) {
    System.out.print(board[i]);
    if (i % 3 == 2) {
      System.out.println();
    }
  }
}` },
      slips: [['i % 3 == 2', 'i % 3 == 0'], ['System.out.print(board[i])', 'System.out.println(board[i])']],
    },
    {
      title: 'Whose turn',
      add: 'Write `play(board, moves)`. X begins, and they take turns. A good move prints `X on 5`, a bad one `X: 1 is taken` or `X: 12 isn\'t a spot`, and X goes again. It gives back `X wins`, `O wins`, `A draw` or `Not over`.',
      like: ['Two that take turns can swap in one line.', J`char now = 'A';
for (int i = 0; i < 4; i++) {
  System.out.print(now);
  now = now == 'A' ? 'B' : 'A';
}
System.out.println();`],
      idea: 'Swap only after a good move. Ask if someone has won right after their own move, and count the good moves: nine of them and nobody’s line is a draw.',
      trace: ['X plays 5, a good move. X hasn’t won, so it’s O’s turn.', 'O plays 1. X plays 1, which is taken, so X goes again.', 'After the ninth good move with no line, it’s a draw.'],
      other: ['Two people picking apples in turns, until one has ten:', J`static String pick(int[] handfuls) {
  int[] has = {0, 0};
  int turn = 0;
  for (int h : handfuls) {
    if (h == 0) {
      continue;
    }
    has[turn] += h;
    if (has[turn] >= 10) {
      return "Picker " + turn;
    }
    turn = 1 - turn;
  }
  return "Nobody yet";
}`],
      checks: [
        runs('System.out.println(play(".........".toCharArray(), new int[]{1, 4, 2, 5, 3, 9}));', 'X on 1\nO on 4\nX on 2\nO on 5\nX on 3\nX wins'),
        runs('System.out.println(play(".........".toCharArray(), new int[]{5, 5, 1}));', 'X on 5\nO: 5 is taken\nO on 1\nNot over'),
        runs('System.out.println(play(".........".toCharArray(), new int[]{9, 1, 8, 2, 5, 3}));', 'X on 9\nO on 1\nX on 8\nO on 2\nX on 5\nO on 3\nO wins'),
        runs('System.out.println(play(".........".toCharArray(), new int[]{5, 1, 3, 7, 4, 6, 2, 8, 9}));', 'X on 5\nO on 1\nX on 3\nO on 7\nX on 4\nO on 6\nX on 2\nO on 8\nX on 9\nA draw'),
        runs('System.out.println(play(".........".toCharArray(), new int[]{1, 5, 2, 6, 4, 7, 8, 9, 3}));', 'X on 1\nO on 5\nX on 2\nO on 6\nX on 4\nO on 7\nX on 8\nO on 9\nX on 3\nX wins', 'A full board, and X gets a line with the ninth move'),
        runs('System.out.println(play(".........".toCharArray(), new int[]{12, 1, 1, 9, 9, 10, 0}));', "X: 12 isn't a spot\nX on 1\nO: 1 is taken\nO on 9\nX: 9 is taken\nX: 10 isn't a spot\nX: 0 isn't a spot\nNot over", 'The moves 12, 1, 1, 9, 9, 10 and 0'),
      ],
      code: { play: J`static String play(char[] board, int[] moves) {
  char who = 'X';
  int good = 0;
  for (int spot : moves) {
    if (!place(board, spot, who)) {
      String why = spot < 1 || spot > 9 ? "isn't a spot" : "is taken";
      System.out.println(who + ": " + spot + " " + why);
      continue;
    }
    System.out.println(who + " on " + spot);
    good++;
    if (wins(board, who)) {
      return who + " wins";
    }
    if (good == 9) {
      return "A draw";
    }
    who = who == 'X' ? 'O' : 'X';
  }
  return "Not over";
}` },
      slips: [['+ why);\n      continue;', '+ why);\n      who = who == \'X\' ? \'O\' : \'X\';\n      continue;'], ['    if (wins(board, who)) {\n      return who + " wins";\n    }\n    if (good == 9) {\n      return "A draw";\n    }', '    if (good == 9) {\n      return "A draw";\n    }\n    if (wins(board, who)) {\n      return who + " wins";\n    }'], ['spot < 1 || spot > 9', 'spot < 0'], ["    who = who == 'X' ? 'O' : 'X';\n  }", '  }']],
    },
    {
      title: 'The game',
      add: 'In `main`, play the moves on the board. Then show the board, and under it what `play` gave back.',
      like: ['What a method gives back can wait in a variable while something else happens.', J`String word = "abc".toUpperCase();
System.out.println("Here it comes:");
System.out.println(word);`],
      idea: 'Playing prints the moves and fills the board. So play first, keep the result, and show the board after.',
      trace: ['Ten moves go in, and one of them is turned down.', 'The nine good ones fill the board, and nobody has a line.', 'So it shows the full board, and: A draw.'],
      other: ['Mixing first, tasting after:', J`static String bake(int[] cups) {
  cups[0] = 0;
  return "Good";
}

static void show() {
  int[] flour = {3};
  String verdict = bake(flour);
  System.out.println(flour[0] + " cups left");
  System.out.println(verdict);
}`],
      checks: [lines('X: 1 is taken', 'X on 9', 'OXX', 'XXO', 'OOX', 'A draw'), given({ moves: '{1, 4, 2, 5, 3}' }, 'The whole program, when the moves are 1, 4, 2, 5 and 3', ['X on 3', 'XXX', 'OO.', '...', 'X wins'], ['A draw'])],
      code: { main: J`int[] moves = {5, 1, 1, 3, 7, 4, 6, 2, 8, 9};
char[] board = ".........".toCharArray();
String result = play(board, moves);
show(board);
System.out.println(result);` },
      slips: [['String result = play(board, moves);\nshow(board);', 'show(board);\nString result = play(board, moves);'], ['System.out.println(result)', 'System.out.println("Not over")'], ['System.out.println(result)', 'System.out.println("A draw")']],
    },
  ],
  yours: ['Say which line won.', 'Say no to more moves once the game is over.', 'Write a player: it wins if it can, blocks if it has to, and else takes the middle.'],
}

const SNAKE: Program = {
  id: 'snake', name: 'Snake', title: 'Snake by a list of moves',
  does: 'Plays snake on a small grid from a list of moves. It grows when it eats, and it ends when it hits an edge or itself.',
  prints: J`......
...*..
o.....
oo....
.oO...
......
Length 5 after 10 moves`,
  imports: ['java.util.ArrayList', 'java.util.List'],
  start: { main: J`String moves = "RRDDLLDRDR";
int[][] foods = {{0, 1}, {1, 2}, {2, 1}, {4, 2}, {1, 3}};
int size = 6;` },
  steps: [
    {
      title: 'Is the snake there?',
      add: 'The snake is a `List<int[]>`: each piece is a row and a column, head first. Write `on(body, row, col)`. It gives back true when a piece is in that place.',
      like: ['A list can hold small arrays. Each one is compared by what’s in it.', J`import java.util.ArrayList;
import java.util.List;

class Pins {
  static int inRow(int row) {
    List<int[]> pins = new ArrayList<>();
    pins.add(new int[]{2, 5});
    int n = 0;
    for (int[] p : pins) {
      if (p[0] == row) {
        n++;
      }
    }
    return n;
  }
}`],
      idea: 'Both numbers have to be the same. `contains` won’t do, since two arrays with the same numbers are still two arrays.',
      trace: ['The body is [0, 2] and [0, 1], and the place is row 0, column 1.', 'The first piece has the same row and another column.', 'The second has both, so it’s true.'],
      other: ['Whether a chair is at that table and by that window:', J`import java.util.List;

class Cafe {
  static boolean taken(List<int[]> guests, int table, int chair) {
    for (int[] g : guests) {
      if (g[0] == table && g[1] == chair) {
        return true;
      }
    }
    return false;
  }
}`],
      checks: [
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 2}); b.add(new int[]{0, 1}); System.out.println(on(b, 0, 1) + " " + on(b, 0, 2) + " " + on(b, 1, 0) + " " + on(b, 0, 0));', 'true true false false', 'A snake on 0,2 and 0,1, asked about 0,1 and 0,2 and 1,0 and 0,0'),
        call('on(new ArrayList<int[]>(), 0, 0)', 'false'),
      ],
      code: { on: J`static boolean on(List<int[]> body, int row, int col) {
  for (int[] piece : body) {
    if (piece[0] == row && piece[1] == col) {
      return true;
    }
  }
  return false;
}` },
      slips: [['piece[0] == row && piece[1] == col', 'piece[0] == row || piece[1] == col'], ['piece[0] == row && piece[1] == col', 'piece[0] == col && piece[1] == row']],
    },
    {
      title: 'One step',
      add: 'Write `ahead(head, way)`, for an `int[]` and a char: U, D, L or R. It gives back a new `int[]`, one step that way. Row 0 is at the top.',
      like: ['A `switch` picks by a value. `break` ends a case.', J`char size = 'M';
int inches = 0;
switch (size) {
  case 'S': inches = 26; break;
  case 'M': inches = 28; break;
  default: inches = 30;
}
System.out.println(inches);`],
      idea: 'Up is a row less, right is a column more. Make a new array, or you’d move the piece of the snake that’s there.',
      trace: ['The head is at [3, 3] and the way is U.', 'The row goes down by 1, and the column stays.', 'A new [2, 3] is given back, and the head is still [3, 3].'],
      other: ['Where a toy frog lands after a wide jump or a short one, without moving it:', J`static int[] jump(int[] from, boolean wide) {
  if (wide) {
    return new int[]{from[0] + 1, from[1] + 2};
  }
  return new int[]{from[0] + 2, from[1] + 1};
}`],
      checks: [
        runs("int[] h = {2, 4}; int[] u = ahead(h, 'U'); int[] d = ahead(h, 'D'); System.out.println(u[0] + \",\" + u[1] + \" \" + d[0] + \",\" + d[1]);", '1,4 3,4', 'From 2,4 up, and from 2,4 down'),
        runs("int[] h = {2, 4}; int[] l = ahead(h, 'L'); int[] r = ahead(h, 'R'); System.out.println(l[0] + \",\" + l[1] + \" \" + r[0] + \",\" + r[1]);", '2,3 2,5', 'From 2,4 left, and from 2,4 right'),
        runs("int[] h = {3, 3}; ahead(h, 'U'); System.out.println(h[0] + \",\" + h[1]);", '3,3', 'The head itself, after ahead'),
      ],
      code: { ahead: J`static int[] ahead(int[] head, char way) {
  int row = head[0];
  int col = head[1];
  switch (way) {
    case 'U': row--; break;
    case 'D': row++; break;
    case 'L': col--; break;
    case 'R': col++; break;
  }
  return new int[]{row, col};
}` },
      slips: [["case 'U': row--", "case 'U': row++"], ["case 'L': col--; break;", "case 'L': col--;"], ['  return new int[]{row, col};', '  head[0] = row;\n  head[1] = col;\n  return head;']],
    },
    {
      title: 'Move and eat',
      add: 'Write `move(body, way, food)`, where the food is an `int[]`, row then column. A new head goes on the front. If it’s on the food, the snake stays one longer, and it gives back true. If not, the last piece goes, and it’s false.',
      like: ['`add(0, x)` puts something at the front of a list, and `remove(i)` takes out what’s at a place.', J`import java.util.ArrayList;
import java.util.List;

class Queue {
  static void show() {
    List<String> line = new ArrayList<>();
    line.add("Bo");
    line.add(0, "Ana");
    line.remove(line.size() - 1);
    System.out.println(line);
  }
}`],
      idea: 'A snake doesn’t shift every piece. Only the two ends change: one more in front, and one less behind, unless it just ate.',
      trace: ['The body is [0, 1], [0, 0], going right, with food at [0, 2].', '[0, 2] goes in front, and that’s the food.', 'Nothing is taken off, so it’s 3 long: true.'],
      other: ['The last three messages, with the newest first:', J`import java.util.List;

class Inbox {
  static boolean arrive(List<String> shown, String text) {
    shown.add(0, text);
    if (shown.size() <= 3) {
      return true;
    }
    shown.remove(3);
    return false;
  }
}`],
      checks: [
        runs("List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 1}); b.add(new int[]{0, 0}); System.out.println(move(b, 'R', new int[]{0, 2})); for (int[] p : b) System.out.println(p[0] + \",\" + p[1]);", 'true\n0,2\n0,1\n0,0', 'A snake on 0,1 and 0,0 goes right, onto food'),
        runs("List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 1}); b.add(new int[]{0, 0}); System.out.println(move(b, 'D', new int[]{1, 3})); for (int[] p : b) System.out.println(p[0] + \",\" + p[1]);", 'false\n1,1\n0,1', 'The same snake goes down, and the food is in that row, further on'),
        runs("List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 1}); b.add(new int[]{0, 0}); System.out.println(move(b, 'D', new int[]{4, 1}) + \" \" + b.size());", 'false 2', 'It goes down again, and the food is in that column, further on'),
      ],
      code: { move: J`static boolean move(List<int[]> body, char way, int[] food) {
  int[] head = ahead(body.get(0), way);
  body.add(0, head);
  if (head[0] == food[0] && head[1] == food[1]) {
    return true;
  }
  body.remove(body.size() - 1);
  return false;
}` },
      slips: [['body.add(0, head)', 'body.add(head)'], ['body.remove(body.size() - 1)', 'body.remove(0)'], ['    return true;\n  }\n  body.remove(body.size() - 1);\n  return false;', '    body.remove(body.size() - 1);\n    return true;\n  }\n  return false;']],
    },
    {
      title: 'The end',
      add: 'Write `crashed(body, size)`, for a grid that’s `size` by `size`. It gives back true when the head is off the grid, or on another piece of the snake.',
      like: ['A loop that starts at 1 leaves the first one out.', J`int[] xs = {7, 3, 7};
boolean again = false;
for (int i = 1; i < xs.length; i++) {
  if (xs[i] == xs[0]) {
    again = true;
  }
}
System.out.println(again);`],
      idea: 'The head is always on itself, so start looking from the second piece. The edges are four small questions.',
      trace: ['The head is at [0, 6], and the size is 6: columns stop at 5. Crashed.', 'The head is at [1, 1], and a later piece is too. Crashed.', 'The head is alone at [0, 0]. Fine.'],
      other: ['Whether the last word said was said before, or is too long:', J`import java.util.List;

class Chain {
  static boolean out(List<String> said, int longest) {
    int last = said.size() - 1;
    if (said.get(last).length() > longest) {
      return true;
    }
    return said.indexOf(said.get(last)) < last;
  }
}`],
      checks: [
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 0}); b.add(new int[]{0, 1}); System.out.println(crashed(b, 6));', 'false', 'A snake on 0,0 and 0,1'),
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 6}); b.add(new int[]{0, 5}); System.out.println(crashed(b, 6)); b.set(0, new int[]{-1, 5}); System.out.println(crashed(b, 6));', 'true\ntrue', 'A head on 0,6, then one on -1,5, on a grid of 6'),
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{6, 0}); b.add(new int[]{5, 0}); System.out.println(crashed(b, 6)); b.set(0, new int[]{0, -1}); System.out.println(crashed(b, 6));', 'true\ntrue', 'A head on 6,0, then one on 0,-1, on a grid of 6'),
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{5, 5}); b.add(new int[]{5, 4}); b.add(new int[]{4, 4}); b.add(new int[]{4, 5}); System.out.println(crashed(b, 6));', 'false', 'A head on 5,5, the last place of a grid of 6, with pieces beside and above it'),
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{1, 1}); b.add(new int[]{1, 2}); b.add(new int[]{0, 2}); b.add(new int[]{0, 1}); b.add(new int[]{1, 1}); System.out.println(crashed(b, 6));', 'true', 'A snake that bites its tail'),
      ],
      code: { crashed: J`static boolean crashed(List<int[]> body, int size) {
  int row = body.get(0)[0];
  int col = body.get(0)[1];
  if (row < 0 || col < 0 || row >= size || col >= size) {
    return true;
  }
  for (int i = 1; i < body.size(); i++) {
    if (body.get(i)[0] == row && body.get(i)[1] == col) {
      return true;
    }
  }
  return false;
}` },
      slips: [['col >= size', 'col > size'], ['row >= size', 'row > size'], ['col < 0 || ', ''], ['i < body.size()', 'i < 1']],
    },
    {
      title: 'Draw it',
      add: 'Write `draw(body, food, size)`. It prints the grid: `O` for the head, `o` for the other pieces, `*` for the food and a dot for the rest.',
      like: ['When several could fit, ask about the most important one first.', J`int n = 15;
if (n % 15 == 0) {
  System.out.println("both");
} else if (n % 5 == 0) {
  System.out.println("five");
} else {
  System.out.println("none");
}`],
      idea: 'Go through every place of the grid, and ask what’s there: the head, else the body, else the food, else nothing.',
      trace: ['The place is where the head is: O. It’s also “on” the snake, so the head has to come first.', 'Another piece is there: o. Then the food, then a dot.'],
      other: ['A street of houses with your own, the lit ones and the dark ones:', J`static void street(boolean[] lit, int mine) {
  String line = "";
  for (int i = 0; i < lit.length; i++) {
    line += i == mine ? "@" : lit[i] ? "+" : "-";
  }
  System.out.println(line);
}`],
      checks: [
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{0, 1}); b.add(new int[]{0, 0}); draw(b, new int[]{2, 2}, 3);', 'oO.\n...\n..*', 'A snake on 0,1 and 0,0, food on 2,2, size 3'),
        runs('List<int[]> b = new ArrayList<>(); b.add(new int[]{1, 0}); draw(b, new int[]{0, 1}, 2);', '.*\nO.', 'A snake on 1,0, food on 0,1, size 2'),
      ],
      code: { draw: J`static void draw(List<int[]> body, int[] food, int size) {
  for (int row = 0; row < size; row++) {
    for (int col = 0; col < size; col++) {
      if (body.get(0)[0] == row && body.get(0)[1] == col) {
        System.out.print("O");
      } else if (on(body, row, col)) {
        System.out.print("o");
      } else if (food[0] == row && food[1] == col) {
        System.out.print("*");
      } else {
        System.out.print(".");
      }
    }
    System.out.println();
  }
}` },
      slips: [['      if (body.get(0)[0] == row && body.get(0)[1] == col) {\n        System.out.print("O");\n      } else if (on', '      if (on'], ['food[0] == row && food[1] == col', 'food[0] == col && food[1] == row + 1']],
    },
    {
      title: 'Play',
      add: 'In `main`, start with one piece at row 0, column 0. Make the moves; each food is there until it’s eaten, then comes the next. If it crashes, print `Crashed on move 4` and stop. Else draw it, then print `Length 5 after 10 moves`.',
      like: ['Which one it’s at now can be an int that goes up.', J`String[] songs = {"one", "two", "three"};
int at = 0;
for (boolean skip : new boolean[]{false, true, true}) {
  if (skip) {
    at++;
  }
}
System.out.println("Now playing " + songs[at]);`],
      idea: '`move` tells you if it ate, and that’s when the number of the food goes up. After each move, ask if it crashed.',
      trace: ['R leads to [0, 1], where the first food is: 2 long now.', 'The next food is at [1, 2], and so on.', 'After ten moves it has eaten four, and it’s 5 long.'],
      other: ['A runner past the water posts of a race, until the last one:', J`int[] posts = {3, 7, 99};
int next = 0;
for (int km = 1; km <= 10; km++) {
  if (km == posts[next]) {
    System.out.println("Water at " + km);
    next++;
  }
}
System.out.println(next + " drinks");`],
      checks: [lines('...*..', 'o.....', 'oo....', '.oO...', '......', 'Length 5 after 10 moves'), given({ moves: '"RRUR"' }, 'The whole program, when the moves are RRUR, off the top', ['Crashed on move 3'], ['Length 2 after 4 moves', 'Crashed on move 4'])],
      code: { main: J`String moves = "RRDDLLDRDR";
int[][] foods = {{0, 1}, {1, 2}, {2, 1}, {4, 2}, {1, 3}};
int size = 6;
List<int[]> body = new ArrayList<>();
body.add(new int[]{0, 0});
int next = 0;
for (int i = 0; i < moves.length(); i++) {
  if (move(body, moves.charAt(i), foods[next])) {
    next++;
  }
  if (crashed(body, size)) {
    System.out.println("Crashed on move " + (i + 1));
    return;
  }
}
draw(body, foods[next], size);
System.out.println("Length " + body.size() + " after " + moves.length() + " moves");` },
      slips: [['    next++;', '    next = 0;'], ['draw(body, foods[next], size);\n', ''], ['(i + 1)', 'i'], ['  if (crashed(body, size)) {\n    System.out.println("Crashed on move " + (i + 1));\n    return;\n  }\n', '']],
    },
  ],
  yours: ['Let it come back on the other side in place of crashing.', 'Put the food in places from new Random(7).', 'Keep it from turning straight back into itself.'],
}

export const GRIDS: readonly Program[] = [MAZE, LIFE, REFEREE, SNAKE]
