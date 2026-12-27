// Longer questions in parts: geography and history.

import { UN_KEY, UN_MAP, VOTE_KEY, VOTE_MAP } from '../atlas.ts'
import { task, type TaskGroup } from './kit.ts'

export const GEOGRAPHY: TaskGroup = { title: 'Geography', of: [
  task({
    id: 'ages', title: 'A young country and an old one', facts: 'agegroups vital momentum', text: `
Two countries in 2022:
| | Niger | Japan
| Under 15 | 47% | 12%
| Over 64 | 3% | 29%
| Births per 1,000 | 42 | 6
| Deaths per 1,000 | 9 | 13
from: World Bank figures for 2022, rounded.
? Identify the country with the larger share of people under 15.
= The country’s name: Niger.
. Niger.
~ 47%. :: That’s the share. The part asks which country it belongs to.
? Describe the difference between the two countries in people over 64.
= Both countries, and which of them has more. The numbers make it easy to check.
. In Japan 29% of the people are over 64, and in Niger only 3% are.
~ Japan has a lot of old people. :: That’s one country. A difference needs the other one too.
~ Japan has more because people there live longer. :: That’s a reason. The part only asks what the difference is.
? Leaving aside people who move, explain why Japan’s population is falling.
= That deaths are higher than births, and that this makes the number go down.
. Out of each 1,000 people, 13 died in a year and 6 were born. More left than came, so the total shrinks.
~ Because so many people there are old. :: Close. That’s why there are many deaths. Say that there are more of them than births.
~ Because the birth rate is 6. :: Low by itself isn’t falling. Set it beside the deaths.
? Explain one thing that Japan may have to spend more on as its people get older. Use what you know.
= One thing, and how age leads to it.
. Hospitals and nurses, since old people are sick more often and stay longer.
~ Health care. :: It’s a good choice. Add why more old people means more of it.
~ Schools, so that children learn to help. :: With only 12% under 15, there are fewer children to teach.
? Explain why Niger is likely to go on growing for years, even if families there have fewer children than before.
= That so many people are still children, who’ll have children of their own. Or that births are so far above deaths that they could drop and still be higher.
. Nearly half of the people are under 15. Even with smaller families, that’s a huge number of new parents in the next 20 years.
~ Because the birth rate is high. :: The part asks what happens if it drops. How far could it drop and still be above the deaths?
~ Because there are many young people. :: Half of it. What will they do in ten or twenty years that adds people?
` }),
  task({
    id: 'crowded', title: 'Which country is more crowded?', facts: 'landuse nile dens', text: `
Two countries in 2022, and how many people there are for each square kilometer (km²):
| | Egypt | Bangladesh
| Of all land | 113 | 1,301
| Of farmland | About 3,600 | About 2,100
About 97% of Egypt’s people live along the Nile, on less than 5% of its land. Most of the rest is desert.
from: Worked out from World Bank figures for 2022. The line on the Nile is from NASA.
? Identify the country that’s more crowded, counting all of its land.
= The country’s name: Bangladesh.
. Bangladesh.
~ Egypt, because of the Nile. :: That’s the other way to count. Here it’s all the land, which is the first row.
? Identify the country with more people for each square kilometer of farmland.
= The country’s name: Egypt.
. Egypt.
~ Bangladesh, since it’s more crowded. :: It is over all its land. The second row counts only farmland.
? Describe what happens to both countries’ numbers when only farmland is counted.
= That both go up, and that Egypt’s goes up far more.
. Both go up. Egypt’s goes from 113 to about 3,600, over 30 times as much. Bangladesh’s doesn’t even double.
~ Egypt’s goes up. :: That’s one of the two. What does the other one do, and which changes more?
~ Egypt is mostly desert. :: That’s why. The part asks what the numbers do.
? Explain why the 113 for Egypt can mislead someone.
= That it shares the people out over land where hardly anyone lives.
. It counts the desert too. Most Egyptians live on a small part of the land, so around them it’s far more crowded than 113.
~ Because it’s an average. :: Go on: an average of what with what? The empty desert is in it.
~ Because it’s from 2022. :: A later year would have the same trouble. It’s the land that misleads.
? Explain one problem that can come from having so many people on so little farmland.
= One problem, and how the shortage of farmland leads to it.
. Egypt can’t grow enough for everyone, so it has to buy food from abroad and pay whatever it costs.
~ There isn’t enough space. :: Space for what? Name something people would go short of.
~ Food. :: That’s the right subject. What happens with food, and why?
? Explain why people for each square kilometer of farmland doesn’t tell you how much food a country can grow.
= Something else that changes how much a field gives, and how it does.
. It counts land, and not harvests. A field with water all year may give two or three crops, and a dry one gives one or none.
~ Some land is better. :: Better in what way? Name one thing, and say what it does to the harvest.
~ Some countries buy their food. :: That’s how they get it. The part asks about what they can grow.
` }),
  task({
    id: 'joined', title: 'Ten numbers along a coast', facts: 'un-west', atlas: UN_MAP, text: `
${UN_KEY}
Most of these countries were ruled from Europe until shortly before they joined. Liberia was already independent when the United Nations began in 1945.
from: The United Nations’ list of its members.
? Identify the year in which the most of them joined.
= The year 1960.
. 1960.
~ 60. :: That’s what the map prints. As an answer, a year needs all of its digits.
? Identify the country on this map that joined last.
= The country’s name: Guinea-Bissau.
. Guinea-Bissau, in 1974.
~ 1974. :: That’s when. The part asks which country.
~ Guinea. :: Guinea joined in 1958. Its neighbor has a longer name.
? Describe when most of them joined, and name one that doesn’t fit.
= What most of them share, with years, and at least one that doesn’t fit.
. Seven of the ten joined in just five years, from 1957 through 1961. Liberia was much earlier, and Guinea-Bissau much later.
~ Senegal is 1960, The Gambia is 1965, Guinea-Bissau is 1974. :: That reads the map aloud. What do most of the ten have in common?
~ They all joined at about the same time. :: Most did. 1945 and 1974 are a long way off, so say “most” and name one.
? Explain why Liberia’s year is so much earlier than the others.
= That it was a free country already in 1945, and the others weren’t yet.
. Liberia ruled itself in 1945, so it could join at the start. The others were still ruled from Europe and couldn’t.
~ Because it joined in 1945. :: That’s the year again. Why could it, when its neighbors couldn’t?
? Identify one thing this map can’t tell you about how these countries became independent.
= One thing about it that isn’t on the map.
. Whether people had to fight for it. The number looks the same after a war and after a vote.
~ It doesn’t tell you everything. :: Name one thing that’s missing.
~ How many people live there. :: It’s missing too, but the part asks about how they became independent.
` }),
  task({
    id: 'moving', title: 'Why people move', facts: 'stock remit', text: `
Many people leave one place to live in another, within a country or across a border. There’s no source here. Use anything you know, from any time or place.
? Name one thing that can push people out of a place.
= One thing that makes it hard to stay: no work, war, drought, high rent, unfair laws.
. A drought.
~ A better life. :: That’s what pulls them somewhere else. What made them want to go?
? Explain why people often go to one certain place, and not just anywhere.
= Something that place has, and how it draws people there.
. People go where they already know someone. A cousin can give them a bed and tell them who’s hiring.
~ Because it’s better there. :: Better in what way? Name one thing, and say how it draws people.
? Explain one way the place they leave can lose by it.
= A loss to the old place, tied to the people who are gone.
. The ones who go are often young and trained. If the only nurse leaves, the clinic closes for those who stay.
~ There are fewer people. :: That’s what leaving means. What goes wrong because of it?
~ The people who left are homesick. :: That’s a loss for them. The part asks about the place.
? Explain one way the place they leave can gain by it.
= A gain to the old place, and how it comes from people having left.
. Many send money home every month, and it pays for food, school and better houses there.
~ They earn more in the new place. :: That’s their gain. How does any of it get back home?
~ Less crowding. :: It could be. Say what gets easier for those who stay, such as finding work or a home.
` }),
] }

export const HISTORY: TaskGroup = { title: 'History', of: [
  task({
    id: 'mills', title: 'A law about children', facts: 'factoryact', text: `
What a British law of 1833 said about work in cloth mills:
| Under 9 | No work in most mills
| Ages 9 to 12 | 9 hours a day at most
| Ages 13 to 17 | 12 hours a day at most
| Under 18 | No work at night
| Checked by | Four inspectors
from: The Factory Act of 1833, in short, in our own words.
? Identify the youngest age at which most mills could still hire a child.
= Nine.
. 9.
~ Under 9. :: Those were the ones who couldn’t be hired. The next age up is the answer.
? Describe one difference between the rules for a child of 10 and for one of 15.
= Both ages, and one rule that wasn’t the same.
. A child of 10 could work 9 hours a day at most, and one of 15 could work 12.
~ The 10-year-old had it easier. :: In what? Give the hours for each.
~ Neither could work at night. :: That’s the same for both. The part asks for a difference.
? Explain what the law suggests about the mills before 1833.
= Something that must have been going on, and which rule points to it.
. Children under 9 were probably working in them. Nobody needs a law against something that isn’t happening.
~ Things were bad. :: What was? Pick one rule, and ask what it was meant to stop.
~ That children had to work 9 hours a day. :: That’s the new limit. Before it, there was a reason to set one.
? Explain why a mill owner might have been against this law.
= Something an owner stood to lose, and how the law would cause it.
. Children were paid less than adults. With shorter hours for them, an owner would have to hire more people and pay more.
~ Because owners were greedy. :: It names no cost. What would the law make them pay for, or do without?
? Explain why passing the law might not have been enough to change the mills.
= A weak spot in it, and what could happen because of that.
. Four inspectors couldn’t watch every mill in the country, so an owner could break the rules and not be caught.
~ There were only four inspectors. :: You’ve found it. Now say what that let the owners do.
~ People don’t like to obey laws. :: True of any law. Look for what’s weak in this one.
? Identify one other source that would help you find out if the law was obeyed.
= A source that would show what really happened in the mills after 1833.
. The inspectors’ own reports from the years after.
~ A book about factories. :: Which book, and from when? Name a source that could have seen it.
~ The law itself. :: It says what should happen. You need something that shows what did.
` }),
  task({
    id: 'kadesh', title: 'Two kings, one battle', facts: 'kadesh', text: `
Around 1274 BC, the armies of Egypt and of the Hittites met at Kadesh. Egypt’s king had the battle carved on temple walls as a great win. Hittite records say that Egypt’s king left in defeat. The Hittites kept the town. About fifteen years later, the two sides made a treaty of peace, with much the same terms for both. Copies of it have been found from each side.
from: What historians know of the two records and the treaty, in our own words.
? Identify one thing that both sides’ records agree on.
= Something that both would have to say: that there was a battle, where, or between whom.
. That their armies fought each other at Kadesh.
~ That they won. :: Each says that its own side won, so there they disagree.
? Explain why a king might record a win, even if the battle had no clear winner.
= Something the king would gain, and how the record would help to get it.
. A king who loses looks weak. A story of victory on a wall tells people at home that their king is strong and safe to follow.
~ To lie to people. :: That’s what it would be. What would the king get out of it?
~ Because it’s biased. :: Say which way it leans, and why this maker would want that.
? Explain how the treaty helps you to judge the two records.
= What the treaty shows, and what that says about who won.
. A side that had really won would have little reason to make peace as an equal. So the treaty points to a draw.
~ It shows that they made peace. :: It does. Now, what does making peace as equals tell you about the battle?
~ It’s from fifteen years later, so it can’t help. :: It’s weak proof, and that’s worth saying. What does it still make more likely?
? Identify one thing about the battle that neither record is likely to tell you.
= Something a king would leave out, or couldn’t know.
. How many of its own soldiers each side lost.
~ Who won. :: Both tell you that. They only tell you two different things.
? Make a claim about how the battle ended. Back it up with one thing told here, other than the treaty.
= A side taken, one thing that’s told here, and how the two fit. Who kept the town would do, or that both sides claim the win.
. Neither side won clearly. Both sides’ records claim it, and that would be hard to do if one army had been crushed.
~ I think it was a draw. :: That’s a claim. What told here makes you think so?
~ Egypt won, because its king said so. :: The Hittite records say the opposite. What’s told here that isn’t a boast from either side?
` }),
  task({
    id: 'votes', title: 'Eleven states, and when women could vote', facts: 'votes-west us19', atlas: VOTE_MAP, text: `
${VOTE_KEY}
From 1920 on, no state could turn a voter away for being a woman. That was a change to the Constitution. Other laws still kept many people from voting, most of all because of race.
from: The National Park Service, and the National Archives.
? Identify the place on this map that came first.
= Its name: Wyoming. It was still a territory in 1869, and a state from 1890.
. Wyoming.
~ Colorado, in 93. :: That’s 1893. The 69 is earlier still.
? Identify the state on this map where women had to wait for the change to the Constitution.
= The state’s name: New Mexico.
. New Mexico. Its year is 1920.
~ 1920. :: That’s the year. Which state has it?
? Describe the pattern on the map.
= Where the early ones are and where the later ones are, with a state or two named.
. The four earliest are together in the inland West: Wyoming, Colorado, Utah and Idaho. The coast came later, from 1910 to 1912.
~ Wyoming was first and New Mexico was last. :: Those are the two ends. What about the nine in between, and where they lie?
~ It spread because people talked to each other. :: That’s a guess at a reason. First say what the map shows.
? Explain one reason why a state might do this soon after its neighbor did.
= Something that crosses from one state to the next, and how it helps.
. People could look next door and see that nothing terrible had happened, so it was harder to argue against.
~ To copy them. :: Why would they want to? Say what seeing it next door does to people’s minds, or to the campaign.
? Explain why a year on this map doesn’t mean that every woman in the state could vote from then on.
= A group or a rule that still kept some women out, and that the year doesn’t show it.
. The year is for women in general. Laws aimed at people by race could still turn a woman away, and many Native women weren’t even counted as citizens.
~ Some women didn’t want to. :: That’s about choosing not to. The part asks who couldn’t.
~ Because of other laws. :: That’s where to look. Which people did they keep out?
` }),
  task({
    id: 'registered', title: 'Before and after 1965', facts: 'reg vra', text: `
Percent of adults who were registered to vote:
| | 1965 | 1988
| Mississippi, Black | 6.7 | 74.2
| Mississippi, white | 69.9 | 80.5
| Alabama, Black | 19.3 | 68.4
| Alabama, white | 69.2 | 75.0
In March 1965, some states made people pass a test before they could sign up to vote. A local official chose the questions and judged the answers. That August, a new law stopped the tests in places like these two states, and sent people to sign voters up. The ban went nationwide in 1970, and was made permanent in 1975.
from: Figures from the Department of Justice. The National Archives, and a report written for Congress, on the law.
? Identify the group with the lowest share in 1965.
= The state and the group: Black adults in Mississippi.
. Black adults in Mississippi.
~ Mississippi. :: There are two rows for it. Which one?
? Describe how the gap between Black and white adults in Mississippi changed.
= That the gap got much smaller, with something from both years.
. It almost closed. In 1965 it was about 63 points, and in 1988 it was about 6.
~ More Black adults were registered in 1988. :: True, and that’s one of the two groups. A gap is between them.
~ It went from 6.7 to 74.2. :: Those are both for Black adults. Set each beside the white adults of the same year.
? Explain how a test before voting could be used to keep out only some people.
= How it could be made unequal: in the questions, in the marking, or in who’d been taught to read.
. One official did it all. So one person could get an easy question, and another could get one that nobody could pass.
~ It was unfair. :: How? Say what the person giving the test could do.
~ Some people couldn’t read. :: Close. Why was that truer of one group, or why were some let through anyway?
? Explain how the law of August 1965 could have led to the change in the table.
= Something the law did, and how that puts more people on the list.
. It stopped the tests there, so an official couldn’t turn people away with one anymore, and those who’d been kept out could sign up.
~ The law gave people the right to vote. :: They had it on paper already. What did this law stop, or start?
? Explain why the table by itself doesn’t prove that the law did it.
= That something else in those 23 years could have done it, or helped.
. It only has two years, 23 apart. Other things changed too, such as big drives to sign people up.
~ Because it’s only a table. :: What’s missing from it? Think of what else happened between the two years.
? Identify one thing about voting that these numbers don’t tell you.
= Something they leave out, such as how many people went and voted.
. How many of those who were registered really voted.
~ They don’t tell you enough. :: Name one thing that you’d still want to know.
` }),
  task({
    id: 'invention', title: 'Something that changed daily life', facts: 'gutenberg hands', text: `
Pick one thing that changed how people lived: a machine, a medicine, a road, a law. There’s no source here. Use one that you know something about. The answers shown later use the printing press.
? Name it, and say about when it came into use.
= The thing, and a time. A century is close enough.
. Printing with metal type, in Europe around 1450.
~ The printing press. :: That’s the thing. Add when.
~ A long time ago. :: About when? “In the 1400s” would do.
? Describe how things were before it.
= What people did, or had to do without, before it came.
. Books were copied by hand, a page at a time, by people trained to do it.
~ It was much harder. :: How was it done? Say what someone would have seen.
~ They didn’t have it. :: So what did they do in its place?
? Explain one change it brought, and how it brought it.
= A change in how people lived, and the step that leads to it.
. A printer could make hundreds of copies in the time of one. So books got cheaper, and more people could own one.
~ It changed the world. :: In what way? Pick one thing that was different the next year, or the next century.
~ More people could read. :: That’s a change. What did the invention do that led to it?
? Explain why it was no help, or did harm, to one group of people.
= One group, and what about the thing left them out or hurt them.
. People who couldn’t read. A cheap book is no use to you until somebody teaches you, or reads it aloud.
~ Poor people. :: Maybe. Say what about it left them out: the price, the place, the skill it took?
~ Nobody, since it was good for everyone. :: Look for whoever did the old job, or couldn’t get the new thing.
` }),
] }
