// Which days a made-up learner skips, comes to late, or has new material paused. Test code only.

export const DAY_OFF = (day: number) => day % 7 === 6 || (day >= 60 && day < 67) || (day >= 120 && day < 134)
export const LATE = (day: number) => day % 17 === 9
export const PAUSED = (day: number) => day >= 90 && day < 95
