// Longer questions in parts: economics and science.

import { task, type TaskGroup } from './kit.ts'

export const ECONOMICS: TaskGroup = { title: 'Economics', of: [
  task({
    id: 'gold', title: 'A king who spent gold in Cairo', facts: 'gold', text: `
In 1324 Mansa Musa, the ruler of Mali, came through Cairo with many loads of gold. Nobody knows just how much. The visitors spent it and gave it away. About twelve years later, a writer in Cairo noted what one gold coin was worth in silver ones:
| Before the visit | 25 or more
| Since the visit | 22 or less
from: Al-Umari, writing in Cairo, in our own words.
? Describe what happened to the value of gold in Cairo.
= That it fell, with both numbers.
. A gold coin went from 25 silver coins or more to 22 or less.
~ It changed. :: Which way, and by how much?
~ It fell because there was more gold. :: The reason is right, and it’s for the next part. This one wants the change.
? Explain how the visit could have done that.
= That there was suddenly more gold around, and that this makes each piece worth less.
. There was suddenly a lot of gold in the city. When something is easy to get, people give less for it.
~ Because Mansa Musa came to Cairo. :: That started it. What did the visit do to the amount of gold?
~ Because there was more gold. :: Nearly. Why does more of a thing make it worth less?
? Explain who in Cairo could have been hurt by it.
= One group, such as people who saved in gold, sold it or were paid in it, and how cheaper gold costs them something.
. Someone who had saved in gold. The same coins now bought less than they had the year before.
~ Everyone. :: Not quite. Someone who owed gold may have been glad. Pick one group, and say how it lost.
~ Rich people. :: Which of them? It’s the ones whose savings were in gold.
? Explain one reason to be careful with the writer’s numbers.
= Something about how or when they were written down, or how loose they are, and what that could do.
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
= That more people want one than can get one, and that this pushes the price up. You don’t need to say how many.
. 90 people want one and there are 30. Some would pay more so as not to get wet, and sellers would soon ask for it.
~ It’s too cheap. :: Cheap isn’t enough. What happens when 90 people want 30 umbrellas?
? It rains for a week. Explain what’s likely to happen to the price, and why.
= That it goes up, because more people want one than before.
. It goes up. At every price more people want one now, and the sellers haven’t got any more than before.
~ It goes up. :: Right. Now say why.
~ More people buy umbrellas. :: That’s the first half. What does it do to the price?
? The week of rain is over. The town now says that nobody may sell one for less than $10. Explain one thing that goes wrong because of it.
= Something that comes from sellers bringing 75 when people want 45.
. Thirty umbrellas are left over, since people buy only 45 at that price. Some sellers spent money on umbrellas that nobody will take.
~ It’s too expensive. :: For whom, and what happens then? Look at the row for $10: how many come, and how many go?
~ Sellers earn more. :: Some do. What about the ones who are left with theirs?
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
= One group in Orland, and how the tax helps it. The government counts too, since it gets $60 for each one brought in.
. People who make bicycles in Orland. Theirs is now the cheap one, so they sell more and keep their jobs.
~ Orland. :: Who in Orland? Not everyone there gains.
~ The government. :: It does gain. Now say how: what does it get, and for what?
? Explain who in Orland loses from the tax.
= One group in Orland, and what it costs them.
. Anyone who buys a bicycle there. The cheapest one used to be $200, and now it’s $240.
~ Teval’s workers. :: They do lose, but they aren’t in Orland.
~ People who buy bicycles. :: Right group. How much more do they pay?
? Teval could answer with a tax on something else, which Orland sells there. Explain how that might hurt someone who has nothing to do with bicycles.
= Who in Orland makes or grows what Teval taxes, and what the tax does to them.
. Say that Teval taxes wheat from Orland. It costs more there now, so farmers in Orland sell less, over a quarrel about bicycles.
~ There’d be a trade war. :: That’s a name for it. Who in Orland would feel it, and how?
` }),
  task({
    id: 'islands', title: 'Two islands, fish and baskets', facts: 'gives-up own', text: `
Two made-up islands. In one day, one person can make this much of one or the other:
| | Fish | Baskets
| North | 12 | 6
| South | 4 | 4
? Identify the island where one person can make more of both.
= North.
. North.
~ North makes 12. :: The island is right, and the part asks for nothing else.
? In the time it takes to make one basket, identify how many fish someone on North could have caught.
= 12 fish or 6 baskets, so 2 fish for each basket.
. 2.
~ 12. :: That’s for a whole day, when 6 baskets could be made. Share it out.
? In the time it takes to make one basket, identify how many fish someone on South could have caught.
= 4 fish or 4 baskets, so 1 fish for each basket.
. 1.
~ 4. :: That’s the whole day again. One basket takes a quarter of it.
? If they trade, South should make the baskets. Explain why, going by the table.
= That South gives up fewer fish for each basket than North does.
. A basket costs South only one fish, and it costs North two. So it’s South that loses less by making them.
~ South makes more baskets. :: It makes 4 in a day, and North makes 6. What does each one give up for a basket?
~ Because North is better at fishing. :: It’s better at both. Set what a basket costs North beside what it costs South.
? Suppose that North gives South 3 fish for 2 baskets. Explain how North comes out ahead.
= That making two baskets would cost North four fish, and this way it pays three.
. If North made those two baskets itself, it would catch four fish fewer. This way they cost it only three.
~ It gets two baskets. :: It could have made them. How many fish would that have cost?
? Explain how South comes out ahead in the same trade.
= That South could catch only two fish in the time two baskets take, and it gets three.
. In the time those two baskets took, South could have caught two fish. It gets three for them.
~ It gets three fish. :: It could have gone fishing. How many would it have caught in that time?
` }),
] }

export const SCIENCE: TaskGroup = { title: 'Science', of: [
  task({
    id: 'reindeer', title: 'Reindeer on an island', facts: 'reindeer', text: `
In 1944, 29 reindeer were put on an island in the Bering Sea. The ground was thick with lichen, which they eat in winter, and nothing there hunted them. Later counts:
| 1944 | 29
| 1957 | 1,350
| 1963 | About 6,000
| 1966 | 42
By 1963 they had eaten or trampled much of the lichen. The winter of 1963 to 1964 was very cold, with a lot of snow.
from: The University of Alaska on St. Matthew Island. How much was hunger and how much was weather is still argued over.
? Identify the year on the table with the most reindeer.
= 1963.
. 1963.
~ About 6,000. :: That’s how many. The part asks when.
? Describe how the growth from 1957 to 1963, in reindeer a year, differs from the growth from 1944 to 1957.
= That it was much faster, with a number for each stretch.
. It sped up, from about 100 a year to about 775. The herd gained about 1,300 in the first 13 years, and about 4,650 in the next 6.
~ It went up both times. :: That’s what’s alike. How much did it gain in each, and in how many years?
~ There were more of them to have young. :: That’s a good reason. The part asks what the numbers did.
? Explain why the herd could grow so fast.
= Something that was good for them there, and how it lets more of them live or be born.
. There was thick lichen, few animals to share it and nothing that hunted them, so nearly every calf lived.
~ Because they had babies. :: All animals do. What let so many of these grow up?
? Explain why one hard winter could kill nearly all of them.
= That there wasn’t enough food left for so many, so they had too little to live on in the cold.
. They had used up much of the lichen, so they went into the winter thin. With deep snow and little to find, they starved.
~ It was very cold. :: Reindeer live through cold every year. What was different by then?
~ There were too many of them. :: Go one step on: too many for what?
? Identify one more thing you’d want measured each year, to help show whether food was the cause.
= Something that shows how much food there was, or how well fed they were.
. How much lichen was left.
~ The reindeer. :: They were counted. What else would have had to change first?
` }),
  task({
    id: 'beans', title: 'Coffee grounds and beans', facts: 'fair own', text: `
A made-up class wants to know if coffee grounds help beans to grow. Three pots with grounds in the soil stand by the window. Three pots without stand on a shelf. After four weeks, this is how tall the plants are, in centimeters:
| Grounds, window | 22, 25 and 19
| No grounds, shelf | 14, 12 and 16
? Identify the one thing the class meant to be different between the two groups.
= The coffee grounds in the soil.
. The coffee grounds.
~ How tall they are. :: That’s what came out. What did the class do to one group, on purpose?
~ If coffee grounds work. :: That’s what they wanted to find out. What did they give to one group and not the other?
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
? One of the class hopes that the grounds will win, and holds the ruler. Describe a way to keep that hope out of the numbers.
= Something that keeps the one who measures from knowing, or from leaning.
. Someone who doesn’t know which pots have grounds could do the measuring.
~ Measure carefully. :: Nearly everyone thinks that they do. How could they not know which group a plant is from?
? Explain why it would be better to use thirty pots in each group.
= That any one plant can be odd, and that with many, luck counts for less.
. One seed can just be weak. With three pots, one bad seed moves the average a lot, and with thirty it hardly does.
~ More is better. :: Why? What could go wrong with only three?
? Suppose that a fair test with thirty pots in each group comes out the same way. Explain what the class still couldn’t say about coffee grounds.
= Something the test didn’t try, such as other plants, more grounds or a longer time, and why that matters.
. That they help every plant. The class tried only beans, and tomatoes may not like the same soil.
~ That it’s true. :: For beans it would be well backed by then. What did nobody try?
~ That it wasn’t fair. :: This time it was. Think of what’s outside the test: other plants, or other amounts.
` }),
  task({
    id: 'pump', title: 'A map of a sickness', facts: 'snow', text: `
In 1854, cholera killed many people in one part of London. Most doctors thought that it came from bad air. John Snow, a doctor, thought that it came from dirty water. Snow told local officials that most deaths were near one water pump, on Broad Street, and they took its handle off. Later, Snow marked the deaths on a street map, to show it.
from: The London Museum, and the University of California’s pages on John Snow, in our own words.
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
