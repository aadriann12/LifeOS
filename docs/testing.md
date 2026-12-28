# Verification guide

Run npm ci on Node 24. npm run check runs strict TypeScript and Biome. npm test executes Vitest including supabase/001.sql, supabase/002.sql and supabase/003.sql on disposable PGlite. This is actual embedded PostgreSQL with synthetic Auth roles. It does not exercise hosted Auth, PostgREST or Storage.

Run npm run build then npm run e2e. Playwright starts next start on loopback port 3100. Install Chromium with npx playwright install chromium unless /usr/bin/chromium is available. Screenshots in ignored test-results cover widths 320, 375, 390, 430, 768, 1024, 1440 and 1920. Tests use synthetic records and a fixed clock. Review keyboard navigation and rendering manually, including dark mode and error states.

The data fixture validates 1k and 10k task schemas, 1k notes, a year of events and 1460 log dates. It is not a network or interaction benchmark. The cloud request cap prevents some large snapshots.

Before opening staging, sign in as A and B in distinct profiles. Save private entries, verify the other identity sees none through search, API and direct table reads. Race two edits at the same revision, expect 409 on the second. Revoke a session and check access after token expiration. Delete an account and confirm cascade. Repeat after any grant changes. Invitations, attachments, admin and delivery jobs will require separate integration tests when implemented.

Browser coverage includes demo edits and reload, seven-day planning, backup preview and undo, stale tabs, deleting and restoring tasks, focus recording, preferences, setup, templates, calendar series, anonymous route rejection and last-plan reversal. The large fixture checks schema behavior only. The OAuth flow needs a separate deployment with credentials.

## Manual staging checklist

| Context | Expected evidence |
| --- | --- |
| New Google identity | Authorized callback, guided setup, empty cloud workspace, no sample rows |
| Anonymous client | GET, PUT and DELETE on /api/data return 401 |
| Two sessions | Each client sees its own records only, second concurrent save is rejected |
| Revoked session | Previously issued token cannot read, write or erase via REST |
| Erasure | Old session denied, recent explicit confirmation removes profile and child rows only |
| Sandbox | Browser-local data survives reload, never appears in /access, mismatched backup scopes rejected |
| Browser data clearing | No timer after logout and no API responses in Cache Storage |
| Recovery | Back up using JSON, restore in an isolated profile and compare UUID references |

## Local evidence and limits

A clean git archive was installed with the npm cache in offline mode on Node 24. The strict check completed with zero errors and 31 non-blocking lint warnings (selector specificity, motion override and native image elements). The production build completed locally. The subsequent demo initialization fix was rebuilt in the working tree. A pattern search of tracked history for private-key headers, common tokens and personal paths returned no matches. This is a limited review. GitHub CI, dependency review and Gitleaks still require a hosted run. The production dependency audit reported no known vulnerabilities at the time of this check.

Final local rerun: 17 Vitest tests passed including embedded SQL and 19 Chromium tests passed against the production build. Main-screen navigation covered 13 destinations on 1440px light and 320px dark. The additional eight-width sweep covered the home view. A regression test proves that starting a timer on first load, reloading and recording keeps the original task ID. This is not a full WCAG or cross-browser audit.

## Mobile regression

Run the production suite with the public Supabase variables unset. The welcome page test covers the public layout and demo link in both themes. The capture test selects tomorrow before typing, expands details, verifies the interpreted time, saves, reloads and checks that calendar creation uses the selected day. The base suite does not submit credentials to a provider.

For the configured form, use a separate development server with synthetic public settings and a fresh browser context. Verify the initial submit button fits at 320 × 568, then check password visibility, registration and recovery navigation. Do not send credentials to a fixture URL. Repeat on physical Safari and Android Chrome for keyboard behavior, autofill and display cutouts before signing off device support.
