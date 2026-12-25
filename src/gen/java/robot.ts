// A small made-up robot for the FTC lessons, written in Java. The app's reader
// runs it, and the check against real Java compiles the very same text, so the
// two can only differ in how they run it.
//
// Names and signatures follow the FTC SDK's published docs and samples (see
// docs/java.md); everything behind them is made up here. Time passes in
// opModeIsActive(), in sleep() and between loops, 20 ms at a time, and in a loop
// that only looks at the clock or asks whether it's over. What it prints
// is what the devices did, one line for each stretch where nothing changed.

/** Each class is a file of its own in package `robot`. `find` stands behind HardwareMap.get, which needs Java's generics. */
export const ROBOT: readonly string[] = [
  `public interface DcMotorSimple {
  enum Direction { FORWARD, REVERSE }
  void setPower(double power);
  double getPower();
  void setDirection(Direction direction);
  Direction getDirection();
}`,
  `public interface DcMotor extends DcMotorSimple {
  enum ZeroPowerBehavior { UNKNOWN, BRAKE, FLOAT }
  void setZeroPowerBehavior(ZeroPowerBehavior behavior);
}`,
  'public interface DcMotorEx extends DcMotor {\n}',
  `public interface Servo {
  enum Direction { FORWARD, REVERSE }
  void setPosition(double position);
  double getPosition();
  void setDirection(Direction direction);
  Direction getDirection();
}`,
  `class SimMotor implements DcMotorEx {
  final String name;
  double power;
  DcMotorSimple.Direction direction = DcMotorSimple.Direction.FORWARD;
  DcMotor.ZeroPowerBehavior behavior = DcMotor.ZeroPowerBehavior.UNKNOWN;
  SimMotor(String name) { this.name = name; }
  public void setPower(double p) { power = Range.clip(p, -1.0, 1.0); Sim.changed = true; }
  public double getPower() { return power; }
  public void setDirection(DcMotorSimple.Direction d) { direction = d; Sim.changed = true; }
  public DcMotorSimple.Direction getDirection() { return direction; }
  public void setZeroPowerBehavior(DcMotor.ZeroPowerBehavior b) { behavior = b; Sim.changed = true; }
  public String toString() {
    String s = name + " " + Sim.shown(power);
    if (direction == DcMotorSimple.Direction.REVERSE) s = s + " (reversed)";
    if (behavior == DcMotor.ZeroPowerBehavior.BRAKE) s = s + " (brakes)";
    return s;
  }
}`,
  `class SimServo implements Servo {
  final String name;
  double position;
  boolean set;
  Servo.Direction direction = Servo.Direction.FORWARD;
  SimServo(String name) { this.name = name; }
  public void setPosition(double p) { position = Range.clip(p, 0.0, 1.0); set = true; Sim.changed = true; }
  public double getPosition() { return position; }
  public void setDirection(Servo.Direction d) { direction = d; Sim.changed = true; }
  public Servo.Direction getDirection() { return direction; }
  public String toString() {
    if (!set) return name + " not set";
    return name + " at " + Sim.shown(position) + (direction == Servo.Direction.REVERSE ? " (reversed)" : "");
  }
}`,
  `public class Gamepad {
  public float left_stick_x, left_stick_y, right_stick_x, right_stick_y, left_trigger, right_trigger;
  public boolean a, b, x, y, left_bumper, right_bumper, dpad_up, dpad_down, dpad_left, dpad_right, start, back, guide, left_stick_button, right_stick_button;
  private ArrayList<String> held = new ArrayList<>(), downs = new ArrayList<>(), ups = new ArrayList<>();
  public boolean aWasPressed() { return downs.remove("a"); }
  public boolean aWasReleased() { return ups.remove("a"); }
  public boolean bWasPressed() { return downs.remove("b"); }
  public boolean bWasReleased() { return ups.remove("b"); }
  public boolean xWasPressed() { return downs.remove("x"); }
  public boolean xWasReleased() { return ups.remove("x"); }
  public boolean yWasPressed() { return downs.remove("y"); }
  public boolean yWasReleased() { return ups.remove("y"); }
  public boolean leftBumperWasPressed() { return downs.remove("left_bumper"); }
  public boolean leftBumperWasReleased() { return ups.remove("left_bumper"); }
  public boolean rightBumperWasPressed() { return downs.remove("right_bumper"); }
  public boolean rightBumperWasReleased() { return ups.remove("right_bumper"); }
  public boolean dpadUpWasPressed() { return downs.remove("dpad_up"); }
  public boolean dpadUpWasReleased() { return ups.remove("dpad_up"); }
  public boolean dpadDownWasPressed() { return downs.remove("dpad_down"); }
  public boolean dpadDownWasReleased() { return ups.remove("dpad_down"); }
  public boolean dpadLeftWasPressed() { return downs.remove("dpad_left"); }
  public boolean dpadLeftWasReleased() { return ups.remove("dpad_left"); }
  public boolean dpadRightWasPressed() { return downs.remove("dpad_right"); }
  public boolean dpadRightWasReleased() { return ups.remove("dpad_right"); }
  void put(String what, float v) {
    boolean on = v != 0;
    if (on && !held.contains(what)) { held.add(what); downs.add(what); }
    if (!on && held.remove(what)) ups.add(what);
    switch (what) {
      case "left_stick_x": left_stick_x = v; break;
      case "left_stick_y": left_stick_y = v; break;
      case "right_stick_x": right_stick_x = v; break;
      case "right_stick_y": right_stick_y = v; break;
      case "left_trigger": left_trigger = v; break;
      case "right_trigger": right_trigger = v; break;
      case "a": a = on; break;
      case "b": b = on; break;
      case "x": x = on; break;
      case "y": y = on; break;
      case "left_bumper": left_bumper = on; break;
      case "right_bumper": right_bumper = on; break;
      case "dpad_up": dpad_up = on; break;
      case "dpad_down": dpad_down = on; break;
      case "dpad_left": dpad_left = on; break;
      case "dpad_right": dpad_right = on; break;
      default: throw new IllegalArgumentException(what);
    }
  }
}`,
  `public class Telemetry {
  private String next = "";
  public void addData(String caption, Object value) { add(caption + " : " + value); }
  public void addData(String caption, String format, Object a) { add(caption + " : " + String.format(format, a)); }
  public void addData(String caption, String format, Object a, Object b) { add(caption + " : " + String.format(format, a, b)); }
  public void addData(String caption, String format, Object a, Object b, Object c) { add(caption + " : " + String.format(format, a, b, c)); }
  public void addLine(String line) { add(line); }
  public boolean update() { Sim.screen = next; next = ""; Sim.changed = true; return true; }
  private void add(String line) { next = next.isEmpty() ? line : next + " / " + line; }
}`,
  `public class HardwareMap {
  Object find(String kind, String name) {
    if (Sim.started && !Sim.late) { Sim.late = true; Sim.say("Set up after start: " + name); }
    for (SimMotor m : Sim.motors) if (m.name.equals(name) && kind.startsWith("DcMotor")) return m;
    for (SimServo s : Sim.servos) if (s.name.equals(name) && kind.equals("Servo")) return s;
    throw new IllegalArgumentException("Unable to find a hardware device with name \\"" + name + "\\" and type " + kind);
  }
}`,
  `public abstract class OpMode {
  public Gamepad gamepad1, gamepad2;
  public Telemetry telemetry;
  public HardwareMap hardwareMap;
  public abstract void init();
  public void init_loop() { }
  public void start() { }
  public abstract void loop();
  public void stop() { }
}`,
  `public abstract class LinearOpMode extends OpMode {
  public abstract void runOpMode() throws InterruptedException;
  public void waitForStart() { Sim.begin(); }
  public final boolean opModeIsActive() { return Sim.pass(); }
  public final boolean isStarted() { Sim.look(); return Sim.started; }
  public final boolean isStopRequested() { Sim.look(); return Sim.started && Sim.ms >= Sim.length; }
  public final void sleep(long milliseconds) { Sim.pause((int) milliseconds); }
  public final void idle() { Sim.look(); }
  public final void init() { }
  public final void init_loop() { }
  public final void start() { }
  public final void loop() { }
  public final void stop() { }
}`,
  `public class ElapsedTime {
  private int from = Sim.ms;
  public void reset() { from = Sim.ms; }
  public double seconds() { return milliseconds() / 1000.0; }
  // A real clock is never read at an even number.
  public double milliseconds() { Sim.look(); return Sim.ms - from + 0.4; }
  public String toString() { return String.format("%.4f seconds", seconds()); }
}`,
  `public class Range {
  public static double clip(double number, double min, double max) { return number < min ? min : number > max ? max : number; }
  public static float clip(float number, float min, float max) { return number < min ? min : number > max ? max : number; }
  public static int clip(int number, int min, int max) { return number < min ? min : number > max ? max : number; }
  public static double scale(double n, double x1, double x2, double y1, double y2) {
    double a = (y1 - y2) / (x1 - x2);
    double b = y1 - x1 * (y1 - y2) / (x1 - x2);
    return a * n + b;
  }
}`,
  `public class Sim {
  static ArrayList<SimMotor> motors = new ArrayList<>();
  static ArrayList<SimServo> servos = new ArrayList<>();
  static ArrayList<Integer> times = new ArrayList<>();
  static ArrayList<String> presses = new ArrayList<>();
  static int ms, length, since, at, looks, zero;
  static boolean started, fresh, changed, said, late;
  static String screen = "", last = "";
  static OpMode op;

  /** Devices by the names in the robot's configuration, and what the driver does when: "left_stick_y=-0.5", or "2.a=1" on the second gamepad. */
  public static void motor(String name) { motors.add(new SimMotor(name)); }
  public static void servo(String name) { servos.add(new SimServo(name)); }
  public static void at(int time, String press) { times.add(time); presses.add(press); }

  public static void run(OpMode it, int howLong) throws InterruptedException {
    op = it;
    length = howLong;
    op.gamepad1 = new Gamepad();
    op.gamepad2 = new Gamepad();
    op.telemetry = new Telemetry();
    op.hardwareMap = new HardwareMap();
    if (op instanceof LinearOpMode) {
      ((LinearOpMode) op).runOpMode();
      if (!started) say("It ended without waiting for start.");
    } else {
      op.init();
      op.telemetry.update();
      op.init_loop();
      begin();
      op.start();
      while (ms < length) { op.loop(); op.telemetry.update(); step(20); }
      op.stop();
    }
    note();
    String end = state();
    if (!end.equals(last)) say(end + " at the end");
    if (!said) System.out.println("Nothing moved.");
  }
  static void say(String s) { System.out.println(s); said = true; }
  static void begin() {
    if (started) return;
    boolean moving = false;
    for (SimMotor m : motors) if (m.power != 0) moving = true;
    for (SimServo v : servos) if (v.set) moving = true;
    if (moving) say("Before start: " + state());
    else if (!screen.isEmpty()) say("Before start, the screen says " + screen);
    started = true;
    fresh = true;
    zero = ms;
    since = ms;
    length += ms;
    press();
    last = state();
    changed = false;
  }
  static boolean pass() {
    if (!started) { look(); return false; }
    if (fresh) fresh = false;
    else step(20);
    return ms < length;
  }
  /** A loop that does nothing but ask gets its answer in the end: before start, the driver presses it; after, the clock moves on. */
  static void look() {
    looks++;
    if (looks < 20) return;
    looks = 0;
    if (!started) begin();
    else step(20);
  }
  static void pause(int time) {
    if (!started) return;
    for (int left = Math.min(time, length - ms); left > 0; left -= 20) step(Math.min(20, left));
    fresh = true;
  }
  static void step(int time) {
    if (changed) {
      changed = false;
      String now = state();
      if (!now.equals(last)) { note(); last = now; since = ms; }
    }
    ms += time;
    looks = 0;
    press();
  }
  static void press() {
    while (at < times.size() && times.get(at) <= ms - zero) {
      String p = presses.get(at);
      boolean second = p.startsWith("2.");
      if (second) p = p.substring(2);
      int cut = p.indexOf("=");
      (second ? op.gamepad2 : op.gamepad1).put(p.substring(0, cut), (float) Double.parseDouble(p.substring(cut + 1)));
      at++;
    }
  }
  static void note() {
    if (ms == since) return;
    double s = Math.round((ms - since) / 100.0) / 10.0;
    say(last + (s < 0.1 ? " for a moment" : " for " + s + " s"));
    since = ms;
  }
  static String shown(double v) { return "" + (Math.round(v * 100) / 100.0 + 0.0); }
  static String state() {
    String s = "";
    for (SimMotor m : motors) s += (s.isEmpty() ? "" : ", ") + m;
    for (SimServo v : servos) s += (s.isEmpty() ? "" : ", ") + v;
    // With something to move, that's what counts, and a line on the screen besides is nobody's mistake.
    if (s.isEmpty() && !screen.isEmpty()) return "screen: " + screen;
    return s.isEmpty() ? "nothing" : s;
  }
}`,
]

/** What real Java needs besides: the notes before a class, and the generic `get` that the reader works out by itself. */
export const ROBOT_JAVA: readonly string[] = [
  'public @interface TeleOp { String name() default ""; String group() default ""; }',
  'public @interface Autonomous { String name() default ""; String group() default ""; String preselectTeleOp() default ""; }',
  'public @interface Disabled { }',
]
export const GET_JAVA = '@SuppressWarnings("unchecked") public <T> T get(Class<? extends T> kind, String name) { return (T) find(kind.getSimpleName(), name); }'
