export const OPENROUTER_KEY_STORAGE_KEY = 'free-revision-openrouter-key';

export function loadOpenRouterKey(storage: Storage): string {
  try {
    return storage.getItem(OPENROUTER_KEY_STORAGE_KEY)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function saveOpenRouterKey(storage: Storage, apiKey: string): boolean {
  const key = apiKey.trim();
  try {
    if (key) {
      storage.setItem(OPENROUTER_KEY_STORAGE_KEY, key);
    } else {
      storage.removeItem(OPENROUTER_KEY_STORAGE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}
