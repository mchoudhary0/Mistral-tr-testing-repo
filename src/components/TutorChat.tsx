import { useState, type FormEvent } from 'react';
import { askTutor, type ChatMessage } from '../lib/tutor';

type TutorChatProps = {
  apiKey?: string;
};

export function TutorChat({ apiKey }: TutorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hi! Ask me for a hint or a step-by-step explanation.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || loading) {
      return;
    }
    const userMessage: ChatMessage = { role: 'user', content };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);
    try {
      const reply = await askTutor(nextMessages, apiKey);
      setMessages([...nextMessages, { role: 'assistant', content: reply }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to contact the AI tutor.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="tutor-panel" aria-label="AI maths tutor">
      <p className="eyebrow">AI tutor</p>
      <h2>Stuck? Ask for a hint</h2>
      <div className="chat-log" aria-live="polite">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`chat-message ${message.role}`}>
            <strong>{message.role === 'user' ? 'You' : 'Tutor'}</strong>
            <p>{message.content}</p>
          </div>
        ))}
        {loading ? <p className="chat-status">Thinking…</p> : null}
      </div>
      {error ? <p className="feedback error" role="alert">{error}</p> : null}
      <form className="chat-form" onSubmit={sendMessage}>
        <label htmlFor="tutor-question">Your question</label>
        <textarea
          id="tutor-question"
          value={input}
          onChange={event => setInput(event.target.value)}
          placeholder="e.g. How do I solve simultaneous equations?"
          rows={3}
        />
        <button type="submit" disabled={!input.trim() || loading}>
          {loading ? 'Thinking…' : 'Ask tutor'}
        </button>
      </form>
      <small>AI can make mistakes. Check important steps.</small>
    </aside>
  );
}
