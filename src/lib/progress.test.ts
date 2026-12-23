import { describe, expect, it } from 'vitest';
import {
  PROGRESS_STORAGE_KEY,
  completedCount,
  createInitialProgress,
  isAnswerCorrect,
  loadLocalProgress,
  mergeProgress,
  normalizeAnswer,
  recordAttempt,
  saveLocalProgress,
  type ProgressState
} from './progress';

describe('answer checking', () => {
  it('normalizes spacing and mathematical symbols', () => {
    expect(normalizeAnswer(' X² + 6x + 8 ')).toBe('x^2+6x+8');
    expect(normalizeAnswer('5x − 4 = 16')).toBe('5x-4=16');
  });

  it('accepts only the listed answers', () => {
    expect(isAnswerCorrect(' x = 4 ', ['x = 4'])).toBe(true);
    expect(isAnswerCorrect('x = 5', ['x = 4'])).toBe(false);
    expect(isAnswerCorrect('', ['x = 4'])).toBe(false);
  });
});

describe('progress', () => {
  it('records attempts and keeps completed lessons complete', () => {
    const initial = createInitialProgress();
    const incorrect = recordAttempt(initial, 'linear-equations', false, '2026-01-01T00:00:00.000Z');
    const correct = recordAttempt(incorrect, 'linear-equations', true, '2026-01-02T00:00:00.000Z');
    const laterIncorrect = recordAttempt(correct, 'linear-equations', false, '2026-01-03T00:00:00.000Z');
    expect(laterIncorrect.lessons['linear-equations']).toEqual({
      attempts: 3,
      completed: true,
      lastAttemptAt: '2026-01-03T00:00:00.000Z'
    });
    expect(completedCount(laterIncorrect)).toBe(1);
  });

  it('merges local and remote progress without losing completion', () => {
    const left: ProgressState = {
      lessons: {
        one: { attempts: 2, completed: false, lastAttemptAt: '2026-01-01T00:00:00.000Z' }
      },
      updatedAt: '2026-01-01T00:00:00.000Z'
    };
    const right: ProgressState = {
      lessons: {
        one: { attempts: 1, completed: true, lastAttemptAt: '2026-01-02T00:00:00.000Z' },
        two: { attempts: 1, completed: true, lastAttemptAt: '2026-01-02T00:00:00.000Z' }
      },
      updatedAt: '2026-01-02T00:00:00.000Z'
    };
    const merged = mergeProgress(left, right);
    expect(merged.lessons.one).toEqual({
      attempts: 2,
      completed: true,
      lastAttemptAt: '2026-01-02T00:00:00.000Z'
    });
    expect(completedCount(merged)).toBe(2);
    expect(merged.updatedAt).toBe(right.updatedAt);
  });

  it('round-trips local progress and ignores malformed data', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      }
    } as Storage;
    const progress = recordAttempt(
      createInitialProgress(),
      'linear-equations',
      true,
      '2026-01-01T00:00:00.000Z'
    );
    saveLocalProgress(storage, progress);
    expect(loadLocalProgress(storage)).toEqual(progress);
    values.set(PROGRESS_STORAGE_KEY, '{bad json');
    expect(loadLocalProgress(storage)).toEqual(createInitialProgress());
  });
});
