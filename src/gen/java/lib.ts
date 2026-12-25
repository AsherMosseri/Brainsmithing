// What the reader knows of Java's own classes: names and types here, what they
// do in run.ts. "E" is what a list holds.

/** Each entry is "name(parameters)result"; `static` ones are called on the class itself. */
interface Sigs { static?: string; own?: string; fields?: Record<string, string>; more?: string }

export const LIB: Readonly<Record<string, Sigs>> = {
  String: {
    own: `length()int charAt(int)char isEmpty()boolean equals(Object)boolean equalsIgnoreCase(String)boolean compareTo(String)int
      substring(int)String substring(int,int)String indexOf(String)int indexOf(int)int indexOf(String,int)int indexOf(int,int)int lastIndexOf(String)int lastIndexOf(int)int
      contains(String)boolean startsWith(String)boolean endsWith(String)boolean toUpperCase()String toLowerCase()String trim()String
      replace(char,char)String replace(String,String)String concat(String)String toString()String toCharArray()char[]`,
    static: 'valueOf(*)String format(String,...)String',
    more: 'split matches hashCode getBytes intern join copyValueOf codePointAt chars replaceAll replaceFirst regionMatches compareToIgnoreCase',
  },
  Math: {
    static: `abs(int)int abs(long)long abs(float)float abs(double)double max(int,int)int max(long,long)long max(float,float)float max(double,double)double
      min(int,int)int min(long,long)long min(float,float)float min(double,double)double pow(double,double)double sqrt(double)double cbrt(double)double
      round(double)long round(float)int floor(double)double ceil(double)double rint(double)double signum(double)double signum(float)float hypot(double,double)double
      sin(double)double cos(double)double tan(double)double asin(double)double acos(double)double atan(double)double atan2(double,double)double
      toRadians(double)double toDegrees(double)double exp(double)double log(double)double log10(double)double floorMod(int,int)int floorDiv(int,int)int`,
    fields: { PI: 'double', E: 'double' },
    more: 'random addExact subtractExact multiplyExact toIntExact sinh cosh tanh copySign nextUp ulp',
  },
  Integer: {
    own: 'intValue()int doubleValue()double longValue()long equals(Object)boolean compareTo(Integer)int toString()String',
    static: 'parseInt(String)int valueOf(int)Integer valueOf(String)Integer toString(int)String compare(int,int)int max(int,int)int min(int,int)int sum(int,int)int',
    fields: { MAX_VALUE: 'int', MIN_VALUE: 'int' }, more: 'toBinaryString toHexString bitCount hashCode signum reverse',
  },
  Double: {
    own: 'doubleValue()double intValue()int longValue()long equals(Object)boolean compareTo(Double)int toString()String isNaN()boolean',
    static: 'parseDouble(String)double valueOf(double)Double valueOf(String)Double toString(double)String compare(double,double)int isNaN(double)boolean max(double,double)double min(double,double)double',
    fields: { MAX_VALUE: 'double', MIN_VALUE: 'double', POSITIVE_INFINITY: 'double', NEGATIVE_INFINITY: 'double', NaN: 'double' }, more: 'isInfinite hashCode sum',
  },
  Long: { own: 'longValue()long intValue()int equals(Object)boolean toString()String', static: 'parseLong(String)long valueOf(long)Long toString(long)String', fields: { MAX_VALUE: 'long', MIN_VALUE: 'long' }, more: 'compare compareTo hashCode' },
  Float: { own: 'floatValue()float doubleValue()double equals(Object)boolean toString()String', static: 'valueOf(float)Float toString(float)String', more: 'parseFloat compare' },
  Boolean: { own: 'booleanValue()boolean equals(Object)boolean toString()String', static: 'parseBoolean(String)boolean valueOf(boolean)Boolean toString(boolean)String', more: 'compareTo compare hashCode' },
  Character: {
    own: 'charValue()char equals(Object)boolean toString()String compareTo(Character)int',
    static: 'isDigit(char)boolean isLetter(char)boolean isLetterOrDigit(char)boolean isUpperCase(char)boolean isLowerCase(char)boolean toUpperCase(char)char toLowerCase(char)char getNumericValue(char)int valueOf(char)Character toString(char)String isDigit(int)boolean isLetter(int)boolean getNumericValue(int)int toUpperCase(int)int toLowerCase(int)int',
    more: 'isWhitespace compare hashCode',
  },
  ArrayList: {
    own: `add(E)boolean add(int,E)void get(int)E set(int,E)E remove(int)E remove(Object)boolean size()int isEmpty()boolean clear()void contains(Object)boolean indexOf(Object)int
      lastIndexOf(Object)int toString()String equals(Object)boolean`,
    more: 'addAll removeAll retainAll forEach iterator sort subList toArray stream hashCode removeIf listIterator containsAll ensureCapacity trimToSize',
  },
  Arrays: { static: 'toString(?[])String sort(?[])void fill(?[],?)void equals(?[],?[])boolean', more: 'asList copyOf copyOfRange stream deepToString hashCode binarySearch' },
  Object: { own: 'equals(Object)boolean toString()String', more: 'hashCode getClass notify wait notifyAll' },
  RuntimeException: { own: 'getMessage()String toString()String', more: 'printStackTrace getCause getStackTrace' },
}

/** Exceptions, and what each one extends. */
export const EXCEPTIONS: Readonly<Record<string, string>> = {
  Exception: 'Object', RuntimeException: 'Exception', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException',
  ArithmeticException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', NullPointerException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException', InterruptedException: 'Exception',
}
/** Ones a method has to say it may throw. */
export const CHECKED: ReadonlySet<string> = new Set(['Exception', 'InterruptedException'])

/** Real names this reader doesn't know: using one is never counted as a mistake. */
export const ELSEWHERE: ReadonlySet<string> = new Set(('StringBuilder StringBuffer HashMap Map HashSet Set LinkedList Scanner Random Collections Thread Runnable Comparable Comparator Iterator Iterable Number Void Byte Short BigDecimal BigInteger '
  + 'Optional Queue Deque ArrayDeque Stack TreeMap Collection Class CharSequence Throwable Error Enum Record Objects TimeUnit Supplier Function Consumer BooleanSupplier DoubleSupplier Date '
  + 'IMU ColorSensor NormalizedColorSensor DistanceSensor TouchSensor DigitalChannel CRServo AnalogInput VoltageSensor LynxModule VisionPortal AprilTagProcessor RevHubOrientationOnRobot '
  + 'YawPitchRollAngles AngleUnit DistanceUnit Pose2D Limelight3A PIDFCoefficients MovingStatistics Line Item SerialNumber').split(' '))
/** Real methods of the robot's classes that the made-up robot hasn't got. */
export const ROBOT_MORE: ReadonlySet<string> = new Set(('setTargetPosition getTargetPosition isBusy setVelocity getVelocity getMode getZeroPowerBehavior setPowerFloat getPowerFloat getMotorType setMotorType getController getPortNumber getCurrent '
  + 'setMotorEnable setMotorDisable setPIDFCoefficients getPIDFCoefficients scaleRange opModeInInit terminateOpModeNow requestOpModeStop getRuntime resetRuntime nanoseconds startTime startTimeNanoseconds '
  + 'aWasPressed bWasPressed xWasPressed yWasPressed aWasReleased bWasReleased xWasReleased yWasReleased leftBumperWasPressed rightBumperWasPressed leftBumperWasReleased rightBumperWasReleased '
  + 'dpadUpWasPressed dpadDownWasPressed dpadLeftWasPressed dpadRightWasPressed rumble rumbleBlips setLedColor atRest copy clear clearAll setAutoClear setMsTransmissionInterval getCaptionValueSeparator speak log '
  + 'tryGet getAll dcMotor servo setTargetPositionTolerance isOverCurrent getDeviceName getConnectionInfo time now throwIfRangeIsInvalid').split(' '))

export interface Sig { name: string; params: string[]; ret: string; key: string }
const memo = new Map<string, Sig[]>()
/** The methods of one of Java's own classes. */
export function sigs(cls: string, which: 'static' | 'own'): Sig[] {
  const k = `${cls}|${which}`, got = memo.get(k)
  if (got) return got
  const out = [...(LIB[cls]?.[which] ?? '').matchAll(/(\w+)\(([^)]*)\)([\w[\]]+)/g)].map(([, name, ps, ret]) => ({ name, params: ps ? ps.split(',') : [], ret, key: `${cls}.${name}(${ps})` }))
  memo.set(k, out)
  return out
}
export const isReal = (cls: string, name: string): boolean => (LIB[cls]?.more ?? '').split(' ').includes(name) || ['hashCode', 'getClass'].includes(name)
