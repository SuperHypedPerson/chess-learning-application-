import { useState } from 'react';
import { useProgress } from '../state/ProgressContext';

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

      <div className="card">
        <h2>Your data</h2>
        <p className="muted">Progress is stored on this device. Sign-in and sync come in a later phase.</p>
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
