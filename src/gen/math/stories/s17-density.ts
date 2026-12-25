// 17.17 Density and geometric models: how much there is in each square or
// cubic unit, with the size worked out from a shape first.

import { as, fr, hundredths, Q, S, sol, t1, type Frame, type Rng, type Solved } from './kit.ts'
import { cutOff } from '../../frac.ts'

type V = Record<string, number>
const pick = (a: [number, number, number?], l: [number, number, number?], w: [number, number, number?]): Frame['pick'] => (r) => {
  const one = ([lo, hi, by = 1]: [number, number, number?]) => r.int(lo, hi) * by, v = { d: one(a), l: one(l), w: one(w) }
  return v.l > v.w ? v : null
}
/** So many in each square unit of a rectangle: how many in all. */
const inAll = (v: V, each: string, unit: string): Solved => sol(v.d * v.l * v.w, [`Find the area first: ${S(v.l)} × ${S(v.w)} = ${S(v.l * v.w)} square ${unit}.`, `Each square ${each} has ${S(v.d)}, so multiply: ${S(v.d)} × ${S(v.l * v.w)} = ${S(v.d * v.l * v.w)}.`], [
  [v.d * (v.l + v.w), 'That adds the two sides. The area multiplies them.'], [v.l * v.w, `That’s the area. Multiply it by how many are in each square ${each}.`], [v.d * v.l, 'That uses one side only. Multiply by the area.'],
])
const amount: Frame[] = as('how many in all', [
  fr('lettuce', '1', pick([2, 9], [6, 20], [2, 5]), (v) => `A garden bed is ${v.l} feet long and ${v.w} feet wide. It has ${v.d} lettuce plants in every square foot.`, () => 'How many lettuce plants are in the bed?', (v) => inAll(v, 'foot', 'feet')),
  fr('parade', '1', pick([2, 5], [30, 90], [8, 20]), (v) => `A crowd fills a street ${v.l} yards long and ${v.w} yards wide. There are about ${v.d} people in each square yard.`, () => 'At that rate, how many people are in the crowd?', (v) => inAll(v, 'yard', 'yards')),
  fr('solar', '1', pick([15, 22, 10], [8, 20], [3, 7]), (v) => `Solar panels cover part of a roof, ${v.l} meters by ${v.w} meters. In full sun they make ${v.d} watts for every square meter.`, () => 'How many watts do the panels make in full sun?', (v) => inAll(v, 'meter', 'meters')),
  fr('sign', '1', pick([4, 12, 12], [5, 14], [2, 4]), (v) => `A light-up sign is ${v.l} feet wide and ${v.w} feet tall. It has ${v.d} small lights in every square foot.`, () => 'How many lights does the sign have?', (v) => inAll(v, 'foot', 'feet')),
  fr('clover', '1', pick([3, 12], [20, 60], [10, 18]), (v) => `Students count about ${v.d} clover flowers in each square meter of a field. The field is ${v.l} meters long and ${v.w} meters wide.`, () => 'At that rate, how many clover flowers are in the whole field?', (v) => inAll(v, 'meter', 'meters')),
  fr('mosaic', '1', pick([2, 6, 8], [6, 15], [2, 5]), (v) => `A mosaic wall is ${v.l} feet long and ${v.w} feet high. Each square foot takes ${v.d} tiles.`, () => 'How many tiles does the wall take?', (v) => inAll(v, 'foot', 'feet')),
  fr('seed', '1', pick([20, 45], [12, 40], [5, 11]), (v) => `Grass seed goes down at ${v.d} grams for every square meter. A lawn is ${v.l} meters long and ${v.w} meters wide.`, () => 'How many grams of seed does the lawn need?', (v) => inAll(v, 'meter', 'meters')),
  fr('pixels', '1', pick([3, 9, 100], [5, 12], [2, 4]), (v) => `A small screen is ${v.l} inches wide and ${v.w} inches tall. It has ${S(v.d)} pixels in every square inch.`, () => 'How many pixels does the screen have?', (v) => inAll(v, 'inch', 'inches')),
])

/** A total spread over a size: how many for each unit of it. `one` is that unit. */
const forEach = (n: number, size: number, d: number, one: string, first?: string): Solved => sol(d, [first ?? `Density is how many there are for each ${one}. So divide the amount by the size.`, `${S(n)} ÷ ${S(size)} = ${S(d)}, so that’s ${S(d)} for each ${one}.`], [
  [Q(size, n), `That’s upside down. Divide the amount by the size, to get how many for each ${one}.`], [n - size, 'Those don’t subtract. Divide the amount by the size.'], [n * size, 'That multiplies. Divide the amount by the size.'],
])
const spread = (d: [number, number, number?], s: [number, number, number?]): Frame['pick'] => (r) => { const one = ([lo, hi, by = 1]: [number, number, number?]) => r.int(lo, hi) * by, v = { d: one(d), s: one(s) }; return v.d !== v.s ? { ...v, n: v.d * v.s } : null }
const density: Frame[] = as('density', [
  fr('county', '1', spread([4, 45, 10], [2, 9, 100]), (v) => `A county has ${S(v.n)} people. It covers ${S(v.s)} square miles.`, () => 'How many people are there for each square mile?', (v) => forEach(v.n, v.s, v.d, 'square mile')),
  fr('orchard', '1', spread([40, 95], [6, 30]), (v) => `An orchard has ${S(v.n)} apple trees on ${v.s} acres.`, () => 'How many trees are there for each acre?', (v) => forEach(v.n, v.s, v.d, 'acre')),
  fr('metal', '1', spread([3, 19], [12, 60]), (v) => `A lump of metal has a volume of ${v.s} cubic centimeters. Its mass is ${S(v.n)} grams.`, () => 'What is its density, in grams per cubic centimeter?', (v) => forEach(v.n, v.s, v.d, 'cubic centimeter', 'Density is how much mass is in each cubic centimeter. So divide the mass by the volume.')),
  fr('puffins', '1', spread([25, 140], [4, 18]), (v) => `Scientists count ${S(v.n)} puffins on a small island. The island is ${v.s} acres.`, () => 'How many puffins are there for each acre?', (v) => forEach(v.n, v.s, v.d, 'acre')),
  fr('library', '1', spread([30, 90], [8, 25]), (v) => `A library wall has ${v.s} square feet of shelf front. It holds ${S(v.n)} thin comics in all.`, () => 'How many comics are there for each square foot of shelf front?', (v) => forEach(v.n, v.s, v.d, 'square foot')),
  fr('honeycomb', '1', spread([24, 30], [10, 60]), (v) => `A piece of honeycomb has an area of ${v.s} square inches. It has about ${S(v.n)} cells on one side.`, () => 'How many cells is that for each square inch?', (v) => forEach(v.n, v.s, v.d, 'square inch')),
  fr('city', '1', spread([12, 95, 100], [4, 40]), (v) => `A town of ${S(v.n)} people covers ${v.s} square kilometers.`, () => 'How many people live there for each square kilometer?', (v) => forEach(v.n, v.s, v.d, 'square kilometer')),
  fr('foam', '1', spread([12, 40], [2, 9]), (v) => `A big foam cube for a gym pit has a volume of ${v.s} cubic feet. Its mass is ${S(v.n)} ounces.`, () => 'What is its density, in ounces per cubic foot?', (v) => forEach(v.n, v.s, v.d, 'cubic foot', 'Density is how much mass is in each cubic foot. So divide the mass by the volume.')),
])

/** A box of something with a density of d tenths: its mass, a whole number. */
const solid = (tenth: number, l: [number, number], w: [number, number], h: [number, number]): Frame['pick'] => (r: Rng) => { const v = { d: tenth, l: r.int(...l), w: r.int(...w), h: r.int(...h) }; return v.l > v.w && v.l * v.w !== v.h && (v.d * v.l * v.w * v.h) % 10 === 0 ? v : null }
const boxOf = (v: V, unit = 'cubic centimeters', mass = 'grams'): Solved => {
  const size = v.l * v.w * v.h
  return sol(Q(v.d * size, 10), [`Find the volume first: ${S(v.l)} × ${S(v.w)} × ${S(v.h)} = ${S(size)} ${unit}.`, `Each one has a mass of ${t1(v.d)} ${mass}, so multiply: ${t1(v.d)} × ${S(size)} = ${S((v.d * size) / 10)}.`], [
    [Q(10 * size, v.d), 'That divides. Each cubic unit has that much mass, so multiply.'], [size, 'That’s the volume. Multiply it by the density.'], [Q(v.d * v.l * v.w, 10), 'That leaves out the third side. Volume is length × width × height.'],
  ])
}
const solids: Frame[] = as('mass of a box', [
  fr('aluminum', '23', solid(27, [8, 20], [4, 10], [2, 8]), (v) => `A solid aluminum block is ${v.l} cm long, ${v.w} cm wide and ${v.h} cm high. Aluminum’s density is 2.7 grams per cubic centimeter.`, () => 'What is the block’s mass, to the nearest gram?', (v) => boxOf(v), [2, 9, (x) => `Machining the block takes ${x} hours.`, 1, 'hours']),
  fr('glass', '23', solid(25, [20, 60], [10, 30], [1, 2]), (v) => `A sheet of glass is ${v.l} cm by ${v.w} cm, and ${v.h} cm thick. The density of glass is 2.5 grams per cubic centimeter.`, () => 'What is the mass of the sheet, to the nearest gram?', (v) => boxOf(v), [12, 40, (x) => `The sheet costs $${x}.`, 1, 'the price']),
  fr('oak', '23', solid(7, [30, 90], [8, 20], [2, 5]), (v) => `${v.who} cuts an oak board ${v.l} cm long, ${v.w} cm wide and ${v.h} cm thick for a shelf. Oak’s density is about 0.7 grams per cubic centimeter.`, () => 'What is the board’s mass, to the nearest gram?', (v) => boxOf(v), [2, 6, (x) => `The shelf will hold ${x} plants.`, 1, 'plants']),
  fr('ice', '23', solid(9, [12, 40], [10, 30], [5, 20]), (v) => `A block of ice for carving is ${v.l} cm by ${v.w} cm by ${v.h} cm. Ice has a density of about 0.9 grams per cubic centimeter.`, () => 'What is the block’s mass, to the nearest gram?', (v) => boxOf(v)),
  fr('granite', '23', solid(27, [20, 50], [10, 30], [3, 6]), (v) => `A granite paving stone is ${v.l} cm long, ${v.w} cm wide and ${v.h} cm thick. Granite has about 2.7 grams of mass in each cubic centimeter.`, () => 'What is the stone’s mass, to the nearest gram?', (v) => boxOf(v), [20, 60, (x) => `The path needs ${x} stones.`, 1, 'the number of stones']),
  fr('balsa', '23', solid(2, [20, 60], [5, 12], [1, 4]), (v) => `A model plane’s wing starts as a balsa block ${v.l} cm long, ${v.w} cm wide and ${v.h} cm thick. Balsa’s density is about 0.2 grams per cubic centimeter.`, () => 'What is the block’s mass, to the nearest gram?', (v) => boxOf(v)),
  fr('concrete', '23', (r) => ({ d: 24000, l: r.int(4, 12), w: r.int(2, 3), h: r.int(1, 2) }), (v) => `A concrete block for a sea wall is ${v.l} meters long, ${v.w} meters wide and ${v.h === 1 ? '1 meter' : `${v.h} meters`} high. Concrete has a mass of ${S(2400)} kilograms per cubic meter.`, () => 'What is the mass of the block, in kilograms?', (v) => boxOf(v, 'cubic meters', 'kilograms')),
  fr('tank', '23', (r) => { const v = { d: 75, l: r.int(4, 12), w: r.int(2, 3), h: r.int(2, 3) }; return (v.l * v.w * v.h) % 2 ? null : v }, (v) => `A fish tank at an aquarium is ${v.l} feet long, ${v.w} feet wide and ${v.h} feet deep inside. Each cubic foot holds about 7.5 gallons.`, () => 'How many gallons does the tank hold?', (v) => ({ ...boxOf(v, 'cubic feet', 'gallons'), steps: [`Find the volume first: ${v.l} × ${v.w} × ${v.h} = ${v.l * v.w * v.h} cubic feet.`, `Each one holds 7.5 gallons, so multiply: 7.5 × ${v.l * v.w * v.h} = ${S((v.d * v.l * v.w * v.h) / 10)}.`] }), [6, 25, (x) => `The tank is home to ${x} fish.`, 1, 'fish']),
])

/** From a total and a density back to a size, and maybe on to a missing side. */
const plain = (v: V, unit: string): Solved => sol(v.s, ['Density times size gives the total. So divide the total by the density to find the size.', `${S(v.n)} ÷ ${S(v.d)} = ${S(v.s)} ${unit}.`], [
  [v.n * v.d, 'That multiplies. The total is already given, so divide by the density.'], [v.n - v.d, 'Those don’t subtract. Divide the total by the density.'], [Q(v.d, v.n), 'That’s upside down. Divide the total by the density.'],
])
/** The mass and the density of a block (in tenths), and two of its sides. */
const missing = (tenth: number, l: [number, number], w: [number, number], h: [number, number]): Frame['pick'] => (r) => { const v = { d: tenth, l: r.int(...l), w: r.int(...w), h: r.int(...h) }, n = v.d * v.l * v.w * v.h; return v.l > v.w && n % 10 === 0 ? { ...v, n: n / 10 } : null }
const heightOf = (v: V, unit = 'cubic centimeters', what = 'density'): Solved => {
  const base = v.l * v.w, size = base * v.h
  return sol(v.h, [`Divide the total by the ${what} to find the volume: ${S(v.n)} ÷ ${t1(v.d)} = ${S(size)} ${unit}.`, `The volume is the base times the height, and the base is ${v.l} × ${v.w} = ${S(base)}.`, `So divide again: ${S(size)} ÷ ${S(base)} = ${S(v.h)}.`], [
    [size, 'That’s the volume. Divide it by the area of the base.'], [Q(v.n, base), `That leaves out the ${what}. Find the volume first.`], [Q(size, v.l), 'That divides by one side of the base. Divide by both.'],
  ])
}
const sizes: Frame[] = as('size from the total', [
  fr('deer', '23', spread([3, 12], [15, 90]), (v) => `A park ranger wants no more than ${v.d} deer for each square mile. The park’s herd has ${S(v.n)} deer.`, () => 'What is the smallest area, in square miles, that keeps to that limit?', (v) => plain(v, 'square miles'), [2, 9, (x) => `The park has ${x} entrances.`, 1, 'entrances']),
  fr('festival', '23', spread([2, 5], [40, 400, 10]), (v) => `A music festival plans on ${v.d} people for each square yard of lawn. It sells ${S(v.n)} lawn tickets.`, () => 'How large a lawn does it need, in square yards?', (v) => plain(v, 'square yards'), [4, 12, (x) => `There are ${x} bands.`, 1, 'bands']),
  fr('copper', '23', spread([9, 9], [12, 80]), (v) => `A copper statue has a mass of ${S(v.n)} grams. Copper’s density is about 9 grams per cubic centimeter.`, () => 'How much copper is in it, in cubic centimeters?', (v) => plain(v, 'cubic centimeters'), [10, 30, (x) => `The statue stands ${x} cm tall.`, 1, 'the statue’s height']),
  fr('strawberries', '23', spread([4, 6], [30, 120]), (v) => `Strawberry plants need room: ${v.d} plants for each square meter. ${v.who} has ${S(v.n)} plants to put in.`, () => 'How large a patch do they need, in square meters?', (v) => plain(v, 'square meters'), [3, 9, (x) => `Watering takes ${x} minutes a day.`, 1, 'minutes']),
  fr('clay', '23', missing(20, [6, 15], [4, 9], [3, 12]), (v) => `A block of clay has a mass of ${S(v.n)} grams and a density of 2 grams per cubic centimeter. Its base is ${v.l} cm by ${v.w} cm.`, () => 'How tall is the block, in centimeters?', (v) => heightOf(v)),
  fr('wax', '23', missing(9, [6, 20], [5, 10], [5, 20]), (v) => `A block of wax is ${v.l} cm long and ${v.w} cm wide. Its mass is ${S(v.n)} grams, and wax has a density of about 0.9 grams per cubic centimeter.`, () => 'How tall is the block, in centimeters?', (v) => heightOf(v)),
  fr('sandbox', '23', missing(16, [10, 30], [8, 20], [5, 15]), (v) => `Dry sand has a density of 1.6 grams per cubic centimeter. A tray ${v.l} cm long and ${v.w} cm wide holds ${S(v.n)} grams of it, spread flat.`, () => 'How deep is the sand, in centimeters?', (v) => heightOf(v)),
  fr('pool', '23', (r) => { const v = { d: 75, l: r.int(5, 12) * 2, w: r.int(4, 10), h: r.int(3, 6) }; return v.l > v.w ? { ...v, n: (75 * v.l * v.w * v.h) / 10 } : null }, (v) => `A pool is ${v.l} feet long and ${v.w} feet wide, with a flat bottom. It takes ${S(v.n)} gallons to fill, and each cubic foot holds about 7.5 gallons.`, () => 'How deep is the pool, in feet?', (v) => heightOf(v, 'cubic feet', 'gallons in each cubic foot'), [60, 90, (x) => `The water is ${x} degrees.`, 1, 'the temperature']),
])

/** Something round: 3.14 × r² × h × density (in tenths), to the nearest whole. Never close to halfway between two. */
const round = (tenth: number | [number, number], rad: [number, number], h: [number, number]): Frame['pick'] => (r) => { const v = { d: typeof tenth === 'number' ? tenth : r.int(...tenth) * 10, r: r.int(...rad), h: r.int(...h) }, part = (314 * v.r * v.r * v.h * v.d) % 1000; return v.r !== v.h && part && Math.abs(part - 500) > 120 ? v : null }
const cylinder = (v: V, cubes: string, of: string, kind: 'flat' | 'tall' | 'long' = 'long'): Solved => {
  const flat = kind === 'flat', base = 314 * v.r * v.r, whole = base * v.h, raw = Q(whole * v.d, 1000), near = Math.round((whole * v.d) / 1000)
  return { ...sol(near, [`${flat ? 'The area of a circle' : 'The circle at the end'} is 3.14 × ${v.r} × ${v.r} = ${S(hundredths(base))}${flat ? ` square ${cubes}` : ''}.`, ...(flat ? [] : [`Times its ${kind === 'tall' ? 'height' : 'length'}, the volume is ${S(hundredths(base))} × ${v.h} = ${S(hundredths(whole))} cubic ${cubes}.`]), `${of} So multiply: ${S(hundredths(whole))} × ${t1(v.d)} = ${S(cutOff(raw, 3))}. To the nearest whole number, that’s ${S(near)}.`], [
    [Math.round((4 * whole * v.d) / 1000), 'That squares the diameter. Use the radius.'], [Math.round((2 * 314 * v.r * v.h * v.d) / 1000), 'Square the radius: multiply it by itself, not by 2.'], [Math.round(whole / 100), 'That leaves out the density.'],
  ]), raw: cutOff(raw, 3) }
}
const rounds: Frame[] = as('something round', [
  fr('steel', '3', round(78, [1, 4], [8, 30]), (v) => `A solid steel rod has a radius of ${v.r} cm and is ${v.h} cm long. Steel’s density is about 7.8 grams per cubic centimeter. Use 3.14 for π.`, () => 'What is the rod’s mass, to the nearest gram?', (v) => cylinder(v, 'centimeters', 'Each has a mass of 7.8 grams.')),
  fr('candle', '3', round(9, [2, 5], [8, 24]), (v) => `${v.who} pours a candle with a radius of ${v.r} cm and a height of ${v.h} cm. The wax has a density of 0.9 grams per cubic centimeter. Use 3.14 for π.`, () => 'What is the candle’s mass, to the nearest gram?', (v) => cylinder(v, 'centimeters', 'Each has a mass of 0.9 grams.', 'tall'), [20, 60, (x) => `The candle burns for ${x} hours.`, 1, 'hours']),
  fr('log', '3', round(5, [8, 20], [30, 90]), (v) => `A pine log is ${v.h} cm long, with a radius of ${v.r} cm. Pine has a density of about 0.5 grams per cubic centimeter. Use 3.14 for π.`, () => 'What is the log’s mass, to the nearest gram?', (v) => cylinder(v, 'centimeters', 'Each has a mass of 0.5 grams.')),
  fr('barrel', '3', round(75, [1, 3], [3, 7]), (v) => `A rain barrel has a radius of ${v.r === 1 ? '1 foot' : `${v.r} feet`} and is ${v.h} feet tall inside. Each cubic foot holds about 7.5 gallons. Use 3.14 for π.`, () => 'How much does the barrel hold, to the nearest gallon?', (v) => cylinder(v, 'feet', 'Each holds 7.5 gallons.', 'tall'), [2, 9, (x) => `It rained for ${x} days.`, 1, 'days']),
  fr('sprinkler', '3', (r) => { const v = { d: r.int(2, 9) * 10, r: r.int(4, 15), h: 1 }, part = (314 * v.r * v.r * v.d) % 1000; return part && Math.abs(part - 500) > 120 ? v : null }, (v) => `A sprinkler waters a circle with a radius of ${v.r} meters. It puts down ${t1(v.d)} liters on each square meter. Use 3.14 for π.`, () => 'How much water does it put down, to the nearest liter?', (v) => cylinder(v, 'meters', `Each gets ${t1(v.d)} liters.`, 'flat'), [10, 40, (x) => `It runs for ${x} minutes.`, 1, 'minutes']),
  fr('plaza', '3', (r) => { const v = { d: r.int(2, 4) * 10, r: r.int(6, 25), h: 1 }, part = (314 * v.r * v.r * v.d) % 1000; return part && Math.abs(part - 500) > 120 ? v : null }, (v) => `People fill a round plaza with a radius of ${v.r} yards. There are about ${t1(v.d)} people in each square yard. Use 3.14 for π.`, () => 'How many people are there, to the nearest whole number?', (v) => cylinder(v, 'yards', `Each has ${t1(v.d)} people.`, 'flat')),
  fr('dish', '3', (r) => { const v = { d: r.int(3, 12) * 10, r: r.int(3, 6), h: 1 }, part = (314 * v.r * v.r * v.d) % 1000; return part && Math.abs(part - 500) > 120 ? v : null }, (v) => `In a lab dish with a radius of ${v.r} cm, there are about ${t1(v.d)} spots of yeast in each square centimeter. Use 3.14 for π.`, () => 'How many spots are in the dish, to the nearest whole number?', (v) => cylinder(v, 'centimeters', `Each has ${t1(v.d)} spots.`, 'flat'), [2, 6, (x) => `The dish has been out for ${x} days.`, 1, 'days']),
  fr('hay', '3', round([10, 12], [1, 3], [3, 6]), (v) => `A round hay bale has a radius of ${v.r === 1 ? '1 foot' : `${v.r} feet`} and is ${v.h} feet long. Hay packs in at about ${t1(v.d)} pounds per cubic foot. Use 3.14 for π.`, () => 'How much hay is in the bale, to the nearest pound?', (v) => cylinder(v, 'feet', `Each holds ${t1(v.d)} pounds.`)),
])

export const S1717: readonly Frame[] = [...amount, ...density, ...solids, ...sizes, ...rounds]
