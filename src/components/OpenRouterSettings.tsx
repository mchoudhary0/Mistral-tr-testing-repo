import { useState, type FormEvent } from 'react';

type OpenRouterSettingsProps = {
  apiKey: string;
  storageError: boolean;
  onSave: (key: string) => void;
};

export function OpenRouterSettings({ apiKey, storageError, onSave }: OpenRouterSettingsProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = input.trim();
    if (!key) {
      setError('Enter an OpenRouter API key.');
      return;
    }
    onSave(key);
    setInput('');
    setError(null);
  }

  function remove() {
    onSave('');
    setInput('');
    setError(null);
  }

  return (
    <section className="byok-panel" aria-labelledby="openrouter-byok-title">
      <div className="byok-heading">
        <div>
          <p className="eyebrow">Bring your own key</p>
          <h2 id="openrouter-byok-title">OpenRouter BYOK dashboard</h2>
        </div>
        <span className={apiKey ? 'key-status configured' : 'key-status'}>
          {apiKey ? 'BYOK active' : 'No BYOK key'}
        </span>
      </div>
      <p>
        {apiKey
          ? 'Your OpenRouter key is ready for tutor requests in this browser tab.'
          : 'Add your own OpenRouter key to use the free models with your allowance.'}
      </p>
      <form onSubmit={submit}>
        <label htmlFor="openrouter-api-key">OpenRouter API key</label>
        <div className="byok-actions">
          <input
            id="openrouter-api-key"
            type="password"
            value={input}
            onChange={event => setInput(event.target.value)}
            placeholder={apiKey ? 'Key saved — enter a new key to replace it' : 'sk-or-...'}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="openrouter-key-note"
          />
          <button type="submit">Save key</button>
          {apiKey ? (
            <button type="button" className="secondary-button" onClick={remove}>Remove</button>
          ) : null}
        </div>
      </form>
      {error ? <p className="feedback error" role="alert">{error}</p> : null}
      {storageError ? (
        <p className="feedback error" role="alert">
          Browser storage is unavailable. The key will only be kept in memory.
        </p>
      ) : null}
      <small id="openrouter-key-note">
        Stored in this tab’s session storage. The server uses the key for tutor requests and does not save it.
      </small>
    </section>
  );
}
