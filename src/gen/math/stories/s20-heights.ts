// 20.05 Angles of elevation and depression: heights and distances from the
// angle a look up or down makes with a level line. Each story gives all three
// trig values, so the choice is the learner's; the angle ones say to use a
// calculator.

import { as, fr, Q, S, sol, type Frame, type Rng, type Solved } from './kit.ts'
import { fadd, fdiv, fmul, type Frac } from '../../frac.ts'
import { given, rounded, settled, shown3, six, tooNear, trig, trig3, type Trig } from '../later/geo/kit.ts'

type V = Record<string, number>
const F = (d: { n: bigint; s: number }): Frac => Q(Number(d.n), 10 ** d.s)
/** One length from another: times the function, or divided by it. */
const from = (k: number, v: Frac, times: boolean): Frac => (times ? fmul(Q(k), v) : fdiv(Q(k), v))
const near = (v: Frac): number => Number(rounded(v, 0).n)
const FS = ['sin', 'cos', 'tan'] as const
const cut = (v: Frac): string => S(rounded(v, 2))

/** A distance k (in steps of `by`) and an angle a whose answer rounds the same from the three places given as from a calculator. */
const draw = (f: Trig, times: boolean, k: [number, number, number?], a: [number, number], plus: [number, number] = [0, 0]): Frame['pick'] => (r: Rng) => {
  const v = { k: r.int(k[0], k[1]) * (k[2] ?? 1), a: r.int(...a), e: r.int(...plus) }, low = from(v.k, F(trig3(f, v.a)), times), exact = from(v.k, trig(f, v.a), times)
  return Math.abs(v.a - 45) > 3 && settled(low, exact, 0) && Number(low.p) / Number(low.q) > 3 ? v : null
}
const NAME: Readonly<Record<Trig, string>> = { sin: 'Sine is opposite over hypotenuse', cos: 'Cosine is adjacent over hypotenuse', tan: 'Tangent is opposite over adjacent' }
/** `parts` says which side is which in the picture: "The height is opposite the angle, and the 40 feet is next to it." */
function solve(v: V, f: Trig, times: boolean, parts: string, unit: string, more?: string): Solved {
  const t = shown3(f, v.a), low = from(v.k, F(trig3(f, v.a)), times), whole = fadd(low, Q(v.e)), wrong = (x: Frac) => !tooNear(fadd(x, Q(v.e)), whole, 0)
  const steps = [parts, `${NAME[f]}, so ${times ? `multiply: ${S(v.k)} × ${t} = ${S(rounded(low, 3))}.` : `the ${S(v.k)} goes over the side you want. Divide: ${S(v.k)} ÷ ${t}, about ${cut(low)}.`}`]
  if (more) steps.push(`${more} ${cut(low)} + ${v.e} = ${S(rounded(fadd(F(rounded(low, 2)), Q(v.e)), 2))}.`)
  steps.push(`To the nearest ${unit}, that’s ${S(near(whole))}.`)
  const slips: Solved['slips'] = more ? [[near(low), 'That starts from eye level. Add the height of the eyes above the ground.']] : []
  const flip = from(v.k, F(trig3(f, v.a)), !times)
  if (wrong(flip)) slips.push([near(fadd(flip, Q(v.e))), times ? 'That divides. The side you want is on top, so multiply.' : 'That multiplies. The side you want is on the bottom, so divide.'])
  for (const g of FS) { const x = from(v.k, F(trig3(g, v.a)), times); if (g !== f && wrong(x)) slips.push([near(fadd(x, Q(v.e))), `That uses ${g}. Check which two sides you have, starting from the angle.`]) }
  return { ...sol(near(whole), steps, slips), raw: six(whole) }
}
const use = (v: V): string => given(v.a)

const OPP = (far: string, k: string) => `Draw a right triangle. ${far} is opposite the angle, and ${k} is next to it.`
const up: Frame[] = as('looking up', [
  fr('tree', '1', draw('tan', true, [20, 90], [25, 65]), (v) => `From a spot on level ground ${v.k} feet from a tree, the angle of elevation to the top of the tree is ${v.a}°. ${use(v)}`, () => 'How tall is the tree, to the nearest foot?', (v) => solve(v, 'tan', true, OPP('The tree', `the ${v.k} feet of ground`), 'foot')),
  fr('flagpole', '1', draw('tan', true, [15, 40], [30, 60]), (v) => `The shadow of a flagpole is ${v.k} feet long when the sun is ${v.a}° above the horizon. ${use(v)}`, () => 'How tall is the flagpole, to the nearest foot?', (v) => solve(v, 'tan', true, OPP('The pole', 'its shadow'), 'foot')),
  fr('rocket', '1', draw('tan', true, [10, 30, 5], [35, 70]), (v) => `${v.who} stands ${v.k} meters from a model rocket’s launch pad. At its highest point, straight above the pad, the rocket’s angle of elevation is ${v.a}°. ${use(v)}`, () => 'How high does the rocket get, to the nearest meter?', (v) => solve(v, 'tan', true, OPP('The rocket’s height', 'the distance to the pad'), 'meter')),
  fr('drone', '1', draw('tan', true, [20, 80], [20, 65]), (v) => `A drone hovers straight above a goalpost. From ${v.k} meters away along the field, its angle of elevation is ${v.a}°. ${use(v)}`, () => 'How high is the drone, to the nearest meter?', (v) => solve(v, 'tan', true, OPP('The drone’s height', 'the distance along the field'), 'meter')),
  fr('lighthouse', '1', draw('tan', true, [8, 30, 10], [12, 30]), (v) => `A boat is ${v.k} feet from the foot of a lighthouse. The angle of elevation from the boat to the light is ${v.a}°. ${use(v)}`, () => 'How high is the light above the water, to the nearest foot?', (v) => solve(v, 'tan', true, OPP('The height of the light', 'the distance over the water'), 'foot')),
  fr('wall', '1', draw('tan', true, [8, 25], [40, 70]), (v) => `At a climbing gym, a mat ends ${v.k} feet from the foot of a straight wall. From the edge of the mat, the top of the wall is at an angle of elevation of ${v.a}°. ${use(v)}`, () => 'How high is the wall, to the nearest foot?', (v) => solve(v, 'tan', true, OPP('The wall', 'the ground out to the edge of the mat'), 'foot')),
  fr('crane', '1', draw('tan', true, [12, 45], [40, 70]), (v) => `A hook hangs from a crane, straight above a mark on the ground. From ${v.k} meters away on level ground, it’s ${v.a}° above the horizon. ${use(v)}`, () => 'How high is the hook, to the nearest meter?', (v) => solve(v, 'tan', true, OPP('The hook’s height', 'the ground'), 'meter')),
  fr('balloon', '1', draw('tan', true, [6, 40, 10], [20, 65]), (v) => `A hot-air balloon rises straight up from a field. From a fence ${v.k} feet away on level ground, its angle of elevation is ${v.a}°. ${use(v)}`, () => 'How high is the balloon, to the nearest foot?', (v) => solve(v, 'tan', true, OPP('The balloon’s height', 'the distance to the fence'), 'foot')),
])

/** Looking down: the angle is under the level line, and the same angle is at the bottom, looking back up. */
const DOWN = (opposite: string, next: string) => `The angle of depression is below a level line, and the angle back up from the bottom is the same. ${opposite} is opposite it, and ${next} is next to it.`
const down: Frame[] = as('looking down', [
  fr('cliff', '1', draw('tan', true, [6, 40, 10], [15, 55]), (v) => `From the top of a sea cliff, a buoy has an angle of depression of ${v.a}°. The buoy is ${v.k} feet out from the foot of the cliff. ${use(v)}`, () => 'How high is the cliff, to the nearest foot?', (v) => solve(v, 'tan', true, DOWN('The cliff', 'the distance out'), 'foot')),
  fr('balcony', '1', draw('tan', true, [20, 80], [15, 50]), (v) => `From a balcony, ${v.who} sees a fountain at an angle of depression of ${v.a}°. The fountain is ${v.k} feet from the foot of the building. ${use(v)}`, () => 'How high is the balcony, to the nearest foot?', (v) => solve(v, 'tan', true, DOWN('The height', 'the distance to the fountain'), 'foot')),
  fr('sub', '1', draw('tan', true, [5, 30, 10], [15, 50]), (v) => `A sonar beam points down from a ship at an angle of depression of ${v.a}°. It finds a wreck on the sea floor, ${v.k} meters ahead of the ship measured along the surface. ${use(v)}`, () => 'How deep is the wreck, to the nearest meter?', (v) => solve(v, 'tan', true, DOWN('The depth', 'the distance along the surface'), 'meter')),
  fr('hawk', '1', draw('tan', true, [15, 60], [20, 60]), (v) => `A hawk on top of a pole spots a mouse in the grass at an angle of depression of ${v.a}°. The mouse is ${v.k} feet from the foot of the pole. ${use(v)}`, () => 'How tall is the pole, to the nearest foot?', (v) => solve(v, 'tan', true, DOWN('The pole', 'the ground'), 'foot')),
  fr('tower', '1', draw('tan', true, [10, 60, 10], [10, 40]), (v) => `From the window of a fire tower, a campsite has an angle of depression of ${v.a}°. The campsite is ${v.k} feet away over flat ground. ${use(v)}`, () => 'How high is the window, to the nearest foot?', (v) => solve(v, 'tan', true, DOWN('The height', 'the distance over the ground'), 'foot')),
  fr('bleachers', '1', draw('tan', true, [30, 90], [12, 35]), (v) => `From the top row of the bleachers, the near sideline has an angle of depression of ${v.a}°. It’s ${v.k} feet away, measured along the ground. ${use(v)}`, () => 'How high is the top row, to the nearest foot?', (v) => solve(v, 'tan', true, DOWN('The height', 'the distance along the ground'), 'foot')),
  fr('bridge', '1', draw('tan', true, [15, 70], [20, 60]), (v) => `Seen from the middle of a bridge, a kayak has an angle of depression of ${v.a}°. It’s ${v.k} meters away, measured along the water. ${use(v)}`, () => 'How high is the bridge above the water, to the nearest meter?', (v) => solve(v, 'tan', true, DOWN('The height', 'the distance along the water'), 'meter')),
])

const FLAT = (h: string) => `${h} is opposite the angle, and the distance you want is next to it.`
const across: Frame[] = as('how far away', [
  fr('tower-far', '2', draw('tan', false, [10, 60, 10], [15, 60]), (v) => `A radio tower is ${v.k} feet tall. From where ${v.who} stands on level ground, the angle of elevation to its top is ${v.a}°. ${use(v)}`, () => 'How far away is the foot of the tower, to the nearest foot?', (v) => solve(v, 'tan', false, FLAT('The tower'), 'foot')),
  fr('ship', '2', draw('tan', false, [6, 25, 10], [12, 40]), (v) => `A lookout ${v.k} feet above the sea spots a sailboat at an angle of depression of ${v.a}°. ${use(v)}`, () => 'How far out is the sailboat, measured along the water, to the nearest foot?', (v) => solve(v, 'tan', false, DOWN('The height', 'the distance out'), 'foot')),
  fr('statue', '2', draw('tan', false, [15, 60], [20, 65]), (v) => `A statue stands ${v.k} feet tall. A camera on the ground tilts up ${v.a}° to point at the top of it. ${use(v)}`, () => 'How far is the camera from the foot of the statue, to the nearest foot?', (v) => solve(v, 'tan', false, FLAT('The statue'), 'foot')),
  fr('helicopter', '2', draw('tan', false, [12, 60, 10], [20, 60]), (v) => `A helicopter hovers ${v.k} meters up. Its landing pad has an angle of depression of ${v.a}°. ${use(v)}`, () => 'How far is it to the pad, measured along the ground, to the nearest meter?', (v) => solve(v, 'tan', false, DOWN('The height', 'the distance along the ground'), 'meter')),
  fr('window', '2', draw('tan', false, [18, 60], [25, 60]), (v) => `From a window ${v.k} feet up, the angle of depression to a parked bike is ${v.a}°. ${use(v)}`, () => 'How far is the bike from the foot of the building, to the nearest foot?', (v) => solve(v, 'tan', false, DOWN('The height', 'the distance on the ground'), 'foot')),
  fr('scoreboard', '2', draw('tan', false, [20, 50], [15, 40]), (v) => `The top of a scoreboard is ${v.k} feet above the field. From the far goal line, its angle of elevation is ${v.a}°. ${use(v)}`, () => 'How far is the goal line from the scoreboard, to the nearest foot?', (v) => solve(v, 'tan', false, FLAT('The height'), 'foot')),
  fr('waterfall', '2', draw('tan', false, [30, 95], [30, 65]), (v) => `A sign says that a waterfall is ${v.k} meters high. From a bench level with its foot, the angle of elevation to its top is ${v.a}°. ${use(v)}`, () => 'How far is the bench from the foot of the falls, to the nearest meter?', (v) => solve(v, 'tan', false, FLAT('The waterfall'), 'meter')),
  fr('sundial', '2', draw('tan', false, [20, 60], [25, 65]), (v) => `The sun is ${v.a}° above the horizon. A light pole on level ground is ${v.k} feet tall. ${use(v)}`, () => 'How long is the pole’s shadow, to the nearest foot?', (v) => solve(v, 'tan', false, FLAT('The pole'), 'foot')),
])

const HYP = (side: string, slant: string, next = false) => `${slant} is the hypotenuse, across from the right angle. ${side} is ${next ? 'next to' : 'opposite'} the angle.`
const slant: Frame[] = as('along the slant', [
  fr('kite', '2', draw('sin', true, [40, 95], [30, 70]), (v) => `${v.who} lets out ${v.k} meters of kite string. It pulls straight, ${v.a}° above level ground. ${use(v)}`, () => 'How high is the kite, to the nearest meter?', (v) => solve(v, 'sin', true, HYP('The height', 'The string'), 'meter')),
  fr('ladder', '2', draw('sin', true, [16, 40], [60, 75]), (v) => `A ${v.k}-foot ladder leans on a wall. It makes a ${v.a}° angle with the ground. ${use(v)}`, () => 'How high up the wall does it reach, to the nearest foot?', (v) => solve(v, 'sin', true, HYP('The height', 'The ladder'), 'foot')),
  fr('zipline', '2', draw('sin', true, [10, 60, 10], [8, 25]), (v) => `A zip line runs ${v.k} feet, straight down to the ground. Its angle of depression from the platform is ${v.a}°. ${use(v)}`, () => 'How high is the platform, to the nearest foot?', (v) => solve(v, 'sin', true, HYP('The height', 'The zip line'), 'foot')),
  fr('ramp', '2', draw('sin', false, [6, 20], [10, 25]), (v) => `A skate park ramp rises ${v.k} feet. It goes up at an angle of ${v.a}° from the ground. ${use(v)}`, () => 'How long is the slope of the ramp, to the nearest foot?', (v) => solve(v, 'sin', false, HYP('The rise', 'The slope'), 'foot')),
  fr('plane', '2', draw('sin', false, [5, 30, 100], [12, 30]), (v) => `A plane climbs in a straight line, ${v.a}° above the horizon. It has gained ${S(v.k)} feet of height. ${use(v)}`, () => 'How far has it flown along its path, to the nearest foot?', (v) => solve(v, 'sin', false, HYP('The height', 'The path'), 'foot')),
  fr('cable', '2', draw('cos', false, [12, 60], [35, 65]), (v) => `A straight cable steadies a mast. It’s fixed to the ground ${v.k} feet from the foot of the mast, and rises at an angle of ${v.a}°. ${use(v)}`, () => 'How long is the cable, to the nearest foot?', (v) => solve(v, 'cos', false, HYP('The distance on the ground', 'The cable', true), 'foot')),
  fr('escalator', '2', draw('cos', true, [30, 95], [25, 35]), (v) => `An escalator is ${v.k} feet long, end to end. It rises at an angle of ${v.a}°. ${use(v)}`, () => 'How far across the floor does it reach, to the nearest foot?', (v) => solve(v, 'cos', true, HYP('The distance across', 'The escalator', true), 'foot')),
  fr('trail', '2', draw('cos', true, [20, 90, 10], [18, 35]), (v) => `A hiker follows a straight trail ${v.k} meters up a slope. The slope is ${v.a}° above level. ${use(v)}`, () => 'How far has the hiker moved across the map, to the nearest meter?', (v) => solve(v, 'cos', true, HYP('The distance across', 'The trail', true), 'meter')),
])

const TO_DEG = 180 / Math.PI, INVERSE: Readonly<Record<Trig, (x: number) => number>> = { sin: Math.asin, cos: Math.acos, tan: Math.atan }
const KEY: Readonly<Record<Trig, string>> = { sin: 'sine', cos: 'cosine', tan: 'tangent' }
const FROM: Readonly<Record<Trig, string>> = { sin: 'opposite and hypotenuse, so it’s sine', cos: 'adjacent and hypotenuse, so it’s cosine', tan: 'opposite and adjacent, so it’s tangent' }
/** Two lengths whose angle isn't close to halfway between two whole degrees. */
const twoLengths = (f: Trig, o: [number, number, number?], n: [number, number, number?], a: [number, number]): Frame['pick'] => (r) => {
  const v = { o: r.int(o[0], o[1]) * (o[2] ?? 1), n: r.int(n[0], n[1]) * (n[2] ?? 1) }, d = f !== 'tan' && v.o >= v.n ? 0 : INVERSE[f](v.o / v.n) * TO_DEG
  return d > a[0] && d < a[1] && Math.abs(d - 45) > 3 && Math.abs((d % 1) - 0.5) > 0.12 ? v : null
}
function turnBack(v: V, f: Trig, parts: string): Solved {
  const x = v.o / v.n, d = INVERSE[f](x) * TO_DEG, right = Math.round(d), slips: Solved['slips'] = []
  for (const g of FS) if (g !== f && (g === 'tan' || x < 1)) { const w = Math.round(INVERSE[g](x) * TO_DEG); if (Math.abs(w - right) > 1) slips.push([w, `That goes back from ${g}. Check which two sides you have, starting from the angle.`]) }
  if (Math.abs(90 - 2 * right) > 2) slips.push([90 - right, 'That’s the other acute angle, up at the top. This one is with a level line.'])
  return { ...sol(right, [`${parts} That’s ${FROM[f]}.`, `${S(v.o)} ÷ ${S(v.n)} is about ${S(rounded(Q(v.o, v.n), 3))}.`, `Go backward with the inverse ${KEY[f]} key: about ${S(rounded(Q(Math.round(d * 100), 100), 2))}.`, `To the nearest degree, that’s ${right}.`], slips), raw: rounded(Q(Math.round(d * 100), 100), 2) }
}
const angle: Frame[] = as('finding the angle', [
  fr('ramp-angle', '3', twoLengths('tan', [2, 5], [24, 60], [3, 12]), (v) => `A ramp rises ${v.o} feet over ${v.n} feet of level ground. Use a calculator.`, () => 'What angle does the ramp make with the ground, to the nearest degree?', (v) => turnBack(v, 'tan', `The ${v.o} feet is opposite the angle, and the ${v.n} feet is next to it.`), [3, 6, (x) => `It’s ${x} feet wide.`, 1, 'the width']),
  fr('tree-angle', '3', twoLengths('tan', [30, 95], [20, 90], [25, 72]), (v) => `A tree is ${v.o} feet tall. ${v.who} lies on level ground ${v.n} feet from it and looks at the top. Use a calculator.`, () => 'What is the angle of elevation, to the nearest degree?', (v) => turnBack(v, 'tan', `The ${v.o} feet is opposite the angle, and the ${v.n} feet is next to it.`), [20, 80, (x) => `The tree is ${x} years old.`, 1, 'the tree’s age']),
  fr('cliff-angle', '3', twoLengths('tan', [6, 25, 10], [15, 60, 10], [12, 60]), (v) => `A lighthouse lamp is ${v.o} feet above the sea. A boat is ${v.n} feet out, measured along the water. Use a calculator.`, () => 'What is the angle of depression from the lamp to the boat, to the nearest degree?', (v) => turnBack(v, 'tan', `The angle back up from the boat is the same. The ${v.o} feet is opposite it, and the ${v.n} feet is next to it.`)),
  fr('ladder-angle', '3', twoLengths('cos', [4, 10], [16, 32], [58, 78]), (v) => `A ${v.n}-foot ladder leans on a wall. Its foot is ${v.o} feet from the wall. Use a calculator.`, () => 'What angle does the ladder make with the ground, to the nearest degree?', (v) => turnBack(v, 'cos', `The ${v.o} feet is next to the angle, and the ladder is the hypotenuse.`)),
  fr('slide', '3', twoLengths('sin', [5, 14], [12, 40], [18, 42]), (v) => `A straight water slide is ${v.n} feet long. It starts ${v.o} feet above the pool. Use a calculator.`, () => 'What angle does the slide make with a level line, to the nearest degree?', (v) => turnBack(v, 'sin', `The ${v.o} feet is opposite the angle, and the slide is the hypotenuse.`), [2, 9, (x) => `There are ${x} people in line.`, 1, 'people']),
  fr('sun', '3', twoLengths('tan', [5, 40], [6, 60], [18, 70]), (v) => `A ${v.o}-foot post casts a shadow ${v.n} feet long on level ground. Use a calculator.`, () => 'How many degrees above the horizon is the sun, to the nearest degree?', (v) => turnBack(v, 'tan', `The post is opposite the angle, and the shadow is next to it.`)),
  fr('funicular', '3', twoLengths('sin', [4, 30, 10], [15, 90, 10], [12, 40]), (v) => `A cable railway climbs a hill on ${v.n} meters of straight track. It gains ${v.o} meters of height. Use a calculator.`, () => 'What angle does the track make with a level line, to the nearest degree?', (v) => turnBack(v, 'sin', `The ${v.o} meters is opposite the angle, and the track is the hypotenuse.`), [20, 60, (x) => `Each car seats ${x} people.`, 1, 'people']),
  fr('drone-angle', '3', twoLengths('tan', [20, 90], [25, 120], [15, 70]), (v) => `A drone films from ${v.o} meters up. The stage it’s filming is ${v.n} meters away, measured along the ground. Use a calculator.`, () => 'What is the angle of depression to the stage, to the nearest degree?', (v) => turnBack(v, 'tan', `The angle back up from the stage is the same. The ${v.o} meters is opposite it, and the ${v.n} meters is next to it.`)),
])

const LIFT = (k: string) => `The triangle starts at eye level. Its height is opposite the angle, and ${k} is next to it.`
const eyes: Frame[] = as('from eye level', [
  fr('school', '3', draw('tan', true, [30, 90], [20, 55], [5, 5]), (v) => `${v.who} stands ${v.k} feet from a school building, with eyes ${v.e} feet above the ground. The angle of elevation to the roof is ${v.a}°. ${use(v)}`, () => 'How tall is the building, to the nearest foot?', (v) => solve(v, 'tan', true, LIFT(`the ${v.k} feet`), 'foot', 'Add the height of the eyes:'), [2, 5, (x) => `The building has ${x} floors.`, 1, 'floors']),
  fr('tripod', '3', draw('tan', true, [20, 80], [25, 65], [3, 6]), (v) => `A surveyor’s tool sits on a stand ${v.e} feet high, ${v.k} feet from a water tower. It tilts up ${v.a}° to point at the top. ${use(v)}`, () => 'How tall is the water tower, to the nearest foot?', (v) => solve(v, 'tan', true, `The triangle starts at the top of the stand. Its height is opposite the angle, and the ${v.k} feet is next to it.`, 'foot', 'Add the stand:')),
  fr('deck', '3', draw('tan', true, [6, 30, 10], [15, 50], [12, 40]), (v) => `From a roof deck ${v.e} feet up, the top of the building across the street is at an angle of elevation of ${v.a}°. The street is ${v.k} feet across. ${use(v)}`, () => 'How tall is the other building, to the nearest foot?', (v) => solve(v, 'tan', true, `The triangle starts at the deck. Its height is opposite the angle, and the ${v.k} feet is next to it.`, 'foot', 'Add the height of the deck:'), [5, 40, (x) => `The deck has ${x} chairs.`, 1, 'chairs']),
  fr('screen', '3', draw('tan', true, [20, 70], [12, 40], [4, 4]), (v) => `In a movie theater seat ${v.k} feet from the screen, eyes are ${v.e} feet above the floor. The top of the screen is at an angle of elevation of ${v.a}°. ${use(v)}`, () => 'How high above the floor is the top of the screen, to the nearest foot?', (v) => solve(v, 'tan', true, LIFT(`the ${v.k} feet`), 'foot', 'Add the height of the eyes:')),
  fr('kite-hand', '3', draw('sin', true, [40, 95], [30, 70], [2, 2]), (v) => `A kite string is held ${v.e} meters above level ground. Its ${S(v.k)} meters of string pull straight, at an angle of elevation of ${v.a}°. ${use(v)}`, () => 'How high above the ground is the kite, to the nearest meter?', (v) => solve(v, 'sin', true, 'The triangle starts at the hand. Its height is opposite the angle, and the string is the hypotenuse.', 'meter', 'Add the height of the hand:')),
  fr('ledge', '3', draw('tan', true, [15, 60], [30, 65], [8, 25]), (v) => `A climber rests on a ledge ${v.e} meters above a flat valley. The top of a rock face ${v.k} meters away is at an angle of elevation of ${v.a}°. ${use(v)}`, () => 'How high is the rock face above the valley, to the nearest meter?', (v) => solve(v, 'tan', true, `The triangle starts at the ledge. Its height is opposite the angle, and the ${v.k} meters is next to it.`, 'meter', 'Add the height of the ledge:')),
  fr('ferris', '3', draw('tan', true, [50, 95], [40, 65], [5, 5]), (v) => `A Ferris wheel stands on level ground ${v.k} feet from a ticket window. From the window, ${v.e} feet up, its highest seat is at an angle of elevation of ${v.a}°. ${use(v)}`, () => 'How high is that seat, to the nearest foot?', (v) => solve(v, 'tan', true, `The triangle starts at the window. Its height is opposite the angle, and the ${v.k} feet is next to it.`, 'foot', 'Add the height of the window:'), [3, 9, (x) => `A ride lasts ${x} minutes.`, 1, 'minutes']),
])

export const S2005: readonly Frame[] = [...up, ...down, ...across, ...slant, ...angle, ...eyes]
