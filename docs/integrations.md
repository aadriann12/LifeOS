# Integrations and data portability

Enable Google only as a Supabase identity provider. No calendar scopes are requested. OAuth uses PKCE and browser session persistence. Never include a client secret or service role in a NEXT_PUBLIC variable. The public contact and repository are build-time settings. Leave them empty to hide links.

Backup schema v1 contains version, scope (demo or account), prefs and items. Settings accepts JSON up to 4,000,000 bytes, previews count and sample titles and requires explicit replacement. It rejects mismatched scopes and strips unknown keys through Zod. Individual records export title and body as Markdown. Files are unencrypted. Keep them private.

Google Calendar, file buckets, push, email, AI and collaboration are pending. Calendar must use separate read-only consent, stable external IDs and revocation. Any future AI adapter requires per-field approval and preview. Do not send sensitive records by default.
