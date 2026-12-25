// Every lesson's name, for the Lessons page to say what's next without fetching a
// subject. Kept by hand beside the subjects: titles.test.ts says when one is off.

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
states|A small state machine`),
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
sure|As sure as you should be`),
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
} as const
