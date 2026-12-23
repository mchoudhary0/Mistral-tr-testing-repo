import { useEffect, useState } from 'react';
import { Mascot } from './components/Mascot';
import { OpenRouterSettings } from './components/OpenRouterSettings';
import { TutorChat } from './components/TutorChat';
import { lessons } from './data/lessons';
import { useOpenRouterKey } from './hooks/useOpenRouterKey';
import { useProgress } from './hooks/useProgress';
import { completedCount, isAnswerCorrect } from './lib/progress';

export default function App() {
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0].id);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { progress, status, recordLessonAttempt } = useProgress();
  const {
    apiKey: openRouterApiKey,
    storageError: openRouterStorageError,
    updateApiKey: updateOpenRouterApiKey
  } = useOpenRouterKey();
  const selectedLesson = lessons.find(lesson => lesson.id === selectedLessonId) ?? lessons[0];
  const lessonProgress = progress.lessons[selectedLesson.id];
  const completed = completedCount(progress);
  const xp = completed * 20;
  const progressPercent = Math.round((completed / lessons.length) * 100);
  const statusLabel = status === 'synced'
    ? 'Progress synced with Supabase'
    : status === 'syncing'
      ? 'Syncing progress…'
      : status === 'error'
        ? 'Saved on this device; cloud sync unavailable'
        : 'Saved on this device';

  useEffect(() => {
    setAnswer('');
    setFeedback(null);
  }, [selectedLessonId]);

  function checkAnswer() {
    const correct = isAnswerCorrect(answer, selectedLesson.practice.acceptedAnswers);
    recordLessonAttempt(selectedLesson.id, correct);
    setFeedback(correct ? 'correct' : 'incorrect');
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-hero">
          <div className="mascot-wrap">
            <Mascot />
            <span className="mascot-bubble">Let’s learn!</span>
          </div>
          <div>
            <p className="eyebrow">Free revision</p>
            <h1>GCSE Maths</h1>
            <p className="header-subtitle">Earn XP, complete lessons, and level up your maths.</p>
          </div>
        </div>
        <div className="progress-summary" aria-label="Course progress">
          <div className="progress-topline">
            <span>{completed} of {lessons.length} lessons complete</span>
            <span className="xp-badge">{xp} XP</span>
          </div>
          <div className="progress-track">
            <div className="progress-value" style={{ width: `${progressPercent}%` }} />
          </div>
          <small>{statusLabel}</small>
        </div>
      </header>
      <main className="app-layout">
        <OpenRouterSettings
          apiKey={openRouterApiKey}
          storageError={openRouterStorageError}
          onSave={updateOpenRouterApiKey}
        />
        <aside className="lesson-list" aria-label="Lessons">
          <h2>Algebra path</h2>
          {lessons.map((lesson, index) => {
            const item = progress.lessons[lesson.id];
            const selected = selectedLessonId === lesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                className={`lesson-button${selected ? ' selected' : ''}${item?.completed ? ' completed' : ''}`}
                onClick={() => setSelectedLessonId(lesson.id)}
                aria-current={selected ? 'step' : undefined}
              >
                <span className="lesson-number">{index + 1}</span>
                <span>{lesson.title}</span>
                {item?.completed ? <span aria-label="Completed">✓</span> : null}
              </button>
            );
          })}
        </aside>
        <section className="lesson-panel">
          <p className="eyebrow">{selectedLesson.topic}</p>
          <h2>{selectedLesson.title}</h2>
          <p>{selectedLesson.summary}</p>
          <div className="example-card">
            <h3>Worked example</h3>
            <p className="question">{selectedLesson.example.question}</p>
            <ol>
              {selectedLesson.example.steps.map(step => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <div className="practice-card">
            <h3>Your turn</h3>
            <p className="question">{selectedLesson.practice.question}</p>
            <form onSubmit={event => {
              event.preventDefault();
              checkAnswer();
            }}>
              <label htmlFor="practice-answer">Your answer</label>
              <div className="answer-row">
                <input
                  id="practice-answer"
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  placeholder="Type your answer"
                  autoComplete="off"
                />
                <button type="submit" disabled={!answer.trim()}>Check answer</button>
              </div>
            </form>
            {feedback === 'correct' ? (
              <p className="feedback success" role="status">Correct — lesson complete.</p>
            ) : null}
            {feedback === 'incorrect' ? (
              <div className="feedback error" role="alert">
                <strong>Not quite yet. Use the mark scheme:</strong>
                <ul>
                  {selectedLesson.practice.markScheme.map(step => <li key={step}>{step}</li>)}
                </ul>
              </div>
            ) : null}
            {lessonProgress ? (
              <small>
                {lessonProgress.attempts} attempt{lessonProgress.attempts === 1 ? '' : 's'}
              </small>
            ) : null}
          </div>
        </section>
        <TutorChat apiKey={openRouterApiKey} />
      </main>
    </div>
  );
}
