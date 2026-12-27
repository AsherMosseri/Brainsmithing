// Every lesson's name, for the Lessons page to say what's next without fetching a
// subject. Kept by hand beside the subjects: list.test.tsx says when one is off.

const read = (prefix: string, lines: string) => lines.split('\n').map((l) => { const [id, title] = l.split('|'); return { id: prefix + id, title } })

export const TITLES = {
  java: read('cs.java.', `variable|Making a variable
types|Picking a type
update|Changing a variable
order|Order and parentheses
int-division|Dividing whole numbers
remainder|What’s left over
cast|Casting
shorthand|Short ways to change
join|Joining text
letters|Letters by position
equals|Comparing text
compare|Asking a question
logic|And, or, not
if|if and else
else-if|More than two ways
while|while
for|for
off-by-one|One too many, one too few
break|Leaving a loop early
method|Writing and calling a method
parameter|Handing a method values
return|Giving a value back
scope|Where a name lives
array|An array
array-loop|Going through an array
list|ArrayList
for-each|for each
class|A class and its objects
constructor|Constructors
private|private, and getters
static|static
final|final, and constants
null|null
enum|enum
switch|switch
extends|extends and super
override|Overriding a method
abstract|abstract
interface|interface
linear-opmode|The shape of a LinearOpMode
iterative-opmode|The shape of an OpMode
hardware-map|Getting a device
motor|Motor power and direction
sticks|Reading the sticks
buttons|Reading the buttons
telemetry|Telemetry
timer|Timing with ElapsedTime
clamp|Keeping a value in range
toggle|A toggle button
states|A small state machine
whole-decide|A method that decides
whole-count|Counting and adding up
whole-best|The best one, and where it is
whole-every|Is every one? Is any one?
whole-list|Making a new list
whole-text|Building text a piece at a time
compiler|What the compiler says
trace|What an error leaves behind
edge-cases|Try the ends first
stuck-loop|A loop that never ends
quiet-wrong|It runs, and the answer is wrong
print-check|Picking the next thing to check
follow-null|Where the null came from
encoder|Counting turns with an encoder
run-to-position|Running to a place
mecanum|Four powers from three numbers
scale-powers|Scaling powers together
servo-constants|Servo positions with names
imu-setup|Telling the IMU how it sits
heading|Which way it’s facing
proportional|Slower as it gets close
distance|A distance you can trust
auto-states|Steps that can’t get stuck
subsystem|A class for each part of the robot
safe-lift|A lift with limits
bulk-read|Read once a loop
match-telemetry|Telemetry for a match
who-calls|What calls what
where-from|Where a value comes from
what-if|If this line went
grid|Rows and columns
grid-loop|Every square, row by row
grid-lines|One row, one column, a diagonal
grid-neighbors|Neighbors, without falling off
map|A map: find it by name
map-missing|When the key isn’t there
map-count|Counting with a map
set|A set: seen it before?
sort|Putting things in order
halves|Search in halves
sort-by-hand|Sorting by hand, once
recursion|The case that stops it
recursion-trust|Trust the smaller answer
recursion-trace|Following the calls
recursion-or-loop|When a loop is better
try|try and catch
throw|Stopping with a message that helps
check-input|Checking what comes in
catch-which|Catch only what you expect
lambda|A lambda fills a gap
runnable|Do this later
lambda-locals|What a lambda can see
sort-by|Sorting by your own rule
wait-until|Wait until
count-steps|Counting the steps
nested-cost|A loop in a loop
pick-structure|Picking what holds it
catching-case|The case that catches it
own-tests|Testing your own method
one-press|One press, one action
ask-once|Ask once a trip
velocity|A wheel that holds its speed
rpm|Turns a minute, ticks a second
at-speed|Is it at speed?
feed-gate|Feed only at speed
pick-row|A table from practice
between-rows|Between two rows
past-ends|Past the ends of the table
nothing-seen|When nothing’s seen
launch-steps|A launch, a step at a time
launch-stops|Every way out turns it off
time-left|How long is left
will-it-fit|Start only what you can finish
face-it|Turn to face it
short-way|The shortest way round`),
  spanish: read('es.g.', `present|Hablo, comes, vive
stems|Quiero, puedo, pido
yo|Hago, salgo, conozco
ser|Ser: what something is
estar|Estar: where, and how right now
ser-estar|One or the other
hay|Hay: there is, there are
gender|El problema, la mano
agreement|Words that match, and where they go
article|The “the” that English leaves out
gustar|Me gusta, me gustan
like-gustar|Me duele, me falta, me encanta
going-to|Voy a salir
have-to|Tengo que, hay que, debo
just|Acabo de, vuelvo a, dejo de
doing|Estoy comiendo
time-span|Llevo dos años estudiando
direct|Lo, la, los, las
personal-a|Veo a mi amigo
indirect|Me, te, le, nos, les
double|Te lo doy, se lo doy
pronoun-place|Lo quiero ver, quiero verlo
routine|Me levanto, te vistes
change-verbs|Me voy, me quedo, me puse
slipped|Se me olvidó
preterite|Hablé, comiste, vivió
preterite-spelling|Busqué, llegué, empecé
preterite-stems|Pidió, durmió, leyó
preterite-strong|Tuve, hice, dije
fui|Fui, di, vi
imperfect|Hablaba, comía, era
two-pasts|Dormía cuando sonó
ago|Hace dos años
por-para|Por or para
compare|Más que, tan como
know|Saber or conocer
ask|Pedir, preguntar, llevar, traer
negatives|No veo nada
command-tu|Espera, come, ven
command-not|No corras, no hagas eso
command-usted|Pase, espere, siéntense
command-pronouns|Dímelo, no me lo digas
have-done|He comido, ya he visto
future|Iré, tendrás, será
would|Me gustaría, podrías
want-you-to|Quiero que vengas
doubt|No creo que sea
feelings|Me alegra que estés aquí
when-so-that|Cuando llegues, para que sepas
accents|Tú or tu, qué or que
connectors|Así que, aunque, sin embargo
ordering|Ordering food
directions|Getting around
repeat|When you didn’t catch it
disagree|Agreeing, and politely not
telling|Telling what happened`),
  money: read('mo.', `pay|Hours times rate
overtime|Overtime
tips|Tips
stub|Reading a pay stub
fica|Social Security and Medicare
brackets|Tax brackets
refund|Why a refund isn’t a gift
forms|W-2, 1099, and working for yourself
unit-price|Unit price
sales-tax|Sales tax
discounts|Discounts that stack, and fake ones
subscriptions|Subscriptions and free trials
budget|A budget by what matters
interest|Interest that earns interest
apy|APY and APR
inflation|Inflation
card|A credit card, month by month
score|Loans and credit scores
accounts|Debit, credit, and insured money
scams|How scams work
funds|Stocks, bonds and index funds
fees|What a fee does over time
margin|Revenue, cost, profit, margin
break-even|Breaking even`),
  thinking: read('logic.', `claim|What’s shown, and what’s claimed
change-mind|What would change your mind
assumed|What’s taken for granted
strong-side|The other side at its best
sample|Who was asked
missing|Who’s missing
average|What an average hides
base-rate|How common was it to start with?
regression|After an extreme, something ordinary
cause|Together isn’t because
compare|Compared with what?
cherry|Picked cherries
charts|Charts that shout
person|About the person, not the point
two-ways|Only two choices, or one long slide
dodge|Answering something else
leave-page|Stop, then leave the page
trace|Back to where it started
sunk|What’s spent is spent
anchor|The first number you hear
confirm|Looking for a yes
choose|What you’d give up, and what you can undo
sure|As sure as you should be
follows|True isn’t enough
backward|“If” run backward
some|All, some and none
two-jobs|One word, two jobs
explain|The better explanation
clue|What a clue is worth
update|Moving by the right amount
small|Small groups swing
luck|Could luck do that?
many|One study, or many
times-what|“Twice as likely” as what?
who-paid|Who paid, and what got counted
rough|Could that number be right?
rare|Rare things happen all the time
late|Why plans run late
look-back|It’s gone wrong. Why?
get-around|Rules people get around
feed|What a feed is for
smooth|Smooth, sure and wrong
wrong-place|Right picture, wrong place
crux|The one thing you disagree on
enough|Good enough, and stop
know-how|Knowing it, and having heard of it`),
  computers: read('cs.how.', `binary|Binary
hex|Hex
text|Text
pictures|Pictures
sound|Sound
squeeze|Making files smaller
gates|Logic gates
adder|Adding with gates
cpu|What a CPU does
memory|Memory and storage
processes|Many programs at once
files|Files and folders
packets|Packets and addresses
dns|Names into addresses
speed|Speed and delay
page-load|What happens when a page loads
http|Requests, answers and cookies
https|What the lock means
passwords|How passwords are kept
two-step|Second steps, phishing and updates
data|Databases and APIs
git|Version control
ai-next|How an AI writes
ai-wrong|Why an AI makes things up`),
  biology: read('sci.bio.', `fair-test|A fair test
theory|“Just a theory”
molecules|What you’re made of
enzymes|Enzymes
cells|Cells and their parts
membranes|What gets in and out
loop|Where a tree comes from
division|One cell into two
dna|DNA, and how it’s copied
protein|From gene to protein
mutation|When a letter changes
punnett|Two copies of each gene
blends|When neither one hides
x-linked|Genes on the X
pedigrees|Reading a family tree
selection|Natural selection
evidence|How do we know?
tree|The tree of life
energy|Energy runs through, matter goes round
populations|How many can live here?
people|What people change
heart|Getting oxygen around
nerves|Signals, and staying steady
immune|How you fight germs`),
  chemistry: read('sci.chem.', `phases|Solid, liquid, gas
atoms|Atoms and isotopes
table|How the periodic table works
ions|Full layers and ions
bonds|Two ways to bond
solids|Why metal bends and salt shatters
water|Why water is odd
dissolving|What dissolves in what
formulas|Reading a formula
names|From charges to formulas
balance|Balancing equations
types|What kind of reaction is it?
mole|The mole
recipes|Reactions as recipes
strength|Concentration and dilution
gases|Gases under pressure
acids|Acids, bases and pH
energy|Where the heat comes from
speed|How fast it goes
rust|Rust and moving electrons
batteries|What’s inside a battery
soap|How soap works
cooking|Chemistry in the kitchen
fuels|Burning and fuels`),
  physics: read('sci.phys.', `units|Units and rough answers
speed|Speed and place
acceleration|Acceleration
falling|Falling
two-ways|Two directions at once
no-push|When the pushes cancel
force|Push, mass and weight
pairs|Pushes come in pairs
friction|Grip and slip
circles|Circles and orbits
energy|Energy changes form
power|Work, power and waste
momentum|Momentum and softer landings
levers|Turning and levers
gears|Gears
pressure|Pressure
floating|Why things float
heat|Heat and temperature
waves|Waves and sound
resonance|Shaking in time
light|Light
circuits|Volts, amps and ohms
branches|One path or many
motors|Motors and batteries`),
  business: read('biz.', `problem|A problem worth solving
past|Ask what they did, not what they’d do
selling|What you’re really selling
start-small|Start with what you have
first-version|The first version
test|A test you can fail
worth|A price that goes by what it’s worth
customer|What a customer costs, and brings
cash|Cash runs out before profit does
agree|Who does what, in writing
contract|The few lines that matter
meeting|A meeting that ends with something
pitch|A pitch in five parts
cold-email|Emails to people who don’t know you
follow-up|When nobody answers
objections|What a “no” is about
needs|What they ask for, and what they need
walk-away|Your next-best option
trade|Trade what’s cheap for you
reasons|A reason, and proof
crowd|What others do, and real deadlines
fair-check|Three questions before you persuade
push|How ads and apps push you
word|Credit, blame, and your word`),
  skills: read('life.do.', `recipe|Reading a recipe
scale|More of it, or less
heat|Heat, salt, and what went wrong
knife|Knives and hot oil
food-safe|Keeping food safe
laundry|Labels and stains
power|Breakers and the electric meter
water|A running toilet, and finding a leak
tools|The right tool, and what’s never yours to open
call|Calling 911, or Poison Control
cpr|Hands-only CPR, and an AED
choking|Choking
bleeding|Bad bleeding, and a nosebleed
burns|Burns, and too much heat
allergy|A bad allergic reaction
stroke-seizure|A stroke, and a seizure
route|A map and a timetable
time-zone|What time is it there?
flat|A flat tire, understood
resume|A one-page resume
interview|An interview, and who’ll speak for you
fine-print|What a lease, a warranty or a form is saying
accounts|Your mail, files and passwords
week|Planning a week, and starting a habit`),
  speaking: read('life.say.', `point|The point first
one-idea|One idea a sentence
newcomer|Explaining to someone new
exact|Saying exactly what you mean
story|A story with a turn
ends|Opening and ending a talk
pace|Pace, and a pause for “um”
slides|Slides that help
questions|Questions, and “I don’t know”
nerves|Nerves
listen|What they said, and what they meant
next-question|The next question
small-talk|Small talk, and joining in
ask-help|Asking for help
more-time|More time, or another look
no|Saying no
disagree|Disagreeing without a fight
criticism|Giving criticism, and taking it
sorry|Apologizing
upset|When someone’s upset
tone|Tone in a text, and group chats
readers|One message, three readers
kind|Kind, small and specific
mistakes|What a mistake can teach you`),
  geography: read('geo.', `projection|What a flat map gets wrong
scale|Scale
longitude|Latitude, longitude and the time
density|Three ways to be crowded
growth|Growing and doubling
pyramid|Reading a country by its ages
transition|From many births to few
move|Why people move
spread|How things spread
language|Families of languages
religion|Religions on the map
borders|Countries, nations and lines
districts|Drawing the districts
places|Why a town is where it is
farm|What’s farmed where
green-revolution|The Green Revolution
city-size|How big cities get
city-shape|How a city is laid out
supply-chain|How a thing gets to you
trade|Why places trade
development|Measuring how a country is doing
climate|Why it rains where it does
rivers|Rivers and water
plates|Plates, quakes and volcanoes`),
  history: read('hist.', `source|Who made it, and why?
check|One source against another
causes|More than one cause
time|Centuries, and no year 0
farming|Why people stayed put
writing|Writing began with counting
roads|Goods went farther than people
plague|After the plague
printing|When copies got cheap
oceans|What crossed the oceans
tools|New tools, new facts
revolutions|Three revolutions, one idea
constitution|Who can stop whom?
abolition|Ending slavery, and after
votes|Votes for women
factories|Why factories, and why there
railways|How trains changed noon
empires|Empires, and how they end
wars|How one war led to another
depression|How a slump feeds itself
cold-war|A war both sides avoided
civil-rights|Courts, crowds and laws
computers|From punched cards to the web
long-life|Why people live longer`),
  engineering: read('eng.', `problem|Say the problem first
choose|A table for choosing
prototype|A prototype is a question
test|Tests that could fail
measure|Precise isn’t the same as right
caliper|Reading calipers
fit|Tolerance and fit
drawing|Drawings nobody can misread
material|Strong, stiff, tough, light
beam|Deep beams bend less
frame|Triangles and the way down
load|How much more than enough
crack|Tired metal
wear|Buckling, rust and wear
join|Bolts and glue
print|3D prints that don’t snap
drive|Fitting a motor to a job
motion|From turning to straight
feedback|Look, compare, correct
wire|Wires, plugs and fuses
reliable|Chains, spares and checklists
weight|Weight and balance
cost|Making one or a thousand
honest|When something isn’t right`),
  sat: read('sat.', `test|How the test is built
work|Pace, skip, guess, check
words|The word that fits
purpose|What a text is for
two-texts|Two texts side by side
main|The whole of it, or one corner?
evidence|The fact that backs the claim
numbers|The number that backs the claim
infer|Finish the argument
ends|Where one sentence ends
inside|Marks inside a sentence
verbs|A verb and its owner
pronouns|What does “it” point to?
transitions|The word that links
notes|Notes put to a goal
linear|A start and a step
systems|Two facts at once
functions|What goes in, what comes out
quadratics|One curve, written three ways
growth|Growth that multiplies
ratios|Let the units steer
percents|A percent of what?
data|Middles, spreads and chances
shapes|Find the right length`),
  sources: read('src.', `verbs|The word that says what to do
short|When a few words are enough
describe|Describe it, or explain it
sides|Compare, and weigh up
heads|Before you read a number
change|Saying what a graph does
share|How many, or how many for its size
cant|What the numbers can’t tell you
map-kinds|What kind of map is it?
map-scale|How close the map stands
pattern|Saying a pattern
map-cant|What a map hides
who|Who, when, for whom, why
good-for|What it’s good evidence for
disagree|Two that disagree
picture|A picture is a source too
claim|A claim that answers the question
evidence|Evidence: one exact thing
reasoning|The sentence that joins them
three|Three sentences, and stop
parts|Parts A to G, a point each
time|Your minutes
reader|What the reader looks for
near|Nearly there`),
  italian: read('it.', `c-g|C, g and sc
gn-gli|Gn and gli
double|Double letters
stress|Where the beat falls
endings|Nación, nazione
starts|Harina, farina
insides|Puerta, porta
false-friends|Words that trick you
hello|Hello, please, thanks
article|Il, lo, la
plural|One and more
family|Family, and what’s yours
be-have|Essere and avere
regular|Parlo, prendo, dormo
going|Vado, faccio, vengo
want|Voglio, posso, devo, so
ask|Asking
clock|Numbers, time and days
cafe|At the table
way|Asking the way
like|Mi piace, mi piacciono
past-have|Ho mangiato
past-be|È arrivata
read|Signs, messages, a menu`),
  'spanish-reading': read('es.r.', `gist|Get the gist first
cognates|Words you already half know
false-friends|False friends
signs|Signs that tell you what to do
food|Food and the kitchen
house|Around the house
town|Getting around
money|Money and shopping
who|Who does it?
pronouns|What does “lo” stand for?
numbers|Numbers, times and prices
little-words|Words that turn it around
body|The body and the doctor
weather|The weather
work|School and work
feelings|Feelings
tech|Phones and computers
pasts|The scene and what happened
first|What came first?
guess|A word you don’t know
implied|What it doesn’t say
opinion|Fact or opinion?
tone|Tone
whole|A longer text, start to end`),
  'spanish-by-ear': read('hear.es.', `slide|Los otros, un amigo
same-vowel|Va a ir, la abuela
glide|Lo he hablado, me imagino
al-del|El, al, del
chunks|¿Qué vas a hacer?
lo-le|Lo vi, le di
se|Se fue, se rompió
a|Voy a ver, veo a Ana
que|Creo que sí, el que quiero
de-en|De, en, con
weight|Hablo or habló
aba-ara|Hablaba or hablará
hable|Hable or hablé
who|Come, comes, comen
two-pasts|Comía or comió
will-would|Comeré or comería
numbers|Sesenta or setenta
prices|How much is it?
times|What time?
dates|What day?
phone|A phone number
questions|Which question was it?
not-yet|Ya no, todavía no
halves|Two halves and a hinge
requests|Someone asks you to
voicemail|A voicemail
directions|Getting there
change|A change of plans
announcement|An announcement
story|A story`),
  'italian-by-ear': read('hear.it.', `ci-chi|Chi, ci, che, ce
gn-gli|Bagno, figlio
sc|Pesce, pesche
z-s|Piazza, casa
double|Nono or nonno
articles|Il, lo, la, l’
joined|Nel, al, del, dal
be-have|È, ho, hai, ha
plural|Libro, libri
who|Parlo, parli, parla
numbers|Sessanta or settanta
times|At what time?
prices|What price, what day?
sentences|A whole sentence
questions|Which question was it?
message|A message
out|Out and about
story|A little story`),
  maps: read('map.', `continents|Seven continents, five oceans
north-europe|The north of Europe
west-europe|The west of Europe
middle-europe|The middle and the east of Europe
southeast-europe|The southeast of Europe
west-asia|Around Türkiye
arabia|Arabia and the Gulf
south-asia|From Kazakhstan to Sri Lanka
east-asia|East and Southeast Asia
pacific|From Malaysia to Fiji
sahara|The Sahara and its edges
west-africa|The coast of West Africa
central-africa|The middle of Africa
east-africa|The east of Africa
southern-africa|The south of Africa
central-america|Mexico, Central America and the big islands
south-america|South America
us-northeast|The Northeast
us-south|The South
us-midwest|The Midwest
us-west|The West
flag-crosses|Crosses
flag-bands|Three bands, and flags that look alike
flag-sky|Moons, stars and suns`),
  earth: read('earth.', `rocks|How rock turns into other rock
layers|Which layer came first
clock|Clocks in the rock
deep-time|Four and a half billion years
inside|What’s down there, and who says
edges|Reading the edge of a plate
quakes|Finding an earthquake, and sizing it up
volcanoes|Why some volcanoes explode
wind|Why wind blows, and which way
dew|Humidity and the dew point
storms|Storms, and what to do
tides|Tides and currents
trend|Reading a line that jumps
warming|What warms the planet, and who says
sure|What feeds on itself, and what’s a range
seasons|Seasons are a lean, not a distance
moon|Phases and eclipses
days|Days, years and the stars’ clock
far|How far is far
planets|What makes a planet what it is
orbits|How to change an orbit
stars|How stars live and end
starlight|Reading starlight
worlds|Looking for other worlds`),
} as const
