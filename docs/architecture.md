# Architecture

Next.js App Router serves the public site at /about, browser sandbox at /?demo=1 and cloud workspace at /access. The latter is a static shell with a session gate. Only /api/data returns private state. Browser requests use explicit bearer authorization instead of ambient cookies. Both server and client parse mutations with the same Zod model. The API checks the user via Auth and invokes PostgreSQL as the caller. No service role is needed.

- app/page.tsx owns navigation, dialog dispatch and dashboard composition. Editor, settings, onboarding, timer and dialog primitives are separate components. Calendar, task views, metrics, planning and layout controls are separate components. Extract search and dashboard selectors next.
- lib/store.ts handles revisions, one-step undo and storage errors. Demo writes use an IndexedDB transaction. Account saves use a synchronous round trip. A failed mutation leaves the old view in place. Conflict recovery currently requires reload and re-entry.
- lib/model.ts defines entry discriminators, local dates, instants and graph checks. lib/capture.ts, planner.ts and templates.ts are deterministic except for new IDs and creation timestamps. No LLM dependency.
- Public assets are first-party. Geist is bundled locally. Standard CSS and native controls keep the bundle small. The service worker caches the public demo shell, its static chunks and an asset allowlist. It never caches account API responses.

The first version sends a snapshot on each save and uses a shared entry schema. This trades simplicity for limited scale. Before large deployments, move hot relations into typed tables, paginate reads and submit atomic patches with per-record revisions. Add a transactional outbox for jobs. Keep private journals separate from future project membership.
