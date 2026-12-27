// The words the cryptarithms are made of: short, everyday ones, each already
// used somewhere in the app's own questions and stories (a test looks), and
// none that turns sour beside another.

export const WORDS: Readonly<Record<3 | 4 | 5 | 6, readonly string[]>> = {
  3: `act air ant app arm art bag bat bay bee bow box boy bus can cap car cat cub cup day den dog dot egg end fan fin fit fly fog fox fun gum hat hen hop hut ice ink jam jar jet joy key kid kit lab lid lot
    map mat mix mop mud net nut oak oat one owl pan pen pet pie pig pin pop pot ram red rug run saw sea ski sky son sun tap tea ten tie tin top toy tub two van wax web win zoo`.split(/\s+/),
  4: `back bake ball band bank barn bear bell bike bird boat book boot cake calm camp card cart cave chef city club coat cook cool corn deck desk door drum duck east easy face fair farm fish five flag food foot four frog game gate gift goal gold good
    hall hand help hero hill home hook hope jump kind king kite lake lamp land leaf left line lion list long luck maze meal mile milk moon more nest news next nine nose note open oven page pair park path pear pine play plum poem pond pool rain
    read rice ride ring road rock roof room rope rose sail salt sand seat seed ship shoe shop show sing snow soap sock song soup star stem step swim tail tale team tent time tree tune wall walk warm wave week west wind wing wood word yard yarn year zero`.split(/\s+/),
  5: `apple baker beach bench berry board bread bring brown brush cabin candy chair chalk cheer chess class clean cliff clock cloud coach coast color crane cream crown dance diner dream drive earth eight extra fence field first flash floor flour flute fresh fruit
    grain grass green guest happy heart honey horse hotel house later laugh lemon light lunch magic maple march model month mouse music night north novel ocean orbit paint paper party peach pearl piano pilot plane plant plate
    point pupil puppy queen quiet radio ranch ready river robin robot round scale scene score seven sheep shell shelf shirt shore skate sleep slide small smile snack solid sound south spoon sport stage stamp start steam stone store storm story sugar table
    teach three tiger toast today tower track trail train truck uncle video voice wagon watch water whale wheat wheel white world write youth zebra`.split(/\s+/),
  6: `basket bottle bridge butter button camera castle cookie corner dinner dragon family farmer flower forest friend garden garlic ginger guitar harbor island jacket kettle ladder letter marble market museum orange parade pencil people pepper picnic
    planet pocket potato puzzle rabbit ribbon rocket sailor salmon school season silver singer spring stream street summer ticket tomato travel tunnel turtle violin window winter yellow`.split(/\s+/),
}
