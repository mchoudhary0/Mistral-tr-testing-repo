import { describe, expect, it } from 'vitest';
import { OPENROUTER_KEY_STORAGE_KEY, loadOpenRouterKey, saveOpenRouterKey } from './openRouterKey';

function createStorage() {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    }
  } as unknown as Storage;
  return { storage, values };
}

describe('OpenRouter BYOK key storage', () => {
  it('saves, loads, trims, and removes a key', () => {
    const { storage, values } = createStorage();
    expect(saveOpenRouterKey(storage, '  user-key  ')).toBe(true);
    expect(values.get(OPENROUTER_KEY_STORAGE_KEY)).toBe('user-key');
    expect(loadOpenRouterKey(storage)).toBe('user-key');
    expect(saveOpenRouterKey(storage, '')).toBe(true);
    expect(loadOpenRouterKey(storage)).toBe('');
  });

  it('reports storage failures', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      }
    } as unknown as Storage;
    expect(loadOpenRouterKey(storage)).toBe('');
    expect(saveOpenRouterKey(storage, 'user-key')).toBe(false);
  });
});
