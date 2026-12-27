// "Say it" in Italian. This file and everything only it needs is fetched when
// the page first opens.

import { DICO } from '../../gen/sayit/it.ts'
import { SayIt } from './Page.tsx'

export default function SayItalian() { return <SayIt bank={DICO} around={{ home: 'italian', ear: 'italian-by-ear' }} /> }
