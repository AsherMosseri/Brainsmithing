// Re-scores real alliance-match breakdowns (FTCScout's match JSON, one file
// per event) with the app's scoring engine and reports any field that differs.
// A mismatch after a Team Update means a scoring rule changed. The data stays
// on the Mac: pass its folder, e.g.
//   npx tsx scripts/ftc-regression.ts ~/somewhere/evm
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { rankingPoints, score, type AllianceState, type Element, type MatchState } from '../src/subjects/ftc/scoring.ts'

type Side = Record<string, number | boolean | string[] | string>
const dir = process.argv[2]
if (!dir) { console.error('usage: ftc-regression <folder of event match files>'); process.exit(2) }

const el = (s: string): Element => (s === 'Pollen' ? 'P' : s === 'RedNectar' || s === 'Red' ? 'R' : s === 'BlueNectar' || s === 'Blue' ? 'B' : (() => { throw new Error(`element ${s}`) })())
const alliance = (x: Side): AllianceState => ({
  robots: [
    { leave: x.autoLeave1 !== 0, autoPark: x.autoParkPoints1 !== 0, park: x.dcParkPoints1 !== 0 },
    { leave: x.autoLeave2 !== 0, autoPark: x.autoParkPoints2 !== 0, park: x.dcParkPoints2 !== 0 },
  ],
  autoTips: x.autoHiveTips as number, teleTips: x.dcHiveTips as number,
  cell: x.dcHivePollenNectar as number, garden: x.dcGardenPollenNectar as number,
  minor: x.minorsCommitted as number, major: x.majorsCommitted as number,
})
const FLOWERS = ['redAllianceFlowerState', 'blueAllianceFlowerState', 'scoringFlowerState', 'audienceFlowerState']

let rows = 0, bad = 0
const seen = new Set<string>()
for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
  for (const m of JSON.parse(readFileSync(join(dir, f), 'utf8')) as { scores?: { red?: Side; blue?: Side } }[]) {
    const red = m.scores?.red, blue = m.scores?.blue
    if (!red || !blue) continue
    // Which end of a FLOWER list is the top isn't settled: no FLOWER in the data so
    // far holds both colours of NECTAR, so either order scores the same. This
    // assumes top first; the first two-colour FLOWER will show if that's wrong.
    const flowers = FLOWERS.map((k) => [...((red[k] as string[]) ?? [])].map(el).reverse())
    const ms: MatchState = { red: alliance(red), blue: alliance(blue), flowers }
    for (const [c, x] of [['red', red], ['blue', blue]] as const) {
      rows++
      const s = score(ms, c), rp = rankingPoints(ms, c)
      const want = { auto: x.autoPoints, teleop: x.dcPoints, flower: x.dcFlowerPoints, foul: x.penaltyPointsByOpp, total: x.totalPoints, swarm: x.swarmRp, p1: x.pollinator1Rp, p2: x.pollinator2Rp }
      const got = { auto: s.auto, teleop: s.teleop, flower: s.flower, foul: s.foul, total: s.total, swarm: rp.swarm, p1: rp.pollinator1, p2: rp.pollinator2 }
      const diff = Object.keys(want).filter((k) => want[k as keyof typeof want] !== got[k as keyof typeof got])
      if (diff.length) {
        bad++
        const key = diff.join(',')
        if (!seen.has(key) || bad <= 5) { seen.add(key); console.log(`${f} match ${(m as { id?: number }).id} ${c}: ${diff.map((k) => `${k} ${String(got[k as keyof typeof got])} vs ${String(want[k as keyof typeof want])}`).join('; ')}`) }
      }
    }
  }
}
console.log(`${rows - bad} of ${rows} alliance-match breakdowns match`)
process.exit(bad ? 1 : 0)
