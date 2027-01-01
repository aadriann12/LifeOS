# LifeOS delivery plan
Current state: weekly agenda and ChatGPT calendar connector. Active phase: 11. Last verified: 11m on mobile Chromium and 11n in local protocol and SQL tests. Next: connect an authorized ChatGPT account and validate one hosted write. Real end-to-end account consent is pending.
Checks: npm ci, npm run check, npm test, npm run build, npm run e2e. See docs/testing.md for database checks.
Design: App Router with client workspace, pure domain functions and server identity checks. Separate browser demo from authenticated PostgreSQL entities. UUID references, revision checks and owner RLS. Local calendar dates differ from absolute timer instants. Sidebar groups daily work and optional modules, bottom navigation on phones.
P0 essential, P1 core, P2 advanced, P3 optional. [ ] pending, [~] active, [x] verified, [!] blocked, [?] implemented awaiting verification.
Each row describes a deliverable and its acceptance test. Additionally require persistence where relevant, error and empty handling, permissions, both languages, mobile and desktop themes, tests and docs before completion. Module names are logical boundaries.

## 0 — Architecture

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[x] | 00a | Inspect workspace and choose boundaries | P0 | none | PLAN.md | Record navigation, ownership and migration strategy | Review clean git status and instructions | none known | Keep adapters replaceable
[x] | 00b | Document handoff | P0 | 00a | AGENTS.md | Provide roadmap and contribution rules | Read all three files | none known | Validate at trust boundaries

## 1 — Foundation

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[x] | 01a | Bootstrap strict Next App Router | P0 | 00b | app | Local fonts, tokens, responsive shell and CI build | Typecheck, lint, production build and viewport sweep | none known | Keep adapters replaceable
[~] | 01b | Verified identity and persistence | P0 | 01a | supabase | Verify session on server, scope mutations, handle conflicts and delete account | Two principals, stale revision, logout, expiration, SQL RLS | live credentials | Validate at trust boundaries
[ ] | 01c | Private uploads | P1 | 01a | storage | Limit type and size, issue temporary URLs, log metadata only | Expired links and cross-owner denial | live credentials | Never seed private accounts

## 2 — Daily workspace

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 02a | Personal setup and home | P0 | 01a | dashboard | Optional five steps, switch modules, layout presets and simple view | Empty profile, skip, reload, keyboard | none known | Keep adapters replaceable
[~] | 02b | Task lifecycle and inbox | P0 | 01a | tasks | Create, classify, duplicate, defer, restore, bulk edit, save filters and history | CRUD, undo and reload | none known | Validate at trust boundaries
[~] | 02c | Spanish capture | P0 | 01a | capture | Preview dates, durations, tags, priorities, projects and repeat rules | Six reference sentences and ambiguous dates | none known | Never seed private accounts
[~] | 02d | Calendar | P0 | 01a | calendar | Day, week, month, year and agenda with editable series and exceptions | DST, overnight, leap year and conflicts | none known | Preserve date-only values

## 3 — Scheduling

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 03a | Allocate work | P0 | 02b | planner | Rank by urgency, energy, deadlines and goals, respect dependencies, buffer, travel, breaks and fixed slots | Capacity, cycles, impossible deadlines and invariant tests | none known | Keep adapters replaceable
[~] | 03b | Review suggestions | P1 | 02b | planner | Explain six modes, splitting, day/week preview, reflow, undo and contextual top three | Apply, reload, revert and compare | none known | Validate at trust boundaries

## 4 — Outcomes

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 04a | Goals, milestones and areas | P1 | 02b | goals | Manual and measured progress, pace, projection and next steps | Missing baseline, pausing and completion | none known | Keep adapters replaceable
[~] | 04b | Projects and dependencies | P1 | 02b | projects | Sections, linked subtasks, Kanban, table, timeline, matrix and templates | Cycle rejection, keyboard alternatives and archive | none known | Validate at trust boundaries

## 5 — Habits

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 05a | Track habits | P1 | 02b | habits | Quantities, frequencies, history, rest, streaks and heatmap | Retroactive edits and vacation exclusions | none known | Keep adapters replaceable
[~] | 05b | Run routines | P1 | 02b | routines | Ordered optional steps, timer, pause, skip and linked logs | Replay without double counting | none known | Validate at trust boundaries

## 6 — Focus

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 06a | Time sessions | P1 | 02b | focus | Persistent Pomodoro, countdown, stopwatch, breaks and interruptions | Reload, background and drift | none known | Keep adapters replaceable
[~] | 06b | Time ledger | P1 | 02b | time | Manual corrections, associations and estimated versus actual | Overlap, midnight and grouping | none known | Validate at trust boundaries

## 7 — Knowledge

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 07a | Notes and references | P1 | 02b | notes | Markdown, rich text, links, folders, versions, autosave and conversion | Unsafe markup, restore and backlink tests | none known | Keep adapters replaceable
[~] | 07b | Command palette | P1 | 02b | search | Search permitted content and invoke shortcuts | Keyboard and revoked access | none known | Validate at trust boundaries

## 8 — Insights

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[ ] | 08a | Review flows | P1 | 02b | reviews | Morning and evening prompts plus weekly, monthly and yearly summaries | Empty periods, exclusions and export | none known | Keep adapters replaceable
[~] | 08b | Metrics | P1 | 02b | stats | Filter by period and entity, document formulas and drill down | Compare totals to raw fixtures | none known | Validate at trust boundaries

## 9 — Extensions

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 09a | Study and movement | P2 | 02b | study | Exam planning, grades, spaced review and exercise records | Weighted totals, review intervals and units | none known | Keep adapters replaceable
[~] | 09b | Finance and journal | P2 | 02b | finance | Exact balances, budgets, payments and private reflections | Currency precision and privacy | none known | Validate at trust boundaries
[~] | 09c | Opt-in milestones and templates | P3 | 02b | templates | Reward accumulated progress, edit and export 25+ presets | No rest penalty and round trip | none known | Never seed private accounts

## 10 — Background work

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[ ] | 10a | Reminder delivery | P1 | 02b | jobs | Queue internal, email and push with quiet hours, dedup and capped retries | Timezone and retry simulation | none known | Keep adapters replaceable
[ ] | 10b | Rule editor | P2 | 02b | automation | Preview scoped conditions, actions and run history | Loop and replay guards | none known | Validate at trust boundaries

## 11 — Connections

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 11a | Portable data | P1 | 02b | transfer | Map and validate CSV, Markdown, ICS and versioned JSON, PDF export | Round trip links, duplicates, malformed input | none known | Keep adapters replaceable
[ ] | 11b | Project sharing | P2 | 02b | sharing | Invite owners, editors and readers within project scope | Revoke, delete and reader write denial | none known | Validate at trust boundaries
[ ] | 11c | Calendar connector | P2 | 02b | integrations | Separate read consent and idempotent sync | Revocation and duplicate imports | live credentials | Never seed private accounts
[ ] | 11d | Assistant adapters | P3 | 02b | assistant | Explicit field consent, budget, usage and preview | Reject injected instructions and private fields | none known | Preserve date-only values

## 12 — Experience

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 12a | Install and reconnect | P1 | 02b | public | Manifest, icons, offline shell, scoped IndexedDB queue and conflict choices | Disconnect, reconnect, sign out and concurrent updates | none known | Keep adapters replaceable
[~] | 12b | Preferences and inclusion | P1 | 02b | app | Spanish/English, contrast, density, motion, shortcuts and configurable mobile nav | WCAG AA audit across themes and eight widths | none known | Validate at trust boundaries

## 13 — Public release

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 13a | Public site and sandbox | P1 | 02b | app | Real screenshots, FAQ, legal, contact, configurable links and isolated sample | Check demo never writes to cloud | none known | Keep adapters replaceable
[ ] | 13b | Administration | P2 | 02b | admin | Restricted aggregate metrics, jobs, flags, suspension and audit | Deny ordinary users and exclude content | none known | Validate at trust boundaries
[~] | 13c | Repository readiness | P0 | 02b | docs | Bilingual setup, diagrams, support policies, issue forms and security CI | Clean checkout and secret review | none known | Never seed private accounts

## 14 — Release audit

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[~] | 14a | Verify production gates | P0 | 01–13 | tests | Run unit, integration, two-user, browser, visual, load and clean install suites | Record failures and rerun after fixes | none known | Keep adapters replaceable
[~] | 14b | Review product | P0 | 01–13 | ROADMAP.md | User, engineering and product reviews, rank ten improvements, apply low-risk fixes | Cross-check evidence, cost and release checklist | none known | Validate at trust boundaries


## Resume notes
- 01a: production build and eight Chromium widths pass locally. CI definition requires a first GitHub run. Native controls and CSS variables replace an additional component framework. Next uses the TypeScript compiler API because CLI configuration parsing failed in this environment.
- 01b: migration and two-owner PGlite checks pass. Live OAuth, revocation and erasure verification remain. Read docs/database.md before adding grants.
- 02–03: sandbox onboarding, capture, planning, preview and undo tested. Next add split policy, conflict recovery, multiple availability windows and multi-plan history.
- 04–09: linked records, task board, 7-day habit toggles, basic goals, focus logs, Markdown notes, optional records and 25 templates. Specialized workflows and reports remain. A shared record editor does not satisfy domain acceptance.
- 10–13: in-app deadlines only. Backup and restore use JSON v1. A static offline fallback, public site, staging guide, contribution files and workflows exist. External services and full localization remain.
- 14: see docs/testing.md and ROADMAP.md. Do not mark release complete before a live two-account test, hosted security review, performance and accessibility audit.
- 01b follow-up: session controls, erasure and write limit added in migration 002. PGlite verifies stale login rejection, caller-only cascade and failure to recreate a deleted profile. Hosted behavior remains unverified.
- 02d: six calendar views and one/future/series event scope implemented. Annual and monthly navigation and a one-occurrence edit tested. Drag, multi-calendar overlays and advanced ICS remain.
- 03b: six planning modes, travel buffers, energy ceiling and one persistent schedule reversal implemented. See docs/planning-engine.md. Multi-plan history and task splitting remain.
- 05–08: added routine step timer, habit heatmap and daily metric drill-down. Test recorded session sums separately from estimates. Routine-to-habit linking is pending.
- 12a: public demo reload, offline task save and account fallback verified in Chromium. Private caching and replay remain deliberately disabled. Backups have an explicit scope check to prevent accidental demo/account mixing.
- 02b: table edits, saved views, bulk changes, timeline and matrix added. Chromium exercised table save, bulk deletion, undo and saved view creation. Comprehensive task history, advanced states and large dataset performance remain open.
- 02a and 12b: eight widget choices, named layouts with position/width controls and three configurable bottom shortcuts tested across reload. Demo onboarding works. Additional availability fields and complete internationalization remain.
- 11a: mapped CSV, Markdown notes and ICS calendar exchange implemented. Unit checks cover malformed dates, formula escaping, duplicate detection, midnight and recurring events. Advanced recurrence, general PDF and merge workflows remain.
- 01b: migration 003 adds active Google session checks for RLS reads, writes and erasure. PGlite confirms revoked and non-Google denials. Verify hosted schema and JWT behavior with disposable test users before release.
- 01b: the Vercel demo is online. Hosted activation requires an owned Supabase project and a Google OAuth client. The private route distinguishes an OAuth callback failure from an ordinary signed-out visit and clears the displayed workspace on logout or account change. The local browser regression checks signed-out isolation. The PostgreSQL test confirms that a different session for the same owner can read an edited record and a different owner cannot. See the hosted activation steps in docs/deployment.md.
- 07a: Markdown preview, existing-note autosave, limited content versions, backlinks, task conversion and printing implemented. Folder hierarchy, attachment storage and rich-text round trips remain.
- 06a/b: focus mode has a custom duration, full-screen control, per-session interruptions, optional task/project association, nested duration totals and overlap warnings. Manual timer recording is required. Device-independent synchronization of live timers is pending.

## Next release work packages

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[!] | 01d | Staging identity checks | P0 | 01b adapter | supabase/001–003, app/api/data | Prove two Google identities, PKCE callback, revocation and erasure with live RLS | Follow docs/testing.md and save redacted evidence | Supabase project and OAuth app | Run only on a disposable project with approved test identities
[x] | 01g | Enforce encrypted transport | P0 | 01b | lib/auth-transport.mjs, next.config.mjs, app | Block unsafe account origins and non-public keys before delivery | Build checks, mocked requests, Chromium | none | TLS terminates at the hosting edge
[ ] | 01e | Validate the full write contract | P0 | 01b adapter | supabase, lib/model.ts | Reject malformed direct RPC writes, dangling references and invalid dates, add redacted mutation audit | Invalid payload and concurrent save tests | none known | Do not put titles or bodies in logs
[ ] | 01f | Incremental storage | P0 | 01e | supabase, lib/store.ts | Replace full snapshot writes with scoped per-domain changes, indexes and pagination | Bulk load, 10k task interactions, quotas, rollback and stale version checks | none known | Keep backup migration compatible
[ ] | 02e | Accessible conflict recovery | P0 | 01f | app, lib/store.ts | Keep pending values, show changed fields and offer explicit reapplication | 409, network errors, tab races, keyboard-only recovery | none known | Never silently replace newer data
[ ] | 03c | Time-block ledger | P1 | 01f, 03a | lib/planner.ts | Explicit split consent, minimum chunk length, immutable deadlines and complete undo | Randomized gap invariants, DST, carryover and split rollback | none known | Persist independent blocks before adding history
[ ] | 04c | Enforce lifecycle rules | P1 | 02b | lib/model.ts, app/task-views.tsx | Give blocked, cancelled and archived tasks separate transitions and retain reference integrity | Mixed bulk actions, conversion and dependent parent removal | none known | Use the same reducer for row, bulk and board edits
[ ] | 05c | Habit exceptions | P1 | 05a | lib/metrics.ts | Account for rest ranges, vacation, quantity and threshold goals | Paused weeks, resumption and corrections | none known | Preserve recorded dates independently of schedule versions
[ ] | 06c | Shared timer ownership | P1 | 01f, 06a | app/focus.tsx | Resolve simultaneous device starts and serialize session completion | Race two tabs and retry idempotently | none known | Keep elapsed time independent of interval firing
[?] | 12d | Phone workflows | P1 | 01a | app, tests/daily.spec.ts | Expose sign-in above the fold, simplify capture and improve touch navigation | Mobile Chromium, light/dark, saved day, no overflow | none | Use synthetic demo data only
[ ] | 12c | Full accessibility and locale pass | P1 | 12b | app, lib/navigation.ts | Extract remaining strings, verify contrast for custom accents, WCAG keyboard paths and target sizes | Screen reader, axe and device matrix | none known | Test both public and signed-in UI
[x] | 14c | Local verification checkpoint | P0 | 01a | tests, docs/testing.md | Check production build, clean install, record local execution evidence and package tracked sources | 17 Vitest and 19 Playwright cases plus archive integrity | none | Hosted CI, OAuth and real-user readiness remain separate gates

## Public source preparation
- 13c: ignore local provider state, credentials, personal backups and browser sessions. Pin workflow actions by commit and verify the Gitleaks archive before scanning history. Keep checkout credentials out of the working copy. A public source release does not authorize production use.

- 01b update: email signup, login and password recovery added. Verified the hosted migration with rolled-back synthetic sessions for confirmed, unconfirmed and unrelated accounts. Local checks passed (17 Vitest, 20 Chromium). Mail delivery and the owner’s first login remain pending.
- 01b security review: added per-response CSP nonces and visible-tab session revalidation. Checked hosted role grants and RLS on profiles and entries. See SECURITY.md for residual risks and provider requirements.
- 01b: reproduced the duplicated bearer value on the Supabase Auth user lookup with both email and Google. Matching the SDK header key fixes the regression. Both tests verify the single authorization value through Auth, session validation and workspace loading with a simulated HTTP transport. Live sign-in remains an owner check.

- 12d: updated account layout, daily navigation, task capture and calendar. Local production check passed with 40 nonblocking lint warnings. All 19 Vitest and 23 Playwright cases passed. Configured form navigation tested separately with synthetic settings in Chromium, including email, password visibility, signup and recovery controls. Physical keyboards, assistive technology and live identity exchange remain unverified in this pass.
- 01g: require HTTPS and public Supabase configuration. Passed 22 Vitest tests, 23 Chromium cases, four build configuration cases and a local production build. Type checks passed with 40 lint warnings. Existing hosted login used TLS 1.3, redirected HTTP and rejected anonymous workspace access. Tested the login destination with a synthetic browser request intercepted before submission. Live account verification remains separate.

## 11 — ChatGPT calendar delivery
Current work: mobile activity planning and restricted MCP writes. Verify SQL locally before deploying, then verify hosted OAuth discovery. Final client connection requires user consent in ChatGPT.

State | ID | Task | Priority | Depends | Module | Description and acceptance | Tests | Blockers | Engineering notes
---|---|---|---|---|---|---|---|---|---
[x] | 11m | Weekly and daily agenda | P1 | 12d | app/calendar, app/page | Week strip, daily checklist and workout details | Mobile completion, recurrence, reload | none | Use local dates
[?] | 11n | Calendar connector | P1 | 01g | supabase, app/mcp | OAuth consent, bounded writes, deduplication and revocation | Two owners, PKCE, replay, discovery | ChatGPT user authorization | No private workspace read scope

- 11m and 11n evidence: 25 Vitest and 26 Chromium tests passed. Build and strict checks passed with 54 lint warnings after integration with the updated icons and mascot. Hosted migration applied, anonymous consent and private schema access denied, invalid grant rejected. Synthetic SQL coverage checks ownership, replay, refresh, duplicate handling, atomic rollback and revocation. Mobile paste tests include validation and saving. No real user token or ChatGPT consent used.
