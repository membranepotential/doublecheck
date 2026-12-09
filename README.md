# DoubleCheck

> **Decommissioned on 2026-12-09.** The app is no longer running: the Vercel frontend and both
> Convex deployments are deleted, and the API keys are revoked. This repository is archived and
> kept for reference only. The setup instructions below describe how the app used to run.

DoubleCheck is a live fact-checking web app. It transcribes speech in real time,
extracts verifiable claims from the transcript, checks each claim against web
sources, and labels it as confirmed, refuted, or uncertain.

## How it works

```
Audio (live mic or uploaded recording)
  -> Gladia transcription            (streaming + pre-recorded)
  -> captions                        (stored per session)
  -> statement extractor agent       (pulls out independent, verifiable claims)
  -> fact-check agent                (web search -> conclusion + sources)
  -> result                          (confirmed | refuted | uncertain)
```

Each session belongs to a user and accumulates captions, extracted statements,
and their fact-check results. Token usage and cost are tracked per session, and
a credit system gates live transcription.

## Tech stack

- **Frontend**: SvelteKit (Svelte 5 runes) + TailwindCSS 4
- **Backend**: Convex (database, functions, scheduling, HTTP actions)
- **Transcription**: Gladia (live and pre-recorded speech-to-text)
- **LLM**: Anthropic Claude via the Vercel AI SDK (`@ai-sdk/anthropic`)
- **Auth**: Better Auth (`@convex-dev/better-auth`)
- **Language**: TypeScript

Convex components in use: action-retrier, aggregate, migrations, rate-limiter,
and a custom `synchronous` component.

## Project layout

The application lives in [`app-convex/`](./app-convex).

```
app-convex/
├── src/
│   ├── convex/              # Convex backend
│   │   ├── agents/          # LLM agents: statement extraction, fact checking, naming
│   │   ├── transcribe/      # Live + recorded transcription orchestration
│   │   ├── session/         # Session views and name generation
│   │   ├── synchronous/     # Custom Convex component
│   │   ├── betterAuth/      # Auth configuration and generated schema
│   │   ├── schema.ts        # Sessions, captions, statements, transcriptions, credits, usage
│   │   ├── statement.ts     # Statement queries/mutations
│   │   ├── credit.ts        # Credit balance logic
│   │   └── http.ts          # HTTP actions (e.g. transcription callbacks)
│   ├── gladia/              # Typed Gladia client (live + async APIs)
│   ├── lib/
│   │   ├── audio/           # Audio capture, worklets, file processing
│   │   └── components/      # Svelte UI components
│   └── routes/              # SvelteKit routes (home, dashboard, session, fact pages)
└── static/
```

## Getting started

```bash
cd app-convex
npm install
```

Set the following environment variables in `app-convex/.env.local`:

| Variable                 | Purpose                                          |
| ------------------------ | ------------------------------------------------ |
| `CONVEX_DEPLOYMENT`      | Deployment used by `npx convex dev`              |
| `PUBLIC_CONVEX_URL`      | Convex deployment URL                            |
| `PUBLIC_CONVEX_SITE_URL` | Same deployment, `.site` domain (HTTP actions)   |
| `SITE_URL`               | Local site URL                                   |
| `ANTHROPIC_API_KEY`      | Anthropic API key for the LLM agents             |
| `GLADIA_API_KEY`         | Gladia API key for transcription                 |

Then start the dev servers (Vite + Convex run together):

```bash
npm run dev
```

## Development commands

Run from `app-convex/`:

```bash
npm run dev          # Start Vite and Convex dev servers together
npm run build        # Build the production version
npm run preview      # Preview the production build
npm run check        # Type-check with svelte-check
npm run lint         # Prettier check + ESLint
npm run format       # Format with Prettier
npm run test         # Run tests (Vitest)
npm run storybook    # Run Storybook for component development
```

Code generation helpers:

```bash
npm run generateBetterAuthSchema   # Regenerate the Better Auth schema
npm run generateGladiaTypes        # Regenerate Gladia API types
```

## Conventions

- Tabs for indentation, single quotes, 100-character lines, no trailing commas.
- Convex functions use the new function syntax with argument and return validators.
- Run `npm run format` before committing.
</content>
</invoke>
