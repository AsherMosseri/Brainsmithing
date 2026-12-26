// The makers of trigonometry and their pictures: a file of their own, fetched
// with a session (story.ts).

import type { FullMaker } from './kit.ts'
import { CIRCLE_TRIG } from './s21-circle.ts'
import { CONIC_TRIG } from './s21-conics.ts'
import { GRAPH_TRIG } from './s21-graphs.ts'
import { POLAR_TRIG } from './s21-polar.ts'
import { PROOF_TRIG } from './s21-proofs.ts'
import { TRIANGLE_TRIG } from './s21-triangles.ts'
import { VECTOR_TRIG } from './s21-vectors.ts'
import { IDENTITY_TRIG } from './s21-identities.ts'

export { TURNS } from '../../../../diagram/turns.ts'
export const TRIG_MORE: Readonly<Record<string, FullMaker>> = { ...CIRCLE_TRIG, ...GRAPH_TRIG, ...IDENTITY_TRIG, ...PROOF_TRIG, ...TRIANGLE_TRIG, ...VECTOR_TRIG, ...POLAR_TRIG, ...CONIC_TRIG }
