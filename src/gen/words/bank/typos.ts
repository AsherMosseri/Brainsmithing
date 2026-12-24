// Real words one slip away from an answer: typing one is a different word, not
// a misspelling. Words the bank teaches are known already (words.ts).

const LIST = `
mitigate: motivating mutilating
infer: inter inner interred
refute: refuse refused refuses repute refuge
candid: candied
undermine: underline underlined underlines underlining undetermined
ambiguous: ambitious
foster: faster fester footer festered
arbitrary: arbitrage
premise: promise promises precise
bolster: booster blister
precedent: president
convey: convoy convoys covey
contend: content contents contented
deplete: delete deleted deletes deleting
novel: navel hovel
lucid: lurid
impartial: imperial
adverse: averse
candor: condor cantor
deterrent: detergent determent
latent: patent lament latest
elicit: illicit solicit
pervasive: persuasive
cynical: conical
capricious: capacious
integrity: intensity
inevitable: inequitable inimitable
innate: inmate
intricate: intimate
curtail: curtain curtains
allude: elude allure eluded eludes eluding allured
instigate: investigate investigating
amicable: amiable
novice: notice notices
subside: subsidy subsidize
stringent: strident astringent
component: competent
perpetual: perceptual
aptitude: altitude attitude altitudes attitudes
sparse: spare parse
transient: transit
ironic: iconic ionic
adversary: adversity
avert: alert advert alerted alerts
meager: merger eager
devise: device devices
credible: edible creditable
complacent: complaisant
facet: faucet faucets face faced faces
defiant: deviant
constrain: contain constraint constraints
rampant: rampart
waver: waiver waivers water wafer wager weaver waves waved
ample: amble apple sample
dearth: death deaths
imminent: immanent
amenable: amendable
revere: reverse severe reversed reverses reversing
commend: command comment commands comments commanded commented commanding commenting
inception: inspection infection injection insertion invention intention
equitable: equable
ramification: ratification
shrewd: shred shrews
mediate: meditate medicate meditated medicated meditates medicates
prowess: process
contingent: continent
yearn: year learn yarn yearly
nimble: nibble thimble
perpetuate: perpetrate perpetrated perpetrates
insidious: invidious
hoard: board heard horde
refrain: restrain retrain
disparate: desperate
eccentric: egocentric
overt: over overs
diverge: diverse divorce
ponder: pounder powder wonder pander
impeccable: implacable
qualm: quail
stark: star start spark stork stalk shark stack
venerable: vulnerable
revive: revise relive revised relived revises
scour: sour scout score scouted scored
stipulation: simulation stimulation
optimal: optical
`
export const TYPOS: Readonly<Record<string, readonly string[]>> = Object.fromEntries(LIST.trim().split('\n').map((l) => { const [word, rest] = l.split(': '); return [word, rest.split(' ')] }))
