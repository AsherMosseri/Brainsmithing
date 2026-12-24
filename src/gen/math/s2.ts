// Strand 2: fractions, decimals and percents. A fraction in text is written
// tight ("3/4") and is one number; ÷ is the operation. Answers are exact, and
// the prompt says the form it wants.

import { cmp, eq } from '../dec.ts'
import { cutOff, fadd, fcmp, fdiv, feq, fmul, fsub } from '../frac.ts'
import {
  cutNum, D, d, ddiv, dmul, dsub, dadd, end, endFraction, fr, frac, fraction, gcd, isWhole, lcm, list, mixed, n, num, P, proper, reduced,
  S, say, scaled, shift, showMixed, simplifyLine, slip, str, toDec, until, type Dec,
} from './build.ts'
import { storySkill } from './story.ts'
import type { MathGenerator, Slip, Step } from './types.ts'

const LOWEST = 'as a fraction in lowest terms'
const mixedText = (w: number, a: number, b: number) => `${w}\u00a0${fr(a, b)}`

// ---------- 2.02 Equivalent fractions ----------

const S202: MathGenerator = {
  id: 'ma.s2.02', v: 1, softTime: [10, 14, 20],
  when: 'Writing the same amount with a different top and bottom.',
  idea: 'Multiply or divide the top and the bottom by the same number and the fraction keeps its value: 3/4 = 6/8 = 9/12. Cutting a pizza into more slices gives you more slices of the same pizza, not more pizza.',
  gen(r, tier) {
    const [a, b] = proper(r, 2, tier === 1 ? 8 : 12)
    if (tier === 3) {
      // Neither fraction is the simple one, so it has to be simplified on the way.
      const [s, t] = until(() => { const s = r.int(2, 6), t = r.int(3, 9); return t % s && s !== t ? [s, t] : null })
      const top = r.bool()
      return top ? num(this.id, tier, { a: a * s, b: b * s, c: a * t, d: b * t, gone: 'top' }, `${fr(a * s, b * s)} = ?/${b * t}. What number is missing?`, a * t)
        : num(this.id, tier, { a: a * s, b: b * s, c: a * t, d: b * t, gone: 'bottom' }, `${fr(a * s, b * s)} = ${a * t}/?. What number is missing?`, b * t)
    }
    const k = r.int(2, tier === 1 ? 6 : 12), up = tier === 1 || r.bool()
    const [p, q, c, e] = up ? [a, b, a * k, b * k] : [a * k, b * k, a, b]
    const top = c > 1 && (tier === 1 ? r.bool(0.7) : r.bool())
    return top ? num(this.id, tier, { a: p, b: q, c, d: e, gone: 'top' }, `${fr(p, q)} = ?/${e}. What number is missing?`, c)
      : num(this.id, tier, { a: p, b: q, c, d: e, gone: 'bottom' }, `${fr(p, q)} = ${c}/?. What number is missing?`, e)
  },
  steps(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), top = str(p, 'gone') === 'top'
    const [from, to, other, ans] = top ? [b, e, a, c] : [a, c, b, e]
    const where = top ? 'bottom' : 'top', there = top ? 'top' : 'bottom'
    if (to % from === 0) return [say(`The ${where} went from ${from} to ${to}: ${from} × ${to / from} = ${to}`), end(`Do the same to the ${there}: ${other} × ${to / from} = ${ans}`, p)]
    if (from % to === 0) return [say(`The ${where} went from ${from} to ${to}: ${from} ÷ ${from / to} = ${to}`), end(`Do the same to the ${there}: ${other} ÷ ${from / to} = ${ans}`, p)]
    const f = frac(a, b), [sa, sb] = [Number(f.p), Number(f.q)], k = top ? e / sb : c / sa
    return [say(`Simplify first: ${fr(a, b)} = ${sa}/${sb}`), end(`Then multiply the top and bottom by ${k}: ${sa}/${sb} = ${fr(c, e)}`, p)]
  },
  slips(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), top = str(p, 'gone') === 'top'
    const v = top ? a + e - b : b + c - a
    return v > 0 ? [slip(v, 'That adds or takes away the same amount from the top and bottom, which changes the value. Multiply or divide instead.')] : []
  },
}

// ---------- 2.03 Simplifying ----------

const S203: MathGenerator = {
  id: 'ma.s2.03', v: 1, softTime: [12, 18, 25],
  when: 'Writing a fraction with the smallest numbers that work.',
  idea: 'Divide the top and bottom by a number that goes into both, and keep going until only 1 does. Dividing by their greatest common factor gets there in one step.',
  gen(r, tier) {
    const [a, b] = until(() => {
      const [x, y] = proper(r, 2, [7, 12, 15][tier - 1]), g = r.int([2, 3, 6][tier - 1], [6, 12, 16][tier - 1])
      return y * g <= [36, 96, 180][tier - 1] ? [x * g, y * g] : null
    })
    return fraction(this.id, tier, { a, b }, `Write ${fr(a, b)} in lowest terms.`, frac(a, b))
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), g = gcd(a, b)
    return [say(`The greatest common factor of ${a} and ${b} is ${g}.`), end(`Divide both by ${g}: ${fr(a, b)} = ${fr(a / g, b / g)}`, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b'), g = gcd(a, b)
    return [slip(frac(a / g, b), `The top was divided by ${g} but the bottom wasn’t. Divide both.`), slip(frac(a, b / g), `The bottom was divided by ${g} but the top wasn’t. Divide both.`), slip(frac(b, a), 'That’s upside down.')]
  },
}

// ---------- 2.04 Comparing ----------

const S204: MathGenerator = {
  id: 'ma.s2.04', v: 1, softTime: [10, 16, 22],
  when: 'Telling which of two fractions is bigger.',
  idea: 'With the same bottom, more pieces is more. With the same top, a bigger bottom means smaller pieces, so less. Otherwise, rewrite both with the same bottom, or compare each to a half or to 1.',
  gen(r, tier) {
    const [a, b, c, e] = until(() => {
      const [a, b] = proper(r, 3, tier === 3 ? 13 : 10), [c, e] = proper(r, 3, tier === 3 ? 13 : 10)
      if (feq(frac(a, b), frac(c, e))) return null
      const gap = Math.abs(a * e - c * b)
      const fits = tier === 1 ? (a === c) !== (b === e) : a !== c && b !== e && (tier === 2 ? gap > 2 : gap <= 3)
      return fits ? [a, b, c, e] : null
    })
    return fraction(this.id, tier, { a, b, c, d: e }, `Which is bigger, ${fr(a, b)} or ${fr(c, e)}?`, a * e > c * b ? frac(a, b) : frac(c, e))
  },
  steps(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), win = a * e > c * b ? fr(a, b) : fr(c, e)
    if (b === e) return [end(`The pieces are the same size, and ${Math.max(a, c)} pieces is more than ${Math.min(a, c)}, so it’s ${win}.`, p)]
    if (a === c) return [end(`Both have ${a} ${a === 1 ? 'piece' : 'pieces'}. Cut into ${Math.min(b, e)}, each piece is bigger than cut into ${Math.max(b, e)}, so it’s ${win}.`, p)]
    const m = lcm(b, e), x = (a * m) / b, y = (c * m) / e
    return [say(`Give them the same bottom, ${m}: ${fr(a, b)}${m === b ? '' : ` = ${fr(x, m)}`} and ${fr(c, e)}${m === e ? '' : ` = ${fr(y, m)}`}.`), end(`${Math.max(x, y)} is more than ${Math.min(x, y)}, so it’s ${win}.`, p)]
  },
  slips(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), lose = a * e > c * b ? frac(c, e) : frac(a, b)
    return [slip(lose, a === c ? 'The tops match, so look at the size of the pieces: a bigger bottom makes smaller pieces.' : 'That’s the smaller one. Give both the same bottom to see it.')]
  },
}

// ---------- 2.05 Mixed numbers ----------

const S205: MathGenerator = {
  id: 'ma.s2.05', v: 1, softTime: [12, 16, 24],
  when: 'Switching between a whole number with a fraction and a single fraction.',
  idea: 'Each whole is as many pieces as the bottom number. 2 3/4 has 2 × 4 = 8 quarters in its wholes, plus 3 more: 11/4. Going back, divide the top by the bottom. The remainder is the new top.',
  gen(r, tier) {
    const [a, b] = proper(r, [2, 3, 6][tier - 1], [6, 9, 15][tier - 1]), w = r.int([1, 2, 5][tier - 1], [4, 8, 14][tier - 1])
    if (r.bool()) return fraction(this.id, tier, { way: 'out', w, a, b, k: 1 }, `Write ${mixedText(w, a, b)} as a fraction.`, frac(w * b + a, b))
    const k = tier === 1 ? 1 : r.int(1, 3)
    return mixed(this.id, tier, { way: 'in', w, a, b, k }, `Write ${fr((w * b + a) * k, b * k)} as a mixed number${k > 1 ? ' in lowest terms' : ''}.`, frac(w * b + a, b))
  },
  steps(p) {
    const [w, a, b, k] = ['w', 'a', 'b', 'k'].map((x) => n(p, x))
    if (str(p, 'way') === 'out') return [say(`The wholes: ${w} × ${b} = ${w * b}`), say(`Add the ${a}: ${w * b} + ${a} = ${w * b + a}`), end(`So it’s ${fr(w * b + a, b)}.`, p)]
    const top = (w * b + a) * k, bot = b * k
    return [
      say(`${bot} fits ${w === 1 ? 'once' : w === 2 ? 'twice' : `${w} times`} in ${top}, and ${top} − ${w * bot} = ${a * k} is left.`),
      ...(k > 1 ? [say(`That’s ${mixedText(w, a * k, bot)}. ${simplifyLine(a * k, bot)}`)] : []),
      end(`So it’s ${mixedText(w, a, b)}.`, p),
    ]
  },
  slips(p) {
    const [w, a, b] = ['w', 'a', 'b'].map((x) => n(p, x))
    if (str(p, 'way') === 'out') return [slip(frac(w + a, b), `That adds the ${w} to the top. Each whole is ${b} pieces, so it’s ${w} × ${b} to add.`), slip(frac(w * a, b), `That multiplies the ${w} by the top. Multiply it by the bottom, then add the top.`), slip(frac(w * b, b), 'That leaves out the fraction part.')]
    return [slip(fadd(frac(w), frac(b - a, b)), 'The whole part is right. The top is what’s left over, not what’s missing.')]
  },
}

// ---------- 2.06 and 2.07 Adding and subtracting ----------

const ACROSS = 'That adds straight across. The bottom says what size the pieces are, so it doesn’t get added.'

const S206: MathGenerator = {
  id: 'ma.s2.06', v: 1, softTime: [10, 14, 20],
  when: 'Adding and subtracting pieces of the same size.',
  idea: 'When the bottoms match, the pieces are the same size, so just count them: add or subtract the tops and keep the bottom. Then simplify.',
  gen(r, tier) {
    const [xs, minus, b] = until(() => {
      const b = r.int([3, 6, 8][tier - 1], [10, 16, 24][tier - 1])
      const minus = tier < 3 ? r.bool() : false, xs = Array.from({ length: tier === 3 ? 3 : 2 }, () => r.int(1, b - 1))
      const top = minus ? xs[0] - xs[1] : xs.reduce((x, y) => x + y, 0)
      return top > 0 && top % b !== 0 && (tier === 1 ? top < b : gcd(top, b) > 1) ? [xs, minus, b] : null
    }) as [number[], boolean, number]
    const v = frac(minus ? xs[0] - xs[1] : xs.reduce((x, y) => x + y, 0), b)
    return fraction(this.id, tier, { xs: xs.map(String), b, op: minus ? '−' : '+' }, `${xs.map((x) => fr(x, b)).join(minus ? ' − ' : ' + ')}, ${LOWEST}`, v)
  },
  steps(p) {
    const xs = list(p, 'xs').map(Number), b = n(p, 'b'), o = str(p, 'op'), top = o === '−' ? xs[0] - xs[1] : xs.reduce((x, y) => x + y, 0)
    return [say(`The bottoms match, so ${o === '−' ? 'subtract' : 'add'} the tops: ${xs.join(` ${o} `)} = ${top}`), ...endFraction(`Keep the bottom: ${fr(top, b)}`, top, b, p)]
  },
  slips(p) {
    const xs = list(p, 'xs').map(Number), b = n(p, 'b')
    return str(p, 'op') === '+' ? [slip(frac(xs.reduce((x, y) => x + y, 0), b * xs.length), ACROSS)] : [slip(frac(xs[0] + xs[1], b), 'That adds. This one subtracts.')]
  },
}

/** "5/6 = 20/24", or nothing to do when it already has that bottom. */
const rewrite = (a: number, b: number, m: number) => (b === m ? `${fr(a, b)} stays as it is` : `${fr(a, b)} = ${fr((a * m) / b, m)}`)

const S207: MathGenerator = {
  id: 'ma.s2.07', v: 1, softTime: [18, 25, 32],
  when: 'Adding and subtracting pieces of different sizes.',
  idea: 'Thirds and quarters can’t be counted together, so cut both into the same size first. Find a number both bottoms divide, rewrite each fraction with it, then add or subtract the tops.',
  gen(r, tier) {
    const [a, b, c, e, minus] = until(() => {
      const [a, b] = proper(r, 2, [6, 9, 15][tier - 1]), [c, e] = proper(r, 2, [12, 9, 20][tier - 1]), minus = r.bool()
      if (b === e) return null
      const share = gcd(b, e), fits = tier === 1 ? e % b === 0 || b % e === 0 : tier === 2 ? share === 1 && b * e <= 63 : share > 1 && e % b !== 0 && b % e !== 0 && lcm(b, e) <= 72
      const v = minus ? fsub(frac(a, b), frac(c, e)) : fadd(frac(a, b), frac(c, e))
      return fits && v.p > 0n && !isWhole(v) ? [a, b, c, e, minus] : null
    }) as [number, number, number, number, boolean]
    const v = minus ? fsub(frac(a, b), frac(c, e)) : fadd(frac(a, b), frac(c, e))
    return fraction(this.id, tier, { a, b, c, d: e, op: minus ? '−' : '+' }, `${fr(a, b)} ${minus ? '−' : '+'} ${fr(c, e)}, ${LOWEST}`, v)
  },
  steps(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), o = str(p, 'op'), m = lcm(b, e), x = (a * m) / b, y = (c * m) / e, top = o === '−' ? x - y : x + y
    return [
      say(`The smallest number that ${b} and ${e} both divide is ${m}.`),
      say(`Rewrite with it: ${rewrite(a, b, m)}, and ${rewrite(c, e, m)}.`),
      ...endFraction(`${fr(x, m)} ${o} ${fr(y, m)} = ${fr(top, m)}`, top, m, p),
    ]
  },
  slips(p) {
    const [a, b, c, e] = ['a', 'b', 'c', 'd'].map((k) => n(p, k)), o = str(p, 'op'), m = lcm(b, e)
    const out: Slip[] = []
    if (o === '+') out.push(slip(frac(a + c, b + e), ACROSS))
    else if (b !== e) out.push(slip(frac(a - c, b - e), 'That subtracts straight across. The pieces have to be the same size first.'))
    const raw = o === '+' ? a + c : a - c
    if (raw > 0) out.push(slip(frac(raw, m), 'The bottom changed but the tops didn’t. Multiply the top by the same number as the bottom.'))
    return out
  },
}

// ---------- 2.08 Mixed numbers ----------

const S208: MathGenerator = {
  id: 'ma.s2.08', v: 1, softTime: [22, 35, 45],
  when: 'Adding and subtracting amounts like 3 1/2 cups.',
  idea: 'Work with the whole numbers and the fractions separately. If the fractions add to more than 1, carry a whole over. If the first fraction is too small to subtract from, borrow 1 from its whole number and turn it into pieces.',
  gen(r, tier) {
    const [w, a, b, x, c, e, minus] = until(() => {
      const same = tier === 1, [a, b] = proper(r, 2, tier === 3 ? 12 : 9), [c, e0] = proper(r, 2, tier === 3 ? 12 : 9), e = same ? b : e0
      if (same ? c >= b : b === e || lcm(b, e) > 40) return null
      const w = r.int(3, 9), x = r.int(1, tier === 1 ? 6 : 8), minus = tier === 3 ? true : r.bool(), f = frac(a, b), g = frac(c, e)
      if (minus ? w - x < 2 : false) return null
      const need = tier === 1 ? (minus ? fcmp(f, g) > 0 : fcmp(fadd(f, g), frac(1)) < 0) : tier === 2 ? (minus ? fcmp(f, g) > 0 : fcmp(fadd(f, g), frac(1)) > 0) : fcmp(f, g) < 0
      return need ? [w, a, b, x, c, e, minus] : null
    }) as [number, number, number, number, number, number, boolean]
    const one = fadd(frac(w), frac(a, b)), two = fadd(frac(x), frac(c, e)), o = minus ? '−' : '+'
    return mixed(this.id, tier, { w, a, b, x, c, d: e, op: o }, `${mixedText(w, a, b)} ${o} ${mixedText(x, c, e)}, as a mixed number in lowest terms`, minus ? fsub(one, two) : fadd(one, two))
  },
  steps(p) {
    const [w, a, b, x, c, e] = ['w', 'a', 'b', 'x', 'c', 'd'].map((k) => n(p, k)), minus = str(p, 'op') === '−', m = lcm(b, e)
    const s = (a * m) / b, t = (c * m) / e, out: Step[] = []
    if (b !== e) out.push(say(`Same bottom first: ${rewrite(a, b, m)}, and ${rewrite(c, e, m)}.`))
    let wholes = minus ? w - x : w + x, top = minus ? s - t : s + t
    if (minus && s < t) {
      out.push(say(`${fr(s, m)} is less than ${fr(t, m)}, so borrow 1 from the ${w}: it becomes ${mixedText(w - 1, s + m, m)}.`))
      wholes--
      top += m
      out.push(say(`Fractions: ${fr(s + m, m)} − ${fr(t, m)} = ${fr(top, m)}`), say(`Wholes: ${w - 1} − ${x} = ${wholes}`))
    } else {
      out.push(say(`Wholes: ${w} ${minus ? '−' : '+'} ${x} = ${wholes}`), say(`Fractions: ${fr(s, m)} ${minus ? '−' : '+'} ${fr(t, m)} = ${fr(top, m)}`))
      if (top > m) { out.push(say(`${fr(top, m)} is ${mixedText(1, top - m, m)}, so carry the 1: ${wholes} + 1 = ${wholes + 1}`)); top -= m; wholes++ }
    }
    const v = p.answer.kind === 'mixed' ? p.answer.value : frac(0), line = simplifyLine(top, m)
    if (line) out.push(say(line))
    return [...out, end(`Together: ${showMixed(v)}`, p)]
  },
  slips(p) {
    const [w, a, b, x, c, e] = ['w', 'a', 'b', 'x', 'c', 'd'].map((k) => n(p, k)), f = frac(a, b), g = frac(c, e)
    if (str(p, 'op') === '−') {
      return fcmp(f, g) < 0 ? [
        slip(fadd(frac(w - x), fsub(g, f)), 'That takes the smaller fraction from the bigger one. The first fraction is the smaller here, so borrow 1 from its whole number.'),
        slip(fadd(frac(w - x), fsub(fadd(frac(1), f), g)), 'The fraction part is right. The whole number still needs to give up the 1 it lent.'),
      ] : []
    }
    const total = fadd(f, g), out = [slip(fadd(frac(w + x), frac(a + c, b + e)), ACROSS)]
    if (fcmp(total, frac(1)) > 0) out.push(slip(fadd(frac(w + x), fsub(total, frac(1))), 'The fractions made more than 1. Carry that extra whole over.'))
    return out
  },
}

// ---------- 2.09 and 2.11 Multiplying and dividing ----------

/** A factor as printed ("2 1/3", "3/5" or "4") and as a top and bottom. */
interface Part { text: string; p: number; q: number; whole?: number }
const part = (a: number, b: number): Part => ({ text: fr(a, b), p: a, q: b })
const mixedPart = (w: number, a: number, b: number): Part => ({ text: mixedText(w, a, b), p: w * b + a, q: b, whole: w })
const wholePart = (w: number): Part => ({ text: String(w), p: w, q: 1, whole: w })
const packPart = (x: Part) => [x.text, String(x.p), String(x.q)]
const unpackPart = ([text, a, b]: string[]): Part => ({ text, p: Number(a), q: Number(b) })
/** "2 1/3 = 7/3" for a mixed number, "4 = 4/1" for a whole one; nothing for a plain fraction. */
const asOne = (x: Part): string | null => (x.text === fr(x.p, x.q) ? null : `${x.text} = ${x.p}/${x.q}`)

const S209: MathGenerator = {
  id: 'ma.s2.09', v: 1, softTime: [12, 18, 28],
  when: 'Taking a fraction of a fraction.',
  idea: 'Multiply the tops, multiply the bottoms, then simplify. A mixed number has to become a single fraction first. Multiplying by a fraction less than 1 makes the answer smaller, because you’re taking part of it.',
  gen(r, tier) {
    const [x, y] = until(() => {
      const [a, b] = proper(r, 2, [6, 10, 9][tier - 1]), [c, e] = proper(r, 2, [6, 12, 9][tier - 1])
      const x = tier < 3 ? part(a, b) : r.bool(0.7) ? mixedPart(r.int(1, 4), a, b) : wholePart(r.int(2, 12)), y = part(c, e), v = fmul(frac(x.p, x.q), frac(c, e))
      const share = gcd(x.p * y.p, x.q * y.q) > 1
      return !isWhole(v) && (tier === 1 || share) && v.q <= 90n ? [x, y] : null
    })
    return fraction(this.id, tier, { x: packPart(x), y: packPart(y) }, `${x.text} × ${y.text}, ${LOWEST}`, fmul(frac(x.p, x.q), frac(y.p, y.q)))
  },
  steps(p) {
    const x = unpackPart(list(p, 'x')), y = unpackPart(list(p, 'y')), first = asOne(x)
    return [...(first ? [say(`Write it as one fraction: ${first}`)] : []), ...endFraction(`Tops, then bottoms: ${x.p}/${x.q} × ${y.p}/${y.q} = ${fr(x.p * y.p, x.q * y.q)}`, x.p * y.p, x.q * y.q, p)]
  },
  slips(p) {
    const x = unpackPart(list(p, 'x')), y = unpackPart(list(p, 'y'))
    const out = [slip(frac(x.p * y.q, x.q * y.p), 'That flips the second fraction. Flipping is for dividing.')]
    if (x.q === 1) out.push(slip(frac(x.p * y.p, x.p * y.q), `That multiplies the bottom by ${x.p} too. ${x.p} is ${x.p}/1, so only the top grows.`))
    else if (x.p > x.q) { const w = Math.floor(x.p / x.q); out.push(slip(fadd(frac(w), fmul(frac(x.p - w * x.q, x.q), frac(y.p, y.q))), `That leaves the ${w} out of the multiplying. Turn the mixed number into one fraction first.`)) }
    return out
  },
}

const S211: MathGenerator = {
  id: 'ma.s2.11', v: 1, softTime: [15, 20, 30],
  when: 'Finding how many of one amount fit in another.',
  idea: 'Dividing by a fraction is multiplying by it flipped over. 3 ÷ 1/4 asks how many quarters are in 3, and that’s 3 × 4 = 12. Flip only the second fraction, the one you’re dividing by.',
  gen(r, tier) {
    const [x, y] = until(() => {
      const [a, b] = proper(r, 2, [7, 10, 8][tier - 1]), [c, e] = proper(r, 2, [7, 10, 8][tier - 1])
      const kind = tier < 3 ? 0 : r.int(0, 2)
      const x = kind === 1 ? mixedPart(r.int(1, 4), a, b) : part(a, b), y = kind === 2 ? wholePart(r.int(2, 9)) : part(c, e)
      const v = fdiv(frac(x.p, x.q), frac(y.p, y.q)), share = gcd(x.p * y.q, x.q * y.p) > 1
      return !isWhole(v) && (tier === 1 || share || kind > 0) && v.q <= 90n && !feq(frac(x.p, x.q), frac(y.p, y.q)) ? [x, y] : null
    })
    return fraction(this.id, tier, { x: packPart(x), y: packPart(y) }, `${x.text} ÷ ${y.text}, ${LOWEST}`, fdiv(frac(x.p, x.q), frac(y.p, y.q)))
  },
  steps(p) {
    const x = unpackPart(list(p, 'x')), y = unpackPart(list(p, 'y')), first = asOne(x) ?? asOne(y)
    return [
      ...(first ? [say(`Write it as one fraction: ${first}`)] : []),
      say(`Flip the second one and multiply: ${x.p}/${x.q} ÷ ${y.p}/${y.q} = ${x.p}/${x.q} × ${y.q}/${y.p}`),
      ...endFraction(`${x.p}/${x.q} × ${y.q}/${y.p} = ${fr(x.p * y.q, x.q * y.p)}`, x.p * y.q, x.q * y.p, p),
    ]
  },
  slips(p) {
    const x = unpackPart(list(p, 'x')), y = unpackPart(list(p, 'y'))
    return [slip(frac(x.p * y.p, x.q * y.q), 'That multiplies without flipping. Turn the second fraction over first.'), slip(frac(x.q * y.p, x.p * y.q), 'That flips the first fraction. The one to flip is the one you’re dividing by.')]
  },
}

// ---------- 2.13 Decimal places ----------

const DPLACE = ['one', 'tenth', 'hundredth', 'thousandth'] as const
/** Rounded half up to a number of places, on whole numbers of the smallest place. */
const roundDec = (x: number, places: number, to: number): Dec => { const u = 10 ** (places - to); return scaled(Math.floor((x + u / 2) / u), to) }

const S213: MathGenerator = {
  id: 'ma.s2.13', v: 1, softTime: [10, 14, 20],
  when: 'Reading, comparing and rounding numbers with a decimal point.',
  idea: 'After the point come tenths, hundredths, then thousandths, each 10 times smaller. Compare from the left, place by place: 0.7 beats 0.65, because 7 tenths is more than 6. A zero on the end changes nothing: 0.7 = 0.70.',
  gen(r, tier) {
    const kind = tier === 1 ? 'big' : tier === 2 ? r.pick(['round', 'big'] as const) : r.pick(['round', 'worth'] as const)
    if (kind === 'big') {
      // The shorter one is usually bigger, so counting digits doesn't work.
      const [a, b] = until(() => {
        const w = tier === 1 ? 0 : r.int(0, 9), long = scaled(w * 10 ** (tier + 1) + r.int(11, 10 ** (tier + 1) - 1), tier + 1), short = scaled(w * 10 ** tier + r.int(1, 10 ** tier - 1), tier)
        return long.s === tier + 1 && short.s === tier && (cmp(short, long) > 0 || r.bool(0.2)) && !eq(short, long) ? [short, long] : null
      })
      const [x, y] = r.bool() ? [a, b] : [b, a]
      return num(this.id, tier, { ask: 'big', x: P(x), y: P(y) }, `Which is bigger, ${S(x)} or ${S(y)}?`, cmp(x, y) > 0 ? x : y)
    }
    if (kind === 'worth') {
      const [x, at, digit] = until(() => {
        const x = r.int(10_000, 99_999), ds = String(x).split(''), i = r.int(2, 4), k = ds[i]
        return k !== '0' && ds[4] !== '0' && ds.filter((y) => y === k).length === 1 ? [x, i - 1, Number(k)] : null
      })
      return num(this.id, tier, { ask: 'worth', x: P(scaled(x, 3)), at, digit }, `How much is the ${digit} worth in ${S(scaled(x, 3))}, as a decimal?`, scaled(digit, at))
    }
    const places = tier === 2 ? 3 : r.int(3, 4), to = r.int(1, tier === 2 ? 2 : places - 1)
    const x = until(() => {
      const x = r.int(10 ** places, 60 * 10 ** (places - 1)), u = 10 ** (places - to)
      if (x % 10 === 0 || x % u === 0) return null
      return tier === 2 || (Math.floor(x / u) % 10 === 9 && Math.floor(x / (u / 10)) % 10 >= 5) ? x : null
    })
    return num(this.id, tier, { ask: 'round', x: P(scaled(x, places)), raw: x, places, to }, `Round ${S(scaled(x, places))} to the nearest ${DPLACE[to]}, as a decimal.`, roundDec(x, places, to))
  },
  steps(p) {
    const ask = str(p, 'ask')
    if (ask === 'big') {
      const x = d(p, 'x'), y = d(p, 'y'), k = Math.max(x.s, y.s), win = cmp(x, y) > 0 ? x : y, lose = win === x ? y : x
      return [say(`Give them the same number of places: ${S(x, k)} and ${S(y, k)}.`), end(`${S(win, k)} is more than ${S(lose, k)}, so it’s ${S(win)}.`, p)]
    }
    if (ask === 'worth') { const at = n(p, 'at'), k = n(p, 'digit'); return [say(`The ${k} is in the ${DPLACE[at]}s place.`), end(`${k} ${k === 1 ? DPLACE[at] : `${DPLACE[at]}s`} is ${S(scaled(k, at))}.`, p)] }
    const raw = n(p, 'raw'), places = n(p, 'places'), to = n(p, 'to'), next = Math.floor(raw / 10 ** (places - to - 1)) % 10
    return [say(`Look just after the ${DPLACE[to]}s place: the digit is ${next}, so round ${next >= 5 ? 'up' : 'down'}.`), end(`That gives ${S(roundDec(raw, places, to), to)}.`, p)]
  },
  slips(p) {
    const ask = str(p, 'ask')
    if (ask === 'big') { const x = d(p, 'x'), y = d(p, 'y'); return [slip(cmp(x, y) > 0 ? y : x, 'More digits doesn’t mean bigger. Compare the tenths first.')] }
    if (ask === 'worth') return [slip(n(p, 'digit'), 'That’s the digit itself. Its place makes it worth less.')]
    const raw = n(p, 'raw'), places = n(p, 'places'), to = n(p, 'to'), u = 10 ** (places - to), low = Math.floor(raw / u), up = eq(scaled(low, to), roundDec(raw, places, to))
    return [slip(scaled(up ? low + 1 : low, to), up ? 'That rounds up, but the next digit is 4 or less.' : 'That cuts the rest off. The next digit is 5 or more, so round up.')]
  },
}

// ---------- 2.14 to 2.16 Decimal arithmetic ----------

/** The digits of a decimal, with no point. */
const raw = (v: Dec): number => Number(v.n)
const placesWord = (k: number) => `${k} decimal ${k === 1 ? 'place' : 'places'}`

const S214: MathGenerator = {
  id: 'ma.s2.14', v: 1, softTime: [14, 20, 25],
  when: 'Adding and subtracting amounts like money and measurements.',
  idea: 'Line up the decimal points, so tenths sit under tenths. If one number has fewer places, write zeros on the end to fill them. Then add or subtract as usual, and the point comes straight down.',
  gen(r, tier) {
    const [x, y, minus] = until(() => {
      const minus = r.bool(), px = tier === 1 ? 1 : tier === 2 ? r.int(1, 2) : r.int(0, 1), py = tier === 1 ? 1 : tier === 2 ? 3 - px : r.int(2, 3)
      const x = scaled(r.int(11, tier === 1 ? 99 : 999), px), y = scaled(r.int(11, [99, 999, 4999][tier - 1]), py)
      if (x.s !== px || y.s !== py) return null
      const [a, b] = !minus && r.bool() ? [y, x] : [x, y]
      return minus && cmp(a, b) <= 0 ? null : [a, b, minus]
    }) as [Dec, Dec, boolean]
    return num(this.id, tier, { x: P(x), y: P(y), op: minus ? '−' : '+' }, `${S(x)} ${minus ? '−' : '+'} ${S(y)}`, minus ? dsub(x, y) : dadd(x, y))
  },
  steps(p) {
    const x = d(p, 'x'), y = d(p, 'y'), o = str(p, 'op'), k = Math.max(x.s, y.s), v = o === '−' ? dsub(x, y) : dadd(x, y)
    return [...(x.s !== y.s ? [say(`Fill in zeros so both have ${placesWord(k)}: ${S(x, k)} and ${S(y, k)}.`)] : [say('Line up the points.')]), end(`${S(x, k)} ${o} ${S(y, k)} = ${S(v)}`, p)]
  },
  slips(p) {
    const x = d(p, 'x'), y = d(p, 'y'), k = Math.max(x.s, y.s)
    if (x.s === y.s) return []
    // The last digits lined up instead of the points.
    const off = str(p, 'op') === '−' ? raw(x) - raw(y) : raw(x) + raw(y)
    return off > 0 ? [slip(scaled(off, k), 'That lines up the last digits. Line up the decimal points instead.'), slip(scaled(off, Math.min(x.s, y.s)), 'That lines up the last digits. Line up the decimal points instead.')] : []
  },
}

/** The right digits with the point in the wrong place. */
const pointSlips = (v: Dec, note: string): Slip[] => [1, -1, 2, -2].map((k) => slip(shift(v, k), note))

const S215: MathGenerator = {
  id: 'ma.s2.15', v: 1, softTime: [12, 18, 40],
  when: 'Multiplying when one or both numbers have a decimal point.',
  idea: 'Multiply as if there were no points. Then count the decimal places in both numbers together, and put that many in the answer. A quick estimate tells you if the point landed in the right spot.',
  gen(r, tier) {
    const [x, y] = until(() => {
      const x = tier === 1 ? scaled(r.int(2, 99), 1) : tier === 2 ? scaled(r.int(2, 12), r.int(1, 2)) : scaled(r.int(12, 98), 1)
      const y = tier === 1 ? D(r.int(3, 9)) : tier === 2 ? scaled(r.int(2, 9), 1) : scaled(r.int(11, 49), r.int(1, 2))
      return x.s > 0 && (tier === 1 || y.s > 0) ? [x, y] : null
    })
    return num(this.id, tier, { x: P(x), y: P(y) }, `${S(x)} × ${S(y)}`, dmul(x, y))
  },
  steps(p) {
    const x = d(p, 'x'), y = d(p, 'y'), k = x.s + y.s, whole = raw(x) * raw(y)
    return [
      say(`Without the points: ${raw(x)} × ${raw(y)} = ${S(whole)}`),
      say(y.s ? `Decimal places in both: ${x.s} + ${y.s} = ${k}` : `There ${k === 1 ? 'is' : 'are'} ${placesWord(k)} in the question.`),
      end(`So ${S(whole)} becomes ${S(scaled(whole, k), k)}${scaled(whole, k).s < k ? `, which is ${S(scaled(whole, k))}` : ''}.`, p),
    ]
  },
  slips(p) {
    const x = d(p, 'x'), y = d(p, 'y')
    return pointSlips(dmul(x, y), `The digits are right, but the point isn’t. The question has ${placesWord(x.s + y.s)}, so the answer does too.`)
  },
}

const S216: MathGenerator = {
  id: 'ma.s2.16', v: 1, softTime: [15, 18, 40],
  when: 'Dividing when there’s a decimal point involved.',
  idea: 'Make the number you’re dividing by whole: multiply both numbers by 10, or 100, until it is. That doesn’t change the answer, since both grew the same. Then divide, and put the point straight above where it is.',
  gen(r, tier) {
    const [x, y] = until(() => {
      const y = tier === 1 ? D(r.int(3, 9)) : tier === 2 ? scaled(r.int(2, 9), r.int(1, 2)) : scaled(r.int(12, 48), r.int(1, 2))
      const q = tier === 1 ? scaled(r.int(11, 98), r.int(1, 2)) : tier === 2 ? D(r.int(3, 40)) : scaled(r.int(12, 95), r.int(0, 1)), x = dmul(q, y)
      return (tier === 1 ? q.s > 0 && x.s > 0 : y.s > 0) && x.s <= 3 && (tier < 3 || x.s > 0) ? [x, y] : null
    })
    return num(this.id, tier, { x: P(x), y: P(y) }, `${S(x)} ÷ ${S(y)}`, ddiv(x, y))
  },
  steps(p) {
    const x = d(p, 'x'), y = d(p, 'y'), v = ddiv(x, y), k = y.s
    if (k === 0) return [say(`Divide as if there were no point: ${raw(x)} ÷ ${raw(y)}${raw(x) % raw(y) === 0 ? ` = ${raw(x) / raw(y)}` : ''}.`), end(`The point stays above where it was: ${S(x)} ÷ ${S(y)} = ${S(v)}`, p)]
    return [say(`Multiply both by ${10 ** k}: ${S(x)} ÷ ${S(y)} = ${S(shift(x, k))} ÷ ${S(shift(y, k))}`), end(`${S(shift(x, k))} ÷ ${S(shift(y, k))} = ${S(v)}`, p)]
  },
  slips: (p) => pointSlips(ddiv(d(p, 'x'), d(p, 'y')), 'The digits are right, but the point isn’t. Move the point the same way in both numbers before you divide.'),
}

// ---------- 2.17 Fractions to decimals ----------

const CUT = 4
const S217: MathGenerator = {
  id: 'ma.s2.17', v: 1, softTime: [12, 25, 35],
  when: 'Writing a fraction as a decimal, whether it ends or goes on forever.',
  idea: 'A fraction is a division: 3/8 means 3 ÷ 8. Keep dividing, writing zeros after the point. If the remainder reaches 0, the decimal ends. If a remainder comes back, the digits repeat from there, forever.',
  gen(r, tier) {
    if (tier === 3) {
      const [a, b] = until(() => { const [a, b] = proper(r, 3, 15); return [3, 6, 9, 11, 12, 15].includes(b) ? [a, b] : null })
      return cutNum(this.id, tier, { a, b, w: 0 }, `${fr(a, b)} as a decimal, cut off after ${CUT} places`, cutOff(frac(a, b), CUT), CUT)
    }
    const [a, b] = until(() => { const [a, b] = proper(r, 2, tier === 1 ? 25 : 50); return (tier === 1 ? [2, 4, 5, 10, 20, 25] : [8, 16, 40, 50, 20, 25]).includes(b) ? [a, b] : null })
    const w = tier === 2 && r.bool() ? r.int(1, 9) : 0
    return num(this.id, tier, { a, b, w }, `${w ? mixedText(w, a, b) : fr(a, b)} as a decimal`, toDec(fadd(frac(w), frac(a, b))))
  },
  steps(p) {
    const a = n(p, 'a'), b = n(p, 'b'), w = n(p, 'w')
    if (p.answer.kind === 'num' && p.answer.cut) {
      const out: Step[] = [say(`${fr(a, b)} means ${a} ÷ ${b}.`)], seen: number[] = []
      let left = a, shown = ''
      while (!seen.includes(left) && shown.length < CUT) { seen.push(left); const q = Math.floor((left * 10) / b); shown += q; out.push(say(`${left * 10} ÷ ${b} gives ${q}, with ${left * 10 - q * b} left.`)); left = left * 10 - q * b }
      const all = S(p.answer.value, CUT)
      return [...out, end(`A remainder of ${left} came up before, so it repeats from there. Cut off, that’s ${all}.`, p)]
    }
    const v = toDec(frac(a, b)), k = [10, 100, 1000].find((x) => x % b === 0)
    const whole = w ? [say(`The ${w} stays in front of the point.`)] : []
    if (k) return [...whole, ...(k === b ? [] : [say(`Make the bottom ${S(k)}: ${fr(a, b)} = ${fr((a * k) / b, k)}`)]), end(w ? `${fr((a * k) / b, k)} = ${S(v)}, so it’s ${S(dadd(D(w), v))}` : `${fr((a * k) / b, k)} = ${S(v)}`, p)]
    return [...whole, say(`${fr(a, b)} means ${a} ÷ ${b}.`), end(w ? `${a} ÷ ${b} = ${S(v)}, so it’s ${S(dadd(D(w), v))}` : `${a} ÷ ${b} = ${S(v)}`, p)]
  },
  slips(p) {
    const a = n(p, 'a'), b = n(p, 'b'), w = n(p, 'w'), out: Slip[] = []
    if (p.answer.kind === 'num' && p.answer.cut) {
      const up = Number((a * 10 ** (CUT + 1)) / b) % 10 >= 5
      if (up) out.push(slip(dadd(p.answer.value, scaled(1, CUT)), 'That’s rounded. Cutting off leaves the last digit alone.'))
    }
    const joined = scaled(Number(`${a}${b}`), `${a}${b}`.length)
    out.push(slip(dadd(D(w), joined), `${fr(a, b)} means ${a} ÷ ${b}, not the digits ${a} and ${b} after a point.`), slip(dadd(D(w), scaled(b, String(b).length)), `That puts the bottom after the point. ${fr(a, b)} means ${a} ÷ ${b}.`))
    return out
  },
}

// ---------- 2.18 Percents ----------

const TWO = 'Percent means out of 100, so the point moves two places.'
const S218: MathGenerator = {
  id: 'ma.s2.18', v: 1, softTime: [8, 15, 22],
  when: 'Switching between three ways of writing the same amount.',
  idea: 'Percent means out of 100. 45% is 45/100, which is 0.45. To go from a percent to a decimal, move the point two places left, and two places right to go back. For a fraction, write it over 100 and simplify.',
  gen(r, tier) {
    const way = tier === 1 ? r.pick(['pd', 'dp'] as const) : tier === 2 ? r.pick(['pf', 'fp'] as const) : r.pick(['pd', 'dp', 'pf'] as const)
    if (way === 'pd') {
      const x = until(() => { const x = tier === 1 ? D(r.int(1, 99)) : r.bool() ? scaled(r.int(1, 99), 1) : D(r.int(101, 350)); return P(x).endsWith('0') && tier === 3 ? null : x })
      return num(this.id, tier, { way, x: P(x) }, `Write ${S(x)}% as a decimal.`, shift(x, -2))
    }
    if (way === 'dp') {
      const x = until(() => { const x = tier === 1 ? scaled(r.int(2, 99), 2) : r.bool() ? scaled(r.int(1, 99), 3) : scaled(r.int(11, 99), 1); return x.s > 0 ? x : null })
      return num(this.id, tier, { way, x: P(x) }, `${S(x)} is what percent?`, shift(x, 2))
    }
    if (way === 'pf') {
      const x = until(() => { const x = tier === 2 ? D(r.int(2, 98)) : scaled(r.int(1, 39) * 25, 1), g = frac(x.n, 100n * 10n ** BigInt(x.s)); return (tier === 2 ? g.q < 100n : x.s === 1 && g.q <= 40n) ? x : null })
      return fraction(this.id, tier, { way, x: P(x) }, `Write ${S(x)}% as a fraction in lowest terms.`, frac(x.n, 100n * 10n ** BigInt(x.s)))
    }
    const [a, b] = until(() => { const [a, b] = proper(r, 2, 50); return 100 % b === 0 && b > 2 ? [a, b] : null })
    return num(this.id, tier, { way, a, b }, `${fr(a, b)} is what percent?`, (a * 100) / b)
  },
  steps(p) {
    const way = str(p, 'way')
    if (way === 'fp') { const a = n(p, 'a'), b = n(p, 'b'); return [say(b === 100 ? 'It’s already out of 100.' : `Make the bottom 100: ${fr(a, b)} = ${(a * 100) / b}/100`), end(`${(a * 100) / b} out of 100 is ${(a * 100) / b}%.`, p)] }
    const x = d(p, 'x')
    if (way === 'pd') return [end(`Divide by 100: ${S(x)} ÷ 100 = ${S(shift(x, -2))}`, p)]
    if (way === 'dp') return [end(`Multiply by 100: ${S(x)} × 100 = ${S(shift(x, 2))}, so it’s ${S(shift(x, 2))}%.`, p)]
    if (x.s === 0) return endFraction(`${S(x)}% is ${fr(raw(x), 100)}.`, raw(x), 100, p)
    return [say(`${S(x)}% is ${S(x)} out of 100. Multiply both by 10 to clear the point: ${fr(raw(x), 1000)}.`), end(simplifyLine(raw(x), 1000)!, p)]
  },
  slips(p) {
    const way = str(p, 'way')
    if (way === 'fp') { const a = n(p, 'a'), b = n(p, 'b'); return [slip(a, `That’s the top. ${fr(a, b)} is out of ${b}, and percent is out of 100.`), slip(scaled((a * 100) / b, 2), 'That’s the decimal. Multiply by 100 for the percent.')] }
    const x = d(p, 'x')
    if (way === 'pf') return [slip(frac(x.n, 10n * 10n ** BigInt(x.s)), 'That’s over 10. Percent means out of 100.')]
    return [1, -1, 2, -2, 3, -3].map((k) => slip(shift(way === 'pd' ? shift(x, -2) : shift(x, 2), k), TWO))
  },
}

// ---------- 2.19 Part, whole, percent ----------

const S219: MathGenerator = {
  id: 'ma.s2.19', v: 1, softTime: [15, 25, 30],
  when: 'Working with percents when any one of the three numbers is missing.',
  idea: 'The percent, as a decimal, times the whole gives the part: 0.3 × 60 = 18. If the whole is missing, divide the part by the decimal. If the percent is missing, divide the part by the whole, then turn it into a percent.',
  gen(r, tier) {
    const [q, whole] = until(() => {
      const q = tier === 1 ? r.int(1, 19) * 5 : r.int(2, 95), whole = tier === 1 ? r.int(2, 30) * 10 : r.int(8, 400)
      return (q * whole) % 100 === 0 && q !== 100 && (tier === 1 || (whole % 10 !== 0 || q % 10 !== 0)) ? [q, whole] : null
    })
    const part = (q * whole) / 100, ask = tier === 1 ? 'part' : tier === 2 ? 'percent' : r.pick(['whole', 'whole', 'percent'] as const)
    if (ask === 'part') return num(this.id, tier, { ask, q, whole }, `What is ${q}% of ${S(whole)}?`, part)
    if (ask === 'percent') return num(this.id, tier, { ask, q, whole }, `What percent of ${S(whole)} is ${S(part)}?`, q)
    return num(this.id, tier, { ask, q, whole }, `${S(part)} is ${q}% of what number?`, whole)
  },
  steps(p) {
    const q = n(p, 'q'), whole = n(p, 'whole'), part = (q * whole) / 100, dq = scaled(q, 2), ask = str(p, 'ask')
    if (ask === 'part') return [say(`${q}% is ${S(dq)}.`), end(`${S(dq)} × ${S(whole)} = ${S(part)}`, p)]
    if (ask === 'percent') return [say(`Part over whole: ${fr(part, whole)}${reduced(part, whole)}.`), end(`As a decimal it’s ${S(dq)}, which is ${q}%.`, p)]
    return [say(`${q}% is ${S(dq)}, so ${S(dq)} times the number is ${S(part)}.`), end(`Divide: ${S(part)} ÷ ${S(dq)} = ${S(whole)}`, p)]
  },
  slips(p) {
    const q = n(p, 'q'), whole = n(p, 'whole'), part = (q * whole) / 100, ask = str(p, 'ask')
    if (ask === 'part') return [slip(whole - part, `That’s what’s left after taking ${q}% off.`), ...[10, 100].map((k) => slip(part * k, 'The digits are right, but the point isn’t. A percent under 100 gives less than the whole.')), slip(scaled(part, 1), 'The digits are right, but the point isn’t.')]
    if (ask === 'percent') return [slip(scaled(q, 2), 'That’s the decimal. Multiply by 100 for the percent.'), slip(100 - q, 'That’s the percent left over.')]
    return [slip(scaled(part * q, 2), `That finds ${q}% of ${S(part)}. Here ${S(part)} is the part, and the whole is missing.`)]
  },
}

// ---------- 2.22 Repeating decimals ----------

const S222: MathGenerator = {
  id: 'ma.s2.22', v: 1, softTime: [15, 20, 45],
  when: 'Finding the exact fraction behind a decimal that never ends.',
  idea: 'Call the decimal x. Multiply by 10 for one repeating digit, or 100 for two, so the repeating parts line up. Subtract and they cancel, leaving a whole number of x: 9 of them, or 99.',
  gen(r, tier) {
    if (tier === 1) {
      const k = r.int(1, 8), w = r.bool(0.4) ? r.int(1, 4) : 0
      return fraction(this.id, tier, { lead: '', rep: String(k), w }, `${w}.${String(k).repeat(3)}… ${LOWEST}`, frac(w * 9 + k, 9))
    }
    if (tier === 2) {
      const k = until(() => { const k = r.int(1, 98); return k % 11 ? k : null }), t = String(k).padStart(2, '0')
      return fraction(this.id, tier, { lead: '', rep: t, w: 0 }, `0.${t.repeat(3)}… ${LOWEST}`, frac(k, 99))
    }
    const [a, k] = until(() => { const a = r.int(0, 9), k = r.int(1, 8); return a !== k && frac(a * 9 + k, 90).q <= 90n ? [a, k] : null })
    return fraction(this.id, tier, { lead: String(a), rep: String(k), w: 0 }, `0.${a}${String(k).repeat(3)}… ${LOWEST}`, frac(a * 9 + k, 90))
  },
  steps(p) {
    const lead = str(p, 'lead'), rep = str(p, 'rep'), w = n(p, 'w'), up = 10 ** rep.length, x = `${w}.${lead}${rep.repeat(3)}…`
    if (!lead) {
      const nines = up - 1, top = w * up + Number(rep) - w
      return [say(`Let x = ${x}, so ${up}x = ${w * up + Number(rep)}.${rep.repeat(2)}…`), say(`Subtract x and the repeating part goes: ${nines}x = ${top}.`), ...endFraction(`So x is ${fr(top, nines)}.`, top, nines, p)]
    }
    const both = Number(lead + rep), top = both - Number(lead)
    return [
      say(`Let x = ${x}, so 10x = ${lead}.${rep.repeat(3)}… and 100x = ${both}.${rep.repeat(3)}…`),
      say(`Subtract and the repeating part goes: 90x = ${both} − ${lead}, which is ${top}.`),
      ...endFraction(`So x is ${fr(top, 90)}.`, top, 90, p),
    ]
  },
  slips(p) {
    const lead = str(p, 'lead'), rep = str(p, 'rep'), w = n(p, 'w'), up = 10 ** (lead.length + rep.length)
    const ended = fadd(frac(w), frac(Number(lead + rep), up))
    const out = [slip(ended, `That’s ${w}.${lead}${rep}, which stops. A repeating part goes over 9s, not 10s.`)]
    if (lead) out.push(slip(frac(Number(lead + rep), 99), `Only the ${rep} repeats, not the ${lead}.`))
    return out
  },
}

// ---------- the story skills: their frames are in stories/ ----------

const S212 = storySkill({
  id: 'ma.s2.12', v: 1, softTime: [30, 45, 60],
  when: 'Using fractions in real situations.',
  idea: 'Picture what happens before picking an operation. Putting amounts together adds, and what’s left subtracts. A part “of” something multiplies. How many pieces fit, or equal shares, divides. Watch what each fraction is a part of: the whole, or only what’s left.',
})
const S220 = storySkill({
  id: 'ma.s2.20', v: 1, softTime: [25, 35, 55],
  when: 'Working with sales, tax, tips, raises and other changes given as a percent.',
  idea: 'A percent is always of something, so find out what. A discount, tax or tip is a percent of the price before it. A percent change is out of the amount it started from. To go back to the start, divide by the percent that’s left.',
})
const S221 = storySkill({
  id: 'ma.s2.21', v: 1, softTime: [30, 45, 65],
  when: 'Finding what a loan costs or savings earn at a simple rate.',
  idea: 'Simple interest is a percent of the starting amount, the same every year. Find one year, then multiply by the years. A month is 1/12 of a year. Read whether the question wants the interest alone or everything together.',
})

export const S2: readonly MathGenerator[] = [
  S202, S203, S204, S205, S206, S207, S208, S209, S211, S212, S213, S214, S215, S216, S217, S218, S219, S220, S221, S222,
]
