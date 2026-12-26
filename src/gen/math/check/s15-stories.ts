// The story lines of 15.08, read by check/story.ts: what a printed story says,
// and how to work it out. Each one goes step by step, adding one term at a
// time, and none uses a formula for a sum. Test code only.

/** What's reached after n terms that start at a and change by the same amount, or by the same number of times: the last one, and all of them. */
const adds = (a: number, d: number, n: number) => { let x = a, all = a; for (let i = 1; i < n; i++) { x += d; all += x } return { last: x, all } }
const times = (a: number, r: number, n: number) => { let x = a, all = a; for (let i = 1; i < n; i++) { x *= r; all += x } return { last: x, all } }
/** The one whole number that makes it so. */
const seek = (ok: (k: number) => boolean) => { const fit = Array.from({ length: 400 }, (_, i) => i + 1).filter(ok); if (fit.length !== 1) throw new Error(`${fit.length} numbers fit`); return fit[0] }

type Line = readonly [words: string, solution: (...n: number[]) => number]
/** The same story told with "twice" and "three times", and with "four times" where that comes up. */
const fold = (words: string, solution: (r: number) => (...n: number[]) => number, most: 3 | 4 = 3): Line[] => ([['twice', 2], ['three times', 3], ['four times', 4]] as const).slice(0, most - 1).map(([t, r]) => [words.replace('TIMES', t), solution(r)] as const)

export const LINES_1508: readonly Line[] = [
  ['A theater has # rows of seats. The front row has # seats, and every row after it has # more', (n, a, d) => adds(a, d, n).all],
  ['Cans are stacked in # rows for a display. The bottom row has # cans, and each row above it has # fewer', (n, a, d) => adds(a, -d, n).all],
  ['saves # in the first week. Every week after that, .. saves # more than the week before. How much is saved in the first # weeks altogether', (a, d, n) => adds(a, d, n).all],
  ['plays the piano for # minutes on the first day of a challenge. Each day after that is # minutes longer than the day before. How many minutes is that in the first # days', (a, d, n) => adds(a, d, n).all],
  ['They read # pages on the first day, and # more pages every day than the day before. How many pages have they read after # days', (a, d, n) => adds(a, d, n).all],
  ['A fan-shaped patio is laid in # curved rows. The smallest row takes # tiles, and each row after it takes # more', (n, a, d) => adds(a, d, n).all],
  ['A team runs # laps at its first practice. Each practice after that has # laps more than the one before. How many laps has the team run after # practices', (a, d, n) => adds(a, d, n).all],
  ['A clock chimes once at one o’clock, twice at two o’clock.. from one o’clock through # o’clock', (n) => adds(1, 1, n).all],
  ['A robot race gives prizes to the first # places. First place wins #, and each place after it wins # less', (n, a, d) => adds(a, -d, n).all],
  ['A sunflower is # centimeters tall when a class first measures it. They measure it once a week, and it’s # centimeters taller every time. How tall is it the #.. time', (a, d, n) => adds(a, d, n).last],
  ['A parking garage charges # for the first hour and # for every hour after that. .. parks for # hours', (a, d, n) => adds(a, d, n).last],
  ['Along a trail, the first marker is # yards from the gate. After that, there’s a marker every # yards. How far from the gate is the #.. marker', (a, d, n) => adds(a, d, n).last],
  ['In a stadium, the front row of one section has # seats. Each row behind it has # more seats than the row in front. How many seats are in the #.. row', (a, d, n) => adds(a, d, n).last],
  ['The first bus of the afternoon leaves # minutes after noon. Then a bus leaves every # minutes. How many minutes after noon does the #.. bus leave', (a, d, n) => adds(a, d, n).last],
  ['A new candle is # centimeters tall. While it’s lit, it gets # centimeters shorter every hour. How tall is it after # hours', (a, d, n) => { let x = a; for (let i = 0; i < n; i++) x -= d; return x }],
  ['A rain barrel has # gallons in it when a gardener opens its tap. Every minute, # gallons run out. How many gallons are in the barrel after # minutes', (a, d, n) => { let x = a; for (let i = 0; i < n; i++) x -= d; return x }],
  ['There are # centimeters of snow on the ground when a storm begins. Every hour of the storm adds # more. How deep is the snow # hours into the storm', (a, d, n) => { let x = a; for (let i = 0; i < n; i++) x += d; return x }],
  ['School is closed for snow. .. calls # people, each of them calls # others, and so on.. how many people have been called after # rounds', (a, r, n) => times(a, r, n).all],
  ...fold('A video gets # views on its first day. Every day after that, it gets TIMES as many views as the day before... How many views does it have after # days', (r) => (a, n) => times(a, r, n).all),
  ...fold('drops a single coin into an empty jar on the first day of the month. Each day after that, .. drops in TIMES as many coins as the day before. How many coins are in the jar after # days', (r) => (n) => times(1, r, n).all),
  ...fold('drops # coins into an empty jar on the first day of the month. Each day after that, .. drops in TIMES as many coins as the day before. How many coins are in the jar after # days', (r) => (a, n) => times(a, r, n).all),
  ...fold('The first step draws # dots, and every step after it adds TIMES as many dots as the step before added. How many dots does the pattern have after # steps', (r) => (a, n) => times(a, r, n).all, 4),
  ...fold('In the first second # bulbs come on, and in every second after that, TIMES as many come on as in the second before. None go off... How many bulbs are on after # seconds', (r) => (a, n) => times(a, r, n).all),
  ['A factory in a game builds # robots on the first day. Each new robot builds # more the next day, and then stops building... How many robots are there after # days', (a, r, n) => times(a, r, n).all],
  ...fold('Water lilies cover # square feet of a pond in the first week. In each week after that, they spread over TIMES as many new square feet as in the week before. How many square feet do they cover after # weeks', (r) => (a, n) => times(a, r, n).all),
  ['has one sheet of paper and cuts it into # pieces. Then each of those is cut into # pieces, and so on. How many pieces are there after # rounds', (r, _, n) => times(1, r, n + 1).last],
  ['has # sheets of paper and cuts each into # pieces. Then each of those is cut into # pieces, and so on. How many pieces are there after # rounds', (a, r, _, n) => times(a, r, n + 1).last],
  ['has # yeast cells in one small drop. Every two hours, there are twice as many cells in the drop as before. How many cells are in the drop after # hours', (a, h) => { let x = a; for (let t = 2; t <= h; t += 2) x += x; return x }],
  ['has # yeast cells in one small drop. Every four hours, there are three times as many cells in the drop as before. How many cells are in the drop after # hours', (a, h) => { let x = a; for (let t = 4; t <= h; t += 4) x = x + x + x; return x }],
  ['A chess tournament starts with # players', (p) => { let left = p, games = 0; while (left > 1) { games += left / 2; left /= 2 } return games }],
  ['A ball is dropped from # feet. Every bounce takes it back up half as high as it fell.. when it hits the ground for the #.. time', (h, n) => { let far = h, up = h; for (let hit = 1; hit < n; hit++) { up /= 2; far += up; far += up } return far }],
  ['A new theater will have # seats. The front row has #, and each row after it has # more', (t, a, d) => seek((n) => adds(a, d, n).all === t)],
  ['saves # in the first week, and each week saves # more than the week before. A used guitar costs #', (a, d, t) => seek((n) => adds(a, d, n).all === t)],
  ['has # cups to stack in a flat tower. The top row gets one cup, and each row below gets # more', (t, d) => seek((n) => adds(1, d, n).all === t)],
  ['has # cups to stack in a flat tower. The top row gets # cups, and each row below gets # more', (t, a, d) => seek((n) => adds(a, d, n).all === t)],
  ...fold('A song is played # times on the day it comes out. Every day after that, it’s played TIMES as many times as the day before. Now it has been played # times in all', (r) => (a, t) => seek((n) => n < 20 && times(a, r, n).all === t)),
  ['A concert hall has # seats in # rows. Every row has # more seats than the row in front', (t, n, d) => seek((a) => adds(a, d, n).all === t)],
  ['An art contest shares # among # winners. Each winner gets # less than the one above', (t, n, d) => seek((a) => a > (n - 1) * d && adds(a, -d, n).all === t)],
  ...fold('In a game, each level gives TIMES as many coins as the level before. After # levels, .. has # coins from them in all', (r) => (n, t) => seek((a) => times(a, r, n).all === t), 4),
]
