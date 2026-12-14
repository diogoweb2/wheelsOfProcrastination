// 🎒 Test Prep (§27) — one shared doc, `app/testPrep`, so Dad can see from his
// phone whether the review happened: which stops were opened, which videos
// played to the end, and every quiz attempt with what was missed.
//
// Kept out of the profile on purpose. A test pack lives for a week or two;
// a field in AppData lives forever and has to be merged on every load.
import { arrayUnion, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { ensureAuth, firestore } from '../lib/firebase'

export interface TpProgress {
  /** Stop ids he has walked past with ▶ Next (or finished on). */
  done: string[]
  /** YouTube ids that played to the end. */
  watched: string[]
  at?: number
}

export interface TpAttempt {
  pack: string
  profileId: string
  at: number
  score: number
  total: number
  /** Question ids answered wrong. */
  misses: string[]
  seconds: number
}

export interface TpDoc {
  /** profileId → pack id → progress */
  progress?: Record<string, Record<string, TpProgress>>
  attempts?: TpAttempt[]
}

const ref = () => doc(firestore, 'app', 'testPrep')

export function subscribeTestPrep(cb: (d: TpDoc) => void): () => void {
  return onSnapshot(
    ref(),
    (snap) => cb((snap.data() as TpDoc | undefined) ?? {}),
    () => cb({}),
  )
}

export async function saveTpProgress(profileId: string, pack: string, p: TpProgress): Promise<void> {
  await ensureAuth()
  await setDoc(ref(), { progress: { [profileId]: { [pack]: { ...p, at: Date.now() } } } }, { merge: true })
}

export async function logTpAttempt(a: TpAttempt): Promise<void> {
  await ensureAuth()
  await setDoc(ref(), { attempts: arrayUnion(a) }, { merge: true })
}
