// Freedom on paper and in fact: three revolutions, the U.S. Constitution as a
// machine, ending slavery and what came after, and votes for women.

import { good, opt, skill, usd, type Unit } from '../../plain/kit.ts'
import { whole } from '../help.ts'

/** The year the law opened the vote for the national parliament to women in general, from the Inter-Parliamentary Union's list. */
const VOTED = [['New Zealand', 1893], ['Finland', 1906], ['Norway', 1913], ['Denmark', 1915], ['Germany', 1918], ['United States', 1920], ['Brazil', 1932], ['Philippines', 1937], ['France', 1944], ['Italy', 1945], ['Argentina', 1947], ['India', 1950], ['Ghana', 1954], ['Egypt', 1956], ['Kenya', 1963], ['Switzerland', 1971]] as const
/** Still under British rule until shortly before women won the vote, when most men had none either. */
const RULED: readonly string[] = ['India', 'Ghana', 'Kenya']

export const FREEDOM: Unit = { title: 'Freedom, on paper and in fact', skills: [
  skill({
    id: 'hist.revolutions', title: 'Three revolutions, one idea', facts: 'declaration lafayette estates haiti decree94 debt own',
    idea: 'Three revolutions in under thirty years ran on one idea: nobody is born with the right to rule over others. America said it in 1776. Helping America deepened France’s debts, and in 1789 France had a revolution of its own, with a declaration of rights that borrowed from America’s. In Haiti, then a French colony, enslaved people took those words at their meaning. They rose in 1791. By 1804 they had beaten Napoleon’s army and made a country.',
    hint: 'Ask what each one promised, and who was left out of it.',
    example: `| America, 1776 | “All men are created equal.” Slavery goes on
| France, 1789 | “Free and equal in rights.” Slavery goes on in its colonies
| Haiti, 1791 | Enslaved people free themselves
| France, 1794 | Ends slavery in its colonies
| France, 1802 | Brings it back. Haiti fights on, and wins
> The words were the same. The question was always who they covered.
> Haiti is the one where the people left out made the revolution.`,
    make: {
      predict: [
        ['two-counts', (r) => {
          const sizes = [r.int(20, 32) * 10, r.int(20, 32) * 10, r.int(45, 65) * 10], yes = r.pick([[true, true, false], [false, false, true], [true, false, true], [false, true, true], [true, false, false], [true, true, false], [false, false, true]])
          const names = ['The clergy', 'The nobles', 'Everyone else'], groups = yes.filter(Boolean).length >= 2
          let ayes = sizes.reduce((s, n, i) => s + (yes[i] ? n : 0), 0), noes = sizes[0] + sizes[1] + sizes[2] - ayes
          if (ayes === noes) { sizes[2] += 10; if (yes[2]) ayes += 10; else noes += 10 }
          const heads = ayes > noes, right = groups && heads ? 0 : groups ? 1 : heads ? 2 : 3, note = `By group it’s ${yes.filter(Boolean).length} to ${3 - yes.filter(Boolean).length}. By person it’s ${ayes} to ${noes}.`
          return {
            scene: { rows: [['An assembly', 'Seats', 'The new law'], ...names.map((n, i) => [n, String(sizes[i]), yes[i] ? 'All for it' : 'All against'])] }, ask: 'You can count one vote a group, or one vote a person. When does the law pass?',
            options: ['Either way', 'Only by group', 'Only by person', 'Neither way'].map((t, i) => (i === right ? good(t) : opt(t, `Count it both ways: groups for and against, then people.`))),
            then: note, why: 'The votes are the same. The rule for counting decides. In France in 1789, that was the first big fight.',
          }
        }],
      ],
    },
    items: `
@all left-out declaration own
In 1776 the American Declaration of Independence said that all men are created equal.
? Who was left out in practice?
= People held in slavery
= Women
- Men who owned land ~ They ran the new states, and most of them could vote.
= Native Americans
> People left out kept quoting that sentence. It was used against slavery, and in 1848 by women asking to vote.
@predict bill estates
France spends heavily to help America beat Britain. America wins.
? What does that do for France’s king?
= Deepens the debts that force a crisis
- Makes France rich on American trade ~ Trade didn’t come close to paying it back.
- Makes the king safer than before ~ An empty treasury did the opposite.
< By 1788 the money was gone. The king had to call an assembly, and it soon made itself the National Assembly.
> The debt had other causes too: old wars, and nobles and clergy who paid hardly any tax.
@order haiti haiti decree94 debt
? Put the story of Haiti in order.
+ Enslaved people rise up in the French colony
+ France declares slavery ended in its colonies
+ Napoleon sends an army to bring it back
+ Haiti beats that army and declares itself free
+ France demands money for its loss
> The people who had been property were made to pay for themselves.
@wrong pay debt
In 1825 France said it would accept Haiti’s independence, for 150 million francs.
? Which line about that is wrong?
- The money was meant for people who had lost their plantations. ~ Yes, for French colonists and their families.
- It was at least ten times what Haiti took in in a year. ~ Yes. Haiti had to borrow to pay.
= Haiti owed it for help that France had given.
- Loans for it were still being paid off almost a hundred years later. ~ Yes, into the 1920s at least.
> Winning the war wasn’t the end of it. A new country with a huge debt starts far behind.
@sure welcome haiti
? The United States was quick to welcome Haiti as another free country.
= false
> It took until 1862. Slaveholders in the American South didn’t want the people they held to hear about it.
@choose shared declaration lafayette own
? What did all three revolutions share?
= The claim that no one is born to rule over others
- An end to slavery within a year or two ~ In the United States it went on until 1865.
- A king who stayed on with fewer powers ~ America dropped its king, and France put one to death.
- Help from the French army and navy ~ America had it. Haiti had to fight it.
> The idea traveled fast, in print and on ships. Each place read it in its own way.`,
  }),
  skill({
    id: 'hist.constitution', title: 'Who can stop whom?', facts: 'checks override amend marbury own',
    idea: 'The people who wrote the U.S. Constitution had just got rid of a king. So they built a machine in which nobody can do much alone. Congress passes a law. The president can veto it. Congress can still make it law, with two-thirds of each house. Courts can strike it down if it breaks the Constitution. The president picks the judges, and the Senate says yes or no. It’s slow, and that’s partly the point.',
    hint: 'For every power, look for the one who can say no.',
    example: `| Congress | Passes laws. Can remove a president or a judge
| The president | Can veto laws. Picks judges
| The courts | Can strike down a law or an order
| The states | Three-fourths of them have to agree to change the Constitution
> Each one needs another to get things done, and each can get in another’s way.
> Nobody on the list has the last word on everything.`,
    make: {
      number: [
        whole('override', 'votes', (r) => {
          const house = r.bool(0.7), n = house ? r.int(405, 435) : r.int(88, 100), need = Math.ceil(2 * n / 3)
          return { scene: { text: [`The president vetoes a bill. The ${house ? 'House' : 'Senate'} votes again, and ${n} members vote.`] }, ask: `What’s the fewest yes votes the ${house ? 'House' : 'Senate'} needs to override the veto?`, value: need, slips: [[Math.floor(n / 2) + 1, 'That’s a plain majority. To override, it takes two-thirds.'], [n % 3 ? need - 1 : 0, `That’s just under two-thirds of ${n}. Round up.`], [Math.ceil(3 * n / 4), 'Three-fourths is for the states, on an amendment.']], why: `Two-thirds of ${n} is ${n % 3 ? `about ${(2 * n / 3).toFixed(1)}, so it takes ${need}` : need}. ${n - need + 1} members can keep the veto standing.` }
        }),
        whole('states', 'states', (r) => {
          const yes = r.int(12, 36)
          return { scene: { text: [`Congress has proposed an amendment. ${yes} of the 50 states have said yes so far.`] }, ask: 'How many more states does it need?', value: 38 - yes, slips: [[26 - yes, 'It takes three-fourths of the states, not half.'], [34 - yes, 'Two-thirds is for Congress. The states need three-fourths.'], [37 - yes, 'Three-fourths of 50 is 37.5, so round up.']], why: `Three-fourths of 50 is 37.5, so it takes 38. 38 − ${yes} = ${38 - yes}. Changing the rules is meant to be harder than using them.` }
        }),
      ],
      predict: [
        ['becomes-law', (r) => {
          const vote = (n: number, share: number): [number, number] => { const y = Math.round(n * share); return [y, n - y] }, how = r.pick(['signs', 'overridden', 'overridden', 'house-short', 'senate-short', 'fails'] as const)
          const h1 = vote(r.int(400, 435), r.int(54, 64) / 100), s1 = vote(r.int(92, 100), (how === 'fails' ? r.int(36, 46) : r.int(54, 64)) / 100), h2 = vote(r.int(400, 435), (how === 'house-short' ? r.int(56, 64) : r.int(69, 76)) / 100), s2 = vote(r.int(92, 100), (how === 'senate-short' ? r.int(55, 63) : r.int(70, 78)) / 100)
          const row = (name: string, [y, n]: [number, number]) => [name, `${y} yes, ${n} no`], law = how === 'signs' || how === 'overridden'
          const rows = [row('House', h1), row('Senate', s1), ...(how === 'fails' ? [] : how === 'signs' ? [['President', 'Signs it']] : [['President', 'Vetoes it'], row('House again', h2), row('Senate again', s2)])]
          const where = { signs: 'Both houses passed it, and the president signed.', overridden: 'Both houses got to two-thirds the second time, so the veto doesn’t hold.', 'house-short': 'The House fell short of two-thirds, so the veto holds.', 'senate-short': 'The Senate fell short of two-thirds, so the veto holds.', fails: 'The Senate voted it down, so it never reached the president.' }[how]
          return { scene: { text: ['A bill goes through Washington.'], rows }, ask: 'Does it become law?', options: [law ? good('Yes') : opt('Yes', 'Look at each vote. After a veto, both houses need two-thirds.'), law ? opt('No', how === 'signs' ? 'Look for anyone who said no and could make it stick.' : 'Look at the second votes. Are they two-thirds?') : good('No')], then: where, why: 'A bill has many places to stop and only a few ways through. Follow it one step at a time.' }
        }],
      ],
    },
    items: `
@all judge checks
The president wants to put a new judge on the Supreme Court.
? Who can say no?
= The Senate
- The House ~ It has no vote on judges.
- The judges who are already there ~ They have no say in who joins them.
- The governors ~ They run states, and have no part in this.
> One picks, and another agrees. That way neither can fill the courts alone.
@choose strike marbury checks
Congress passes a law and the president signs it. Someone it hurts says that it breaks the Constitution.
? Who can strike the law down?
= The courts, in a case
- A governor who won’t obey it ~ A governor can take it to court, like others.
- The president, by a veto now ~ The time for that was before signing.
- The people, by a national vote ~ There’s no such vote. They can elect others to repeal it.
> The Constitution doesn’t say it in so many words. The Supreme Court claimed that power in 1803, and it has held.
@wrong alone checks
? Which of these can’t happen?
- The Senate turns down the president’s pick for a judge. ~ It can, and it has.
- Congress removes a president from office. ~ It can. The House charges, and the Senate decides.
- A court stops an order from the president. ~ It can, if the order breaks the law.
= The president makes a law when Congress won’t pass it.
> A president can give orders to the government’s own offices. A new law needs Congress.
@order road override checks
? A bill the president doesn’t like becomes law anyway. Put the steps in order.
+ The House and the Senate pass the same bill
+ The president sends it back with a veto
+ Two-thirds of each house vote for it again
+ It’s law, with no signature
+ Someone goes to court to challenge it
> It’s rare. Two-thirds of both houses don’t agree on much.
@sure half override
? Once the president has vetoed a bill, 51 senators out of 100 are enough to pass it over the veto.
= false
> It takes two-thirds of those who vote, in the Senate and in the House as well. With all 100 there, that’s 67.`,
  }),
  skill({
    id: 'hist.abolition', title: 'Ending slavery, and after', facts: 'abolish33 comp amend13 brazil share vra haiti own',
    idea: 'Slavery is very old, and people fought it wherever it was. Pressure from many sides ended it: revolts like Haiti’s, people who escaped and told what they’d seen, campaigners, and in the United States a civil war.\n- Britain’s colonies ended it in the 1830s.\n- The U.S. did in 1865.\n- Brazil did in 1888.\nThen came the next question: free, and with what? Mostly no land, no pay for the stolen years, and new rules to hold them where they were.',
    hint: 'Ask what freed people had the day after, and who still held the land.',
    example: `| Britain, 1833 | £20 million, for the owners
| The U.S., 1865 | The 13th Amendment ends slavery
| 1868 | The 14th: citizens, with equal protection
| 1870 | The 15th: no vote refused over race. Women still have none in most places
| Then | Taxes and tests at the polls, for most of a century
> In Britain’s colonies the freed people got no money, and most had to go on working unpaid until 1838.
> A law can end slavery in a day. What slavery had taken stays taken.`,
    make: {
      number: [
        whole('year-end', '$', (r) => {
          const crop = r.int(8, 20) * 20, half = crop / 2, seed = r.int(2, 6) * 10, more = r.pick([10, 20, 30, 50, 60]), food = half - seed + more, owed = seed + food, pct = r.pick([10, 20]), start = Math.ceil(owed / 10) * 10, total = start * (100 + pct) / 100
          return { scene: { text: ['1875. A freed family farms a landlord’s field for half of the crop.'], rows: [['The crop sells for', usd(crop)], ['Landlord’s half', usd(half)], ['Owed at the store', `${usd(start)}, for seed and food`], ['The store adds', `${pct}%`]] }, ask: 'After a year’s work, how much does the family still owe?', value: total - half, slips: [[start - half, `The store’s ${pct}% comes on top.`], [total, 'They can pay part of it with their half of the crop.'], [total - crop, 'Only half of the crop is theirs.']], why: `They owe ${usd(start)} and ${pct}%, or ${usd(total)}. Their half is ${usd(half)}. So next year starts ${usd(total - half)} behind.`, look: 'Work out the whole debt first. Then take off the family’s half.' }
        }),
      ],
    },
    items: `
@all stuck share own
In the 1870s a freed family has no land, tools or money. A landlord offers a field for half of the crop, and seed on credit from one store.
? What makes it hard to get ahead?
= The store sets its own prices
= What’s owed at harvest carries over to next year
- They still belonged to the landlord by law ~ That had ended in 1865. The debt did much of the same work.
= In some places it was a crime to leave while in debt
> Nobody has to be owned for a system to hold them. Being free to go means little if you owe too much to leave.
@wrong act abolish33 comp
In 1833 Britain passed a law to end slavery in its colonies.
? Which line about it is wrong?
- The former owners were paid £20 million. ~ They were. It was an enormous sum for the time.
= The freed people were paid for their years of work.
- Most of them had to go on working without pay for years. ~ Yes. It was called apprenticeship.
- Full freedom came in 1838. ~ Yes, five years after the law.
> Look at who gets paid, and you see who a law thinks was harmed.
@order us amend13 vra
? Put this chain in order.
+ An amendment ends slavery in the United States
+ Another makes freed people citizens
+ A third says no one can lose the vote over race
+ Southern states bring in voting taxes and tests
+ The Voting Rights Act bans the tests
> From the third step to the last took 95 years.
@sure everywhere brazil haiti
? The American Civil War ended slavery in all of the Americas.
= false
> Haiti had ended it more than 60 years before. Brazil, the last, ended it in 1888.
@choose paper vra amend13
The 15th Amendment says that no one can be refused a vote because of race. Soon many states asked for a tax, or a reading test, before you could vote.
? What does that show?
= A right on paper can be blocked in practice
- The amendment had been taken back ~ It never was. It’s still there.
- Few freed people wanted to vote ~ They voted in large numbers, until they were stopped.
- The tests were the same for everyone ~ The people giving them decided who passed.
> None of those rules said “race”. They didn’t need to.`,
  }),
  skill({
    id: 'hist.votes', title: 'Votes for women', facts: 'suffrage ruled nz us19 states12 uk18 swiss seneca own',
    idea: 'In 1893 New Zealand became the first self-governing country where all women could vote. Switzerland took until 1971. Why so far apart? The people who had the vote had to agree to share it. So campaigners spent decades on petitions, marches and one state at a time. And “women got the vote” can hide a catch. Britain’s first law, in 1918, left out women under 30. In the American South, most Black women were kept from voting until 1965.',
    hint: 'Ask who had to say yes, and which women were left out.',
    example: `| 1848 | A meeting at Seneca Falls asks for the vote
| By 1912 | Women can vote in nine western states
| 1920 | Tennessee is the 36th state to say yes
| 1965 | The Voting Rights Act
> From the first big meeting to a yes took 72 years.
> Thirty-six was three-fourths of the 48 states of the time.`,
    make: {
      all: [
        ['by-then', (r) => {
          for (;;) {
            const five = r.shuffle(VOTED).slice(0, 5).sort((a, b) => a[0].localeCompare(b[0])), at = r.pick([1910, 1919, 1930, 1940, 1946, 1955]), n = five.filter(([, y]) => y <= at).length
            if (n < 1 || n > 4) continue
            return { scene: { text: ['The year the law opened voting for the national parliament to women in general. Some were still kept away.'], rows: five.map(([c, y]) => [c, String(y)]) }, ask: `It’s the end of ${at}. In which of these has the law already opened voting to women?`, options: five.map(([c, y]) => (y <= at ? good(c) : opt(c, `Not until ${y}.`))), why: 'Rich countries and old democracies weren’t always early. Switzerland took until 1971.' }
          }
        }],
      ],
      number: [
        whole('wait', 'years', (r) => {
          const [a, b] = r.shuffle(VOTED).slice(0, 2).sort((x, y) => x[1] - y[1]), the = (c: string) => (/^(United|Philip)/.test(c) ? `the ${c}` : c)
          return { scene: { text: ['The year the law opened voting for the national parliament to women in general. Some were still kept away.'], rows: [[a[0], String(a[1])], [b[0], String(b[1])]] }, ask: `A girl is born in ${the(b[0])} the year women win the vote in ${the(a[0])}. How old does the girl turn the year they win it in ${the(b[0])}?`, value: b[1] - a[1], slips: [], why: `${b[1]} − ${a[1]} = ${b[1] - a[1]}. ${RULED.includes(b[0]) ? 'When and where you’re born decides a lot. Under foreign rule, most men were waiting too.' : b[1] - a[1] > 40 ? 'That’s most of a working life.' : 'A border can decide what you’re allowed to do.'}` }
        }),
      ],
    },
    items: `
@predict swiss swiss
It’s 1959. In Switzerland only men can vote, and big changes go to a vote of all of them. They’re asked: should women vote too?
? What do they say?
= No
- Yes, by a little ~ Not that time. It took another twelve years.
- Yes, nearly all of them ~ Not that time. Two out of three said so in 1971.
< They turned it down. In 1971 they were asked again, and about two-thirds said yes.
> Swiss men got to vote on almost everything. So they, and only they, had the power to say no.
@wrong catch uk18 us19
? Which line is wrong?
- In 1918 British women had to be at least 30 to vote. ~ Yes, and meet other rules as well.
- In 1918 British men could vote at 21. ~ They could.
- Britain gave women the same terms as men in 1928. ~ Yes, ten years later.
= From 1920 on, every grown woman in the United States could vote.
> State laws went on keeping many away, Black women in the South most of all, for decades.
@all slow own
? What made it slow?
= Those who had the vote had to agree to share it
- Women hadn’t asked for it ~ They’d been asking for decades, out loud and in writing.
= Each country, and often each state, had to be won one at a time
- Counting women’s votes was too hard ~ It’s the same as counting anyone’s.
> It’s a riddle with no quick answer: how do you change a rule that you have no vote on?
@sure rich suffrage own
? The countries with the oldest parliaments were the first to let women vote.
= false
> New Zealand and Finland were well ahead of Britain, whose Parliament is centuries older. France took until 1944.
@order amendment us19 states12
? Put the American story in order.
+ A few western states let women vote
+ Congress sends an amendment to the states
+ Tennessee is the last one needed
+ Women all over the country vote for a president
+ A law stops states from keeping Black women away
> Each win made the next one easier to ask for.
@choose west states12 own
By 1912 women could vote in nine western states.
? How did that help women in the other states?
= Part of Congress now answered to women voters
- Women from the East moved west to vote ~ A few may have. That wouldn’t change the law back home.
- It forced the other states to follow ~ States could go on saying no, and many did.
- It showed that women vote as one ~ They didn’t, any more than men do.
> People in Congress listen hardest to those who can vote them out.`,
  }),
] }
