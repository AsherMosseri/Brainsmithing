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
  enum RunMode { RUN_WITHOUT_ENCODER, RUN_USING_ENCODER, RUN_TO_POSITION, STOP_AND_RESET_ENCODER }
  void setZeroPowerBehavior(ZeroPowerBehavior behavior);
  void setMode(RunMode mode);
  RunMode getMode();
  int getCurrentPosition();
  void setTargetPosition(int position);
  int getTargetPosition();
  boolean isBusy();
}`,
  `public interface DcMotorEx extends DcMotor {
  /** In ticks a second. */
  void setVelocity(double angularRate);
  double getVelocity();
}`,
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
  DcMotor.RunMode mode = DcMotor.RunMode.RUN_WITHOUT_ENCODER;
  double ticks;
  int target, kept;
  boolean aimed, counted, stuck, fresh = true;
  double most;
  // A flywheel is heavy: it takes time to get to a speed, and longer to lose it. Speeds are in ticks a second.
  boolean heavy, paced;
  double rate, speed, top;
  SimMotor(String name) { this.name = name; }
  public void setPower(double p) { power = Range.clip(p, -1.0, 1.0); paced = false; if (Math.abs(power) > Math.abs(most)) most = power; Sim.changed = true; }
  public double getPower() { return power; }
  public void setVelocity(double angularRate) {
    setPower(angularRate / 2000);
    rate = angularRate;
    paced = angularRate != 0;
    if (mode == DcMotor.RunMode.RUN_WITHOUT_ENCODER || mode == DcMotor.RunMode.STOP_AND_RESET_ENCODER) mode = DcMotor.RunMode.RUN_USING_ENCODER;
  }
  public double getVelocity() { Sim.look(); return heavy ? Math.rint(speed) : stuck ? 0 : pace(); }
  /** What it's told to turn at, as far as the battery can. By power alone it gets a share of what the battery has; by its encoder, the speed itself. */
  double pace() {
    if (power == 0 || mode == DcMotor.RunMode.STOP_AND_RESET_ENCODER) return 0;
    double most = 2000 * Sim.battery;
    if (paced) return Range.clip(rate, -most, most);
    return mode == DcMotor.RunMode.RUN_WITHOUT_ENCODER ? power * most : Range.clip(power * 2000, -most, most);
  }
  public void setDirection(DcMotorSimple.Direction d) { direction = d; Sim.changed = true; }
  public DcMotorSimple.Direction getDirection() { return direction; }
  public void setZeroPowerBehavior(DcMotor.ZeroPowerBehavior b) { behavior = b; Sim.changed = true; }
  public void setMode(DcMotor.RunMode m) {
    if (m == DcMotor.RunMode.RUN_TO_POSITION && !aimed) throw new IllegalStateException("TargetPositionNotSetException: set a target before RUN_TO_POSITION");
    if (m == DcMotor.RunMode.STOP_AND_RESET_ENCODER) { ticks = 0; power = 0; paced = false; }
    mode = m;
    counted = true;
    Sim.changed = true;
  }
  public DcMotor.RunMode getMode() { return mode; }
  public int getCurrentPosition() {
    Sim.look();
    counted = true;
    // Read in bulk, it's the same number until the cache is cleared.
    if (!Sim.manual || fresh) { kept = (int) Math.round(ticks); fresh = false; }
    return kept;
  }
  public void setTargetPosition(int position) { target = position; aimed = true; counted = true; Sim.changed = true; }
  public int getTargetPosition() { return target; }
  public boolean isBusy() { Sim.look(); return mode == DcMotor.RunMode.RUN_TO_POSITION && Math.abs(target - ticks) > 5; }
  boolean toPlace() { return mode == DcMotor.RunMode.RUN_TO_POSITION; }
  /** 2000 ticks a second at full power. */
  void turn(int time) {
    if (heavy) {
      double want = stuck ? 0 : pace();
      speed = speed < want ? Math.min(want, speed + time) : Math.max(want, speed - 0.4 * time);
      top = Math.max(top, Math.abs(speed));
      return;
    }
    if (power == 0 || stuck || mode == DcMotor.RunMode.STOP_AND_RESET_ENCODER) return;
    double by = paced || Sim.battery != 1 ? pace() * time / 1000 : power * 2 * time;
    if (!toPlace()) { ticks += by; return; }
    by = Math.abs(by);
    ticks = Math.abs(target - ticks) <= by ? target : target > ticks ? ticks + by : ticks - by;
  }
  public String toString() {
    String s = paced ? name + " at " + (rate == (int) rate ? "" + (int) rate : Sim.shown(rate)) + " ticks/s" : name + " " + Sim.shown(power);
    if (toPlace()) s = s + " to " + target;
    if (direction == DcMotorSimple.Direction.REVERSE) s = s + " (reversed)";
    if (behavior == DcMotor.ZeroPowerBehavior.BRAKE) s = s + " (brakes)";
    if (behavior == DcMotor.ZeroPowerBehavior.FLOAT) s = s + " (coasts)";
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
  `public interface DistanceSensor {
  double distanceOutOfRange = Double.MAX_VALUE;
  double getDistance(DistanceUnit unit);
}`,
  'public enum DistanceUnit { METER, CM, MM, INCH }',
  `public enum AngleUnit {
  DEGREES, RADIANS;
  /** Between -180 and 180. Exactly half a turn comes out as -180. */
  public static double normalizeDegrees(double degrees) { return degrees - 360 * Math.floor((degrees + 180) / 360); }
}`,
  `class SimDistance implements DistanceSensor {
  final String name;
  SimDistance(String name) { this.name = name; }
  public double getDistance(DistanceUnit unit) {
    Sim.look();
    // Nothing within 2 m reads as 819 cm, as on a REV 2m sensor. It never gives distanceOutOfRange.
    double cm = Sim.gap > 200 ? 819 : Sim.gap;
    switch (unit) {
      case METER: return cm / 100;
      case MM: return cm * 10;
      case INCH: return cm / 2.54;
      default: return cm;
    }
  }
}`,
  `public class RevHubOrientationOnRobot {
  public enum LogoFacingDirection { UP, DOWN, FORWARD, BACKWARD, LEFT, RIGHT }
  public enum UsbFacingDirection { UP, DOWN, FORWARD, BACKWARD, LEFT, RIGHT }
  final String said;
  public RevHubOrientationOnRobot(LogoFacingDirection logo, UsbFacingDirection usb) { said = "logo " + logo + ", USB ports " + usb; }
}`,
  `public interface IMU {
  static class Parameters {
    final RevHubOrientationOnRobot orientation;
    public Parameters(RevHubOrientationOnRobot orientation) { this.orientation = orientation; }
  }
  boolean initialize(Parameters parameters);
  void resetYaw();
  YawPitchRollAngles getRobotYawPitchRollAngles();
}`,
  `public class YawPitchRollAngles {
  private final double yaw;
  YawPitchRollAngles(double yaw) { this.yaw = yaw; }
  public double getYaw(AngleUnit unit) { return unit == AngleUnit.DEGREES ? yaw : yaw * Math.PI / 180; }
  public double getPitch(AngleUnit unit) { return 0; }
  public double getRoll(AngleUnit unit) { return 0; }
}`,
  `class SimImu implements IMU {
  public boolean initialize(IMU.Parameters parameters) { Sim.sits = parameters.orientation.said; return true; }
  public void resetYaw() { Sim.yaw = 0; }
  public YawPitchRollAngles getRobotYawPitchRollAngles() { Sim.look(); return new YawPitchRollAngles(Sim.yaw); }
}`,
  `public class LynxModule {
  public enum BulkCachingMode { OFF, AUTO, MANUAL }
  LynxModule() { }
  public void setBulkCachingMode(BulkCachingMode mode) { Sim.manual = mode == BulkCachingMode.MANUAL; }
  public void clearBulkCache() { for (SimMotor m : Sim.motors) m.fresh = true; }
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
    if (kind.equals("IMU") && name.equals("imu") && Sim.imu != null) return Sim.imu;
    for (SimDistance d : Sim.eyes) if (d.name.equals(name) && kind.equals("DistanceSensor")) return d;
    throw new IllegalArgumentException("Unable to find a hardware device with name \\"" + name + "\\" and type " + kind);
  }
  List<LynxModule> all(String kind) {
    ArrayList<LynxModule> hubs = new ArrayList<>();
    hubs.add(new LynxModule());
    return hubs;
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
  static ArrayList<SimDistance> eyes = new ArrayList<>();
  static SimImu imu;
  static double yaw, gap;
  static boolean manual, brief, fine;
  static String sits = "";
  static double nudge;
  /** How much of a full battery there is. */
  static double battery = 1;
  /** The motor that feeds, how many balls it still has, and how fast the wheel was as each one left. */
  static SimMotor feeder;
  static int balls;
  static double fed;
  static ArrayList<Integer> thrown = new ArrayList<>();

  /** Devices by the names in the robot's configuration, and what the driver does when: "left_stick_y=-0.5", or "2.a=1" on the second gamepad. */
  public static void motor(String name) { motors.add(new SimMotor(name)); }
  public static void servo(String name) { servos.add(new SimServo(name)); }
  /** A motor that can't turn, whatever it's told. */
  public static void stuck(String name) { SimMotor m = new SimMotor(name); m.stuck = true; motors.add(m); }
  /** A flywheel. */
  public static void wheel(String name) { SimMotor m = new SimMotor(name); m.heavy = true; motors.add(m); }
  /** A battery with only this much of its strength left: 0.7 turns a motor at 0.7 of its speed at most. */
  public static void battery(double left) { battery = left; }
  /** A motor made before feeds this many balls into the flywheel. Each takes 240 ticks to get there, and a quarter of the wheel's speed with it, which is back a third of a second later. */
  public static void balls(String name, int count) { for (SimMotor m : motors) if (m.name.equals(name)) feeder = m; balls = count; }
  /** An IMU named "imu" that starts at this heading, in degrees, and a distance sensor this many centimeters from a wall. */
  public static void imu(double heading) { imu = new SimImu(); yaw = heading; }
  public static void eye(String name, double cm) { eyes.add(new SimDistance(name)); gap = cm; }
  /** For a robot that steers itself, where every trip round the loop has a power of its own: only the most each motor got, with its sign, and where it ended. */
  public static void brief() { brief = true; }
  /** Someone turns the robot by this much after init and before start, setting it straight on the field. */
  public static void nudge(double degrees) { nudge = degrees; }
  /** Times to a hundredth of a second, where one trip round the loop is the point. */
  public static void fine() { fine = true; }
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
    if (brief) for (SimMotor m : motors) say(m.heavy ? m.name + " got up to " + near(m.top, 50) + " ticks/s" : m.name + " had up to " + shown(m.most));
    String end = state();
    if (brief || !end.equals(last)) say(end + " at the end");
    if (feeder != null) say(thrown.isEmpty() ? "No ball left." : "Balls left with the wheel near " + thrown.toString().substring(1, thrown.toString().length() - 1));
    for (SimMotor m : motors) if (m.counted && !m.heavy) say(m.name + " ended near " + near(m.ticks, 100));
    if (!sits.isEmpty()) say("The IMU was told: " + sits);
    if (imu != null) say("Heading at the end: about " + near(yaw, 5));
    if (!eyes.isEmpty()) say("Distance at the end: about " + near(gap, 5));
    if (!said) System.out.println("Nothing moved.");
  }
  /** Where it ended, to the nearest so much: one trip more round a loop is no mistake. */
  static int near(double v, int by) { return (int) Math.round(v / by) * by; }
  static void say(String s) { System.out.println(s); said = true; }
  static void begin() {
    if (started) return;
    boolean moving = false;
    for (SimMotor m : motors) if (m.power != 0) moving = true;
    for (SimServo v : servos) if (v.set) moving = true;
    if (moving) say("Before start: " + state());
    else if (!screen.isEmpty()) say("Before start, the screen says " + screen);
    started = true;
    yaw += nudge;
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
    move(time);
    ms += time;
    looks = 0;
    press();
  }
  /** What the motors did in that time: each turned, and the two drive motors moved the robot. */
  static void move(int time) {
    double left = 0, right = 0;
    for (SimMotor m : motors) {
      double was = m.ticks;
      m.turn(time);
      if (m.name.equals("left_drive")) left = m.ticks - was;
      if (m.name.equals("right_drive")) right = m.ticks - was;
      if (m == feeder) feed(m.ticks - was);
    }
    if (left == 0 && right == 0) return;
    // At full power, 180 degrees or 100 cm in a second.
    yaw += (right - left) * 0.045;
    if (yaw > 180) yaw -= 360;
    if (yaw < -180) yaw += 360;
    gap = Math.max(0, gap - (left + right) * 0.025);
  }
  /** The feeder turned this far. Backward, the ball that's next goes back as well. */
  static void feed(double by) {
    fed = Math.max(0, fed + by);
    if (fed < 240 || balls == 0) return;
    fed = 0;
    balls--;
    for (SimMotor m : motors) if (m.heavy) { thrown.add(near(m.speed, 50)); m.speed *= 0.75; }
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
    if (ms == since || brief) return;
    double s = fine ? (ms - since) / 1000.0 : Math.round((ms - since) / 100.0) / 10.0;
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
export const GET_JAVA = '@SuppressWarnings("unchecked") public <T> T get(Class<? extends T> kind, String name) { return (T) find(kind.getSimpleName(), name); } @SuppressWarnings({"unchecked", "rawtypes"}) public <T> List<T> getAll(Class<? extends T> kind) { return (List<T>) (List) all(kind.getSimpleName()); }'
