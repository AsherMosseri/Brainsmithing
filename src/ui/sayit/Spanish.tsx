// "Say it" in Spanish. This file and everything only it needs is fetched when
// the page first opens.

import { DILO } from '../../gen/sayit/es.ts'
import { SayIt } from './Page.tsx'

export default function SaySpanish() { return <SayIt bank={DILO} around={{ home: 'spanish', ear: 'spanish-by-ear' }} /> }
