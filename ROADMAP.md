# Product review and roadmap

Current milestone: a useful private daily planner. Keep public launch blocked until live identity, isolation, revocation, retention and accessibility gates pass. See PLAN.md for scope and acceptance tests.

## Three review passes

**User.** The sandbox starts on a populated dashboard. Chromium tested natural capture, undo, setup, planning and a 320px edit. The demo link is below the fold. A user can still mistake a sandbox for a signed-in workspace. Empty states need more context. The calendar has no multi-day drag.

**Engineering.** Compilation, embedded policy tests and real browser workflows are separate gates. The calendar and planning dialog have been extracted. The remaining page component still owns too many interactions. Large snapshot validation is covered but large workspace rendering and real network throughput require benchmarks. Switch from snapshot writes before growing the cloud user base.

**Product.** Rank the observed improvements below. H, M and L denote high, medium and low.

Priority | Observation and action | Impact | Effort | Risk | Disposition
---|---|---|---|---|---
P0 | Detect a stale sandbox tab before saving | H | L | L | Implemented and tested
P0 | Stop blind overwrites of remote work | H | M | M | Revision guard tested locally, stage next
P0 | Restore the previous plan after reload | H | M | L | Implemented
P0 | Fix low mobile create icon contrast | H | L | L | Implemented
P0 | Cover expired account erasure sessions | H | M | M | SQL tested, verify hosted
P1 | Remove duplicate settings entry | M | L | L | Implemented
P1 | Remove hard vertical edges in lake artwork | M | L | L | Implemented
P1 | Allow one date to diverge from a recurring series | H | M | M | Implemented for events
P1 | Limit automatic planning by energy and commute | H | M | L | Implemented
P1 | Replace repeated child scans with indexed lookup | M | L | L | Implemented
P1 | Show mergeable diffs when a second device edits | H | H | H | Next after revisioned patches
P1 | Replace full snapshot transfer with paginated domain APIs | H | H | H | Before public beta
P1 | Add keyboard and screen-reader testing across dialogs | H | M | M | Before public beta
P1 | Provide offline account drafts with explicit erasure controls | H | H | H | After identity verification
P2 | Translate the public introduction and all validation messages | M | M | L | Before wider distribution
P2 | Add split-task previews with parent progress | M | H | M | After block storage
P3 | Evaluate optional assistant only after consent audit | L | H | H | Deferred
