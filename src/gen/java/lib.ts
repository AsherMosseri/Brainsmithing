// What the reader knows of Java's own classes: names and types here, what they
// do in run.ts. "E" is what a list holds.

/** Each entry is "name(parameters)result"; `static` ones are called on the class itself. */
interface Sigs { static?: string; own?: string; fields?: Record<string, string>; more?: string }

/** A table looked up by whatever was typed, so "constructor" finds nothing. */
const table = <T,>(x: Record<string, T>): Readonly<Record<string, T>> => Object.assign(Object.create(null) as Record<string, T>, x)

export const LIB: Readonly<Record<string, Sigs>> = table<Sigs>({
  String: {
    own: `length()int charAt(int)char isEmpty()boolean equals(Object)boolean equalsIgnoreCase(String)boolean compareTo(String)int
      substring(int)String substring(int,int)String indexOf(String)int indexOf(int)int indexOf(String,int)int indexOf(int,int)int lastIndexOf(String)int lastIndexOf(int)int
      contains(String)boolean startsWith(String)boolean endsWith(String)boolean toUpperCase()String toLowerCase()String trim()String
      replace(char,char)String replace(String,String)String concat(String)String toString()String toCharArray()char[]`,
    static: 'valueOf(*)String format(String,...)String',
    more: `split matches hashCode getBytes intern join copyValueOf codePointAt chars replaceAll replaceFirst regionMatches compareToIgnoreCase contentEquals subSequence repeat strip stripLeading stripTrailing
      isBlank lines formatted indent codePointBefore codePointCount codePoints offsetByCodePoints getChars CASE_INSENSITIVE_ORDER transform translateEscapes stripIndent splitWithDelimiters describeConstable resolveConstantDesc`,
  },
  Math: {
    static: `abs(int)int abs(long)long abs(float)float abs(double)double max(int,int)int max(long,long)long max(float,float)float max(double,double)double
      min(int,int)int min(long,long)long min(float,float)float min(double,double)double pow(double,double)double sqrt(double)double cbrt(double)double
      round(double)long round(float)int floor(double)double ceil(double)double rint(double)double signum(double)double signum(float)float hypot(double,double)double
      sin(double)double cos(double)double tan(double)double asin(double)double acos(double)double atan(double)double atan2(double,double)double
      toRadians(double)double toDegrees(double)double exp(double)double log(double)double log10(double)double floorMod(int,int)int floorDiv(int,int)int`,
    fields: { PI: 'double', E: 'double' },
    more: `random addExact subtractExact multiplyExact toIntExact sinh cosh tanh copySign nextUp ulp clamp IEEEremainder absExact ceilDiv ceilDivExact ceilMod decrementExact divideExact expm1 fma getExponent
      incrementExact log1p multiplyFull multiplyHigh negateExact nextAfter nextDown scalb floorDivExact unsignedMultiplyHigh TAU`,
  },
  Integer: {
    own: 'intValue()int doubleValue()double longValue()long equals(Object)boolean compareTo(Integer)int toString()String',
    static: 'parseInt(String)int valueOf(int)Integer valueOf(String)Integer toString(int)String compare(int,int)int max(int,int)int min(int,int)int sum(int,int)int',
    fields: { MAX_VALUE: 'int', MIN_VALUE: 'int' }, more: `toBinaryString toHexString toOctalString bitCount hashCode signum reverse reverseBytes rotateLeft rotateRight highestOneBit lowestOneBit numberOfLeadingZeros numberOfTrailingZeros parseUnsignedInt compareUnsigned
      divideUnsigned remainderUnsigned toUnsignedString toUnsignedLong decode getInteger byteValue shortValue floatValue SIZE BYTES TYPE`,
  },
  Double: {
    own: 'doubleValue()double intValue()int longValue()long equals(Object)boolean compareTo(Double)int toString()String isNaN()boolean',
    static: 'parseDouble(String)double valueOf(double)Double valueOf(String)Double toString(double)String compare(double,double)int isNaN(double)boolean max(double,double)double min(double,double)double',
    fields: { MAX_VALUE: 'double', MIN_VALUE: 'double', POSITIVE_INFINITY: 'double', NEGATIVE_INFINITY: 'double', NaN: 'double' }, more: 'isInfinite isFinite hashCode sum byteValue shortValue floatValue toHexString doubleToLongBits doubleToRawLongBits longBitsToDouble MIN_NORMAL MAX_EXPONENT MIN_EXPONENT SIZE BYTES TYPE',
  },
  Long: { own: 'longValue()long intValue()int equals(Object)boolean toString()String', static: 'parseLong(String)long valueOf(long)Long toString(long)String', fields: { MAX_VALUE: 'long', MIN_VALUE: 'long' }, more: 'compare compareTo hashCode max min sum signum doubleValue floatValue byteValue shortValue toBinaryString toHexString toOctalString bitCount reverse decode SIZE BYTES TYPE' },
  Float: { own: 'floatValue()float doubleValue()double equals(Object)boolean toString()String', static: 'valueOf(float)Float toString(float)String', more: 'parseFloat compare compareTo isNaN isInfinite isFinite hashCode max min sum intValue longValue byteValue shortValue MAX_VALUE MIN_VALUE POSITIVE_INFINITY NEGATIVE_INFINITY NaN SIZE BYTES TYPE' },
  Boolean: { own: 'booleanValue()boolean equals(Object)boolean toString()String', static: 'parseBoolean(String)boolean valueOf(boolean)Boolean toString(boolean)String', more: 'compareTo compare hashCode logicalAnd logicalOr logicalXor getBoolean TRUE FALSE TYPE' },
  Character: {
    own: 'charValue()char equals(Object)boolean toString()String compareTo(Character)int',
    static: 'isDigit(char)boolean isLetter(char)boolean isLetterOrDigit(char)boolean isUpperCase(char)boolean isLowerCase(char)boolean toUpperCase(char)char toLowerCase(char)char getNumericValue(char)int valueOf(char)Character toString(char)String isDigit(int)boolean isLetter(int)boolean getNumericValue(int)int toUpperCase(int)int toLowerCase(int)int',
    more: 'isWhitespace compare hashCode isAlphabetic isSpaceChar isTitleCase toTitleCase digit forDigit isDefined isISOControl isJavaIdentifierStart isJavaIdentifierPart toChars getType getName reverseBytes MIN_VALUE MAX_VALUE SIZE BYTES TYPE',
  },
  ArrayList: {
    own: `add(E)boolean add(int,E)void get(int)E set(int,E)E remove(int)E remove(Object)boolean size()int isEmpty()boolean clear()void contains(Object)boolean indexOf(Object)int
      lastIndexOf(Object)int toString()String equals(Object)boolean`,
    more: 'addAll removeAll retainAll forEach iterator sort subList toArray stream hashCode removeIf listIterator containsAll ensureCapacity trimToSize replaceAll clone parallelStream spliterator addFirst addLast getFirst getLast removeFirst removeLast reversed',
  },
  Arrays: { static: 'toString(?[])String sort(?[])void fill(?[],?)void equals(?[],?[])boolean copyOf(?[],int)int[]', more: 'copyOfRange stream deepToString deepEquals hashCode deepHashCode binarySearch setAll parallelSort parallelSetAll parallelPrefix compare mismatch spliterator' },
  Object: { own: 'equals(Object)boolean toString()String', more: 'hashCode getClass notify wait notifyAll' },
  RuntimeException: { own: 'getMessage()String toString()String', more: 'printStackTrace getCause getStackTrace getLocalizedMessage initCause addSuppressed getSuppressed fillInStackTrace setStackTrace' },
})

/** Exceptions, and what each one extends. */
export const EXCEPTIONS: Readonly<Record<string, string>> = table({
  Exception: 'Object', RuntimeException: 'Exception', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException',
  ArithmeticException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', NullPointerException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException', InterruptedException: 'Exception',
})
/** Ones a method has to say it may throw. */
export const CHECKED: ReadonlySet<string> = new Set(['Exception', 'InterruptedException'])

/** Real names this reader doesn't know: using one is never counted as a mistake. */
export const ELSEWHERE: ReadonlySet<string> = new Set(('StringBuilder StringBuffer HashMap Map HashSet Set LinkedList Scanner Random Collections Thread Runnable Comparable Comparator Iterator Iterable Number Void Byte Short BigDecimal BigInteger '
  + 'Optional Queue Deque ArrayDeque Stack TreeMap Collection Class CharSequence Throwable Error Enum Record Objects TimeUnit Supplier Function Consumer BooleanSupplier DoubleSupplier Date Locale DecimalFormat Runtime Process LocalDate LocalTime Duration Instant IntStream Stream Collectors Entry Vector Hashtable LinkedHashMap LinkedHashSet TreeSet PriorityQueue EnumMap EnumSet StringJoiner Pattern Matcher '
  + 'Range ElapsedTime OpMode LinearOpMode DcMotor DcMotorEx DcMotorSimple Servo Gamepad Telemetry HardwareMap HardwareDevice IMU ColorSensor NormalizedColorSensor DistanceSensor TouchSensor DigitalChannel CRServo AnalogInput VoltageSensor LynxModule VisionPortal AprilTagProcessor RevHubOrientationOnRobot '
  + 'YawPitchRollAngles AngleUnit DistanceUnit Pose2D Limelight3A PIDFCoefficients MovingStatistics Line Item SerialNumber').split(' '))
/** What else there is on System. */
export const SYSTEM_MORE: ReadonlySet<string> = new Set('err in exit currentTimeMillis nanoTime arraycopy gc getProperty setProperty getProperties lineSeparator identityHashCode getenv console setOut setErr setIn runFinalization load loadLibrary'.split(' '))
/** Real methods of the robot's classes that the made-up robot hasn't got. */
export const ROBOT_MORE: ReadonlySet<string> = new Set(('setTargetPosition getTargetPosition isBusy setVelocity getVelocity getMode getZeroPowerBehavior setPowerFloat getPowerFloat getMotorType setMotorType getController getPortNumber getCurrent '
  + 'setMotorEnable setMotorDisable setPIDFCoefficients getPIDFCoefficients scaleRange opModeInInit terminateOpModeNow requestOpModeStop getRuntime resetRuntime nanoseconds startTime startTimeNanoseconds '
  + 'startWasPressed backWasPressed guideWasPressed startWasReleased backWasReleased guideWasReleased leftStickButtonWasPressed rightStickButtonWasPressed leftStickButtonWasReleased rightStickButtonWasReleased '
  + 'cross circle square triangle options share ps touchpad left_trigger_pressed right_trigger_pressed optionsWasPressed crossWasPressed circleWasPressed squareWasPressed triangleWasPressed inverted dcMotor analogInput voltageSensor crservo '
  + 'rumble rumbleBlips setLedColor atRest copy clear clearAll setAutoClear setMsTransmissionInterval getCaptionValueSeparator speak log '
  + 'getBulkData getBulkCachingMode getInputVoltage getModuleAddress isParent setConstant getRobotOrientation getRobotOrientationAsQuaternion getRobotAngularVelocity normalize normalizeDegrees normalizeRadians fromDegrees fromRadians toDegrees toRadians fromCm fromInches fromMm fromMeters toCm toInches toMm toMeters infinity '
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
export const isReal = (cls: string, name: string): boolean => (LIB[cls]?.more ?? '').split(/\s+/).includes(name) || ['hashCode', 'getClass', 'notify', 'notifyAll', 'wait'].includes(name)
