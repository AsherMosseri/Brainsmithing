// Strand 21: proving identities. A proof can't be marked, so it's asked about:
// its next line, the fact behind a step, a missing piece, the first line that
// isn't true, or one x that ends a claim. All of it is written by hand for the
// app, and every wrong choice says what's wrong with it.

import { choice, m, rad, skill, texts, type FullMaker, type Way, type Wrong } from './kit.ts'

type Told = readonly [text: string, why: string]

/** Where a proof is, the line that could come next, and three that aren't equal to it. */
const NEXT: readonly { goal: string; now: string; to: Told; not: readonly Told[] }[] = [
  { goal: 'tan x cos x = sin x', now: 'tan x cos x', to: ['(sin x)/(cos x) · cos x', 'Tangent is sine over cosine.'], not: [['(cos x)/(sin x) · cos x', 'That’s cotangent in place of tangent.'], ['sin x cos x · cos x', 'Tangent is sine divided by cosine, not times it.'], ['1/(cos x) · cos x', 'That’s secant in place of tangent.']] },
  { goal: 'cot x sec x = csc x', now: 'cot x sec x', to: ['(cos x)/(sin x) · 1/(cos x)', 'Cotangent is cosine over sine, and secant is 1 over cosine.'], not: [['(sin x)/(cos x) · 1/(cos x)', 'That’s tangent in place of cotangent.'], ['(cos x)/(sin x) · 1/(sin x)', 'Secant goes with cosine, not with sine.'], ['(cos x)/(sin x) · cos x', 'Secant is 1 over cosine.']] },
  { goal: '(1 − cos^2 x)/(sin x) = sin x', now: '(1 − cos^2 x)/(sin x)', to: ['(sin^2 x)/(sin x)', 'The two squares add to 1.'], not: [['(sin x)/(sin x)', 'It’s the square of sine on top.'], ['(cos^2 x)/(sin x)', '1 less the square of cosine is the square of sine.'], ['1 − (cos^2 x)/(sin x)', 'The 1 is over sine too.']] },
  { goal: 'tan x + cot x = sec x csc x', now: '(sin x)/(cos x) + (cos x)/(sin x)', to: ['(sin^2 x + cos^2 x)/(sin x cos x)', 'Each fraction is multiplied by the other one’s bottom, above and below.'], not: [['(sin x + cos x)/(sin x cos x)', 'The tops have to be multiplied too.'], ['(sin x + cos x)/(cos x + sin x)', 'Fractions don’t add straight across.'], ['(2 sin x cos x)/(sin x cos x)', 'Each top is multiplied by itself here, not by the other.']] },
  { goal: 'tan x + cot x = sec x csc x', now: '(sin^2 x + cos^2 x)/(sin x cos x)', to: ['1/(sin x cos x)', 'The two squares add to 1.'], not: [['sin x + cos x', 'Parts of a sum can’t be canceled one by one.'], ['sin x cos x', 'The 1 is on top, so that’s upside down.'], ['(sin x + cos x)/(sin x cos x)', 'The squares can’t just be dropped.']] },
  { goal: '(1 − sin x)(1 + sin x) = cos^2 x', now: '(1 − sin x)(1 + sin x)', to: ['1 − sin^2 x', 'It’s a difference of squares.'], not: [['1 + sin^2 x', 'A minus times a plus is a minus.'], ['1 − 2 sin x + sin^2 x', 'That’s the first one squared.'], ['2 − sin^2 x', '1 times 1 is 1.']] },
  { goal: 'sec^2 x − tan^2 x = 1', now: 'sec^2 x − tan^2 x', to: ['(1 − sin^2 x)/(cos^2 x)', 'Both are over the square of cosine.'], not: [['(sin^2 x − 1)/(cos^2 x)', 'The tangent’s part is the one taken away.'], ['(1 − sin^2 x)/(sin^2 x)', 'Secant and tangent both have cosine below.'], ['(sec x − tan x)^2', 'A difference of squares isn’t the square of a difference.']] },
  { goal: '(sin x + cos x)^2 = 1 + sin 2x', now: '(sin x + cos x)^2', to: ['sin^2 x + 2 sin x cos x + cos^2 x', 'It’s the sum times itself, so there are two middle parts.'], not: [['sin^2 x + cos^2 x', 'The middle parts are missing.'], ['sin^2 x + sin x cos x + cos^2 x', 'There are two middle parts, not one.'], ['2 sin x + 2 cos x', 'That’s twice the sum, not its square.']] },
  { goal: '(sin x + cos x)^2 = 1 + sin 2x', now: '1 + 2 sin x cos x', to: ['1 + sin 2x', 'Twice sine times cosine is the sine of the double.'], not: [['1 + 2 sin 2x', 'The 2 is used up in the formula.'], ['1 + cos 2x', 'It’s the sine’s formula.'], ['3 sin x cos x', 'The 1 isn’t a multiple of sine times cosine, so it can’t join the 2.']] },
  { goal: 'cos x + sin x tan x = sec x', now: 'cos x + (sin^2 x)/(cos x)', to: ['(cos^2 x + sin^2 x)/(cos x)', 'Cosine is its own square over itself.'], not: [['(cos x + sin^2 x)/(cos x)', 'To go over cosine, the first part has to be multiplied by cosine.'], ['1 + sin^2 x', 'The cosine on the bottom can’t just be dropped.'], ['cos x + tan^2 x', 'Only one cosine is on the bottom, so that’s not the square of tangent.']] },
  { goal: '(1 + cot^2 x) tan^2 x = sec^2 x', now: '(1 + cot^2 x) tan^2 x', to: ['csc^2 x tan^2 x', '1 plus the square of cotangent is the square of cosecant.'], not: [['sec^2 x tan^2 x', 'Secant goes with tangent, and cosecant goes with cotangent.'], ['1 + cot^2 x tan^2 x', 'The 1 is multiplied too.'], ['cot^2 x tan^2 x', 'The 1 can’t be dropped.']] },
  { goal: '(sin x)/(1 − cos x) = (1 + cos x)/(sin x)', now: '(sin x)/(1 − cos x)', to: ['(sin x (1 + cos x))/(1 − cos^2 x)', 'Top and bottom are both multiplied by the same thing.'], not: [['sin x − (sin x)/(cos x)', 'A fraction can be split along its top, never along its bottom.'], ['(sin x (1 + cos x))/(1 − cos x)', 'The bottom has to be multiplied too.'], ['(sin^2 x)/(1 − cos x)^2', 'Squaring a fraction changes it.']] },
  { goal: 'cos 2x + 2 sin^2 x = 1', now: 'cos 2x + 2 sin^2 x', to: ['1 − 2 sin^2 x + 2 sin^2 x', 'It’s the form of the double angle with only sine in it.'], not: [['2 cos x + 2 sin^2 x', 'Doubling an angle doesn’t double its cosine.'], ['2 cos^2 x + 2 sin^2 x', 'The square of cosine would come with −1.'], ['1 + 2 sin^2 x + 2 sin^2 x', 'In that form the sine’s part is taken away.']] },
]
/** Facts that carry a step, and what each one does. */
const FACTS = {
  one: ['`sin^2 x + cos^2 x = 1`', 'It trades the square of a sine or cosine for 1 less the other’s.'], sec: ['`1 + tan^2 x = sec^2 x`', 'It’s for a tangent or secant, squared.'], csc: ['`1 + cot^2 x = csc^2 x`', 'It’s for a cotangent or cosecant, squared.'],
  tan: ['`tan x = (sin x)/(cos x)`', 'It’s for a tangent.'], cot: ['`cot x = (cos x)/(sin x)`', 'It’s for a cotangent.'], over: ['`sec x = 1/(cos x)`', 'It’s for a secant.'], under: ['`csc x = 1/(sin x)`', 'It’s for a cosecant.'],
  twice: ['`sin 2x = 2 sin x cos x`', 'It’s for sine times cosine, or the sine of a double.'], two: ['`cos 2x = cos^2 x − sin^2 x`', 'It’s for the cosine of a double.'], split: ['`a^2 − b^2 = (a + b)(a − b)`', 'It turns a difference of squares into a product.'],
} as const
type Fact = keyof typeof FACTS
const WHY: readonly { a: string; b: string; by: Fact; not: readonly [Fact, Fact, Fact]; how: string }[] = [
  { a: '1 − sin^2 x', b: 'cos^2 x', by: 'one', not: ['sec', 'twice', 'tan'], how: 'Take the square of sine from both sides of that fact.' },
  { a: 'sec^2 x − 1', b: 'tan^2 x', by: 'sec', not: ['csc', 'tan', 'two'], how: 'Take 1 from both sides of that fact.' },
  { a: '1 + cot^2 x', b: 'csc^2 x', by: 'csc', not: ['sec', 'cot', 'twice'], how: 'It’s that fact, just as it stands.' },
  { a: '2 sin x cos x', b: 'sin 2x', by: 'twice', not: ['one', 'two', 'split'], how: 'It’s that fact, read from right to left.' },
  { a: 'cos^2 x − sin^2 x', b: 'cos 2x', by: 'two', not: ['one', 'twice', 'split'], how: 'It’s that fact, read from right to left.' },
  { a: '1 − cos^2 x', b: '(1 + cos x)(1 − cos x)', by: 'split', not: ['one', 'two', 'sec'], how: '1 is the square of 1, so it’s one square less another.' },
  { a: 'sin x sec x', b: '(sin x)/(cos x)', by: 'over', not: ['under', 'one', 'twice'], how: 'Multiplying by 1 over cosine is dividing by it.' },
  { a: 'tan x csc x', b: '(sin x)/(cos x) · csc x', by: 'tan', not: ['under', 'one', 'cot'], how: 'Only the tangent changed.' },
  { a: 'cot x sin x', b: '(cos x)/(sin x) · sin x', by: 'cot', not: ['tan', 'one', 'under'], how: 'Only the cotangent changed.' },
  { a: 'sin^2 3x + cos^2 3x', b: '1', by: 'one', not: ['twice', 'sec', 'two'], how: 'It’s true for any angle, and here the angle is `3x`.' },
  { a: 'sin x cos x', b: '(sin 2x)/2', by: 'twice', not: ['one', 'tan', 'two'], how: 'Divide both sides of that fact by 2.' },
  { a: 'tan^4 x − 1', b: '(tan^2 x + 1)(tan^2 x − 1)', by: 'split', not: ['sec', 'one', 'tan'], how: 'A fourth power is the square of a square.' },
  { a: 'sin 6x', b: '2 sin 3x cos 3x', by: 'twice', not: ['two', 'one', 'split'], how: 'It’s true for any angle, and here the angle is `3x`. Its double is `6x`.' },
  { a: 'sin x csc^2 x', b: '(csc^2 x)/(csc x)', by: 'under', not: ['csc', 'over', 'one'], how: 'Sine is 1 over cosecant, so multiplying by it is dividing by cosecant.' },
]
/** Claims to be judged: true for every x, or shown false by one. */
const CLAIMS: readonly { a: string; b: string; yes: boolean; how: string }[] = [
  { a: 'sin^2 5x + cos^2 5x', b: '1', yes: true, how: 'The two squares add to 1 for any angle, and `5x` is an angle.' },
  { a: 'cos 2x', b: '1 − 2 sin^2 x', yes: true, how: 'Start from `cos^2 x − sin^2 x`, and write `1 − sin^2 x` for the first part.' },
  { a: 'tan x cot x', b: '1', yes: true, how: 'It’s sine over cosine, times cosine over sine. Everything cancels.' },
  { a: '(sin x + cos x)^2', b: '1 + sin 2x', yes: true, how: 'Multiplied out, the squares make 1. The middle is `2 sin x cos x`, and that’s `sin 2x`.' },
  { a: 'cos(−x)', b: 'cos x', yes: true, how: 'On the circle, x and its opposite are straight above and below each other. They’re equally far across.' },
  { a: 'sin(−x)', b: '−sin x', yes: true, how: 'On the circle, x and its opposite are straight above and below each other. One is as far up as the other is down.' },
  { a: 'cos(π/2 − x)', b: 'sin x', yes: true, how: 'In a right triangle, the other acute angle’s cosine is this one’s sine. The formula for a difference shows it for every x.' },
  { a: 'cos^4 x − sin^4 x', b: 'cos 2x', yes: true, how: 'It’s a difference of squares. One factor is 1, and the other is `cos^2 x − sin^2 x`.' },
  { a: 'sec^2 x − tan^2 x', b: '1', yes: true, how: 'It’s `1 + tan^2 x = sec^2 x` with the square of tangent taken from both sides.' },
  { a: 'sin 2x', b: '2 sin x', yes: false, how: 'Try `π/2` for x. The left side is 0 and the right side is 2.' },
  { a: 'cos 2x', b: '2 cos x', yes: false, how: 'Try `0` for x. The left side is 1 and the right side is 2.' },
  { a: 'sin x + cos x', b: '1', yes: false, how: 'Try `π` for x. The left side is −1. It’s the squares that add to 1.' },
  { a: 'cos(−x)', b: '−cos x', yes: false, how: 'Try `0` for x. The left side is 1 and the right side is −1.' },
  { a: '(sin x + cos x)^2', b: '1', yes: false, how: 'Try `π/4` for x. The left side is 2.' },
  { a: 'sin^2 x − cos^2 x', b: '1', yes: false, how: 'Try `0` for x. The left side is −1.' },
  { a: 'sin(x + π)', b: 'sin x', yes: false, how: 'Try `π/2` for x. The left side is −1 and the right side is 1. Half a turn flips the sign.' },
  { a: 'tan 2x', b: '2 tan x', yes: false, how: 'Try `π/6` for x. The left side is `√3` and the right side is `(2√3)/3`.' },
  { a: 'sin(x + π/2)', b: 'sin x + 1', yes: false, how: 'Try `π/2` for x. The left side is 0 and the right side is 2.' },
]
/** An expression written another way, with one piece left out. */
interface Gap { e: string; as: string; a: string; how: readonly string[]; not: readonly Told[] }
const GAPS: readonly Gap[] = [
  { e: 'tan x + cot x', as: 'A/(sin x cos x)', a: '1', how: ['Write both with sine and cosine: `(sin x)/(cos x) + (cos x)/(sin x)`.', 'Over the same bottom, the top is `sin^2 x + cos^2 x`.', 'That’s always `1`'], not: [['sin x + cos x', 'Each top is multiplied by the other bottom first.'], ['2', 'It’s the squares that are on top, and they add to 1.']] },
  { e: '1/(1 − cos x)', as: '(1 + cos x)/A', a: 'sin^2 x', how: ['The top was multiplied by `1 + cos x`, so the bottom was too.', '`(1 − cos x)(1 + cos x) = 1 − cos^2 x`.', 'That’s `sin^2 x`'], not: [['sin x', 'It’s the square of sine.'], ['cos^2 x', '1 less the square of cosine is the square of sine.'], ['1', 'The bottom is multiplied too.']] },
  { e: '1/(1 + sin x)', as: '(1 − sin x)/A', a: 'cos^2 x', how: ['The top was multiplied by `1 − sin x`, so the bottom was too.', '`(1 + sin x)(1 − sin x) = 1 − sin^2 x`.', 'That’s `cos^2 x`'], not: [['cos x', 'It’s the square of cosine.'], ['sin^2 x', '1 less the square of sine is the square of cosine.'], ['1', 'The bottom is multiplied too.']] },
  { e: 'sec x − cos x', as: 'A/(cos x)', a: 'sin^2 x', how: ['Secant is 1 over cosine. Write the second part over cosine too: `(cos^2 x)/(cos x)`.', 'The top is `1 − cos^2 x`.', 'That’s `sin^2 x`'], not: [['1 − cos x', 'To go over cosine, the second part is multiplied by cosine.'], ['sin x', 'It’s the square of sine.'], ['cos^2 x', '1 less the square of cosine is the square of sine.']] },
  { e: 'csc x − sin x', as: 'A/(sin x)', a: 'cos^2 x', how: ['Cosecant is 1 over sine. Write the second part over sine too: `(sin^2 x)/(sin x)`.', 'The top is `1 − sin^2 x`.', 'That’s `cos^2 x`'], not: [['1 − sin x', 'To go over sine, the second part is multiplied by sine.'], ['cos x', 'It’s the square of cosine.'], ['sin^2 x', '1 less the square of sine is the square of cosine.']] },
  { e: 'sec x − cos x', as: 'sin x · A', a: 'tan x', how: ['Over cosine, it’s `(1 − cos^2 x)/(cos x)`.', 'The top is `sin^2 x`, so one sine can go in front. That leaves sine over cosine.', 'That’s `tan x`'], not: [['cot x', 'That’s upside down.'], ['sin x', 'The cosine is still on the bottom.']] },
  { e: 'csc x − sin x', as: 'cos x · A', a: 'cot x', how: ['Over sine, it’s `(1 − sin^2 x)/(sin x)`.', 'The top is `cos^2 x`, so one cosine can go in front. That leaves cosine over sine.', 'That’s `cot x`'], not: [['tan x', 'That’s upside down.'], ['cos x', 'The sine is still on the bottom.']] },
  { e: '1 + tan^2 x', as: '1/A', a: 'cos^2 x', how: ['`1 + tan^2 x = sec^2 x`.', 'Secant is 1 over cosine, and both are squared.', 'So A is `cos^2 x`'], not: [['sec^2 x', 'That’s the whole thing. A is on the bottom.'], ['cos x', 'It’s squared.'], ['sin^2 x', 'Secant goes with cosine.']] },
  { e: '(1 + cos x)/(sin x)', as: '(sin x)/A', a: '1 − cos x', how: ['Multiply top and bottom by `1 − cos x`. The top becomes `1 − cos^2 x`, which is `sin^2 x`.', 'One sine cancels, and sine is left on top.', 'On the bottom is `1 − cos x`'], not: [['1 + cos x', 'That times the first top has to be the square of sine. It isn’t.'], ['cos x', 'Try multiplying the first top by what makes a difference of squares.']] },
  { e: '(cos x)/(1 − sin x)', as: 'A/(cos x)', a: '1 + sin x', how: ['Multiply top and bottom by `1 + sin x`. The bottom becomes `1 − sin^2 x`, which is `cos^2 x`.', 'One cosine cancels, and one is left on the bottom.', 'On top is `1 + sin x`'], not: [['1 − sin x', 'That times the first bottom has to be the square of cosine. It isn’t.'], ['cos^2 x', 'The first bottom isn’t cosine, so it takes more than that.']] },
  { e: 'sin x + sin x cot^2 x', as: 'sin x · A', a: 'csc^2 x', how: ['Take the sine out of both parts: `sin x (1 + cot^2 x)`.', 'The part in parentheses is one of the three with squares.', 'That’s `csc^2 x`'], not: [['cot^2 x', 'The first part leaves a 1 behind.'], ['sec^2 x', 'Cotangent goes with cosecant.']] },
  { e: 'cos x + cos x tan^2 x', as: 'cos x · A', a: 'sec^2 x', how: ['Take the cosine out of both parts: `cos x (1 + tan^2 x)`.', 'The part in parentheses is one of the three with squares.', 'That’s `sec^2 x`'], not: [['tan^2 x', 'The first part leaves a 1 behind.'], ['csc^2 x', 'Tangent goes with secant.']] },
  { e: 'tan^2 x − sin^2 x', as: 'tan^2 x · A', a: 'sin^2 x', how: ['The square of sine is `tan^2 x cos^2 x`.', 'Take the tangent’s square out of both parts: `tan^2 x (1 − cos^2 x)`.', 'So A is `sin^2 x`'], not: [['cos^2 x', 'That’s only the second part. It’s taken from 1.'], ['1', 'The second part isn’t 0.']] },
  { e: 'cot^2 x − cos^2 x', as: 'cot^2 x · A', a: 'cos^2 x', how: ['The square of cosine is `cot^2 x sin^2 x`.', 'Take the cotangent’s square out of both parts: `cot^2 x (1 − sin^2 x)`.', 'So A is `cos^2 x`'], not: [['sin^2 x', 'That’s only the second part. It’s taken from 1.'], ['1', 'The second part isn’t 0.']] },
]
const HARD_GAPS: readonly Gap[] = [
  { e: 'cos^4 x − sin^4 x', as: '(cos^2 x + sin^2 x) · A', a: 'cos 2x', how: ['It’s a difference of squares, since a fourth power is the square of a square.', 'The other factor is `cos^2 x − sin^2 x`.', 'That’s `cos 2x`'], not: [['1', 'That’s the factor that’s there already.'], ['sin 2x', 'It’s the cosine of the double.']] },
  { e: '(1 − tan^2 x)/(1 + tan^2 x)', as: 'A', a: 'cos 2x', how: ['The bottom is `sec^2 x`, so dividing by it is multiplying by `cos^2 x`.', 'That gives `cos^2 x − sin^2 x`.', 'That’s `cos 2x`'], not: [['−1', 'Parts of a sum can’t be canceled one by one.'], ['tan 2x', 'That formula has a minus on the bottom, and `2 tan x` on top.']] },
  { e: '(sin 2x)/(1 − cos 2x)', as: '(cos x)/A', a: 'sin x', how: ['The top is `2 sin x cos x`. For the bottom, use `cos 2x = 1 − 2 sin^2 x`, and it’s `2 sin^2 x`.', 'The 2s cancel, and one sine does.', 'That leaves cosine on top, over `sin x`'], not: [['sin^2 x', 'One sine cancels.'], ['cos x', 'The bottom is all sine: `2 sin^2 x`.']] },
  { e: 'sec^4 x − tan^4 x', as: 'A + tan^2 x', a: 'sec^2 x', how: ['It’s a difference of squares: `(sec^2 x + tan^2 x)(sec^2 x − tan^2 x)`.', 'The second factor is always 1, so the first is all that’s left.', 'So A is `sec^2 x`'], not: [['1', 'The factor that comes to 1 is multiplied, not added.'], ['csc^2 x', 'Tangent goes with secant.']] },
  { e: '(sin x + cos x)^2 − 1', as: 'A', a: 'sin 2x', how: ['Multiply it out: `sin^2 x + 2 sin x cos x + cos^2 x − 1`.', 'The two squares make 1, and that cancels the −1.', 'That leaves `2 sin x cos x`, which is `sin 2x`'], not: [['0', 'Don’t forget the middle part of the square.'], ['cos 2x', 'Twice sine times cosine is the sine of the double.']] },
  { e: '1/(sec x − tan x)', as: 'sec x + A', a: 'tan x', how: ['Multiply top and bottom by `sec x + tan x`.', 'The bottom becomes `sec^2 x − tan^2 x`, and that’s always 1.', 'So A is `tan x`'], not: [['−tan x', 'That’s the bottom you started with. It takes the plus to make a difference of squares.'], ['cot x', '1 over a difference can’t be split into 1 over each part.']] },
  { e: 'cos 3x + sin 2x sin x', as: 'cos x · A', a: 'cos 2x', how: ['Split the angle: `cos(2x + x) = cos 2x cos x − sin 2x sin x`.', 'The part added on cancels the second half.', 'What’s left beside the cosine is `cos 2x`'], not: [['cos 3x', 'The angle is split in two: `2x` and x.'], ['sin 2x', 'It’s the two sines that cancel.']] },
  { e: '(1 − cos 2x)/(1 + cos 2x)', as: 'A', a: 'tan^2 x', how: ['Use the form with only sine on top. That makes it `2 sin^2 x`.', 'Use the form with only cosine on the bottom. That makes it `2 cos^2 x`.', 'Sine over cosine, squared, is `tan^2 x`'], not: [['cot^2 x', 'That’s upside down.'], ['tan x', 'Both are squared.'], ['−1', 'Parts of a sum can’t be canceled one by one.']] },
]
/** Lines that should each equal the one before, the first that doesn't, and why. */
interface Chain { lines: readonly string[]; at: number; why: string }
const CHAINS: readonly Chain[] = [
  { lines: ['(sin x + cos x)^2', 'sin^2 x + cos^2 x', '1'], at: 2, why: 'The square of a sum has a middle part too: `2 sin x cos x`.' },
  { lines: ['tan x + cot x', '(sin x)/(cos x) + (cos x)/(sin x)', '(sin x + cos x)/(cos x + sin x)', '1'], at: 3, why: 'Fractions don’t add straight across. They need the same bottom first.' },
  { lines: ['sec^2 x − 1', '1/(cos^2 x) − 1', '(1 − cos^2 x)/(cos^2 x)', '(sin x)/(cos^2 x)'], at: 4, why: 'The top is the square of sine, and it lost its square.' },
  { lines: ['(1 − cos^2 x)/(1 − cos x)', '(1 + cos x)(1 − cos x)/(1 − cos x)', '1 − cos x'], at: 3, why: 'The factor that cancels is `1 − cos x`. The other one is left.' },
  { lines: ['sin x sec x + cos x', '(sin x)/(cos x) + cos x', 'tan x + cos x', 'sin x'], at: 4, why: 'Tangent times cosine is sine. Tangent plus cosine isn’t.' },
  { lines: ['csc x − sin x', '1/(sin x) − sin x', '(1 − sin x)/(sin x)', 'csc x − 1'], at: 3, why: 'To go over sine, the second part has to be multiplied by sine.' },
  { lines: ['(1 + tan^2 x) cos^2 x', 'cos^2 x + tan^2 x cos^2 x', 'cos^2 x + sin x', '1'], at: 3, why: 'Both are squared, so the second part is the square of sine.' },
  { lines: ['cos x (sec x − cos x)', 'cos x sec x − cos x', '1 − cos x'], at: 2, why: 'The cosine multiplies both parts, so the second one is its square.' },
  { lines: ['(1 − sin^2 x)/(cos x)', '(cos x)/(cos x)', '1'], at: 2, why: '1 less the square of sine is the square of cosine, not cosine.' },
  { lines: ['(sin x)/(csc x) + (cos x)/(sec x)', 'sin^2 x + cos^2 x', '(sin x + cos x)^2', '1'], at: 3, why: 'Two squares added aren’t the square of the sum.' },
]
const HARD_CHAINS: readonly Chain[] = [
  { lines: ['(sin x)/(1 + cos x)', '(sin x (1 − cos x))/(1 − cos^2 x)', '(sin x (1 − cos x))/(sin^2 x)', '(1 − cos x)/(sin x)', 'csc x − 1'], at: 5, why: 'Cosine over sine is cotangent, not 1.' },
  { lines: ['(sin 2x)/(1 + cos 2x)', '(2 sin x cos x)/(2 cos^2 x)', '(sin x)/(cos x)', 'cot x'], at: 4, why: 'Sine over cosine is tangent.' },
  { lines: ['cos^4 x − sin^4 x', '(cos^2 x + sin^2 x)(cos^2 x − sin^2 x)', 'cos^2 x − sin^2 x', '1'], at: 4, why: 'The two squares add to 1. Taken apart, they make `cos 2x`.' },
  { lines: ['sin 4x', '2 sin 2x cos 2x', '4 sin x cos 2x', '4 sin x (1 − 2 sin^2 x)'], at: 3, why: '`sin 2x` is `2 sin x cos x`, and the cosine got lost.' },
  { lines: ['1/(1 + sin x)', '(1 − sin x)/(1 − sin^2 x)', '(1 − sin x)/(cos^2 x)', 'sec^2 x − sin x'], at: 4, why: 'Both parts of the top are over the square of cosine, not just the 1.' },
  { lines: ['(sin x + cos x)^2', 'sin^2 x + 2 sin x cos x + cos^2 x', '1 + 2 sin x cos x', '1 + 2 sin 2x'], at: 4, why: '`2 sin x cos x` is `sin 2x`, with the 2 used up.' },
  { lines: ['cos 3x', 'cos(2x + x)', 'cos 2x cos x + sin 2x sin x', 'cos 2x cos x + 2 sin^2 x cos x'], at: 3, why: 'For the cosine of a sum, the second part is taken away.' },
  { lines: ['sec x − cos x', '(1 − cos^2 x)/(cos x)', '(sin^2 x)/(cos x)', 'tan^2 x'], at: 4, why: 'There’s only one cosine below, so it’s sine times tangent.' },
  { lines: ['(tan x − 1)/(tan x + 1)', '(sin x − cos x)/(sin x + cos x)', '−1'], at: 3, why: 'Parts of a sum can’t be canceled one by one.' },
  { lines: ['sin(x + π) + cos x', 'sin x cos(π) + cos x sin(π) + cos x', '−sin x + cos x', 'cos 2x'], at: 4, why: 'It’s the square of cosine less the square of sine that makes `cos 2x`.' },
]
/** Claims that aren't true, and four values of x in degrees with what each side comes to. The first one ends the claim. */
const KILLED: readonly { a: string; b: string; xs: readonly (readonly [deg: number, left: string, right: string])[] }[] = [
  { a: 'sin 2x', b: '2 sin x', xs: [[90, '0', '2'], [0, '0', '0'], [180, '0', '0'], [360, '0', '0']] },
  { a: 'cos 2x', b: '2 cos x − 1', xs: [[180, '1', '−3'], [0, '1', '1'], [90, '−1', '−1'], [270, '−1', '−1']] },
  { a: 'sin x + cos x', b: '1', xs: [[180, '−1', '1'], [0, '1', '1'], [90, '1', '1'], [360, '1', '1']] },
  { a: 'sin^2 x', b: 'sin x', xs: [[270, '1', '−1'], [0, '0', '0'], [90, '1', '1'], [180, '0', '0']] },
  { a: 'cos^2 x', b: 'cos x', xs: [[180, '1', '−1'], [0, '1', '1'], [90, '0', '0'], [270, '0', '0']] },
  { a: 'tan x', b: 'sin x', xs: [[45, '1', '√2/2'], [0, '0', '0'], [180, '0', '0'], [360, '0', '0']] },
  { a: 'sin x', b: 'cos x', xs: [[135, '√2/2', '−√2/2'], [45, '√2/2', '√2/2'], [225, '−√2/2', '−√2/2'], [405, '√2/2', '√2/2']] },
  { a: '√(1 − sin^2 x)', b: 'cos x', xs: [[120, '1/2', '−1/2'], [0, '1', '1'], [60, '1/2', '1/2'], [90, '0', '0']] },
  { a: 'sin 3x', b: '3 sin x', xs: [[30, '1', '3/2'], [0, '0', '0'], [180, '0', '0'], [360, '0', '0']] },
  { a: 'cos(−x)', b: '−cos x', xs: [[60, '1/2', '−1/2'], [90, '0', '0'], [270, '0', '0'], [450, '0', '0']] },
  { a: 'tan^2 x', b: 'tan x', xs: [[135, '1', '−1'], [0, '0', '0'], [45, '1', '1'], [180, '0', '0']] },
  { a: 'sin(x + π/2)', b: 'sin x + 1', xs: [[90, '0', '2'], [0, '1', '1'], [270, '0', '0'], [360, '1', '1']] },
  { a: 'cos 2x', b: 'cos^2 x + sin^2 x', xs: [[90, '−1', '1'], [0, '1', '1'], [180, '1', '1'], [360, '1', '1']] },
  { a: 'sin 2x', b: 'sin x', xs: [[90, '0', '1'], [0, '0', '0'], [60, '√3/2', '√3/2'], [180, '0', '0']] },
]

const by = <T>(xs: readonly T[], tell: (x: T) => string): string[] => xs.map(tell)
const gap = (kind: string, at: readonly [number, number, number], items: readonly Gap[]): Way => ({
  kind, at, told: true, same: (v) => [kind, v.i],
  make(r) { const i = r.int(0, items.length - 1), { e, as, a } = items[i]; return { q: as === 'A' ? `In a proof, ${m(e)} turns into a single trig function A. What is A, as short as you can write it?` : `In a proof, ${m(e)} is written as ${m(as)}. What is A, as short as you can write it?`, v: { i }, text: a, form: 'trig', letters: 'xƒ' } },
  steps: ({ i }) => [...items[i].how],
  slips: ({ i }) => items[i].not.map(([t, why]): Wrong => [t, why]),
})
const broken = (kind: string, at: readonly [number, number, number], items: readonly Chain[]): Way => ({
  kind, at, told: true, same: (v) => [kind, v.i],
  make(r) { const i = r.int(0, items.length - 1); return { q: `Each line should equal the one before. ${by(items[i].lines, (l) => `(${items[i].lines.indexOf(l) + 1}) ${m(l)}`).join(' ')}. Which line is the first that doesn’t?`, v: { i }, num: items[i].at } },
  steps({ i }) { const { at: n, why } = items[i]; return [n === 2 ? 'Check each line against the one before. Start with line 2.' : n === 3 ? 'Check each line against the one before. Line 2 is fine.' : `Check each line against the one before. Lines 2 ${n === 4 ? 'and' : 'to'} ${n - 1} are fine.`, why, `So the first one that doesn’t is line ${n}`] },
  slips: ({ i }) => items[i].lines.map((_, k): Wrong => [k + 1, k === 0 ? 'Line 1 is where it starts. There’s nothing before it to equal.' : k + 1 < items[i].at ? 'That line does equal the one before. Look further down.' : 'A line before that one is wrong already. Look further up.']).filter(([k]) => k !== items[i].at),
})

export const PROOF_TRIG: Readonly<Record<string, FullMaker>> = {
  'ma.s21.08': skill('ma.s21.08', 'Showing that two trig expressions are equal for every angle, one step at a time.',
    'Start with one side, and change it a step at a time until it’s the other. Every line has to equal the one before, for every x. Turning it all into sine and cosine helps. So does putting fractions over one bottom, or finding two squares that add to 1. One x that fails is enough to end a claim.', [
      {
        kind: 'the next line', at: [5, 0, 0], told: true, same: (v) => ['next', v.i],
        make(r) { const i = r.int(0, NEXT.length - 1), { goal, now, to, not } = NEXT[i], [right, ...wrong] = texts([to, ...not].map(([t, why]): Told => [m(t), why])); return { q: `Someone is proving that ${m(goal)}. They’re at ${m(now)}. Which one could be the next line?`, v: { i }, right, wrong } },
        steps: ({ i }, p) => [`The next line has to be equal to ${m(NEXT[i].now)} for every x.`, NEXT[i].to[1], `So it’s ${choice(p)}`],
      },
      {
        kind: 'the fact behind it', at: [5, 0, 0], told: true, same: (v) => ['fact', v.i],
        make(r) { const i = r.int(0, WHY.length - 1), { a, b, by: f, not, how } = WHY[i]; return { q: `In a proof, ${m(a)} turns into ${m(b)}. Which fact does that step use?`, v: { i }, right: { text: FACTS[f][0], why: how }, wrong: texts(not.map((n) => FACTS[n])) } },
        steps: ({ i }, p) => ['Look at what changed, and what it changed into.', WHY[i].how, `So the fact is ${choice(p)}`],
      },
      {
        kind: 'always true', at: [4, 0, 0], same: (v) => ['always', v.i],
        make(r) { const i = r.int(0, CLAIMS.length - 1), { a, b, yes } = CLAIMS[i]; return { q: `Is ${m(`${a} = ${b}`)} for every x where both sides have a value?`, v: { i }, yes } },
        steps: ({ i }) => { const { how, yes } = CLAIMS[i]; return [yes ? 'See if one side can be turned into the other.' : 'One x where the two sides differ is enough to say no.', how, yes ? 'So it’s true for every x: yes' : 'So it isn’t true for every x: no'] },
      },
      gap('the missing piece', [0, 6, 0], GAPS),
      broken('where it breaks', [0, 5, 0], CHAINS),
      {
        kind: 'end the claim', at: [0, 0, 5], told: true, same: (v) => ['end', v.i],
        make(r) { const i = r.int(0, KILLED.length - 1), { a, b, xs } = KILLED[i], [right, ...wrong] = texts(xs.map(([d, l, h], k): Told => [m(`x = ${rad(d)}`), k ? `There both sides come to ${m(l)}. That doesn’t show anything.` : `There one side is ${m(l)} and the other is ${m(h)}.`])); return { q: `Someone says that ${m(`${a} = ${b}`)} for every x. Which x proves them wrong?`, v: { i }, right, wrong } },
        steps: ({ i }, p) => { const [d, l, h] = KILLED[i].xs[0]; return ['Put each one in on both sides. It takes only one where they differ.', `At ${m(rad(d))}, the left side is ${m(l)} and the right side is ${m(h)}. At the others, the two sides agree.`, `So it’s ${choice(p)}`] },
      },
      broken('where a longer one breaks', [0, 0, 5], HARD_CHAINS),
      gap('a harder missing piece', [0, 0, 5], HARD_GAPS),
    ]),
}
/** For the test: each side's value as written, against the x it's for. */
export const PROOF_VALUES = KILLED
