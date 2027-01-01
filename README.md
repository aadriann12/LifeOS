# LifeOS
[Español](README.es.md) · [Plan](PLAN.md) · [Roadmap](ROADMAP.md)

A personal organizer with deterministic day planning. **Development preview.** The local sandbox is usable. Hosted authentication and production isolation still require live verification.

![LifeOS dashboard with synthetic tasks, habits and events](public/dashboard.webp)

## Try it
1. Install Node.js 24 and npm. From this repository root run `npm ci`.
2. Run `npm run dev` and open http://localhost:3000. No external account or API is required for the sandbox.
3. Choose Crear, enter “Leer mañana a las 18:00”, check the interpretation and save. Use Organizar mi día to preview free slots. Ctrl/Cmd+K searches records. Settings switches the workspace to English.
4. The sandbox stores fictional examples and changes in this browser's IndexedDB. Clear site data to reset. Do not enter sensitive information. The public introduction lives at /about. Account mode uses /access and a separate backend.

## Current scope
- [ChatGPT calendar connector](docs/integrations.md#chatgpt-calendar), optional write-only OAuth access, previewed plan paste, weekly workout filter and daily checklist. Apply the calendar migration after the verified email migration.
- Guided setup, responsive dashboard, light/dark/automatic/high contrast preferences and module visibility.
- Task list, saved filters, editable table, bulk actions, timeline, matrix, inbox, board, repeat rules, links, dependency checks, trash, undo, six calendar views, scoped recurring event edits and plan preview.
- Basic goal and project tracking, daily habit checks and heatmaps, routine step timer, timestamp-based focus, Markdown notes with preview and history, session totals and 25 optional templates.
- Simple records for study, exercise, journal, areas and money in integer cents. Versioned JSON backup and replacement, CSV, ICS and Markdown exchange.
- Install manifest, cached demo and private offline fallback. Private offline editing and background synchronization remain outstanding.

## Architecture and account setup
Next.js App Router, React, strict TypeScript, Geist, Lucide, CSS tokens, Zod and date-fns. Domain code lives in lib, UI and the authenticated HTTP route in app. Supabase PostgreSQL stores owner-scoped entries with RLS and revision checks. See [architecture](docs/architecture.md), [schema](docs/database.md), [planning](docs/planning-engine.md) and [design](docs/design-system.md).

1. Apply supabase/001.sql, supabase/002.sql, supabase/003.sql and supabase/migrations/20261227224240_verified_email_accounts.sql in order to a new Supabase database. Configure a Google OAuth web client with the Supabase callback and enable confirmed email sign-in and optionally Google in Auth. Allowlist http://localhost:3000/access.
2. Copy .env.example to .env.local. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Optional NEXT_PUBLIC_REPOSITORY_URL and NEXT_PUBLIC_CONTACT populate the public footer. Never add a secret key here.
3. Restart, visit /about and use email and password or Google. Follow [staging deployment](docs/deployment.md) for Vercel and security gates.

## Verification and contribution
Run `npm run check`, `npm test`, `npm run build`, `npx playwright install chromium` and `npm run e2e`. Serve the build with `npm start`. See [testing](docs/testing.md), [contributing](CONTRIBUTING.md) and [security](SECURITY.md).

Known limits include snapshot size, one-step undo, incomplete localization, conservative DST handling and basic record-only modules. Live erasure verification, sharing, uploads, scheduled delivery, full offline support, calendar sync, admin and advanced reporting are pending. See [integrations](docs/integrations.md).

**License proposal only.** Apache-2.0 would permit commercial use, modification and redistribution with attribution, preservation of notices and change documentation. It includes a patent grant and no obligation to publish derivative source. The owner has not granted a license.
