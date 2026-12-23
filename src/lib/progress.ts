export type LessonProgress = {
  attempts: number;
  completed: boolean;
  lastAttemptAt: string;
};

export type ProgressState = {
  lessons: Record<string, LessonProgress>;
  updatedAt: string;
};

export const PROGRESS_STORAGE_KEY = 'free-revision-progress-v1';

export function createInitialProgress(): ProgressState {
  return { lessons: {}, updatedAt: '1970-01-01T00:00:00.000Z' };
}

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/\s+/g, '');
}

export function isAnswerCorrect(value: string, acceptedAnswers: string[]): boolean {
  const normalized = normalizeAnswer(value);
  return normalized.length > 0 && acceptedAnswers.some(answer => normalizeAnswer(answer) === normalized);
}

export function recordAttempt(
  progress: ProgressState,
  lessonId: string,
  correct: boolean,
  timestamp = new Date().toISOString()
): ProgressState {
  const existing = progress.lessons[lessonId];
  const next: LessonProgress = {
    attempts: (existing?.attempts ?? 0) + 1,
    completed: Boolean(existing?.completed) || correct,
    lastAttemptAt: timestamp
  };
  return {
    lessons: { ...progress.lessons, [lessonId]: next },
    updatedAt: timestamp
  };
}

export function completedCount(progress: ProgressState): number {
  return Object.values(progress.lessons).filter(item => item.completed).length;
}

export function mergeProgress(left: ProgressState, right: ProgressState): ProgressState {
  const ids = new Set([...Object.keys(left.lessons), ...Object.keys(right.lessons)]);
  const lessons: Record<string, LessonProgress> = {};
  for (const id of ids) {
    const leftItem = left.lessons[id];
    const rightItem = right.lessons[id];
    if (!leftItem) {
      if (rightItem) {
        lessons[id] = rightItem;
      }
      continue;
    }
    if (!rightItem) {
      lessons[id] = leftItem;
      continue;
    }
    lessons[id] = {
      attempts: Math.max(leftItem.attempts, rightItem.attempts),
      completed: leftItem.completed || rightItem.completed,
      lastAttemptAt: leftItem.lastAttemptAt >= rightItem.lastAttemptAt
        ? leftItem.lastAttemptAt
        : rightItem.lastAttemptAt
    };
  }
  return {
    lessons,
    updatedAt: left.updatedAt >= right.updatedAt ? left.updatedAt : right.updatedAt
  };
}

export function parseProgress(value: unknown): ProgressState {
  if (typeof value !== 'object' || value === null) {
    return createInitialProgress();
  }
  const candidate = value as { lessons?: unknown; updatedAt?: unknown };
  if (typeof candidate.lessons !== 'object' || candidate.lessons === null) {
    return createInitialProgress();
  }
  const lessons: Record<string, LessonProgress> = {};
  for (const [id, item] of Object.entries(candidate.lessons)) {
    if (typeof item !== 'object' || item === null) {
      continue;
    }
    const entry = item as Record<string, unknown>;
    if (
      typeof entry.attempts !== 'number' ||
      !Number.isFinite(entry.attempts) ||
      entry.attempts < 0 ||
      typeof entry.completed !== 'boolean' ||
      typeof entry.lastAttemptAt !== 'string'
    ) {
      continue;
    }
    lessons[id] = {
      attempts: Math.floor(entry.attempts),
      completed: entry.completed,
      lastAttemptAt: entry.lastAttemptAt
    };
  }
  return {
    lessons,
    updatedAt: typeof candidate.updatedAt === 'string'
      ? candidate.updatedAt
      : createInitialProgress().updatedAt
  };
}

export function loadLocalProgress(storage: Storage, key = PROGRESS_STORAGE_KEY): ProgressState {
  try {
    const raw = storage.getItem(key);
    return raw ? parseProgress(JSON.parse(raw)) : createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveLocalProgress(storage: Storage, progress: ProgressState, key = PROGRESS_STORAGE_KEY): void {
  storage.setItem(key, JSON.stringify(progress));
}
