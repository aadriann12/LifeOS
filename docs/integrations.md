# Integrations and data portability

Enable email with confirmation in Supabase Auth. Google OAuth is optional. No calendar scopes are requested. OAuth uses PKCE and browser session persistence. Never include a client secret or service role in a NEXT_PUBLIC variable. The public contact and repository are build-time settings. Leave them empty to hide links.

Backup schema v1 contains version, scope (demo or account), prefs and items. Settings accepts JSON up to 4,000,000 bytes, previews count and sample titles and requires explicit replacement. It rejects mismatched scopes and strips unknown keys through Zod. Individual records export title and body as Markdown. Files are unencrypted. Keep them private.

Google Calendar, file buckets, push, email, AI and collaboration are pending. Calendar must use separate read-only consent, stable external IDs and revocation. Any future AI adapter requires per-field approval and preview. Do not send sensitive records by default.

## Local file exchange
Settings → Import and export accepts up to 2 MB per file. CSV maps columns explicitly, uses integer cents and ISO dates and previews rejected rows. CSV export neutralizes formula-like strings and includes only basic fields. Markdown imports a first-level heading and plain body. The ICS adapter handles floating, IANA and UTC start and end times at minute precision, all-day dates, simple daily/weekly/monthly rules and exclusions. Cross-zone repeats keep the translated first local time and may drift across DST boundaries. COUNT, complex rules, exceptions encoded via RECURRENCE-ID, DURATION and multi-day all-day events are unsupported. Export uses IANA TZID without embedded VTIMEZONE definitions. Use versioned JSON for full fidelity.

Imports skip duplicates on kind, case-insensitive title, date, time, body, category and integer value. This conservative comparison may skip legitimately identical transactions. Review the counts before confirming. No imported owner or executable markup is accepted.

## ChatGPT calendar

On a fresh installation apply the [calendar migration](../supabase/migrations/20261229000100_calendar_connector.sql) after the verified-email migration. Serve the app on a canonical HTTPS host. No OpenAI API key, service role, paid AI request or Google Calendar connection is needed by LifeOS.

1. Sign in to LifeOS and save your profile. In Calendar open ChatGPT and copy the MCP URL from the connection instructions.
2. On [ChatGPT web](https://chatgpt.com/) use Plugins → + → Add custom MCP server if the account and workspace allow custom servers with write tools. Enter the full URL ending in /mcp. Select OAuth with dynamic client registration. Keep the public client method (none) and S256 PKCE. The authorization screen must show the expected LifeOS host and email. If prompted to sign in, complete it in another tab of the same browser and return to consent.
3. Approve only a connection you started. Ask ChatGPT to add a plan with exact dates and times, and review the tool arguments before confirming the write. Return to LifeOS. The private workspace checks the revision on visibility changes, online events and every two minutes. An open dialog or a pending save defers refresh. Reload if necessary after saving changes.
4. To disconnect use Settings → ChatGPT · MCP → Revoke connection. Disconnecting prevents future writes and keeps previously created activities. Authorizing again replaces the previous connection.

For phones or accounts without MCP use Calendar → ChatGPT → Copy instructions. Paste them alongside the plan in ChatGPT and paste its JSON response back into LifeOS. Check the preview and confirm. The browser does not send anything to ChatGPT. The demo saves only to this browser.

The Streamable HTTP endpoint supports stateless POST with JSON responses. GET streaming is disabled. Discover OAuth via /.well-known/oauth-protected-resource/mcp and /.well-known/oauth-authorization-server. Public client IDs are deterministic for the allowlisted ChatGPT callbacks. Exact redirects, S256 and one-use codes bind authorization. Codes expire in three minutes, access tokens in one hour, and rotating refresh credentials at the end of the 90-day grant. Treat all tokens as secrets. The connector is scoped to one owner and one write tool. Never paste tokens in chat.

The add_calendar_activities tool accepts a single object such as

~~~json
{"activities":[{"kind":"workout","title":"Mobility","date":"2027-01-04","time":"17:00","duration":20,"body":"Warm-up and mobility"},{"kind":"task","title":"Prepare bag","date":"2027-01-05"}]}
~~~

Use 1–31 entries per batch with a local date, title and kind (workout, event, task, habit, routine or study). Optional time uses HH:mm, duration defaults to 30 minutes and body is plain text. A row is one occurrence. Repeated MCP submissions with the same owner, kind, day, time and case-insensitive title are ignored, even after manual editing or deletion. For corrections edit in LifeOS. Pasting instead checks the current non-deleted workspace. Avoid mixing methods for the same plan. A batch can fail as a whole if the account is near its storage limit or payloads are too large. No schedule conflict detection is performed on import.

Connection availability depends on [ChatGPT account and workspace policies](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt). A successful server test does not constitute end-to-end approval by a real ChatGPT user.
