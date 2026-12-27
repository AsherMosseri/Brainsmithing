// Longer questions in parts: economics and science.

import { task, type TaskGroup } from './kit.ts'

export const ECONOMICS: TaskGroup = { title: 'Economics', of: [
  task({
    id: 'gold', title: 'A king with a ton of gold', facts: 'gold', text: `
In 1324 Mansa Musa, the ruler of Mali, came through Cairo with about a ton of gold. The visitors spent it and gave it away. About twelve years later, a writer in Cairo noted what one gold coin was worth in silver ones:
| Before the visit | 25 or more
| Since the visit | 22 or less
from: Al-Umari, writing in Cairo, in our own words.
? Describe what happened to the value of gold in Cairo.
= That it fell, with both numbers.
. A gold coin went from 25 silver coins or more to 22 or less.
~ It changed. :: Which way, and by how much?
~ It fell because there was more gold. :: The reason is right, and it’s for the next part. This one wants the change.
? Explain why it happened.
= That there was suddenly more gold around, and that this makes each piece worth less.
. There was suddenly a lot of gold in the city. When something is easy to get, people give less for it.
~ Because Mansa Musa came to Cairo. :: That started it. What did the visit do to the amount of gold?
~ Because there was more gold. :: Nearly. Why does more of a thing make it worth less?
? Explain who in Cairo could have been hurt by it.
= One group, and how cheaper gold costs them something.
. Someone who had saved in gold. The same coins now bought less than they had the year before.
~ Everyone. :: Not quite. Someone who owed gold may have been glad. Pick one group, and say how it lost.
~ Rich people. :: Which of them? It’s the ones whose savings were in gold.
? Explain one reason to be careful with the writer’s numbers.
= Something about how or when they were written down, and what it could do to them.
. They were written about twelve years later. By then people may have remembered the old price as higher than it was.
~ They could be wrong. :: Any number could. What about these makes it more likely?
` }),
  task({
    id: 'umbrellas', title: 'Umbrellas in the rain', facts: 'market own', text: `
A made-up town. How many umbrellas people would buy in a day, and how many sellers would bring, at each price:
| Price | Buy | Bring
| $4 | 90 | 30
| $6 | 70 | 50
| $8 | 60 | 60
| $10 | 45 | 75
| $12 | 30 | 90
? Identify the price at which buyers want just as many as sellers bring.
= $8.
. $8.
~ 60. :: That’s how many. The part asks for the price.
? At $4, identify how many buyers would go home without an umbrella.
= The gap between 90 and 30: 60.
. 60.
~ 90. :: That’s how many want one. Thirty of them get one.
? Describe what happens to each of the two columns as the price goes up.
= Both: people buy fewer, and sellers bring more.
. The higher the price, the fewer people buy and the more the sellers bring.
~ People buy fewer. :: That’s one column. What does the other one do?
? Explain why sellers bring more when the price is higher.
= That each one earns them more, so it’s worth more of their time or money.
. At $12 an umbrella earns more than at $4, so it pays to buy more of them in, or to stay out longer.
~ Because the price is higher. :: That’s the question again. What does a higher price do for a seller?
? Explain why a price of $4 wouldn’t last.
= That more people want one than can get one, and that this pushes the price up.
. 90 people want one and there are 30. Some would pay more so as not to get wet, and sellers would soon ask for it.
~ It’s too cheap. :: Cheap isn’t enough. What happens when 90 people want 30 umbrellas?
? It rains for a week. Explain what’s likely to happen to the price, and why.
= That it goes up, because more people want one than before.
. It goes up. At every price more people want one now, and the sellers haven’t got any more than before.
~ It goes up. :: Right. Now say why.
~ More people buy umbrellas. :: That’s the first half. What does it do to the price?
? The town sets a top price of $6. Explain one thing that goes wrong because of it.
= Something that comes from 70 wanting one when there are 50.
. Twenty people who’d pay $6 can’t get one, since the sellers bring only 50. They’d have to be early, or lucky.
~ The sellers lose money. :: They may still earn some. Look at the row for $6: how many want one, and how many are there?
~ It’s unfair to sellers. :: That’s a judgment. What would you see happen at the stall?
` }),
  task({
    id: 'bicycles', title: 'A tax at the border', facts: 'tariff own', text: `
Two made-up countries. Both make bicycles, and they’re equally good. In Orland’s shops they cost:
| Made in Teval | $200
| Made in Orland | $240
Now Orland puts a tax of $60 on every bicycle that comes in. The shops add all of it to the price.
? Identify the new price of a bicycle from Teval in Orland’s shops.
= $200 and $60: $260.
. $260.
~ $60. :: That’s the tax alone. Add it to the old price.
? Describe how the tax changes which bicycle is cheaper.
= Which one was cheaper before, and which one is now.
. Before the tax, Teval’s was cheaper by $40. Now Orland’s is cheaper by $20.
~ Orland’s is cheaper. :: That’s now. A change needs the before as well.
? Explain who in Orland gains from the tax.
= One group in Orland, and how the tax helps it.
. People who make bicycles in Orland. Theirs is now the cheap one, so they sell more and keep their jobs.
~ Orland. :: Who in Orland? Not everyone there gains.
~ The government, since it gets the tax. :: That counts too, if you say what it does with it, or that it’s $60 for each one brought in.
? Explain who in Orland loses from the tax.
= One group in Orland, and what it costs them.
. Anyone who buys a bicycle there. The cheapest one used to be $200, and now it’s $240.
~ Teval’s workers. :: They do lose, but they aren’t in Orland.
~ People who buy bicycles. :: Right group. How much more do they pay?
? Teval could answer in kind. Explain how that might hurt someone in Orland who has nothing to do with bicycles.
= That Teval taxes something Orland sells there, and what that does to whoever makes it.
. Teval could put a tax on wheat from Orland. Then farmers in Orland would sell less, over a quarrel about bicycles.
~ There’d be a trade war. :: That’s a name for it. Who in Orland would feel it, and how?
` }),
  task({
    id: 'islands', title: 'Two islands, fish and baskets', facts: 'gives-up own', text: `
Two made-up islands. In one day, one person can make this much of one or the other:
| | Fish | Baskets
| North | 12 | 6
| South | 4 | 4
? Identify the island that makes more of both.
= North.
. North.
~ North makes 12. :: The island is right, and the part asks for nothing else.
? In the time it takes to make one basket, identify how many fish someone on North could have caught.
= 12 fish or 6 baskets, so 2 fish for each basket.
. 2.
~ 12. :: That’s for a whole day, when 6 baskets could be made. Share it out.
? Identify the same thing for South.
= 4 fish or 4 baskets, so 1 fish for each basket.
. 1.
~ 4. :: That’s the whole day again. One basket takes a quarter of it.
? Explain which island should make the baskets, if they’re going to trade.
= South, because it gives up less fish for each one.
. South. A basket costs South only one fish, and it costs North two.
~ North, since it can make more in a day. :: It can, but each one costs it two fish. Look at what’s given up.
~ South. :: Yes. The point is in the reason: what does a basket cost each of them?
? Describe a trade of fish for baskets that would leave both islands better off, and show that it does.
= A price between 1 and 2 fish for a basket, and what each side gains by it.
. Three fish for two baskets. North would have given up four fish to make those two. South would have caught only two fish in that time, and it gets three.
~ North gives fish and South gives baskets. :: That’s who gives what. How many for how many?
~ Two fish for one basket. :: That only suits South. North could make the basket itself for two fish.
` }),
] }

export const SCIENCE: TaskGroup = { title: 'Science', of: [
  task({
    id: 'reindeer', title: 'Reindeer on an island', facts: 'reindeer', text: `
In 1944, 29 reindeer were put on an island in the Bering Sea. The ground was thick with lichen, which they eat in winter. Later counts:
| 1944 | 29
| 1957 | 1,350
| 1963 | About 6,000
| 1966 | 42
By then they had eaten most of the lichen, or trampled it. The winter of 1963 to 1964 was very cold, with a lot of snow.
from: The University of Alaska on St. Matthew Island.
? Identify the year on the table with the most reindeer.
= 1963.
. 1963.
~ About 6,000. :: That’s how many. The part asks when.
? Describe how the number changed from 1944 to 1966.
= Up and then down, with years and numbers.
. It grew from 29 in 1944 to about 6,000 in 1963. Then it crashed to 42 by 1966.
~ It went up and then went down. :: That’s the shape. Put in from what, to what, and when.
~ They ate all their food. :: That’s a reason. The part asks what the numbers did.
? Explain why the herd could grow so fast at first.
= Something there was plenty of, and how it lets more of them live or be born.
. There was thick lichen and few animals to share it, so nearly every calf had enough to eat and lived.
~ Because they had babies. :: All animals do. What let so many of these grow up?
? Explain why one hard winter could kill nearly all of them.
= That their food was mostly gone, so they had nothing to live on in the cold.
. They had eaten most of the lichen, so they went into the winter thin. With deep snow and little to find, they starved.
~ It was very cold. :: Reindeer live through cold every year. What was different by then?
~ There were too many of them. :: Go one step on: too many for what?
? Identify one more thing you’d want counted each year, to show that food was the cause.
= Something that shows how much food there was, or how well fed they were.
. How much lichen was left.
~ The reindeer. :: They were counted. What else would have had to change first?
` }),
  task({
    id: 'beans', title: 'Coffee grounds and beans', facts: 'fair own', text: `
A made-up class wants to know if coffee grounds help beans to grow. Three pots with grounds in the soil stand by the window. Three pots without stand on a shelf. After four weeks, in centimeters:
| Grounds, window | 22, 25 and 19
| No grounds, shelf | 14, 12 and 16
? Identify what the class measured.
= How tall the plants were.
. How tall each plant was after four weeks.
~ If coffee grounds work. :: That’s what they wanted to find out. What did they put a ruler to?
? Identify the average height of the plants with grounds.
= 22 + 25 + 19 is 66, and a third of that is 22: 22 centimeters.
. 22 centimeters.
~ 66. :: That’s all three added up. Divide by three.
? Describe the difference between the two groups.
= Which was taller, and by how much on average, or the range of each.
. The ones with grounds were taller, by 8 centimeters on average.
~ The ones with grounds grew better. :: Better how? You have the numbers.
? Explain why this isn’t a fair test of coffee grounds.
= That something else was different too, and that it could have done it.
. One group also had the window. Plants grow with light, so the light may have made the difference, and not the grounds.
~ One group was by the window. :: You’ve found it. Say why that matters to a bean.
~ They only did it once. :: Doing it again would help. But it would be just as unfair the second time.
? Describe one change that would make it fair.
= Both groups in the same light, or in one place, with only the grounds different.
. Put all six pots by the window, and change nothing but the grounds.
~ Use better soil. :: If both get it, nothing is fixed. What was different between the two groups?
? Explain why it would be better to use thirty pots in each group.
= That any one plant can be odd, and that with many, luck counts for less.
. One seed can just be weak. With three pots, one bad seed moves the average a lot, and with thirty it hardly does.
~ More is better. :: Why? What could go wrong with only three?
? The class writes: “This proves that coffee grounds make beans grow taller.” Explain whether they can say that.
= No, or not yet, and what they can say in its place.
. Not yet. They can say that the plants with grounds and more light were taller. They don’t know which of the two did it.
~ No, it’s wrong. :: It might be right. The trouble is that this test can’t show it. Why not?
~ Yes, because 22 is more than 14. :: The numbers are right. But two things were different, and either one could be why.
` }),
  task({
    id: 'pump', title: 'A map of a sickness', facts: 'snow', text: `
In 1854, cholera killed many people in one part of London. Most doctors thought that it came from bad air. John Snow, a doctor, thought that it came from dirty water. Snow marked the deaths on a street map. Most were near one water pump, on Broad Street. The pump’s handle was taken off.
from: The London Museum, in our own words.
? Identify what the marks on Snow’s map stood for.
= People who had died of cholera, or where they had died.
. People who had died of cholera.
~ Cholera. :: Cholera in what sense? One mark stood for one of something.
? Describe the pattern on the map.
= That most deaths were near the pump on Broad Street.
. Most of the deaths were bunched around one water pump, on Broad Street.
~ There were many deaths. :: That’s how many. A pattern says where.
? Explain why this pattern fits Snow’s idea.
= That people near a pump drink from it, so bad water would strike just there.
. People got their water from the nearest pump. If its water was bad, the ones living around it would get sick, and that’s what the map shows.
~ Because the deaths were near the pump. :: That’s the pattern. Why would dirty water make it look like that?
? Explain how a doctor who believed in bad air could look at the same map and not change their mind.
= That bad air could also be thickest in one spot, so the map fits that too.
. They could say that the air was foulest around Broad Street. The map shows where people died, and not how they caught it.
~ Doctors were stubborn. :: Maybe so. But what could they say about the map itself?
? Describe one thing Snow could look for that would tell water from air.
= A case where the two would differ: people near who drank other water, or people far away who drank this.
. People who lived right by the pump but drank something else. If they stayed well, it wasn’t the air.
~ More deaths. :: More of the same can’t tell the two apart. Find a case where air and water point different ways.
~ Test the water. :: That’s a start. Say what you’d compare: who drank it, and who didn’t?
? Suppose that deaths fell after the handle came off. Explain why that alone wouldn’t prove Snow right.
= Another reason the deaths could have fallen.
. The outbreak may have been ending already, as every outbreak does in time. Then the deaths would have fallen with the handle on.
~ It might be a coincidence. :: That’s the right idea. What else could have made the deaths fall?
` }),
] }
