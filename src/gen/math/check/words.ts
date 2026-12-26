// Reading "and", "or", "not" and "if … then" as printed, for the checkers of
// strand 24: whether a statement holds for given letters, or whether something
// that's in some sets and outside others is in a set made from them. Test code
// only; it shares nothing with the makers.

export type On = Readonly<Record<string, boolean>>

/** What a statement comes to, letter by letter. Between two parts there's one word; anything longer has its parentheses. */
export function truth(src: string, on: On): boolean {
  const toks = src.replace(/[`“”.]/g, '').toLowerCase().match(/\(|\)|,|[a-z]+/g) ?? []
  let i = 0
  const part = (): boolean => {
    const t = toks[i++]
    if (t === 'not') return !part()
    if (t === '(') { const v = whole(); if (toks[i++] !== ')') throw new Error(`unclosed: ${src}`); return v }
    if (t === undefined || !(t in on)) throw new Error(`can't read ${t} in "${src}"`)
    return on[t]
  }
  const whole = (): boolean => {
    if (toks[i] === 'if') { i++; const a = part(); if (toks[i++] !== ',' || toks[i++] !== 'then') throw new Error(`no then in "${src}"`); const b = part(); return a ? b : true }
    let v = part()
    while (toks[i] === 'and' || toks[i] === 'or') { const w = toks[i++], b = part(); v = w === 'and' ? v && b : v || b }
    return v
  }
  const v = whole()
  if (i !== toks.length) throw new Error(`"${src}" goes on`)
  return v
}
/** Every way some letters can be true or false, all true first. */
export const cases = (letters: string): On[] => Array.from({ length: 2 ** letters.length }, (_, i) => Object.fromEntries([...letters].map((l, k) => [l, !((i >> (letters.length - 1 - k)) & 1)])))

/** "List every one.": the numbers typed, against the ones that fit. */
export const every = (want: readonly number[]) => (answer: string): boolean => {
  const got = answer.split(', ').map((x) => Number(x.replace('−', '-')))
  return new Set(got).size === new Set(want).size && got.every((x) => want.includes(x)) && want.length > 0
}
/** The numbered lines in a question, without their numbers. */
export const lines = (s: string): string[] => { const at = s.split(/ \(\d\) (?=[A-Za-z√`(“−\d])/).slice(1); return at.map((x, i) => (i === at.length - 1 ? x.replace(/ (?:Which|What|In which|How)\b[^?]*\?(?: List every one\.)?$/, '') : x)) }
/** Which numbered lines something is true of. */
export const which = (s: string, ok: (line: string) => boolean): number[] => lines(s).flatMap((x, i) => (ok(x) ? [i + 1] : []))
/** The one choice something is true of. */
export function pickOne(choices: readonly string[] | undefined, ok: (c: string) => boolean): string {
  const hits = (choices ?? []).filter(ok)
  if (hits.length !== 1) throw new Error(`${hits.length} choices fit: ${hits.join(' / ')}`)
  return hits[0]
}
