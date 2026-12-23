# Free Revision MVP

A free-tier GCSE Maths revision app with interactive algebra lessons, marked practice, saved progress, and an AI tutor.

## Features

- Six GCSE Maths algebra lessons with worked examples and mark schemes
- Practice answers checked in the browser
- Progress saved in `localStorage`
- Optional Supabase sync using anonymous authentication
- AI tutor through the OpenRouter Free Models Router
- OpenRouter BYOK dashboard with browser-session key storage and a serverless tutor endpoint

## Run locally

```bash
npm install
npm run dev
```

The lessons and local progress work without external services. The AI tutor works with a key saved in the BYOK dashboard or with `OPENROUTER_API_KEY`; cloud sync activates when the Supabase variables are configured.

## Configure the AI tutor

Add your own OpenRouter key in the app’s **OpenRouter BYOK dashboard**. It is stored in the current tab’s session storage and sent with tutor requests; the server does not save it.

Alternatively, configure a server-side key:

1. Create an API key in OpenRouter.
2. Copy `.env.example` to `.env`.
3. Set `OPENROUTER_API_KEY` in `.env`.
4. Restart `npm run dev`.

The default model is `openrouter/free`, which selects an available free model. Free models have rate limits and availability can change.

## Configure Supabase sync

1. Create a free Supabase project.
2. Enable anonymous sign-ins in Authentication → Sign In Providers → Anonymous.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Copy `.env.example` to `.env` if you have not already done so.
5. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`.

Without Supabase configuration, progress remains on the current device.

## Deploy

Deploy the repository to Vercel and add these environment variables:

- `OPENROUTER_API_KEY` — optional when users provide their own key in the BYOK dashboard
- `OPENROUTER_MODEL` with the default `openrouter/free`
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for optional sync

The Vite app is the frontend and `api/tutor.ts` is the serverless function.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Scope

This MVP covers six algebra lessons rather than the full GCSE Maths curriculum. AI tutor responses can make mistakes and should be checked, especially for assessed work.
