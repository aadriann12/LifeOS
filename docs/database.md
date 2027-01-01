# Database

Apply supabase/001.sql, supabase/002.sql, supabase/003.sql and supabase/migrations/20261227224240_verified_email_accounts.sql in order once in a new Supabase database. The test harness provides Auth roles and a synthetic auth.uid() for embedded PostgreSQL.

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : owns
  PROFILES ||--o{ ENTRIES : owns
  PROFILES {
    uuid owner PK,FK
    jsonb prefs
    bigint revision
    timestamptz updated_at
  }
  ENTRIES {
    uuid owner PK,FK
    uuid id PK
    text kind
    jsonb payload
    timestamptz created_at
    timestamptz updated_at
  }
```

Profiles are created on first successful save. Owner deletion cascades. The composite entry key allows restoring UUID graphs independently. Payload includes optional parent and dependency IDs, recurrence and logs. These are currently application references, without database foreign keys. The graph check rejects duplicate IDs and dependency cycles. Trash is a state. Restoring a version 1 backup replaces the owner's snapshot, including preferences. Export before replacing.

RLS scopes reads to auth.uid(). Authenticated clients cannot write tables directly. The definer function uses an empty search path and a caller-derived owner for every mutation. Expected revision zero means insert only. Stale writes return null. Grants allow an authenticated client to call the RPC directly, bypassing app-level field validation for its own data. Harden the SQL contract, add quotas, audit trails and normalized event, task, membership and log tables before general availability.

Migration 002 adds a private fixed-window write counter (120 successful profile mutations per owner per minute) and a caller-only erasure function. Erasure requires explicit DELETE confirmation and a matching auth.sessions row created in the past ten minutes. It depends on Supabase Auth schema access for the migration role. Verify against a disposable hosted project including any future storage foreign keys. Revoking sessions does not necessarily invalidate outstanding JWTs immediately.

Migration 003 restricts owner reads and wraps mutation RPCs with a Google provider and live Auth session check. It requires the Supabase session columns id, user_id, not_after and created_at and the session_id JWT claim. The previous implementations move to lifeos_private without API execution grants. Do not expose this schema. Keep application access disabled until all migrations have been applied. Test a revoked session at the database and HTTP layers on every Auth upgrade.

The verified email migration additionally permits confirmed email accounts with a live session. It checks auth.users.email_confirmed_at inside the existing session guard.

## Calendar grants

The optional calendar migration adds two private, RLS-enabled tables. Both cascade from the profile. calendar_grants retains hashed, single-owner credentials with expiration and a pending S256 challenge. calendar_receipts stores only per-owner digests for idempotent writes and creation times. Neither table is exposed to anonymous or authenticated roles. An active owner session may call calendar_consent to authorize or revoke. Anonymous-role RPC calls to calendar_exchange require a matching grant proof. calendar_append derives ownership from the active opaque credential, validates a restricted field set, appends in a single transaction and advances the profile revision under lock. It returns a count, never the existing workspace. A stale browser revision cannot remove external changes.
