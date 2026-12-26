// The fifty states, in four pieces.

import type { Unit } from '../../plain/kit.ts'
import { regionSkill } from '../ask.ts'

export const STATES: Unit = { title: 'The fifty states', skills: [
  regionSkill({
    id: 'map.us-northeast', title: 'The Northeast', region: 'us-northeast', of: 'the northeastern United States', ids: 'me nh vt ma ri ct ny nj pa de md'.split(' '), states: true, way: ['down'], facts: 'census own',
    idea: 'Start at the top. Maine is the corner. Next to it are New Hampshire and Vermont, a pair like two puzzle pieces: Vermont is wide at the top, like a V, and New Hampshire is wide at the bottom. Massachusetts lies across under both, with its arm in the sea. Under that are Connecticut and little Rhode Island. Then come New York, Pennsylvania and New Jersey, and Delaware and Maryland share a peninsula.',
    hint: 'Vermont is wide at the top, like a V. New Hampshire is the other way up.',
    notes: ['Vermont is on New York’s side, and New Hampshire on Maine’s.', 'Connecticut is west of Rhode Island.', 'Delaware is the ocean side of its peninsula.'],
    items: `
@all with-maine census
? Which states touch New Hampshire?
= Maine
= Vermont
= Massachusetts
- New York ~ Vermont is in between.
- Rhode Island ~ Massachusetts is in between.
- Connecticut ~ Massachusetts is in between.
> New Hampshire touches these three, and Canada at the top.
@sure one-neighbor census
? Maine is the only state that touches exactly one other state.
= true
> That’s New Hampshire. Alaska and Hawaii touch none, and every other state touches at least two.
@order coast-south census
? Go down the ocean coast from Maine. Put these in the order you come to them.
+ Massachusetts
+ Rhode Island
+ Connecticut
+ New Jersey
+ Delaware
> New York has a piece of this coast too, between Connecticut and New Jersey.`,
  }),
  regionSkill({
    id: 'map.us-south', title: 'The South', region: 'us-south', of: 'the southern United States', ids: 'va wv nc sc ga fl ky tn al ms ar la ok tx'.split(' '), states: true, way: ['across'], facts: 'census westvirginia river own',
    idea: 'Tennessee is the long flat one in the middle, and Kentucky lies on top of it. Under Tennessee are three in a row, tall and narrow: Mississippi, Alabama, Georgia. They go in reverse, with M first and G last. Down the Atlantic are Virginia, the two Carolinas and Georgia again, then Florida. West of the big river, Arkansas sits on Louisiana, and Oklahoma on Texas.',
    hint: 'Under Tennessee, from west to east: Mississippi, Alabama, Georgia.',
    notes: ['Mississippi has the river on its west side. Alabama has Georgia on its east.', 'West Virginia has two handles, one up and one to the east.', 'Arkansas is square. Louisiana below it is an L.'],
    items: `
@sure west-split westvirginia
? West Virginia was part of Virginia until the Civil War.
= true
> Virginia left the Union in 1861. Its western counties didn’t want to, and became a state of their own in 1863.
@all tennessee census
? Tennessee touches eight states. Which of these are among them?
= Kentucky
= Georgia
= Arkansas
= Virginia
- South Carolina ~ North Carolina and Georgia meet in between.
- Louisiana ~ Arkansas and Mississippi are in between.
> It also touches Missouri, Mississippi, Alabama and North Carolina. Only Missouri touches as many.
@order gulf-coast census
? Go along the Gulf coast from west to east. Put these in order.
+ Texas
+ Louisiana
+ Mississippi
+ Alabama
+ Florida
> Mississippi and Alabama each have only a short stretch of it.
@wrong river-west river census
The Mississippi River runs down the middle of the country.
? One of these is wrong. Which?
= Alabama has the river along its west side.
- Arkansas is west of the river. ~ Right. The river is its east side.
- Tennessee’s west end is on the river. ~ Right. Memphis is right on it.
- Most of Louisiana is west of the river. ~ Right. It runs out to sea there.
> That’s the state of Mississippi, which is between Alabama and the river.`,
  }),
  regionSkill({
    id: 'map.us-midwest', title: 'The Midwest', region: 'us-midwest', of: 'the midwestern United States', ids: 'oh mi in il wi mn ia mo nd sd ne ks'.split(' '), states: true, way: ['across'], facts: 'census lakes river own',
    idea: 'There are two halves. In the west is a stack of four near-rectangles, from Canada down: North Dakota, South Dakota, Nebraska, Kansas. Beside it is a stack of three along the Mississippi River: Minnesota, Iowa, Missouri. In the east it’s all about the lakes. Michigan is the mitten between them, Wisconsin is across the water, and below are Illinois, Indiana and Ohio, in that order.',
    hint: 'A stack of four, a stack of three, then the ones around the lakes.',
    notes: ['First stack: North Dakota, South Dakota, Nebraska, Kansas.', 'Second stack: Minnesota, Iowa, Missouri.', 'Below the lakes, from west to east: Illinois, Indiana, Ohio.'],
    items: `
@order four-stack census
? Put these in order from north to south.
+ North Dakota
+ South Dakota
+ Nebraska
+ Kansas
> Oklahoma comes next, and then Texas.
@all on-lakes lakes census
? Which of these have a shore on one of the Great Lakes?
= Indiana
= Ohio
= Minnesota
- Iowa ~ Its big water is two rivers, one on each side.
- Missouri ~ It’s two states south of the nearest one.
> Indiana’s is short, at the foot of Lake Michigan. Minnesota has Lake Superior.
@sure two-pieces census lakes
? Michigan is in two pieces, and the upper one touches Wisconsin.
= true
> The Upper Peninsula and the mitten are on opposite sides of a strait, with a long bridge between them.`,
  }),
  regionSkill({
    id: 'map.us-west', title: 'The West', region: 'us-west', of: 'the western United States', ids: 'wa or ca nv id mt wy ut co az nm ak hi'.split(' '), states: true, way: ['across', 'down'], facts: 'census fourcorners alaska hawaii own',
    idea: 'Four states meet at one point, the Four Corners. Start there: Utah and Colorado on top, Arizona and New Mexico below. Wyoming sits on Colorado’s side, and Montana on Wyoming. Idaho has the chimney. Nevada is between Utah and California. Then go up the Pacific: California, Oregon, Washington. Alaska and Hawaii are drawn in the corner, and Alaska is drawn much too small.',
    hint: 'Start at the Four Corners and work outward.',
    notes: ['Colorado and Wyoming look like plain rectangles. Utah has a notch.', 'Around the Four Corners, starting top left: Utah, Colorado, New Mexico, Arizona.', 'Montana is wide, and Idaho’s chimney runs up its west side.'],
    items: `
@all corners fourcorners
? Which states meet at the Four Corners?
= Utah
= Colorado
= New Mexico
= Arizona
- Nevada ~ It’s on the other side of Utah and Arizona.
- Wyoming ~ It’s north of Utah and Colorado.
> It’s the one place in the country where four states touch at a point.
@sure bought-alaska alaska
? The United States bought Alaska.
= true
> It paid Russia 7.2 million dollars in 1867. It didn’t become a state until 1959.
@order up-pacific census
? Go up the Pacific coast from Mexico. Put these in order.
+ California
+ Oregon
+ Washington
+ Alaska
> Canada has the coast between the last two.
@sure last-state hawaii
? Hawaii is the newest state.
= true
> It became the 50th on August 21, 1959.`,
  }),
] }
