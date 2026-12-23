import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createInitialProgress,
  loadLocalProgress,
  mergeProgress,
  parseProgress,
  recordAttempt,
  saveLocalProgress,
  type ProgressState
} from '../lib/progress';
import { supabase } from '../lib/supabase';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error';

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => loadLocalProgress(window.localStorage));
  const [status, setStatus] = useState<SyncStatus>(supabase ? 'syncing' : 'local');
  const progressRef = useRef(progress);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    let cancelled = false;

    async function syncProgress() {
      if (!supabase) {
        return;
      }
      try {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
          throw sessionError;
        }
        let userId = sessionData.session?.user.id ?? null;
        if (!userId) {
          const { data, error } = await supabase.auth.signInAnonymously();
          if (error) {
            throw error;
          }
          userId = data.user?.id ?? null;
        }
        if (!userId) {
          throw new Error('Anonymous sign-in did not return a user.');
        }
        const { data, error } = await supabase
          .from('revision_progress')
          .select('progress, updated_at')
          .eq('user_id', userId)
          .maybeSingle();
        if (error) {
          throw error;
        }
        const remote: ProgressState = data ? parseProgress(data.progress) : createInitialProgress();
        const merged = mergeProgress(progressRef.current, remote);
        if (cancelled) {
          return;
        }
        progressRef.current = merged;
        userIdRef.current = userId;
        setProgress(merged);
        setStatus('synced');
        saveLocalProgress(window.localStorage, merged);
        const { error: upsertError } = await supabase.from('revision_progress').upsert({
          user_id: userId,
          progress: merged,
          updated_at: new Date().toISOString()
        });
        if (upsertError) {
          throw upsertError;
        }
      } catch {
        if (!cancelled) {
          userIdRef.current = null;
          setStatus('error');
        }
      }
    }

    void syncProgress();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateProgress = useCallback((lessonId: string, correct: boolean) => {
    const next = recordAttempt(progressRef.current, lessonId, correct);
    progressRef.current = next;
    setProgress(next);
    saveLocalProgress(window.localStorage, next);
    const userId = userIdRef.current;
    if (!supabase || !userId) {
      return;
    }
    void supabase.from('revision_progress').upsert({
      user_id: userId,
      progress: next,
      updated_at: new Date().toISOString()
    }).then(({ error }) => {
      setStatus(error ? 'error' : 'synced');
    });
  }, []);

  return { progress, status, recordLessonAttempt: updateProgress };
}
