// The two maps with a number on each place that this page's lessons and longer
// questions read. Their shapes are the ones Maps and flags draws (ui/maps). What a
// screen reader is told has every number that's on the map, place by place, from
// west to east or north to south.

import type { Atlas } from '../plain/kit.ts'

type Year = readonly [id: string, name: string, year: number]
/** When each joined the United Nations, along the coast from the northwest. */
export const UN_YEARS: readonly Year[] = [['sn', 'Senegal', 1960], ['gm', 'The Gambia', 1965], ['gw', 'Guinea-Bissau', 1974], ['gn', 'Guinea', 1958], ['sl', 'Sierra Leone', 1961], ['lr', 'Liberia', 1945], ['ci', 'Côte d’Ivoire', 1960], ['gh', 'Ghana', 1957], ['tg', 'Togo', 1960], ['bj', 'Benin', 1960]]
/** When women could vote in every election there, and never lost it again. */
export const VOTE_YEARS: readonly Year[] = [['wa', 'Washington', 1910], ['or', 'Oregon', 1912], ['ca', 'California', 1911], ['nv', 'Nevada', 1914], ['id', 'Idaho', 1896], ['mt', 'Montana', 1914], ['wy', 'Wyoming', 1869], ['ut', 'Utah', 1896], ['co', 'Colorado', 1893], ['az', 'Arizona', 1912], ['nm', 'New Mexico', 1920]]
const two = (y: number) => String(y % 100)
const each = (years: readonly Year[]) => years.map(([, name, y]) => `${name}, ${y}`).join('; ')

export const UN_MAP: Atlas = { t: 'map', region: 'west-africa', tall: 0.656, tags: UN_YEARS.map(([id, , y]) => [id, two(y)] as const), said: `A map of West Africa’s coast, with the year each country joined the United Nations. Along the coast from the northwest to the southeast: ${each(UN_YEARS)}.` }
export const VOTE_MAP: Atlas = { t: 'map', region: 'us-west', tall: 1.141, tags: VOTE_YEARS.map(([id, , y]) => [id, two(y)] as const), said: `A map of the western states, with the year women won the vote there for good. ${each(VOTE_YEARS)}. Alaska and Hawaii have no number.` }
/** What the numbers in the circles are, said beside the map. */
export const UN_KEY = 'The number is the year it joined the United Nations: 60 is 1960.'
export const VOTE_KEY = 'The number is the year women won the vote there for good. 69, 93 and 96 are in the 1800s. The rest are in the 1900s.'
