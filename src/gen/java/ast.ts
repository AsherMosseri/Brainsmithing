// What the reader makes of a program. Types are written as Java writes them:
// "int", "String", "double[]", "ArrayList<Integer>", "null", "void".

/** A number, a boolean or a string known before the program runs, as Java's compiler works it out. */
export type Const = number | bigint | boolean | string

interface Node {
  /** Where it starts in the text. */
  p: number
}
/** `t` and `c` are filled in by the checker (typed.ts). */
interface ENode extends Node { t: string; c?: Const; /** Written inside ( ). */ wrap?: true }

export type Expr =
  | (ENode & { k: 'lit'; v: Const | null; of: string })
  | (ENode & { k: 'name'; id: string; ref?: Ref })
  | (ENode & { k: 'field'; on: Expr; id: string; ref?: Ref; idp: number })
  | (ENode & { k: 'index'; on: Expr; i: Expr })
  | (ENode & { k: 'call'; on: Expr | null; sup?: boolean; id: string; args: Expr[]; idp: number; to?: Target })
  | (ENode & { k: 'new'; of: string; args: Expr[]; to?: Target })
  | (ENode & { k: 'array'; of: string; dims: Expr[]; init: Expr[] | null })
  /** {1, 2, 3} where an array is declared. */
  | (ENode & { k: 'braces'; items: Expr[] })
  | (ENode & { k: 'un'; op: '+' | '-' | '!' | '~'; x: Expr })
  | (ENode & { k: 'step'; op: '++' | '--'; pre: boolean; x: Expr })
  | (ENode & { k: 'bin'; op: string; a: Expr; b: Expr })
  | (ENode & { k: 'set'; op: string; to: Expr; x: Expr })
  | (ENode & { k: 'cond'; q: Expr; a: Expr; b: Expr })
  | (ENode & { k: 'cast'; to: string; x: Expr })
  | (ENode & { k: 'is'; x: Expr; of: string })
  | (ENode & { k: 'this' })
  | (ENode & { k: 'class'; of: string })
  /** x -> x + 1. `fn` is the one method it stands for, and `held` the variables from outside that it uses. */
  | (ENode & { k: 'lambda'; params: { name: string; t: string | null; p: number; v?: Local }[]; body: Expr | Extract<Stmt, { k: 'block' }>; fn?: Method; held?: { v: Local; p: number }[]; /** What its method is called on, worked out once, when it's made: the part before :: */ first?: { x: Expr; v?: Local } })
  /** Task::getName, or with "new" ArrayList::new. The checker puts the lambda it stands for in its place. `of` is a type that isn't a name alone, like int[]. */
  | (ENode & { k: 'ref'; on: Expr | null; of?: string; id: string; idp: number })

/** What a name turned out to be. */
export type Ref =
  | { k: 'local'; v: Local }
  | { k: 'field'; f: Field; self: boolean }
  | { k: 'type'; name: string }
  | { k: 'length' }
  | { k: 'lib'; key: string }
/** What a call goes to: a method in the program, or one of Java's own. */
export type Target = { k: 'own'; m: Method; virtual: boolean } | { k: 'lib'; key: string; params: string[] }

export interface Local {
  id: number
  name: string
  t: string
  final: boolean
  /** Declared without a value. */
  blank: boolean
  c?: Const
  p: number
  /** How many lambdas deep it was declared. */
  deep: number
  /** Given a value more than once, so no lambda can use it. */
  moved?: boolean
  /** What a catch holds: the checked errors its try can throw. */
  caught?: readonly string[]
}

export type Stmt =
  | (Node & { k: 'local'; t: string; final: boolean; vars: { name: string; dims: number; init: Expr | null; p: number; v?: Local }[] })
  | (Node & { k: 'expr'; x: Expr })
  | (Node & { k: 'if'; q: Expr; a: Stmt; b: Stmt | null })
  | (Node & { k: 'while'; q: Expr; body: Stmt })
  | (Node & { k: 'do'; q: Expr; body: Stmt })
  | (Node & { k: 'for'; init: Stmt[]; q: Expr | null; step: Expr[]; body: Stmt })
  | (Node & { k: 'each'; t: string; name: string; final: boolean; over: Expr; body: Stmt; v?: Local })
  | (Node & { k: 'block'; body: Stmt[]; end: number })
  | (Node & { k: 'switch'; on: Expr; groups: { labels: (Expr | null)[]; body: Stmt[]; p: number }[] })
  | (Node & { k: 'break' })
  | (Node & { k: 'continue' })
  | (Node & { k: 'return'; x: Expr | null })
  | (Node & { k: 'throw'; x: Expr })
  | (Node & { k: 'try'; body: Extract<Stmt, { k: 'block' }>; catches: { types: string[]; name: string; p: number; v?: Local; body: Extract<Stmt, { k: 'block' }> }[]; last: Extract<Stmt, { k: 'block' }> | null })
  | (Node & { k: 'empty' })

export type Vis = 'public' | 'protected' | 'package' | 'private'

export interface Field { name: string; t: string; static: boolean; final: boolean; vis: Vis; owner: string; init: Expr | null; c?: Const; p: number; key: string }
export interface Method {
  name: string
  params: { name: string; t: string; final: boolean; p: number; v?: Local }[]
  ret: string
  static: boolean
  abstract: boolean
  final: boolean
  vis: Vis
  override: boolean
  throws: string[]
  owner: string
  /** null: no body. For a constructor, `ret` is "void" and the name is the class's. */
  body: Extract<Stmt, { k: 'block' }> | null
  p: number
  slots?: number
}
export interface Class {
  kind: 'class' | 'interface' | 'enum'
  name: string
  super: string | null
  ifaces: string[]
  abstract: boolean
  final: boolean
  vis: Vis
  static: boolean
  fields: Field[]
  methods: Method[]
  ctors: Method[]
  consts: string[]
  /** What each constant hands the enum's constructor, where any hands it something. */
  given?: { args: Expr[]; p: number; to?: Method | null }[]
  /** The class it's written inside, if any. */
  outer: string | null
  /** Part of the made-up robot, not of the learner's program. */
  lib: boolean
  p: number
}
export interface Program { classes: Class[]; /** Every name in it. */ names: ReadonlySet<string> }
