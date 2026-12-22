import { initializeApp, getApps, type FirebaseOptions } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithCredential, signInWithPopup, signOut, type User } from 'firebase/auth';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { collection, doc, getDocs, getFirestore, writeBatch } from 'firebase/firestore';
import type { TableRecord } from '../storage/store';
import type { SyncAdapter, TableName } from './adapter';

/**
 * Firebase Auth (Google sign-in) and Cloud Firestore.
 * Layout: users/{uid}/{table}/{recordId}. Firestore's own offline cache is not used: the app keeps
 * its records on the device (see storage) and syncs them in passes (see engine.ts).
 */
export function firebaseOptions(): FirebaseOptions | null {
  const raw = import.meta.env.VITE_FIREBASE_CONFIG as string | undefined;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as FirebaseOptions;
  } catch {
    return null;
  }
}

export function firebaseConfigured(): boolean {
  return firebaseOptions() !== null;
}

function app() {
  const opts = firebaseOptions();
  if (!opts) throw new Error('Sync is not set up in this build.');
  return getApps()[0] ?? initializeApp(opts);
}

export function currentUser(): User | null {
  return getAuth(app()).currentUser;
}

export function watchUser(cb: (u: User | null) => void): () => void {
  return onAuthStateChanged(getAuth(app()), cb);
}

/** True inside the Capacitor Android or iOS shell. Popups do not work in its web view, so sign-in redirects instead. */
export function isNativeApp(): boolean {
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return cap?.isNativePlatform?.() === true;
}

export async function signInWithGoogle(): Promise<void> {
  // In the Capacitor app, Google sign-in runs through the native plugin. Google blocks sign-in inside web views,
  // so the popup is only for the web. skipNativeAuth returns the Google token, which the Firebase web SDK then uses.
  if (isNativeApp()) {
    const result = await FirebaseAuthentication.signInWithGoogle({ skipNativeAuth: true });
    const cred = result.credential;
    if (!cred?.idToken) throw new Error('Google sign-in returned no token.');
    await signInWithCredential(getAuth(app()), GoogleAuthProvider.credential(cred.idToken, cred.accessToken ?? null));
    return;
  }
  await signInWithPopup(getAuth(app()), new GoogleAuthProvider());
}

export async function signOutGoogle(): Promise<void> {
  await signOut(getAuth(app()));
}

export class FirebaseAdapter implements SyncAdapter {
  private db = getFirestore(app());

  isSignedIn(): boolean {
    return currentUser() !== null;
  }

  private tableRef(table: TableName) {
    const uid = currentUser()?.uid;
    if (!uid) throw new Error('Sign in to sync.');
    return collection(this.db, 'users', uid, table);
  }

  async pullAll() {
    const load = async <T extends TableName>(t: T): Promise<TableRecord[T][]> => {
      const snap = await getDocs(this.tableRef(t));
      return snap.docs.map((d) => d.data() as TableRecord[T]);
    };
    return {
      schedules: await load('schedules'),
      attempts: await load('attempts'),
      labRuns: await load('labRuns'),
      gameReviews: await load('gameReviews'),
      botGames: await load('botGames'),
      settings: await load('settings'),
    };
  }

  async pushTable<T extends TableName>(table: T, records: TableRecord[T][]): Promise<void> {
    // Firestore batches hold up to 500 writes.
    const ref = this.tableRef(table);
    for (let i = 0; i < records.length; i += 450) {
      const batch = writeBatch(this.db);
      for (const rec of records.slice(i, i + 450)) {
        batch.set(doc(ref, (rec as { id: string }).id), rec);
      }
      await batch.commit();
    }
  }
}
