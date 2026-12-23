import { useCallback, useState } from 'react';
import { loadOpenRouterKey, saveOpenRouterKey } from '../lib/openRouterKey';

export function useOpenRouterKey() {
  const [apiKey, setApiKey] = useState(() => loadOpenRouterKey(window.sessionStorage));
  const [storageError, setStorageError] = useState(false);

  const updateApiKey = useCallback((key: string) => {
    const next = key.trim();
    const saved = saveOpenRouterKey(window.sessionStorage, next);
    setApiKey(next);
    setStorageError(!saved);
  }, []);

  return { apiKey, storageError, updateApiKey };
}
