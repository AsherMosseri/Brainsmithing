// Real Java's half of the check on the app's own Java reader. It reads a file of
// small programs, compiles each by Java 8's rules, runs the ones that compile,
// and writes down what Java said: which were turned down, and what each printed.
//
//   java Truth.java programs.txt results.txt
//
// In:  "@@ id robot cases expected" on a line (robot 2: a whole program, with its own imports), then the program, up to the next @@.
// Out: "id accepted" or "id rejected line message", then one line a case with
//      what it printed (Base64) and the error that stopped it, or "-".

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.PrintStream;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.net.URI;
import java.net.URL;
import java.net.URLClassLoader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.tools.Diagnostic;
import javax.tools.DiagnosticCollector;
import javax.tools.JavaCompiler;
import javax.tools.JavaFileObject;
import javax.tools.SimpleJavaFileObject;
import javax.tools.StandardJavaFileManager;
import javax.tools.ToolProvider;

public class Truth {
  static final int BATCH = 400;

  static class Source extends SimpleJavaFileObject {
    final String id, text;
    Source(String pack, String id, String text) {
      super(URI.create("string:///" + pack + "/" + id + ".java"), Kind.SOURCE);
      this.id = id;
      this.text = text;
    }
    @Override public CharSequence getCharContent(boolean ignore) { return text; }
    // Several public classes to a program are fine here.
    @Override public boolean isNameCompatible(String name, Kind kind) { return true; }
  }
  static class Prog { String id; boolean robot, whole, expected; int cases; String text; String error; }

  public static void main(String[] args) throws Exception {
    List<Prog> progs = new ArrayList<>();
    StringBuilder robot = new StringBuilder();
    Prog now = null;
    StringBuilder text = new StringBuilder();
    for (String line : (new String(Files.readAllBytes(Paths.get(args[0])), StandardCharsets.UTF_8) + "\n@@ end 0 0 0").split("\n", -1)) {
      if (!line.startsWith("@@ ")) { text.append(line).append('\n'); continue; }
      if (now != null) { now.text = text.toString(); progs.add(now); }
      text.setLength(0);
      String[] h = line.split(" ");
      now = new Prog();
      now.id = h[1];
      now.robot = h[2].equals("1");
      now.whole = h[2].equals("2");
      now.cases = Integer.parseInt(h[3]);
      now.expected = h[4].equals("1");
    }
    // Beside the results, so it goes when they do.
    Path out = Files.createDirectories(Paths.get(args[1]).toAbsolutePath().resolveSibling("classes"));
    JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
    List<Source> fakes = new ArrayList<>();
    for (int i = progs.size() - 1; i >= 0; i--) if (progs.get(i).id.startsWith("robot")) {
      Prog p = progs.remove(i);
      fakes.add(new Source("robot", p.id, "package robot;\nimport java.util.*;\n" + p.text));
    }
    Map<String, String> bad = compile(javac, fakes, out);
    if (!bad.isEmpty()) { System.err.println("The made-up robot doesn't compile: " + bad); System.exit(1); }

    // What the app accepts is compiled many at a time, and one by one only where that fails. What it
    // turns down is always on its own: in company, one broken program can make javac doubt another.
    List<Prog> good = new ArrayList<>(), alone = new ArrayList<>();
    for (Prog p : progs) (p.expected ? good : alone).add(p);
    for (int from = 0; from < good.size(); from += BATCH) {
      List<Prog> some = good.subList(from, Math.min(good.size(), from + BATCH));
      if (!compile(javac, sources(some), out).isEmpty()) alone.addAll(some);
    }
    alone.parallelStream().forEach(p -> {
      try { p.error = compile(ToolProvider.getSystemJavaCompiler(), sources(Arrays.asList(p)), out).get(p.id); }
      catch (Exception e) { throw new RuntimeException(e); }
    });
    URL[] here = {out.toUri().toURL()};
    PrintStream real = System.out;
    try (PrintStream to = new PrintStream(args[1], "UTF-8")) {
      for (Prog p : progs) {
        if (p.error != null) { to.println(p.id + " rejected " + p.error); continue; }
        to.println(p.id + " accepted");
        for (int c = 0; c < p.cases; c++) to.println(runOne(here, p, c));
      }
    }
    System.setOut(real);
    System.out.println("java " + System.getProperty("java.version"));
    System.exit(0);
  }

  static List<Source> sources(List<Prog> progs) {
    List<Source> out = new ArrayList<>();
    for (Prog p : progs) out.add(new Source("p" + p.id, p.id, "package p" + p.id + ";" + (p.whole ? "" : " import java.util.*; import java.util.function.*;") + (p.robot ? " import robot.*;" : "") + " " + p.text));
    return out;
  }

  /** The first error in each source, by its id. */
  static Map<String, String> compile(JavaCompiler javac, List<Source> sources, Path out) throws Exception {
    Map<String, String> errors = new LinkedHashMap<>();
    if (sources.isEmpty()) return errors;
    DiagnosticCollector<JavaFileObject> said = new DiagnosticCollector<>();
    List<String> options = new ArrayList<>(Arrays.asList("--release", "8", "-proc:none", "-nowarn", "-Xlint:none", "-Xmaxerrs", "1000000", "-cp", out.toString(), "-d", out.toString()));
    try (StandardJavaFileManager files = javac.getStandardFileManager(null, null, StandardCharsets.UTF_8)) {
      boolean ok = javac.getTask(null, files, said, options, null, sources).call();
      for (Diagnostic<? extends JavaFileObject> d : said.getDiagnostics()) {
        if (d.getKind() != Diagnostic.Kind.ERROR) continue;
        String id = d.getSource() instanceof Source ? ((Source) d.getSource()).id : "?";
        errors.putIfAbsent(id, d.getLineNumber() + " " + d.getMessage(null).replace('\n', ' '));
      }
      if (!ok && errors.isEmpty()) errors.put(sources.get(0).id, "0 failed with nothing said");
    }
    return errors;
  }

  static String runOne(URL[] here, Prog p, int c) throws Exception {
    ByteArrayOutputStream kept = new ByteArrayOutputStream();
    String[] err = {"-"};
    PrintStream to = new PrintStream(kept, true, "UTF-8");
    // A loader of its own, so nothing static is left over from the case before.
    try (URLClassLoader loader = new URLClassLoader(here, ClassLoader.getSystemClassLoader().getParent())) {
      Method m;
      try { m = loader.loadClass("p" + p.id + ".Main").getDeclaredMethod("case" + c); }
      catch (ClassNotFoundException | NoSuchMethodException e) { return " missing"; }
      if (!Modifier.isStatic(m.getModifiers())) return " missing";
      m.setAccessible(true);
      Thread t = new Thread(null, () -> {
        try { m.invoke(null); }
        catch (InvocationTargetException e) { Throwable x = e.getCause(); while (x instanceof ExceptionInInitializerError && x.getCause() != null) x = x.getCause(); err[0] = x.getClass().getSimpleName(); }
        catch (Throwable e) { err[0] = "harness " + e; }
      }, "case", 1 << 24);
      t.setDaemon(true);
      System.setOut(to);
      t.start();
      t.join(10_000);
      if (t.isAlive()) err[0] = "harness still running";
    }
    to.flush();
    return Base64.getEncoder().encodeToString(kept.toByteArray()) + " " + err[0];
  }
}
