# Integrations and data portability

Enable email with confirmation in Supabase Auth. Google OAuth is optional. No calendar scopes are requested. OAuth uses PKCE and browser session persistence. Never include a client secret or service role in a NEXT_PUBLIC variable. The public contact and repository are build-time settings. Leave them empty to hide links.

Backup schema v1 contains version, scope (demo or account), prefs and items. Settings accepts JSON up to 4,000,000 bytes, previews count and sample titles and requires explicit replacement. It rejects mismatched scopes and strips unknown keys through Zod. Individual records export title and body as Markdown. Files are unencrypted. Keep them private.

Google Calendar, file buckets, push, email, AI and collaboration are pending. Calendar must use separate read-only consent, stable external IDs and revocation. Any future AI adapter requires per-field approval and preview. Do not send sensitive records by default.

## Local file exchange
Settings → Import and export accepts up to 2 MB per file. CSV maps columns explicitly, uses integer cents and ISO dates and previews rejected rows. CSV export neutralizes formula-like strings and includes only basic fields. Markdown imports a first-level heading and plain body. The ICS adapter handles floating, IANA and UTC start and end times at minute precision, all-day dates, simple daily/weekly/monthly rules and exclusions. Cross-zone repeats keep the translated first local time and may drift across DST boundaries. COUNT, complex rules, exceptions encoded via RECURRENCE-ID, DURATION and multi-day all-day events are unsupported. Export uses IANA TZID without embedded VTIMEZONE definitions. Use versioned JSON for full fidelity.

Imports skip duplicates on kind, case-insensitive title, date, time, body, category and integer value. This conservative comparison may skip legitimately identical transactions. Review the counts before confirming. No imported owner or executable markup is accepted.
