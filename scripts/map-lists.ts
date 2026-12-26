// What scripts/maps.ts draws: the regions and their windows, which countries
// each one asks about, whose code is whose, and which flags are kept.

/** The three digits of ISO 3166-1, as the atlas has them, then the two letters. */
export const ISO: Readonly<Record<string, string>> = Object.fromEntries((
  '004af 008al 010aq 012dz 016as 020ad 024ao 028ag 031az 032ar 036au 040at 044bs 048bh 050bd 051am 052bb 056be 060bm 064bt 068bo 070ba 072bw 074bv 076br 084bz 086io 090sb 092vg 096bn 100bg 104mm 108bi 112by 116kh 120cm 124ca 132cv 136ky 140cf 144lk 148td 152cl 156cn 158tw 162cx 166cc 170co 174km 175yt 178cg 180cd 184ck 188cr 191hr 192cu 196cy 203cz 204bj 208dk 212dm 214do 218ec 222sv 226gq 231et 232er 233ee 234fo 238fk 239gs 242fj 246fi 248ax 250fr 254gf 258pf 260tf 262dj 266ga 268ge 270gm 275ps 276de 288gh 292gi 296ki 300gr 304gl 308gd 312gp 316gu 320gt 324gn 328gy 332ht 334hm 336va 340hn 344hk 348hu 352is 356in 360id 364ir 368iq 372ie 376il 380it 384ci 388jm 392jp 398kz 400jo 404ke 408kp 410kr 414kw 417kg 418la 422lb 426ls 428lv 430lr 434ly 438li 440lt 442lu 446mo 450mg 454mw 458my 462mv 466ml 470mt 474mq 478mr 480mu 484mx 492mc 496mn 498md 499me 500ms 504ma 508mz 512om 516na 520nr 524np 528nl 531cw 533aw 534sx 535bq 540nc 548vu 554nz 558ni 562ne 566ng 570nu 574nf 578no 580mp 581um 583fm 584mh 585pw 586pk 591pa 598pg 600py 604pe 608ph 612pn 616pl 620pt 624gw 626tl 630pr 634qa 638re 642ro 643ru 646rw 652bl 654sh 659kn 660ai 662lc 663mf 666pm 670vc 674sm 678st 682sa 686sn 688rs 690sc 694sl 702sg 703sk 704vn 705si 706so 710za 716zw 724es 728ss 729sd 732eh 740sr 744sj 748sz 752se 756ch 760sy 762tj 764th 768tg 772tk 776to 780tt 784ae 788tn 792tr 795tm 796tc 798tv 800ug 804ua 807mk 818eg 826gb 831gg 832je 833im 834tz 840us 850vi 854bf 858uy 860uz 862ve 876wf 882ws 887ye 894zm'
).split(' ').map((x) => [x.slice(0, 3), x.slice(3)]))
/** Census numbers of the states, and their letters. */
export const STATE: Readonly<Record<string, string>> = Object.fromEntries((
  '01al 02ak 04az 05ar 06ca 08co 09ct 10de 11dc 12fl 13ga 15hi 16id 17il 18in 19ia 20ks 21ky 22la 23me 24md 25ma 26mi 27mn 28ms 29mo 30mt 31ne 32nv 33nh 34nj 35nm 36ny 37nc 38nd 39oh 40ok 41or 42pa 44ri 45sc 46sd 47tn 48tx 49ut 50vt 51va 53wa 54wv 55wi 56wy'
).split(' ').map((x) => [x.slice(0, 2), x.slice(2)]))

type Box = readonly [west: number, south: number, east: number, north: number]
const region = (box: Box, asked: string) => ({ box, asked: asked.split(' ') })
/** Each window in degrees, and the countries that get a number in it. */
export const REGIONS = {
  'north-europe': region([-25, 53, 36.5, 72.6], 'is no se fi dk ee lv lt'),
  'west-europe': region([-13, 35.5, 19, 59.5], 'ie gb fr be nl lu de ch es pt'),
  'middle-europe': region([4.5, 36, 43.5, 60], 'it at si cz sk hu pl by ua ru'),
  'southeast-europe': region([12.5, 34.5, 31.5, 49], 'hr ba rs me al mk gr bg ro md'),
  'west-asia': region([25, 29, 51, 44], 'tr ge am az sy lb il jo cy'),
  arabia: region([33, 12, 64, 40], 'iq ir kw sa bh qa ae om ye'),
  'south-asia': region([44, 5, 99, 56], 'kz uz tm kg tj af pk in np bt bd lk'),
  'east-asia': region([73, 5, 146, 54], 'cn mn kp kr jp vn la kh th mm'),
  pacific: region([92, -52, 183, 20], 'my sg bn id ph tl pg au nz fj sb vu'),
  sahara: region([-18, 7, 37, 38], 'ma dz tn ly eg mr ml bf ne td'),
  'west-africa': region([-18, 3.5, 4.5, 18], 'sn gm gw gn sl lr ci gh tg bj'),
  'central-africa': region([2, -14, 32, 15], 'ng cm cf gq ga cg cd st rw bi'),
  'east-africa': region([20, -12.5, 53, 23], 'sd ss er dj et so ke ug tz'),
  'southern-africa': region([10, -35.5, 52, -4], 'ao zm mw mz zw bw na za ls sz mg'),
  'central-america': region([-107, 6.5, -67.5, 27], 'mx gt bz sv hn ni cr pa cu jm ht do'),
  'south-america': region([-90, -56.6, -26, 13], 'co ve gy sr ec pe br bo py uy ar cl'),
} as const satisfies Record<string, { box: Box; asked: readonly string[] }>
export type RegionId = keyof typeof REGIONS

/** Windows on the US atlas, in its own units (975 by 610), with Alaska and Hawaii in their corner. */
export const STATE_REGIONS = {
  'us-northeast': { box: [738, 40, 965, 300], asked: 'me nh vt ma ri ct ny nj pa de md'.split(' ') },
  'us-south': { box: [288, 215, 900, 612], asked: 'va wv nc sc ga fl ky tn al ms ar la ok tx'.split(' ') },
  'us-midwest': { box: [340, 60, 800, 400], asked: 'oh mi in il wi mn ia mo nd sd ne ks'.split(' ') },
  'us-west': { box: [-62, 5, 470, 612], asked: 'wa or ca nv id mt wy ut co az nm ak hi'.split(' ') },
} as const

/** Boxes around Alaska and Hawaii, on the same atlas: they're drawn away from their place, and Alaska about a third as wide and as tall as it should be. */
export const INSETS: Readonly<Record<string, readonly [number, number, number, number]>> = { ak: [-60, 459, 208, 610], hi: [211, 520, 338, 610] }
/** The lakes big enough to be taken for a sea, or missed: by their names in Natural Earth's list. The Caspian isn't in it, since no country's shape there covers it. */
export const LAKES = ['Lake Superior', 'Lake Michigan', 'Lake Huron', 'Lake Erie', 'Lake Ontario', 'Lake Saint Clair', 'Lake Victoria', 'Lake Tanganyika', 'Lake Malawi', 'Lake Turkana', 'Lake Albert', 'Lake Ladoga', 'Lake Onega', 'Vänern', 'IJsselmeer', 'Lake Baikal', 'Lake Balkhash', 'North Aral Sea', 'South Aral Sea', 'Lago Titicaca', 'Lago de Nicaragua']

/**
 * Countries marked by a pin in a place nobody disputes, and not by a color over
 * their ground: what the atlas draws as theirs isn't all they claim, or all the
 * world agrees on.
 */
export const PINS: Readonly<Record<string, readonly [number, number]>> = {
  ua: [30.5, 50.4], ru: [37.6, 55.7], rs: [20.5, 44.4], md: [28.6, 47.2], cy: [33, 34.8], ge: [44.8, 41.7], am: [44.5, 40.3], az: [49, 40.4], il: [34.9, 32], sy: [37.2, 35.3],
  in: [77, 23], pk: [68.5, 28], cn: [110, 32], ma: [-6.3, 32.3], so: [45, 3], ve: [-65.5, 7], gy: [-58.25, 5.5], bz: [-88.6, 17.8], gt: [-90.4, 15],
}

const list = (s: string) => s.split(' ')
/**
 * Which continent each country is drawn with. Russia is cut along the Urals.
 * Turkey, Georgia, Armenia, Azerbaijan, Kazakhstan and Cyprus go with Asia,
 * Egypt with Africa: a map has to put them somewhere, and no question asks.
 */
export const CONTINENT: Readonly<Record<string, readonly string[]>> = {
  europe: list('al at ba be bg by ch cz de dk ee es fi fr gb gr hr hu ie is it lt lu lv md me mk nl no pl pt ro rs se si sk ua xkosovo xcrimea'),
  asia: list('ae af am az bd bn bt cn cy ge id il in iq ir jo jp kg kh kp kr kw kz la lb lk mm mn my np om ph pk ps qa sa sy th tj tl tm tr tw uz vn ye xncyprus'),
  africa: list('ao bf bi bj bw cd cf cg ci cm dj dz eg eh er et ga gh gm gn gq gw ke lr ls ly ma mg ml mr mw mz na ne ng rw sd sl sn so ss sz td tg tn tz ug za zm zw xsomaliland'),
  'north-america': list('bs bz ca cr cu do gl gt hn ht jm mx ni pa pr sv tt us'),
  'south-america': list('ar bo br cl co ec fk gy pe py sr uy ve'),
  oceania: list('au fj nc nz pg sb vu'),
  antarctica: list('aq tf'),
}
/** A place well out in each ocean, on a map with Africa in the middle. */
export const OCEANS: Readonly<Record<string, readonly [number, number]>> = { pacific: [-140, 0], atlantic: [-35, 28], indian: [78, -25], arctic: [-5, 80], southern: [-150, -62] }
/** Ground that one state runs and another claims, or whose standing is argued over. It's on the map, and no question names it. */
export const UNSETTLED = list('xcrimea xkosovo xncyprus xsomaliland xsiachenglacier eh ps tw')

export const FLAGS = list('dk se no fi is gb au nz ch gr ge jm to fr it ie be de nl lu ru ro td id mc pl ci hu bg ml gn sn at lv ee lt gh cm et tr tn pk dz my sg az mr so vn cn cu cl jp bd ar uy kz na mk rw np ph pa')
