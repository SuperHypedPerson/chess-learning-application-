import { useEffect, useMemo, useState } from 'react';
import { Board } from '../components/Board';
import { LESSONS } from '../content/lessons';
import { useProgress } from '../state/ProgressContext';
import type { SessionState } from './Drill';

/** One lesson inside a session. Each answer is recorded; the lesson counts as done once answered correctly. */
export function Lesson({ session, onAdvance, onFinish }: { session: SessionState; onAdvance: (results: SessionState['results']) => void; onFinish: (results: SessionState['results']) => void }) {
  const { recordAttempt } = useProgress();
  const itemId = session.ids[session.index];
  const lesson = LESSONS.find((l) => l.id === itemId);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const started = useMemo(() => Date.now(), [itemId]);

  useEffect(() => {
    setPicked(null);
    setDone(false);
  }, [itemId]);

  if (!lesson) return <section className="screen"><p>Lesson not found.</p></section>;

  const isLast = session.index >= session.ids.length - 1;

  function choose(i: number) {
    if (done || !lesson) return;
    setPicked(i);
    const correct = i === lesson.answer;
    void recordAttempt({ itemId: lesson.id, motif: lesson.motif, correct, elapsedMs: Date.now() - started });
    if (correct) setDone(true);
  }

  function next() {
    const results = [...session.results, { itemId: lesson!.id, correct: true }];
    if (isLast) onFinish(results);
    else onAdvance(results);
  }

  return (
    <section className="screen lesson">
      <header className="screen-head">
        <p className="muted">{session.index + 1} of {session.ids.length}</p>
        <h1>{lesson.title}</h1>
      </header>

      <div className="card">
        {lesson.body.map((p, i) => (
          <p key={i} className="serif">{p}</p>
        ))}
      </div>

      <Board fen={lesson.fen} interactive={false} orientation="white" />

      <div className="card">
        <p className="lead">{lesson.question}</p>
        <div className="choices">
          {lesson.choices.map((c, i) => (
            <button
              key={c}
              className={`choice${picked === i ? (i === lesson.answer ? ' is-right' : ' is-wrong') : ''}`}
              onClick={() => choose(i)}
            >
              {c}
            </button>
          ))}
        </div>
        {picked !== null && !done && <p className="wrong-hint">{lesson.hint} Try again.</p>}
        {done && (
          <>
            <p className="result is-right">Correct.</p>
            <button className="primary" onClick={next}>{isLast ? 'Finish session' : 'Next'}</button>
          </>
        )}
      </div>
    </section>
  );
}
