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
    static: 'isDigit(char)boolean isLetter(char)boolean isLetterOrDigit(char)boolean isUpperCase(char)boolean isLowerCase(char)boolean toUpperCase(char)char toLowerCase(char)char getNumericValue(char)int valueOf(char)Character toString(char)String isDigit(int)boolean isLetter(int)boolean getNumericValue(int)int toUpperCase(int)int toLowerCase(int)int compare(char,char)int',
    more: 'isWhitespace hashCode isAlphabetic isSpaceChar isTitleCase toTitleCase digit forDigit isDefined isISOControl isJavaIdentifierStart isJavaIdentifierPart toChars getType getName reverseBytes MIN_VALUE MAX_VALUE SIZE BYTES TYPE',
  },
  ArrayList: {
    own: `add(E)boolean add(int,E)void get(int)E set(int,E)E remove(int)E remove(Object)boolean size()int isEmpty()boolean clear()void contains(Object)boolean indexOf(Object)int
      lastIndexOf(Object)int toString()String equals(Object)boolean addAll(Collection<E>)boolean sort(Comparator<E>)void forEach(Consumer<E>)void removeIf(Predicate<E>)boolean`,
    more: 'removeAll retainAll iterator subList toArray stream hashCode listIterator containsAll ensureCapacity trimToSize replaceAll clone parallelStream spliterator addFirst addLast getFirst getLast removeFirst removeLast reversed',
  },
  HashMap: {
    own: `put(K,V)V get(Object)V getOrDefault(Object,V)V containsKey(Object)boolean containsValue(Object)boolean remove(Object)V putIfAbsent(K,V)V size()int isEmpty()boolean clear()void
      keySet()Set<K> values()Collection<V> toString()String equals(Object)boolean`,
    more: 'entrySet putAll merge compute computeIfAbsent computeIfPresent replace replaceAll forEach hashCode clone newHashMap of entry copyOf ofEntries',
  },
  HashSet: {
    own: 'add(E)boolean contains(Object)boolean remove(Object)boolean size()int isEmpty()boolean clear()void toString()String equals(Object)boolean addAll(Collection<E>)boolean',
    more: 'removeAll retainAll containsAll iterator stream forEach toArray removeIf hashCode clone spliterator parallelStream newHashSet of copyOf',
  },
  Collection: { own: 'contains(Object)boolean size()int isEmpty()boolean toString()String', more: 'add addAll remove removeAll retainAll clear containsAll iterator stream forEach toArray removeIf equals hashCode spliterator parallelStream' },
  Collections: { static: 'sort(List<E>)void reverse(List<E>)void max(Collection<E>)E min(Collection<E>)E', more: 'shuffle swap frequency addAll binarySearch copy disjoint emptyList emptyMap emptySet enumeration fill indexOfSubList lastIndexOfSubList list nCopies replaceAll rotate singleton singletonList singletonMap synchronizedList synchronizedMap synchronizedSet unmodifiableCollection unmodifiableList unmodifiableMap unmodifiableSet' },
  Arrays: { static: 'toString(?[])String deepToString(?[])String sort(?[])void fill(?[],?)void equals(?[],?[])boolean copyOf(?[],int)int[]', more: 'copyOfRange stream deepEquals hashCode deepHashCode binarySearch setAll parallelSort parallelSetAll parallelPrefix compare mismatch spliterator' },
  Object: { own: 'equals(Object)boolean toString()String', more: 'hashCode getClass notify wait notifyAll' },
  RuntimeException: { own: 'getMessage()String toString()String', more: 'printStackTrace getCause getStackTrace getLocalizedMessage initCause addSuppressed getSuppressed fillInStackTrace setStackTrace' },
})

/**
 * What a whole program may use beside that (docs/programs.md). The lessons never
 * see it, so what they say about an answer stays as it was.
 */
const ALSO: Readonly<Record<string, Sigs>> = {
  String: { own: 'split(String)String[] replaceAll(String,String)String replaceFirst(String,String)String matches(String)boolean compareToIgnoreCase(String)int toUpperCase(Locale)String toLowerCase(Locale)String' },
  Integer: { static: 'parseInt(String,int)int toBinaryString(int)String toHexString(int)String toOctalString(int)String bitCount(int)int signum(int)int' },
  Character: { static: 'isWhitespace(char)boolean isWhitespace(int)boolean isUpperCase(int)boolean isLowerCase(int)boolean isLetterOrDigit(int)boolean isAlphabetic(int)boolean' },
  HashMap: { own: 'entrySet()Set<Map.Entry<K,V>> forEach(BiConsumer<K,V>)void merge(K,V,BiFunction<V,V,V>)V putAll(Map<K,V>)void' },
  TreeMap: {
    own: 'firstKey()K lastKey()K floorKey(K)K ceilingKey(K)K lowerKey(K)K higherKey(K)K firstEntry()Map.Entry<K,V> lastEntry()Map.Entry<K,V>',
    more: 'headMap tailMap subMap descendingMap descendingKeySet navigableKeySet pollFirstEntry pollLastEntry floorEntry ceilingEntry lowerEntry higherEntry comparator',
  },
  Locale: { fields: { US: 'Locale', ENGLISH: 'Locale', ROOT: 'Locale', UK: 'Locale' }, more: 'getDefault setDefault forLanguageTag getLanguage getCountry getDisplayName getDisplayLanguage getDisplayCountry toLanguageTag toString equals getAvailableLocales GERMANY FRANCE ITALY CANADA CANADA_FRENCH JAPAN CHINA KOREA GERMAN FRENCH ITALIAN JAPANESE CHINESE KOREAN' },
  'Map.Entry': { own: 'getKey()K getValue()V toString()String', more: 'setValue equals hashCode comparingByKey comparingByValue' },
  StringBuilder: {
    own: `append(*)StringBuilder insert(int,*)StringBuilder reverse()StringBuilder length()int charAt(int)char setCharAt(int,char)void deleteCharAt(int)StringBuilder delete(int,int)StringBuilder
      setLength(int)void indexOf(String)int indexOf(String,int)int substring(int)String substring(int,int)String equals(Object)boolean toString()String`,
    more: 'capacity ensureCapacity trimToSize replace subSequence lastIndexOf appendCodePoint codePointAt chars compareTo isEmpty hashCode repeat',
  },
  Random: { own: 'nextInt(int)int nextInt()int nextDouble()double nextBoolean()boolean nextLong()long', more: 'nextFloat nextGaussian nextBytes setSeed ints longs doubles toString equals' },
}
const joined = (a = '', b = ''): string => `${a} ${b}`.trim()
/** Both together. */
export const WIDE: typeof LIB = table<Sigs>({
  ...LIB, ...Object.fromEntries(Object.entries(ALSO).map(([k, x]) => { const y = LIB[k]; return [k, y ? { ...y, own: joined(y.own, x.own), static: joined(y.static, x.static) } : x] })),
  // Whatever a HashMap does, and what its order adds.
  TreeMap: { own: joined(joined(LIB.HashMap.own, ALSO.HashMap.own), ALSO.TreeMap.own), more: joined(LIB.HashMap.more, ALSO.TreeMap.more) },
})

/** What String.format stops with. */
const FORMATS = ['IllegalFormatConversionException', 'MissingFormatArgumentException', 'MissingFormatWidthException', 'IllegalFormatPrecisionException', 'UnknownFormatConversionException', 'FormatFlagsConversionMismatchException', 'IllegalFormatFlagsException', 'DuplicateFormatFlagsException', 'IllegalFormatWidthException', 'IllegalFormatCodePointException']
/** Exceptions that live in java.util, not java.lang: their whole names are printed. */
export const IN_UTIL: ReadonlySet<string> = new Set(['ConcurrentModificationException', 'IllegalFormatException', ...FORMATS])
/** Exceptions, and what each one extends. */
export const EXCEPTIONS: Readonly<Record<string, string>> = table({
  Exception: 'Object', RuntimeException: 'Exception', IllegalArgumentException: 'RuntimeException', IllegalStateException: 'RuntimeException',
  ArithmeticException: 'RuntimeException', IndexOutOfBoundsException: 'RuntimeException', NullPointerException: 'RuntimeException', UnsupportedOperationException: 'RuntimeException', InterruptedException: 'Exception',
  ArrayIndexOutOfBoundsException: 'IndexOutOfBoundsException', StringIndexOutOfBoundsException: 'IndexOutOfBoundsException', NumberFormatException: 'IllegalArgumentException', ClassCastException: 'RuntimeException', NegativeArraySizeException: 'RuntimeException',
  ConcurrentModificationException: 'RuntimeException', IllegalFormatException: 'IllegalArgumentException', ...Object.fromEntries(FORMATS.map((x) => [x, 'IllegalFormatException'])),
})
/**
 * Java's own interfaces with one method, each with the types it takes and that
 * method. A lambda can stand for any of them.
 */
export const FACES: Readonly<Record<string, readonly [types: string, method: string]>> = table({
  Runnable: ['', 'run()void'], BooleanSupplier: ['', 'getAsBoolean()boolean'], IntSupplier: ['', 'getAsInt()int'], DoubleSupplier: ['', 'getAsDouble()double'],
  IntPredicate: ['', 'test(int)boolean'], DoublePredicate: ['', 'test(double)boolean'], IntConsumer: ['', 'accept(int)void'], DoubleConsumer: ['', 'accept(double)void'],
  IntUnaryOperator: ['', 'applyAsInt(int)int'], IntBinaryOperator: ['', 'applyAsInt(int,int)int'], DoubleUnaryOperator: ['', 'applyAsDouble(double)double'], DoubleBinaryOperator: ['', 'applyAsDouble(double,double)double'],
  Supplier: ['T', 'get()T'], Consumer: ['T', 'accept(T)void'], Predicate: ['T', 'test(T)boolean'], Function: ['T,R', 'apply(T)R'], BiFunction: ['T,U,R', 'apply(T,U)R'], BiConsumer: ['T,U', 'accept(T,U)void'], BiPredicate: ['T,U', 'test(T,U)boolean'],
  ToIntFunction: ['T', 'applyAsInt(T)int'], ToDoubleFunction: ['T', 'applyAsDouble(T)double'], Comparator: ['T', 'compare(T,T)int'], Comparable: ['T', 'compareTo(T)int'],
})
/** What else those have: real, and more than this reader does. */
export const FACES_MORE: ReadonlySet<string> = new Set('and or negate not isEqual andThen compose identity thenComparing thenComparingInt thenComparingDouble thenComparingLong comparingLong nullsFirst nullsLast'.split(' '))
/** The kinds that hold others, and how many types each takes. */
export const HOLDS: Readonly<Record<string, number>> = table({ ArrayList: 1, List: 1, HashSet: 1, Set: 1, Collection: 1, HashMap: 2, Map: 2 })
export const WIDE_HOLDS: typeof HOLDS = table({ ...HOLDS, TreeMap: 2 })

/** Ones a method has to say it may throw. */
export const CHECKED: ReadonlySet<string> = new Set(['Exception', 'InterruptedException'])

/** Real names this reader doesn't know: using one is never counted as a mistake. */
export const ELSEWHERE: ReadonlySet<string> = new Set(('StringBuilder StringBuffer LinkedList Scanner Random Thread Iterator Iterable Number Void Byte Short BigDecimal BigInteger '
  + 'Optional Queue Deque ArrayDeque Stack TreeMap Collection Class CharSequence Throwable Error StackOverflowError OutOfMemoryError AssertionError IOException UncheckedIOException FileNotFoundException TimeoutException CloneNotSupportedException ClassNotFoundException ArrayStoreException NoSuchElementException InputMismatchException EmptyStackException DateTimeException SecurityException Enum Record Objects StrictMath TimeUnit UnaryOperator BinaryOperator IntFunction DoubleFunction LongFunction LongSupplier LongPredicate LongUnaryOperator LongBinaryOperator ToLongFunction IntToDoubleFunction DoubleToIntFunction ToIntBiFunction ToDoubleBiFunction ObjIntConsumer Callable FunctionalInterface Date Locale DecimalFormat Runtime Process LocalDate LocalTime Duration Instant IntStream Stream Collectors Entry Vector Hashtable LinkedHashMap LinkedHashSet TreeSet PriorityQueue SortedMap NavigableMap SortedSet NavigableSet ListIterator BitSet UUID OptionalInt OptionalDouble DoubleStream LongStream IntSummaryStatistics EnumMap EnumSet StringJoiner Pattern Matcher '
  + 'Range ElapsedTime OpMode LinearOpMode DcMotor DcMotorEx DcMotorSimple Servo Gamepad Telemetry HardwareMap HardwareDevice IMU ColorSensor NormalizedColorSensor DistanceSensor TouchSensor DigitalChannel CRServo AnalogInput VoltageSensor LynxModule VisionPortal AprilTagProcessor RevHubOrientationOnRobot '
  + 'YawPitchRollAngles AngleUnit DistanceUnit Pose2D Limelight3A PIDFCoefficients MovingStatistics Line Item SerialNumber').split(' '))
const UTIL: ReadonlySet<string> = new Set(['ArrayList', 'List', 'HashMap', 'Map', 'TreeMap', 'HashSet', 'Set', 'Collection', 'Collections', 'Arrays', 'Comparator', 'Random', 'Locale', ...IN_UTIL])
const FUNCTION: ReadonlySet<string> = new Set(Object.keys(FACES).filter((x) => !['Runnable', 'Comparable', 'Comparator'].includes(x)))
/** Which package a class of Java's own has to be imported from; undefined for one that's always there. */
export const packageOf = (name: string): string | undefined => (UTIL.has(name) ? 'java.util' : FUNCTION.has(name) ? 'java.util.function' : undefined)
/** Every name one of those packages has here, for the nearest one to a slip. */
export const IN_JAVA_UTIL: Iterable<string> = UTIL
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
export function sigs(cls: string, which: 'static' | 'own', wide = false): Sig[] {
  const k = `${cls}|${which}|${wide}`, got = memo.get(k)
  if (got) return got
  const out = [...((wide ? WIDE : LIB)[cls]?.[which] ?? '').matchAll(/(\w+)\(([^)]*)\)([\w.[\]<>,]+)/g)].map(([, name, ps, ret]) => ({ name, params: ps ? ps.split(/,(?![^<]*>)/) : [], ret, key: `${cls}.${name}(${ps})` }))
  memo.set(k, out)
  return out
}
export const isReal = (cls: string, name: string): boolean => (WIDE[cls]?.more ?? '').split(/\s+/).includes(name) || ['hashCode', 'getClass', 'notify', 'notifyAll', 'wait'].includes(name)
