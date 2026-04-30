# Emotion Friend

Emotion Friend is a public demo for an emotion-first procrastination companion. It turns friction and low motivation into a gentle check-in flow, a structured micro-action, and a visual apple companion that reflects the user's state.

## Workspace

- `apps/web`: Next.js front-end demo
- `apps/api`: legacy standalone API from the earlier local-only setup
- `packages/shared-types`: domain types
- `packages/api-contracts`: request/response schemas
- `packages/ui-tokens`: shared design tokens
- `docs/*`: separated product, frontend, backend, flow, and decision docs

## Quick Start

1. `npm install`
2. `npm run dev -w @emotion-friend/web -- --hostname 0.0.0.0 --port 3000`

## Stable Local Preview

Windows `next dev` can leave behind a broken `.next` cache or stale child processes. For a Vercel-like local preview, use:

- `npm run preview:web`

This script:

- stops anything already listening on port `3000`
- removes `apps/web/.next`
- runs a fresh `next build`
- starts the app with `next start`

## Route A Deployment

For the Vercel-ready showcase version:

- deploy `apps/web` as the Vercel root directory
- the app uses Next route handlers for `check-in` and `respond`
- history and session detail are stored in the current browser only
- clearing browser storage will remove local state
- current browser-only storage is guarded behind `window` checks, so it is fine for Vercel SSR/build

This route keeps the demo simple and deployable without a database.
