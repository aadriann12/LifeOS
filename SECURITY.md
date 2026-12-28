# Security
Only the current development branch receives fixes. Keep deployments private during development. Report issues through GitHub private vulnerability reporting once enabled, or contact the maintainer privately. Include affected revision, synthetic reproduction and impact. Never attach credentials, OAuth codes, backups or user content. Rotate exposed secrets, revoke sessions and investigate scope before restoring service. Test migrations on disposable databases.

## Before pushing
Keep local settings in .env.local. All NEXT_PUBLIC values become visible to visitors. Use the Supabase publishable key only. Keep the Google client secret in Supabase Auth. Do not commit browser profiles, database dumps, account exports, service role keys or screenshots of private workspaces.

Check the staged file list with `git diff --cached --name-status`. With Gitleaks 8.30.1 installed, run `gitleaks git --staged --redact=100 .` before committing and `gitleaks git --log-opts="--all --full-history" --redact=100 .` before pushing. If a credential is found, stop, revoke it and remove it from every affected revision before publishing. CI checks already pushed content and cannot prevent initial exposure.

## Browser and session controls

Next.js renders account pages dynamically with a fresh CSP nonce. Browser connections are limited to the current origin and configured Supabase endpoint. The service worker stores the public demo shell and static resources only. Account data responses use private, no-store caching. Supabase persists authentication state in browser storage, so log out on shared devices.

A visible online workspace checks the active session every two minutes, on return to the tab and after reconnecting. A rejected session clears the workspace. Temporary network failures can leave previously loaded information on screen. Every server read and write still requires authorization.

The security advisor flags three authenticated security-definer functions. Review their fixed search paths, session checks and owner binding after every migration. The private rate-limit table is restricted through schema and table grants. Check Auth password settings separately from the browser form. Supabase's leaked-password protection requires Pro or higher.

## Login transport

Serve the app over HTTPS at the edge, redirect HTTP to HTTPS and enable HSTS. A client check alone cannot protect a page delivered over untrusted HTTP. Verify certificates on both the application and Supabase domains. The browser only enables accounts over HTTPS in production. Development allows HTTP on localhost, 127.0.0.1 and IPv6 loopback for the app. The Supabase endpoint always requires HTTPS.

The Supabase SDK submits credentials directly to Supabase Auth inside the TLS connection. LifeOS does not store passwords in its workspace or forward them via the data API. [Supabase Auth stores salted bcrypt hashes](https://supabase.com/docs/guides/auth/password-security). TLS protects traffic in transit. It does not prevent phishing, account takeover on a compromised device or theft of browser session tokens. Use unique passwords, enable email confirmation, configure provider rate limits and protect developer accounts with MFA.

The build accepts an empty pair for a demo, or an HTTPS origin and a modern public key. Validation checks syntax only. Verify the origin against the project dashboard and restrict deployment configuration access. Never put secrets in public environment variables. Rotate any credentials accidentally exposed even if a build failed.
