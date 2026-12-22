import { useEffect, useState } from 'react';
import { useProgress } from '../state/ProgressContext';
import { firebaseConfigured } from '../sync/firebase';
import { syncOnce } from '../sync/engine';

function SyncCard() {
  const { store } = useProgress();
  const [status, setStatus] = useState<string>('');
  const [signedIn, setSignedIn] = useState(false);
  const configured = firebaseConfigured();

  useEffect(() => {
    if (!configured) return;
    void import('../sync/firebase').then((m) => m.completeRedirectSignIn()).catch(() => undefined);
  }, [configured]);

  useEffect(() => {
    if (!configured) return;
    let unsub: (() => void) | undefined;
    void import('../sync/firebase').then((m) => {
      unsub = m.watchUser((u) => setSignedIn(u !== null));
    });
    return () => unsub?.();
  }, [configured]);

  if (!configured) {
    return (
      <div className="card">
        <h2>Sync</h2>
        <p className="muted">Sync between phone and web is not set up in this build yet. See SYNC.md.</p>
      </div>
    );
  }

  async function signIn() {
    const m = await import('../sync/firebase');
    try {
      await m.signInWithGoogle();
      setStatus('Signed in.');
    } catch (e) {
      setStatus(`Sign-in did not finish: ${(e as Error).message}`);
    }
  }

  async function syncNow() {
    setStatus('Syncing…');
    try {
      const m = await import('../sync/firebase');
      const report = await syncOnce(store, new m.FirebaseAdapter());
      setStatus(`Synced. ${report.pulled} records came in, ${report.pushed} went out.`);
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <div className="card">
      <h2>Sync</h2>
      {signedIn ? (
        <>
          <p className="muted">Signed in. Progress syncs between your devices.</p>
          <button className="primary" onClick={() => void syncNow()}>Sync now</button>
        </>
      ) : (
        <button className="primary" onClick={() => void signIn()}>Sign in with Google</button>
      )}
      {status && <p className="muted">{status}</p>}
    </div>
  );
}

export function Settings() {
  const { settings, setTheme, schedules, attempts, clearAll } = useProgress();
  const [confirming, setConfirming] = useState(false);

  function exportFile() {
    const data = { exportedAt: new Date().toISOString(), schedules, attempts, settings };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chess-drills-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="screen">
      <header className="screen-head">
        <h1>Settings</h1>
      </header>

      <div className="card">
        <h2>Appearance</h2>
        <div className="choices">
          {(['system', 'light', 'dark'] as const).map((t) => (
            <button
              key={t}
              className={`choice${settings.theme === t ? ' is-selected' : ''}`}
              onClick={() => void setTheme(t)}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <SyncCard />

      <div className="card">
        <h2>Your data</h2>
        <p className="muted">Progress is stored on this device. Syncing is optional.</p>
        <button className="secondary" onClick={exportFile}>
          Export progress as a file
        </button>
        {!confirming ? (
          <button className="danger" onClick={() => setConfirming(true)}>
            Delete all progress on this device
          </button>
        ) : (
          <div className="confirm">
            <p>This removes every schedule and attempt on this device. It cannot be undone.</p>
            <button className="danger" onClick={() => void clearAll()}>
              Yes, delete everything
            </button>
            <button className="secondary" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
