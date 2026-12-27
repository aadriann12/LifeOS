# Verification guide

Run npm ci on Node 24. npm run check runs strict TypeScript and Biome. npm test executes Vitest including supabase/001.sql, supabase/002.sql and supabase/003.sql on disposable PGlite. This is actual embedded PostgreSQL with synthetic Auth roles. It does not exercise hosted Auth, PostgREST or Storage.

Run npm run build then npm run e2e. Playwright starts next start on loopback port 3100. Install Chromium with npx playwright install chromium unless /usr/bin/chromium is available. Screenshots in ignored test-results cover widths 320, 375, 390, 430, 768, 1024, 1440 and 1920. Tests use synthetic records and a fixed clock. Review keyboard navigation and rendering manually, including dark mode and error states.

The data fixture validates 1k and 10k task schemas, 1k notes, a year of events and 1460 log dates. It is not a network or interaction benchmark. The cloud request cap prevents some large snapshots.

Before opening staging, sign in as A and B in distinct profiles. Save private entries, verify the other identity sees none through search, API and direct table reads. Race two edits at the same revision, expect 409 on the second. Revoke a session and check access after token expiration. Delete an account and confirm cascade. Repeat after any grant changes. Invitations, attachments, admin and delivery jobs will require separate integration tests when implemented.

Browser coverage includes demo edits and reload, seven-day planning, backup preview and undo, stale tabs, deleting and restoring tasks, focus recording, preferences, setup, templates, calendar series, anonymous route rejection and last-plan reversal. The large fixture checks schema behavior only. The OAuth flow needs a separate deployment with credentials.
