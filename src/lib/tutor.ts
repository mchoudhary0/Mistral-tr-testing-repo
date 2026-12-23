export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export async function askTutor(messages: ChatMessage[]): Promise<string> {
  const response = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: messages.slice(-20) })
  });
  const data = await response.json() as { error?: string; message?: string };
  if (!response.ok) {
    throw new Error(data.error || 'Unable to contact the AI tutor.');
  }
  if (!data.message) {
    throw new Error('The AI tutor returned an empty response.');
  }
  return data.message;
}
