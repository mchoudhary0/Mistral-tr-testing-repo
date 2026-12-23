import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleTutorRequest } from './tutor';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('tutor endpoint', () => {
  it('reports missing configuration', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', '');
    const result = await handleTutorRequest({
      method: 'POST',
      body: { messages: [{ role: 'user', content: 'Help' }] }
    });
    expect(result.status).toBe(503);
  });

  it('rejects invalid messages', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
    const result = await handleTutorRequest({ method: 'POST', body: { messages: [] } });
    expect(result.status).toBe(400);
  });

  it('rejects unsupported methods', async () => {
    const result = await handleTutorRequest({ method: 'GET' });
    expect(result.status).toBe(405);
    expect(result.headers?.Allow).toBe('POST');
  });

  it('uses the free models router and returns the tutor reply', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
    vi.stubEnv('OPENROUTER_MODEL', '');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: 'Substitute one equation into the other.' } }]
      })
    });
    vi.stubGlobal('fetch', fetchMock);
    const result = await handleTutorRequest({
      method: 'POST',
      body: { messages: [{ role: 'user', content: 'Help with simultaneous equations' }] }
    });
    expect(result.status).toBe(200);
    expect(result.body.message).toBe('Substitute one equation into the other.');
    const request = fetchMock.mock.calls[0][1] as RequestInit;
    const body = JSON.parse(request.body as string) as { model: string };
    expect(body.model).toBe('openrouter/free');
  });
});
