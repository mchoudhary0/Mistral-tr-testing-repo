import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { handleTutorRequest } from './api/tutor.ts';

function tutorApiPlugin(): Plugin {
  return {
    name: 'free-revision-tutor-api',
    configureServer(server) {
      server.middlewares.use('/api/tutor', async (req, res) => {
        try {
          let body: unknown;
          if (req.method === 'POST') {
            let raw = '';
            for await (const chunk of req) {
              raw += chunk;
            }
            body = raw ? JSON.parse(raw) : {};
          }
          const result = await handleTutorRequest({ method: req.method, body });
          res.statusCode = result.status;
          for (const [name, value] of Object.entries(result.headers ?? {})) {
            res.setHeader(name, value);
          }
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        } catch {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), tutorApiPlugin()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'api/**/*.test.ts']
  }
});
