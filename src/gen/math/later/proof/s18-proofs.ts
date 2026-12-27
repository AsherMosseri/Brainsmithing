// Strand 18, proofs about triangles and angles (18.08): thirteen of them, each
// asked about in several ways, and what a marked figure lets you say.

import { fig } from './figures.ts'
import { handmade, led, type Claim, type Figure, type FullMaker, type Item, type Said } from './kit.ts'
import { bad, drop, gap, next, uses, why, type Proof } from './steps.ts'

const MID = 'definition of a midpoint', BIS = 'definition of a bisector', STRAIGHT = 'they make a straight line', RIGHT = 'both are right angles', SHARED = 'shared side', HALF = 'two equal angles that make 180°'

const KITE: Proof = {
  id: 'kite', fig: fig('kite', 'AB |', 'AD |', 'CB ||', 'CD ||'), given: 'AB = AD and CB = CD', prove: 'AC bisects angle BAD',
  lines: [['AB = AD', 'given'], ['CB = CD', 'given'], ['AC = AC', SHARED], ['Triangles ABC and ADC are congruent', 'SSS', 1, 2, 3], ['Angle BAC = angle DAC', 'CPCTC', 4], ['AC bisects angle BAD', BIS, 5]],
}
const BOW: Proof = {
  id: 'bow', fig: fig('bow', 'AE |', 'EC |', 'BE ||', 'ED ||'), given: 'E is the midpoint of AC and of BD', prove: 'AB is parallel to DC',
  lines: [['AE = CE', MID], ['BE = DE', MID], ['Angle AEB = angle CED', 'vertical angles'], ['Triangles AEB and CED are congruent', 'SAS', 1, 2, 3], ['Angle EAB = angle ECD', 'CPCTC', 4], ['AB is parallel to DC', 'equal alternate angles', 5]],
}
const TENT: Proof = {
  id: 'tent', fig: fig('tent', 'AB |', 'AC |', 'BAD (', 'CAD ('), given: 'AB = AC, and AD bisects angle BAC', prove: 'AD is perpendicular to BC',
  lines: [['AB = AC', 'given'], ['Angle BAD = angle CAD', BIS], ['AD = AD', SHARED], ['Triangles BAD and CAD are congruent', 'SAS', 1, 2, 3], ['Angle ADB = angle ADC', 'CPCTC', 4], ['Angle ADB + angle ADC = 180°', STRAIGHT], ['Angle ADB = 90°', HALF, 5, 6], ['AD is perpendicular to BC', 'definition of perpendicular', 7]],
}
const SUM: Proof = {
  id: 'sum', fig: fig('top', 'DE >', 'BC >'), given: 'DE is parallel to BC', prove: 'the angles of ABC add to 180°',
  lines: [['Angle DAB = angle ABC', 'alternate angles between parallels'], ['Angle EAC = angle ACB', 'alternate angles between parallels'], ['Angle DAB + angle BAC + angle EAC = 180°', STRAIGHT], ['Angle ABC + angle BAC + angle ACB = 180°', 'substitution', 1, 2, 3]],
}
const MEDIANS: Proof = {
  id: 'medians', fig: fig('crossed'), given: 'AB = AC, D is the midpoint of AB, and E is the midpoint of AC', prove: 'BE = CD',
  lines: [['AB = AC', 'given'], ['AD is half of AB', MID], ['AE is half of AC', MID], ['AD = AE', 'substitution', 1, 2, 3], ['Angle BAE = angle CAD', 'shared angle'], ['Triangles BAE and CAD are congruent', 'SAS', 1, 4, 5], ['BE = CD', 'CPCTC', 6]],
}
const POST: Proof = {
  id: 'post', fig: fig('post', 'AC |', 'CB |', 'ACD #'), given: 'C is the midpoint of AB, and CD is perpendicular to AB', prove: 'AD = BD',
  lines: [['AC = BC', MID], ['Angle ACD = 90°', 'definition of perpendicular'], ['Angle BCD = 90°', 'definition of perpendicular'], ['Angle ACD = angle BCD', 'substitution', 2, 3], ['CD = CD', SHARED], ['Triangles ACD and BCD are congruent', 'SAS', 1, 4, 5], ['AD = BD', 'CPCTC', 6]],
}
const WEDGE: Proof = {
  id: 'wedge', fig: fig('wedge', 'BAD (', 'CAD (', 'ABD #', 'ACD #'), given: 'AD bisects angle BAC, and angles ABD and ACD are right angles', prove: 'BD = CD',
  lines: [['AD bisects angle BAC', 'given'], ['Angle BAD = angle CAD', BIS, 1], ['Angle ABD = angle ACD', RIGHT], ['AD = AD', SHARED], ['Triangles ABD and ACD are congruent', 'AAS', 2, 3, 4], ['BD = CD', 'CPCTC', 5]],
}
const BACK: Proof = {
  id: 'back', fig: fig('tent', 'ABD (', 'ACD (', 'ADB #'), given: 'angle ABD = angle ACD, and AD is perpendicular to BC', prove: 'AB = AC',
  lines: [['Angle ABD = angle ACD', 'given'], ['AD is perpendicular to BC', 'given'], ['Angle ADB = angle ADC', RIGHT, 2], ['AD = AD', SHARED], ['Triangles ABD and ACD are congruent', 'AAS', 1, 3, 4], ['AB = AC', 'CPCTC', 5]],
}
const LONG: Proof = {
  id: 'long', fig: fig('squareKite', 'AB |', 'AD |', 'ABC #', 'ADC #'), given: 'angles ABC and ADC are right angles, and AB = AD', prove: 'CA bisects angle BCD',
  lines: [['Angles ABC and ADC are right angles', 'given'], ['AB = AD', 'given'], ['AC = AC', SHARED], ['Triangles ABC and ADC are congruent', 'HL', 1, 2, 3], ['Angle BCA = angle DCA', 'CPCTC', 4], ['CA bisects angle BCD', BIS, 5]],
}
const SLIDE: Proof = {
  id: 'slide', fig: fig('slide', 'AB |', 'DE |', 'AC ||', 'DF ||'), given: 'BE = CF, AB = DE and AC = DF', prove: 'AB is parallel to DE',
  lines: [['BE = CF', 'given'], ['BE + EC = CF + EC', 'addition', 1], ['BC = EF', 'the parts make the whole', 2], ['AB = DE', 'given'], ['AC = DF', 'given'], ['Triangles ABC and DEF are congruent', 'SSS', 3, 4, 5], ['Angle ABC = angle DEF', 'CPCTC', 6], ['AB is parallel to DE', 'equal corresponding angles', 7]],
}
const WIDE: Proof = {
  id: 'wide', fig: fig('wide', 'AB |', 'AC |', 'DB ||', 'CE ||'), given: 'AB = AC, and DB = EC', prove: 'AD = AE',
  lines: [['AB = AC', 'given'], ['Angle ABC = angle ACB', 'angles across from equal sides', 1], ['Angle ABD + angle ABC = 180°', STRAIGHT], ['Angle ACE + angle ACB = 180°', STRAIGHT], ['Angle ABD = angle ACE', 'subtraction', 2, 3, 4], ['DB = EC', 'given'], ['Triangles ABD and ACE are congruent', 'SAS', 1, 5, 6], ['AD = AE', 'CPCTC', 7]],
}
const CROSS: Proof = {
  id: 'cross', fig: fig('cross'), given: 'AB and CD cross at E', prove: 'angle AEC = angle BED',
  lines: [['Angle AEC + angle CEB = 180°', STRAIGHT], ['Angle CEB + angle BED = 180°', STRAIGHT], ['Angle AEC + angle CEB = angle CEB + angle BED', 'substitution', 1, 2], ['Angle AEC = angle BED', 'subtraction', 3]],
}
const OUTSIDE: Proof = {
  id: 'outside', fig: fig('outside'), given: 'C is on BD', prove: 'angle ACD = angle ABC + angle BAC',
  lines: [['Angle ABC + angle BAC + angle ACB = 180°', 'angles of a triangle'], ['Angle ACD + angle ACB = 180°', STRAIGHT], ['Angle ACD + angle ACB = angle ABC + angle BAC + angle ACB', 'substitution', 1, 2], ['Angle ACD = angle ABC + angle BAC', 'subtraction', 3]],
}
/** For the tests. */
export const TRIANGLE_PROOFS: readonly Proof[] = [KITE, BOW, TENT, SUM, MEDIANS, POST, WEDGE, BACK, LONG, SLIDE, WIDE, CROSS, OUTSIDE]

const ASKED: Item[] = [
  why(KITE, [1, 2, 3, 4], 'Lines 1 to 3 give three pairs of sides.', ['Count what’s known before line 4: AB = AD, CB = CD and AC = AC.', 'All three are pairs of sides.'], ['SAS', 'That needs a pair of angles, and no angles are known yet.'], ['HL', 'That needs right angles, and nothing says there are any.'], ['CPCTC', 'That comes after the triangles are congruent. It can’t show that they are.']),
  next(KITE, [1, 2, 3, 4], 5, 'Those angles match in the two triangles, so they’re equal by CPCTC.', ['Line 4 gives every matching part of the two triangles.', 'Go by the order of the letters: B, A, C go with D, A, C.'], ['Angle ABC = angle DAC', 'The letters don’t match up: ABC goes with ADC.'], ['AB = CD', 'AB goes with AD. CD goes with CB.'], ['AC is perpendicular to AB', 'Nothing gives a right angle at A.']),
  uses(KITE, [1, 2, 3, 4, 5, 6], [5], ['A bisector makes two equal angles, and that’s all its definition asks.', 'Line 5 says that angles BAC and DAC are equal. The lines before it have done their work.']),
  bad(KITE, 'reason', [1, 2, 3, 4, 5, 6], 4, [null, 'SAS'], ['Lines 1 to 3 give three pairs of sides, and no angles.', 'So the triangles are congruent by SSS. SAS would need the angle between two of the sides.']),
  gap(KITE, [1, 2, 3, 4, 5], 3, 'SSS needs a third pair of sides, and the triangles share AC.', ['Line 4 uses SSS, so it needs three pairs of sides.', 'Lines 1 and 2 give two. The third is a side of both triangles.'], ['AB = CB', 'Those are sides of the same triangle. It doesn’t have to be so.'], ['Angle ABC = angle ADC', 'That’s true, but it comes from the triangles being congruent, and SSS has no use for it.'], ['BD = BD', 'BD isn’t a side of either triangle.']),

  why(BOW, [1, 2, 3, 4], 'Line 3’s angle is between the sides of lines 1 and 2.', ['Two pairs of sides and one pair of angles are known.', 'In each triangle the angle at E is between the two sides.'], ['SSS', 'Only two pairs of sides are known. AB and CD are what’s left.'], ['ASA', 'Only one pair of angles is known.'], ['AAS', 'Only one pair of angles is known.']),
  why(BOW, [4, 5], 'Congruent triangles match in every part.', ['Line 1 says that the triangles are congruent.', 'Angle EAB is in the first, and angle ECD is in the same place in the second.'], ['vertical angles', 'Those are the ones at E, where the lines cross.'], ['alternate angles between parallels', 'That needs AB parallel to DC, and that’s what’s to be proved.'], ['given', 'Only the midpoint was given.']),
  next(BOW, [1, 2], 3, 'AC and BD cross at E, so these face each other.', ['Two pairs of sides meet at E in both triangles.', 'What the crossing gives for free is the pair of angles there.'], ['AB = CD', 'It will turn out true, but nothing here gives it in one step.'], ['AE = BE', 'E halves each segment, but the two segments may have different lengths.'], ['AB is parallel to DC', 'That’s what’s to be proved, and it takes equal alternate angles first.']),
  uses(BOW, [1, 2, 3, 4], [1, 2, 3], ['SAS takes two pairs of sides and the pair of angles between them.', 'That’s line 1, line 2 and line 3.']),
  bad(BOW, 'turn', [1, 2, 3, 4, 5], 5, ['Angle EAB = angle EDC', null], ['In the triangles AEB and CED, A goes with C and B goes with D.', 'So angle EAB goes with angle ECD, not with angle EDC.']),
  gap(BOW, [4, 5, 6], 5, 'Those are alternate angles for AB and DC, with AC crossing both.', ['Line 3 needs a pair of equal alternate angles.', 'AC crosses AB at A and DC at C, so look at the angles there.'], ['Angle AEB = angle CED', 'That’s true, but those are at E. They say nothing about AB and DC.'], ['AB = CD', 'That’s true, but equal lengths don’t make lines parallel.'], ['Angle EAB = angle EBA', 'Those are in one triangle, and they don’t have to be equal.']),

  why(TENT, [5, 6, 7], 'If two equal angles make 180°, each is half of it.', ['Line 1 says that the two angles are equal.', 'Put one in place of the other in line 2, and twice the angle is 180°.'], [RIGHT, 'That’s what’s being shown, so it can’t be the reason.'], ['given', 'No right angle was given.'], ['CPCTC', 'That gave line 1. It says the angles match, not how big they are.']),
  next(TENT, [1, 2, 3], 4, 'The angle is between AB and AD in one triangle, and between AC and AD in the other.', ['Two pairs of sides and a pair of angles are known.', 'Check that the angles are between the sides. They are.'], ['Angle ADB = 90°', 'It will turn out true, but it takes a few steps more.'], ['BD = AD', 'Nothing links the height of the triangle to its base.'], ['AB = BC', 'Only AB = AC is known. The third side can be any length.']),
  uses(TENT, [4, 5, 6, 7], [5, 6], ['If two equal angles make 180°, each is 90°.', 'Line 2 says that they’re equal, and line 3 what they make together.']),
  bad(TENT, 'soon', [1, 2, 3], 2, ['BD = CD', BIS], ['AD bisects the angle at A. It wasn’t given that it bisects the side BC.', 'BD = CD is true, but it comes out of the congruent triangles, later.']),
  drop(TENT, [1, 2, 3, 4, 5], 1, 4, ['Line 2 comes from the bisector and line 3 from the shared side, so both still stand.', 'Line 4 uses SAS, and without AB = AC it has only one pair of sides.']),
  drop(TENT, [5, 6, 7, 8], 5, 7, ['Line 2 is about a straight line, and needs nothing before it.', 'Line 3 needs both angles to be equal. Without that they could be 80° and 100°.']),

  why(SUM, [1], 'AB crosses the parallel lines DE and BC, and the angles are inside on opposite sides of it.', ['DE and BC are parallel, and AB crosses both.', 'Angle DAB is at A and angle ABC is at B, on opposite sides of AB.'], ['corresponding angles between parallels', 'Those are in the same place at each crossing. These are on opposite sides of AB.'], ['vertical angles', 'Those share a corner. These are at A and at B.'], ['angles across from equal sides', 'No equal sides are known.']),
  next(SUM, [1, 2, 3], 4, 'Put angle ABC and angle ACB in place of the angles they equal.', ['Line 3 has three angles at A that make 180°.', 'Lines 1 and 2 trade the two outer ones for the triangle’s own.'], ['Angle DAB + angle EAC = 180°', 'That leaves out angle BAC, which is in line 3 too.'], ['Angle ABC + angle ACB = 90°', 'Only if angle BAC were 90°.'], ['Angle DAB = angle EAC', 'Each equals a different angle of the triangle.']),
  uses(SUM, [1, 2, 3, 4], [1, 2, 3], ['Line 4 is line 3 with two angles traded.', 'Line 1 trades one, and line 2 the other.']),
  bad(SUM, 'side', [2, 1, 3], 2, ['Angle EAC = angle ABC', null], ['AC crosses the parallels at A and at C.', 'So angle EAC goes with angle ACB, not with the one at B.']),

  why(MEDIANS, [1, 4, 5, 6], 'The angle at A is between the two sides in each triangle: AB with AE, and AC with AD.', ['Lines 1 and 2 have AB = AC and AD = AE.', 'The angle at A is in both triangles, between those sides.'], ['SSS', 'Only two pairs of sides are known. BE = CD is what’s to be proved.'], ['ASA', 'Only one pair of angles is known.'], ['HL', 'Nothing says there are right angles.']),
  next(MEDIANS, [1, 2, 3], 4, 'Halves of equal lengths are equal.', ['AB and AC are equal, and AD and AE are half of each.', 'Halves of equal things are equal.'], ['BE = CD', 'That’s what’s to be proved, and it needs triangles first.'], ['AD = DE', 'Nothing here is about DE.'], ['Angle ABE = angle CBE', 'BE goes to the middle of the side. It doesn’t have to halve the angle.']),
  bad(MEDIANS, 'order', [1, 4, 5, 6, 7], 6, ['Triangles BAE and DAC are congruent, with their letters in matching order', null], ['AB goes with AC, and AE goes with AD.', 'So B goes with C and E with D: triangle BAE matches triangle CAD, in that order.']),
  gap(MEDIANS, [1, 4, 5, 6, 7], 5, 'SAS needs the angle between the sides, and the triangles share it.', ['Line 4 uses SAS. AB = AC and AD = AE are its two pairs of sides.', 'The angle between them is the one at A, and it’s in both triangles.'], ['Angle ABE = angle ACD', 'That’s true, but it isn’t between the sides, and it comes from the triangles being congruent.'], ['BC = BC', 'BC isn’t a side of either of these triangles.'], ['BE = CD', 'That’s the line to be proved.']),

  why(POST, [2, 3, 4], 'Each is 90°, so either can stand in for the other.', ['Both angles are 90°.', 'Two things equal to the same thing are equal to each other.'], ['CPCTC', 'That needs congruent triangles, and none are known yet.'], ['vertical angles', 'Those face each other across a crossing. These are side by side.'], ['angles across from equal sides', 'No triangle here has these as two of its angles.']),
  uses(POST, [1, 2, 3, 4], [2, 3], ['Substitution puts one thing in place of another that’s equal to it.', 'Lines 2 and 3 say that both angles are 90°. Line 1 is about lengths.']),
  bad(POST, 'reason', [1, 4, 5, 6, 7], 6, [null, 'HL'], ['HL is for right triangles whose longest sides are known to match.', 'Here the longest sides are AD and BD, and they’re what’s to be proved. The angle is between the known sides, so it’s SAS.']),
  drop(POST, [1, 4, 5, 6], 1, 6, ['The right angles and the shared side don’t depend on where C is along AB.', 'Line 4 uses SAS, and without AC = BC it has only one pair of sides.']),

  why(WEDGE, [2, 3, 4, 5], 'AD isn’t between the two known angles in either triangle.', ['Two pairs of angles and a pair of sides are known.', 'The angles are at A and at B or C. AD goes from A to D, so it isn’t between them.'], ['ASA', 'That needs the side between the angles, and that would be AB and AC.'], ['HL', 'That needs one more pair of sides, and only AD is known.'], ['SAS', 'Only one pair of sides is known.']),
  next(WEDGE, [2, 3, 4], 5, 'Two pairs of angles and a pair of sides that isn’t between them: AAS.', ['Two pairs of angles and a pair of sides are known.', 'That’s enough for a rule.'], ['Angle BAD = angle ADB', 'Nothing says that triangle ABD has two equal angles.'], ['AB = BD', 'Only if the angle at A were 45°.'], ['AD bisects BC', 'BC isn’t drawn, and it would take the congruent triangles first.']),
  bad(WEDGE, 'first', [2, 3, 4, 5], 4, ['BD = CD', 'given'], ['BD = CD is what’s to be proved. What was given is the bisector and the two right angles.', 'The pair of sides to use is AD = AD, since it’s in both triangles.']),
  gap(WEDGE, [2, 3, 4, 5], 3, 'AAS needs two pairs of angles, and the right angles are the second.', ['The last line uses AAS, so it needs two pairs of angles.', 'One pair is at A. The other is at B and C, and those were given.'], ['BD = CD', 'That’s what’s to be proved, and AAS needs an angle here.'], ['AB = AC', 'It’s true, but it comes from the congruent triangles, and AAS needs an angle here.'], ['Angle ABD = angle BAD', 'Those are in one triangle, and they don’t have to be equal.']),
  drop(WEDGE, [1, 2, 3, 4, 5], 1, 2, ['Line 2 is what a bisector means.', 'With no bisector, there’s no reason for those two angles to be equal.']),

  why(BACK, [2, 3], 'AD is perpendicular to BC, so it makes 90° on both sides.', ['Line 1 says that AD is perpendicular to BC.', 'Perpendicular lines make right angles, and all right angles are equal.'], ['CPCTC', 'That needs congruent triangles, and none are known yet.'], ['vertical angles', 'Those face each other across a crossing. These are side by side.'], [BIS, 'AD wasn’t given as a bisector.']),
  uses(BACK, [1, 2, 3, 4, 5], [1, 3, 4], ['AAS takes two pairs of angles and a pair of sides.', 'The angles are in lines 1 and 3, and the side in line 4. Line 2 was only needed for line 3.']),
  bad(BACK, 'circle', [1, 2, 3, 4, 5], 5, ['Triangles ABD and ACD are congruent', 'SSS'], ['Two pairs of angles and one pair of sides are known.', 'That’s AAS. SSS would need AB = AC, and that’s what’s to be proved.']),
  drop(BACK, [1, 2, 3, 4, 5], 1, 5, ['Lines 3 and 4 come from the right angles and the shared side.', 'Line 5 needs a second pair of angles. Without them, D could be nearer to B than to C.']),

  why(LONG, [1, 2, 3, 4], 'AC is the longest side of both right triangles, and AB = AD is a pair of legs.', ['Both triangles have a right angle, and AC is across from it in each.', 'So the longest sides match, and so does one pair of legs.'], ['SAS', 'The right angles aren’t between AC and AB. They’re across from AC.'], ['SSS', 'Only two pairs of sides are known.'], ['AAS', 'Only one pair of angles is known.']),
  uses(LONG, [1, 2, 3, 4], [1, 2, 3], ['HL takes right angles, equal longest sides, and one more pair of equal sides.', 'Those are lines 1, 3 and 2.']),
  bad(LONG, 'soon', [1, 2, 3, 4], 2, ['CB = CD', 'given'], ['The given pair is AB and AD.', 'CB = CD is true, but it comes out of the congruent triangles.']),
  next(LONG, [1, 2, 3, 4], 5, 'Those angles match in the two triangles, so they’re equal by CPCTC.', ['Line 4 gives every matching part of the two triangles.', 'B, C, A go with D, C, A.'], ['Angle BCA = angle DAC', 'BCA goes with DCA. Angle DAC is at the other end.'], ['AB = CD', 'AB goes with AD. CD goes with CB.'], ['BC = AC', 'BC is a leg, and AC is the longest side.']),

  why(SLIDE, [1, 2, 3], 'BE and EC make up BC, and CF and EC make up EF.', ['BE + EC runs from B to C.', 'CF + EC runs from E to F.'], ['given', 'What was given is BE = CF.'], ['CPCTC', 'That needs congruent triangles, and this is a step on the way there.'], [MID, 'No midpoint was given.']),
  uses(SLIDE, [3, 4, 5, 6, 7], [6], ['CPCTC needs one thing: that the triangles are congruent.', 'That’s line 4. The sides were only needed to get there.']),
  bad(SLIDE, 'part', [1, 4, 5, 6], 6, [null, null], ['SSS needs the whole sides, BC and EF.', 'BE and CF are only parts that stick out. EC has to be added to both first.']),
  gap(SLIDE, [6, 7, 8], 7, 'Those are corresponding angles for AB and DE, with BF crossing both.', ['Line 3 needs a pair of equal corresponding angles.', 'BF crosses AB at B and DE at E, so look at the angles there.'], ['Angle BAC = angle EDF', 'That’s true, but no line crosses both AB and DE there.'], ['Angle ACB = angle DFE', 'That’s true, but it would show that AC and DF are parallel.'], ['AB = DE', 'That’s true, but equal lengths don’t make lines parallel.']),
  drop(SLIDE, [1, 2, 3, 4, 5, 6], 1, 2, ['Line 2 adds EC to both sides of line 1.', 'Without line 1 there’s nothing to add it to.']),

  why(WIDE, [1, 2], 'In triangle ABC, those two angles face the sides AC and AB.', ['Line 1 has two equal sides of triangle ABC.', 'The angles that face them are equal too.'], ['sides across from equal angles', 'That runs the other way: from angles to sides.'], ['vertical angles', 'Those share a corner. These are at B and at C.'], ['CPCTC', 'No triangles are known to be congruent yet.']),
  next(WIDE, [2, 3, 4], 5, 'Both sums are 180°, and equal angles come off each.', ['Lines 2 and 3 both come to 180°.', 'Line 1 says that the parts taken off are equal, so what’s left is equal too.'], ['Angle ABD = angle ABC', 'They make 180°, so that would take two right angles.'], ['AD = AE', 'That’s what’s to be proved, and it needs triangles first.'], ['Angle ABC = 90°', 'Nothing gives the size of any angle here.']),
  uses(WIDE, [2, 3, 4, 5], [2, 3, 4], ['Line 4 takes the angles of the triangle off two straight lines.', 'It needs both straight lines, and that the two angles taken off are equal.']),
  gap(WIDE, [1, 2, 5, 6, 7], 5, 'It’s between AB and DB in one triangle, and between AC and EC in the other.', ['Line 5 uses SAS on triangles ABD and ACE. AB = AC and DB = EC are its sides.', 'It needs the angles between those sides, at B and at C.'], ['Angle DAB = angle EAC', 'That’s true, but it isn’t between the known sides, and it comes from the congruent triangles.'], ['Angle ADB = angle AEC', 'That’s true, but it isn’t between the known sides, and it comes from the congruent triangles.'], ['AD = AE', 'That’s the line to be proved.']),

  why(CROSS, [1, 2, 3], 'Both sums are 180°, so either can stand in for the other.', ['Lines 1 and 2 both come to 180°.', 'Two things equal to the same thing are equal to each other.'], ['angles across from equal sides', 'No sides are known to be equal.'], ['given', 'Only the crossing was given.'], ['angles of a triangle', 'There’s no triangle here.']),
  uses(CROSS, [1, 2, 3], [1, 2], ['Line 3 sets two sums equal.', 'Line 1 gives one of them, and line 2 the other.']),
  next(CROSS, [1, 2, 3], 4, 'Take angle CEB from both sides.', ['The same angle is on both sides of line 3.', 'Take it away from both.'], ['Angle AEC = angle CEB', 'They make 180° together, so that would take two right angles.'], ['Angle AEC + angle BED = 180°', 'They’re equal, and they needn’t be 90° each.'], ['AE = BE', 'Nothing here is about lengths.']),

  why(OUTSIDE, [1, 2, 3], 'Both sums are 180°, so either can stand in for the other.', ['Lines 1 and 2 both come to 180°.', 'Two things equal to the same thing are equal to each other.'], [STRAIGHT, 'The left side does. The right side is the angles of a triangle.'], ['angles across from equal sides', 'No equal sides are known.'], ['vertical angles', 'No two lines cross here with angles on both sides.']),
  bad(OUTSIDE, 'side', [2, 3, 4], 4, ['Angle ACD = angle ACB + angle BAC', null], ['Line 3 takes angle ACB from both sides of line 2.', 'What’s left on the right is ABC and BAC. Angle ACB is the one that went.']),
  uses(OUTSIDE, [1, 2, 3], [1, 2], ['Line 3 sets two sums equal, because both come to 180°.', 'Line 1 gives the angles of the triangle, and line 2 the straight line.']),
]

const SAY: Item[] = ([
  ['say-kite', fig('kite', 'AB |', 'AD |', 'BAC (', 'DAC ('), [['BC = DC', true, 'The triangles are congruent by SAS, and these match.'], ['Angle ABC = angle ADC', true, 'The triangles are congruent by SAS, and these match.'], ['AC bisects angle BCD', true, 'The two angles at C match in the congruent triangles.'], ['AB = BC', false, 'Nothing links those two sides.'], ['Angle ABC = 90°', false, 'No right angle is marked.'], ['AB is parallel to DC', false, 'Nothing gives equal alternate angles.']]],
  ['say-bow', fig('bow', 'AE |', 'EC |', 'EAB (', 'ECD ('), [['BE = DE', true, 'The triangles are congruent by ASA, and these match.'], ['AB = CD', true, 'The triangles are congruent by ASA, and these match.'], ['AB is parallel to DC', true, 'The marked angles are alternate angles, and they’re equal.'], ['AE = BE', false, 'Those are in one triangle, and nothing makes it isosceles.'], ['AC = BD', false, 'E halves both, but they may be different lengths.'], ['Angle AEB = 90°', false, 'No right angle is marked.']]],
  ['say-tent', fig('tent', 'AB |', 'AC |'), [['Angle ABC = angle ACB', true, 'They’re across from the equal sides.'], ['BD = CD', false, 'D is only somewhere on BC. Nothing says it’s in the middle.'], ['AD is perpendicular to BC', false, 'It looks so, but D could be anywhere on BC.'], ['Angle BAD = angle CAD', false, 'It looks so, but nothing says that AD bisects the angle.'], ['Angle ADB + angle ADC = 180°', true, 'B, D and C are on one line.']]],
  ['say-right', fig('tent', 'ADB #', 'BD |', 'DC |'), [['AB = AC', true, 'The triangles are congruent by SAS, with AD shared.'], ['Angle ADC = 90°', true, 'It makes a straight line with the marked right angle.'], ['Angle BAD = angle CAD', true, 'They match in the congruent triangles.'], ['AB = BC', false, 'The height can be anything, so the slanted sides can be too.'], ['AD = BD', false, 'The height and half of the base have nothing to do with each other.'], ['Angle BAC = 90°', false, 'That would take AD as long as BD.']]],
  ['say-cross', fig('cross'), [['Angle AEC = angle BED', true, 'They’re vertical angles.'], ['Angle AEC + angle AED = 180°', true, 'C, E and D are on one line.'], ['Angle AED = angle CEB', true, 'They’re vertical angles.'], ['AE = EB', false, 'E is only where the lines cross. It needn’t be in the middle.'], ['Angle AEC = angle AED', false, 'They make 180° together, so that would take two right angles.'], ['AB = CD', false, 'No lengths are marked.']]],
  ['say-parallel', fig('top', 'DE >', 'BC >'), [['Angle DAB = angle ABC', true, 'They’re alternate angles between parallel lines.'], ['Angle EAC = angle ACB', true, 'They’re alternate angles between parallel lines.'], ['AB = AC', false, 'No sides are marked equal.'], ['Angle DAB = angle EAC', false, 'Each matches a different angle of the triangle.'], ['Angle BAC = angle ABC', false, 'Nothing says that the triangle has equal angles.'], ['A is the midpoint of DE', false, 'D and E are only places on the line.']]],
] as readonly (readonly [string, Figure, readonly Claim[]])[]).map(([id, f, judge]) => ({ id, at: 2, kind: 'what the marks let you say', fig: f, tell: 'Go by the marks and by what’s on what, not by how long or how square things look.', ask: 'Which have to be true?', judge: judge.map(([a, b, c]): Claim => [`${a}.`, b, c]), how: ['Start from what’s marked, and see which triangles or lines that settles.'] }))

const NEED: Item[] = ([
  ['need-sas', fig('kite', 'AB |', 'AD |'), 'Triangles ABC and ADC share AC, and AB = AD.', 'Which one more fact makes them congruent by SAS?', ['The sides are AB with AC, and AD with AC.', 'SAS needs the angles between those, both at A.'], ['Angle BAC = angle DAC.', 'Those are between the two known sides.'], [['Angle BCA = angle DCA.', 'Those aren’t between the known sides. Two different triangles can fit that.'], ['CB = CD.', 'That would do it, but by SSS.'], ['Angle ABC = angle ADC.', 'Those aren’t between the known sides.']]],
  ['need-asa', fig('bow', 'EAB (', 'ECD ('), 'AC and BD cross at E, and angle EAB = angle ECD.', 'Which one more fact makes triangles AEB and CED congruent by ASA?', ['The angles at E match too, since they’re vertical.', 'ASA needs the sides between those two angles: from A to E, and from C to E.'], ['AE = CE.', 'Those sides are between the two known angles.'], [['AB = CD.', 'That would do it, but by AAS: those sides aren’t between the angles.'], ['BE = DE.', 'That would do it, but by AAS: those sides aren’t between the angles.'], ['Angle ABE = angle CDE.', 'Three pairs of angles only fix the shape, not the size.']]],
  ['need-hl', fig('tent', 'ADB #', 'ADC #'), 'AD is perpendicular to BC, so triangles ABD and ACD have right angles at D.', 'Which one more fact makes them congruent by HL?', ['HL needs the longest sides to match, and one pair of legs.', 'AD is a leg of both. The longest sides are across from D.'], ['AB = AC.', 'Those are the longest sides, and AD is a leg they share.'], [['BD = CD.', 'That would do it, but by SAS: the right angles are between the legs.'], ['Angle BAD = angle CAD.', 'That would do it, but by ASA.'], ['Angle ABD = angle ACD.', 'That would do it, but by AAS.']]],
  ['need-parallel', fig('slide'), 'Someone wants to show that AB is parallel to DE.', 'Which fact is enough?', ['BF crosses AB at B and DE at E.', 'Equal corresponding angles there make the lines parallel.'], ['Angle ABC = angle DEF.', 'Those are corresponding angles for AB and DE.'], [['Angle ACB = angle DFE.', 'That shows that AC is parallel to DF.'], ['AB = DE.', 'Equal lengths can point different ways.'], ['BE = CF.', 'That says how far apart things are along the line, not which way they lean.']]],
  ['need-aas', fig('wedge', 'ABD #', 'ACD #'), 'Angles ABD and ACD are right angles, and the triangles ABD and ACD share AD.', 'Which one more fact makes them congruent by AAS?', ['AAS needs two pairs of angles and a pair of sides that isn’t between them.', 'AD is the pair of sides. So a second pair of angles is missing.'], ['Angle BAD = angle CAD.', 'With the right angles, that’s two pairs, and AD isn’t between them.'], [['AB = AC.', 'That would do it, but by HL.'], ['BD = CD.', 'That would do it, but by HL.'], ['Angle BDC = 90°.', 'That’s the whole angle at D. It doesn’t say how the two triangles share it.']]],
  ['need-midpoint', fig('post', 'ACD #'), 'CD is perpendicular to AB, and someone wants to show that C is the midpoint of AB.', 'Which fact is enough?', ['C is on AB, so it’s the midpoint if AC = BC.', 'Look for what makes triangles ACD and BCD congruent.'], ['AD = BD.', 'Then the right triangles are congruent by HL, so AC = BC.'], [['CD = AC.', 'That’s about one of the triangles. BC could still be any length.'], ['Angle ACD = angle BCD.', 'Those are both 90° already.'], ['CD = CD.', 'That’s always true, and it leaves AC and BC free.']]],
] as readonly (readonly [string, Figure, string, string, readonly string[], Said, readonly Said[]])[]).map(([id, f, tell, ask, how, right, wrong]) => ({ id, at: 3, kind: 'the fact that’s missing', fig: f, tell, ask, how, four: [right, wrong[0], wrong[1], wrong[2]] }))

export const PROOF_MAKER: FullMaker = handmade('ma.s18.08',
  'Showing that something has to be true, one step at a time, with a reason for each.',
  'Every line of a proof is given, or follows from lines above it by a rule. So ask: which rule, and have I shown everything it needs? Those are the lines it uses directly. CPCTC is short for “corresponding parts of congruent triangles are congruent”. It only works once the triangles are proved congruent. Don’t trust how a figure looks.',
  [...led(ASKED, 'the reason for a line', ['kite-why4', 'bow-why4', 'bow-why5', 'medians-why6', 'wedge-why5', 'long-why4']), ...SAY, ...NEED])
