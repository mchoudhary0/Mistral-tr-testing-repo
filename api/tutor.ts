export type TutorMessage = {
  role: 'user' | 'assistant';
  content: string;
};

type TutorRequest = {
  method?: string;
  body?: unknown;
};

type TutorResponseBody = {
  error?: string;
  message?: string;
};

export type TutorResult = {
  status: number;
  body: TutorResponseBody;
  headers?: Record<string, string>;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (body: TutorResponseBody) => void;
  setHeader: (name: string, value: string) => void;
};

type ProviderResponse = {
  error?: { message?: string };
  choices?: Array<{ message?: { content?: string } }>;
} | null;

const systemPrompt = 'You are a patient GCSE Maths tutor. Explain one step at a time, give hints before full solutions, and check mathematical statements carefully. Do not complete assessed work for the student.';

function parseMessages(value: unknown): TutorMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) {
    return null;
  }
  const messages: TutorMessage[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) {
      return null;
    }
    const candidate = item as Record<string, unknown>;
    const role = candidate.role;
    if (role !== 'user' && role !== 'assistant') {
      return null;
    }
    if (typeof candidate.content !== 'string') {
      return null;
    }
    const content = candidate.content.trim();
    if (!content || content.length > 4000) {
      return null;
    }
    messages.push({ role, content });
  }
  return messages;
}

function errorResult(status: number, error: string, headers?: Record<string, string>): TutorResult {
  return { status, body: { error }, headers };
}

export async function handleTutorRequest(req: TutorRequest): Promise<TutorResult> {
  if (req.method !== 'POST') {
    return errorResult(405, 'Method not allowed.', { Allow: 'POST' });
  }
  const body = req.body as { messages?: unknown; apiKey?: unknown } | null;
  if (body?.apiKey !== undefined && typeof body.apiKey !== 'string') {
    return errorResult(400, 'API key must be a string.');
  }
  const providedApiKey = typeof body?.apiKey === 'string' ? body.apiKey.trim() : '';
  if (providedApiKey.length > 500) {
    return errorResult(400, 'API key is too long.');
  }
  const apiKey = providedApiKey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return errorResult(503, 'AI tutor is not configured. Add an OpenRouter key in the BYOK dashboard or set OPENROUTER_API_KEY.');
  }
  const messages = parseMessages(body?.messages);
  if (!messages) {
    return errorResult(400, 'Send between 1 and 20 valid chat messages.');
  }
  const referer = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173';
  try {
    const providerResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': referer,
        'X-Title': 'Free Revision MVP'
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openrouter/free',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        temperature: 0.2,
        max_tokens: 500
      })
    });
    const data = await providerResponse.json().catch(() => null) as ProviderResponse;
    if (!providerResponse.ok) {
      const message = data?.error?.message || 'The AI provider could not complete the request.';
      return errorResult(providerResponse.status === 429 ? 429 : 502, message);
    }
    const message = data?.choices?.[0]?.message?.content?.trim();
    if (!message) {
      return errorResult(502, 'The AI provider returned an empty response.');
    }
    return { status: 200, body: { message } };
  } catch {
    return errorResult(502, 'Unable to reach the AI provider.');
  }
}

export default async function handler(req: TutorRequest, res: ApiResponse) {
  const result = await handleTutorRequest(req);
  for (const [name, value] of Object.entries(result.headers ?? {})) {
    res.setHeader(name, value);
  }
  res.status(result.status).json(result.body);
}
