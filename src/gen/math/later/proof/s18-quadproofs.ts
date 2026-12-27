// Strand 18, proofs about four-sided shapes (18.14): eleven of them, asked
// about as in 18.08, and which facts are enough to name a shape.

import { fig } from './figures.ts'
import { handmade, led, type Claim, type Figure, type FullMaker, type Item } from './kit.ts'
import { bad, drop, gap, next, uses, why, type Proof } from './steps.ts'

const PARA = 'definition of a parallelogram', ALT = 'alternate angles between parallels', BACK = 'equal alternate angles', OPP = 'opposite sides of a parallelogram', SHARED = 'shared side', RIGHT = 'both are right angles', ONE = 'one pair of sides is equal and parallel', STRAIGHT = 'they make a straight line', HALF = 'two equal angles that make 180°'

const SIDES: Proof = {
  id: 'sides', fig: fig('lean', 'AB >', 'CD >', 'BC >>', 'DA >>'), given: 'ABCD is a parallelogram', prove: 'AB = CD',
  lines: [['AB is parallel to DC', PARA], ['Angle BAC = angle DCA', ALT, 1], ['BC is parallel to AD', PARA], ['Angle BCA = angle DAC', ALT, 3], ['AC = CA', SHARED], ['Triangles ABC and CDA are congruent', 'ASA', 2, 4, 5], ['AB = CD', 'CPCTC', 6]],
}
const HALVE: Proof = {
  id: 'halve', fig: fig('leanCross', 'AB >', 'CD >'), given: 'ABCD is a parallelogram', prove: 'AE = CE',
  lines: [['AB is parallel to DC', PARA], ['Angle EAB = angle ECD', ALT, 1], ['Angle EBA = angle EDC', ALT, 1], ['AB = CD', OPP], ['Triangles AEB and CED are congruent', 'ASA', 2, 3, 4], ['AE = CE', 'CPCTC', 5]],
}
const EQUALS: Proof = {
  id: 'equals', fig: fig('lean', 'AB |', 'CD |', 'BC ||', 'DA ||'), given: 'AB = CD and BC = DA', prove: 'ABCD is a parallelogram',
  lines: [['AB = CD', 'given'], ['BC = DA', 'given'], ['AC = CA', SHARED], ['Triangles ABC and CDA are congruent', 'SSS', 1, 2, 3], ['Angle BAC = angle DCA', 'CPCTC', 4], ['AB is parallel to DC', BACK, 5], ['Angle BCA = angle DAC', 'CPCTC', 4], ['BC is parallel to AD', BACK, 7], ['ABCD is a parallelogram', PARA, 6, 8]],
}
const PAIR: Proof = {
  id: 'pair', fig: fig('lean', 'AB >', 'CD >'), given: 'AB = CD, and AB is parallel to DC', prove: 'ABCD is a parallelogram',
  lines: [['AB is parallel to DC', 'given'], ['Angle BAC = angle DCA', ALT, 1], ['AB = CD', 'given'], ['AC = CA', SHARED], ['Triangles ABC and CDA are congruent', 'SAS', 2, 3, 4], ['Angle BCA = angle DAC', 'CPCTC', 5], ['BC is parallel to AD', BACK, 6], ['ABCD is a parallelogram', PARA, 1, 7]],
}
const MIDDLES: Proof = {
  id: 'middles', fig: fig('leanCross', 'AE |', 'EC |', 'BE ||', 'ED ||'), given: 'AE = CE and BE = DE', prove: 'ABCD is a parallelogram',
  lines: [['AE = CE', 'given'], ['BE = DE', 'given'], ['Angle AEB = angle CED', 'vertical angles'], ['Triangles AEB and CED are congruent', 'SAS', 1, 2, 3], ['AB = CD', 'CPCTC', 4], ['Angle EAB = angle ECD', 'CPCTC', 4], ['AB is parallel to DC', BACK, 6], ['ABCD is a parallelogram', ONE, 5, 7]],
}
const DOOR: Proof = {
  id: 'door', fig: fig('door', 'ABC #', 'DCB #', 'CDA #', 'DAB #'), given: 'ABCD is a rectangle', prove: 'AC = DB',
  lines: [['AB = DC', 'opposite sides of a rectangle'], ['BC = CB', SHARED], ['Angles ABC and DCB are right angles', 'definition of a rectangle'], ['Angle ABC = angle DCB', RIGHT, 3], ['Triangles ABC and DCB are congruent', 'SAS', 1, 2, 4], ['AC = DB', 'CPCTC', 5]],
}
const DIAMOND: Proof = {
  id: 'diamond', fig: fig('diamond', 'AB |', 'BC |', 'CD |', 'DA |'), given: 'ABCD is a rhombus', prove: 'AC is perpendicular to BD',
  lines: [['AB = AD', 'definition of a rhombus'], ['BE = DE', 'a parallelogram’s diagonals halve each other'], ['AE = AE', SHARED], ['Triangles AEB and AED are congruent', 'SSS', 1, 2, 3], ['Angle AEB = angle AED', 'CPCTC', 4], ['Angle AEB + angle AED = 180°', STRAIGHT], ['Angle AEB = 90°', HALF, 5, 6], ['AC is perpendicular to BD', 'definition of perpendicular', 7]],
}
const BRACED: Proof = {
  id: 'braced', fig: fig('door', 'AB >', 'CD >', 'BC >>', 'DA >>'), given: 'ABCD is a parallelogram, and AC = DB', prove: 'ABCD is a rectangle',
  lines: [['AB = DC', OPP], ['BC = CB', SHARED], ['AC = DB', 'given'], ['Triangles ABC and DCB are congruent', 'SSS', 1, 2, 3], ['Angle ABC = angle DCB', 'CPCTC', 4], ['Angle ABC + angle DCB = 180°', 'same-side angles between parallels'], ['Angle ABC = 90°', HALF, 5, 6], ['ABCD is a rectangle', 'a parallelogram with a right angle', 7]],
}
const KITE: Proof = {
  id: 'kite', fig: fig('kiteCross', 'AB |', 'DA |', 'BC ||', 'CD ||'), given: 'AB = AD and CB = CD', prove: 'BE = DE',
  lines: [['AB = AD', 'given'], ['CB = CD', 'given'], ['AC = AC', SHARED], ['Triangles ABC and ADC are congruent', 'SSS', 1, 2, 3], ['Angle BAE = angle DAE', 'CPCTC', 4], ['AE = AE', SHARED], ['Triangles ABE and ADE are congruent', 'SAS', 1, 5, 6], ['BE = DE', 'CPCTC', 7]],
}
const HALVES: Proof = {
  id: 'halves', fig: fig('halves', 'AB >', 'CD >'), given: 'ABCD is a parallelogram, E is the midpoint of AB, and F is the midpoint of CD', prove: 'AECF is a parallelogram',
  lines: [['AB = CD', OPP], ['AE is half of AB', 'definition of a midpoint'], ['CF is half of CD', 'definition of a midpoint'], ['AE = CF', 'substitution', 1, 2, 3], ['AB is parallel to DC', PARA], ['AE is parallel to FC', 'they lie along parallel lines', 5], ['AECF is a parallelogram', ONE, 4, 6]],
}
const FEET: Proof = {
  id: 'feet', fig: fig('feet', 'AB >', 'CD >', 'BEC #', 'DFA #'), given: 'ABCD is a parallelogram, BE is perpendicular to AC, and DF is perpendicular to AC', prove: 'BE = DF',
  lines: [['AB is parallel to DC', PARA], ['Angle BAE = angle DCF', ALT, 1], ['Angle AEB = angle CFD', RIGHT], ['AB = CD', OPP], ['Triangles AEB and CFD are congruent', 'AAS', 2, 3, 4], ['BE = DF', 'CPCTC', 5]],
}
/** For the tests. */
export const QUAD_PROOFS: readonly Proof[] = [SIDES, HALVE, EQUALS, PAIR, MIDDLES, DOOR, DIAMOND, BRACED, KITE, HALVES, FEET]

const ASKED: Item[] = [
  why(SIDES, [2, 4, 5, 6], 'AC is between the two known angles in each triangle.', ['Two pairs of angles and a pair of sides are known.', 'The angles are at the two ends of AC, so AC is between them.'], ['AAS', 'That’s for a side that isn’t between the two angles.'], ['SAS', 'Only one pair of sides is known.'], ['SSS', 'That needs AB = CD, and that’s what’s to be proved.']),
  next(SIDES, [2, 4, 5], 6, 'Two pairs of angles and the side between them: ASA.', ['The two known angles in each triangle are at the ends of AC.', 'AC is in both triangles.'], ['Angle BAC = angle BCA', 'Each equals an angle in the other triangle, not each other.'], ['AC = BD', 'That’s true only in a rectangle.'], ['AB = BC', 'That’s true only in a rhombus.']),
  uses(SIDES, [1, 2, 4, 5, 6], [2, 4, 5], ['ASA takes two pairs of angles and the pair of sides between them.', 'The angles are in lines 2 and 3, and the side in line 4. Line 1 was only needed for line 2.']),
  bad(SIDES, 'swap', [1, 2, 3, 4], 2, ['Angle BAC = angle DAC', null], ['AC crosses AB at A and DC at C.', 'So angle BAC goes with angle DCA. Angle DAC is on the other side of AC, but at A too.']),
  gap(SIDES, [2, 4, 5, 6, 7], 5, 'ASA needs the side between the two angles, and the triangles share it.', ['Line 4 uses ASA. The angles are at A and at C in both triangles.', 'The side between those is AC.'], ['AB = CD', 'That’s what’s to be proved.'], ['BC = DA', 'That’s true, but it isn’t between the known angles.'], ['Angle ABC = angle CDA', 'That’s true, but ASA needs a side here.']),

  why(HALVE, [1, 4], 'It’s been proved already, so it can be used here.', ['ABCD is given as a parallelogram.', 'Its opposite sides are equal: that’s a theorem, proved with one diagonal.'], ['CPCTC', 'That needs congruent triangles, and none are known yet.'], ['vertical angles', 'Those are equal angles. This is about sides.'], [SHARED, 'AB and CD are two different sides.']),
  why(HALVE, [2, 3, 4, 5], 'AB is between the angles at A and B, and CD between those at C and D.', ['Two pairs of angles and a pair of sides are known.', 'The sides run between the two known angles in each triangle.'], ['AAS', 'That’s for a side that isn’t between the two angles.'], ['SAS', 'Only one pair of sides is known.'], ['HL', 'Nothing says that the diagonals cross at right angles.']),
  uses(HALVE, [1, 2, 3, 4, 5], [2, 3, 4], ['ASA takes two pairs of angles and the pair of sides between them.', 'Line 1 was only needed to get the angles.']),
  bad(HALVE, 'cross', [1, 3, 2, 4], 3, ['Angle EBA = angle ECD', null], ['BD crosses AB at B and DC at D.', 'So the angle at B goes with angle EDC. Angle ECD goes with the one at A.']),
  drop(HALVE, [2, 3, 4, 5, 6], 2, 5, ['Lines 2 and 3 come from the parallelogram, not from line 1.', 'ASA needs two pairs of angles, and only one would be left.']),

  why(EQUALS, [4, 5, 6], 'AC crosses AB and DC, and it makes equal alternate angles with them.', ['Line 2 says that two alternate angles are equal.', 'That runs from angles to parallel lines.'], [ALT, 'That runs from parallel lines to angles, and here it’s the lines that are new.'], [PARA, 'That ABCD is a parallelogram is what’s to be proved.'], ['CPCTC', 'That gives equal parts. Being parallel isn’t a part of a triangle.']),
  next(EQUALS, [1, 2, 3], 4, 'Three pairs of sides are known: SSS.', ['Lines 1 to 3 give three pairs of sides.', 'In order, AB, BC and CA go with CD, DA and AC.'], ['AB is parallel to DC', 'It will turn out true, but equal sides don’t give it in one step.'], ['Triangles ABC and ADC are congruent', 'In that order AB goes with AD, and nothing says those are equal.'], ['AC = BD', 'That’s true only in a rectangle.']),
  uses(EQUALS, [5, 6, 7, 8, 9], [6, 8], ['By definition, a parallelogram has two pairs of parallel sides.', 'The two lines that say so are the second and the fourth here.']),
  bad(EQUALS, 'early', [1, 2, 3, 4, 5, 6], 5, [null, ALT], ['Nothing before line 5 says that any lines are parallel.', 'The angles are equal by CPCTC. That AB is parallel to DC comes after, from the angles.']),
  drop(EQUALS, [5, 6, 7, 8, 9], 5, 6, ['Line 1 is a pair of equal alternate angles, for AB and DC.', 'Line 2 says that those sides are parallel, and it has nothing else to go by.']),

  why(PAIR, [2, 3, 4, 5], 'The angle at A is between AB and AC, and the one at C is between CD and CA.', ['Two pairs of sides and a pair of angles are known.', 'In each triangle the angle is between the two sides.'], ['SSS', 'Only two pairs of sides are known.'], ['ASA', 'Only one pair of angles is known.'], ['HL', 'Nothing says there are right angles.']),
  uses(PAIR, [1, 2, 3, 4, 5], [2, 3, 4], ['SAS takes two pairs of sides and the angles between them.', 'Line 1 was only needed to get line 2.']),
  bad(PAIR, 'wrongpair', [5, 6, 7], 7, ['AB is parallel to DC', BACK], ['Line 2 has angles BCA and DAC.', 'Those lie between AC and the sides BC and AD. So it’s BC and AD that are parallel.']),
  gap(PAIR, [5, 6, 7, 8], 6, 'Those are alternate angles for BC and AD, with AC crossing both.', ['Line 3 says that BC is parallel to AD, from equal alternate angles.', 'AC crosses BC at C and AD at A.'], ['Angle BAC = angle DCA', 'That’s true, but it belongs to AB and DC.'], ['BC = DA', 'That’s true, but equal lengths don’t make lines parallel.'], ['Angle ABC = angle CDA', 'That’s true, but those aren’t alternate angles.']),

  why(MIDDLES, [5, 7, 8], 'AB and DC are equal and parallel, and that’s enough.', ['Lines 1 and 2 are about the same pair of sides.', 'One pair that’s both equal and parallel makes a parallelogram.'], [PARA, 'That takes both pairs of sides parallel, and only one is shown.'], [OPP, 'That starts from a parallelogram, and that’s what’s to be proved.'], ['CPCTC', 'That gives equal parts of triangles, not the name of a shape.']),
  next(MIDDLES, [1, 2, 3], 4, 'Two pairs of sides and the angles between them: SAS.', ['Two pairs of sides meet at E, with equal angles between them.', 'That’s enough for a rule.'], ['AB is parallel to DC', 'It will turn out true, but it takes equal alternate angles first.'], ['AE = BE', 'The diagonals may have different lengths.'], ['Angle AEB = 90°', 'That’s true only in a rhombus.']),
  uses(MIDDLES, [4, 5, 6, 7, 8], [5, 7], ['The rule needs one pair of sides that’s both equal and parallel.', 'One line says that they’re equal, and another that they’re parallel.']),
  bad(MIDDLES, 'name', [1, 2, 3, 4, 5], 3, [null, ALT], ['No lines are known to be parallel yet.', 'Those angles are equal because AC and BD cross at E. They’re vertical angles.']),
  gap(MIDDLES, [4, 5, 6, 7, 8], 6, 'Those are alternate angles for AB and DC, with AC crossing both.', ['Line 4 says that AB is parallel to DC, from equal alternate angles.', 'AC crosses AB at A and DC at C.'], ['Angle AEB = angle CED', 'That’s true, but both are at E. They say nothing about AB and DC.'], ['BC = DA', 'That’s true, but line 4 needs angles.'], ['Angle EAB = angle EDC', 'The letters don’t match up: A goes with C, and B with D.']),

  why(DOOR, [1, 2, 4, 5], 'The right angles are between AB and BC, and between DC and CB.', ['Two pairs of sides and a pair of angles are known.', 'The right angles are between the two sides in each triangle.'], ['HL', 'That needs the longest sides to match. AC and DB are the longest, and they’re what’s to be proved.'], ['SSS', 'That needs AC = DB, and that’s what’s to be proved.'], ['AAS', 'Only one pair of angles is known.']),
  next(DOOR, [5], 6, 'Those sides are across from the right angles, so they match.', ['Line 1 gives every matching part.', 'A, C go with D, B.'], ['AC = AB', 'AC is the longest side of its triangle, and AB is a leg.'], ['AC is perpendicular to DB', 'That’s true only in a square.'], ['AB = BC', 'That’s true only in a square.']),
  uses(DOOR, [1, 2, 3, 4], [3], ['All right angles are 90°, so any two are equal.', 'Line 3 says that both of these are right angles. The first two lines are about sides.']),
  bad(DOOR, 'order', [1, 2, 4, 5, 6], 5, ['Triangles ABC and BCD are congruent, with their letters in matching order', null], ['AB goes with DC, and the right angle at B goes with the one at C.', 'So A goes with D, B with C and C with B: it’s triangle DCB, in that order.']),

  why(DIAMOND, [1, 2, 3, 4], 'Lines 1 to 3 give three pairs of sides.', ['Count what’s known before line 4: AB = AD, BE = DE and AE = AE.', 'All three are pairs of sides.'], ['SAS', 'No angles are known yet.'], ['HL', 'That needs right angles at E, and those are what’s to be proved.'], ['CPCTC', 'That comes after the triangles are congruent. It can’t show that they are.']),
  uses(DIAMOND, [4, 5, 6, 7], [5, 6], ['If two equal angles make 180°, each is 90°.', 'One line says that they’re equal, and one what they make.']),
  bad(DIAMOND, 'circle', [1, 2, 3, 4, 5, 6], 4, [null, 'HL'], ['HL needs right angles at E, and those are what’s to be proved.', 'Three pairs of sides are known, so it’s SSS.']),
  gap(DIAMOND, [1, 2, 3, 4], 2, 'SSS needs a third pair of sides, and E is in the middle of BD.', ['Line 4 uses SSS on triangles AEB and AED. AB = AD and AE = AE are two pairs.', 'The third is EB and ED.'], ['AE = BE', 'Those are sides of the same triangle, and that’s true only in a square.'], ['Angle AEB = angle AED', 'That’s true, but SSS has no use for angles.'], ['CB = CD', 'That’s true, but those aren’t sides of these triangles.']),
  drop(DIAMOND, [5, 6, 7, 8], 5, 7, ['Line 2 is about a straight line, and needs nothing before it.', 'Line 3 halves 180° because the two angles are equal. Without that they could be 70° and 110°.']),

  why(BRACED, [6], 'AB is parallel to DC, and the two angles are on the same side of BC.', ['AB and DC are parallel, and BC crosses both.', 'Angles ABC and DCB are inside, on the same side of it. Those add up to 180°.'], [STRAIGHT, 'The two angles are at different corners, B and C.'], [ALT, 'Those are on opposite sides of the crossing line, and they’re equal.'], ['angles of a triangle', 'B and C are corners of the four-sided shape, and it takes three angles to make 180°.']),
  uses(BRACED, [3, 4, 5, 6, 7], [5, 6], ['If two equal angles add up to 180°, each is 90°.', 'One line says that they’re equal, and one what they add up to.']),
  bad(BRACED, 'given', [1, 2, 3, 4, 5], 5, [null, RIGHT], ['No right angle is known yet. It’s what the proof is after.', 'The angles are equal by CPCTC, from line 4.']),
  gap(BRACED, [4, 5, 6, 7, 8], 6, 'Together with line 2 it makes each angle 90°.', ['Line 4’s reason needs two things: that the two angles are equal, and that together they make 180°.', 'Line 2 has the first, so the second is missing.'], ['Angle ABC = angle CDA', 'That’s true in any parallelogram, and it doesn’t give the size.'], ['Angle ABC + angle DAB = 180°', 'That’s true too, but line 2 is about angles ABC and DCB.'], ['AC is perpendicular to DB', 'That’s true only in a square.']),
  drop(BRACED, [6, 3, 1, 2, 4], 3, 4, ['Lines 1, 3 and 4 are true in every parallelogram.', 'Line 5 uses SSS, and AC = DB was its third pair of sides. Any leaning parallelogram has the other two.']),

  drop(PAIR, [1, 2, 3, 4, 5, 6], 3, 5, ['The shared side is still there, and so are the angles.', 'Line 5 uses SAS, and without AB = CD it has only one pair of sides. A trapezoid fits the rest.']),
  drop(MIDDLES, [5, 6, 7, 8], 6, 7, ['Line 2 is a pair of equal alternate angles, for AB and DC.', 'Line 3 says that those sides are parallel. Equal lengths alone don’t show that.']),
  drop(FEET, [4, 2, 3, 5], 4, 5, ['Lines 2 and 3 are about angles. They don’t depend on line 1.', 'Line 4 uses AAS. Without a pair of sides, equal angles only fix the shape, not the size.']),
  why(KITE, [4, 5], 'E is on AC, so angle BAE is the same angle as BAC.', ['Line 1 says that the two big triangles are congruent.', 'Angle BAE is the angle at A in the first, and DAE the one at A in the second.'], ['vertical angles', 'Those are the ones at E, where the diagonals cross.'], ['shared angle', 'They’re two different angles, one on each side of AC.'], ['given', 'Only the four sides were given.']),
  next(KITE, [1, 5, 6], 7, 'Two pairs of sides and the angles between them: SAS.', ['AB and AE have the angle at A between them. So do AD and AE.', 'That’s enough for a rule.'], ['Triangles ABE and CBE are congruent', 'Nothing here is about C, and AB and CB may differ.'], ['AE = CE', 'That’s true only if all four sides are equal.'], ['AB = AE', 'AB is the longest side of its triangle.']),
  uses(KITE, [1, 4, 5, 6, 7], [1, 5, 6], ['SAS takes two pairs of sides and the angles between them.', 'The big triangles were only needed to get the angles.']),
  bad(KITE, 'half', [5, 6, 7, 8], 8, ['AE = CE', null], ['CPCTC only speaks about parts of the triangles in line 3, ABE and ADE.', 'CE isn’t in either one. In a kite E halves BD, and not always AC.']),

  why(HALVES, [4, 6, 7], 'AE and FC are equal and parallel, and that’s enough.', ['Lines 1 and 2 are about the same pair of sides of AECF.', 'One pair that’s both equal and parallel makes a parallelogram.'], [PARA, 'That takes both pairs of sides parallel, and only one is shown.'], ['given', 'The parallelogram that was given is ABCD.'], [OPP, 'That starts from a parallelogram, and AECF isn’t known to be one yet.']),
  uses(HALVES, [1, 2, 3, 4], [1, 2, 3], ['Two halves are equal if the wholes are.', 'So it takes both halves, and that AB = CD.']),
  next(HALVES, [1, 2, 3], 4, 'Halves of equal lengths are equal.', ['AB and CD are equal.', 'AE is half of one, and CF is half of the other.'], ['AE = AD', 'Nothing links the long sides to the short ones.'], ['AF = AE', 'Nothing here says how long AF is.'], ['AF is perpendicular to CD', 'It leans however the parallelogram does.']),
  bad(HALVES, 'across', [5, 6, 4], 6, ['AF is parallel to CE', null], ['AE lies along AB, and FC along DC. AF and CE cut across, so line 1 says nothing about them.', 'They’ll turn out to be parallel, but only once AECF is a parallelogram.']),

  why(FEET, [2, 3, 4, 5], 'AB is across from the right angle at E, so it isn’t between the two known angles.', ['Two pairs of angles and a pair of sides are known.', 'The angles are at A and E. AB runs from A to B, so it isn’t between them.'], ['ASA', 'That needs the side between the angles, and that would be AE.'], ['HL', 'The longest sides match, but no pair of legs is known.'], ['SAS', 'Only one pair of sides is known.']),
  next(FEET, [1], 2, 'AC crosses the parallels, and E and F are on AC.', ['AC crosses AB at A and DC at C.', 'The angles there are on opposite sides of AC.'], ['Angle BAE = angle DAF', 'Those are on the two sides of AC, both at A. They’d be equal only in a rhombus.'], ['AE = EF', 'Nothing says how E and F split AC.'], ['AB = BC', 'That’s true only in a rhombus.']),
  uses(FEET, [2, 3, 4, 5, 6], [5], ['CPCTC needs one thing: that the triangles are congruent.', 'The angles and the side were only needed to show that.']),
  bad(FEET, 'leg', [2, 3, 4, 5, 6], 5, [null, 'ASA'], ['ASA needs the side between the two angles, and those are at A and E. That side is AE.', 'AB is across from the right angle at E, so it’s AAS.']),
  gap(FEET, [2, 3, 4, 5], 3, 'AAS needs two pairs of angles, and BE and DF make right angles with AC.', ['Line 4 uses AAS. One pair of angles is at A and C, and AB = CD is the pair of sides.', 'The other pair is at E and F.'], ['AE = CF', 'That’s true, but AAS needs an angle here, and this comes from the congruent triangles.'], ['Angle ABE = angle BAE', 'Those are in one triangle, and they don’t have to be equal.'], ['BE = DF', 'That’s what’s to be proved.']),
]

const ENOUGH: Item[] = ([
  ['enough-para', fig('leanCross'), 'ABCD has four sides, and nothing else is known about it. Each of these is tried alone.', 'Which is enough to make it a parallelogram?', [['AB = CD and BC = DA', true, 'One diagonal makes two triangles congruent by SSS, and their angles make the sides parallel.'], ['AE = CE and BE = DE', true, 'The triangles at E are congruent by SAS, and that makes AB and DC equal and parallel.'], ['AB is parallel to DC, and AB = CD', true, 'One pair of sides that’s equal and parallel is enough.'], ['AB is parallel to DC, and BC = DA', false, 'A trapezoid with equal slanted sides fits that.'], ['AC = BD', false, 'A trapezoid with equal slanted sides fits that.'], ['AC is perpendicular to BD', false, 'A kite fits that.'], ['AB = AD and CB = CD', false, 'A kite fits that.']]],
  ['enough-rect', fig('door', 'AB >', 'CD >', 'BC >>', 'DA >>'), 'ABCD is a parallelogram. Each of these is tried alone.', 'Which is enough to make it a rectangle?', [['Angle ABC = 90°', true, 'Its neighbors make 180° with it, so all four are 90°.'], ['AC = BD', true, 'Triangles ABC and DCB are congruent by SSS, so angles ABC and DCB are both 90°.'], ['Angle ABC = angle BCD', true, 'Neighbors make 180° together, so two equal ones are 90° each.'], ['Angle ABC = angle CDA', false, 'That’s true in every parallelogram.'], ['AB = BC', false, 'That makes a rhombus, and it can lean.'], ['AB = CD', false, 'That’s true in every parallelogram.']]],
  ['enough-rhombus', fig('diamond', 'AB >', 'CD >', 'BC >>', 'DA >>'), 'ABCD is a parallelogram. Each of these is tried alone.', 'Which is enough to make it a rhombus?', [['AB = BC', true, 'Opposite sides are equal already, so all four are.'], ['AC is perpendicular to BD', true, 'E is the middle of both diagonals, so triangles AEB and CEB are congruent by SAS.'], ['AC bisects angle DAB', true, 'Alternate angles make triangle ABC isosceles, so AB = BC.'], ['AC = BD', false, 'That makes a rectangle, and its sides can differ.'], ['Angle ABC = 90°', false, 'That makes a rectangle, and its sides can differ.'], ['AE = CE', false, 'That’s true in every parallelogram.']]],
  ['enough-true', fig('leanCross', 'AB >', 'CD >', 'BC >>', 'DA >>'), 'ABCD is a parallelogram, and nothing else is known about it.', 'Which have to be true?', [['Triangles ABC and CDA are congruent', true, 'Opposite sides are equal and AC is shared: SSS.'], ['Angle ABC + angle BCD = 180°', true, 'They’re on the same side of BC, between parallels.'], ['E is the midpoint of BD', true, 'The diagonals of a parallelogram halve each other.'], ['Triangles AEB and AED are congruent', false, 'That would make AB = AD, and that’s a rhombus.'], ['AC bisects angle DAB', false, 'That’s true only in a rhombus.'], ['AE = BE', false, 'That would make the diagonals equal, and that’s a rectangle.']]],
  ['enough-kite', fig('kiteCross', 'AB |', 'DA |', 'BC ||', 'CD ||'), 'AB = AD and CB = CD, and nothing else is known.', 'Which have to be true?', [['BE = DE', true, 'AC cuts BD in the middle: triangles ABE and ADE are congruent by SAS.'], ['AC is perpendicular to BD', true, 'A and C are both equally far from B and D.'], ['Angle ABC = angle ADC', true, 'Triangles ABC and ADC are congruent by SSS.'], ['AE = CE', false, 'The two pairs of sides can differ, and then E is nearer to one end.'], ['Angle BAD = angle BCD', false, 'The pointed end can be sharper than the blunt one.'], ['AB is parallel to DC', false, 'That would take four equal sides.']]],
] as readonly (readonly [string, Figure, string, string, readonly Claim[]])[]).map(([id, f, tell, ask, judge]) => ({ id, at: 2, kind: 'what’s enough', fig: f, tell, ask, judge: judge.map(([a, b, c]): Claim => [`${a}.`, b, c]), how: [id === 'enough-true' || id === 'enough-kite' ? 'Try to draw one that fits what’s given and breaks the claim. If you can’t, look for the proof.' : 'Try to draw one that fits the fact and still isn’t the shape. If you can’t, look for the proof.'] }))

export const QUAD_PROOF_MAKER: FullMaker = handmade('ma.s18.14',
  'Proving what’s true of four-sided shapes, and what it takes to be sure of one.',
  'Draw a diagonal, and a four-sided shape turns into two triangles you know how to work with. Parallel sides give equal alternate angles. Going the other way, equal alternate angles give parallel sides. Keep track of which you know and which you’re after, or the proof goes in a circle.',
  [...led(ASKED, 'the reason for a line', ['sides-why6', 'halve-why5', 'equals-why6', 'pair-why5', 'door-why5', 'diamond-why4', 'feet-why5']), ...ENOUGH])
