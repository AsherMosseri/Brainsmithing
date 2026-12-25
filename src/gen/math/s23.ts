// Strand 23: probability and counting. What the planner needs from the start;
// the problems, their pictures and the lessons' words are in later/chance, a
// file that loads with a session. Two of the skills are stories, with their
// frames in stories/.

import { lateAll } from './late.ts'
import { storySkill } from './story.ts'
import type { MathGenerator } from './types.ts'

const S2311 = storySkill({
  id: 'ma.s23.11', v: 1, softTime: [25, 45, 70],
  when: 'Working out what something comes to on average, over many tries.',
  idea: 'Multiply each result by its probability, and add those up. That’s the expected value: the average for each try over the long run. It doesn’t have to be a result that can really happen. A choice is better in the long run if its expected value is better, though any single try can still go either way.',
  kinds: [['points', 'counts'], ['costs'], ['which is better', 'what makes it even']],
})
const S2314 = storySkill({
  id: 'ma.s23.14', v: 1, softTime: [40, 60, 85],
  when: 'Working out how much a sign or an alert really tells you.',
  idea: 'Picture a round number of cases, like 1,000, and split them twice: first by what they really are, then by what the sign says. Then look only at the cases with the sign. When the thing itself is rare, even a good sign gives many false alarms, so a sign can be right far less often than it seems.',
  kinds: [['from counts'], ['two sources'], ['rare things', 'no sign']],
})

export const S23: readonly MathGenerator[] = [
  lateAll('ma.s23.01', 1, [14, 25, 40], [['one color', 'spinner', 'from 0 to 1'], ['numbered cards', 'not that color'], ['how many are there', 'how many to add', 'either color']]),
  lateAll('ma.s23.02', 1, [14, 28, 45], [['from results', 'how many to expect'], ['more than expected', 'from a sample to more'], ['two sets of tries', 'random digits', 'more tries']]),
  lateAll('ma.s23.03', 1, [18, 40, 45], [['one path', 'count the ends'], ['two dice', 'two paths'], ['three flips', 'missing branch', 'however it starts']]),
  lateAll('ma.s23.04', 1, [12, 25, 35], [['one of each'], ['can repeat', 'no repeats'], ['a rule for one place', 'yes or no for each', 'two lengths']]),
  lateAll('ma.s23.05', 1, [20, 25, 45], [['all in order', 'factorials'], ['fill the places', 'P(n, k)'], ['letters that repeat', 'work back']]),
  lateAll('ma.s23.06', 1, [20, 35, 50], [['every pair', 'C(n, k)'], ['choose a group', 'does order matter'], ['some from each', 'chance of a group', 'choose who’s left out']]),
  lateAll('ma.s23.07', 1, [22, 30, 45], [['separate things', 'put back'], ['not put back', 'one, then the other'], ['either order', 'are they independent', 'three in a row']]),
  lateAll('ma.s23.08', 1, [20, 25, 35], [['what’s left', 'two circles'], ['from a formula', 'from a table'], ['both, from the parts', 'dice, once you know the sum', 'back to the known one']]),
  lateAll('ma.s23.09', 1, [22, 30, 35], [['can’t both happen', 'two circles'], ['counted twice', 'from three chances'], ['find both', 'neither one', 'exactly one']]),
  lateAll('ma.s23.10', 1, [16, 45, 50], [['the opposite', 'not all of them'], ['at least one', 'at least one, kept out'], ['different chances', 'how many tries']]),
  S2311,
  lateAll('ma.s23.12', 1, [14, 32, 50], [['on a line', 'spinner'], ['a wait', 'one shape in another', 'two circles'], ['circle and square', 'rectangle in a circle', 'work back to a size']]),
  lateAll('ma.s23.13', 1, [25, 45, 65], [['how many orders', 'one exact order'], ['coin, exactly', 'exactly so many'], ['at least', 'to a percent', 'how many to expect']]),
  S2314,
  lateAll('ma.s23.15', 1, [25, 45, 60], [['one place fixed', 'side by side'], ['kept apart', 'must be in or out', 'share them out'], ['at least one each', 'at least one of a kind']]),
  lateAll('ma.s23.16', 1, [12, 25, 40], [['missing number', 'next row'], ['as combinations', 'a whole row'], ['expand a power', 'coins from a row', 'paths on a grid']]),
]
