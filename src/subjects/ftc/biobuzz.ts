// The 2026-27 game's numbers, in one dated place. Every numeric rule the app
// teaches or scores with is read from here, so a Team Update that changes one
// changes it everywhere (and a test pins the version that was checked).
// Facts and numbers only, in our own words; no manual text.

export const BIOBUZZ = {
  /** Competition Manual version these were checked against, and when. */
  ver: 'TU15',
  checkedOn: '2026-12-27',
  /** Points per achievement (manual Table 10-2). */
  points: {
    leave: 3, // per robot, end of AUTO
    autoPark: 5, // per robot, end of AUTO
    park: 5, // per robot, end of the match
    tip: 20, // per HIVE tip, AUTO or TELEOP
    cell: 2, // per element left in the upward-facing CELL at the end
    flowerBonus: 5, // per FLOWER where the alliance's NECTAR is the lowest
    flowerOwned: 2, // per element in a FLOWER the alliance owns (its NECTAR is the highest)
    garden: 1, // per element in the alliance's own GARDEN
  },
  /** Points credited to the other alliance (Table 10-4). */
  fouls: { minor: 5, major: 20 },
  /** Ranking point thresholds (Tables 10-2 and 10-3; kept by TU10). The FIRST Championship's are still to come, and a Premier event may set its own. */
  rp: { swarm: 16, pollinator1: 4, pollinator2: 7, win: 3, tie: 1 },
  /** Field timer cues, seconds (Table 9-1). AUTO counts 2:30 to 2:00; TELEOP 2:00 to 0:00. */
  timing: { auto: 30, transition: 8, teleop: 120, nectarOpens: 60, endgameWhistle: 20 },
  /** NECTAR per alliance: in its upward CELL at the start, and with its human player. */
  nectar: { inCell: 3, inArea: 5 },
  /** A pin may last this long; then a MAJOR, and another for every further this-many seconds (G421). */
  pinSeconds: 3,
  /** Elements one robot may control at once (G407). */
  controlLimit: 4,
} as const

export type Config = typeof BIOBUZZ
